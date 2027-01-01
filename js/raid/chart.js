// 宝の地図: for whoever is alone, the charts of this map he owns (in his bags or in the stash, js/game/slips.js) put a cross of ink on the map. At the
// cross he digs for a few seconds; that is heard far away and stops when he moves. A chest comes up, and the chart is used up.
//   raid.digs     [{ it (the chart; null: 埋み火), name, rank, tx, ty, x, y, share, box }]
//   raid.digging  { dig, t, need, from, x, y, beat } while he works at one
// Events: dig { phase: 'start' | 'tick' | 'done' | 'cancel', dig }
import { NOISE, TILE } from '../config.js';
import { emit } from '../core/events.js';
import { makeRng } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { allItems, autoPlace, makeGrid } from '../game/inventory.js';
import { def } from '../game/itemutil.js';
import { hoard, made, poolOf, seedOf } from '../game/hoard.js';
import { AT_ONCE, chartsOf, takeOut } from '../game/slips.js';
import { reservedTiles, searchable } from './container.js';

const T = TILE, STEPS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const DIG_R = 1.5 * T;          // px: so near he has to stand
const BEAT = .8;                       // s between two strokes of the spade
export const DIG_LOUD = NOISE.force * .8;
/** s of work for a chest of rank 1–6: the better ones lie deeper */
export const digTime = (rank) => 5 + rank * .9;

/** What a chest of this rank is worth on the average (never less than half again what the chart would sell for), and the chance of one thing far above it */
export const CHEST = [null, [1900, .03], [4000, .04], [9500, .05], [22000, .06], [50000, .07], [110000, .2]];
export const CHEST_GRID = [5, 4];

/** The things in a chest: mostly curios of that coast, often a charm or a card, sometimes the next chart. → [{ id, n }] */
export function chestOf(seed, rank, mapId, least = 0) {
  const R = makeRng(seed), [usual, chance] = CHEST[rank], worth = Math.max(usual, least), w = worth * R.range(.65, 1.35);
  if (R.chance(chance)) {      // one fine thing, a rank above the others, and little beside it
    const r = Math.min(6, rank + 1), l = poolOf('trove', mapId).filter((d) => d.rarity === r && d.value < worth * (rank > 5 ? 4 : 7));
    if (l.length) return [{ id: R.pick(l).id, n: 1 }, ...hoard(R, 'trove', w * .3, { most: 2, map: mapId })];
  }
  const out = hoard(R, 'trove', w * .85, { most: 3, map: mapId }), u = R();
  const kind = u < .22 ? 'card' : u < .4 ? 'charm' : u < .52 ? 'chart' : u < .7 ? 'page' : null;
  if (kind) {
    const l = Object.values(ITEMS).filter((d) => (d.slip || d.type) === kind && d.value <= Math.max(900, w * .6) && d.rarity <= Math.min(5, rank + 1) && d.rarity >= Math.min(4, rank - 1) && !d.dawn);
    if (l.length) out.push({ id: R.pick(l).id, n: 1 });
  }
  return out;
}

/** Can a chest lie there? Floor that can be reached, nothing on it, room to walk round it. reserved: tiles of boxes, switches, exits, doors */
function fits(map, reserved, tx, ty) {
  return map.reachable(tx, ty) && !reserved[ty * map.w + tx] && STEPS.filter(([dx, dy]) => map.walkable(tx + dx, ty + dy)).length > 2;
}
/** That tile, or the nearest one that will do: a delivery or a flood may have come down on the place */
function settle(raid, reserved, tx, ty) {
  for (let r = 0; r < 7; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && fits(raid.map, reserved, tx + dx, ty + dy)) return [tx + dx, ty + dy];
  }
  return null;
}
function addDig(raid, reserved, tx, ty, o) {
  const at = settle(raid, reserved, tx, ty);
  if (!at) return;
  raid.digs.push({ ...o, tx: at[0], ty: at[1], x: (at[0] + .5) * T, y: (at[1] + .5) * T, share: 0, box: null });
  reserved[at[1] * raid.map.w + at[0]] = 1;
}

