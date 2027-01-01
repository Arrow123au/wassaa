// node --test tests/intel.test.mjs — what the hub says about the next raid (weather, 通信室) is true, and no raid comes twice
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { XP } from '../js/config.js';
import { G } from '../js/core/state.js';
import { fmtTime, makeRng } from '../js/core/util.js';
import { MODULES } from '../js/data/hideout.js';
import { MAPS, mapById } from '../js/data/maps.js';
import { upgrade } from '../js/game/hideout.js';
import { pinDive } from '../js/game/dive.js';
import { commsIntel, depart, nextRaid } from '../js/game/intel.js';
import { applyRaidResult, beginRaid, giveItems, joinOuts, migrate, newProfile, recoverInterruptedRaid } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { Panes } from '../js/ui/hubparts.js';

const MAP_IDS = Object.keys(MAPS);
/** A save with `raids` raids behind it. shop: the number from which its raids are drawn. */
function player(shop, { level = 8, raids = 0, comms = 0, net = 0, map = 'port' } = {}) {
  const p = newProfile();
  Object.assign(p.flags, { shop, map, tutorial: raids === 0 });
  Object.assign(p.hideout, { comms, net });
  p.xp = XP.levels[level - 1]; p.stats.raids = raids;
  return migrate(p);
}
/** The page is loaded again: all there is is what the storage of the browser holds. */
const reload = (p) => migrate(JSON.parse(JSON.stringify(p)));
/** 出撃する as in main.js; kept: the save that is written before the raid is built. */
function start(p) {
  const next = depart(p), kept = JSON.stringify(p);
  return { kept, raid: new Raid({ ...next, inv: p.loadout, profile: p }) };
}

/** Everything in which the forecast `f` differs from the raid that came. */
function wrong(f, raid) {
  const bad = [], same = (what, says, is) => { if (says !== is) bad.push(what + ': ' + says + ' instead of ' + is); };
  same('map', f.mapId + ' ' + f.mapName, raid.map.id + ' ' + raid.map.name);
  same('seed', f.seed, raid.seed);
  same('weather', f.cond.label, raid.cond.label);
  if (f.confirmed) same('forecast', f.forecast, raid.cond.label + '（確定）');
  else if (!f.pairText.split('か').includes(raid.cond.label) || !f.forecast.startsWith(f.pairText)) bad.push('forecast: ' + f.forecast + ' for ' + raid.cond.label);
  const zone = raid.map.zoneAt(raid.signal.radio.tx, raid.signal.radio.ty)?.name;
  if (zone ? f.radioZone !== zone : !raid.map.zones.some((z) => f.radioZone === z.name + 'の外れ')) bad.push('receiver: ' + f.radioZone + ' instead of ' + zone);
  same('crate', f.dropLeftText, fmtTime(raid.timeLimit - raid.supplyDropAt));
  const exits = (kind, k) => JSON.stringify(raid.extracts.filter((e) => e.kind === kind).map((e) => ({ id: e.id, name: e.name, [k]: e[k] })));
  same('exits', JSON.stringify(f.chanceExtracts), exits('chance', 'open'));
  same('gates', JSON.stringify(f.paidExtracts), exits('paid', 'cost'));
  if (raid.extracts.some((e) => e.kind === 'chance' && e.known !== f.commsLv >= 3)) bad.push('the exits are ' + (f.commsLv >= 3 ? 'not ' : '') + 'on the map of the raid');
  return bad;
}

