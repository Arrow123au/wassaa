// The main story 霧が晴れる日, what it gives for good, the notices on the board and the letters with a price on something.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TILE, XP } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { AFTER_TASKS, CAMPAIGN_TASKS, CHAPTERS, ENDING, FINAL_TASK, PERKS, SPARE_CARD, STORY_TASKS } from '../js/data/campaign.js';
import { ITEMS } from '../js/data/items.js';
import { LETTERS, letterNotice } from '../js/data/letters.js';
import { PAGES } from '../js/data/pages.js';
import { DESTINATIONS as MAPS } from '../js/data/maps.js';
import { NOTICES } from '../js/data/notices.js';
import { ALL_TASKS, TASK_BY_ID, goalText } from '../js/data/tasks.js';
import { TRADERS } from '../js/data/traders.js';
import { WCLASS } from '../js/data/gunsys.js';
import { BOARD, boardSlots, followed, letterWith, noticeDef, notices, openWork, readLetter, renewBoard, tearOff, untilLetter } from '../js/game/board.js';
import { chapters, lensPieces, nextStep, storyDone, storyPerk, storyPerks, storySteps, storyTitle, storyWait } from '../js/game/campaign.js';
import { claimInsurance, clinicOffer, firstAid, insurable, insuranceCost, returnsReady } from '../js/game/care.js';
import { rollRumor } from '../js/game/dex.js';
import { killsFor, raidProgress } from '../js/game/goals.js';
import { POUCHES, craftFee, growPouch, pouchSize, stashRows } from '../js/game/hideout.js';
import { SPARE_HINT, passCount, passHint, spareCard } from '../js/game/atoll.js';
import { depart, spendPass } from '../js/game/intel.js';
import { autoPlace, canPlace, countItem, makeGrid, removeItem } from '../js/game/inventory.js';
import { def, issuedName, newItem, ownValue } from '../js/game/itemutil.js';
import { guardPouch, liningUsed } from '../js/game/pouch.js';
import { applyRaidResult, beginRaid, claimTask, deployNotes, handover, migrate, newProfile, recoverInterruptedRaid, refreshTasks, sellPrice, taskDef, taskState } from '../js/game/profile.js';
import { priceAt } from '../js/game/shop.js';
import { PARTS } from '../js/raid/body.js';
import { Raid } from '../js/raid/raid.js';
import { worldHash } from '../js/raid/party.js';
import { partyRaid } from '../js/net/coraid.js';
import { errandNote, errandReport, errandZones, walkErrands } from '../js/raid/errand.js';
import { sourcesOf, wantsOf } from '../js/ui/itemui.js';

const level = (p, n) => { p.level = n; p.xp = XP.levels[n - 1]; return p; };
const claimed = (p, ...ids) => { for (const id of ids) p.tasks[id] = { state: 'claimed', progress: TASK_BY_ID[id].goal.n || 1 }; return p; };
const story = (p, before) => claimed(p, ...STORY_TASKS.slice(0, before ? STORY_TASKS.findIndex((t) => t.id === before) : undefined).map((t) => t.id));
const result = (o = {}) => ({ state: 'extracted', map: 'port', time: 400, kills: {}, log: [], shots: 9, hits: 3, dmgTaken: 20, lootValue: 1000, switches: [], zones: {}, marks: [], weather: 'light', ...o });
const maps = Object.values(MAPS);

// ------------------------------------------------------------------ the graph
test('the story: every request can be reached, in an order that always leaves something to choose, and the last one closes it', () => {
  assert.ok(STORY_TASKS.length >= 40);
  assert.equal(CHAPTERS.length, 6);
  const done = new Set(['first_run']), order = [], open = [];
  assert.equal(new Set(ALL_TASKS.map((t) => t.id)).size, ALL_TASKS.length);
  for (const t of CAMPAIGN_TASKS) for (const r of t.requires) assert.ok(TASK_BY_ID[r], t.id + ' asks for ' + r);
  for (let left = [...CAMPAIGN_TASKS], step = 0; left.length; step++) {
    const free = left.filter((t) => t.requires.every((r) => done.has(r)));
    assert.ok(free.length, 'stuck before ' + left.map((t) => t.id));
    open.push(free.length);
    const t = free[0];
    done.add(t.id); order.push(t.id);
    left = left.filter((x) => x !== t);
  }
  assert.ok(open.slice(1, -6).filter((n) => n >= 2).length >= open.length * 0.7, 'open steps: ' + open);
  assert.ok(Math.max(...open) <= 5);
  // everything of the six chapters lies before the last request: no branch that somebody could miss
  const before = new Set(), walk = (id) => { if (!before.has(id)) { before.add(id); TASK_BY_ID[id].requires.forEach(walk); } };
  walk(FINAL_TASK);
  assert.deepEqual(STORY_TASKS.filter((t) => !before.has(t.id)).map((t) => t.id), []);
  for (const t of AFTER_TASKS) assert.ok(t.requires.includes(FINAL_TASK));
});

test('the story: levels rise with the chapters, no request opens before its shore does, the atoll comes last', () => {
  for (const c of CHAPTERS) {
    const list = STORY_TASKS.filter((t) => t.ch === c.id);
    assert.ok(list.length >= 6, c.name);
    for (const t of list) {
      for (const r of t.requires.filter((id) => TASK_BY_ID[id].ch)) assert.ok(TASK_BY_ID[r].minLevel <= t.minLevel && TASK_BY_ID[r].ch <= t.ch, t.id);
      const m = MAPS[t.goal.map];
      if (m && t.goal.map !== 'any') assert.ok((m.minLevel || 1) <= t.minLevel, t.id + ' asks for a shore that is still closed');
    }
  }
  const used = new Set(STORY_TASKS.map((t) => t.goal.map));
  for (const m of maps) assert.ok(used.has(m.id), m.id);
  assert.ok(STORY_TASKS.filter((t) => t.goal.map === 'atoll').every((t) => t.ch === 6));
  const kinds = new Set(STORY_TASKS.map((t) => t.goal.type));
  assert.ok(kinds.size >= 9, [...kinds].join());
});

