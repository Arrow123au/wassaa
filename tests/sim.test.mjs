// Headless simulation smoke tests (core). Run: node tests/sim.test.mjs
import MAP from '../js/data/map_port.js';
import { findPath } from '../js/world/path.js';
import { TILE, XP } from '../js/config.js';
import { Raid } from '../js/raid/raid.js';
import { on, clearAll } from '../js/core/events.js';
import { newProfile, migrate, beginRaid, applyRaidResult, recoverInterruptedRaid, buy, sell, offersFor, netWorth, claimFreeKit, canClaimFreeKit, deployWarning } from '../js/game/profile.js';
import { allItems, autoPlace, canPlace, place, removeItem, findSpace, makeGrid, sortGrid, countItem } from '../js/game/inventory.js';
import { def, newItem, itemValue } from '../js/game/itemutil.js';
import { ITEMS } from '../js/data/items.js';

let fails = 0, passes = 0;
const ok = (c, msg) => { if (c) { passes++; } else { fails++; console.log('FAIL', msg); } };

const mkInput = () => {
  const st = { move: { x: 0, y: 0 }, moveMag: 0, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: false, sprint: false, sneak: false, mouse: { x: 0, y: 0, active: false }, touch: true, fireEdge: false };
  const q = new Set();
  return { state: st, pressed: (a) => (q.has(a) ? (q.delete(a), true) : false), press: (a) => q.add(a) };
};

// ---- raid construction across seeds
for (let seed = 1; seed <= 25; seed++) {
  const p = newProfile();
  beginRaid(p);
  let raid;
  try { raid = new Raid({ mapDef: MAP, inv: p.loadout, seed, profile: p }); } catch (e) { ok(false, 'construct seed ' + seed + ': ' + e.stack); continue; }
  ok(raid.player && !raid.map.blocksMove(Math.floor(raid.player.x / 32), Math.floor(raid.player.y / 32)), 'player spawns on walkable tile, seed ' + seed);
  ok(raid.actors.length > 5, 'AI spawned seed ' + seed + ' (' + raid.actors.length + ')');
  ok(raid.containers.length > 10, 'containers seed ' + seed);
  const nearest = Math.min(...raid.actors.filter((a) => a !== raid.player).map((a) => Math.hypot(a.x - raid.player.x, a.y - raid.player.y)));
  ok(nearest > 300, 'no AI right at spawn seed ' + seed + ' (' + Math.round(nearest) + 'px)');
  for (const a of raid.actors) ok(!raid.map.blocksMove(Math.floor(a.x / 32), Math.floor(a.y / 32)), 'actor on walkable tile seed ' + seed + ' ' + a.faction);
}

// ---- 潮見製油所: walk from the seeded spawn to 西放水路, then hold for the normal countdown.
for (const seed of [1, 2, 4, 5, 10]) {
  clearAll();
  const p = newProfile();
  p.xp = XP.levels[2]; p.flags.map = 'refinery'; p.flags.tutorial = false;
  migrate(p);
  beginRaid(p);
  const r = new Raid({ mapDef: p.flags.map, inv: p.loadout, profile: p, seed, dev: { god: true } });
  const tag = 'refinery seed ' + seed;
  const a = r.player, inp = mkInput();
  const reachable = o => r.map.reachable(Math.floor(o.x / TILE), Math.floor(o.y / TILE));
  ok(r.map.id === 'refinery' && r.actors.every(reachable), tag + ' reachable spawns');
  ok(r.countAlive('boss') === 1 && r.countAlive('warden') >= 3 && r.countAlive('stray') > 0, tag + ' enemies');
  ok(r.actors.every(o => o === a || Math.hypot(o.x - a.x, o.y - a.y) > 300), tag + ' safe spawn');
  ok(r.containers.some(c => c.total > 0) && r.ground.length > 0 && r.ground.every(reachable), tag + ' loot');
  const ex = r.extracts.find(e => e.kind === 'always');
  const path = findPath(r.map, a.x, a.y, ex.x + ex.w / 2, ex.y + ex.h / 2, { snap: 0 });
  ok(path?.length > 0, tag + ' route');
  if (!path) continue;
  let next = 0;
  for (let i = 0; i < 30 * 75 && !r.result; i++) {
    while (next < path.length && Math.hypot(path[next] - a.x, path[next + 1] - a.y) < 8) next += 2;
    const dx = next < path.length ? path[next] - a.x : 0;
    const dy = next < path.length ? path[next + 1] - a.y : 0;
    const len = Math.hypot(dx, dy) || 1;
    inp.state.move.x = dx / len; inp.state.move.y = dy / len;
    r.update(1 / 30, inp);
  }
  ok(r.actors.every(o => !o.brainError), tag + ' AI ran without errors');
  ok(r.result?.state === 'extracted' && r.result.map === 'refinery' && r.result.exId === 'outfall',
    tag + ' extraction at ' + [a.x, a.y] + ' waypoint ' + next / 2);
  if (r.result) {
    applyRaidResult(p, r.result);
    ok(p.stats.survived === 1 && !p.inRaid && p.flags.map === 'refinery', tag + ' result applied');
  }
}

