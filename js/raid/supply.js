// The mid-raid supply crate (封鎖物資箱): it lands under a burning hand flare (発炎筒) within walking distance of one of the people,
// and everybody nearby can see the light. Its own RNG leaves the raid's loot, spawns and AI stream untouched.
import { SUPPLY, TILE } from '../config.js';
import { emit } from '../core/events.js';
import { dist2, makeRng, rowOf } from '../core/util.js';
import { SUPPLY_CRATE, rollSupplyDrop } from '../data/loot.js';
import { makeGrid, autoPlace } from '../game/inventory.js';
import { aiFree, aiLure } from './ai.js';
import { searchable, reservedTiles, walkingSites } from './container.js';
import { busy, stillIn } from './party.js';
import { listening } from './signal.js';
import { moreParts } from './fogcard.js';

const RING = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
const CONTENT = -1;                // the number of the crate's own row (enemies count from 1 up)
const SOLID = 'W'.charCodeAt(0);   // the legend char of a steel case: blocks movement, low cover for bullets

/** Only the moment is fixed at raid start. The place depends on where the people are when it lands. */
export function scheduleSupply(raid, on = true) {
  raid.supplyRng = makeRng(raid.seed ^ 0x5f3759df);
  raid.supplyDrop = raid.lifted = null;
  const at = raid.supplyRng.range(...SUPPLY.at), card = raid.card?.n.crate;      // a 霧札 keeps it away or hurries it
  raid.supplyDropAt = on && card !== 0 ? Math.min(raid.timeLimit * 0.42, at) * (card || 1) : Infinity;
}

const canSee = (a, x, y) => a.kind === 'ai' && dist2(a.x, a.y, x, y) < (SUPPLY.callRange * TILE) ** 2 && aiFree(a, x, y);

/** Out in the open with free ground on all eight sides, out of everybody's sight, away from exits and the boss's post. */
function landingSite(raid) {
  const { map, signal } = raid, people = stillIn(raid);
  const keepOff = [...raid.actors, signal?.radio, signal?.cache].filter(Boolean);
  const reserved = reservedTiles(raid, 2, keepOff);
  const sight = (Math.max(raid.cond.visRange, raid.view ? raid.view.R2 : 0) + 2 * TILE) ** 2, apart = (SUPPLY.apart * TILE) ** 2, boss = map.def.boss, exit = SUPPLY.exitGap * TILE;
  const far = (x, y) => raid.extracts.every((e) => x < e.x - exit || x > e.x + e.w + exit || y < e.y - exit || y > e.y + e.h + exit) &&
    (!boss || dist2(x, y, boss.x * TILE, boss.y * TILE) > (SUPPLY.bossGap * TILE) ** 2);
  const hidden = (x, y) => people.every((p) => { const d = dist2(x, y, p.x, p.y); return d >= apart && (d > sight || !raid.los(p.x, p.y, x, y)); });
  const around = (p) => walkingSites(raid, p, SUPPLY.walk[0], SUPPLY.walk[1], reserved, (tx, ty, x, y) =>
    '",.:'.includes(map.charAt(tx, ty)) && RING.every(([dx, dy]) => map.walkable(tx + dx, ty + dy)) && far(x, y) && hidden(x, y));
  const sites = [...new Map(people.flatMap(around).map((s) => [s.ty * map.w + s.tx, s])).values()];   // near two of them is no better than near one
  // A crate nobody else wants is no contest: of a few random spots take the first that enough patrols would come to,
  // or else the best of them.
  let best = null, most = -1;
  for (let i = 0; i < SUPPLY.tries && sites.length && most < SUPPLY.visitors; i++) {
    const s = raid.supplyRng.pick(sites), n = raid.actors.filter((a) => canSee(a, s.x, s.y)).length;
    if (n > most) { best = s; most = n; }
  }
  return best;
}

/** The same things are in it on every page, however many spots were looked at before. */
function crate(raid, tx, ty) {
  const rng = rowOf(raid.seed, CONTENT), more = raid.card?.n.parts, [w, h] = SUPPLY_CRATE.grid, grid = makeGrid(w, more ? h + 1 : h, 'loot');   // 落とし灯: one row more, so that what it promises finds room
  for (const it of rollSupplyDrop(rng, raid.map.def.minLevel ?? 1)) autoPlace(grid, it);
  if (more) for (const it of moreParts(raid)) autoPlace(grid, it);
  rng.shuffle(grid.items);   // reveal order
  return searchable('supply', 'supply', SUPPLY_CRATE.name, tx, ty, grid, 3);
}