test('a player who does one thing after the other is never without a step: the walk with the real functions', () => {
  const p = newProfile();
  p.flags.tutorial = false;
  claimed(p, 'first_run');
  refreshTasks(p);
  let waits = 0;
  for (let i = 0; i < 400 && !storyDone(p); i++) {
    const t = nextStep(p);
    if (!t) {                                     // only a level can hold him up, and it is said which
      const w = storyWait(p);
      assert.ok(w && w.minLevel > p.level, 'nothing to do and nothing to wait for');
      level(p, w.minLevel); waits++; refreshTasks(p);
      continue;
    }
    p.tasks[t.id] = { state: 'done', progress: t.goal.n || 1 };
    assert.equal(nextStep(p).id, t.id, 'what can be collected goes first');
    const r = claimTask(p, t.id);
    assert.ok(r.ok, t.id + ' ' + r.msg);
  }
  assert.ok(storyDone(p) && storyTitle(p));
  assert.ok(waits < 14, 'held up by a level ' + waits + ' times');
  assert.deepEqual(lensPieces(p), [true, true, true, true, true]);
  assert.equal(countItem([p.stash], 'dawn_lamp'), 1, 'the reward of the last request');
  assert.equal(chapters(p).length, 7, 'and a chapter after it');
  assert.deepEqual(storySteps(p).map((t) => t.id).sort(), AFTER_TASKS.map((t) => t.id).sort());
});

// ------------------------------------------------------------------ goals
const WEATHERS = ['light', 'heavy', 'rain', 'night'];
function sound(id, g) {
  const m = g.map && g.map !== 'any' ? MAPS[g.map] : null;
  assert.ok(goalText(g).length > 3 && !/undefined|NaN/.test(goalText(g)), id + ': ' + goalText(g));
  for (const z of [g.zone, g.place, ...(g.zones || [])].filter(Boolean)) assert.ok(m?.zones.some((q) => q.id === z), id + ' zone ' + z);
  if (g.type === 'switch') assert.ok(m.switches.some((s) => s.id === g.switch), id);
  if (g.type === 'extract_via') assert.ok(m.extracts.some((e) => e.id === g.extract), id);
  if (g.wclass) assert.ok(WCLASS[g.wclass] || ['blade', 'throw'].includes(g.wclass), id);
  for (const w of g.when || []) assert.ok(WEATHERS.includes(w), id);
  if (g.item) assert.ok(ITEMS[g.item], id);
  assert.ok((g.n || 1) >= 1);
}
test('goals: every place, switch, way out and thing of a request exists, and what has to be handed over can be had', () => {
  const p = level(newProfile(), 14);
  for (const t of CAMPAIGN_TASKS) {
    sound(t.id, t.goal);
    assert.ok(TRADERS[t.giver], t.id);
    const g = t.goal;
    if (g.type !== 'handover') continue;
    if (g.item && !g.place && g.item !== 'dawn_shard') assert.ok(sourcesOf(g.item, p).length, t.id + ': nobody has ' + g.item);
    if (g.cat) assert.ok(Object.values(ITEMS).filter((d) => d.cat === g.cat && !d.story && (d.type === 'valuable' || d.type === 'junk')).length >= 10, t.id);
  }
});

test('goals: a wanted thing lies in an unlocked box of its district in every raid, until he has one', (t) => {
  t.after(clearAll);
  const placed = [...ALL_TASKS, ...Object.keys(LETTERS).filter((id) => LETTERS[id].bounty.goal.place).slice(0, 12).map(letterNotice)].filter((q) => q.goal.place);
  assert.ok(placed.length >= 20);
  for (const id of ['lost_data', 'fog_sample', 'na_book', 'yu_pilot', 'yu_launch']) assert.ok(placed.some((q) => q.id === id), id + ': in the ordinary boxes it turns up once in a dozen raids or less');
  for (const q of placed) {
    const p = level(newProfile(), 14), g = q.goal;
    if (q.letter) p.board.special.push({ id: q.id, at: 0, state: 'active', progress: 0 }); else p.tasks[q.id] = { state: 'active', progress: 0 };
    for (const seed of [5, 77]) {
      const r = new Raid({ mapDef: g.map, inv: p.loadout, profile: p, seed, fog: g.when?.[0] }), e = r.errands.things.find((x) => x.id === q.id);
      const z = r.map.zones.find((x) => x.id === g.place).rect;
      assert.ok(e && !e.box.lock && e.box.tx >= z[0] && e.box.ty >= z[1] && e.box.tx < z[0] + z[2] && e.box.ty < z[1] + z[3], q.id + ' ' + seed);
      const laid = e.box.grid.items.filter((x) => x.it.id === g.item).map((x) => x.it);
      assert.equal(laid.length, 1, q.id);
      assert.equal(sellPrice(laid[0], p) > 0, !!q.letter, q.id + ': what a request entrusts to him is not for sale');
      assert.ok(errandZones(r).has(g.place) && errandNote(r, q.id).includes(e.zone.name));
      if (!q.kind) assert.deepEqual([e.it.issued, e.it.lent, issuedName(e.it), ownValue(e.it), sellPrice(e.it, r.profile)], [true, true, '預かり品', 0, 0], q.id);
      clearAll();
    }
    for (let n = g.n || 1; n > 0; n--) {
      const r = new Raid({ mapDef: g.map, inv: p.loadout, profile: p, seed: 5, fog: g.when?.[0] });
      assert.ok(r.errands.things.some((x) => x.id === q.id), q.id + ': he still needs ' + n);
      autoPlace(p.stash, newItem(g.item));
      clearAll();
    }
    const r = new Raid({ mapDef: g.map, inv: p.loadout, profile: p, seed: 5, fog: g.when?.[0] });
    assert.ok(!r.errands.things.length, 'once he has it, nothing more is laid out');
    clearAll();
  }
});

