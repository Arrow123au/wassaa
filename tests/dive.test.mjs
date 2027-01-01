// 潮の記憶. Use the live map, lock/search logic, inventory and result, including failure paths.
import test from 'node:test';
import assert from 'node:assert/strict';
import { XP, TILE } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { DIVES, DIVE_BY_ID } from '../js/data/dives.js';
import { MAPS, DESTINATIONS } from '../js/data/maps.js';
import { readCopy, writeCopy } from '../js/core/copy.js';
import { LOCK_BY_ID } from '../js/data/locks.js';
import { newItem } from '../js/game/itemutil.js';
import { autoPlace, removeItem } from '../js/game/inventory.js';
import { shopRound } from '../js/game/shop.js';
import { DIVE_EVERY, activeDive, diveState, mendDive, pinDive, recoveredAt } from '../js/game/dive.js';
import { inDex, dexAdd } from '../js/game/dex.js';
import { newProfile, applyRaidResult, beginRaid, recoverInterruptedRaid, migrate } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';
import { createDive, diveTarget } from '../js/raid/dive.js';
import { isLocked, updateUnlock } from '../js/raid/lock.js';
import { diveRoute } from '../js/ui/signalnav.js';
import { clearAll } from '../js/core/events.js';

const comet = 'x_t_comet', keel = 'x_t_keel';
const SHORES = ['port', 'refinery', 'shipyard', 'cape'];
const leads = (f) => DIVES.filter((k) => k.map === f.map && !k.need).slice(0, f.need).map((k) => k.id);
function player(id = comet, n = 0, level = 7) {
  const p = newProfile();
  p.xp = XP.levels[level - 1]; p.level = level; p.flags.tutorial = false;
  p.flags.demand = 40;     // (the last box of a file is known once in DIVE_EVERY raids)
  p.loadout.backpack = newItem('bp_t_round');
  dexAdd(p, leads(DIVE_BY_ID[id]));
  assert.ok(pinDive(p, id));
  if (n) p.flags.dive.pages[id] = n;
  return p;
}
function start(p, map = activeDive(p).map, seed = 18) {
  clearAll();
  beginRaid(p);
  return new Raid({ mapDef: MAPS[map], inv: p.loadout, seed, profile: p });
}
function reach(r) {
  const d = r.dive;
  assert.ok(d && isLocked(d.box) && !d.copied && !d.held);
  Object.assign(r.player, d.to);
  r.updateInteract();
  assert.equal(r.interactTarget?.obj?.id, d.box.id, d.site.id);
}
function search(r) {
  reach(r);
  r.interact();
  for (let i = 0; i < 120 && r.unlocking; i++) updateUnlock(r, 0.1);
  assert.equal(r.looting?.obj?.id, r.dive.box.id);
  for (let i = 0; i < 80 && !r.dive.box.searched; i++) r.updateLooting(1);
  assert.ok(r.dive.box.searched);
}
function take(r, dest = r.player.inv.backpack.g) {
  const { box, id } = r.dive;
  const it = box.grid.items.find((e) => e.it.id === id)?.it;
  assert.ok(it && removeItem(box.grid, it) && autoPlace(dest, it));
  r.onInventoryChanged();
  assert.equal(r.dive.held, true);
  return it;
}
function end(p, r, state = 'extracted') {
  r.end(state);
  return applyRaidResult(p, r.result);
}
const reload = (p) => migrate(JSON.parse(JSON.stringify(p)));