test('300 raids in a row over all four maps, some of them broken off: every forecast is true, no raid comes twice, the net brings many things', () => {
  let p = player(20261223, { level: 1, net: 1 });
  const rng = makeRng(9), seeds = new Set(), faults = [], caught = [], ends = {}, weather = {}, zones = {};
  for (let n = 1; n <= 300; n++) {
    if (n % 5 === 0 && p.level < 9) { p.xp = XP.levels[p.level]; p = reload(p); }
    if (n === 40) p.hideout.net = 3;
    p.flags.map = rng.pick(MAP_IDS);                       // one that is still closed to him counts as the port
    const first = commsIntel(p);
    // what may happen on the hub after he has looked at it
    if (rng.chance(0.3)) { const id = p.flags.map; p.flags.map = rng.pick(MAP_IDS); commsIntel(p); p.flags.map = id; }
    if (rng.chance(0.3)) { p.credits += 900; giveItems(p.stash, 'bandage', 1); p.flags.trackSignal = !p.flags.trackSignal; }
    if (rng.chance(0.2)) p.hideout.comms = rng.int(0, 3);
    if (rng.chance(0.3)) p = reload(p);
    const f = commsIntel(p);
    for (const k of ['seed', 'mapId', 'pairText', 'radioZone', 'dropAt', 'chanceExtracts']) assert.deepEqual(f[k], first[k], 'raid ' + n + ': ' + k);

    const { raid, kept } = start(p);
    assert.equal(raid.map.id, mapById(p.flags.map, p.level).id);
    faults.push(...wrong(f, raid).map((w) => 'raid ' + n + ' ' + raid.map.id + ', ' + w));
    assert.ok(!seeds.has(raid.seed), 'raid ' + n + ' has been there before');
    seeds.add(raid.seed);
    weather[raid.cond.fog] = (weather[raid.cond.fog] || 0) + 1;
    (zones[raid.map.id] ||= new Set()).add(f.radioZone);

    const end = rng.weighted([['extracted', 6], ['dead', 2], ['mia', 1], ['quiet', 2], ['danger', 2]]);
    ends[end] = (ends[end] || 0) + 1;
    if (end === 'quiet' || end === 'danger') {             // the page dies in the middle of the raid
      p = migrate(JSON.parse(kept));
      const { raids } = p.stats, mild = p.flags.tutorial;
      assert.equal(recoverInterruptedRaid(p, { danger: end === 'danger' }), end === 'quiet' ? 'restored' : mild ? 'protected' : 'mia');
      assert.equal(p.stats.raids, end === 'quiet' ? raids - 1 : raids);
    } else {
      raid.t = rng.range(125, 500);
      raid.end(end, raid.extracts[0]);
      const r = applyRaidResult(p, raid.result);
      p.flags.tutorial = false;
      if (p.hideout.net === 3) caught.push(r.caught.map((it) => it.id).join('+'));
      p.hideout.tray = [];
    }
  }
  assert.deepEqual(faults, []);
  assert.deepEqual([p.flags.outs, p.stats.raids, seeds.size], [300, 300 - ends.quiet, 300]);
  assert.ok(['extracted', 'dead', 'mia', 'quiet', 'danger'].every((e) => ends[e] >= 15), JSON.stringify(ends));
  for (const id of MAP_IDS) assert.ok(zones[id]?.size >= 4, id + ': the receiver stands in many places, not only in ' + [...zones[id] || []]);
  assert.ok(caught.length > 150 && new Set(caught).size > 70, new Set(caught).size + ' different catches in ' + caught.length + ' raids');   // pure chance: about 90 of 183
  for (const [k, share] of Object.entries({ light: 38, heavy: 24, rain: 20, night: 18 })) assert.ok(Math.abs((weather[k] || 0) / 3 - share) < 8, k + ' in ' + ((weather[k] || 0) / 3).toFixed(1) + '% of the raids');
});

test('the first raids, on every map: true as well, although the first two may begin beside an exit', () => {
  const faults = [];
  for (const map of MAP_IDS) for (let shop = 1; shop <= 8; shop++) {
    let p = player(shop * 7919, { map, comms: 3 });
    for (let n = 1; n <= 4; n++) {
      const f = commsIntel(p), next = nextRaid(p), { raid } = start(p);
      assert.deepEqual([next.mapDef, next.near], [map, n <= 2]);
      if (n === 1) assert.ok(raid.cond.fog === 'light' && f.pairText.includes('薄霧'), 'the very first raid is in thin fog');
      faults.push(...wrong(f, raid).map((w) => map + ' ' + shop + ', raid ' + n + ', ' + w));
      raid.t = 130; raid.end('extracted', raid.extracts[0]);
      applyRaidResult(p, raid.result);
      p.flags.tutorial = false;
      p = reload(p);
    }
  }
  assert.deepEqual(faults, []);
});

