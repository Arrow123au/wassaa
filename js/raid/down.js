// Down instead of dead (倒れる・助け起こす), in a real raid of several people (raid.co; docs/SYSTEMS.md §18). Alone nothing of this file ever runs. No DOM access.
//   Whoever has no hit points left lies on the ground as long as one of the others is up, and one of them can help him. What becomes of him is decided on his own
// page, as everything that is done to him; the others know from his state (ME.life 'down', ME.rest) that he lies there and for how long.
//   raid.lying     null, or while I lie there { left: s, lain: s so far, by: who is helping me now, work: s that he has been at it, seen: s in which my time has stood still because
//                  somebody was at work beside me, none: s without anybody who could come, killer }
//   raid.helping   null, or while I help { to: whom, t, total }
//   mate.raised    s that I still wait for him to stand up: my part is done, but his page has the last word
// No problem of the line costs anybody his kit: the time runs only while somebody can come, and if the line has taken the others away I get up by myself.
import { COOP, PLAYER, RAID, TILE } from '../config.js';
import { emit } from '../core/events.js';
import { dist2 } from '../core/util.js';
import { bleeds, condition, PARTS } from './body.js';
import { stopUnlock } from './lock.js';
import { busy, counts } from './party.js';

const D = COOP.down;
const SILENT = 10, WAIT = 12;                 // s: nothing heard of him for so long, he does not count any more; so long I wait for somebody to come back before I get up by myself
const BESIDE = 3 * TILE;                      // px: whoever helps me is that near, as I see him: both of us are shown a little late
const SLACK = 30;                             // px that he may come away from me while I help him: on a slow line he crawls on for more than a second before he sees that I do
const TWICE = 0.6;                            // s in which pressing again is only the haste of the first press, and does not mean stop
const ENOUGH = D.help - 0.5;                  // s of work on me that I have seen: if he falls right after it he had done it, and only his word for it has come too late
const RAISED = 3;                             // s from the end of my work until he stands: there and back over the line, and his page has to agree
const MERCY = 1.5;                            // s after getting up in which no enemy turns on him (Raid.hostile)

/** Is he up and here? */
const here = (a) => a.remote && counts(a) && !a.silent;
/** Does he lie there, and not only because the word that I have helped him up is still on its way? */
const lying = (a) => a.down && !(a.raised > 0);
/** … where I could help him? */
const lies = (a) => a.remote && lying(a) && !a.dead && !a.left && !a.away && !a.silent;
/** … or may he be up and here again in a moment: his page is in the background, or nothing has been heard of him for a while? */
const back = (a) => a.remote && !a.dead && !a.left && !lying(a);
/** Has the line taken him away, or he himself, but not the raid? */
const gone = (a) => a.remote && !a.dead && (a.left ? a.gone !== 'out' : !lying(a));

/** My own player has no hit points left (Raid.kill asks first). True: he goes down and lives; false: he is dead. */
export function goDown(raid, killer) {
  const p = raid.player;
  if (p.down) { p.down = false; raid.lying = null; return false; }                    // the time was up, or nobody can come any more
  if (!raid.co || raid.state !== 'play' || raid.tide || raid.stats.downs >= D.times || !raid.party.some((a) => back(a) && !a.away && !(a.silent > SILENT))) return false;
  if (p.heal) p.cancelHeal();
  p.reload = p.swap = p.toss = p.throwAt = null; p.burst = 0; p.aiming = p.sprinting = false; p.vx = p.vy = 0;
  stopHelp(raid); stopUnlock(raid); raid.closeLoot();
  p.down = true; p.mercy = 0;
  raid.stats.downs++;
  raid.lying = { left: D.s, lain: 0, by: null, work: 0, seen: 0, none: 0, killer };
  emit('down', { a: p, killer });
  return true;
}

/** I am on my feet again, with this share of head and chest. What is destroyed stays destroyed, what bleeds has been bound. by: who has helped me; null: nobody */
function getUp(raid, share, by) {
  const p = raid.player, b = p.body;
  p.down = false; raid.lying = null;
  for (const k of ['head', 'chest']) b.hp[k] = Math.max(b.hp[k], b.max[k] * share);
  for (const k of PARTS) { delete b.light[k]; delete b.heavy[k]; }
  p.bleed = bleeds(b); p.bledBy = null; p.diedOf = undefined;
  p.fit = condition(b); p.refreshLoad();
  p.mercy = MERCY; p.hurtT = 99;                                                      // whoever finds him now begins a new fight, with a warning
  emit('up', { a: p, by });
}

/** I do not want to wait any longer. */
export function giveUp(raid) {
  if (!raid.player.down || raid.state !== 'play') return false;
  raid.kill(raid.player, raid.lying.killer);
  return true;
}

/** What my own player can do on the ground: crawl, and turn. Not while somebody is at work on him, else a thumb on the stick would take him out of reach. */
export function crawl(raid, dt, { x, y }) {
  const p = raid.player, k = raid.lying?.by ? 0 : 1;
  p.moveInput(raid, x * k, y * k, dt, 'crawl');
  if (p.moving) { p.faceTowards(Math.atan2(y, x), dt, PLAYER.turnRate / 3); p.aim = p.face; }
}

