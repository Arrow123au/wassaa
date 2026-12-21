// Headless tests for invui's inventory operations (no DOM). Run: node test-ops.mjs
import { __invTest, InvUI } from './mirror/js/ui/invui.js';
import MAP from '/home/user/fogline/js/data/map_port.js';
import { Raid } from '/home/user/fogline/js/raid/raid.js';
import { newProfile, beginRaid } from '/home/user/fogline/js/game/profile.js';
import { newItem, def, itemSize } from '/home/user/fogline/js/game/itemutil.js';
import { makeGrid, autoPlace, allItems, canPlace } from '/home/user/fogline/js/game/inventory.js';
import { G } from '/home/user/fogline/js/core/state.js';
import { App } from '/home/user/fogline/js/core/app.js';

const { Session } = __invTest;
let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) passes++; else { fails++; console.log('FAIL', msg); } };

/** All units the session can see (slots + grids, recursing into bags) keyed by id. */
function units(s) {
  const inv = s.inv;
  const eq = { items: ['primary', 'secondary', 'armor', 'helmet', 'rig', 'backpack'].filter((k) => inv[k]).map((k) => ({ it: inv[k] })) };
  const grids = [eq, inv.pockets, inv.pouch];
  if (s.lootGrid) grids.push(s.lootGrid);
  if (s.stash) grids.push(s.stash);
  const out = {};
  for (const it of allItems(grids)) out[it.id] = (out[it.id] || 0) + (it.n || 1);
  return out;
}
const same = (a, b) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
function noOverlap(g) {
  for (let i = 0; i < g.items.length; i++) {
    const a = g.items[i]; const [aw, ah] = itemSize(a.it);
    if (a.x < 0 || a.y < 0 || a.x + aw > g.w || a.y + ah > g.h) return false;
    for (let j = i + 1; j < g.items.length; j++) {
      const b = g.items[j]; const [bw, bh] = itemSize(b.it);
      if (a.x < b.x + bw && a.x + aw > b.x && a.y < b.y + bh && a.y + ah > b.y) return false;
    }
  }
  return true;
}

// ------------------------------------------------------------------ A: corpse loot → player
{
  const p = newProfile();
  beginRaid(p);
  const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed: 3, profile: p });
  const grid = makeGrid(8, 6, 'loot');
  const rifle = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 20 } });
  const vest = newItem('vest_plate', { d: 40 });
  const ammo = newItem('a556_fmj', { n: 40 });
  const gold = newItem('v_goldbar');
  const band = newItem('bandage');
  const junk = newItem('j_bolts');
  for (const it of [rifle, vest, ammo, gold, band, junk]) autoPlace(grid, it);
  raid.looting = { type: 'corpse', obj: { x: raid.player.x, y: raid.player.y }, grid, name: 'テスト' };
  const s = new Session('raid');
  s.raid = raid;
  const before = units(s);
  ok(s.visibleCount(grid) === Infinity, 'corpse fully visible');
  ok(s.quickMove(rifle) && p.loadout.primary === rifle, 'rifle quick-moves into the empty primary slot');
  ok(!grid.items.some((e) => e.it === rifle), 'rifle left the corpse');
  ok(raid.player.weapons[0] === rifle, 'actor synced (onInventoryChanged)');
  ok(s.quickMove(vest) && p.loadout.armor === vest, 'vest equips into empty armor slot');
  s.takeMany(true);
  ok(!grid.items.some((e) => e.it === gold), 'take valuables took the gold bar');
  ok(grid.items.some((e) => e.it === junk), 'take valuables left the bolts');
  s.takeMany(false);
  const after = units(s);
  ok(same(before, after), 'no units lost or duplicated ' + JSON.stringify(before) + ' vs ' + JSON.stringify(after));
  for (const g of s.allGrids()) ok(noOverlap(g), 'no overlaps in ' + (g.k || '?'));
  // carried -> open loot
  const bandInPockets = p.loadout.pockets.items.find((e) => e.it.id === 'bandage');
  if (bandInPockets) {
    const n0 = grid.items.length;
    ok(s.quickMove(bandInPockets.it) && grid.items.length === n0 + 1, 'carried bandage quick-moves into the open corpse');
  }
  // slot swap: drag the smg onto secondary (pistol) → pistol goes to the smg's old cell
  const smg = newItem('smg_wasp');
  autoPlace(grid, smg);
  const e = grid.items.find((x) => x.it === smg);
  const pistol = p.loadout.secondary;
  const loc = s.locate(smg);
  ok(s.equipTo(smg, loc, 'secondary') && p.loadout.secondary === smg, 'smg equips into secondary (swap)');
  ok(grid.items.some((x) => x.it === pistol), 'pistol swapped back into the corpse grid');
  ok(noOverlap(grid), 'no overlap after swap');
  // dropping the loot's own pistol back via primary is refused (pistol is secondary-only)
  ok(!s.equipTo(pistol, s.locate(pistol), 'primary'), 'pistol refused by primary slot');
  // split a stack
  const a9 = p.loadout.pockets.items.find((x) => x.it.id === 'a9_fmj');
  if (a9) {
    const n = a9.it.n;
    const tot = units(s).a9_fmj;
    const r = s.split(a9.it, 5);
    if (r) ok(a9.it.n === n - 5 && units(s).a9_fmj === tot, 'split keeps the total');
    else ok(a9.it.n === n, 'failed split restores the stack');
  }
  // unload the rifle
  const tot556 = units(s).a556_fmj || 0;
  const inMag = rifle.ld.n;
  s.unload(rifle);
  ok((units(s).a556_fmj || 0) + rifle.ld.n === tot556 + inMag, 'unload conserves rounds');
  // weapon moved out while it is active
  const r0 = s.quickMove(rifle); // slot → carried grids (likely full) or loot
  ok(r0 === true || r0 === false, 'quickMove from slot returns a boolean');
  // drop to ground
  const pilesBefore = raid.ground.length;
  const anyCarried = s.carriedGrids(false).flatMap((g) => g.items.map((x) => x.it))[0];
  if (anyCarried) {
    ok(s.dropToGround(anyCarried), 'drop to ground works');
    ok(raid.ground.some((g) => g.grid.items.some((x) => x.it === anyCarried)), 'dropped item lies in a pile');
    ok(raid.ground.length >= pilesBefore, 'pile created or merged');
  }
}