// ---- 黒崎造船所: walk from the seeded spawn to 南船台, then hold for the normal countdown.
for (const seed of [1, 3, 6, 8, 12]) {
  clearAll();
  const p = newProfile();
  p.xp = XP.levels[4]; p.flags.map = 'shipyard'; p.flags.tutorial = false;
  migrate(p);
  beginRaid(p);
  const r = new Raid({ mapDef: p.flags.map, inv: p.loadout, profile: p, seed, dev: { god: true } });
  const tag = 'shipyard seed ' + seed;
  const a = r.player, inp = mkInput();
  const reachable = o => r.map.reachable(Math.floor(o.x / TILE), Math.floor(o.y / TILE));
  ok(r.map.id === 'shipyard' && r.actors.every(reachable), tag + ' reachable spawns');
  ok(r.countAlive('boss') === 1 && r.countAlive('warden') >= 4 && r.countAlive('stray') > 0, tag + ' enemies');
  ok(r.actors.every(o => o === a || Math.hypot(o.x - a.x, o.y - a.y) > 300), tag + ' safe spawn');
  ok(r.containers.some(c => c.total > 0) && r.ground.length > 0 && r.ground.every(reachable), tag + ' loot');
  const ex = r.extracts.find(e => e.kind === 'always');
  const path = findPath(r.map, a.x, a.y, ex.x + ex.w / 2, ex.y + ex.h / 2, { snap: 0 });
  ok(path?.length > 0, tag + ' route');
  if (!path) continue;
  let next = 0;
  for (let i = 0; i < 30 * 90 && !r.result; i++) {
    while (next < path.length && Math.hypot(path[next] - a.x, path[next + 1] - a.y) < 8) next += 2;
    const dx = next < path.length ? path[next] - a.x : 0;
    const dy = next < path.length ? path[next + 1] - a.y : 0;
    const len = Math.hypot(dx, dy) || 1;
    inp.state.move.x = dx / len; inp.state.move.y = dy / len;
    r.update(1 / 30, inp);
  }
  ok(r.actors.every(o => !o.brainError), tag + ' AI ran without errors');
  ok(r.result?.state === 'extracted' && r.result.map === 'shipyard' && r.result.exId === 'slip',
    tag + ' extraction at ' + [a.x, a.y] + ' waypoint ' + next / 2);
  if (r.result) {
    applyRaidResult(p, r.result);
    ok(p.stats.survived === 1 && !p.inRaid && p.flags.map === 'shipyard', tag + ' result applied');
  }
}

