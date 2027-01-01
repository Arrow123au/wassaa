// 霧札: what the card that was laid before the raid does out there (its numbers: KEYS in js/data/fogcards.js). Only for whoever is alone; a raid
// without a card has raid.card === null and runs as it always has. The world is built first and the card is laid on top of it, out of a
// generator of its own: weather, boxes, patrols and entry of the seed stay what they were.
import { RAID, TILE, WEATHER } from '../config.js';
import { dist2, makeRng, rowOf } from '../core/util.js';
import { emit } from '../core/events.js';
import { CARD_BY_ID, LEVELS, numbers, sides } from '../data/fogcards.js';
import { rollContainer, rollSupplyDrop } from '../data/loot.js';
import { autoPlace, autoPlaceAny } from '../game/inventory.js';
import { itemSize, itemValue } from '../game/itemutil.js';
import { bury } from './chart.js';
import { looseFind } from './fieldstock.js';

const T = TILE, SALT = 0x2f06ca4d;
const OFF = 900;                       // px: whom a card brings along does not begin closer to the entry than this
/** key of a card → what it is called among the lasting effects of the runner (body.js FX_NAMES, pry, xp) */
const ON_ME = { hear: 'hear', fast: 'search', carry: 'carry', stam: 'stam', run: 'run', res: 'res', med: 'med', aim: 'aim', clot: 'clot', pry: 'pry', xp: 'xp', thirst: 'thirst', hunger: 'hunger' };

/** The card of this raid: { id, lv, name, up, down, n: its numbers, rng }, or null */
export function cardFor(raid, laid) {
  const c = laid && CARD_BY_ID[laid.id];
  if (!c || raid.shared || raid.trial || raid.map.def.sectors) return null;
  const lv = Math.min(4, Math.max(1, laid.lv | 0));
  return { id: c.id, lv, name: c.n + '・' + LEVELS[lv - 1] + 'の札', ...sides(c, lv), n: numbers(c, lv), rng: makeRng(raid.seed ^ SALT) };
}

/** Right after the weather was rolled: how long the raid is, the sky, how loud I am, how damp the powder. */
export function laySky(raid) {
  const { n } = raid.card, w = WEATHER[n.fog];
  if (n.time) raid.timeLimit = raid.timeLeft = Math.round(raid.timeLimit * n.time / 10) * 10;
  if (w) raid.cond = { fog: w.id, label: w.label, visRange: w.visRange, noiseMul: w.noiseMul, lampMul: w.lampMul, heatMul: w.heatMul };
  if (n.sees) raid.cond.visRange = Math.round(raid.cond.visRange * n.sees);
  raid.loud = { step: n.step || 1, shot: n.shot || 1, loot: n.search || 1, force: n.force || 1 };
  raid.damp = n.jam || 1;
  raid.waves = n.waves || 1;
  raid.extractTime = n.wait || RAID.extractTime;
}

/** The lasting effects of the runner with those of the card: the same keys as of his collections */
export function withCard(perks, card) {
  if (!card) return perks;
  const o = { ...perks };
  for (const k in ON_ME) if (card.n[k]) o[ON_ME[k]] = (o[ON_ME[k]] || 0) + card.n[k];
  return o;
}

/** One thing as it lies in such a box, or null: of two the dearer one, or nobody would notice it */
function another(raid, kind, tier, R, locked = false) {
  for (let i = 0; i < 4; i++) {
    let l = [];
    try { l = rollContainer(kind, tier, R, { map: raid.map.id, locked }) || []; } catch (e) { console.error(e); }
    if (l.length) { const a = R.pick(l), b = R.pick(l); return itemValue(b) > itemValue(a) ? b : a; }
  }
  return null;
}
/** Into the box; where it is full, in the place of the cheapest thing that makes room for it */
function slipIn(grid, it) {
  if (autoPlace(grid, it)) return;
  for (const e of [...grid.items].sort((a, b) => itemValue(a.it) - itemValue(b.it))) {
    if (itemValue(e.it) >= itemValue(it)) return;
    const was = grid.items.slice();
    grid.items.splice(grid.items.indexOf(e), 1);
    if (autoPlace(grid, it)) return;
    grid.items.splice(0, grid.items.length, ...was);
  }
}
const give = (a, it) => { if (it && !autoPlaceAny([a.inv.rig?.g, a.inv.backpack?.g, a.inv.pockets].filter(Boolean), it)) a.inv.carry.push(it); };

/** The boxes of the map, stocked for their district but before anything is hidden in them for somebody: one more thing here, nothing at all there */
export function layBoxes(raid) {
  const { n, rng: R } = raid.card;
  for (const c of raid.containers) {
    const u = R(), own = rowOf(raid.seed ^ SALT, c.tx + c.ty * raid.map.w);
    if (n.poor && c.tier === 1 && !c.lock && c.kind !== 'body' && u * 100 < n.poor) c.grid.items.length = 0;
    else if (u * 100 < ((c.lock && n.locked) || (c.tier === 3 && n.red) || 0)) { const it = another(raid, c.kind, c.tier, own, !!c.lock); if (it) slipIn(c.grid, looseFind(raid, c, it, own)); }
    else continue;
    c.total = c.grid.items.length; c.orig = new Set(c.grid.items.map((e) => e.it.u)); c.searched = !c.total;
  }
}