test('64 unique files, 192 distinct scraps of writing and four separate zones per case', () => {
  assert.equal(DIVES.length, 64);
  assert.equal(new Set(DIVES.map((f) => f.title)).size, 64);
  assert.equal(new Set(DIVES.flatMap((f) => f.notes)).size, 192);
  assert.deepEqual(Object.keys(DIVE_BY_ID).sort(), Object.keys(ITEMS).filter((id) => id.startsWith('x_t_')).sort());
  assert.deepEqual(new Set(DIVES.flatMap((f) => f.locks)), new Set(Object.keys(LOCK_BY_ID).filter((id) => SHORES.includes(LOCK_BY_ID[id].map))));
  assert.deepEqual([...new Set(DIVES.map((f) => f.map))], SHORES);
  for (const f of DIVES) {
    assert.equal(ITEMS[f.id].rarity, 6);
    assert.equal(ITEMS[f.id].map, f.map);
    assert.equal(f.notes.length, 3);
    const sites = f.locks.map((k) => LOCK_BY_ID[k]);
    assert.deepEqual(sites.map((s) => s.tier), [1, 2, 2, 3]);
    assert.equal(new Set(sites.map((s) => s.zone)).size, 4);
    assert.ok(sites.every((s) => s.map === f.map));
    assert.ok(f.notes.every((s) => s && s.length <= 50 && !s.includes(ITEMS[f.id].name)));
  }
});

test('each of the 256 steps has a walkable route, a working prompt and a searchable target', () => {
  for (const f of DIVES) for (let n = 0; n <= 3; n++) {
    const p = player(f.id, n);
    const r = start(p, f.map, 300 + n * 16 + f.number);
    const d = r.dive;
    assert.equal(d.site.id, f.locks[n]);
    assert.equal(d.final, n === 3);
    assert.equal(d.tracking, true);
    const route = diveRoute(r);
    assert.ok(route && Number.isFinite(route.tail));
    assert.ok(route.pts.length || Math.hypot(r.player.x - d.to.x, r.player.y - d.to.y) < TILE * 1.5, d.site.id);
    assert.equal(route, diveRoute(r), 'no pathfinding when stationary');
    assert.ok(r.map.reachable(Math.floor(d.to.x / TILE), Math.floor(d.to.y / TILE)));
    search(r);
    assert.equal(d.copied, !d.final);
    assert.equal(activeDive(p).n, n, 'no profile write inside a raid');
    if (d.final) {
      assert.equal(d.box.grid.items.filter((e) => e.it.id === f.id).length, 1);
      assert.ok(r.rares.has(f.id));
      take(r);
      assert.equal(end(p, r).dive?.phase, 'found');
      assert.equal(inDex(p, f.id), true);
      assert.equal(activeDive(p), null);
      assert.ok(!pinDive(p, f.id));
    } else {
      assert.equal(diveTarget(d), null);
      assert.equal(d.tracking, false);
      assert.deepEqual(end(p, r).dive, { id: f.id, n: n + 1, phase: 'note' });
      assert.equal(activeDive(reload(p)).n, n + 1);
    }
  }
});

test('where no files lie the deploy screen does not promise any; a file of another district stays in sight', async () => {
  const { diveBanner } = await import('../js/ui/diveui.js'), p = newProfile();
  p.level = 9; p.xp = XP.levels[8];
  assert.equal(diveBanner(p, DESTINATIONS.atoll), '');
  for (const id of SHORES) assert.match(diveBanner(p, MAPS[id]), /data-act="dives"/);
  assert.ok(pinDive(p, 'x_t_rollcall'));
  assert.match(diveBanner(p, MAPS.cape), /小さな足跡/);
});

test('each district has two leads after one find and one after four, only guided recovery needs them', () => {
  for (const map of SHORES) {
    const files = DIVES.filter((f) => f.map === map);
    assert.equal(files.length, 16);
    assert.equal(files.filter((f) => !f.need).length, 13);
    assert.deepEqual(files.map((f) => f.need).filter(Boolean).sort(), [1, 1, 4]);
    for (const f of files.filter((f) => f.need)) {
      const p = newProfile();
      p.level = 7; p.xp = XP.levels[6];
      dexAdd(p, DIVES.filter((k) => k.map !== f.map).map((k) => k.id));
      assert.equal(recoveredAt(p, map), 0);
      assert.equal(pinDive(p, f.id), false);
      assert.equal(diveState(p, f.id).site, null);
      assert.equal(f.need === 4, ITEMS[f.id].value >= 1000000);
      p.rumor = { id: f.id, map, lock: f.locks[2], until: 2 };
      assert.ok(pinDive(p, f.id));
      assert.ok(activeDive(p).shortcut);
      p.rumor = null;
      assert.equal(activeDive(p), null);
      for (const id of leads(f)) {
        assert.equal(pinDive(p, f.id), false);
        dexAdd(p, [id, id]);
      }
      assert.equal(recoveredAt(p, map), f.need);
      assert.ok(pinDive(p, f.id));
      assert.equal(activeDive(p).n, 0);
    }
  }
});