test('goals: no dead end before the atoll. Without a card a spare one lies on the cape, worth nothing, good for one crossing', async (t) => {
  t.after(clearAll);
  assert.ok(TASK_BY_ID.dw_glass5.requires.includes('dw_lining'), 'who dies over there keeps the glass in the lining');
  for (const id of ['dw_moor', 'dw_glass5']) {
    const p = claimed(level(newProfile(), 14), 'first_run');
    for (const r of TASK_BY_ID[id].requires) { const all = (x) => { claimed(p, x); TASK_BY_ID[x].requires.forEach(all); }; all(r); }
    p.tasks[id] = { state: 'active', progress: 0 };
    p.flags.tutorial = false;
    assert.equal(spareCard(p).id, id);
    assert.equal(passHint(p), SPARE_HINT);
    assert.ok(sourcesOf('key_atoll', p)[0].text.includes('水先人の集落'));
    const other = new Raid({ mapDef: 'port', inv: p.loadout, profile: p, seed: 5 });
    assert.ok(!other.errands.things.some((q) => q.item === 'key_atoll'), 'only there');
    clearAll();
    const next = depart(p, { map: SPARE_CARD.map }), r = new Raid({ ...next, profile: p, inv: p.loadout }), q = r.errands.things.find((x) => x.item === 'key_atoll');
    assert.ok(!q.box.lock && errandZones(r).has(SPARE_CARD.place) && errandNote(r, id).includes('水先人の集落'));
    const it = q.box.grid.items.find((e) => e.it.id === 'key_atoll').it;
    assert.equal(sellPrice(it, p), 0);
    removeItem(q.box.grid, it);
    assert.ok(autoPlace(r.player.inv.pockets, it));
    r.end('extracted', r.extracts[0]);
    assert.equal(r.result.lootValue, 0, 'nobody pays for it, so it is no loot');
    applyRaidResult(p, r.result, { net: false });
    clearAll();
    assert.equal(passCount(p), 1);
    assert.equal(spareCard(p), null, 'one at a time');
    const home = readCopy(await writeCopy(p)).p;
    assert.equal(passCount(home), 1, 'the transfer keeps it');
    assert.ok(depart(home, { map: 'atoll' }));
    assert.equal(passCount(home), 0);
    assert.ok(spendPass(home));
    recoverInterruptedRaid(home);
    assert.equal(spareCard(home).id, id, 'used up without success: the next one waits');
    autoPlace(home.stash, newItem('key_atoll'));
    assert.equal(spareCard(home), null, 'a card of his own goes first');
  }
});

test('goals: with others the page of each of them has his own errands, and the world stays one', (t) => {
  t.after(clearAll);
  const mine = [...CAMPAIGN_TASKS.map((q) => [q.id, q.goal]), ...Object.keys(LETTERS).map((id) => ['bw.' + id, LETTERS[id].bounty.goal])].filter(([, g]) => g.place);
  assert.ok(mine.length > 30 && mine.some(([, g]) => g.item !== 'dawn_shard'));
  const hash = {};
  for (const [id, g] of mine) {
    const p = level(newProfile(), 14), map = g.map || 'port';
    p.flags.tutorial = false;
    hash[map] ??= worldHash(partyRaid(p, { map, seed: 4321, party: 2, seat: 0 }));
    if (id.startsWith('bw.')) p.board.special.push({ id, at: 0, state: 'active', progress: 0 }); else p.tasks[id] = { state: 'active', progress: 0 };
    const r = partyRaid(p, { map, seed: 4321, party: 2, seat: 1 });
    assert.ok(r.errands.things.length + r.errands.away.length, id);
    assert.equal(worldHash(r), hash[map], id + ': the room would say that the maps do not agree');
    clearAll();
  }
});

test('goals: the wanted man is still himself after he has aimed at somebody', (t) => {
  t.after(clearAll);
  const q = Object.keys(LETTERS).map((id) => letterNotice(id)).find((x) => x.goal.type === 'wanted' && x.goal.wclass === 'pistol' && !x.goal.when), p = level(newProfile(), 14);
  p.flags.tutorial = false; p.board.special.push({ id: q.id, at: 0, state: 'active', progress: 0 });
  const r = new Raid({ mapDef: q.goal.map, inv: p.loadout, profile: p, seed: 77 }), [{ a }] = r.errands.marks, me = r.player, input = { state: { move: { x: 0, y: 0 }, aim: { x: 0, y: 0 } }, pressed: () => false };
  for (let k = 0; k < 32; k++) { const u = k * Math.PI / 16, x = a.x + Math.cos(u) * 220, y = a.y + Math.sin(u) * 220; if (r.map.raySight(a.x, a.y, x, y) && r.map.reachable(Math.floor(x / TILE), Math.floor(y / TILE))) { Object.assign(me, { x, y }); break; } }
  a.takeHit(r, { dmg: 3, pen: 1, armorDmg: 0, from: me, ang: 0, x: a.x, y: a.y, cls: 'pistol', part: 'chest' });
  for (let i = 0; i < 600 && typeof a.mark !== 'number'; i++) { for (const k in me.body.hp) me.body.hp[k] = Math.max(30, me.body.hp[k]); r.update(1 / 60, input); }
  assert.equal(typeof a.mark, 'number', 'he has aimed');
  a.lastHit = { zone: 'head', cls: 'pistol', m: 20 }; r.kill(a, me);
  assert.equal(raidProgress(q.goal, result({ map: q.goal.map, log: r.stats.log }), q.id), 1);
});

