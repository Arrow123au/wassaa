// Wide maps keep the old save coordinates, locks and story locations intact.
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { MAPS } from '../js/data/maps.js';
import { RAID, TILE, XP } from '../js/config.js';
import { GameMap } from '../js/world/map.js';
import { findPath } from '../js/world/path.js';
import { drawEntry, Raid } from '../js/raid/raid.js';
import { clearAll } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { itemValue } from '../js/game/itemutil.js';
import { newProfile, migrate } from '../js/game/profile.js';
import { checkMap } from '../tools/mapcheck.mjs';
import { extend } from '../tools/mapwide.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const plans = {
  port: {
    size: [224, 168], strayCap: 38, groundLoot: [81, 105], goods: 0.6, wave: [3, 5], water: [120, 80],
    decks: [[90, 79, 27, 8], [74, 150, 55, 10], [138, 16, 12, 12]], sky: [[104, 83], [93, 154], [144, 21]], roof: [[93, 83], [105, 156], [127, 8]],
    openings: [[119, 9, 1, 4, ':'], [119, 58, 1, 4, '.'], [119, 70, 1, 3, ','], [119, 73, 1, 5, '.'], [83, 86, 4, 4, '.']],
    totals: [23, 330, 66, 18, 9],
    boxes: {
      roundhouse: 22, substation: 18, brick: 26, coldstore: 20, eastlanding: 14, crewhouse: 20, nets: 12,
      terminal: 32, linerpier: 14, exportcars: 12, silo: 14, buoys: 10, redlight: 9,
    },
    cache: [81, 124, 6, 5, 'KKSW'],
    ride: ['sw_feeder', 'power_barge', 60],
  },
  refinery: {
    size: [184, 152], strayCap: 31, groundLoot: [83, 109], wave: [3, 4], water: [100, 40],
    decks: [[88, 1, 20, 3], [178, 40, 4, 26], [111, 59, 9, 9], [130, 59, 9, 9], [155, 83, 12, 17], [156, 107, 10, 2], [156, 109, 4, 8], [106, 137, 5, 10], [127, 137, 5, 10]],
    sky: [[94, 2], [181, 45], [116, 60], [160, 92], [157, 108], [159, 113], [108, 142]], roof: [[163, 113], [160, 119], [125, 53]],
    openings: [[8, 79, 4, 1, '"'], [30, 79, 4, 1, ':'], [88, 1, 12, 3, '='], [88, 68, 12, 4, ':']],
    totals: [20, 285, 56, 15, 7],
    boxes: {
      spheres: 14, cracker: 30, powerhouse: 22, sulfur: 12, lorries: 18, ponds: 10,
      quality: 24, oldhomes: 14, foam: 17, sunken: 18, intake: 10,
    },
    cache: [161, 110, 5, 6, 'KSW'],
    ride: ['sw_turbine', 'railcar', 50],
  },
  shipyard: {
    size: [200, 160], strayCap: 42, groundLoot: [80, 104], wave: [3, 5], water: [114, 92],
    decks: [[130, 72, 24, 2], [113, 118, 28, 6]], sky: [[132, 72], [152, 73], [117, 120]], roof: [[140, 51], [132, 92], [164, 118], [186, 119], [150, 96], [175, 95]],
    dry: [[140, 96], [160, 95], [185, 97], [171, 126], [170, 121], [170, 19]],
    openings: [[98, 1, 12, 4, '.'], [98, 72, 12, 4, '.'], [50, 83, 7, 1, '.'], [1, 83, 6, 1, ':']],
    bridgeCover: [[99, 1, 2, 1], [105, 4, 2, 1], [99, 75, 2, 1], [105, 72, 2, 1]],
    totals: [20, 310, 71, 17, 7],
    boxes: {
      mould: 20, propeller: 22, chainworks: 20, rafts: 12, towtank: 24, subshed: 34,
      bascule: 10, breakers: 20, crewhuts: 18, scrap: 12, boilers: 12,
    },
    cache: [169, 126, 2, 9, 'MSW'],
    ride: ['sw_bridge', 'carrier', 55],
  },
  cape: {
    size: [208, 160], strayCap: 45, groundLoot: [75, 99], wave: [3, 5], water: [114, 43],
    decks: [[98, 43, 5, 7], [114, 18, 12, 4], [110, 118, 22, 4], [155, 21, 2, 6], [179, 8, 4, 2], [191, 8, 4, 2], [179, 26, 4, 2], [191, 26, 4, 2],
      [186, 13, 2, 3], [180, 51, 9, 36], [84, 147, 5, 11], [6, 154, 5, 4]],
    sky: [[100, 45], [120, 20], [118, 119], [155, 24], [180, 8], [193, 27], [184, 60], [184, 72], [86, 152], [8, 155]],
    roof: [[186, 8], [186, 20], [152, 57], [137, 73], [181, 62], [196, 74], [197, 143], [41, 140], [96, 141], [8, 33]],
    openings: [[99, 18, 15, 4, '.'], [103, 70, 11, 4, ':'], [40, 80, 6, 6, ':']],
    bridgeCover: [[101, 18, 2, 1], [107, 21, 2, 1], [113, 18, 1, 1], [104, 73, 2, 1], [110, 70, 2, 1], [40, 81, 1, 2]],
    totals: [19, 295, 79, 12, 7],
    boxes: {
      soundwalls: 18, battery: 22, farward: 36, stranded: 26, saltpans: 14,
      pilots: 18, graves: 12, furnace: 22, gullrocks: 12, tidegauge: 16,
    },
    cache: [153, 16, 6, 4, 'FFKW'],
    ride: ['sw_signallamp', 'signal_boat', 55],
  },
};