test('a complete investigation can start at level one and pays only the item actually brought back', () => {
  const id = 'x_t_rollcall';
  let p = player(id, 0, 1);
  assert.equal(recoveredAt(p, 'port'), 0);
  const cr = p.credits;
  for (let n = 0; n <= 3; n++) {
    assert.equal(activeDive(p).n, n);
    const r = start(p);
    assert.equal(pinDive(p, keel), false);
    search(r);
    if (n === 3) take(r);
    const a = end(p, r);
    assert.equal(p.credits, cr);
    assert.equal(a.dive.phase, n === 3 ? 'found' : 'note');
    assert.equal(r.result.found.length, n === 3 ? 1 : 0);
    p = reload(p);
  }
  assert.deepEqual(p.flags.dive, { id: null, pages: {}, last: shopRound(p) });
  assert.ok(p.loadout.backpack.g.items.some((e) => e.it.id === id));
  assert.equal(diveState(p, id).done, true);
  assert.ok(!pinDive(p, id));
  assert.equal(diveState(p, comet).need, 3);
});

test('opening the lid is not enough, and death, timeout or interruption cannot bank a copied page', () => {
  for (const fail of ['partial', 'dead', 'mia', 'interrupted', 'away']) {
    const p = player(comet, 1), r = start(p, fail === 'away' ? 'refinery' : 'port');
    if (fail === 'partial') {
      reach(r);
      r.interact();
      updateUnlock(r, 12);
      assert.ok(r.looting && !r.dive.box.searched);
      assert.equal(end(p, r).dive, null);
    } else if (fail === 'away') {
      assert.equal(r.dive, null);
      assert.equal(end(p, r).dive, null);
    } else {
      search(r);
      assert.ok(r.dive.copied);
      if (fail === 'interrupted') recoverInterruptedRaid(p);
      else assert.equal(end(p, r, fail).dive.phase, 'lost');
    }
    assert.equal(activeDive(reload(p)).n, 1, fail);
  }
});

test('only an exact current case, step and lock can advance once, never a stale or forged location', () => {
  const p = player(comet);
  const r = start(p);
  search(r); r.end('extracted');
  for (const bad of [{ id: keel }, { lock: 'port_01' }, { copied: 1 }, { n: 1 }]) {
    assert.equal(applyRaidResult(p, { ...r.result, dive: { ...r.result.dive, ...bad } }).dive, null);
    assert.equal(activeDive(p).n, 0);
  }
  assert.equal(applyRaidResult(p, r.result).dive.n, 1);
  assert.equal(applyRaidResult(p, r.result).dive, null);
  assert.equal(activeDive(p).n, 1);
});

test('pinning, switching and pausing survive reload, old or corrupt saves do not grant completed files', () => {
  assert.equal(reload(newProfile()).flags.dive, undefined);
  let p = player(comet, 2);
  assert.ok(pinDive(p, keel));
  assert.equal(activeDive(p).n, 0);
  p.flags.dive.pages[keel] = 1;
  assert.ok(pinDive(p, null));
  assert.equal(activeDive(p), null);
  p = reload(p);
  assert.equal(diveState(p, keel).n, 1);
  assert.ok(pinDive(p, comet));
  assert.equal(activeDive(p).n, 2);
  assert.ok(!pinDive(p, '__proto__') && !pinDive(p, 'constructor'));
  for (const id of ['__proto__', 'constructor', 'fake', 'x_t_wings']) p.flags.dive.pages[id] = 4;
  Object.assign(p.flags.dive.pages, { x_t_hush: 1.5, x_t_rollcall: -2, x_t_ember: '1', x_t_chain: true });
  p = reload(p);
  assert.deepEqual(p.flags.dive, { id: comet, pages: { [comet]: 2, [keel]: 1 } });
  p.xp = 0;
  p = reload(p);
  assert.equal(pinDive(p, keel), false);
  assert.equal(activeDive(p).id, comet);
  dexAdd(p, [comet]);
  assert.equal(activeDive(p), null);
  assert.equal(reload(p).flags.dive.pages[comet], undefined);
  for (const broken of [false, 'x_t_comet', [], {}, { id: ['x_t_comet'], pages: 3 }, { id: 'toString' }]) {
    p.flags.dive = broken;
    assert.equal(reload(p).flags.dive, undefined);
  }
});