test('goals: what counts and what does not', () => {
  const n = (g, r, id = 'x') => raidProgress({ map: 'port', n: 1, ...g }, result(r), id);
  assert.equal(n({ type: 'extract', hush: true }, { shots: 0 }), 1);
  assert.equal(n({ type: 'extract', hush: true }, { shots: 1 }), 0);
  assert.equal(n({ type: 'extract', peace: true }, { kills: { stray: 1 } }), 0);
  assert.equal(n({ type: 'extract', whole: 30 }, { dmgTaken: 31 }), 0);
  assert.equal(n({ type: 'extract', whole: 0 }, { dmgTaken: 0 }), 1);
  assert.equal(n({ type: 'extract', under: 6 }, { time: 361 }), 0);
  assert.equal(n({ type: 'extract', when: ['rain'] }), 0);
  assert.equal(n({ type: 'extract', when: ['rain', 'light'] }), 1);
  assert.equal(n({ type: 'extract' }, { state: 'dead' }), 0);
  assert.equal(n({ type: 'kill', wclass: 'pistol' }, { kills: { stray: 2 }, log: [['stray', 'pistol', false, 5], ['stray', 'smg', true, 9]] }), 1);
  assert.equal(n({ type: 'kill', home: true }, { state: 'dead', kills: { stray: 2 } }), 0);
  assert.equal(n({ type: 'kill' }, { state: 'dead', kills: { stray: 2 } }), 2, 'without a condition a kill counts even if he falls');
  assert.equal(n({ type: 'visit', zones: ['a', 'b'] }, { zones: { a: 1, b: 0.5 } }), 1);
  assert.equal(n({ type: 'visit', zones: ['a', 'b'] }, { zones: { a: 1 } }), 0);
  assert.equal(n({ type: 'visit', zones: ['a'], stay: 60 }, { zones: { a: 59 } }), 0);
  assert.equal(n({ type: 'wanted' }, { marks: ['x'] }), 1);
  assert.equal(n({ type: 'wanted', from: 12 }, { marks: ['x'], log: [['stray', 'dmr', false, 11, 'x']] }), 0, 'how he was killed is up to whoever has the request');
  assert.equal(n({ type: 'wanted', from: 12 }, { log: [['stray', 'dmr', false, 13, 'x']] }), 1);
  assert.equal(n({ type: 'extract', map: 'cape' }), 0);
  assert.equal(killsFor({ faction: 'stray' }, { stray: 1, warden: 4 }, [], { stray: 2 }), 3);
});

test('goals: a run of homecomings that broke begins again at 0 on the card as well', () => {
  const p = level(newProfile(), 6), job = p.tasks.na_return = { state: 'active', progress: 0 };
  p.flags.tutorial = false;
  const seen = ['extracted', 'extracted', 'dead', 'extracted', 'extracted', 'extracted'].map((state) => {
    beginRaid(p); applyRaidResult(p, result({ state, xp: 0 }), { net: false });
    return job.progress;
  });
  assert.deepEqual(seen, [1, 2, 0, 1, 2, 3]);
  assert.equal(job.state, 'done');
  beginRaid(p); applyRaidResult(p, result({ state: 'dead', xp: 0 }), { net: false });
  assert.deepEqual(job, { state: 'done', progress: 3 }, 'what is done stays done');
});

// ------------------------------------------------------------------ perks
test('perks: each is given once, adds up where it should, and is read from the finished request alone', () => {
  const given = STORY_TASKS.map((t) => t.reward.perk).filter(Boolean);
  assert.deepEqual([...given].sort(), Object.keys(PERKS).sort());
  const p = newProfile(), q = story(newProfile());
  for (const k of new Set(Object.values(PERKS).map((x) => x.kind))) {
    assert.equal(storyPerk(p, k), 0);
    assert.equal(storyPerk(q, k), Object.values(PERKS).filter((x) => x.kind === k).reduce((a, x) => a + x.v, 0));
  }
  assert.ok(storyPerks(q).every((k) => k.got && k.task.reward.perk === k.id) && !storyPerks(p).some((k) => k.got));
  p.tasks[STORY_TASKS.find((t) => t.reward.perk === 'rows1').id] = { state: 'done', progress: 1 };
  assert.equal(storyPerk(p, 'rows'), 0, 'not before it is collected');
});

