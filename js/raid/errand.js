// What a request or a notice changes in a raid: a wanted thing lies in a box, somebody among the enemies has a name, and the districts
// that are reached are noted. All of it belongs to the one who has the request: it is chosen by a generator of its own after the world
// stands, so that the seed brings the same raid as without it, and the pages of two to four players stay equal (as with a rumour, dive.js).
import { TILE } from '../config.js';
import { emit } from '../core/events.js';
import { makeRng } from '../core/util.js';
import { PASS } from '../data/cat/atoll.js';
import { SPARE_CARD } from '../data/campaign.js';
import { spareCard } from '../game/atoll.js';
import { openWork } from '../game/board.js';
import { autoPlace, countItem } from '../game/inventory.js';
import { def, newItem } from '../game/itemutil.js';

const hash = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193); return h >>> 0; };
const inRect = (r, x, y) => x >= r[0] && y >= r[1] && x < r[0] + r[2] && y < r[1] + r[3];

/** Does he have it already, at home or with him? Then nothing more is laid out. */
function owns(p, id, n) {
  const lo = p.loadout || {};
  return countItem([p.stash, lo.pockets, lo.rig?.g, lo.backpack?.g, lo.pouch].filter(Boolean), id) >= n;
}

/** Put the thing into a box of its district that is not locked. how: what stands on it ({ issued, lent }: entrusted to him, nobody pays for it).
 *  Returns { box, it }, it: what lies there, for no mate's page knows of it (worldHash in party.js). */
function layOut(raid, id, zone, rng, how = null) {
  const busy = new Set([raid.dive?.box, raid.relay?.box, raid.relay?.end?.box]);
  const boxes = raid.containers.filter((c) => !c.lock && !busy.has(c) && inRect(zone.rect, c.tx, c.ty));
  const c = boxes.length ? rng.pick(boxes) : raid.containers.find((b) => !b.lock);
  if (!c) return null;
  const it = Object.assign(newItem(id), how), g = c.grid;
  const tall = Math.max(it.r ? def(id).w : def(id).h, 1);
  g.w = Math.max(g.w, Math.min(def(id).w, def(id).h));
  for (let i = 0; i <= tall + 1; i++) {
    if (autoPlace(g, it)) { c.orig.add(it.u); c.total = g.items.length; c.searched = false; return { box: c, it }; }
    g.h++;
  }
  return null;
}

/** The one of that faction who stands nearest to the middle of the district gets the name. */
function single(raid, g, id) {
  const z = raid.map.zones.find((q) => q.id === g.zone), x = (z.rect[0] + z.rect[2] / 2) * TILE, y = (z.rect[1] + z.rect[3] / 2) * TILE;
  const near = (list) => list.sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  const free = raid.enemies.slice(0, raid.settled).filter((a) => a && !a.dead && !a.wanted && a.faction !== 'boss');
  const a = near(free.filter((q) => q.faction === g.faction)) || near(free);
  if (!a) return null;
  a.wanted = id; a.name = g.name;                          // (a.mark is taken: the part of the body he aims at, ai.js)
  if (!raid.co && g.hp) a.hp = a.maxHp = Math.round(a.maxHp * g.hp);      // with others he is as strong as on their pages
  return a;
}

export function createErrands(raid) {
  const p = raid.profile;
  if (!p || raid.trial) return null;
  const e = { zones: {}, things: [], marks: [], away: [], visits: [], at: 0 };
  const spare = raid.map.id === SPARE_CARD.map && spareCard(p), rngOf = (id) => makeRng((raid.seed ^ hash(id)) >>> 0);
  if (spare) {                                             // no card for the crossing the story asks for: one lies on the cape
    const zone = raid.map.zones.find((z) => z.id === SPARE_CARD.place), laid = zone && layOut(raid, PASS, zone, rngOf(PASS), { issued: true, lent: true });
    if (laid) e.things.push({ id: spare.id, item: PASS, zone, ...laid });
  }
  for (const t of openWork(p)) {
    const g = t.goal;
    if ((g.map ?? 'port') !== raid.map.id) continue;
    const off = g.when && !g.when.includes(raid.cond.fog), rng = rngOf(t.id);
    if (off) { e.away.push(t.id); continue; }
    if (g.type === 'handover' && g.place && !owns(p, g.item, (g.n || 1) - (p.tasks?.[t.id]?.progress || 0)) && !e.things.some((q) => q.item === g.item)) {
      const zone = raid.map.zones.find((z) => z.id === g.place), laid = zone && layOut(raid, g.item, zone, rng, t.kind ? null : { issued: true, lent: true });   // a letter leaves him what he finds
      if (laid) e.things.push({ id: t.id, item: g.item, zone, ...laid });
    }
    if (g.type === 'wanted') {
      const a = single(raid, g, t.id);
      if (a) e.marks.push({ id: t.id, a, name: g.name, zone: raid.map.zoneAt(Math.floor(a.x / TILE), Math.floor(a.y / TILE)) || raid.map.zones.find((z) => z.id === g.zone) });
    }
    if (g.type === 'visit') e.visits.push({ id: t.id, zones: g.zones, stay: g.stay || 0, calls: [g.stay, 30, 10, 0].filter((n, i) => !i || n < g.stay), home: !!g.home, seen: new Set() });
  }
  return e;
}

