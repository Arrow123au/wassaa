// The second routes on the four shores. Test the real task order: a ride can count before the reward for its switch is claimed.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { RAID, XP } from '../js/config.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { clearAll } from '../js/core/events.js';
import { ITEMS } from '../js/data/items.js';
import { TRADER_TASKS } from '../js/data/jobs.js';
import { CAMPAIGN_TASKS } from '../js/data/campaign.js';
import { MAPS } from '../js/data/maps.js';
import { ALL_TASKS, TASK_BY_ID, goalPlace, goalText } from '../js/data/tasks.js';
import { wantedWeight } from '../js/data/wanted.js';
import { countItem } from '../js/game/inventory.js';
import { applyRaidResult, claimTask, giveItems, handover, migrate, newProfile, refreshTasks } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';

const routes = {
  port: ['sw_feeder', 'power_barge', 'outer_ferry'],
  refinery: ['sw_turbine', 'railcar', 'lifeboat'],
  shipyard: ['sw_bridge', 'carrier', 'mooring'],
  cape: ['sw_signallamp', 'signal_boat', 'gauge_pier'],
};
const added = ALL_TASKS.slice(64, 80);   // what follows them is the story of 霧が晴れる日 (js/data/campaign.js)
const here = (map) => added.filter((t) => t.goal.map === map);
const ride = (map, id) => here(map).find((t) => t.goal.extract === id);

function ready(t, level = t.minLevel) {
  const p = newProfile();
  p.level = level; p.xp = XP.levels[level - 1];
  p.flags.map = t.goal.map; p.flags.tutorial = false; p.stats.raids = 12;
  const collected = (id) => {
    const task = TASK_BY_ID[id];
    task.requires.forEach(collected);
    p.tasks[id] = { state: 'claimed', progress: task.goal.n };
  };
  t.requires.forEach(collected);
  refreshTasks(p);
  return p;
}

function claim(p, t) {
  const { id, giver, reward } = t, { credits, xp } = p, trust = p.trust[giver] || 0;
  const units = () => reward.items.map(([item]) => countItem([p.stash], item)), before = units();
  assert.equal(p.tasks[id].state, 'done', id);
  assert.ok(claimTask(p, id).ok, id);
  assert.equal(p.tasks[id].state, 'claimed');
  assert.equal(claimTask(p, id).ok, false);
  assert.equal(p.credits, credits + reward.cr);
  assert.equal(p.xp, xp + reward.xp);
  assert.equal(p.trust[giver], trust + (reward.trust || reward.cr));
  assert.deepEqual(units(), reward.items.map(([, n], i) => before[i] + n));
}

