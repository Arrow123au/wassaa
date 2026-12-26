// 潮の記憶: the new catalogue goes through the same selectors, damage, inventory and save paths as the first 1,740 items.
// Its map-bound goods belong to the first three shores; the cape came in the same version and has 39 items of its own.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { makeRng } from '../js/core/util.js';
import { TIDE } from '../js/data/tide.js';
import { TREK } from '../js/data/trek.js';
import { ITEMS } from '../js/data/items.js';
import { PAGES } from '../js/data/dexpages.js';
import { BARTER } from '../js/data/barter.js';
import { LOCKS } from '../js/data/locks.js';
import { MAPS } from '../js/data/maps.js';
import { CONTAINERS, TAG_TABLES } from '../js/data/loot.js';
import { RARES, parseTag, pickTag, rollRare, tagged } from '../js/data/pools.js';
import { wantedWeight } from '../js/data/wanted.js';
import { TRAITS } from '../js/data/traits.js';
import { newItem, itemValue } from '../js/game/itemutil.js';
import { attach, detach, gunDef, partFits } from '../js/game/gun.js';
import { autoPlace, makeGrid, loadRounds } from '../js/game/inventory.js';
import { newProfile, migrate, applyRaidResult, beginRaid } from '../js/game/profile.js';
import { dexAdd, dexCode, dexCount, inDex, rollRumor } from '../js/game/dex.js';
import { Raid } from '../js/raid/raid.js';
import { reads } from '../js/ui/kana.js';
import { useWord } from '../js/ui/invcard.js';
import { sourcesOf } from '../js/ui/itemui.js';
import { healSoundOf } from '../js/core/samples.js';
import { forms } from '../js/render/plates.js';

const all = Object.values(ITEMS), fresh = new Set(TIDE.map((d) => d.id));
const rare = TIDE.filter((d) => d.rarity === 6);
const count = (ds, key) => ds.reduce((n, d) => { n[d[key]] = (n[d[key]] || 0) + 1; return n; }, {});
const type = (t) => TIDE.filter((d) => d.type === t);
const start = (map, p = newProfile()) => new Raid({ mapDef: MAPS[map], inv: p.loadout, profile: p, seed: 9821 });

test('1,500 additions are distinct and illustrated, including 16 幻 on each of the first three shores', () => {
  assert.equal(TIDE.length, 1500);
  assert.equal(fresh.size, TIDE.length);
  assert.equal(all.length, 1740 + 1500 + 39 + TREK.length + 5 + 12);   // atoll pass and gear, plus twelve floating vault credentials
  assert.equal(new Set(all.map((d) => d.name)).size, all.length);
  assert.equal(new Set(TIDE.map((d) => d.desc)).size, TIDE.length);
  const drawings = new Set(forms());
  for (const d of TIDE) {
    assert.equal(ITEMS[d.id], d);
    assert.ok(d.desc && drawings.has(d.icon), d.id);
  }
  assert.deepEqual(count(TIDE, 'type'), {
    weapon: 120, ammo: 56, part: 324, armor: 66, helmet: 57, aux: 49, rig: 49, backpack: 49,
    throw: 42, tool: 30, med: 68, food: 108, junk: 64, valuable: 418,
  });
  assert.equal(Object.keys(count(type('weapon'), 'fam')).length, 19);
  assert.equal(Object.keys(count(type('part'), 'slot')).length, 8);
  assert.equal(Object.keys(count(type('ammo'), 'caliber')).length, 14);
  assert.equal(Object.keys(count(type('throw'), 'kind')).length, 7);
  assert.equal(RARES.filter((id) => !fresh.has(id)).length, 36);
  assert.equal(rare.length, 48);
  assert.equal(new Set(rare.map((d) => d.icon)).size, 48);
  assert.equal(rare.filter((d) => d.value >= 1e6).length, 3);
  assert.deepEqual(count(rare, 'map'), { port: 16, refinery: 16, shipyard: 16 });
  for (const map of ['port', 'refinery', 'shipyard']) {
    const local = rare.filter((d) => d.map === map);
    assert.equal(local.filter((d) => d.type === 'valuable').length, 10);
    assert.equal(local.filter((d) => d.value >= 1e6).length, 1);
  }
});

