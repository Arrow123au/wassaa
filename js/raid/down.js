// Down instead of dead (倒れる・助け起こす), in a real raid of several people (raid.co; docs/SYSTEMS.md §18). Alone nothing of this file ever runs. No DOM access.
//   Whoever has no hit points left lies on the ground as long as one of the others is up, and one of them can help him. What becomes of him is decided on his own
// page, as everything that is done to him; the others know from his state (ME.life 'down', ME.rest) that he lies there and for how long.
//   raid.lying     null, or while I lie there { left: s, lain: s so far, by: who is helping me now, near: who is at work beside me, whomever he helps,
//                  work: [s that the one in this seat has been at it], mine: [is it me whom he helps, as far as can be told: 2 surely, 1 probably, 0 no], seen: s in which my time
//                  has stood still because of that, here: [has the one in this seat been in the raid while I lay there], none: s without anybody who could come, lost: s in which all of them lie there, killer,
//                  over: it is, for good }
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
export const LAST = 10;                       // s: the last ones, red and loud on the screen of everybody
const SILENT = 10, WAIT = 12;                 // s: nothing heard of him for so long, he does not count any more; so long I wait for somebody to come back before I get up by myself
const BESIDE = 3 * TILE;                      // px: whoever helps me is that near, as I see him: both of us are shown a little late
const SLACK = 30;                             // px that he may come away from me while I help him: on a slow line he crawls on for more than a second before he sees that I do
const LATE = 3;                               // s: a third one may have helped one of the others up just now, and the word of it is still on its way
const TWICE = 0.6;                            // s in which pressing again is only the haste of the first press, and does not mean stop
const ENOUGH = D.help - 1;                    // s: whoever falls in the last second of his work has done it, else both would lie there because of a moment; and his word for it may come late
const RAISED = 5, AGAIN = 2;                  // s from the end of my work until I do not expect him to stand up any more: there and back over the line, and his page has to agree; when so much of it is left I may try again
const MERCY = 1.5;                            // s after getting up in which no enemy turns on him (Raid.hostile)

/** Is he up and here? */
export const canCome = (a) => a.remote && counts(a) && !a.silent;
/** Does he lie there, and not only because the word that I have helped him up is still on its way? */
const lying = (a) => a.down && !(a.raised > 0);
/** … where I am helping him? Nothing may be heard of him for a while: he hears of it afterwards. */
const stays = (a) => a.remote && a.down && !(a.raised > AGAIN) && !a.dead && !a.left && !a.away;
/** … where I could begin to? */
const lies = (a) => stays(a) && !a.silent;
/** … or may he be up and here again in a moment: his page is in the background, or nothing has been heard of him for a while? */
const back = (a) => a.remote && !a.dead && !a.left && !lying(a);
/** Has the line taken him away, or he himself, but not the raid? */
const gone = (a) => a.remote && !a.dead && (a.left ? a.gone !== 'out' : !lying(a));
/** Do all of them lie there as I see it, and yet one of them may have been helped up by another one just now? */
const perhaps = (raid) => raid.party.length > 2 && raid.party.some((a) => a.remote && a.down && !a.dead && !a.left);

