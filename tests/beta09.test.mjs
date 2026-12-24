// FOGLINE BETA 0.9 comprehensive feature & regression tests.
// Covers:
//   1. 鴎崎検疫岬 (cape, Lv 7, 208x160, generator invariance, pathfinding, vault, paid gate, 55s cargo cage, boss 霧角,
//      36 locked containers & 36 keys, 鴎崎灯台局 68.4 MHz + 3 recordings + ar_gannet, CAPE_TASKS, js/render/cape.js)
//   2. Weather & Time-of-Day (light / heavy / rain / night, rain 0.72x noise attenuation, night visRange + lamp/thermal)
//   3. Hideout 6th module 通信室 (comms Lv 1..3, nextRaidSeed & commsIntel 100% agreement with new Raid)
//   4. 58 Bench Recipes (N4), 6 Traders' Expanded Voice Lines (G4), and 3 Hub BGM Tracks incl. 岬の灯 (G6)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { TILE, WEATHER, XP } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { HUB_TUNES, TUNES } from '../js/core/music.js';
import { MAPS, mapById } from '../js/data/maps.js';
import capeDef from '../js/data/map_cape.js';
import { ITEMS } from '../js/data/items.js';
import { LOCKS, LOCK_BY_ID } from '../js/data/locks.js';
import { STATIONS, RECORDINGS, recordingsFor } from '../js/data/signals.js';
import { CAPE_TASKS, SIGNAL_TASKS, ALL_TASKS } from '../js/data/tasks.js';
import { BROKER, TRADERS, TRADER_IDS } from '../js/data/traders.js';
import { MODULES, MODULE_IDS, RECIPES } from '../js/data/hideout.js';
import { newItem } from '../js/game/itemutil.js';
import { autoPlace, countItem } from '../js/game/inventory.js';
import { newProfile, migrate, beginRaid, applyRaidResult, giveItems, claimTask, offersFor } from '../js/game/profile.js';
import { upgrade, craft, unlockedRecipes } from '../js/game/hideout.js';
import { nextRaidSeed, commsIntel } from '../js/game/intel.js';
import { Raid } from '../js/raid/raid.js';
import { findPath } from '../js/world/path.js';
import { ownedTiles, paintCape, paintCapeGround, lighthouseBeam, drawGondola } from '../js/render/cape.js';
import { checkMap } from '../tools/mapcheck.mjs';
import { execFileSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function lvProfile(lv = 8, cr = 250000) {
  const p = newProfile();
  p.flags.tutorial = false;
  p.xp = XP.levels[Math.min(XP.levels.length - 1, lv - 1)];
  p.level = lv;
  p.credits = cr;
  migrate(p);
  return p;
}

function mockCtx() {
  const grad = { addColorStop() {} };
  return {
    fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, globalAlpha: 1, lineCap: 'butt', lineJoin: 'miter', font: '10px sans-serif',
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, rect() {}, quadraticCurveTo() {}, bezierCurveTo() {},
    fill() {}, stroke() {}, clip() {}, fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {},
    setLineDash() {}, createLinearGradient: () => grad, createRadialGradient: () => grad,
  };
}

test('BETA 0.9: 鴎崎検疫岬 passes mapcheck, matches mapgen_cape output, gates at Lv 7, and reaches every switch & extract', () => {
  const res = checkMap(capeDef);
  assert.deepEqual(res.errors, [], 'mapcheck errors');
  assert.deepEqual(res.warnings, [], 'mapcheck warnings');
  assert.equal(capeDef.id, 'cape');
  assert.equal(capeDef.name, '鴎崎検疫岬');
  assert.equal(capeDef.minLevel, 7);
  assert.deepEqual([capeDef.rows[0].length, capeDef.rows.length], [208, 160]);

  // Generator output matches js/data/map_cape.js byte-for-byte
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cape-')), tmpOut = path.join(dir, 'map.js');
  try {
    execFileSync(process.execPath, [path.join(root, 'tools/mapgen_cape.mjs'), '--out=' + tmpOut]);
    assert.equal(fs.readFileSync(tmpOut, 'utf8'), fs.readFileSync(path.join(root, 'js/data/map_cape.js'), 'utf8'), 'mapgen_cape byte-exact');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  // Level 7 unlock gate
  assert.equal(mapById('cape', 1).id, 'port');
  assert.equal(mapById('cape', 6).id, 'port');
  assert.equal(mapById('cape', 7).id, 'cape');

  // Every player spawn reaches both panels and all 7 extracts with the vault door sealed
  const p0 = lvProfile(8, 50000); const tm = new Raid({ mapDef: 'cape', inv: beginRaid(p0), profile: p0, seed: 7 }).map;
  const sw = capeDef.switches.find((s) => s.id === 'sw_winch');
  assert.ok(sw, 'sw_winch exists');
  const goals = [
    ...capeDef.switches.map(({ id, x, y }) => [id, x, y]),
    ...capeDef.extracts.map(({ id, rect: [x, y, w, h] }) => [id, x + Math.floor(w / 2), y + Math.floor(h / 2)]),
  ];
  for (const sp of capeDef.playerSpawns) {
    const sx = Array.isArray(sp) ? sp[0] : sp.x, sy = Array.isArray(sp) ? sp[1] : sp.y;
    for (const [gid, gx, gy] of goals) {
      let path = null;
      for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
        if (!tm.walkable(gx + dx, gy + dy)) continue;
        path = findPath(tm, (sx + 0.5) * TILE, (sy + 0.5) * TILE, (gx + dx + 0.5) * TILE, (gy + dy + 0.5) * TILE, { maxNodes: 20000 });
        if (path && path.length > 0) break;
      }
      assert.ok(path && path.length > 0, `spawn ${sx},${sy} -> ${gid}`);
    }
  }
});

test('BETA 0.9: 鴎崎検疫岬 raid mechanics — boss 霧角, vault D(76,9), 6,000 CR paid gate, 55s 荷揚げ籠, 36 locks & keys, 68.4 MHz radio', () => {
  assert.equal(LOCKS.cape.length, 36);
  for (let i = 1; i <= 36; i++) {
    const lid = 'cape_' + String(i).padStart(2, '0');
    const kid = 'key_' + lid;
    assert.ok(LOCK_BY_ID[lid], lid);
    assert.ok(ITEMS[kid] && ITEMS[kid].lock === lid, kid);
  }
  assert.equal(STATIONS.cape.name, '鴎崎灯台局');
  assert.equal(STATIONS.cape.frequency, '68.4');
  assert.equal(STATIONS.cape.cargo, 'v_lens');
  assert.equal(STATIONS.cape.weapon, 'ar_gannet');
  assert.equal(recordingsFor('cape').length, 3);
  assert.equal(CAPE_TASKS.length, 4);
  assert.equal(SIGNAL_TASKS.length, 12);
  assert.ok(fs.readFileSync(path.join(root, 'js/render/folk.js'), 'utf8').includes('PAL_KEEPER'), 'PAL_KEEPER defined in folk.js');

  const p = lvProfile(8, 50000);
  p.flags.map = 'cape';
  const r = new Raid({ mapDef: 'cape', inv: beginRaid(p), profile: p, seed: 42, fog: 'light', dev: { god: true } });

  // Boss 霧角 spawns with key_vault
  const boss = r.actors.find((a) => a.faction === 'boss');
  assert.ok(boss, 'boss spawned on cape');
  assert.equal(boss.name, '霧角');
  assert.ok((boss.inv.carry && boss.inv.carry.some((it) => it.id === 'key_vault')) || countItem([boss.inv.pockets, boss.inv.pouch, boss.inv.rig?.g, boss.inv.backpack?.g].filter(Boolean), 'key_vault') >= 1, '霧角 carries key_vault');

  // Vault door sealed until key_vault opens it
  assert.equal(r.map.walkable(76, 9), false);
  autoPlace(r.player.inv.pockets, newItem('key_vault'));
  r.player.x = (76 + 0.5) * TILE;
  r.player.y = (10 + 0.5) * TILE;
  r.update(1 / 60, null); r.interact();
  assert.equal(r.map.walkable(76, 9), true, 'vault opens with key_vault');

  // Switch sw_winch calls the cargo cage, which takes 55 s
  const sw = r.switches.find((s) => s.id === 'sw_winch');
  const gon = r.extracts.find((e) => e.id === 'gondola');
  assert.equal(gon.open, false);
  r.player.x = sw.x;
  r.player.y = sw.y;
  r.update(1 / 60, null); r.interact();
  assert.equal(sw.on, true);
  for (let t = 0; t < 108; t++) r.update(0.5, null);
  assert.equal(gon.open, false, 'cage still climbing at 54s');
  for (let t = 0; t < 4; t++) r.update(0.5, null);
  assert.equal(gon.open, true, 'cage arrives at 55s');

  // Paid gate 検疫通用門 costs 6,000 CR
  const gate = r.extracts.find((e) => e.id === 'quarantine_gate');
  assert.equal(gate.cost, 6000);
  const crBefore = p.credits;
  r.player.x = gate.x + gate.w / 2;
  r.player.y = gate.y + gate.h / 2;
  r.update(1 / 60, null); r.interact();
  assert.equal(gate.paid, true);
  assert.equal(p.credits, crBefore - 6000);

  // Cape custom renderer runs cleanly across all landmarks, beam and cargo cage
  const owned = ownedTiles(r.map);
  assert.ok(owned.reduce((a, b) => a + b, 0) > 100, 'cape landmarks own tiles');
  const ctx = mockCtx();
  paintCapeGround(ctx, capeDef, TILE, 0, 0, 114, 86);
  paintCape(ctx, capeDef, TILE, 0, 0, 114, 86);
  const beam = lighthouseBeam(capeDef, 12.5, 'night');
  assert.ok(beam && Number.isFinite(beam.x) && Number.isFinite(beam.y) && Number.isFinite(beam.ang), 'rotating Fresnel beam');
  drawGondola(ctx, capeDef.cable, gon, 12.5, TILE, () => true);
});

test('BETA 0.9: Weather & Time-of-Day (N2) — 4 conditions roll, rain dampens footsteps & gunshots, night amplifies lamps & thermals', () => {
  assert.deepEqual(Object.keys(WEATHER), ['light', 'heavy', 'rain', 'night']);
  const seen = new Set();
  const p = lvProfile(8, 50000);
  for (let seed = 1; seed <= 80; seed++) {
    const r = new Raid({ mapDef: 'port', inv: beginRaid(p), profile: p, seed });
    seen.add(r.cond.fog);
    applyRaidResult(p, { state: 'extracted', map: 'port', time: 10 }, { net: false });
  }
  assert.deepEqual([...seen].sort(), ['heavy', 'light', 'night', 'rain'], 'all 4 weather/time conditions roll');

  // Rain dampens step / shot / impact / loot noise to 0.72x, while keeping signal / switch intact
  const rLight = new Raid({ mapDef: 'port', inv: beginRaid(p), profile: p, seed: 11, fog: 'light' });
  applyRaidResult(p, { state: 'extracted', map: 'port', time: 10 }, { net: false });
  const rRain = new Raid({ mapDef: 'port', inv: beginRaid(p), profile: p, seed: 11, fog: 'rain' });
  applyRaidResult(p, { state: 'extracted', map: 'port', time: 10 }, { net: false });

  rLight.noises = []; rRain.noises = [];
  rLight.emitNoise(100, 100, 1000, 'shot', null);
  rRain.emitNoise(100, 100, 1000, 'shot', null);
  assert.equal(rLight.noises[0].r, 1000);
  assert.equal(rRain.noises[0].r, 720, 'rain attenuates gunshot hearing radius to 0.72x');

  rRain.noises = [];
  rRain.emitNoise(100, 100, 500, 'signal', null);
  assert.equal(rRain.noises[0].r, 500, 'radio broadcast is not attenuated by rain');

  // Night lowers base visRange to 340, boosts weapon lamp cone & thermal sight range
  const rNight = new Raid({ mapDef: 'cape', inv: beginRaid(p), profile: p, seed: 19, fog: 'night' });
  assert.equal(rNight.cond.visRange, 340);
  assert.equal(rNight.cond.lampMul, 1.45);
  assert.equal(rNight.cond.heatMul, 1.25);
  rNight.updateView();
  const baseR = rNight.view.R;

  // Attach a lamp tactical part and a thermal sight to the player's primary rifle
  const gunLamp = newItem('ar_kestrel', { p: { tac: 'tac_l_sagyo' }, ld: { a: 'a556_fmj', n: 30 } });
  rNight.player.inv.primary = gunLamp;
  rNight.player.wi = 0;
  rNight.player.syncFromInv();
  rNight.updateView();
  assert.ok(rNight.player.lamp > 0 && rNight.view.R > baseR, 'weapon lamp extends close-range night visibility');

  rNight.player.inv.primary = newItem('ar_kestrel', { p: { st: 'st_th_koba' }, ld: { a: 'a556_fmj', n: 30 } });
  rNight.player.aiming = true;
  rNight.player.syncFromInv();
  for (let i = 0; i < 60; i++) rNight.updateView();   // until the eye has settled behind the glass
  assert.ok(rNight.view.heat > rNight.view.R2, 'at night a thermal sight shows people beyond the end of the usual sight');
  applyRaidResult(p, { state: 'extracted', map: 'cape', time: 10 }, { net: false });
});

test('BETA 0.9: 通信室 (comms, N3) — Lv 1..3 upgrades and 100% seed agreement between commsIntel and actual Raid', () => {
  assert.ok(MODULE_IDS.includes('comms'));
  const p = lvProfile(8, 500000);
  p.stash.items = [];
  for (let lv = 1; lv <= 3; lv++) {
    for (const [iid, n] of MODULES.comms.levels[lv - 1].items) assert.equal(giveItems(p.stash, iid, n), 0);
    const up = upgrade(p, 'comms');
    assert.equal(up.ok, true, up.msg);
    assert.equal(p.hideout.comms, lv);
  }

  // Across all 4 maps and multiple raid rounds, commsIntel before deploy matches the spawned Raid 100%
  for (const mapId of ['port', 'refinery', 'shipyard', 'cape']) {
    for (let round = 0; round < 6; round++) {
      const intel = commsIntel(p, mapId);
      const seed = nextRaidSeed(p, mapId);
      assert.equal(intel.seed, seed);
      assert.equal(intel.confirmed, true);
      assert.equal(intel.forecast, intel.cond.label + '（確定）');

      const near = (p.stats.raids | 0) < 2;   // before beginRaid() counts this one; more on all this in tests/intel.test.mjs
      const raid = new Raid({ mapDef: mapId, inv: beginRaid(p), profile: p, seed, near });
      assert.equal(raid.cond.fog, intel.cond.fog, `${mapId} weather matches commsIntel`);
      assert.equal(Math.round(raid.supplyDropAt), intel.dropAt, `${mapId} supplyDropAt matches commsIntel`);
      const actualZone = raid.map.zoneAt(raid.signal.radio.tx, raid.signal.radio.ty)?.name;
      if (actualZone) assert.equal(actualZone, intel.radioZone, `${mapId} receiver zone matches commsIntel`);
      else assert.ok(raid.map.zones.some((z) => intel.radioZone === z.name + 'の外れ'), `${mapId} receiver between two zones: ${intel.radioZone}`);

      for (const ce of intel.chanceExtracts) {
        const ex = raid.extracts.find((e) => e.id === ce.id);
        assert.equal(ex.open, ce.open, `${mapId} ${ce.id} open matches commsIntel`);
        assert.equal(ex.known, true, `${mapId} ${ce.id} is pre-marked known at Lv3 comms`);
      }
      applyRaidResult(p, { state: 'extracted', map: mapId, time: 130 }, { net: false });
    }
  }

  // Without Lv2 comms, forecast is a 2-way pair that always includes the true weather, and chance extracts start unknown
  p.hideout.comms = 0;
  const unconfirmed = commsIntel(p, 'cape');
  assert.equal(unconfirmed.confirmed, false);
  assert.ok(unconfirmed.forecast.includes(unconfirmed.cond.label), '2-way forecast includes true weather');
  const raidNoComms = new Raid({ mapDef: 'cape', inv: beginRaid(p), profile: p, seed: unconfirmed.seed, near: (p.stats.raids | 0) <= 2 });
  assert.equal(raidNoComms.extracts.find((e) => e.kind === 'chance').known, false);
  applyRaidResult(p, { state: 'extracted', map: 'cape', time: 20 }, { net: false });
});

test('BETA 0.9: 58 Bench Recipes (N4), Expanded 6 Traders Voice Lines (G4), and New Hub BGM 岬の灯 (G6)', () => {
  // 58 recipes: 19 at Lv 1, 22 at Lv 2, 17 at Lv 3 (tests/release.test.mjs looks at the 26 of 潮の記憶), every one craftable
  assert.deepEqual([1, 2, 3].map((lv) => RECIPES.filter((r) => r.bench === lv).length), [19, 22, 17]);
  assert.equal(new Set(RECIPES.map((r) => r.out[0])).size, RECIPES.length, 'no two recipes make the same thing');

  const p = lvProfile(10, 500000);
  p.hideout.bench = 3;
  assert.equal(unlockedRecipes(p).length, 58);
  for (const r of RECIPES) {
    p.stash.items = [];
    for (const [iid, n] of r.in) assert.equal(giveItems(p.stash, iid, n), 0, r.id + ' give ' + iid);
    const res = craft(p, r.id);
    assert.equal(res.ok, true, r.id + ': ' + res.msg);
    assert.equal(countItem([p.stash], r.out[0]), r.out[1], r.id + ' output count');
  }

  // 6 traders expanded lines
  assert.ok(BROKER.greeting.length >= 6, 'Minato greetings expanded');
  for (const id of TRADER_IDS) {
    const tr = TRADERS[id];
    assert.ok(Array.isArray(tr.greeting) && tr.greeting.length >= 5, id + ' greeting >= 5');
    assert.ok(tr.lines && tr.lines.buy.length >= 3 && tr.lines.sell.length >= 3, id + ' buy/sell lines >= 3');
  }

  // 3 selectable hub BGM tracks including capehorn (岬の灯) + assets on disk
  assert.deepEqual(HUB_TUNES, ['lantern', 'lowtide', 'capehorn']);
  assert.equal(TUNES.capehorn.name, '岬の灯');
  assert.equal(TUNES.capehorn.file, 'assets/bgm_cape.mp3');
  assert.ok(fs.existsSync(path.join(root, 'assets/bgm_cape.mp3')), 'assets/bgm_cape.mp3 exists');
  assert.ok(fs.statSync(path.join(root, 'assets/bgm_cape.mp3')).size > 100000, 'bgm_cape.mp3 non-trivial');
  assert.ok(fs.existsSync(path.join(root, 'assets/cape_concept.jpg')), 'assets/cape_concept.jpg exists');

  // Completing cape_watch unlocks ar_gannet for repeat purchase
  const q = lvProfile(9, 200000);
  q.tasks.cape_call.state = 'claimed';
  q.tasks.cape_lens.state = 'claimed';
  q.tasks.cape_watch.state = 'done';
  q.tasks.cape_watch.progress = 3;
  assert.equal(offersFor(q).some((o) => o.id === 'ar_gannet'), false);
  assert.equal(claimTask(q, 'cape_watch').ok, true);
  assert.equal(offersFor(q).find((o) => o.id === 'ar_gannet')?.locked, false);
});