test('perks: what each of them changes', () => {
  const p = level(newProfile(), 14), q = story(level(newProfile(), 14));
  p.loadout.primary = newItem(Object.values(ITEMS).find((d) => d.type === 'weapon' && d.rarity === 3).id); q.loadout.primary = structuredClone(p.loadout.primary);
  const near = (a, b, text) => assert.ok(Math.abs(a - b) <= 10, text + ': ' + a + ' / ' + b);
  assert.equal(stashRows(q), stashRows(p) + 20);
  near(insuranceCost(q), insuranceCost(p) * 0.8, 'insurance');
  const gun = newItem(p.loadout.primary.id);
  assert.ok(sellPrice(gun, q) > sellPrice(gun, p) && sellPrice(gun, q) <= Math.ceil(sellPrice(gun, p) * 1.05), 'selling');
  const buy = (x) => priceAt(x, 'yoichi', gun.id);
  assert.ok(buy(q) < buy(p) && buy(q) >= buy(p) * 0.95, 'buying');
  assert.ok(craftFee(q, { fee: 1000 }) === craftFee(p, { fee: 1000 }) * 0.8);
  assert.equal(boardSlots(q), boardSlots(p) + 1);
  for (const x of [p, q]) { x.body = { hp: { ...Object.fromEntries(PARTS.map((k) => [k, 1])), [PARTS[1]]: 0.3, [PARTS[2]]: 0.9 }, frac: [], w: 40, e: 90, at: Date.now() }; }
  assert.ok(clinicOffer(q).cr < clinicOffer(p).cr, 'the clinic');
  firstAid(p); firstAid(q);
  assert.equal(p.body.hp[PARTS[1]], 0.3);
  assert.deepEqual([q.body.hp[PARTS[1]], q.body.hp[PARTS[2]], q.body.w, q.body.e], [0.7, 0.9, 70, 90], 'first aid before he goes: never less than he has');
  for (const x of [p, q]) x.body = { hp: Object.fromEntries(PARTS.map((k) => [k, 0.2])), frac: [], w: 10, e: 10, at: Date.now() };
  const said = (x) => deployNotes(x).filter((n) => /まま|喉|腹/.test(n)).length;
  assert.deepEqual([said(p), said(q)], [3, 0], 'before the sortie nobody is warned of what Nagi sees to at the door');
  q.body.frac = ['legL'];
  assert.equal(said(q), 1, 'but bones stay as they are');
  for (const [x, n] of [[p, 0], [q, insurable(q).length]]) {
    assert.ok(claimInsurance(x, insurable(x).map((e) => e.it.u), structuredClone(x.loadout), null, { chance: () => true, range: () => 1 }).length);
    assert.equal(returnsReady(x).items.length, n, 'the boat with the insured gear');
  }
});

test('perks: 噂の集まる耳 brings about a third more rumours, not a 幻 for certain every few raids', () => {
  const heard = (p) => { let n = 0; const rng = makeRng(5); for (let i = 0; i < 40000; i++) { p.flags.demand = i; const was = p.rumor, now = rollRumor(p, rng); if (now && now !== was) n++; } return n; };
  const without = heard(level(newProfile(), 14)), having = heard(story(level(newProfile(), 14)));
  assert.ok(having > without * 1.12 && having < without * 1.45, without + ' → ' + having);
  assert.ok(40000 / having > 12, 'one in ' + (40000 / having).toFixed(1) + ' raids');
});

test('perks: 二重底 lets one small find into the pouch outside 霧浜, never a rank 7 or 8, never a second one', () => {
  const med = newItem('bandage'), small = newItem('v_watch'), other = newItem('v_gauge'), pouch = makeGrid(3, 3, 'pouch');
  autoPlace(pouch, med);
  guardPouch(pouch, [med]);
  assert.ok(!canPlace(pouch, small, 1, 1), 'without the perk: nothing found');
  const two = makeGrid(3, 3, 'pouch');
  autoPlace(two, med);
  guardPouch(two, [med], 2);
  assert.ok(autoPlace(two, small) && liningUsed(two));
  assert.ok(!autoPlace(two, other), 'one thing only');
  const big = Object.values(ITEMS).find((d) => d.type === 'valuable' && d.w * d.h === 4 && !d.story), rare = Object.values(ITEMS).find((d) => d.rarity === 7 && d.w * d.h <= 2);
  const three = makeGrid(4, 4, 'pouch');
  guardPouch(three, [], 2);
  assert.ok(!autoPlace(three, newItem(big.id)) && (!rare || !autoPlace(three, newItem(rare.id))) && autoPlace(three, other));
});

// ------------------------------------------------------------------ the pouch
test('the pouch: the ladder, and old saves with the safe at every level keep every thing in it', () => {
  assert.deepEqual(POUCHES, [[2, 2], [3, 2], [3, 3], [4, 3], [4, 4], [5, 4]]);
  const steps = STORY_TASKS.filter((t) => PERKS[t.reward.perk]?.kind === 'pouch');
  assert.deepEqual(steps.map((t) => t.ch).sort(), [3, 6], 'one in the middle of the story, one at its end');
  assert.equal(steps.at(-1).id, FINAL_TASK);
  for (let lv = 0; lv <= 3; lv++) for (let n = 0; n <= 2; n++) {
    const old = newProfile();
    old.hideout.safe = lv;
    const [w, h] = POUCHES[lv];
    old.loadout.pouch = makeGrid(w, h, 'pouch');
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) old.loadout.pouch.items.push({ it: newItem('bandage'), x, y });
    for (const t of steps.slice(0, n)) claimed(old, t.id);
    const was = old.loadout.pouch.items.map((e) => [e.it.u, e.x, e.y]), p = migrate(JSON.parse(JSON.stringify(old)));
    assert.deepEqual(pouchSize(p), POUCHES[lv + n]);
    assert.deepEqual([p.loadout.pouch.w, p.loadout.pouch.h], POUCHES[lv + n], 'safe ' + lv + ', steps ' + n);
    assert.deepEqual(p.loadout.pouch.items.map((e) => [e.it.u, e.x, e.y]), was);
    assert.ok(!growPouch(p), 'and it stays like that');
  }
  const p = claimed(newProfile(), ...steps.map((t) => t.id));
  assert.deepEqual(pouchSize(p), [3, 3], 'the last request alone gives 3x3 to somebody who never built the safe');
});