// ------------------------------------------------------------------ B: container reveal
{
  const p = newProfile();
  beginRaid(p);
  const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed: 11, profile: p });
  const c = raid.containers.find((x) => x.grid.items.length >= 3);
  ok(!!c, 'found a container with 3+ items');
  if (c) {
    raid.player.x = c.x; raid.player.y = c.y + 26;
    raid.looting = { type: 'container', obj: c, grid: c.grid, name: c.name };
    const s = new Session('raid');
    s.raid = raid;
    ok(s.visibleCount(c.grid) === 0, 'nothing visible before searching');
    const n0 = c.grid.items.length;
    s.takeMany(false);
    ok(c.grid.items.length === n0, 'take all takes nothing hidden');
    // reveal one
    let guard = 0;
    while (s.visibleCount(c.grid) < 1 && guard++ < 400) raid.updateLooting(1 / 30);
    ok(s.visibleCount(c.grid) === 1, 'one item revealed after searching');
    const first = c.grid.items[0].it;
    s.quickMove(first);
    const taken = !c.grid.items.some((e) => e.it === first);
    if (taken) ok(s.visibleCount(c.grid) === 0, 'taking the revealed item does not reveal the next one for free');
    // put a player item into the container: it must stay visible
    const band = p.loadout.pockets.items.find((e) => e.it.id === 'bandage');
    if (band) {
      const g = c.grid;
      let spot = null;
      for (let y = 0; y < g.h && !spot; y++) for (let x = 0; x < g.w && !spot; x++) if (canPlace(g, band.it, x, y)) spot = [x, y];
      if (spot) {
        const vis0 = s.visibleCount(g);
        ok(s.moveToCell(band.it, s.locate(band.it), g, spot[0], spot[1], 0), 'player item placed into a searched container');
        ok(s.visibleCount(g) === vis0 + 1, 'player item is visible');
        ok(g.items.findIndex((e) => e.it === band.it) < s.visibleCount(g), 'visible-first order kept');
      }
    }
    // merging into a hidden stack must not happen
    const hiddenStack = c.grid.items.slice(s.visibleCount(c.grid)).find((e) => def(e.it).stack);
    if (hiddenStack) {
      const probe = newItem(hiddenStack.it.id, { n: 1 });
      const left = s.mergeInto(probe, [c.grid]);
      ok(left === 1, 'no merge into hidden stacks');
    }
    // sort refused while hidden items remain
    const order = c.grid.items.map((e) => e.it.u).join();
    s.sortLoot();
    if (s.visibleCount(c.grid) < c.grid.items.length) ok(order === c.grid.items.map((e) => e.it.u).join(), 'loot sort refused while searching');
  }
}