// ---- long simulation with random input
{
  const p = newProfile();
  beginRaid(p);
  const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed: 7, profile: p, dev: { god: true } });
  const inp = mkInput();
  let shots = 0, hits = 0, deaths = 0;
  clearAll();
  on('shot', () => shots++); on('hit', () => hits++); on('death', () => deaths++);
  let err = null;
  const t0 = Date.now();
  for (let i = 0; i < 60 * 120 && !err; i++) {
    if (i % 90 === 0) { const a = Math.sin(i * 0.37) * Math.PI; inp.state.move.x = Math.cos(a); inp.state.move.y = Math.sin(a); }
    inp.state.aimActive = true; inp.state.aimMag = 1; inp.state.aim.x = Math.cos(i * 0.01); inp.state.aim.y = Math.sin(i * 0.01);
    inp.state.fire = i % 240 < 30;
    if (i % 600 === 0) inp.press('reload');
    if (i % 400 === 0) inp.press('interact');
    try { raid.update(1 / 60, inp); } catch (e) { err = e; }
    if (raid.looting && i % 50 === 0) raid.closeLoot();
  }
  ok(!err, 'two simulated minutes without exceptions ' + (err ? err.stack : ''));
  const ms = Date.now() - t0;
  console.log('sim 120s:', ms + 'ms', 'shots', shots, 'hits', hits, 'deaths', deaths, 'actors alive', raid.actors.filter((a) => !a.dead).length, 'state', raid.state);
  ok(ms < 8000, 'simulation fast enough (' + ms + 'ms for 7200 steps)');
  ok(shots > 0, 'player fired');
  for (const a of raid.actors) {
    ok(Number.isFinite(a.x) && Number.isFinite(a.y), 'finite actor pos');
    if (!a.dead) ok(!raid.map.blocksMove(Math.floor(a.x / 32), Math.floor(a.y / 32)), 'actor not inside a wall: ' + a.faction + ' ' + Math.round(a.x) + ',' + Math.round(a.y));
  }
}

// ---- looting a container and extracting
{
  const p = newProfile();
  beginRaid(p);
  const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed: 3, profile: p, dev: { god: true } });
  const inp = mkInput();
  const c = raid.containers.find((cc) => cc.grid.items.length > 0);
  // teleport next to the container
  const spot = raid.map.nearestFree(c.x, c.y + 30, 3) || [c.x, c.y + 30];
  raid.player.x = spot[0]; raid.player.y = spot[1];
  raid.update(1 / 60, inp);
  ok(raid.interactTarget && raid.interactTarget.type === 'container', 'container is interact target (' + (raid.interactTarget && raid.interactTarget.type) + ')');
  inp.press('interact');
  raid.update(1 / 60, inp);
  ok(raid.looting && raid.looting.obj === c, 'looting opened');
  for (let i = 0; i < 60 * 20; i++) raid.update(1 / 60, inp);
  ok(c.searched, 'container fully searched within 20s');
  // take everything
  const grids = raid.player.carriedGrids();
  let moved = 0;
  for (const e of c.grid.items.slice()) { for (const g of grids) { const it = e.it; removeItem(c.grid, it); if (autoPlace(g, it)) { moved++; break; } else autoPlace(c.grid, it); } }
  raid.onInventoryChanged();
  raid.closeLoot();
  // extract: walk into an open extract
  const ex = raid.extracts.find((e) => e.kind === 'always' && e.open);
  ok(!!ex, 'an always-open extract exists');
  const sp = raid.map.nearestFree(ex.x + ex.w / 2, ex.y + ex.h / 2, 3);
  raid.player.x = sp[0]; raid.player.y = sp[1];
  let result = null; clearAll(); on('raid_end', (e) => { result = e.result; });
  for (let i = 0; i < 60 * 9 && !result; i++) raid.update(1 / 60, inp);
  ok(result && result.state === 'extracted', 'extracted after standing in the zone');
  if (result) {
    console.log('extract result:', JSON.stringify({ ...result, found: result.found.length }));
    ok(result.found.length === moved || moved === 0 || result.found.length > 0, 'found items recorded');
    const before = p.stats.survived;
    const applied = applyRaidResult(p, result);
    ok(p.stats.survived === before + 1 && !p.inRaid, 'result applied');
    ok(applied && typeof applied.levelUps === 'number', 'applied summary');
  }
}