test('幻 by map: the 36 that lie anywhere and 16 of the shore itself; the cape has no own ones but every one of the 36', () => {
  const found = {};
  for (const map of Object.keys(MAPS)) {
    const r = start(map), got = new Set();
    assert.equal(r.map.def.id, map);
    for (const kind of new Set(r.containers.map((c) => c.kind))) for (let i = 0; i < RARES.length; i++) {
      const id = rollRare(() => i / RARES.length, kind, { map, fit: CONTAINERS[kind].grid });
      if (id) got.add(id);
    }
    for (const id of RARES) assert.equal(got.has(id), !ITEMS[id].map || ITEMS[id].map === map, id + ' in ' + map);
    found[map] = got.size;
  }
  assert.deepEqual(found, { port: 52, refinery: 52, shipyard: 52, cape: 36 });
});

test('the 0.9 page retains its published bit positions across full saves and sparse 0.8 imports', () => {
  const page = PAGES['!009'];
  assert.equal(createHash('sha256').update(page.join('')).digest('hex'), 'b3f9069b8302b295509dee0c86d7480322f4b4f14d601192d0bc3510fa7f2019');
  assert.deepEqual(new Set(page), new Set(TIDE.map((d) => dexCode(d.id))));
  const p = newProfile(), sample = PAGES['!008'].slice(0, 24);
  p.dex = sample.join('');
  dexAdd(p, rare.map((d) => d.id));
  const q = migrate(JSON.parse(JSON.stringify(p)));
  for (const d of rare) assert.ok(inDex(q, d.id), d.id);
  for (const code of sample) assert.ok(q.dex.includes(code), code);
  dexAdd(q, Object.keys(ITEMS).reverse());
  assert.equal(q.dex.length, Object.values(PAGES).reduce((n, l) => n + 4 + 4 * Math.ceil(l.length / 18), 0));
  assert.deepEqual(dexCount(migrate(JSON.parse(JSON.stringify(q)))), { have: all.length, of: all.length });
});

test('all new items can fit and be drawn in a reachable container on every eligible map, nowhere else', () => {
  for (const map of Object.keys(MAPS)) {
    const r = start(map);
    const open = (c) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([x, y]) => r.map.reachable(c.tx + x, c.ty + y));
    const kinds = new Set(r.containers.filter(open).map((c) => c.kind));
    const found = new Set();
    for (const kind of kinds) {
      const fit = CONTAINERS[kind].grid;
      for (const [spec] of TAG_TABLES[kind]) {
        // Exercise the actual filters. Sweep every non-empty rarity and all positions of a
        // tag (a map-specific good gets three slots, what somebody asks for more: js/data/wanted.js), independently of the odds of each roll.
        const { tag } = parseTag(spec);
        const steps = Math.max(...tagged(tag).map((list) => list.reduce((n, id) => n + (ITEMS[id].map ? 3 : wantedWeight(id)), 0))) * 2;
        for (let k = 0; k < 5; k++) {
          let pos = 0;
          const R = () => pos / steps;
          R.weighted = (entries) => entries[Math.min(k, entries.length - 1)][0];
          for (; pos < steps; pos++) {
            const id = pickTag(R, spec, { map, fit, tier: 2, lies: true });
            if (!id) continue;
            assert.ok(ITEMS[id].rarity < 6, id);
            found.add(id);
          }
        }
      }
      for (let i = 0; i < RARES.length; i++) {
        const choose = () => i / RARES.length;
        const id = rollRare(choose, kind, { map, fit });
        if (id) found.add(id);
        assert.ok(!ITEMS[rollRare(choose, kind, { fit })]?.map);
      }
    }
    for (const d of TIDE) assert.equal(found.has(d.id), !d.map || d.map === map, d.id + ' in ' + map);
  }
});