// ------------------------------------------------------------------ C: hub
{
  const p = newProfile();
  G.profile = p;
  let changes = 0;
  const s = new Session('hub');
  s.opts = { onChange: () => changes++ };
  const before = units(s);
  const cap = p.stash.items.find((e) => e.it.id === 'helm_cap').it;
  ok(s.quickMove(cap) && p.loadout.helmet === cap, 'hub: stash helmet → empty helmet slot');
  ok(changes === 1, 'hub: onChange called');
  ok(s.quickMove(cap) && p.stash.items.some((e) => e.it === cap) && !p.loadout.helmet, 'hub: worn helmet → stash');
  ok(same(before, units(s)), 'hub: units conserved');
  // sell cheap item (no confirm)
  const cr = p.credits;
  const band = p.stash.items.find((e) => e.it.id === 'bandage').it;
  await s.sellItem(band);
  ok(p.credits > cr && !p.stash.items.some((e) => e.it === band), 'hub: bandage sold');
  // expensive item asks; App.confirm stub says no
  const gold = newItem('v_goldbar');
  autoPlace(p.stash, gold);
  const cr2 = p.credits;
  let asked = 0;
  App.confirm = async () => { asked++; return false; };
  await s.sellItem(gold);
  ok(asked === 1 && p.credits === cr2 && p.stash.items.some((e) => e.it === gold), 'hub: valuable sale needs confirmation');
  App.confirm = async () => true;
  await s.sellItem(gold);
  ok(p.credits > cr2 && !p.stash.items.some((e) => e.it === gold), 'hub: confirmed sale');
  // equip a backpack from the stash, swap with the worn sling (sling has a medkit inside)
  const day = newItem('bp_day');
  autoPlace(p.stash, day);
  const sling = p.loadout.backpack;
  ok(s.equipTo(day, s.locate(day), 'backpack') && p.loadout.backpack === day, 'hub: day pack equipped');
  ok(p.stash.items.some((e) => e.it === sling), 'hub: sling (with contents) back in the stash');
  ok(day.g.k === 'bp', 'hub: fixBagKind applied');
  // a filled bag cannot go into the pockets
  ok(!s.moveToCell(sling, s.locate(sling), p.loadout.pockets, 0, 0, 0), 'filled bag refused by pockets');
  // drop item into a bag lying in the stash
  const a9 = p.stash.items.find((e) => e.it.id === 'a9_fmj');
  if (a9) ok(s.intoBag(a9.it, s.locate(a9.it), sling) && sling.g.items.some((e) => e.it === a9.it || e.it.id === 'a9_fmj'), 'hub: ammo into the sling lying in the stash');
  // sorting keeps everything
  const b2 = units(s);
  s.sortStash();
  ok(same(b2, units(s)) && noOverlap(p.stash), 'hub: sort keeps everything');
}

// ------------------------------------------------------------------ D: odd data never throws
{
  const p = newProfile();
  G.profile = p;
  p.loadout.pockets.items.push({ it: { u: 'x1', id: 'does_not_exist' }, x: 3, y: 0 });
  p.loadout.rig = { u: 'x2', id: 'rig_chest' }; // rig without a grid
  const s = new Session('hub');
  let err = null;
  try {
    s.locate(p.loadout.pockets.items[0].it);
    s.quickMove(p.loadout.pockets.items[0].it);
    s.carriedGrids(true);
    s.equipSlotFor({ u: 'x3', id: 'nope' });
    s.unload({ u: 'x4', id: 'pistol_hound' });
    s.split({ u: 'x5', id: 'a9_fmj', n: 1 }, 1);
    s.sortStash();
  } catch (e) { err = e; }
  ok(!err, 'odd data does not throw ' + (err && err.stack));
  G.profile = { loadout: null, stash: null };
  try { const s2 = new Session('hub'); s2.locate({}); s2.quickMove({}); s2.allGrids(); } catch (e) { err = e; }
  ok(!err, 'missing loadout does not throw ' + (err && err.stack));
}

ok(typeof InvUI.init === 'function' && typeof InvUI.mountHub === 'function', 'API exported');
console.log(passes + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