// ---- death loses gear except pouch (after the protected first raid)
{
  const p = newProfile();
  p.flags.tutorial = false;
  const pouchItem = newItem('bandage');
  autoPlace(p.loadout.pouch, pouchItem);
  beginRaid(p);
  const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed: 11, profile: p });
  let result = null; clearAll(); on('raid_end', (e) => { result = e.result; });
  raid.player.takeHit(raid, { dmg: 9999, pen: 99, from: null, ang: 0, x: raid.player.x, y: raid.player.y });
  const inp = mkInput();
  for (let i = 0; i < 60 * 4 && !result; i++) raid.update(1 / 60, inp);
  ok(result && result.state === 'dead', 'death ends raid as dead');
  applyRaidResult(p, result);
  ok(!p.loadout.secondary && !p.loadout.backpack, 'gear lost on death');
  ok(p.loadout.pouch.items.some((e) => e.it === pouchItem), 'pouch kept on death');
  ok(!canClaimFreeKit(p), 'no free kit while the runner can buy a gun and ammo (' + p.credits + ' CR)');
  p.credits = 0;
  ok(canClaimFreeKit(p) || allItems([p.stash]).some((it) => def(it).type === 'weapon'), 'free kit available when no weapon and broke');
  const kit = claimFreeKit(p);
  ok(kit.ok && p.loadout.secondary && p.loadout.secondary.issued === true, 'free kit pistol is marked issued');
  ok(countItem([p.loadout.pockets], 'a9_fmj') === 30, 'free kit spare rounds go to the pockets');
  ok(!canClaimFreeKit(p), 'free kit only once per raid');
}

// ---- first raid (tutorial flag): death keeps the pre-raid kit and the pouch, no duplicates
{
  const p = newProfile();
  const sec = p.loadout.secondary && p.loadout.secondary.u;
  beginRaid(p);
  const raid = new Raid({ mapDef: MAP, inv: p.loadout, seed: 12, profile: p });
  // move a backpack item into the pouch mid-raid: it must exist once afterwards
  const bp = p.loadout.backpack && p.loadout.backpack.g;
  const moved = bp && bp.items[0] ? bp.items[0].it : null;
  if (moved) { bp.items.splice(0, 1); autoPlace(p.loadout.pouch, moved); }
  let result = null; clearAll(); on('raid_end', (e) => { result = e.result; });
  raid.player.takeHit(raid, { dmg: 9999, pen: 99, from: null, ang: 0, x: raid.player.x, y: raid.player.y });
  const inp = mkInput();
  for (let i = 0; i < 60 * 4 && !result; i++) raid.update(1 / 60, inp);
  const applied = applyRaidResult(p, result);
  ok(applied.protected === true, 'first raid death is protected');
  ok(!sec || (p.loadout.secondary && p.loadout.secondary.u === sec), 'first raid death keeps the kit');
  if (moved) {
    const all = allItems([p.loadout.pockets, p.loadout.pouch, p.loadout.rig && p.loadout.rig.g, p.loadout.backpack && p.loadout.backpack.g]);
    ok(all.filter((it) => it.u === moved.u).length === 1, 'item moved to pouch exists exactly once');
  }
}

// ---- interrupted raid recovery
{
  const p = newProfile();
  const sec = p.loadout.secondary.u;
  beginRaid(p);
  p.loadout.secondary = null; p.credits -= 500;
  const json = JSON.parse(JSON.stringify(p));
  const q = migrate(json);
  ok(recoverInterruptedRaid(q) === 'restored' && q.loadout.secondary && q.loadout.secondary.u === sec && q.credits === 25000, 'interrupted raid restores loadout and credits');
  ok(q.stats.raids === 0 && !q.inRaid && recoverInterruptedRaid(q) === '', 'a restored raid does not count, and recovers once');
}