test('the pouch grows the moment the request is paid', () => {
  const p = level(newProfile(), 14), t = STORY_TASKS.find((x) => x.reward.perk === 'pouch1');
  autoPlace(p.loadout.pouch, newItem('bandage'));
  p.tasks[t.id] = { state: 'done', progress: t.goal.n || 1 };
  const [w, h] = [p.loadout.pouch.w, p.loadout.pouch.h];
  assert.ok(claimTask(p, t.id).ok);
  assert.ok(p.loadout.pouch.w * p.loadout.pouch.h > w * h && p.loadout.pouch.items.length === 1);
});

// ------------------------------------------------------------------ the board
const DAY = 864e5, NOON = new Date(2030, 0, 5, 12).getTime();
test('the board: three notices, the same for the same save, new ones after a raid and on a new day, and what is begun stays', () => {
  const make = () => { const p = level(newProfile(), 9); p.flags.shop = 4711; p.flags.demand = 3; p.board.slots = []; p.board.stamp = ''; p.board.n = 0; return p; };
  const p = make(), q = make();
  assert.ok(renewBoard(p, NOON) && renewBoard(q, NOON));
  assert.equal(p.board.slots.length, BOARD.slots);
  assert.deepEqual(p.board, q.board);
  assert.ok(!renewBoard(p, NOON), 'nothing changes by looking again');
  const first = p.board.slots.map((s) => s.id);
  p.board.slots[0].state = 'claimed'; p.board.slots[1].progress = 1;
  assert.ok(!renewBoard(p, NOON + 60000), 'a paid one leaves its place empty until the next raid');
  p.flags.demand++;
  assert.ok(renewBoard(p, NOON));
  const now = p.board.slots.map((s) => s.id);
  assert.ok(now.length === 3 && !now.includes(first[0]) && now.includes(first[1]) && now.includes(first[2]));
  p.board.slots.find((s) => !s.progress).state = 'torn';
  assert.ok(renewBoard(p, NOON + DAY) && p.board.slots.every((s) => s.state === 'active'), 'a new day brings one without a raid');
  const begun = p.board.slots.find((s) => s.progress).id;
  p.flags.demand += BOARD.stay;
  renewBoard(p, NOON + DAY);
  assert.ok(p.board.slots.some((s) => s.id === begun) && !p.board.slots.some((s) => s.id === first[2]), 'what nobody has touched for some raids goes');
  const t = notices(p).find((e) => e.state.state === 'active').def;
  assert.ok(tearOff(p, t.id).ok && !openWork(p).some((x) => x.id === t.id));
});

test('the board: hundreds of notices at every level: sound, for a shore that is open, and modestly paid', () => {
  const seen = new Set(), pays = [];
  for (const lv of [1, 3, 6, 9, 14, 20]) {
    const p = level(newProfile(), lv);
    for (let round = 0; round < 60; round++) {
      p.board.slots = []; p.flags.demand = round + 1;
      renewBoard(p, NOON);
      const tags = p.board.slots.map((s) => s.id.split('.')[1]);
      assert.equal(new Set(tags).size, tags.length, 'no two of a kind at once');
      for (const { def: t } of notices(p)) {
        sound(t.id, t.goal); seen.add(t.id.split('.')[1]);
        assert.ok(t.name && t.by && t.desc, t.id);
        if (MAPS[t.goal.map]) assert.ok((MAPS[t.goal.map].minLevel || 1) <= lv, t.id + ' at level ' + lv);
        const cr = t.reward.cr;
        assert.ok(cr >= 800 && cr <= 6000, t.id + ' pays ' + cr);
        if (lv >= 6) pays.push(cr);
        for (const [id, n] of t.reward.items || []) assert.ok(ITEMS[id] && n > 0 && ITEMS[id].rarity <= 4, t.id + ' ' + id);
      }
    }
  }
  assert.ok(seen.size >= NOTICES.length * 0.95, seen.size + ' of ' + NOTICES.length + ' kinds seen');
  const mean = pays.reduce((a, b) => a + b, 0) / pays.length;
  assert.ok(mean > 2000 && mean < 5000, 'mean ' + mean);
});

test('the board: a raid moves a notice on, it is paid once, and the count goes up', () => {
  const p = level(newProfile(), 9);
  p.flags.tutorial = false;
  const id = Object.keys(LETTERS).map((k) => letterNotice(k)).find((t) => t.goal.type === 'wanted' && !t.goal.from && !t.goal.head && !t.goal.wclass && !t.goal.when && t.minLevel <= 9).id;
  p.board.slots = []; p.board.special = [{ id, at: 0, state: 'active', progress: 0 }];
  const t = taskDef(id);
  assert.equal(followed(Object.assign(p, { flags: { ...p.flags, track: id } })).id, id);
  beginRaid(p);
  const r = applyRaidResult(p, { ...result({ map: t.goal.map, marks: [id], kills: { stray: 1 } }), inv: p.loadout });
  assert.ok(r.tasksDone.includes(id) && taskState(p, id).state === 'done');
  const cr = p.credits;
  assert.ok(claimTask(p, id).ok && p.credits === cr + t.reward.cr && p.board.done === 1);
  assert.ok(!claimTask(p, id).ok && !p.board.special.length);
});

test('the board: every fifth notice comes with a letter for a shore that is open, and no letter is lost for want of room', () => {
  const p = level(newProfile(), 3), got = [];
  for (let i = 1; i <= 15; i++) {
    p.board.slots = []; p.flags.demand = i;
    renewBoard(p, NOON);
    const s = p.board.slots[0];
    s.state = 'done';
    const until = untilLetter(p), want = letterWith(p, s.id), r = claimTask(p, s.id);
    assert.ok(r.ok && (until === 1) === !!r.letter && (until === 1) === (i % 5 === 0), i + ': ' + until);
    if (r.letter) { got.push(r.letter); assert.deepEqual(want, [[r.letter, 1]]); assert.ok(LETTERS[r.letter].rarity <= 4 && (MAPS[LETTERS[r.letter].bounty.goal.map].minLevel || 1) <= 3); }
  }
  assert.ok(got.length === 3 && got.every((id) => countItem([p.stash], id) >= 1));
  p.board.done = 4; p.board.slots = []; renewBoard(p, NOON + DAY);
  p.board.slots[0].state = 'done'; p.stash = makeGrid(1, 1, 'stash'); autoPlace(p.stash, newItem('v_watch'));
  assert.ok(!claimTask(p, p.board.slots[0].id).ok && p.board.done === 4 && p.board.slots[0].state === 'done');
});