/** At the start of the raid. Several people have their charts at home: each page would have to dig in another world. */
export function createDigs(raid) {
  raid.digs = []; raid.digging = null;
  if (raid.shared || raid.trial || !raid.profile?.stash) return;
  const l = chartsOf(raid.profile, raid.map.id).slice(0, AT_ONCE);
  if (!l.length) return;
  const reserved = reservedTiles(raid, 1);
  for (const it of l) { const { x, y, rank } = def(it).chart; addDig(raid, reserved, x, y, { it, name: def(it).name, rank, least: def(it).value * 1.5, seed: seedOf(it.u, 0xc4e57) }); }
}
/** 埋み火: a chest nobody has a chart of, somewhere in the middle of the map */
export function bury(raid, rank, R) {
  const { map, start: [px, py] } = raid, reserved = reservedTiles(raid, 1), zones = map.zones.filter((z) => (z.tier || 1) === Math.min(3, rank));
  for (let i = 0; i < 60; i++) {
    const p = map.randomFloor(R.pick(zones.length ? zones : map.zones).rect, R);
    if (!p || Math.hypot(p[0] - px, p[1] - py) < 20 * T) continue;
    const n = raid.digs.length;
    addDig(raid, reserved, Math.floor(p[0] / T), Math.floor(p[1] / T), { it: null, name: '名無しの×', rank, seed: R.int(1, 2 ** 31) });
    if (raid.digs.length > n) return;
  }
}

/** The place he stands at, if there is one: for the prompt */
export function digTarget(raid) {
  const p = raid.player;
  let best = null, near = DIG_R;
  for (const g of raid.digs) { const d = g.box ? Infinity : Math.hypot(p.x - g.x, p.y - g.y); if (d < near) { near = d; best = g; } }
  return best && { type: 'dig', obj: best, d: near, label: 'ここを掘る（' + Math.ceil(digTime(best.rank) * (1 - best.share)) + '秒・大きな音）' };
}

export function startDig(raid, dig) {
  const p = raid.player;
  if (raid.digging) { stopDig(raid); return false; }
  if (p.heal) p.cancelHeal();
  p.reload = null;
  raid.digging = { dig, t: 0, need: digTime(dig.rank) * (1 - dig.share), from: dig.share, x: p.x, y: p.y, beat: .3 };
  emit('dig', { a: p, phase: 'start', dig });
  return true;
}
/** What is dug stays dug: the next try goes on there. */
export function stopDig(raid) {
  const u = raid.digging;
  if (!u) return;
  raid.digging = null;
  u.dig.share = Math.min(.95, u.from + (1 - u.from) * Math.min(1, u.t / u.need));
  emit('dig', { a: raid.player, phase: 'cancel', dig: u.dig });
}
export function updateDig(raid, dt) {
  const u = raid.digging, p = raid.player;
  if (!u) return;
  if (p.dead || p.reload || p.heal || p.toss || p.swap || p.sprinting || p.fireCd > 0 || raid.looting || Math.hypot(p.x - u.x, p.y - u.y) > 12) { stopDig(raid); return; }
  u.t += dt; u.beat -= dt;
  if (u.beat <= 0) {
    u.beat = BEAT;
    raid.emitNoise(u.dig.x, u.dig.y, DIG_LOUD, 'force', p);
    emit('dig', { a: p, phase: 'tick', dig: u.dig });
  }
  if (u.t < u.need) return;
  raid.digging = null;
  raise(raid, u.dig);
  emit('dig', { a: p, phase: 'done', dig: u.dig });
  raid.openContainer(u.dig.box);
}

/** The chest stands in the hole. It blocks nobody's way: the floor under it stays what it was. */
function raise(raid, g) {
  const grid = makeGrid(...CHEST_GRID, 'loot');
  for (const it of made(chestOf(g.seed, g.rank, raid.map.id, g.least))) autoPlace(grid, it);
  g.share = 1;
  g.box = searchable('dig' + raid.digs.indexOf(g), 'chest', '宝箱', g.tx, g.ty, grid, Math.min(3, Math.ceil(g.rank / 2)));
  raid.containers.push(g.box);
  raid.stats.dug = (raid.stats.dug || 0) + 1;
  if (!g.it) { emit('toast', { msg: '土の下から宝箱が出た', kind: 'good' }); return; }
  const inStash = allItems([raid.profile.stash]).includes(g.it), it = takeOut(raid.profile, g.it.u);
  if (it && inStash && raid.profile.inRaid) (raid.profile.inRaid.dug ||= []).push(it);      // what he wore comes back with his kit, should the raid not count
  if (it && !inStash) { raid.carried?.set(it.id, Math.max(0, (raid.carried.get(it.id) || 0) - 1)); raid.onInventoryChanged(); }
  emit('toast', { msg: '宝箱が出た。' + g.name + 'は役目を終えた', kind: 'good' });
}
