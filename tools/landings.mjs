// node tools/landings.mjs 150 [cape] [--wood] [--log] — compare an early exit on identical seeds.
// With --log, compare entry tiles and the route too. Adding items can change which spawn a seed draws.
// No combat, no travel time. Use the actual prompt, inventory constraints, end of
// raid and broker. Copy just this tool into an older revision to measure it there.
import assert from 'node:assert/strict';
import { TILE, XP } from '../js/config.js';
import { clearAll } from '../js/core/events.js';
import { MAPS } from '../js/data/maps.js';
import { clinicOffer } from '../js/game/care.js';
import { ensureHideout } from '../js/game/hideout.js';
import { depart } from '../js/game/intel.js';
import { autoPlace, place, removeItem } from '../js/game/inventory.js';
import { def, itemSize } from '../js/game/itemutil.js';
import { applyRaidResult, emptyLoadout, newProfile, sellEach, sellPrice } from '../js/game/profile.js';
import { Raid } from '../js/raid/raid.js';

const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const wood = process.argv.includes('--wood'), trace = process.argv.includes('--log');
const args = process.argv.slice(2).filter(v => v !== '--wood' && v !== '--log');
const count = Number(args[0] || 150), maps = args.length > 1 ? args.slice(1) : Object.keys(MAPS);
assert.ok(Number.isSafeInteger(count) && count > 0 && maps.every(m => Object.hasOwn(MAPS, m)));

// Walk from the last box, exploring side-adjacent tiles in order of distance.
// Use the first ordinary unlocked box we can actually interact with.
function closest(r, available) {
  const { map, player } = r;
  const id = (x, y) => x + map.w * y;
  const q = [[Math.floor(player.x / TILE), Math.floor(player.y / TILE), 0]];
  const seen = new Set([id(...q[0])]);
  for (const [x, y, steps] of q) for (const [dx, dy] of dirs) {
    const a = x + dx, b = y + dy, i = id(a, b);
    if (!map.inBounds(a, b)) continue;
    const c = available.get(i);
    if (c) {
      player.x = (x + 0.5) * TILE;
      player.y = (y + 0.5) * TILE;
      r.updateInteract();
      if (r.interactTarget?.obj === c && r.interact()) {
        assert.equal(r.looting?.obj, c);
        for (let t = 0; !c.searched && t < 500; t++) r.updateLooting(0.1);
        assert.ok(c.searched);
        available.delete(i);
        return { box: c, steps };
      }
    }
    if (!seen.has(i) && map.walkable(a, b)) { seen.add(i); q.push([a, b, steps + 1]); }
  }
  throw Error(map.id + ' ' + r.seed);
}

function measure(map) {
  let first = 0, three = 0, rich = 0, other = 0, legends = 0, firstLegend = 0, profit = 0;
  for (let seed = 1; seed <= count; seed++) {
    clearAll();
    const p = newProfile();
    Object.assign(p.flags, { tutorial: false, shop: 7, map });
    p.stats.raids = 30;
    p.level = 17; p.xp = XP.levels[p.level - 1];
    p.loadout = emptyLoadout(); p.hideout.safe = 3;
    ensureHideout(p);
    assert.equal(depart(p, { map }).mapDef, map);
    const r = new Raid({ mapDef: map, seed, profile: p, inv: p.loadout });
    assert.equal(r.map.id, map);
    const open = r.containers.slice(0, r.map.containers.filter(c => !c.vault).length).filter(c => !c.lock && !c.door && (!wood || c.kind === 'crate'));
    const sites = new Map(open.map(c => [c.tx + c.ty * r.map.w, c]));
    const pouch = r.player.inv.pouch, perCell = it => sellPrice(it, p) / itemSize(it).reduce((a, b) => a * b);
    const route = [];
    let legend = false;
    for (let i = 0; i < 3; i++) {
      const { box, steps } = closest(r, sites), { grid } = box;
      const found = grid.items.some(e => def(e.it).rarity === 5);
      if (found) legend = true;
      if (!i && legend) firstLegend++;
      if (grid.items.some(e => sellPrice(e.it, p) >= 5000)) rich++;
      if (grid.items.some(e => def(e.it).rarity !== 5 && sellPrice(e.it, p) >= 5000)) other++;
      for (const { it, x, y } of [...grid.items].sort((a, b) => perCell(b.it) - perCell(a.it))) {
        removeItem(grid, it);
        if (!autoPlace(pouch, it)) place(grid, it, x, y);
      }
      const value = pouch.items.reduce((n, e) => n + sellPrice(e.it, p), 0);
      if (!i) first += value;
      if (trace) route.push({ x: box.tx, y: box.ty, kind: box.kind, tier: box.tier, steps, found, value });
      r.onInventoryChanged();
      r.closeLoot();
    }
    if (legend) legends++;
    r.end('mia');
    applyRaidResult(p, r.result, { net: false });
    const kept = p.loadout.pouch, cash = p.credits, cost = clinicOffer(p)?.cr || 0;
    sellEach(p, kept.items.map(e => e.it), kept);
    assert.equal(kept.items.length, 0);
    three += p.credits - cash;
    if (p.credits - cash > cost) profit++;
    if (trace) console.log(JSON.stringify({ map, seed, start: r.start.map(n => Math.floor(n / TILE)), route, sale: p.credits - cash, cost }));
  }
  console.log(MAPS[map].name, wood ? '木箱のみ' : '鍵なし', '1箱目の平均売値', Math.round(first / count), 'CR、3箱の平均売上', Math.round(three / count),
    'CR、1箱目に伝説級', firstLegend + '/' + count + '回、3箱に伝説級', legends + '/' + count + '回、5,000 CR以上の品あり',
    rich + '/' + (3 * count) + '箱、伝説級を除くと', other + '箱、治療費を超えた回', profit + '/' + count);
}

for (const map of maps) measure(map);
clearAll();
