// node --test tests/codepart.test.mjs — a real raid of several people and the save, in the steps of js/main.js (startParty, onRaidEnd): the raid is the one of the forecast and of
// the number that the room has compared; from setting out on it is the live save that is at stake; and whichever way it ends, it is booked at once and once, as a raid alone
// would be, whatever the line does. Nothing of the others is ever in the save. The pages themselves: tests/coraidend.e2e.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { COOP } from '../js/config.js';
import { on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { DIVES } from '../js/data/dives.js';
import { ITEMS } from '../js/data/items.js';
import { LOCKS } from '../js/data/locks.js';
import { ALL_TASKS } from '../js/data/tasks.js';
import { activeDive, pinDive } from '../js/game/dive.js';
import { commsIntel, nextRaid, nextRaidSeed } from '../js/game/intel.js';
import { autoPlace } from '../js/game/inventory.js';
import { newItem } from '../js/game/itemutil.js';
import { applyRaidResult, beginRaid, killsFor, migrate, newProfile, recoverInterruptedRaid } from '../js/game/profile.js';
import { CoRaid, partyRaid } from '../js/net/coraid.js';
import { giveUp } from '../js/raid/down.js';
import { worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { empty, pages, somebody } from './copages.mjs';

const PLACES = ['port', 'refinery', 'shipyard', 'cape'], NAMES = ['タテジマ', 'オボロ', 'ユウナギ', 'カザミ'], json = JSON.stringify;
const RARE = (map) => Object.keys(ITEMS).find((id) => ITEMS[id].rarity === 6 && ITEMS[id].type !== 'key' && !id.startsWith('x_t_') && (!ITEMS[id].map || ITEMS[id].map === map));

/** Everything that hangs on a departure: a rumour, a file of 潮の記憶, insurance, wounds, hunger, a full pouch. */
function laden(p, map, { shop = 77, raids = 12 } = {}) {
  p.level = 12; p.xp = 9e4; p.credits = 80000; p.flags.shop = shop; p.flags.outs = p.stats.raids = raids; p.flags.map = map; p.flags.ins = true;
  p.rumor = { id: RARE(map), map, lock: LOCKS[map].find((l) => l[3] >= 2)[0], until: 99 };
  const file = DIVES.find((f) => f.map === map && !f.need);
  assert.ok(file && pinDive(p, file.id) && activeDive(p), map);
  p.body = { hp: { head: 0.7, chest: 0.4, belly: 1, armL: 1, armR: 0.2, legL: 0.1, legR: 1 }, frac: ['legL'], w: 22, e: 12, fr: 0, at: Date.now() };
  autoPlace(p.loadout.pouch, newItem('v_watch'));
  return migrate(p);                                             // (as it comes from the storage)
}
const setOut = (p, map, party, seat = 0, more = {}) => {        // as startParty() does it, for whom the room has said so
  const { seed, near } = nextRaid(p, map), hash = worldHash(partyRaid(p, { map, seed, near, party, seat, payer: seat }));      // (it is his raid, whatever his seat)
  beginRaid(p);
  return { seed, near, hash, raid: partyRaid(p, { map, seed, near, party, seat, payer: seat }, more, true) };
};

/**
 * n people set out from the raid of the first of them, everybody with the save of his own, over the stand-in for the room (copages.mjs). A page has: was: the save before; out:
 * as he has set out; n: how often his result was booked; applied: what came of it; twin: the same save to which the same result came without a word about the others.
 */
function together(n, { map = 'port', kit = () => {}, calm = true, limit, ...o } = {}) {
  const w = pages(n, { map, calm, late: Array(n).fill(1e-9), ...o }), seats = w.pages.map((x) => 'peer' + x.me);
  for (const { profile: p, me } of w.pages) { p.flags.shop = 900 + me; p.stats.raids = p.flags.outs = 9; kit(p, me); }
  const { seed, near } = nextRaid(w.pages[0].profile, map);
  for (const x of w.pages) {
    const p = x.profile;
    x.was = structuredClone(p); x.n = 0;
    beginRaid(p);
    x.out = structuredClone(p);
    x.begin = () => {
      x.raid = partyRaid(p, { map, seed, near, party: n, seat: x.me }, { quiet: 0, timeLimit: limit }, true);
      if (calm) empty(x.raid);
      x.co = new CoRaid({ raid: x.raid, go: { room: x.room, seats, me: x.me, names: NAMES.slice(0, n), raid: 3 }, clock: () => w.now() + 100 * x.me, date: () => 1.7e12 + w.time.now() });
    };
  }
  on('raid_end', ({ result }) => {
    const x = w.pages.find((q) => q.raid?.result === result);
    if (!x) return;                                              // one bus for all tests of this file
    const { party, assists, near: _, helps, downs, home, ...plain } = structuredClone(result), twin = structuredClone(x.profile);
    applyRaidResult(twin, plain); x.twin = twin;
    x.applied = applyRaidResult(x.profile, result); x.n++;
  });
  return w;
}
const beside = (w) => { for (const x of w.pages) w.put(x.me, w.pages[0].raid.start[0] + 40 * x.me, w.pages[0].raid.start[1]); };
const strike = (x) => { x.raid.player.body.hp.chest = 0; x.raid.player.diedOf = 'chest'; x.raid.kill(x.raid.player, null); };
const without = (p) => { const q = structuredClone(p); delete q.stats.party; if (q.body) q.body.at = 0; return q; };
/** Names, seats and peers of the others: none of it may be in the save. */
const clean = (x, n) => { const text = json(x.profile); for (let i = 0; i < n; i++) for (const word of [NAMES[i], 'peer' + i, 'seat', '同業者']) assert.ok(!text.includes(word), word); };

// ------------------------------------------------------------------ the raid of the room is the raid of the forecast
test('the raid of the room is the one that the maker would have had alone, also with the half of all seeds that are above 2^31, and in his first raids', () => {
  let high = 0, beside = 0;
  for (const map of PLACES) for (let i = 0; i < 6; i++) {
    const p = laden(somebody(), map, { shop: 31 + 977 * i, raids: i < 2 ? i : 8 + i }), next = nextRaid(p, map), sky = commsIntel(p, map);
    assert.equal(next.seed, nextRaidSeed(p, map)); high += next.seed >= 2 ** 31; beside += next.near;
    const q = structuredClone(p), one = new Raid({ ...next, inv: beginRaid(q), profile: q }), { raid } = setOut(p, map, 3, 1);
    const world = (r) => [r.seed, r.cond.fog, r.start, r.supplyDropAt, r.signal?.radio.tx, r.extracts.map((e) => e.open), r.containers.map((c) => c.grid.items.map(({ it }) => it.id + 'x' + it.n).join()), r.enemies.slice(0, one.enemies.length).map((a) => [a.faction, Math.round(a.x), Math.round(a.y)].join())];
    assert.deepEqual(world(raid), world(one), map + ' ' + i);
    assert.ok(sky.forecast.includes(raid.cond.label), 'the forecast speaks of it: ' + sky.forecast + ' / ' + raid.cond.label);
  }
  assert.ok(high > 4 && high < 20 && beside === 8, high + ' of 24 seeds are above 2^31, ' + beside + ' may begin near an exit');
});

test('asked again it is the same raid, until he has set out: then it is used up for everybody who was in it', () => {
  const p = laden(somebody(), 'port'), [a, b] = [nextRaid(p, 'port'), nextRaid(p, 'port')];
  assert.deepEqual(a, b);
  for (const s of [p, laden(somebody(), 'port', { shop: 5 })]) { const was = nextRaid(s, 'port').seed, { outs } = s.flags; beginRaid(s); assert.ok(nextRaid(s, 'port').seed !== was && s.flags.outs === outs + 1); }
});

// ------------------------------------------------------------------ the number that is compared is that of the world that is played
test('the world that is played is the one whose number was compared: with a rumour, a dive, insurance, hunger and wounds, on every map and in every seat', () => {
  for (const map of PLACES) for (const party of [2, 4]) {
    const all = Array.from({ length: party }, (_, seat) => (seat % 2 ? somebody() : laden(somebody(), map, { shop: 40 + seat }))), { seed, near } = nextRaid(all[0], map);
    const sums = all.map((p, seat) => {
      const text = json(p), before = worldHash(partyRaid(p, { map, seed, near, party, seat }));
      assert.equal(json(p), text, 'to look costs nothing');
      const cr = p.credits; beginRaid(p);
      const raid = partyRaid(p, { map, seed, near, party, seat }, { quiet: 5 }, true);
      assert.equal(worldHash(raid), before, map + ', seat ' + seat);
      assert.ok(raid.co && !raid.trial && raid.profile === p && raid.player.inv === p.loadout && raid.player.seat === seat, 'on the live save');
      if (seat % 2) return before;
      assert.ok(p.credits < cr && p.inRaid.ins.length, 'insured');
      assert.ok(raid.containers.find((c) => c.lock?.id === p.rumor.lock).grid.items.some((e) => e.it.id === p.rumor.id), 'the rumour is true in my own boxes');
      assert.ok(raid.dive?.box, 'and the lid of my file is there');
      assert.equal(raid.dive.box.lock.id, activeDive(p).site.id);
      assert.ok(raid.player.body.water < 30 && raid.player.body.frac.legL && raid.player.body.hp.chest < raid.player.body.max.chest / 2, 'with the wounds he had');
      return before;
    });
    assert.equal(new Set(sums).size, 1, 'one world for all of them');
  }
});

// ------------------------------------------------------------------ the four ends
const ENDS = {
  out: (w, x) => { const ex = x.raid.extracts.find((e) => e.open && e.kind === 'always'); w.put(x.me, ex.x + ex.w / 2, ex.y + ex.h / 2); assert.ok(w.until(() => x.raid.result, 20) !== null); },
  dead: (w, x) => { strike(x); if (x.raid.player.down) { w.run(0.5); assert.ok(!x.raid.result, 'not yet'); assert.ok(giveUp(x.raid)); } assert.ok(w.until(() => x.raid.result, 6) !== null); },
  quit: (w, x) => { x.raid.end('mia'); },
  tide: (w, x) => { x.raid.player.body.hp.chest = 40; assert.ok(w.until(() => x.raid.result, 60) !== null); },
};
const LINES = { fine: () => {}, 'cut before': (w, x) => { x.room.cut(true); w.run(1); }, 'alone long since': (w, x) => { x.room.cut(true); w.run(COOP.down.s); } };
for (const [end, go] of Object.entries(ENDS)) test('the end "' + end + '": booked at once and once, as alone, and nothing of the others is in the save', () => {
  for (const [line, trouble] of Object.entries(LINES)) {
    const w = together(2, { limit: end === 'tide' ? 6 : undefined, kit: (p, me) => { laden(p, 'port', { shop: 60 + me }); p.flags.ins = false; } }), [x, y] = w.pages, p = x.profile, tag = end + ', line ' + line + ': ';
    w.run(1); beside(w); w.run(1);
    assert.ok(p.inRaid && x.raid.profile === p && json(p.inRaid.backup) === json(x.out.loadout), tag + 'what he has set out with is kept');
    autoPlace(x.raid.player.inv.backpack.g, newItem('v_gauge')); autoPlace(x.raid.player.inv.pouch, newItem('j_bolts')); x.raid.onInventoryChanged();
    trouble(w, x); go(w, x);
    const { result } = x.raid, had = structuredClone(p), booked = { ...x.applied };
    assert.equal(result.state, { out: 'extracted', dead: 'dead', quit: 'mia', tide: 'mia' }[end], tag); assert.equal(result.killer, end === 'tide' ? 'tide' : null); assert.equal(result.downs, +(end === 'dead' && line !== 'alone long since'), tag + 'down first, if anybody is there who could come');
    assert.equal(x.n, 1, tag + 'once'); assert.equal(p.inRaid, null, tag + 'over');
    assert.deepEqual(without(p), without(x.twin), tag + 'the same as alone, but for the numbers about raids with others');
    assert.deepEqual([p.stats.party, x.twin.stats.party], [{ raids: 1, helped: 0, out: 0 }, { raids: 0, helped: 0, out: 0 }], tag);
    assert.deepEqual([p.stats.raids, p.stats.survived, p.stats.kia, p.stats.mia, p.flags.outs], [13, +(end === 'out'), +(end === 'dead'), +(end === 'quit' || end === 'tide'), 13], tag);
    assert.ok(p.loadout.pouch.items.some((e) => e.it.id === 'v_watch') && p.loadout.pouch.items.some((e) => e.it.id === 'j_bolts'), tag + 'the pouch is always his');
    assert.equal(!!p.loadout.primary && p.loadout.backpack?.g.items.some((e) => e.it.id === 'v_gauge'), end === 'out', tag + 'the kit and what was found');
    assert.deepEqual(booked.skills.length > 0 && end === 'quit', false, tag + 'giving up teaches nothing');
    clean(x, 2);
    // whatever comes afterwards changes nothing any more: the others play on, help, die, go out, the line comes back
    x.room.cut(false); w.run(3); strike(y); w.run(3); if (!y.raid.result) giveUp(y.raid); w.run(4);
    assert.equal(x.n, 1); assert.equal(json(p), json(had), tag + 'and it stays so');
    assert.ok(y.raid.result && y.n === 1 && !y.profile.inRaid); clean(y, 2);
  }
});

test('home with others: the share of the XP is in the result, the raid counts as one with others, and so does whoever was helped up', () => {
  const w = together(3), [a, b, c] = w.pages;
  w.run(1); beside(w); w.run(1);
  strike(b); w.run(2); a.input.press('interact'); assert.ok(w.until(() => !b.raid.player.down, COOP.down.help + 4) !== null, 'helped up'); w.run(2);
  ENDS.out(w, a); w.run(1); ENDS.out(w, b); w.run(1); ENDS.quit(w, c);
  assert.deepEqual(w.pages.map((x) => [x.raid.result.home, x.raid.result.helps, x.raid.result.downs]), [[0, 1, 0], [1, 0, 1], [0, 0, 0]]);
  assert.deepEqual(w.pages.map((x) => x.profile.stats.party), [{ raids: 1, helped: 1, out: 0 }, { raids: 1, helped: 0, out: 1 }, { raids: 1, helped: 0, out: 0 }]);
  for (const x of w.pages) clean(x, 3);
});

test('his line is cut as he gets out, dies or leaves, and for longer than he waits for it: when it is back the others hear of it, and who gets out after him is home with him', () => {
  for (const how of ['out', 'dead', 'quit']) for (const seen of [true, false]) {
    const w = together(2), [a, b] = w.pages, say = how + ', ' + (seen ? 'and he knows it' : 'and nobody notices'); w.run(1); beside(w); w.run(1);
    const cut = () => b.room.cut(true, !seen), ex = b.raid.extracts.find((e) => e.open && e.kind === 'always');
    if (how !== 'out') { cut(); w.run(3); ENDS[how](w, b); } else { w.put(1, ex.x + ex.w / 2, ex.y + ex.h / 2); assert.ok(w.until(() => b.raid.extracting?.t > 5, 9) !== null); cut(); assert.ok(w.until(() => b.raid.result, 4) !== null); }
    w.run(9); if (seen) assert.equal(b.co.link.seat.state, 'alone'); assert.equal(a.co.fates()[0].how, 'in', say); b.room.cut(false); w.run(3); assert.equal(a.co.fates()[0].how, how, say);
    ENDS.out(w, a); w.run(1); assert.equal(a.raid.result.home, how === 'out' ? 1 : 0, say);
  }
});

// ------------------------------------------------------------------ cut off
test('a page that is closed: lying on the ground is danger, a quiet moment costs nothing, and a start that fails neither', () => {
  const start = (set) => { const w = together(2, { kit: (p, me) => laden(p, 'port', { shop: 60 + me }) }), [x] = w.pages; w.run(1); beside(w); w.run(8); set?.(x, w); return x; };
  { const x = start((q, w) => { strike(q); w.run(0.2); }), p = x.profile;
    assert.ok(x.raid.player.down && x.raid.inDanger(), 'the mark says so');
    assert.equal(recoverInterruptedRaid(p, { danger: x.raid.inDanger() }), 'mia');
    assert.ok(!p.loadout.primary && !p.inRaid && p.stats.mia === 1 && p.loadout.pouch.items.length === 1 && !p.stats.party.raids); }
  const same = (p, was) => { const q = structuredClone(p), o = structuredClone(was); for (const k of [q, o]) { delete k.cut; delete k.flags.outs; delete k.fresh; for (const [, v] of Object.entries(k.body?.hp || {})) assert.ok(v >= 0); delete k.body; } return assert.deepEqual(q, o); };
  { const x = start(), p = x.profile;
    assert.ok(!x.raid.inDanger()); assert.equal(recoverInterruptedRaid(p, { danger: x.raid.inDanger() }), 'restored');
    same(p, x.was); assert.equal(p.flags.outs, x.was.flags.outs + 1, 'but the raid is not handed out a second time'); }
  { const p = laden(somebody(), 'port'), was = structuredClone(p); beginRaid(p); assert.ok(p.credits < was.credits && p.stats.raids === was.stats.raids + 1);      // main.js calledOff(): nothing could be built
    assert.equal(recoverInterruptedRaid(p), 'restored'); same(p, was); assert.equal(p.flags.outs, was.flags.outs + 1); }
});

// ------------------------------------------------------------------ jobs and old saves
test('a kill counts for whoever has shot last and for whoever helped, but how it was done only for the one who has done it', () => {
  const kills = { stray: 2, warden: 1 }, log = [['stray', 'rifle', 1, 20], ['stray', 'pistol', 0, 5], ['warden', 'rifle', 0, 8]], more = { stray: 3, boss: 1 };
  assert.deepEqual([{ faction: 'stray' }, {}, { faction: 'boss' }].map((g) => [killsFor(g, kills, log), killsFor(g, kills, log, more)]), [[2, 5], [3, 7], [0, 1]]);
  for (const g of [{ wclass: 'rifle' }, { head: true }, { from: 15 }, { faction: 'stray', wclass: 'pistol' }]) assert.equal(killsFor(g, kills, log, more), killsFor(g, kills, log), json(g));
  const result = (o) => ({ state: 'mia', map: 'port', kills: { stray: 1 }, log: [['stray', 'pistol', 1, 20]], xp: 0, switches: [], ...o }), run = (o) => {
    const p = somebody(); for (const t of ALL_TASKS) if (t.goal.type === 'kill') p.tasks[t.id] = { state: 'active', progress: 0 };
    applyRaidResult(p, result(o));
    return [Object.fromEntries(ALL_TASKS.filter((t) => t.goal.type === 'kill' && p.tasks[t.id].progress).map((t) => [t.id, p.tasks[t.id].progress])), p.stats.kills];
  };
  const [alone, mine] = run({}), [both, still] = run({ party: 2, assists: { stray: 2, warden: 1, boss: 1 }, near: { rival: 5 }, helps: 0, downs: 0, home: 0 });
  assert.deepEqual(alone, { stray_cull: 1, yo_pistol: 1, yo_head: 1, yo_long: 1 });
  assert.deepEqual(both, { ...alone, stray_cull: 3, white_band: 1, iron_mask: 1, ka_plate: 1, mi_heads: 1, dw_hush: 1 });
  assert.deepEqual(still, mine, 'in the numbers of his career only his own');
});

test('an old save gets the new numbers, a broken one good ones, and a raid alone never touches them', () => {
  const zero = { raids: 0, helped: 0, out: 0 }, old = JSON.parse(json(newProfile()));
  assert.deepEqual(old.stats.party, zero);
  for (const v of [undefined, null, 7, 'x', [], { raids: 4 }, { raids: 'many', out: null }]) {
    const p = JSON.parse(json(newProfile())); p.stats.party = v; if (v === undefined) delete p.stats.party;
    migrate(p); assert.deepEqual(p.stats.party, { ...zero, ...(v?.raids === 4 && { raids: 4 }) }, json(v));
  }
  const p = somebody(); p.stats.party = { raids: 3, helped: 2, out: 1 }; beginRaid(p);
  const raid = new Raid({ ...nextRaid(p, 'port'), inv: p.loadout, profile: p }); raid.end('extracted', raid.extracts[0]);
  applyRaidResult(p, raid.result); assert.deepEqual(p.stats.party, { raids: 3, helped: 2, out: 1 });
});

// ------------------------------------------------------------------ how the others have fared
test('what the page of my result says of the others goes on by itself, until it is over for each of them', () => {
  const w = together(4), [me, a, b, c] = w.pages, how = () => me.co.fates().map((f) => f.how + (f.exit ? ' ' + f.exit : '')), rest = (s) => { for (const end = w.now() + s; w.now() < end;) w.run(0.1); };
  w.run(1); beside(w); w.run(1);
  assert.deepEqual(me.co.fates(), [1, 2, 3].map((seat) => ({ seat, name: NAMES[seat], how: 'in', exit: null })));
  ENDS.quit(w, me); rest(1); assert.deepEqual(how(), ['in', 'in', 'in']);
  strike(a); rest(1); assert.deepEqual(how(), ['down', 'in', 'in']);
  b.input.press('interact'); assert.ok(w.until(() => !a.raid.player.down, 9) !== null); rest(1); assert.deepEqual(how(), ['in', 'in', 'in']);
  const pier = b.raid.extracts.find((e) => e.id === 'pier'); w.put(2, pier.x + pier.w / 2, pier.y + pier.h / 2); assert.ok(w.until(() => b.raid.result, 20) !== null); rest(1);
  assert.deepEqual(how(), ['in', 'out pier', 'in']);
  c.co.hide(true); c.on = false; rest(0.2); c.room.leave(); rest(9); assert.deepEqual(how(), ['in', 'out pier', 'in'], 'he may come back');
  rest(COOP.down.s + 90); assert.deepEqual(how(), ['in', 'out pier', 'quit'], 'he does not');
  ENDS.dead(w, a); rest(1); assert.deepEqual(how(), ['dead', 'out pier', 'quit']);
  assert.ok(me.co.settled);
});
test('… and whom the line has lost may be heard again, but not who is known to have gone', () => {
  const w = together(3), [me, a, b] = w.pages, how = () => me.co.fates().map((f) => f.how);
  w.run(1); beside(w); w.run(1); ENDS.quit(w, me); w.run(1);
  a.on = false; w.run(1); a.room.cut(true); w.run(60); assert.deepEqual(how(), ['lost', 'in']);
  a.room.cut(false); a.on = true; w.run(2); assert.deepEqual(how(), ['in', 'in'], 'there he is');
  ENDS.quit(w, a); w.run(1); assert.deepEqual(how(), ['quit', 'in']); a.room.cut(true); w.run(20); assert.deepEqual(how(), ['quit', 'in']);
  me.room.cut(true); w.run(60); assert.deepEqual(how(), ['quit', 'lost'], 'my own line is gone for good');
});
