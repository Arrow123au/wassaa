// Several people in one raid (core): who counts, where they begin, what the others are busy with, and the check that every page has
// built the same world. raid.party = the people by seat, raid.player = the one on this screen. The others are `remote`: figures whose
// place, aim, gait, HP and flags are set from outside. What hurts them and what it costs them is decided on their own pages. No DOM access.
import { COOP, RAID, TILE } from '../config.js';
import { dist2 } from '../core/util.js';
import { SHARD } from '../data/cat/dawn.js';
import { allItems } from '../game/inventory.js';
import { def } from '../game/itemutil.js';

const STEPS = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const BESIDE = RAID.interactRange * 1.7 + TILE / 2;   // px: as far as a search goes on (Raid.updateLooting), and the half of the box

/** Is he there for the enemies, and for bullets? Not who is dead, lies on the ground (down), has put his page away (away) or is out (left). */
export const counts = (a) => !(a.dead || a.down || a.away || a.left);

/** Everybody who has not left the raid yet, one way or the other: nothing may appear beside him. */
export const stillIn = (raid) => raid.party.filter((a) => !a.dead && !a.left);

/** The nearest person who counts; without one the one on this screen. */
export function nearest(raid, x, y) {
  let best = raid.player, bd = Infinity;
  for (const a of raid.party) { const d = dist2(a.x, a.y, x, y); if (d < bd && counts(a)) { bd = d; best = a; } }
  return best;
}

/** n places to begin at, by seat: the entry itself, then the free tiles around it, the nearest first. */
export function entryPlaces(map, [x, y], n) {
  const tiles = [[Math.floor(x / TILE), Math.floor(y / TILE)]];
  for (let i = 0; i < tiles.length && tiles.length < n; i++) for (const [dx, dy] of STEPS) {
    const tx = tiles[i][0] + dx, ty = tiles[i][1] + dy;
    if (map.reachable(tx, ty) && !tiles.some((t) => t[0] === tx && t[1] === ty)) tiles.push([tx, ty]);
  }
  return Array.from({ length: n }, (_, k) => (k && tiles[k] ? tiles[k].map((t) => (t + 0.5) * TILE) : [x, y]));
}

/** Is one of the others at it? What he said last does not hold any more once he is down, away, out or dead. */
export const busy = (a, what) => a.remote && a.doing === what && counts(a);

/** Has anybody this box or body open? Of the others only that they are searching is known, and it is what they stand at. */
export const searched = (raid, c) => (!!raid.looting && raid.looting.obj === c) ||
  raid.party.some((a) => busy(a, 'search') && dist2(a.x, a.y, c.x, c.y) < BESIDE * BESIDE);

/** Does anybody see a? Where the others look is not asked: near enough and nothing in between will do. */
export const watched = (raid, a) => a.seenByPlayer ||
  raid.party.some((p) => p.remote && counts(p) && dist2(p.x, p.y, a.x, a.y) < raid.cond.visRange ** 2 && raid.los(p.x, p.y, a.x, a.y));

/** Has the one in this seat done so much of the damage to an enemy that the kill is his work as well? */
export const partOf = (a, seat) => a.dealt[seat] >= a.maxHp * (a.faction === 'boss' ? COOP.bossPart : COOP.part);

const WORN = ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'];
/**
 * 32 bits over everything a page builds by itself and that has to be the same on all of them: weather, boxes and what is in them, loose
 * things, enemies with their place and gear, exits, entry, receiver, the time of the supply crate. To be taken before the first step of
 * the raid. Left out is what may differ: uids, the exits somebody knows, and the 幻 items, for a rumour or a dive puts one of them into
 * the box of its owner's page alone; and so does a request or a notice with the thing it asks for (errand.js). A shore treasure is likewise a private
 * roll, and a walk on trial has none of the daybreak (js/raid/dawn.js).
 */
export function worldHash(raid) {
  let h = 0x811c9dc5;
  const put = (...v) => { for (const c of v.join() + ';') h = Math.imul(h ^ c.codePointAt(0), 0x01000193); };
  const own = new Set((raid.errands?.things || []).map((q) => q.it));
  const things = (grids) => { for (const it of allItems(grids)) if (!own.has(it) && def(it).rarity !== 6 && !def(it).shore && !def(it).dawn && it.id !== SHARD) put(it.id, it.n, it.q, Math.round(it.d), it.ld?.a, it.ld?.n, JSON.stringify(it.p)); };
  const s = raid.signal;
  put(raid.map.id, raid.cond.fog, raid.start.map(Math.round), Math.round(raid.supplyDropAt * 10), s?.radio.tx, s?.radio.ty, s?.cache.tx, s?.cache.ty);
  for (const e of raid.extracts) put(e.id, e.open);
  for (const c of raid.containers) { put(c.kind, c.tx, c.ty, c.tier, c.lock?.id); things([c.grid]); }
  for (const g of raid.ground) { put(Math.round(g.x), Math.round(g.y)); things([g.grid]); }
  for (const a of raid.actors) if (a.kind === 'ai') {
    put(a.n, a.faction, Math.round(a.x), Math.round(a.y));
    things([{ items: [...WORN.map((k) => a.inv[k]).filter(Boolean), ...a.inv.carry].map((it) => ({ it })) }, a.inv.pockets]);
  }
  return h >>> 0;
}