// ---- interrupted raid while in danger: MIA (closing the app is no way out of a lost fight)
{
  const p = newProfile();
  p.flags.tutorial = false;
  const pouchItem = newItem('v_ring');
  autoPlace(p.loadout.pouch, pouchItem);
  beginRaid(p);
  const q = migrate(JSON.parse(JSON.stringify(p)));
  const mia = q.stats.mia;
  ok(recoverInterruptedRaid(q, { danger: true }) === 'mia', 'danger + interrupted raid = MIA');
  ok(!q.inRaid && q.stats.raids === 1 && q.stats.mia === mia + 1 && q.stats.streak === 0, 'MIA counts the raid and the MIA');
  ok(!q.loadout.primary && !q.loadout.secondary && !q.loadout.armor && !q.loadout.pockets.items.length, 'MIA loses the kit');
  ok(q.loadout.pouch.items.some((e) => e.it.u === pouchItem.u), 'MIA keeps the safe pouch');
  // first raid (tutorial) protection still applies
  const t = newProfile();
  const sec = t.loadout.secondary.u;
  beginRaid(t);
  const t2 = migrate(JSON.parse(JSON.stringify(t)));
  ok(recoverInterruptedRaid(t2, { danger: true }) === 'protected' && t2.loadout.secondary && t2.loadout.secondary.u === sec && !t2.flags.tutorial, 'first-raid protection returns the kit once');
}

// ---- Raid.inDanger
{
  clearAll();
  const p = newProfile();
  beginRaid(p);
  const raid = new Raid({ mapDef: MAP, inv: p.loadout, profile: p, seed: 7 });
  const pl = raid.player;
  ok(raid.inDanger() === false, 'quiet start is not danger');
  pl.hurtT = 3; ok(raid.inDanger() === true, 'hit 3 s ago = danger');
  pl.hurtT = 25; pl.bleed = 1; ok(raid.inDanger() === true, 'bleeding = danger');
  pl.bleed = 0; pl.hp = pl.maxHp * 0.3; ok(raid.inDanger() === true, 'badly hurt = danger');
  pl.hp = pl.maxHp; ok(raid.inDanger() === false, 'healed and quiet = no danger');
  const foe = raid.actors.find((a) => a !== pl && a.brain);
  const saved = { st: foe.brain.state, tgt: foe.brain.tgt };
  foe.brain.state = 'combat'; foe.brain.tgt = pl;
  ok(raid.inDanger() === true, 'an enemy fighting the player = danger');
  foe.brain.state = saved.st; foe.brain.tgt = saved.tgt;
  raid.timeLeft = 0; ok(raid.inDanger() === true, 'white tide = danger');
  raid.timeLeft = 300; raid.state = 'extracted'; ok(raid.inDanger() === false, 'a finished raid is not in danger');
  clearAll();
}

// ---- economy
{
  const p = newProfile();
  const offers = offersFor(p);
  ok(offers.length > 3, 'broker has offers at level 1 (' + offers.length + ')');
  const cheap = offers.slice().sort((a, b) => (a.price || 0) - (b.price || 0))[0];
  const cr = p.credits;
  const r = buy(p, cheap, 1);
  ok(r && r.ok, 'buy cheapest offer: ' + JSON.stringify(r));
  ok(p.credits < cr, 'credits deducted');
  const w0 = netWorth(p);
  const anyIt = p.stash.items[0].it;
  const s = sell(p, anyIt, p.stash);
  ok(s && s.ok, 'sell an item: ' + JSON.stringify(s));
  ok(Number.isFinite(netWorth(p)) && netWorth(p) <= w0 + 1, 'net worth sane');
  ok(typeof deployWarning(p) === 'string', 'deployWarning returns a string');
}

// ---- inventory invariants with every item
{
  const g = makeGrid(10, 40, 'stash');
  let placed = 0;
  for (const id of Object.keys(ITEMS)) { const it = newItem(id); if (autoPlace(g, it)) placed++; ok(itemValue(it) >= 0, 'value >= 0 ' + id); }
  ok(placed > 20, 'items placed in a big grid (' + placed + ')');
  sortGrid(g);
  const cells = new Set();
  let overlap = false;
  for (const e of g.items) {
    const d = def(e.it);
    const w = e.it.r ? d.h : d.w, h = e.it.r ? d.w : d.h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (e.x + x) + ',' + (e.y + y); if (cells.has(k)) overlap = true; cells.add(k); if (e.x + x >= g.w || e.y + y >= g.h) overlap = true; }
  }
  ok(!overlap, 'no overlapping or out-of-bounds items after sort');
}

console.log(fails ? `\n${fails} FAILED, ${passes} passed` : `\nALL ${passes} CHECKS PASSED`);
process.exit(fails ? 1 : 0);