test('seeing or trying on a find without keeping it leaves another try, the safe pouch closes the file', () => {
  for (const action of ['see', 'drop', 'lose', 'pouch']) {
    const p = player(comet, 3), r = start(p);
    search(r);
    assert.ok(r.rares.has(comet));
    if (action !== 'see') {
      const it = take(r, action === 'pouch' ? p.loadout.pouch : p.loadout.backpack.g);
      if (action === 'drop') {
        assert.ok(removeItem(p.loadout.backpack.g, it));
        assert.ok(autoPlace(r.dive.box.grid, it));
        r.onInventoryChanged();
        assert.ok(diveTarget(r.dive));
      }
    }
    const a = end(p, r, ['pouch', 'lose'].includes(action) ? 'dead' : 'extracted');
    const kept = action === 'pouch';
    assert.equal(inDex(p, comet), kept, action);
    assert.equal(r.result.rareKept.includes(comet), kept);
    assert.equal(a.dive?.phase === 'found', kept);
    assert.equal(activeDive(reload(p))?.n, kept ? undefined : 3);
  }
});

test('the place of the last box is known once in so many raids, notes can be copied meanwhile, a rumour waits for nothing but counts', async () => {
  const { diveHTML, openDive, resetDives } = await import('../js/ui/diveui.js');
  const p = player(comet, 2), [a, b] = DIVES.filter((f) => f.map === 'port' && !f.need && f.id !== comet && !inDex(p, f.id)).map((f) => f.id);
  p.flags.demand = 4;
  p.flags.dive.pages[a] = 3;
  assert.deepEqual([diveState(p, a).wait, diveState(p, a).can, diveState(p, a).final, pinDive(p, a)], [DIVE_EVERY - 4, false, true, false]);
  assert.ok(activeDive(p)?.id === comet && pinDive(p, b) && activeDive(p).n === 0, 'the notes of another one');
  try { openDive({ file: a }); const html = diveHTML(p); assert.ok(html.includes('潮待ち') && html.replace(/<[^>]+>/g, '').includes('あと' + (DIVE_EVERY - 4) + '回の出撃で分かる') && !html.includes('data-act="begin"')); } finally { resetDives(); }
  p.flags.demand = DIVE_EVERY - 1;
  assert.equal(diveState(p, a).wait, 1);
  p.stats.raids += 50;
  assert.equal(diveState(p, a).wait, 1, 'giving up at the gate brings it no nearer');
  p.flags.demand++;
  assert.ok(pinDive(p, a) && activeDive(p).final);
  const r = start(p);
  search(r); take(r); end(p, r);
  assert.ok(inDex(p, a) && p.flags.dive.last === shopRound(p));
  p.flags.dive.pages[b] = 3;
  const q = reload(p), c = (await readCopy(await writeCopy(q))).p;
  for (const s of [p, q, c]) assert.equal(diveState(s, b).wait, DIVE_EVERY);
  q.rumor = { id: b, map: 'port', lock: DIVE_BY_ID[b].locks[0], until: 99 };
  assert.ok(diveState(q, b).shortcut && !diveState(q, b).wait && pinDive(q, b));
  const x = start(q);
  search(x); take(x); end(q, x);
  assert.ok(q.flags.dive.last === shopRound(q) && q.rumor === null, 'what a rumour gave counts as well');
  q.flags.demand += DIVE_EVERY; mendDive(q);
  assert.equal(q.flags.dive?.last, undefined);
  for (const last of [-3, 1.5, '4', 1e9, null]) { c.flags.dive.last = last; assert.equal(diveState(c, b).wait, 0); mendDive(c); assert.ok(!('last' in c.flags.dive)); }
});