function paint(rows, [x, y, w, h], tile) {
  for (let j = y; j < y + h; j++) rows[j] = rows[j].slice(0, x) + tile.repeat(w) + rows[j].slice(x + w);
}

test('the wide builder refuses a stroke into the core, including the far end of a block', () => {
  const base = { rows: ['#####', '#...#', '#####'] };
  const plan = { size: [10, 6], land: [], cross: [], opened: [[4, 1, 1, 1, '.']] };
  const kit = extend(base, plan, 1);
  assert.throws(() => kit.mark(2, 1, 'K'), /Protected core/);
  assert.throws(() => kit.fill(4, 1, 2, 2, '.'), /Protected core/);
  assert.throws(() => kit.decal('track', 4, 1, 3, 1.5), /Protected core/);
  assert.throws(() => kit.prop('shed', 4, 1, 1, 2), /Protected core/);
  assert.throws(() => kit.district('old', '元の地区', [2, 1, 4, 1], 1, () => {}), /Protected core/);
  assert.throws(() => kit.finish([], [['exit', '船', [1, 1, 3, 1], 'always']], { x: 4, y: 1 }), /Protected core/);
  assert.throws(() => kit.finish([], [], { x: 1, y: 1 }), /Protected core/);
  assert.doesNotThrow(() => kit.decal('track', 4, 1, 3, 1));
  assert.equal(base.rows[1], '#...#');
});