test('the first 64 jobs keep their ids, order and conditions. Four per shore follow, split over five traders', () => {
  // three of them name the district since finds became stingy: the thing they ask for lies there (js/raid/errand.js)
  const now = { lost_data: ['port', 'office', 2], fog_sample: ['port', 'clinic', 3], na_book: ['cape', 'weather', 7] }, was = { na_book: 6 };
  const prior = ALL_TASKS.slice(0, 64).map((t) => {
    if (!now[t.id]) return [t.id, t.goal, t.minLevel, t.requires];
    const { map, place, ...goal } = t.goal;
    assert.deepEqual([map, place, t.minLevel], now[t.id]);
    return [t.id, goal, was[t.id] ?? t.minLevel, t.requires];
  });
  assert.equal(createHash('sha256').update(JSON.stringify(prior)).digest('hex'), 'a6c7c3f457b8421d878da542400b5723b1ee3a6dc0c3af19e21d2a62b27bcb29');
  assert.equal(ALL_TASKS.length, 80 + CAMPAIGN_TASKS.length);
  assert.equal(TRADER_TASKS.length, 43);
  assert.deepEqual(TRADER_TASKS.slice(-16), added);
  assert.deepEqual(ALL_TASKS.slice(80), CAMPAIGN_TASKS);
  assert.equal(new Set(ALL_TASKS.map((t) => t.name)).size, ALL_TASKS.length);
  assert.deepEqual(new Set(added.map((t) => t.giver)), new Set(['yoichi', 'nagi', 'kanna', 'toji', 'yura']));
  for (const [map, [panel, vehicle, fixed]] of Object.entries(routes)) {
    const m = MAPS[map], list = here(map);
    assert.equal(list.length, 4);
    assert.deepEqual(list.filter((t) => t.goal.type === 'switch').map((t) => t.goal.switch), [panel]);
    assert.deepEqual(list.filter((t) => t.goal.type === 'extract_via').map((t) => t.goal.extract), [vehicle, fixed]);
    const [x, y, w, h] = m.core;
    for (const t of list) {
      const g = t.goal, ex = m.extracts.find((e) => e.id === g.extract);
      assert.equal(goalPlace(g), m.name);
      assert.ok(['switch', 'extract_via', 'kill', 'handover'].includes(g.type));
      assert.ok(t.requires.length && t.requires.every((id) => ALL_TASKS.indexOf(TASK_BY_ID[id]) < ALL_TASKS.indexOf(t)));
      assert.ok(t.minLevel > (m.minLevel || 1));
      if (g.type === 'extract_via') {
        assert.equal(ex.kind, g.extract === vehicle ? 'switch' : 'always');
        assert.ok(ex.rect[0] >= x + w || ex.rect[1] >= y + h);
        assert.equal(goalText(g), ex.name + (g.extract === fixed && map !== 'refinery' ? 'から' : 'で') + '脱出する');
      }
      if (g.type === 'handover') {
        assert.equal(ITEMS[g.item].map, map);
        assert.ok(ITEMS[g.item].rarity < 6 && !ITEMS[g.item].story);
        assert.equal(wantedWeight(g.item), 1, 'no change to ordinary loot weights');
        assert.deepEqual(m.zones.filter((z) => t.desc.includes(z.name)).map((z) => z.id), [g.place], t.id + ': the giver names the district where it lies');
      }
      for (const [id] of t.reward.items) assert.ok(!ITEMS[id].story && ITEMS[id].rarity < 6, id);
    }
  }
});

test('a BETA 1.6 save keeps all 64 states. Both the previous reward and the level are needed', () => {
  for (const t of added) {
    const low = ready(t, t.minLevel - 1);
    assert.equal(low.tasks[t.id].state, 'locked', t.id);
    const p = ready(t);
    assert.equal(p.tasks[t.id].state, 'active', t.id);
    const before = structuredClone(p.tasks);
    for (const job of added) delete p.tasks[job.id];
    // This simulates an older save only for the eight first jobs, whose prerequisites already existed.
    const q = migrate(p);
    for (const old of ALL_TASKS.slice(0, 64)) assert.deepEqual(q.tasks[old.id], before[old.id], old.id);
    assert.equal(q.tasks[t.id].state, t.requires.some((r) => added.includes(TASK_BY_ID[r])) ? 'locked' : 'active', t.id);
    const waiting = ready(t);
    waiting.tasks[t.id] = { state: 'locked', progress: 0 };
    waiting.tasks[t.requires[0]].state = 'done';
    refreshTasks(waiting);
    assert.equal(waiting.tasks[t.id].state, 'locked', t.id);
  }
});