test('all 452 new trade goods have a use. No new deal trades 幻 or hands out a regional find', () => {
  const deals = BARTER.filter((b) => fresh.has(b.get[0])), wanted = new Set();
  assert.equal(deals.length, 297);
  for (const b of deals) {
    const d = ITEMS[b.get[0]];
    assert.ok(!d.map && d.rarity < 6, b.id);
    for (const [id] of b.give) {
      assert.ok(fresh.has(id) && ITEMS[id].rarity < 6, id);
      wanted.add(id);
    }
  }
  assert.equal(wanted.size, 452);
  assert.deepEqual(wanted, new Set(TIDE.filter((d) => d.cat && d.rarity !== 6).map((d) => d.id)));
});

test('load and fire the 120 new weapons with all four added loads of the matching caliber', () => {
  const r = start('port'), p = r.player;
  let n = 0;
  for (const gun of type('weapon')) {
    const rounds = type('ammo').filter((d) => d.caliber === gun.caliber);
    assert.equal(rounds.length, 4, gun.id);
    for (const ammo of rounds) {
      const grid = makeGrid(2, 1, 'pockets'), w = newItem(gun.id);
      assert.ok(autoPlace(grid, newItem(ammo.id, { n: 1 })));
      assert.equal(loadRounds(w, [grid], ammo.id, 1), 1);
      assert.equal(grid.items.length, 0);
      p.inv[gun.slot] = w;
      p.wi = gun.slot === 'primary' ? 0 : 1;
      p.syncFromInv();
      p.fireCd = 0;
      r.bullets.length = 0;
      assert.ok(p.tryFire(r), gun.id + ' × ' + ammo.id);
      assert.equal(w.ld.n, 0);
      assert.ok(w.d < 100 && w.d > 0);
      assert.equal(r.bullets.length, ammo.pellets || 1);
      for (const b of r.bullets) {
        assert.ok(Number.isFinite(b.vx + b.vy) && b.range > 0 && b.dmg > 0);
        assert.ok(Math.abs(b.dmg - gun.dmgMul * ammo.dmg * (gun.tr === 'last' && b.dmg > gun.dmgMul * ammo.dmg * 1.1 ? TRAITS.last.k : 1)) < .001);
        assert.equal(b.pen, ammo.pen);
      }
      n++;
    }
  }
  assert.equal(n, 480);
  assert.equal(r.stats.shots, n);
});

test('fit each new part and recover it at the same value. Gear fits the slots it advertises', () => {
  const guns = all.filter((d) => d.type === 'weapon');
  for (const part of type('part')) {
    const x = guns.find((d) => partFits(d, part));
    assert.ok(x, part.id);
    const w = newItem(x.id), v = itemValue(w), mod = newItem(part.id);
    assert.equal(attach(w, mod), null);
    assert.equal(itemValue(w), v + itemValue(mod));
    const values = gunDef(w);
    for (const k of ['range', 'speed', 'rpm', 'reload', 'dmgMul', 'mag']) assert.ok(Number.isFinite(values[k]) && values[k] > 0, k + ' ' + part.id);
    assert.equal(detach(w, part.slot).id, part.id);
    assert.equal(itemValue(w), v);
    assert.equal(gunDef(w), x);
  }
  const p = start('port').player;
  p.inv.armor = p.inv.helmet = p.inv.rig = p.inv.aux = null;
  for (const slot of ['armor', 'helmet', 'aux', 'backpack', 'rig']) {
    for (const d of type(slot)) {
      const it = newItem(d.id);
      p.inv[slot] = it;
      p.syncFromInv();
      if (d.grid) assert.deepEqual([it.g.w, it.g.h], d.grid);
      if (slot === 'rig' && d.tier) assert.equal(p.armor, it);
      if (['armor', 'helmet', 'aux'].includes(slot)) assert.equal(p[slot], it);
      assert.ok(Number.isFinite(p.loadMul) && p.loadMul > 0, d.id);
    }
    p.inv[slot] = null;
  }
});