test('a rumour can lead directly to the find, or share a full box with it without clobbering either item', () => {
  const p = player(keel, 1);
  p.rumor = { id: keel, map: 'shipyard', lock: 'shipyard_08', until: 42 };
  const r = start(p);
  assert.ok(r.dive.final && r.dive.site.id === p.rumor.lock);
  const count = (id) => r.containers.flatMap((c) => c.grid.items).filter((e) => e.it.id === id).length;
  assert.equal(count(keel), 1);
  search(r); take(r); end(p, r);
  assert.equal(p.rumor, null);
  assert.equal(activeDive(p), null);
  const q = player(keel, 3);
  q.rumor = { id: 'x_bp_sail', map: 'shipyard', lock: activeDive(q).site.id, until: 99 };
  const x = start(q);
  search(x);
  assert.ok(x.rares.has(q.rumor.id) && x.rares.has(keel));
  assert.equal(x.dive.box.orig.size, x.dive.box.grid.items.length);
});

test('no surprise retries for an existing discovery, and the receiver and chart never start two guides', () => {
  const p = player();
  p.flags.trackSignal = true;
  const r = start(p);
  assert.ok(r.signal.tracking && !r.dive.tracking);
  dexAdd(p, [comet]);
  assert.equal(createDive(r), null);
});

test('the cape opens with its map; a transfer preserves partial files on both shores and the active lead', async () => {
  const level = MAPS.cape.minLevel, id = 'x_t_bobbin', p = player('x_t_rollcall', 2, level - 1);
  p.flags.demand = 37;
  assert.equal(diveState(p, id).site, null);
  assert.equal(pinDive(p, id), false);
  assert.equal(activeDive(p).n, 2);
  p.level = level; p.xp = XP.levels[level - 1];
  assert.ok(pinDive(p, id));
  p.flags.dive.pages[id] = 3;
  dexAdd(p, ['x_t_ewer', 'x_t_puffin']);
  const copy = readCopy(await writeCopy(p));
  assert.ok(copy.ok, copy.why);
  const q = reload(copy.p);
  assert.equal(activeDive(q).site.id, DIVE_BY_ID[id].locks[3]);
  assert.equal(diveState(q, 'x_t_rollcall').n, 2);
  assert.equal(diveState(q, 'x_t_lilac').can, true);
  assert.equal(diveState(q, 'x_t_fairway').need, 2);
  assert.equal(recoveredAt(q, 'cape'), 2);
  assert.equal(diveState(q, 'x_t_puffin').done, true);
  assert.equal(diveState(q, id).done, false);
  const r = start(q);
  search(r); take(r); end(q, r);
  assert.equal(recoveredAt(reload(q), 'cape'), 3);
  assert.equal(diveState(q, 'x_t_rollcall').n, 2);
});

test('the cape afterword opens only at 1, 4, 12 and 16 local recoveries; no other shore contributes', async () => {
  const { diveHTML, openDive, resetDives } = await import('../js/ui/diveui.js');
  const p = newProfile();
  const files = DIVES.filter((f) => f.map === 'cape');
  dexAdd(p, DIVES.filter((f) => f.map !== 'cape').map((f) => f.id));
  try {
    for (const [n, chapters] of [[0, 0], [1, 1], [3, 1], [4, 2], [11, 2], [12, 3], [15, 3], [16, 4]]) {
      dexAdd(p, files.slice(0, n).map((f) => f.id));
      openDive({ area: 'cape' });
      const html = diveHTML(p), story = html.match(/<details class="dv-after">([\s\S]+?)<\/details>/)?.[1] || '';
      assert.equal((story.match(/<p>/g) || []).length, chapters, 'at ' + n);
      assert.equal((html.match(/class="dv-case done/g) || []).length, n);
      assert.ok(html.includes('<b>' + (48 + n) + '</b> / 64'));
    }
  } finally { resetDives(); }
});