for (const [map, [panel, vehicle, fixed]] of Object.entries(routes)) {
  test(map + ': actually operate the panel, ride home and transfer both rewards before claiming either', async (ctx) => {
    ctx.after(clearAll);
    const first = here(map).find((t) => t.goal.switch === panel), next = ride(map, vehicle);
    assert.deepEqual(next.requires, [first.id]);
    assert.equal(next.minLevel, first.minLevel);
    const p = ready(first), r = new Raid({ mapDef: MAPS[map], inv: p.loadout, profile: p, seed: 153 });
    const sw = r.switches.find((s) => s.id === panel), ex = r.extracts.find((e) => e.id === vehicle);
    assert.equal(ex.switchId, panel);
    assert.equal(goalText(first.goal), sw.name + 'を起動する');
    Object.assign(r.player, { x: sw.x, y: sw.y });
    r.updateInteract();
    assert.equal(r.interactTarget?.type, 'switch');
    assert.ok(r.interact());
    assert.equal(ex.openAt, r.t + ex.delay);
    Object.assign(r.player, { x: ex.x + ex.w / 2, y: ex.y + ex.h / 2 });
    r.t = ex.openAt; r.updateSwitchExtracts(); r.updateExtract(RAID.extractTime);
    assert.equal(r.result.exId, vehicle);
    applyRaidResult(p, r.result);
    assert.deepEqual(p.tasks[next.id], { state: 'locked', progress: 1 });
    assert.equal(claimTask(p, next.id).ok, false);
    const copy = readCopy(await writeCopy(p));
    assert.ok(copy.ok, copy.why);
    claim(copy.p, first);
    claim(copy.p, next);
  });

  test(map + ': a wrong destination, a missed departure or the old way out cannot replace ' + fixed, (ctx) => {
    ctx.after(clearAll);
    const job = ride(map, fixed), p = ready(job);
    const wrong = Object.keys(routes).find((m) => m !== map);
    for (const patch of [{ map: wrong }, { state: 'dead' }, { exId: MAPS[map].extracts[0].id }]) {
      const q = structuredClone(p);
      applyRaidResult(q, { map, exId: fixed, state: 'extracted', kills: {}, ...patch });
      assert.equal(q.tasks[job.id].progress, 0);
    }
    const r = new Raid({ mapDef: MAPS[map], inv: p.loadout, profile: p, seed: 72 });
    const ex = r.extracts.find((e) => e.id === fixed);
    Object.assign(r.player, { x: ex.x + ex.w / 2, y: ex.y + ex.h / 2 });
    r.updateExtract(RAID.extractTime);
    assert.equal(r.result.exId, fixed);
    applyRaidResult(p, r.result);
    claim(p, job);
  });
}

test('handovers ask for the two actual records, not another document or a trip to the map', () => {
  const documents = added.filter((t) => t.goal.type === 'handover');
  assert.deepEqual(documents.map((t) => t.goal.item), ['g_dc_pilot', 'g_dc_launch']);
  for (const t of documents) {
    const p = ready(t), other = documents.find((d) => d !== t).goal.item;
    assert.equal(giveItems(p.stash, other), 0);
    assert.equal(handover(p, t.id).ok, false);
    assert.equal(giveItems(p.stash, t.goal.item), 0);
    assert.ok(handover(p, t.id).done);
    assert.equal(countItem([p.stash], t.goal.item), 0);
    assert.equal(countItem([p.stash], other), 1);
    claim(p, t);
  }
});

test('weapon-specific kill credit at the refinery and shared warden credit at the cape stay local', () => {
  const kills = added.filter((t) => t.goal.type === 'kill');
  assert.deepEqual(kills.map((t) => t.goal.map), ['refinery', 'cape']);
  for (const t of kills) {
    const p = ready(t), { map, faction, n } = t.goal;
    const result = { state: 'extracted', party: 2, map, kills: { [faction]: 1 }, assists: { [faction]: n - 1 }, log: [[faction, 'pistol', 0, 2]] };
    applyRaidResult(p, { ...result, map: 'port' });
    assert.equal(p.tasks[t.id].progress, 0);
    applyRaidResult(p, result);
    if (map === 'refinery') {
      assert.equal(p.tasks[t.id].progress, 0);
      applyRaidResult(p, { ...result, kills: { stray: n }, log: Array.from({ length: n }, () => ['stray', 'smg', 0, 5]) });
    }
    claim(p, t);
  }
});