test('the board: a notice that takes any kind of a thing holds back what it needs, the cheapest, and no more', () => {
  const p = newProfile();
  p.board.slots = [{ id: 'nt.nails.port.1.a', state: 'active', progress: 0, round: 0 }];
  const need = noticeDef('nt.nails.port.1.a').goal.n;
  p.stash = makeGrid(10, 20, 'stash');
  for (let i = 0; i < need; i++) autoPlace(p.stash, newItem('j_bolts'));
  autoPlace(p.stash, newItem('g_hinge'));
  assert.deepEqual([...wantsOf(p).task.keys()].filter((id) => id === 'j_bolts' || id === 'g_hinge'), ['j_bolts']);
  p.stash.items.pop(); p.stash.items.splice(1); autoPlace(p.stash, newItem('g_hinge'));
  assert.ok(wantsOf(p).task.has('j_bolts') && wantsOf(p).task.has('g_hinge'), 'one short: the next one too');
});

// ------------------------------------------------------------------ letters
test('letters: every one can be read and puts up a notice that can be done; none is dead', () => {
  const ids = Object.keys(LETTERS);
  assert.equal(ids.length, 120);
  const texts = new Set();
  for (const id of ids) {
    const d = ITEMS[id], p = level(newProfile(), 14);
    assert.ok(d.slip === 'bounty' && d.w * d.h === 1 && d.rarity <= 6, id);
    autoPlace(p.stash, newItem(id));
    const r = readLetter(p, p.stash.items.at(-1).it, p.stash);
    assert.ok(r.ok, id + ' ' + r.msg);
    assert.equal(countItem([p.stash], id), 0, 'used up');
    const t = taskDef(r.id);
    sound(r.id, t.goal);
    assert.ok(t.desc.length >= 20 && !texts.has(t.desc) && t.by, id);
    texts.add(t.desc);
    assert.ok(t.reward.cr >= 4000 && t.reward.items.length, id);
    assert.ok(openWork(p).some((x) => x.id === r.id));
  }
  const g = ids.map((id) => LETTERS[id].bounty.goal);
  assert.ok(['wanted', 'handover'].every((k) => g.filter((x) => x.type === k).length >= 30));
});

test('letters: three at a time, not in a raid, not before the shore is open, and never lost when refused', () => {
  const p = level(newProfile(), 14), ids = Object.keys(LETTERS);
  for (const id of ids.slice(0, 5)) autoPlace(p.stash, newItem(id));
  const read = (id) => { const e = p.stash.items.find((q) => q.it.id === id); return readLetter(p, e.it, p.stash); };
  for (const id of ids.slice(0, 3)) assert.ok(read(id).ok);
  assert.ok(!read(ids[3]).ok && countItem([p.stash], ids[3]) === 1);
  tearOff(p, 'bw.' + ids[0]);
  p.inRaid = { at: 1 };
  assert.ok(!read(ids[3]).ok);
  p.inRaid = null;
  assert.ok(read(ids[3]).ok);
  autoPlace(p.stash, newItem(ids[3]));
  assert.ok(!read(ids[3]).ok && countItem([p.stash], ids[3]) === 1, 'the same letter twice');
  const low = level(newProfile(), 1), far = ids.find((id) => MAPS[LETTERS[id].bounty.goal.map].minLevel > 1);
  autoPlace(low.stash, newItem(far));
  assert.ok(/Lv/.test(readLetter(low, low.stash.items.at(-1).it, low.stash).msg) && countItem([low.stash], far) === 1);
});

// ------------------------------------------------------------------ in the raid
test('errands: a raid without requests is the same raid, and one with them differs by what they ask for alone', (t) => {
  t.after(clearAll);
  const world = (r) => JSON.stringify([r.containers.map((c) => [c.tx, c.ty, c.grid.items.map((e) => e.it.id)]), r.enemies.map((a) => [a.faction, Math.round(a.x), Math.round(a.y), a.maxHp]), r.cond]);
  const make = (p) => { clearAll(); return new Raid({ mapDef: 'refinery', inv: p.loadout, profile: p, seed: 4242 }); };
  const p = level(newProfile(), 9), q = level(newProfile(), 9);
  q.tasks.dw_glass2 = { state: 'active', progress: 0 };
  const a = make(p), b = make(q), box = b.errands.things[0].box;
  assert.notEqual(world(a), world(b));
  box.grid.items = box.grid.items.filter((e) => e.it.id !== TASK_BY_ID.dw_glass2.goal.item || !e.it.issued);
  assert.equal(world(a), world(b));
  assert.equal(a.rng ? a.rng() : 0, b.rng ? b.rng() : 0, 'the seeded draws of the raid have not moved');
});