/** Once a step, after the people have moved: the time of whoever lies there, and the work of whoever helps. */
export function updateDown(raid, dt) {
  for (const a of raid.party) {
    if (a.remote && a.down) a.mercy = MERCY;                                          // it begins to run out when he stands: here the enemies may be thought for
    if (!(a.raised > 0)) continue;
    if (!a.down && counts(a)) { a.raised = 0; raid.stats.helps++; emit('help', { phase: 'up', to: a }); } else a.raised -= dt;
  }
  if (raid.helping) help(raid, dt);
  if (raid.lying && raid.state === 'play') lie(raid, dt);
}

function lie(raid, dt) {
  const l = raid.lying, p = raid.player, was = l.by, at = raid.party.filter((a) => busy(a, 'help') && !a.silent && dist2(a.x, a.y, p.x, p.y) < BESIDE * BESIDE);
  l.lain += dt;
  // The line does not say whom he helps: whoever lies nearest to him. If somebody else does, my time stands still all the same, for I may be wrong.
  l.by = at.find((a) => !raid.party.some((o) => lies(o) && dist2(o.x, o.y, a.x, a.y) < dist2(p.x, p.y, a.x, a.y))) || null;
  if (was && !counts(was) && l.work > ENOUGH) { getUp(raid, D.up, was); return; }
  l.work = l.by ? (l.by === was ? l.work + dt : dt) : 0;
  if (at.length) { l.seen += dt; l.none = 0; return; }                                // as long as somebody works on me it does not end
  if (raid.party.some(here)) {
    l.none = 0; l.left -= dt;
    if (l.left <= 0) raid.kill(p, l.killer);
    return;
  }
  // Nobody can come now. Is it the line, or are they all dead, down or out?
  if (!raid.party.some(gone)) { raid.kill(p, l.killer); return; }
  l.none += dt;
  if (l.none > WAIT || !raid.party.some(back)) getUp(raid, D.alone, null);
}

// ------------------------------------------------------------------ helping
const reach = (p, a) => Math.sqrt(dist2(p.x, p.y, a.x, a.y)) - a.r;

/** Whom can I help up from here? As Raid.updateInteract has it: { type: 'help', obj: mate, d, label }, or null. */
export function helpTarget(raid) {
  const p = raid.player; let best = null;
  if (raid.helping) return { type: 'help', obj: raid.helping.to, d: 0, label: '助け起こしている…' };
  for (const a of raid.party) {
    if (!lies(a)) continue;
    const d = reach(p, a);
    if (d < RAID.interactRange && (!best || d < best.d) && raid.los(p.x, p.y, a.x, a.y)) best = { type: 'help', obj: a, d, label: a.name + 'を助け起こす' };
  }
  return best;
}

/** I begin to help him, or stop. */
export function startHelp(raid, mate) {
  const p = raid.player;
  if (raid.helping) { if (raid.helping.t > TWICE) stopHelp(raid); return false; }
  if (!raid.co || !counts(p) || !lies(mate)) return false;
  if (p.heal) p.cancelHeal();
  p.reload = null; p.burst = 0;
  stopUnlock(raid); raid.closeLoot();
  raid.helping = { to: mate, t: 0, total: D.help };
  emit('help', { phase: 'start', to: mate });
  return true;
}

export function stopHelp(raid) {
  const h = raid.helping;
  if (!h) return;
  raid.helping = null;
  emit('help', { phase: 'cancel', to: h.to });
}

function help(raid, dt) {
  const h = raid.helping, p = raid.player;
  if (raid.state !== 'play' || !counts(p) || !lies(h.to) || p.reload || p.heal || p.toss || p.swap || p.sprinting || p.fireCd > 0 || raid.looting || raid.unlocking ||
    reach(p, h.to) > RAID.interactRange + SLACK) { stopHelp(raid); return; }
  h.t += dt;
  if (h.t < h.total) return;
  raid.helping = null;
  h.to.raised = RAISED;
  emit('help', { phase: 'done', to: h.to });                                          // js/net/coraid.js tells him
}

/** One of the others says that he has helped me up (event 'help' of js/net/codec.js). NOTHING that comes in is trusted: is he there, and can he have done it? */
export function helped(raid, by) {
  const l = raid.lying, p = raid.player;
  if (!l || !p.down || raid.state !== 'play' || !raid.party.includes(by) || !by.remote || !counts(by) || dist2(by.x, by.y, p.x, p.y) > BESIDE * BESIDE) return false;
  if (l.seen < D.help / 2 && l.lain < D.help) return false;
  getUp(raid, D.up, by);
  return true;
}

/** s that I can still lie there, 0 if I do not. */
export const downLeft = (raid) => (raid.lying ? Math.max(0, raid.lying.left) : 0);
/** Of the time of one of the others, as it is shown: 0 … 1 */
export const downShare = (a) => (a.down ? Math.min(1, (a.rest || 0) / D.s) : 0);