test('the crate comes down when the clock of the raid shows the time that was forecast', () => {
  for (const map of MAP_IDS) for (let shop = 1; shop <= 3; shop++) {
    const p = player(shop * 104729, { map, raids: 9, comms: 2 }), f = commsIntel(p), { raid } = start(p);
    raid.player.god = true;
    raid.t = raid.supplyDropAt - 0.5;
    while (!raid.supplyDrop && raid.t < raid.supplyDropAt + 1) raid.update(1 / 30, null);
    assert.ok(raid.supplyDrop, map + ' ' + shop);
    assert.equal(fmtTime(raid.timeLeft), f.dropLeftText, map + ' ' + shop);
    assert.equal(fmtTime(raid.t), f.dropElapsedText);
  }
});

test('the net brings something else every time, however many raids and departures the save has counted', () => {
  // an old save has counted no departure yet, a new one as many as raids, and one more after every raid that was broken off
  for (const raids of [1, 9, 40, 214]) for (const outs of [0, raids, raids + 1, raids + 6]) for (const map of MAP_IDS) {
    const p = player(raids * 31 + outs, { raids, net: 3, map }), got = [];
    if (outs) p.flags.outs = outs;
    for (let i = 0; i < 12; i++) {
      const { seed } = depart(p);
      got.push(applyRaidResult(p, { state: 'extracted', map, time: 130, seed }).caught.map((it) => it.id).join('+'));
      p.hideout.tray = [];
    }
    assert.ok(new Set(got).size >= 7, raids + ' raids, ' + outs + ' departures, ' + map + ': ' + got);
  }
});

test('the page is closed in the middle of a raid: the next one is another, in a quiet moment as in danger; on the hub the forecast stays', () => {
  for (const danger of [false, true]) for (const map of MAP_IDS) {
    let p = player(4711, { map, raids: 5, comms: 3 });
    const f = commsIntel(p);
    p = reload(reload(p));
    assert.deepEqual(commsIntel(p), f, 'nothing was started yet');
    const first = nextRaid(p), { kept, raid } = start(p);
    p = migrate(JSON.parse(kept));
    recoverInterruptedRaid(p, { danger });
    assert.deepEqual([p.stats.raids, p.flags.outs], [danger ? 6 : 5, 1]);
    const again = start(reload(p)).raid;
    assert.notEqual(again.seed, first.seed);
    const boxes = (r) => r.containers.map((c) => c.grid.items.map((e) => e.it.id).join()).join(';');
    assert.notEqual(boxes(again), boxes(raid), map + ': the same things in the same boxes');
  }
});

test('two devices or tabs with one save: a raid that one of them has handed out does not come on the other', () => {
  const p = player(99, { raids: 5 }), phone = reload(p), desk = reload(p);
  const { seed } = depart(phone);
  assert.equal(nextRaid(desk).seed, seed, 'as long as it knows nothing of it');
  assert.equal(joinOuts(desk, phone), true);
  assert.notEqual(nextRaid(desk).seed, seed);
  assert.deepEqual([joinOuts(desk, phone), joinOuts(phone, desk), desk.flags.outs], [false, false, 1], 'both know it now');
  depart(desk); depart(desk);
  assert.deepEqual([joinOuts(desk, phone), desk.flags.outs], [false, 3], 'the higher count stays');
  // a save that was started over has raids of its own, and an old or broken one says nothing
  const fresh = player(98);
  assert.deepEqual([joinOuts(fresh, desk), fresh.flags.outs], [false, undefined]);
  for (const other of [null, {}, { flags: null }, { flags: { shop: 99, outs: 'x' } }]) assert.equal(joinOuts(desk, other), false);
  // whatever stands there, the count goes on
  for (const outs of ['x', null, -7, 2.5, 1e12]) { const q = player(97, { raids: 5 }); q.flags.outs = outs; const a = nextRaid(reload(q)).seed; assert.equal(depart(q).seed, a); assert.notEqual(nextRaid(q).seed, a); }
});