test('errands: districts are noted, somebody has a name, and the result says it', (t) => {
  t.after(clearAll);
  const p = level(newProfile(), 14), visit = STORY_TASKS.find((x) => x.goal.type === 'visit'), head = Object.keys(LETTERS).map((k) => letterNotice(k)).find((x) => x.goal.type === 'wanted' && x.goal.map === visit.goal.map && !x.goal.when);
  p.tasks[visit.id] = { state: 'active', progress: 0 };
  p.board.special = [{ id: head.id, at: 0, state: 'active', progress: 0 }];
  clearAll();
  const said = [], rung = []; on('toast', (e) => said.push(e.msg)); on('errand', (e) => rung.push(e.msg));
  const r = new Raid({ mapDef: visit.goal.map, inv: p.loadout, profile: p, seed: 9, fog: visit.goal.when?.[0] }), m = r.errands.marks[0];
  assert.ok(m && m.a.wanted === head.id && m.a.name === head.goal.name);
  assert.ok(errandZones(r).has(m.zone.id));
  r.state = 'play';
  for (const id of visit.goal.zones) {
    const [x, y, w, h] = r.map.zones.find((z) => z.id === id).rect;
    r.player.x = (x + w / 2) * TILE; r.player.y = (y + h / 2) * TILE;
    for (let s = 0; s < (visit.goal.stay || 1) + 1; s += 0.25) walkErrands(r, 0.25);
  }
  assert.ok(said.length >= 1, 'it is said when he gets there');
  if (visit.goal.stay) assert.equal(errandNote(r, visit.id), '持ちこたえた。生きて帰る');
  m.a.dead = true; m.a.slayer = r.player; walkErrands(r, 0.25);
  assert.ok(rung.length === 1 + (visit.goal.stay ? 1 : visit.goal.zones.length) && rung.every((x) => said.includes(x)), 'every step that is done is heard, the seconds that are left are not');
  const e = errandReport(r);
  assert.deepEqual(e.marks, [head.id]);
  assert.equal(raidProgress(visit.goal, result({ map: visit.goal.map, zones: e.zones, weather: visit.goal.when?.[0] || 'light', shots: 0 }), visit.id), 1);
});

// ------------------------------------------------------------------ saves
test('saves: an old one gets a board and the first step; a damaged board is mended; all of it goes over by copy', async () => {
  const old = JSON.parse(JSON.stringify(level(newProfile(), 9)));
  delete old.board; for (const t of CAMPAIGN_TASKS) delete old.tasks[t.id];
  old.tasks.first_run = { state: 'claimed', progress: 1 };
  const p = migrate(old);
  assert.ok(p.board && storySteps(p).length >= 1, 'the story is open to somebody who has played before');
  p.board = { slots: [{ id: 'nt.gone.port.3.x' }, 7, null], special: [{ id: 'bw.nobody' }], n: -4, done: 'x' };
  migrate(p); renewBoard(p, NOON);
  assert.ok(p.board.slots.length === BOARD.slots && !p.board.special.length && p.board.done === 0);
  story(p, 'dw_glass3');
  p.tasks.dw_glass3 = { state: 'active', progress: 0 };
  p.board.slots[0].progress = Math.min(1, taskDef(p.board.slots[0].id).goal.n - 1); p.board.done = 12;
  p.board.special = [{ id: letterNotice('bw_shiro').id, at: 2, state: 'active', progress: 0 }];
  p.flags.track = p.board.special[0].id;
  growPouch(p); refreshTasks(p);
  const got = await readCopy(await writeCopy(p)), q = got.profile || got.p || got;
  assert.deepEqual([q.board.slots, q.board.special, q.board.done], [p.board.slots, p.board.special, 12]);
  assert.equal(q.flags.track, p.flags.track);
  assert.deepEqual(CAMPAIGN_TASKS.map((t) => q.tasks[t.id]?.state), CAMPAIGN_TASKS.map((t) => p.tasks[t.id]?.state));
  assert.deepEqual([q.loadout.pouch.w, q.loadout.pouch.h], [p.loadout.pouch.w, p.loadout.pouch.h]);
});

test('the handover of a story request takes the thing that was entrusted to him', () => {
  const p = level(newProfile(), 14), t = STORY_TASKS.find((x) => x.goal.type === 'handover' && x.goal.place);
  p.tasks[t.id] = { state: 'active', progress: 0 };
  const it = newItem(t.goal.item);
  it.issued = true;
  autoPlace(p.stash, it);
  assert.equal(sellPrice(it, p), 0, 'nobody pays for it');
  assert.ok(handover(p, t.id).ok && p.tasks[t.id].state === 'done' && !countItem([p.stash], t.goal.item));
});

test('the ending has five to seven pictures with words, and every step of the story has something to tell', () => {
  assert.ok(ENDING.length >= 5 && ENDING.length <= 7 && ENDING.every((s) => /^assets\/title\//.test(s.img) && s.text.length));
  for (const t of STORY_TASKS) assert.ok(t.desc.length >= 20 && t.desc.length <= 110 && t.tale.length >= 12, t.id);
  assert.ok(def('dawn_lamp').rarity === 8);
});

test('the story and the diary of the keeper tell of the same night: where the five pieces went, how fast the light turns', () => {
  const diary = PAGES.map((q) => q.text).join(''), tales = STORY_TASKS.map((t) => t.desc + t.tale).join('');
  const word = { brick: '煉瓦倉庫街', foam: '消防の隊長', chainworks: '製鎖工場', pavilion: '旧病棟の棚' };
  const places = STORY_TASKS.filter((t) => t.part).map((t) => word[t.goal.place] || MAPS[t.goal.map].zones.find((z) => z.id === t.goal.place).name);
  assert.equal(places.length, 5);
  for (const w of places) assert.ok(diary.includes(w), w + ' is not in the diary');
  assert.ok(diary.includes('八秒に一度') && tales.includes('八秒に一度') && !tales.includes('十二秒'));
  assert.ok(!diary.includes('十二隻'), 'twelve are the ships of the refuge, not those of the smugglers');
});