/** When everything else stands: who is out there, the exits, the chest */
export function layRest(raid) {
  const { card, map, start: [px, py] } = raid, { n, rng: R } = card;
  const away = (x, y) => dist2(x, y, px, py) > OFF * OFF && !map.raySight(px, py, x, y);
  if (n.alone) raid.actors = raid.actors.filter((a) => a.faction !== 'rival');
  // more of those who are here anyway, from their own places
  const more = (faction, count, role) => {
    const at = R.shuffle((map.def.aiSpawns || []).filter((s) => s.faction === faction && away(s.x * T, s.y * T)));
    for (let i = 0; i < count && at.length; i++) {
      const s = at[i % at.length];
      raid.spawnAI(faction, s.x * T + T / 2 + R.range(-40, 40), s.y * T + T / 2 + R.range(-40, 40), { role, zone: s.zone, spawn: s });
    }
  };
  if (n.strays) { raid.strayCap += n.strays; more('stray', n.strays, 'patrol'); }
  if (n.wardens && !n.heads) more('warden', n.wardens, 'patrol');
  if (n.heads && map.def.boss) secondHead(raid, n, R, away);
  for (const a of raid.actors) {
    if (a.kind !== 'ai') continue;
    const own = rowOf(raid.seed ^ SALT, -a.n);
    if (a.faction === 'boss') for (let i = n.spoils || 0; i > 0; i--) give(a, another(raid, 'safe', 2, own));
    if (a.faction !== 'warden') continue;
    if (n.tough) a.hp = a.maxHp = Math.round(a.maxHp * n.tough);
    if (n.packs && own() * 100 < n.packs) give(a, another(raid, own.pick(['crate', 'locker', 'weapon', 'med']), map.tierAt(Math.floor(a.x / T), Math.floor(a.y / T)), own));
  }
  raid.settled = raid.spawned;
  if (n.waves) raid.nextReinforce *= n.waves;
  if (n.exits) for (const ex of raid.extracts) if (ex.kind === 'chance') { ex.known = true; ex.knownAt = 0; if (n.exits > 1) ex.open = true; }
  if (n.toll !== undefined) for (const ex of raid.extracts) if (ex.kind === 'paid') {
    ex.cost = Math.round((ex.cost || 0) * n.toll / 50) * 50;
    if (!ex.cost) ex.paid = ex.open = true;
  }
  if (n.buried) bury(raid, n.buried, R);
}

/** 影武者: another leader with his guards in other dangerous ground, as far from the first as the map lets him be */
function secondHead(raid, n, R, away) {
  const { map } = raid, b = map.def.boss;
  let best = null, far = 0;
  for (const z of map.zones.filter((q) => (q.tier || 1) >= 2)) for (let i = 0; i < 3; i++) {
    const p = map.randomFloor(z.rect, R);
    if (!p || !away(p[0], p[1])) continue;
    const d = Math.min(60, Math.hypot(p[0] / T - b.x, p[1] / T - b.y)) + (z.tier === 3 ? 25 : 0) + R() * 12;
    if (d > far) { far = d; best = p; }
  }
  if (!best) return;
  const lead = raid.spawnAI('boss', best[0], best[1], { role: 'boss' });
  if (!lead) return;
  lead.name = '影武者'; lead.double = true;
  for (let i = 0; i < n.wardens; i++) raid.spawnAI('warden', best[0] + R.range(-70, 70), best[1] + R.range(-70, 70), { role: 'guard', leader: lead });
}

/** More things for the supply crate: small ones, so that they find room beside what is in it anyway */
export function moreParts(raid) {
  const R = rowOf(raid.seed ^ SALT, 1), l = [];
  for (let i = 0; i < 5 && l.length < raid.card.n.parts; i++) for (const it of rollSupplyDrop(R, raid.map.def.minLevel ?? 1)) {
    const [w, h] = itemSize(it);
    if (w * h <= 2 && l.length < raid.card.n.parts && !l.some((o) => o.id === it.id)) l.push(it);
  }
  return l;
}

/** 錆びた閂: the door of the vault gives way when its time has come. Nobody has opened it, so there is no noise of it. */
export function updateCard(raid) {
  const { n, done } = raid.card;
  if (n.vault === undefined || done || raid.t < n.vault) return;
  raid.card.done = true;
  for (const dr of raid.map.doors || []) if (!dr.vault && !dr.open) raid.openVault(dr, null);
  emit('toast', { msg: '保管庫の閂が折れた。扉が開いている', kind: 'good' });
}