const STEP = 0.25;
/** A step is done: said, and heard (present.js) */
const done = (msg) => { emit('toast', { msg, kind: 'good' }); emit('errand', { msg }); };
/** Which district he is in, a few times a second. */
export function walkErrands(raid, dt) {
  const e = raid.errands, p = raid.player;
  if (!e || raid.state !== 'play' || p.dead || p.down || (e.at += dt) < STEP) return;
  const s = e.at, z = raid.map.zoneAt(Math.floor(p.x / TILE), Math.floor(p.y / TILE));
  e.at = 0;
  for (const m of e.marks) if (m.a.dead && !m.told) { m.told = true; done('「' + m.name + '」を倒した'); }
  if (!z) return;
  const t = (e.zones[z.id] = Math.round(((e.zones[z.id] || 0) + s) * 100) / 100);
  for (const v of e.visits) {
    if (!v.zones.includes(z.id)) continue;
    if (v.stay) {
      const left = Math.ceil(v.stay - t);
      if (left <= v.calls[0]) {
        v.calls.shift();
        if (left > 0) emit('toast', { msg: z.name + '。あと' + left + '秒、持ちこたえろ' }); else done('持ちこたえた。生きて帰れ');
      }
    } else if (t >= 0.5 && !v.seen.has(z.id)) {
      v.seen.add(z.id);
      const rest = v.zones.length - v.seen.size;
      done('依頼の場所に着いた：' + z.name + (rest ? '（残り' + rest + 'か所）' : v.home ? '。生きて帰れ' : ''));
    }
  }
}

/** For the result: seconds in each district, and who of the named ones has fallen to a player. */
export const errandReport = (raid) => {
  const e = raid.errands;
  return e ? { zones: { ...e.zones }, marks: e.marks.filter((m) => m.a.dead && m.a.slayer?.kind === 'player').map((m) => m.id) } : null;
};

const held = (raid, q) => countItem(raid.playerGrids(), q.item) > 0;
/** The districts something is still to be done in, for the chart: a Set of their ids. */
export function errandZones(raid) {
  const e = raid.errands, out = new Set();
  if (!e) return out;
  for (const q of e.things) if (!held(raid, q)) out.add(q.zone.id);
  for (const m of e.marks) if (!m.a.dead) out.add(m.zone.id);
  for (const v of e.visits) for (const z of v.zones) if ((e.zones[z] || 0) < (v.stay || 0.5)) out.add(z);
  return out;
}

/** What the chart adds to the line of a request, or ''. */
export function errandNote(raid, id) {
  const e = raid.errands;
  if (!e) return '';
  if (e.away.includes(id)) return '今日は' + (raid.cond.label || 'この天気') + 'なので果たせない';
  const q = e.things.find((t) => t.id === id);
  if (q) return held(raid, q) ? '手に入れた。持ち帰る' : q.zone.name + 'の' + q.box.name;
  const m = e.marks.find((t) => t.id === id);
  if (m) return m.a.dead ? '倒した' : m.zone.name + 'のあたり';
  const v = e.visits.find((t) => t.id === id);
  const left = v?.stay ? Math.ceil(v.stay - (e.zones[v.zones[0]] || 0)) : 0;
  if (v?.stay) return left > 0 ? 'あと' + left + '秒' : '持ちこたえた。生きて帰る';
  return v && v.seen.size ? (v.seen.size === v.zones.length ? '着いた' : '残り' + (v.zones.length - v.seen.size) + 'か所') : '';
}