/** My own player has no hit points left (Raid.kill asks first). True: he goes down and lives; false: he is dead. */
export function goDown(raid, killer) {
  const p = raid.player;
  if (p.down) {
    if (!raid.lying.over) return true;                                                // the next splinter of the burst that has felled him
    p.down = false; raid.lying = null; return false;
  }
  if (raid.helping?.t > ENOUGH) done(raid);
  if (!raid.co || raid.state !== 'play' || raid.tide || raid.stats.downs >= D.times) return false;
  if (!(raid.party.some((a) => back(a) && !a.away && !(a.silent > SILENT)) || perhaps(raid))) { raid.stats.left = raid.party.some((a) => a.remote && !a.dead && !a.left); return false; }
  if (p.heal) p.cancelHeal();
  p.reload = p.swap = p.toss = p.throwAt = null; p.burst = 0; p.aiming = p.sprinting = false; p.vx = p.vy = 0;
  stopHelp(raid); stopUnlock(raid); raid.closeLoot();
  p.down = true; p.mercy = 0;
  raid.stats.downs++;
  raid.lying = { left: D.s, lain: 0, by: null, near: null, work: raid.party.map(() => 0), mine: [], here: raid.party.map((a) => !a.left), seen: 0, none: 0, lost: 0, killer };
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

/** The time is up, or nobody can come any more (left: he had time, and has to be told why it ends all the same). */
function die(raid, left = false) { raid.lying.over = true; raid.stats.left = left; raid.kill(raid.player, raid.lying.killer); }

/** I do not want to wait any longer. */
export function giveUp(raid) {
  if (!raid.player.down || raid.state !== 'play') return false;
  die(raid);
  return true;
}

/** Must he keep still? Somebody is at work beside him, or may be though nothing is heard of him: a thumb on the stick would take him out of reach. */
export const held = (raid) => !!raid.lying?.work.some((t) => t > 0);

/** What my own player can do on the ground: crawl, and turn. */
export function crawl(raid, dt, { x, y }) {
  const p = raid.player, k = held(raid) ? 0 : 1;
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

/** Whom does he help? The line does not say it: whoever lies nearest to him when he begins. 2: it can be nobody but me, 1: I am the nearest, 0: somebody else is */
function whose(raid, a) {
  const me = dist2(a.x, a.y, raid.player.x, raid.player.y), other = Math.min(...raid.party.map((o) => (lies(o) ? dist2(o.x, o.y, a.x, a.y) : Infinity)));
  return other < me ? 0 : other < BESIDE * BESIDE ? 1 : 2;
}

function lie(raid, dt) {
  const l = raid.lying, p = raid.player, { work, mine } = l;
  l.lain += dt; l.by = l.near = null;
  for (const a of raid.party) {
    const n = a.seat;
    if (!a.left) l.here[n] = true;
    if (busy(a, 'help') && !a.silent && dist2(a.x, a.y, p.x, p.y) < BESIDE * BESIDE) {
      l.near ||= a;                                                                   // (whomever he helps: I may be wrong, and it is about seconds)
      if (!work[n]) mine[n] = whose(raid, a);
      else if (!mine[n]) mine[n] = Math.min(1, whose(raid, a));                         // (the one he helps may have got up just now: sure of it I can only be from his first moment on)
      work[n] += dt;
      if (mine[n] && (!l.by || work[n] > work[l.by.seat])) l.by = a;
    } else {
      if (work[n] > ENOUGH && mine[n] === 2 && !counts(a)) { getUp(raid, D.up, a); return; }
      if (!a.silent || a.silent > SILENT) work[n] = 0;                                // (while nothing is heard of him nobody has seen him stop)
    }
  }
  if (l.near) { l.seen += dt; l.none = l.lost = 0; return; }                            // as long as somebody works on me it does not end
  if (!raid.line?.mute && raid.party.some(canCome)) {                                 // (none of my words gets out: they do not know that I lie here)
    l.none = l.lost = 0; l.left -= dt;
    if (l.left <= 0) die(raid);
    return;
  }
  // Nobody can come now. Is it the line, or are they all dead, down or out? (Whoever had left before I fell is out: nothing has taken him away from me while I lay here.)
  if (!raid.party.some((a) => gone(a) && l.here[a.seat])) {
    l.lost += dt;
    if (l.lost > LATE || !perhaps(raid)) die(raid, true);
    return;
  }
  l.none += dt; l.lost = 0;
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

/** … or does somebody lie here whom nobody can help just now, because he has put his page away or nothing is heard of him? The HUD says so where the button would be. */
export function asleepHere(raid) {
  const p = raid.player;
  if (!raid.helping) for (const a of raid.party) if (a.remote && lying(a) && !a.dead && !a.left && !lies(a) && reach(p, a) < RAID.interactRange && raid.los(p.x, p.y, a.x, a.y)) return a;
  return null;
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
  p.doing = 'help';                                                                   // (for the figure: js/render/folk.js)
  emit('help', { phase: 'start', to: mate });
  return true;
}

export function stopHelp(raid) {
  const h = raid.helping;
  if (!h) return;
  raid.helping = null; raid.player.doing = '';
  emit('help', { phase: 'cancel', to: h.to });
}

function help(raid, dt) {
  const h = raid.helping, p = raid.player;
  if (raid.state !== 'play' || !counts(p) || !stays(h.to) || p.reload || p.heal || p.toss || p.swap || p.sprinting || p.fireCd > 0 || raid.looting || raid.unlocking ||
    reach(p, h.to) > RAID.interactRange + SLACK) { stopHelp(raid); return; }
  h.t += dt;
  if (h.t >= h.total) done(raid);
}

/** My part of it is done: js/net/coraid.js tells him. */
function done(raid) {
  const { to } = raid.helping;
  raid.helping = null; raid.player.doing = '';
  to.raised = RAISED;
  emit('help', { phase: 'done', to });
}

/** One of the others says that he has helped me up (event 'help' of js/net/codec.js). NOTHING that comes in is trusted: is he there, and can he have done it?
 *  Whoever has fallen right after it may say so in one breath with that: then I must have seen him at work until now. */
export function helped(raid, by) {
  const l = raid.lying, p = raid.player;
  if (!l || !p.down || raid.state !== 'play' || !raid.party.includes(by) || !by.remote || dist2(by.x, by.y, p.x, p.y) > BESIDE * BESIDE) return false;
  if (!counts(by) && !(l.work[by.seat] > D.help * 0.6)) return false;
  if (l.seen < D.help / 2 && l.lain < D.help) return false;
  getUp(raid, D.up, by);
  return true;
}

/** s that I can still lie there, 0 if I do not. */
export const downLeft = (raid) => (raid.lying ? Math.max(0, raid.lying.left) : 0);
/** Of the time of one of the others, as it is shown: 0 … 1 */
export const downShare = (a) => (a.down ? Math.min(1, (a.rest || 0) / D.s) : 0);