for (const [id, spec] of Object.entries(plans)) {
  const m = MAPS[id];
  const core = JSON.parse(readFileSync(join(root, 'tests/fixtures/core_' + id + '.json'), 'utf8'));
  const bytes = readFileSync(join(root, 'js/data/map_' + id + '.js'));

  test(id + ': the original tiles except the approved openings and all original records in order', () => {
    const w = core.rows[0].length, h = core.rows.length;
    assert.deepEqual(m.core, [0, 0, w, h]);
    assert.deepEqual(m.opened, spec.openings.map(r => r.slice(0, 4)));
    const rows = core.rows.slice();
    for (const r of spec.openings) paint(rows, r, r[4]);
    // On the long sea crossings the edge has low cover. All other opened cells must be bare floor.
    for (const r of spec.bridgeCover || []) {
      const [x, y, w, h] = r;
      assert.ok(spec.openings.some(([i, j, a, b]) => x >= i && y >= j && x + w <= i + a && y + h <= j + b));
      paint(rows, r, 'c');
    }
    assert.deepEqual(m.rows.slice(0, h).map(row => row.slice(0, w)), rows);
    for (const [key, value] of Object.entries(core)) {
      if (key === 'rows' || key === 'strayCap') continue;
      const current = Array.isArray(value) ? m[key].slice(0, value.length) : m[key];
      assert.deepEqual(current, value, key);
    }
    for (const key of ['timeLimit', 'rivals', 'strayCap', 'groundLoot', 'goods', 'wave', 'decks']) {
      assert.deepEqual(m[key], ({ timeLimit: 900, rivals: 5, ...spec })[key], key);
    }
    for (const key of ['props', 'decals']) for (const piece of m[key].slice(core[key]?.length || 0)) {
      assert.ok(piece.w <= 16 && piece.h <= 16, piece.kind);
      for (let y = Math.floor(piece.y); y < piece.y + piece.h; y++) {
        for (let x = Math.floor(piece.x); x < piece.x + piece.w; x++) {
          if (x >= w || y >= h) continue;
          assert.ok(m.opened.some(([a, b, dx, dy]) => x >= a && x < a + dx && y >= b && y < b + dy), piece.kind);
        }
      }
    }
  });

  test(id + ': generator output matches the committed file byte for byte', t => {
    const dir = mkdtempSync(join(tmpdir(), 'fogline-map-'));
    t.after(() => rmSync(dir, { recursive: true, force: true }));
    const out = join(dir, 'map.js');
    const script = 'tools/mapgen' + (id === 'port' ? '' : '_' + id) + '.mjs';
    execFileSync(process.execPath, [script, '--out=' + out], { cwd: root });
    assert.ok(readFileSync(out).equals(bytes), 'regenerate ' + id + ' with ' + script);
  });

  test(id + ': capacity, dimensions, cover, opening paths, density and room for four', () => {
    const { errors, warnings, stats } = checkMap(m, { bytes: bytes.length });
    assert.deepEqual(errors, []);
    assert.deepEqual(warnings, []);
    assert.deepEqual([m.rows[0].length, m.rows.length], spec.size);
    const enemies = m.strayCap - 3 + stats.ai.warden + m.rivals + 1 + m.boss.guards;
    assert.deepEqual([m.zones.length, stats.containers, enemies, m.playerSpawns.length, m.extracts.length], spec.totals);
    assert.equal(stats.entrySpace.length, m.playerSpawns.length);
    assert.ok(stats.entrySpace.every(n => n >= 8));
  });

  // More strays per tile than on the old ground cost the first minutes: with 48 at the port 29 % of the raids ended within two of them (before: 20 %).
  test(id + ': as many strays per floor tile at the start as before it was widened', () => {
    const floor = (rows) => rows.reduce((n, row) => n + [...row].filter(ch => '",.:_=+PB'.includes(ch)).length, 0);
    const old = (core.strayCap ?? RAID.strayCap) - 3, now = m.strayCap - 3, more = floor(m.rows) / floor(core.rows);
    assert.ok(now > old * more * 0.9 && now < old * more * 1.1, 'strayCap: about ' + Math.round(3 + old * more));
  });

  test(id + ': a deck lies under the open sky, a hall under its roof, and both are made of metal', () => {
    const map = new GameMap(m);
    for (const [x, y] of spec.sky) assert.ok(map.floorChar(x, y) === '=' && !map.isIndoor(x, y), 'open: ' + [x, y]);
    for (const [x, y] of spec.roof) assert.ok(map.isIndoor(x, y) && map.roofed(x, y), 'roofed: ' + [x, y]);
    for (const [x, y] of spec.dry || []) assert.ok(!map.walkable(x, y) && map.roofed(x, y), 'a basin or a machine inside a hall: ' + [x, y]);
    for (const [x, y] of spec.sky) assert.ok(!map.roofed(x, y), 'open: ' + [x, y]);
  });

  test(id + ': the new districts have the planned stock and the hidden room is stocked', () => {
    function contents([x, y, w, h]) {
      const tiles = m.rows.slice(y, y + h).map(row => row.slice(x, x + w)).join('');
      return [...tiles].filter(c => 'KWMFXSLB'.includes(c)).sort().join('');
    }
    const districts = m.zones.slice(core.zones.length);
    assert.deepEqual(districts.map(z => z.id), Object.keys(spec.boxes));
    for (const z of districts) assert.equal(contents(z.rect).length, spec.boxes[z.id], z.id);
    assert.equal(contents(spec.cache), spec.cache[4]);
  });

  test(id + ': every entry reaches every exit, panel and the locked door, then the open door', () => {
    const map = new GameMap(m), center = i => (i + .5) * TILE;
    const goals = m.extracts.map(({ rect: [x, y, w, h] }) => [x + Math.floor(w / 2), y + Math.floor(h / 2)]);
    goals.push(...m.switches.map(s => [s.x, s.y]));
    assert.equal(map.doors.length, 4);
    assert.equal(map.doors.filter(dr => !dr.vault).length, 1);
    assert.ok(!map.doors[0].vault);
    assert.deepEqual(map.doors.slice(1).map(dr => dr.vault.grade), [1, 2, 3]);
    const [{ tx, ty }] = map.doors;
    const outside = [[tx - 1, ty], [tx + 1, ty], [tx, ty - 1], [tx, ty + 1]].find(([x, y]) => map.reachable(x, y));
    assert.ok(outside, 'the vault door must be approachable from outside');
    function visit([x, y]) {
      for (const p of m.playerSpawns) {
        const end = [center(x), center(y)];
        const path = findPath(map, center(p.x), center(p.y), ...end, { snap: 0, maxNodes: map.w * map.h });
        assert.deepEqual(path?.slice(-2), end, 'path from ' + [p.x, p.y] + ' to ' + [x, y]);
      }
    }
    [...goals, outside].forEach(visit);
    assert.ok(map.setDoorOpen(tx, ty));
    visit([tx, ty]);
    for (const { tx: x, ty: y, vault: v } of map.doors.slice(1)) {
      visit([x + v.dx, y + v.dy]);
      assert.equal(map.reachable(v.cx, v.cy), false);
      assert.ok(map.setDoorOpen(x, y));
      visit([v.cx, v.cy]);
    }
  });

  // A shortest path alone can miss a blocked side entrance or a one-tile bottleneck.
  test(id + ': each new doorway can be closed and all new destinations share a two-tile route', () => {
    const map = new GameMap(m), { w, h } = map, walk = new Uint8Array(w * h);
    const steps = [-1, 1, -w, w], doors = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      walk[i] = map.walkable(x, y);
      if (x >= m.core[2] || y >= m.core[3]) doors[i] = m.rows[y][x] === '+';
    }
    // Outside edges are closed. Treat one contiguous group of + tiles as one door.
    function fill(start, canEnter) {
      const seen = new Uint8Array(w * h), q = [start];
      assert.ok(canEnter(start));
      seen[start] = 1;
      for (let k = 0; k < q.length; k++) for (const d of steps) {
        const j = q[k] + d;
        if (seen[j] || !canEnter(j)) continue;
        seen[j] = 1;
        q.push(j);
      }
      return { seen, q };
    }
    const entries = m.playerSpawns.slice(core.playerSpawns.length);
    const start = entries[0].y * w + entries[0].x;
    const floor = fill(start, i => walk[i]).q.length;
    for (let i = 0; i < doors.length; i++) {
      if (!doors[i]) continue;
      const group = fill(i, j => doors[j]).q;
      for (const j of group) doors[j] = walk[j] = 0;
      assert.equal(fill(start, j => walk[j]).q.length + group.length, floor, 'door at ' + [i % w, Math.floor(i / w)]);
      for (const j of group) walk[j] = 1;
    }
    const wide = i => walk[i] && walk[i + 1] && walk[i + w] && walk[i + w + 1];
    const pads = i => [i, i - 1, i - w, i - w - 1].filter(wide);
    const routes = fill(pads(start)[0], wide).seen;
    const exits = m.extracts.slice(core.extracts.length).map(({ rect: [x, y] }) => ({ x, y }));
    for (const { x, y } of [...entries, ...exits, ...m.switches.slice(core.switches.length)]) {
      assert.ok(pads(y * w + x).some(i => routes[i]), 'no two-tile route at ' + [x, y]);
    }
  });

  test(id + ': the second ride has its own panel, arrival time and extraction result', t => {
    t.after(clearAll);
    const profile = newProfile(), [panelId, exitId, delay] = spec.ride;
    const raid = new Raid({ mapDef: m, inv: profile.loadout, profile, seed: 31 });
    const [original, panel] = raid.switches;
    const rides = raid.extracts.filter(e => e.kind === 'switch');
    assert.deepEqual(rides.map(e => e.switchId), [original.id, panelId]);
    const [old, ride] = rides;
    assert.equal(panel.id, panelId);
    assert.equal(ride.id, exitId);
    assert.equal(ride.delay, delay);
    assert.ok(!raid.usable(ride));
    raid.t = 10;
    Object.assign(raid.player, { x: panel.x, y: panel.y });
    raid.updateInteract();
    assert.equal(raid.interactTarget?.type, 'switch');
    assert.ok(raid.interact());
    assert.ok(panel.on && !original.on);
    assert.deepEqual(raid.stats.switches, [panelId]);
    assert.equal(ride.openAt, 10 + delay);
    Object.assign(raid.player, { x: ride.x + ride.w / 2, y: ride.y + ride.h / 2 });
    raid.t = ride.openAt - .01;
    raid.updateSwitchExtracts();
    raid.updateExtract(RAID.extractTime);
    assert.ok(!ride.open && !raid.usable(ride));
    assert.equal(raid.result, null);
    raid.t = ride.openAt;
    raid.updateSwitchExtracts();
    assert.equal(old.openAt, null);
    assert.ok(!old.open && !raid.usable(old));
    assert.ok(ride.open && raid.usable(ride));
    raid.updateExtract(RAID.extractTime);
    assert.equal(raid.result.exId, exitId);
  });

  // The first raids may begin anywhere, also next to an exit. The lot is drawn 40 times in each of 60 worlds: what a single world holds
  // changes with every number of the balance, and an entry in the middle of the old town wins only once in a few hundred raids.
  test(id + ': all entries participate in the lot of the early raids, including entries close to exits', t => {
    t.after(clearAll);
    const spawns = m.playerSpawns.map(({ x, y }) => [x, y]), usage = new Map(spawns.map(e => [e.join(','), 0]));
    const tile = at => at.map(a => Math.floor(a / TILE)).join(',');
    for (let i = 1; i <= 60; i++) {
      clearAll();
      const p = newProfile();
      p.xp = XP.levels[(m.minLevel || 1) - 1];
      p.flags.map = id;
      const profile = migrate(p);
      const raid = new Raid({ mapDef: m, inv: profile.loadout, profile, seed: i * 31, near: true });
      assert.ok(usage.has(tile(raid.start)), 'the raid begins at an entry: ' + tile(raid.start));
      const foes = raid.actors.filter(a => a.kind !== 'player'), rng = makeRng(i * 977);
      for (let k = 0; k < 40; k++) { const key = tile(drawEntry(spawns, foes, rng)); usage.set(key, usage.get(key) + 1); }
    }
    for (const [key, count] of usage) {
      if (id === 'cape' && key === '98,53') continue; // original fallback for late rivals
      assert.ok(count >= 3, key + ' used only ' + count + ' times');
    }
  });

  // Nothing is locked in the new districts yet, and what is locked is worth three times as much. The open boxes at least must pay alike.
  test(id + ': an open box of the new ground is worth as much as an open one of the old', t => {
    t.after(clearAll);
    const worth = [[], []];
    for (let i = 1; i <= 16; i++) {
      clearAll();
      const raid = new Raid({ mapDef: m, inv: newProfile().loadout, seed: i * 77 });
      for (const c of raid.containers) if (!c.lock) worth[+(c.tx >= m.core[2] || c.ty >= m.core[3])].push(c.grid.items.reduce((sum, e) => sum + itemValue(e.it), 0));
    }
    const [old, fresh] = worth.map(list => list.reduce((a, b) => a + b, 0) / list.length);
    assert.ok(fresh > 0.92 * old && fresh < 1.25 * old, 'old ' + Math.round(old) + ', new ' + Math.round(fresh) + ': change `goods` in the plan');
  });

  test(id + ': the checker detects damage to each new invariant', () => {
    function broken(change, pattern) {
      const copy = structuredClone(m);
      change(copy);
      const { errors, ok } = checkMap(copy);
      assert.equal(ok, false, String(pattern));
      assert.match(errors.join('\n'), pattern);
    }
    broken(copy => {
      const { x, y } = copy.playerSpawns.at(-1);
      paint(copy.rows, [x - 1, y - 1, 3, 3], '#');
      paint(copy.rows, [x, y, 1, 1], 'P');
    }, /entry space/);
    broken(copy => { copy.extracts.at(-1).rect.splice(2, 2, 3, 3); }, /extract floor/);
    broken(copy => { delete copy.aiSpawns.findLast(a => a.faction === 'warden').post; }, /warden without post/);
    broken(copy => { copy.strayCap += 100; }, /stray capacity/);
    broken(copy => {
      const fresh = copy.playerSpawns.slice(core.playerSpawns.length), away = a => Math.min(...fresh.map(p => Math.hypot(a.x - p.x, a.y - p.y)));
      copy.aiSpawns.filter(a => a.faction === 'warden').sort((a, b) => away(a) - away(b))[0].n = 5;
    }, /entry \d+,\d+ has \d+ wardens within 45 tiles/);
    broken(copy => { paint(copy.rows, [...spec.water, 1, 1], '#'); }, /water route blocked/);
    if (id === 'cape') {
      broken(copy => { paint(copy.rows, [130, 46, 1, 1], '#'); }, /cable route blocked/);
      assert.deepEqual(m.switches[1], { id: 'sw_signallamp', name: '砲台の信号灯', x: 186, y: 20 });
      assert.deepEqual(m.props.find(p => p.kind === 'anchorTower'), { kind: 'anchorTower', x: 145, y: 44, w: 3, h: 6 });
      assert.deepEqual(m.rows.slice(44, 50).map(row => row.slice(145, 148)), Array(6).fill('###'));
      for (const p of m.playerSpawns.slice(core.playerSpawns.length)) assert.ok(p.x < 34);
    }
    for (const [k, mouth] of m.opened.entries()) {
      broken(copy => { paint(copy.rows, mouth, '#'); }, new RegExp('opening ' + (k + 1) + ' alone'));
    }
    assert.ok(checkMap(m, { bytes: 70001 }).warnings.some(s => s.includes('mapBytes')));
    const empty = structuredClone(m);
    // A barren, uninterrupted lot to the east must trigger distance and sight warnings.
    paint(empty.rows, [core.rows[0].length, 1, m.rows[0].length - core.rows[0].length - 1, m.rows.length - 2], '.');
    const flat = checkMap(empty);
    for (const key of ['boxesPer1000', 'boxWalk', 'boxFarPct', 'sightOpenPct', 'newCoverGap']) {
      assert.ok(flat.warnings.some(w => w.startsWith(key + ' ')), key);
    }
    // Isolated tall columns give the renderer far too many edges.
    for (let y = 2; y < m.rows.length - 2; y += 2) {
      for (let x = core.rows[0].length + 1; x < m.rows[0].length - 2; x += 2) paint(empty.rows, [x, y, 1, 1], '#');
    }
    assert.ok(checkMap(empty).warnings.some(w => w.startsWith('sightSegments ')));
  });
}