/**
 * It comes down on this tile. A page that only shows the world is told the tile and the moment, and maybe late: it has been burning for t s, or is out
 * already and simply stands there. If it has stood elsewhere on this page before (lift), it is the same crate: what I have taken out of it is gone.
 */
export function land(raid, tx, ty, t = 0) {
  const { map } = raid, x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE, at = ty * map.w + tx;
  const container = raid.lifted ? Object.assign(raid.lifted, { tx, ty, x, y }) : crate(raid, tx, ty);
  const active = container.burning = t < SUPPLY.burn, callers = raid.supplyRng.int(...SUPPLY.callers) + (raid.card?.n.guests || 0), under = map.tiles[at];
  raid.containers.push(container);
  // As solid as every other container, so nobody walks over it or falls on top of it. The free ring around it keeps
  // the walkable area connected; map.version tells paths and the renderer that a tile has changed.
  map.tiles[at] = SOLID;
  map.version++;
  raid.supplyDrop = { x, y, tx, ty, under, container, t, active, reached: false, callers, calls: callers, callAt: SUPPLY.callFirst, called: new Set() };
  if (!active) return;
  raid.emitNoise(x, y, SUPPLY.noise, 'supply', null);
  emit('supply_drop', { drop: raid.supplyDrop });
  emit('toast', { msg: '赤い発炎筒が灯った。封鎖物資箱を地図に記録', kind: 'info' });
}

/** There is none here after all: this page went on alone for a while, and the one that leads now knows of none, or of one elsewhere. */
export function lift(raid) {
  const { map, supplyDrop: d } = raid;
  if (raid.looting?.obj === d.container) raid.closeLoot();
  raid.containers.splice(raid.containers.indexOf(d.container), 1);
  map.tiles[d.ty * map.w + d.tx] = d.under;
  map.version++;
  raid.supplyDrop = null; raid.lifted = d.container;
}

/** From now on this page sends them to look. Whoever has done it so far has called one at every moment that was due. */
export function callOn(drop) {
  while (drop.callAt <= drop.t) drop.callAt += SUPPLY.callEvery;
  drop.calls = Math.max(0, drop.callers - (drop.callAt - SUPPLY.callFirst) / SUPPLY.callEvery);
}

/**
 * One more goes to look: a rival first, they live on such crates, then whoever is nearest. One decision per head: nobody
 * is ever sent twice.
 */
function call(raid, drop) {
  const d2 = (a) => dist2(a.x, a.y, drop.x, drop.y);
  const last = (a) => a.brain.kind !== 'rival';
  const near = raid.actors.filter((a) => !drop.called.has(a) && canSee(a, drop.x, drop.y)).sort((a, b) => last(a) - last(b) || d2(a) - d2(b));
  const a = near.find((o) => aiLure(raid, o, drop));
  if (a) { drop.called.add(a); drop.calls--; }
}

/** 'burning' → 'out' (the crate stays) → 'empty', whoever took the last piece. */
export function supplyState(drop) {
  const c = drop.container;
  return c.searched && !c.grid.items.length ? 'empty' : drop.active ? 'burning' : 'out';
}

/**
 * Where and when it lands and who is called to it is decided where the enemies think. Its light burns on every page, and everybody finds it
 * for himself. The clocks run on every page too: whoever takes the world over goes on in time and does not call them all at once.
 */
export function updateSupply(raid, dt) {
  if (raid.state !== 'play') return;
  const d = raid.supplyDrop, world = raid.world === 'own';
  if (!d) {
    // One thing at a time: it waits for the extraction countdown and for a runner who is listening to the radio.
    if (!world || raid.t < raid.supplyDropAt || raid.extracting || raid.party.some((p) => busy(p, 'exit')) || listening(raid)) return;
    if (raid.timeLeft < SUPPLY.minLeft || !raid.extracts.length) { raid.supplyDropAt = Infinity; return; }
    const site = landingSite(raid);
    if (site) land(raid, site.tx, site.ty); else raid.supplyDropAt = raid.t + 3;   // no fitting spot around the people right now
    return;
  }
  d.t += dt;
  if (!d.active) return;
  if (d.t >= SUPPLY.burn || supplyState(d) === 'empty') { d.active = d.container.burning = false; return; }
  const p = raid.player;
  if (!d.reached && (raid.looting?.obj === d.container || (dist2(p.x, p.y, d.x, d.y) < (4 * TILE) ** 2 && raid.los(p.x, p.y, d.x, d.y)))) d.reached = true;
  if (d.calls > 0 && d.t >= d.callAt) { d.callAt += SUPPLY.callEvery; if (world) call(raid, d); }
}