test('a last undiscovered 幻 is located at a reachable level and present even when it is bulky', () => {
  const R = makeRng(904);
  for (const d of rare) {
    const p = newProfile();
    p.level = 5;
    dexAdd(p, RARES.filter((id) => id !== d.id));
    const hint = rollRumor(p, R, { force: true });
    assert.equal(hint.id, d.id);
    assert.equal(hint.map, d.map);
    const r = start(hint.map, p);
    const c = r.containers.find((x) => x.lock?.id === hint.lock);
    const e = c.grid.items.find((o) => o.it.id === d.id);
    assert.ok(e && c.orig.has(e.it.u) && !c.searched && !c.lock.open);
    assert.ok(e.x + (e.it.r ? d.h : d.w) <= c.grid.w && e.y + (e.it.r ? d.w : d.h) <= c.grid.h);
    dexAdd(p, [d.id]);
    assert.notEqual(ITEMS[rollRumor(p, R, { force: true }).id].type, 'key');
  }
  const p = newProfile();
  assert.equal(rollRumor(p, R, { force: true }), null);
  p.level = 3;
  dexAdd(p, RARES.filter((id) => ITEMS[id].map !== 'shipyard'));
  for (let i = 0; i < 50; i++) {
    p.rumor = null;
    const h = rollRumor(p, R, { force: true });
    assert.ok(h.map !== 'shipyard' && ITEMS[h.id].type !== 'key');
  }
  const map = 'port';
  p.rumor = { map, id: 'x_t_heart', lock: LOCKS[map][0][0], until: 3 };
  assert.equal(migrate(p).rumor, null);
});

test('high-calibre opening burst can still wound, but only the following rounds may hit vitals', () => {
  const r = start('port'), p = r.player;
  p.god = true;
  const hit = () => p.takeHit(r, { dmg: 80, pen: 90, x: p.x, y: p.y, ang: 0, from: null });
  let later = 0;
  for (let i = 0; i < 450; i++) {
    p.hurtT = 9;
    r.t += 9;
    for (const dt of [0, .12, .52]) {
      r.t += dt;
      const h = hit();
      assert.ok(!['head', 'chest'].includes(h.part) && h.dmg > 0);
    }
    r.t += .1;
    if (hit().part === 'chest') later++;
  }
  assert.ok(later > 15);
});

test('kana search and the action shown on every meal and drink are independent of the size of recovery', () => {
  for (const [text, kana] of [['潮騒', 'しおさい'], ['石英', 'せきえい'], ['竪琴', 'たてごと'], ['二十人目', 'にじゅうにんめ'],
    ['予備心臓', 'よびしんぞう'], ['南瓜', 'かぼちゃ'], ['風鈴', 'ふうりん'], ['海胆', 'うに']]) {
    assert.ok(TIDE.some((d) => d.name.includes(text) && reads(d.name, kana)), text);
  }
  const food = type('food');
  assert.equal(food.filter((d) => useWord(d) === '飲む').length, 36);
  for (const d of food) {
    assert.equal(useWord(d), d.drink ? '飲む' : '食べる', d.id);
    assert.equal(healSoundOf(d.use, d), d.drink ? 'drink' : 'eat', d.id);
  }
});

test('each new item offers a clue. The map is always right and hints do not promise unavailable stock', () => {
  for (const d of TIDE) {
    const clues = sourcesOf(d.id);
    assert.ok(clues.length > 0, d.id);
    if (d.map) {
      assert.ok(clues.some((o) => o.kind === 'map' && o.text.includes(MAPS[d.map].name)), d.id);
      assert.ok(!clues.some((o) => o.kind === 'shop' && o.view !== 'service'), d.id);
    }
  }
});

test('an early return retires the rumour without rerolling the shop, a loss leaves a second chance', () => {
  for (const state of ['extracted', 'dead', 'mia']) for (const time of [21, 130]) {
    const p = newProfile(), id = 'x_t_comet';
    p.flags.tutorial = false;
    p.rumor = { id, map: 'port', lock: 'port_05', until: 99 };
    const before = p.flags.demand || 0;
    beginRaid(p);
    applyRaidResult(p, { state, time, map: 'port', seed: 123, picked: [id] });
    assert.equal(p.flags.demand || 0, before + (time >= 120 ? 1 : 0));
    assert.equal(inDex(p, id), state === 'extracted');
    assert.equal(p.rumor?.id === id, state !== 'extracted');
  }
});