test('main.js starts the raid that was forecast: it is looked up before beginRaid() counts the departure', () => {
  const src = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(src, /const next = depart\(prof\);[\s\S]{0,480}?new Raid\(\{\s*\.\.\.next,/);
  assert.doesNotMatch(src, /\b(beginRaid|nextRaidSeed)\(/);
  const p = player(5, { raids: 3 }), next = nextRaid(p);
  assert.deepEqual(depart(p), next);
  assert.notDeepEqual(nextRaid(p), next);
});

test('出撃 and 隠れ家 say what the level of the 通信室 gives, and nothing more', () => {
  // just enough of a page for a tab to write its text into; the little map is painted on nothing
  const pen = new Proxy({}, { get: (o, k) => (k === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }) : () => {}), set: () => true });
  globalThis.document ??= { activeElement: null, createElement: () => ({ getContext: () => pen, toDataURL: () => '' }) };
  const text = (id, p) => {
    const el = { innerHTML: '', scrollTop: 0, querySelectorAll: () => [], querySelector: () => null };
    G.profile = p;
    if (id === 'hideout') Panes.hideout.open({ id: 'comms' });
    Panes[id].render(el, {});
    return el.innerHTML.replace(/<[^>]*>/g, '').replace(/\u00a0/g, ' ');
  };
  for (const map of MAP_IDS) {
    const p = player(31337, { map, raids: 12 }), f = commsIntel(p);
    p.credits = 1e6; p.stash.items = [];
    for (let lv = 0; lv <= 3; lv++) {
      if (lv) {
        for (const [id, n] of MODULES.comms.levels[lv - 1].items) assert.equal(giveItems(p.stash, id, n), 0);
        assert.deepEqual([upgrade(p, 'comms').ok, p.hideout.comms], [true, lv]);
      }
      const go = text('deploy', p), room = text('hideout', p);
      const sure = new RegExp(f.cond.label + '(（|で)確定');
      assert.deepEqual([go.includes(f.pairText), sure.test(go), sure.test(room)], [lv < 2, lv >= 2, lv >= 2], map + ' Lv ' + lv + ': the weather');
      for (const [where, s, zone] of [['出撃', go, '受信機[は：]?' + f.radioZone], ['隠れ家', room, f.radioZone]]) {
        const at = map + ' Lv ' + lv + ' ' + where;
        assert.equal(new RegExp(zone).test(s), lv >= 1, at + ': the receiver');
        assert.equal(s.includes('残り' + f.dropLeftText) || s.includes('残り ' + f.dropLeftText), lv >= 2, at + ': the time of the crate');
        for (const e of f.chanceExtracts) assert.equal(s.match(new RegExp(e.name + '[^、。]{0,2}(開放|閉鎖)'))?.[1], lv >= 3 ? (e.open ? '開放' : '閉鎖') : undefined, at + ': ' + e.name);
      }
    }
  }
});

test('a cape investigation keeps the forecast, receiver, supply drop and exits promised before pinning', () => {
  for (const trackSignal of [true, false]) for (const n of [0, 1, 2, 3]) {
    const p = player(8501 + n, { map: 'cape', level: MAPS.cape.minLevel, raids: 28, comms: 3 }); p.flags.demand = 40;
    const f = commsIntel(p);
    assert.ok(pinDive(p, 'x_t_puffin'));
    p.flags.dive.pages.x_t_puffin = n;
    p.flags.trackSignal = trackSignal;
    assert.deepEqual(commsIntel(p), f);
    const { raid } = start(p);
    assert.deepEqual(wrong(f, raid), []);
    assert.equal(raid.dive.final, n === 3);
    assert.equal(raid.dive.tracking, !trackSignal);
    assert.equal(raid.signal.tracking, trackSignal);
  }
});
