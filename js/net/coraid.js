// The people of a raid that is played on several pages (docs/SYSTEMS.md §18): the glue between a Raid and its line (link.js). What I do goes out
// from here, and what the others say is shown on their figures, which the raid knows as `remote`: where they go, what they wear and do, their shots,
// throws and noises, who is out, away or has not been heard for long. The clock of a guest follows the host's. What belongs to the world (enemies,
// doors, exits, crate …) is coworld.js. No DOM and no timers: tests/coraid.test.mjs plays whole raids of up to four people in node with it.
//   NOTHING that comes in is trusted. link.js has looked at form, range and speed; what it leaves to the game (its accept()) is checked here: an item
// exists and is of the right sort, a throw begins at the one who throws and goes no farther than an arm can, a noise is no louder than its kind, and
// whoever is dead or out stays so. Nothing here gives anybody an item, and the player's save is never touched. What the words of others add to is named in docs/SYSTEMS.md §18:
// kills, help and its experience, and only where this page knows of its own part in them.
import { NOISE, TILE } from '../config.js';
import { emit, on } from '../core/events.js';
import { clamp } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { DESTINATIONS } from '../data/maps.js';
import { settleBody } from '../game/care.js';
import { gunDef, partFits, shotReach } from '../game/gun.js';
import { def, newItem } from '../game/itemutil.js';
import { slotAccepts } from '../game/profile.js';
import { FX_CAP } from '../raid/body.js';
import { RISE, dazzle } from '../raid/charm.js';
import { downLeft, helped } from '../raid/down.js';
import { Raid } from '../raid/raid.js';
import { inSignalRange } from '../raid/signal.js';
import { landing, showThrow } from '../raid/throw.js';
import { handTrait } from '../raid/traits.js';
import { idOf, numberOf, throwNumber, throwOf } from './catalog.js';
import { SEATS, cleanName, decode } from './codec.js';
import { World, packWorld } from './coworld.js';
import { Link, TOP } from './link.js';

/** px that a figure may be moved in a frame of dt s to where it should be: more than anybody can run, but not so many at once that it looks like a jump. */
const stride = (dt) => Math.max(TOP * 1.3 * dt, Math.min(600 * dt, 11));
const FAR = 96, STUCK = 0.2;                                     // px from which on it is set there at once (as in link.js); s without getting nearer: something is in the way that was not there for him
const SILENT = 2.5, LOST = 6;                                    // s without a word from somebody until it shows, and until it is worth a line
const CLOSED = 10, GONE = 45, ASLEEP = 120;                      // … and until his figure goes: where the room does not know his page any more (then he goes on alone by now: seat.js), where it
                                                                 // does, and where he had put it away: a phone lets go of the line within seconds, and yet he may be back in a minute
const GRACE = 10;                                                // s that somebody waits longer than GONE for him who pays, once that one is there (crossing)
const DRIFT = 0.1, APART = 2, BEHIND = 0.5;                      // a clock runs so much faster or slower at most; s off from which on that of a guest is set, and that of the host, which is only ever late
const STALE = 0.6;                                               // s without news of the host: where his clock stands nobody knows
const VOLLEY = 0.5, BYGONE = 2;                                  // s: so long ago, a shot is not played any more; a throw or a noise neither
const REACH = 64;                                                // px: a throw begins at most 2 m from the one who throws
const HASTE = 0.8, HOLD = 0.1;                                   // s that a throw of his goes off sooner at most, where the enemies are thought for. And s that it is held back there: that it has
                                                                 // killed somebody he shall not hear before it goes off where he is, or that kill has no mark (raid/throw.js blast)
const AHEAD = 20, BACK = 60;                                     // s that a host's clock may be ahead of what the watch says, for his page may have begun before mine; and by which it may set mine back, all in all
const STAYS = 2;                                                  // s for which a host has to stay with a time that is earlier than I have counted: until then it may be an old word of his, which comes when the line is back
const NAP = 2000;                                                // ms of the day between two frames: the page has slept, even if nobody has said so
const WARM = 24;                                                 // messages, two seconds: the first pictures of a raid take long to draw, on his page and on mine, and what he says meanwhile comes late
const SKILL = [1, 0.95, 0.8];                                    // Actor.aiSkill, as it travels (main.js gentle())
/** My noises that nobody else can know of, and how far each can reach. Steps, shots, throws and what they hit are made anew on the other pages. */
const NOISES = [['loot', NOISE.search], ['force', NOISE.force], ['reload', NOISE.reload], ['heal', NOISE.heal]];
const CALLS = 8, EVERY = 1, WAITING = 3, OVER = 8;               // so many words there are (js/ui/callui.js); s between two calls of the same person, by my clock, whatever he says of his; so
                                                                 // many of his may wait for that; and s after which one says nothing any more: its mark would be gone by now
/** Whose calls I do not want to hear any more, by their pages: as long as mine is open, so for the whole evening. It is not in the save. */
const HUSHED = new Set();
const ARM = { arms: 0, toss: FX_CAP.toss[1] };                   // nobody throws farther than with this one

// ------------------------------------------------------------------ the raid that a room has agreed on
const realPlace = (map, seed) => typeof map === 'string' && Object.hasOwn(DESTINATIONS, map) && Number.isInteger(seed) && seed > 0 && seed < 2 ** 32;      // (nextRaidSeed in js/game/intel.js)
/** Can this be begun? Map, seed and seats have come over the line. */
export const canBegin = ({ room, seats, me, raid, map, seed } = {}) => !!room && Array.isArray(seats) && seats.length > 1 && seats.length <= SEATS && new Set(seats).size === seats.length
  && seats.every((s) => !!s && typeof s === 'string') && Number.isInteger(me) && !!seats[me] && Number.isInteger(raid) && raid >= 0 && raid < 64 && realPlace(map, seed);

/**
 * The raid of { map, seed, near, party: how many, seat, trial }, or null: the same world on every page, whoever plays there (worldHash). To compare that,
 * and for a trial, it works on a copy of the profile and of the kit, and what belongs to the next real raid (a rumour, a dive) stays out of it. Only the
 * settings are the live ones, for the raid asks them how to aim. Nobody has to limp through a trial, and no job counts there. more: what else Raid takes.
 * live: he has set out for it (beginRaid). Then it plays on the save itself, as alone; a rumour and a dive change only the boxes of his own page.
 */
export function partyRaid(profile, { map, seed, near = false, party, seat = 0, payer = 0, trial = false }, more = {}, live = false) {
  if (!realPlace(map, seed) || !(party > 1 && party <= SEATS) || (trial && DESTINATIONS[map].sectors)) return null;
  let p = profile;
  if (trial || !live) {
    p = structuredClone(profile);
    p.inRaid = p.rumor = null; delete p.flags.dive; p.settings = profile.settings;
    if (trial) { p.body = null; p.tasks = {}; } else settleBody(p);
  }
  // Everybody has a draw of his own for a card, as with the pieces of the chiefs; whose raid it is (he who pays, whatever his seat) has the one that he would have had alone
  return new Raid({ ...more, mapDef: DESTINATIONS[map], seed, cardSeed: seat === payer ? seed : seed + (seat + 1) * 7919, near: !!near, inv: p.loadout, profile: p, party, seat, trial: !!trial });
}

// ------------------------------------------------------------------ what goes out
/** What I am busy with, as a word of ME.act. The receiver last: one can do anything beside it, but who only stays there has his reason. */
function actOf(raid) {
  const p = raid.player;
  return raid.helping ? 'help' : p.swing > 0 ? 'strike' : p.toss ? 'throw' : p.heal ? 'heal' : p.reload ? 'reload' : raid.unlocking ? 'unlock' : raid.looting ? 'search' : raid.extracting ? 'exit' : raid.signal?.phase === 'receiving' && inSignalRange(raid) ? 'radio' : '';
}
const lifeOf = (raid) => (raid.player.dead ? 'dead' : raid.result ? 'out' : raid.player.down ? 'down' : 'up');
const silenced = (w) => !!w && !!gunDef(w).sup;
const reachOf = (w) => (w ? shotReach(gunDef(w), w.ld?.a ? def(w.ld.a) : null) : 0);

// ------------------------------------------------------------------ what comes in
const SILENCERS = Object.values(ITEMS).filter((d) => d.type === 'part' && d.sup);
/** A gun from its number, with some silencer if he says so; null for anything that is no gun for this slot. */
function gunFrom(slot, n, sup) {
  const id = idOf(n), it = id && def(id).type === 'weapon' ? newItem(id) : null;
  if (!it || !slotAccepts(slot, it)) return null;
  const part = sup && !def(id).sup && SILENCERS.find((d) => partFits(it, d));
  if (part) it.p = { [part.slot]: part.id };
  return it;
}
const median = (l) => (l.length ? Float64Array.from(l).sort()[l.length >> 1] : 0);

/** One of the others: a, his figure, and m, what the line knows of him. */
const other = (a, m, now) => ({
  a, m, look: null, guns: '', spent: null, stuck: 0,             // what he wears; the state in which he has just shot or thrown; s for which something has been in his way
  glared: false,                                                 // has his 暁の羅針 shone: once in a raid
  lost: false, broke: false, out: false,                         // has it been said that nothing is heard of him; was I listening when he fell silent; has he said himself that he is out
  last: now, n: 0, secs: 0, gaps: 0, aside: false,               // his newest message, how many there were, in how many seconds, and silences of more than 1 s; was he away before it, or I
  calls: [], called: -Infinity,                                  // what he has called and nobody has been told yet, and when I was told the last one
});
const inRaid = (o) => !o.a.dead && !o.a.left;

export class CoRaid {
  /**
   * raid   just built (partyRaid), before its first step
   * go     what the room has agreed on: { room, seats, me, names, raid } (App.startParty)
   * clock  () => s that runs on evenly; date: () => ms of the day, which runs on where the device sleeps and the clock stands still
   */
  constructor({ raid, go, clock = () => performance.now() / 1000, date = Date.now }) {
    const { room, seats, me, names = [] } = go, now = clock();
    Object.assign(this, { raid, room, clock, date, name: cleanName(names[me]) });
    this.away = this.alone = this.empty = false;                 // my page is in the background; I go on without the others, for good; it has been said that nobody else is left
    this.awake = this.before = now; this.day = this.began = date(); this.listened = 0;      // since when I listen; the frame before this one, by both clocks; for how many s I have listened in all
    this.due = 0; this.was = { now, day: this.day };             // how late it is in the raid if nobody sleeps (time), and when that was
    this.agreed = now;                                           // when by the word of the host it was last not earlier than that
    this.back = 0; this.fired = false;                           // s by which my clock has been set back; have I shot yet
    this.me = me; this.payer = go.payer ?? null; this.paid = false;      // whose card it is that everybody crosses with (遠凪環礁); is it spent
    this.cuts = 0; this.torn = false; this.rtts = []; this.timed = -Infinity;                 // how often my own line was gone, and has it cost me the others; ms there and back, once a second
    raid.world = me === 0 ? 'own' : 'shown';
    raid.line = { state: 'ok', mute: false, rtt: 0, trial: raid.trial, hears: (a, on) => this.hears(a, on) };
    this.link = new Link({ room, clock, seats, me, raid: go.raid, size: [raid.map.pxW, raid.map.pxH], say: (lead) => this.say(lead), missed: (t) => this.world.missed(t) });
    try { this.begin({ seats, me, names, now }); } catch (e) { this.stop(); throw e; }       // else what listens would go on for ever
  }
  begin({ seats, me, names, now }) {
    const { raid } = this;
    if (raid.trial) this.link.busy = () => true;                 // as often as beside each other, always: a walk is there to show how good the line is
    this.others = raid.party.filter((a) => a.remote).map((a) => other(a, this.link.mates[a.seat], now));
    for (const { a } of this.others) a.name = cleanName(names[a.seat]) || '同業者' + (a.seat + 1);
    raid.overheard = (kind, r) => { const k = NOISES.findIndex((x) => x[0] === kind); if (k >= 0) this.link.tell('noise', { kind: k, r }); };
    this.offs = [on('shot', (e) => { if (e.a === raid.player) this.shot(e.ang); }), on('toss', (e) => { if (e.a === raid.player && e.phase === 'out') this.threw(raid.thrown.at(-1)); }),
      on('help', (e) => { if (e.phase === 'done' && raid.party[e.to?.seat] === e.to) this.link.tell('help', { who: e.to.seat }); }),
      on('call', (e) => { if (e.a === raid.player) this.link.tell('call', { kind: e.kind, x: e.x, y: e.y }); }),
      on('charm', (e) => { if (e.phase === 'rise' && e.a === raid.player) this.link.tell('glare', { x: e.x, y: e.y }); })];
    const { link } = this;
    this.world = new World(raid, { tell: (type, o) => link.tell(type, o), foeShoot: (o) => link.foeShoot(o), leads: () => link.seat.leads, late: () => this.late(), me });
    if (raid.world === 'shown') this.world.follow();
  }

  // ---------------------------------------------------------------- speaking
  shot(ang) {
    this.link.shoot(ang);
    if (this.fired) return;
    this.fired = true;
    if (this.raid.trial) emit('toast', { msg: '試し歩きでは、撃っても効かない', kind: 'tip' });
  }
  /** Everything I say of myself, as codec.js has it; and of the world, if I move it. */
  say(lead) {
    const { raid } = this, p = raid.player, [one, two] = p.weapons, ex = raid.result ? raid.extracts.find((e) => e.id === raid.result.exId) : raid.extracting?.ex;
    return {
      me: {
        x: p.x, y: p.y, face: p.face, aim: p.aim, gait: p.sneaking ? 'sneak' : !p.moving ? 'stand' : p.sprinting ? 'sprint' : 'walk', hp: p.hp / p.maxHp, life: lifeOf(raid), act: actOf(raid),
        gun: p.wi, lamp: p.lamp, laser: p.laser, bleed: p.bleed > 0, exit: ex ? raid.extracts.indexOf(ex) : null, rest: Math.ceil(downLeft(raid)), paid: this.paid,
      },
      look: {
        gun0: numberOf(one), gun1: numberOf(two), quiet0: silenced(one), quiet1: silenced(two), reach0: reachOf(one), reach1: reachOf(two), armor: p.armorTier, helmet: p.helmetTier, pack: p.packSize,
        skill: Math.max(0, SKILL.indexOf(p.aiSkill)), loud: p.footfall(handTrait(p, p.weaponDef()), raid.cond), mist: p.mist, metal: p.clank,
      },
      name: this.name, world: lead ? packWorld(raid) : null,
    };
  }
  /** g: what has just left my hand (raid.thrown). */
  threw(g) { this.link.tell('toss', { kind: throwNumber(g.d), foe: null, x: g.sx, y: g.sy, tx: g.tx, ty: g.ty, fuse: g.fuse }); }

  /** The page goes to the background or is being closed: my last words. Or it is back, or has slept. */
  hide(away) { for (const s of (!away && this.raid.stations) || []) s.pulse = null; this.time(this.away); this.away = away; this.world.tellHits(); this.listen(this.clock()); this.link.hide(away); }
  /** I have not listened until now: that nothing came says nothing about the others, nor about the line. */
  listen(now) { this.awake = this.before = now; this.day = this.date(); for (const o of this.others) { o.last = now; o.aside = true; } }
  /** How late it is in the raid by now: a page that has slept has stood still, and time has not. Only where it has said that it sleeps does the
   *  clock of the day count, for that one may also be set. */
  time(slept) {
    const now = this.clock(), day = this.date(), { was } = this;
    this.was = { now, day };
    return this.due += Math.max(0, now - was.now, slept ? (day - was.day) / 1000 : 0);
  }

  /** How late it is for him who leads: as he says, if I hear him. Is he silent, or is what I hear of him old because my page has slept, then as I have counted it myself since;
   *  and that is what counts while I lead. The clock of my own raid is set only after this (follow), so it may still be wrong. */
  late() {
    const { raid, link } = this, { seat, raidTime: t } = link, due = this.time();
    if (seat.leads || t === null) return due - raid.t > BEHIND ? due : raid.t;
    return t > due || (seat.state === 'follow' && due - t < APART && link.now - link.mates[seat.host].heard < STALE) ? t : due;
  }

  /** One card for all. It is spent as soon as he who pays has heard from anybody who is there (js/main.js): not only once, for the room keeps the last words of a page that has died, nor from somebody
   *  who has gone home meanwhile, for a page that has slept hears all at once what was said to it. Then he says so (paid); whoever hears that says it on. true: that is so, the crossing stands. null: not yet.
   *  false: it is not going to happen any more. Then the crossing has never begun, and has cost nothing. It is all the time of listening that counts: nobody gets longer to look about there for nothing
   *  by putting his page away now and then. But when he who pays has come at last nobody turns back at that very moment: he is about to pay. */
  crossing() {
    const { others, payer } = this, there = (o) => inRaid(o) && o.n > 1 && ['up', 'down'].includes(o.m.last?.life) && this.known(o.a) && !this.elsewhere(o);
    if (this.paid || others.some((o) => (payer === this.me ? there(o) : o.m.last?.paid))) return true;
    const lead = others.find((o) => o.a.seat === payer);
    return this.alone || !others.some(inRaid) || (lead && !inRaid(lead)) || this.listened > GONE + (lead && there(lead) ? GRACE : 0) ? false : null;
  }
  /** Am I the only one left, whether the others are gone or my line is? */
  get solitary() { return this.alone || this.empty; }
  /** My raid is over. Has somebody else got the world by now, or is nobody left to get it, so that my page can fall silent? */
  get settled() {
    const { seat, others, now } = this.link, plays = ({ last: s, heard }) => !!s && (s.life === 'up' || s.life === 'down') && s.act !== 'away' && now - heard < SILENT;
    return !seat.leads || this.alone || !others.some(plays);
  }
  stop() { this.link.stop(); this.world?.end(); for (const off of this.offs ?? []) off(); this.raid.overheard = null; }

  // ---------------------------------------------------------------- once a frame, before the raid is updated
  frame(dt) {
    const { raid, link } = this;
    if (this.date() - this.day > NAP && !this.away) this.hide(false);
    for (const o of this.others) if (o.n < WARM) this.warm(o);
    this.world.tellHits();
    const news = link.frame(), now = link.now;
    if (now - this.before > 1) this.listen(now); else this.listened += now - this.before;
    const turn = news.findIndex((e) => e.type === 'role'), last = news.splice(0, Math.max(0, turn));
    if (!raid.result) for (const e of last) this.happened(e);    // whose work the last dead of the last host were
    if (turn >= 0) this.role(news.shift().state);
    if (!raid.result && !this.alone) {                           // (after my own end only the line goes on, until everybody has heard of it)
      for (const o of this.others) { this.fate(o, now); if (o.m.state && inRaid(o)) this.show(o, dt); }
      for (const e of news) this.happened(e);
      for (const o of this.others) this.calling(o, now);
      this.world.show(link, dt);
    }
    this.follow(now);
    raid.line.mute = link.mute !== null && now - link.mute > SILENT;
    this.measure(now);
    this.before = now; this.day = this.date();
  }

  /** Who moves the enemies has changed. Without a line they stand still, and after a while everybody goes on alone (seat.js). */
  role(state) {
    const { raid, link } = this, { line } = raid, was = line.state;
    this.alone = state === 'alone';
    if (state === 'lead' || this.alone) { if (raid.world !== 'own') this.world.lead(link); } else this.world.follow();
    line.state = state === 'cut' || this.alone ? state : 'ok';
    if (line.state === was) return;
    if (state !== 'cut') this.awake = link.now; else if (this.others.some((o) => o.m.heard > this.awake)) this.cuts++;      // (a page that has just woken up has no line yet: it has not been cut off)
    if (this.alone) for (const o of this.others) if (inRaid(o)) { this.torn = true; this.leave(o, 'lost'); }     // nobody comes back from now on, so nobody stands about
    emit('mate', { phase: state === 'cut' ? 'cut' : this.alone ? 'solo' : 'joined' });
  }

  /** The clock of a guest goes with the host's as it is shown here, a little faster or slower. Only a wholly wrong one is set, or one that has stood while the raid was still loading;
   *  and not to a time that cannot be: nobody ends the raid of the others, or keeps them in it, by saying that it is late or early. The host's own goes with the time that has
   *  passed, and never back: his page may have slept while another one led, or be too slow for the raid, and all the others would have to go by that. */
  follow(now) {
    const { raid, link } = this, { seat } = link, due = this.time(), host = seat.state === 'follow' && link.raidTime !== null && now - link.mates[seat.host].heard < STALE;
    const off = host ? link.raidTime - raid.t : seat.state === 'lead' ? Math.max(0, due - raid.t) : 0;
    const set = host ? Math.abs(off) > APART || (off > DRIFT && this.others.find((o) => o.a.seat === seat.host).n < WARM) : off > BEHIND, can = off > 0 ? raid.t + off < (this.date() - this.began) / 1000 + AHEAD : raid.t + off > 0 && this.back - off < BACK;
    raid.pace = set ? 1 : 1 + clamp(off * 0.5, -DRIFT, DRIFT);
    if (set && can) { raid.t += off; if (off < 0) this.back -= off; }
    if (!host || link.raidTime > due - BEHIND) this.agreed = now;
    if (host && Math.abs(link.raidTime - raid.t) <= APART && (this.agreed === now || now - this.agreed > STAYS)) this.due = link.raidTime;
  }

  // ---------------------------------------------------------------- the others
  /** Is he on his feet, down, dead, out, away, or somebody of whom nothing is heard any more? */
  fate(o, now) {
    const { a, m } = o, { raid } = this, s = m.state, mute = now - Math.max(m.heard, this.awake), tell = (phase, more) => emit('mate', { phase, a, ...more });
    if (a.dead || o.out) return;
    if (mute < SILENT && m.heard > this.awake) {
      if (a.left) { a.left = this.empty = false; a.gone = ''; if (!raid.actors.includes(a)) raid.actors.unshift(a); }
      if (o.lost) { o.lost = o.broke = false; tell('found'); }
    }
    const late = raid.trial && raid.timeLeft < 3;                // (then the time is up for all of them, and nobody has left the others)
    if (s?.life === 'dead') { raid.kill(a, null); a.doing = ''; a.silent = 0; tell('dead'); this.anybody(); return; }
    if (mute > 1 && this.elsewhere(o)) { if (a.left) return; o.lost = o.broke = false; this.leave(o, 'quit'); if (!late) { tell('quit'); this.anybody(); } return; }
    if (s?.life === 'out') {
      const ex = raid.extracts[s.exit];
      o.out = true; this.leave(o, ex ? 'out' : 'quit');
      if (ex) tell('out', { exit: ex.name || '' }); else if (!late) tell('quit');
      if (!late) this.anybody();
      return;
    }
    const down = s?.life === 'down', away = s?.act === 'away';
    a.rest = down ? s.rest : 0;
    if (down !== a.down) { a.down = down; tell(down ? 'down' : 'up'); }
    if (away !== a.away) { a.away = away; tell(away ? 'away' : 'back'); }
    a.silent = mute > SILENT && !away ? mute : 0;
    if (a.left || raid.line.state !== 'ok' || !this.link.up) return;                             // (without a line it is me of whom nobody hears)
    if (this.missed(o, mute)) { this.leave(o, away ? 'quit' : 'lost'); if (away) tell('quit'); this.anybody(); }      // (whoever comes back after all is there again: above)
    else if (mute > LOST && !away && !o.lost) { o.lost = true; o.broke = m.heard > this.awake; tell('lost'); }     // (if I was away myself, he may just as well have gone home meanwhile)
  }
  /** Has he been silent for so long that nobody waits for him? Whoever has put his page away says nothing, and stands there as long as the room knows it. */
  missed({ a, m }, mute) { const away = m.state?.act === 'away'; return mute > CLOSED && mute > (this.known(a) ? (away ? Infinity : GONE) : away ? ASLEEP : CLOSED); }
  /**
   * How the others have fared, for the page of my result: [{ seat, name, how, exit }] by seat. how: 'in' the raid still, 'down', 'out' (exit: the id of the one he took), 'dead',
   * 'quit', 'lost'. After my own end their figures stand still, so this goes by what they say themselves. How it has ended for somebody stays so; only who is lost may be heard again.
   */
  fates() {
    const { raid, link: { now } } = this;
    return this.others.map((o) => {
      if (o.fate) return o.fate;
      const { a, m } = o, s = m.state, mute = now - Math.max(m.heard, this.awake), here = mute < SILENT && m.heard > this.awake && !this.alone;
      const out = s?.life === 'out', exit = (out && raid.extracts[s.exit]?.id) || null, left = here && a.gone === 'lost' ? '' : a.gone;
      const how = a.dead || s?.life === 'dead' ? 'dead' : exit ? 'out' : left || (out || (mute > 1 && this.elsewhere(o)) ? 'quit' : this.missed(o, mute) ? (s?.act === 'away' ? 'quit' : 'lost') : s?.life === 'down' ? 'down' : 'in');
      const fate = { seat: a.seat, name: a.name, how, exit };
      if (['out', 'dead', 'quit'].includes(how)) o.fate = fate;
      return fate;
    });
  }
  /** Whom the room has there now, with what he says. */
  peer(a) { const label = this.link.seats[a.seat]; return this.room.peers().find((p) => p.peer === label); }
  known(a) { return !!this.peer(a); }
  /** Is he back in the room, or out on another raid? He has said so at the end, but my page slept: then nothing more would come, and he would stand there for ever.
   *  Only his own word counts (`v`: lobby.js says it in everything, and link.js takes it away): whoever has just come back on the line may have none yet. */
  elsewhere({ a, m }) {
    const d = m.at !== null && this.link.up && this.peer(a)?.presence;
    if (!d) return false;
    if (typeof d.p !== 'string') return typeof d.v === 'string';
    const { follow } = decode(d);
    return !!follow && follow.raid !== this.link.raid;
  }
  /** His figure goes (Raid.update takes it out). how: 'out' through an exit, 'quit' through the menu or by closing the page, 'lost' */
  leave({ a }, how) { a.left = true; a.gone = how; a.doing = ''; a.down = false; a.silent = 0; }
  /** Is anybody else left in the raid? That nobody is, is said once. */
  anybody() { if (!this.empty && !this.others.some(inRaid)) { this.empty = true; emit('mate', { phase: 'alone' }); } }

  /** What comes late in the first moments says nothing about the line, but link.js would remember it for eight seconds and show him half a second late for
   *  as long. So it is forgotten, and as long as he has not gone anywhere his clock is set to what it should be: nobody can see that. */
  warm({ a, m: { last, play } }) {
    play.heard.splice(0, play.heard.length - 5);
    if (last && play.lag > play.want && Math.hypot(last.x - a.x, last.y - a.y) < 1) play.lag = play.want;
  }

  /** Brings his figure to where the line shows him, on a way that he can have gone, and gives it what he wears and does. */
  show(o, dt) {
    const { a, m } = o, { raid } = this, { map } = raid, s = m.state, dx = m.x - a.x, dy = m.y - a.y, way = Math.hypot(dx, dy), step = Math.min(way, stride(dt));
    let { x, y } = a;
    if (way > 1 && way < FAR && o.stuck < STUCK) {
      ({ x, y } = map.moveCircle(x, y, a.r, dx / way * step, dy / way * step));
      const sure = m.play.t <= m.list[m.list.length - 1].t;      // else the line has only drawn him on from his last places, and that may lead into a wall
      o.stuck = sure && way - Math.hypot(m.x - x, m.y - y) < step / 3 ? o.stuck + dt : 0;
    } else if (!map.blocksMove(Math.floor(m.x / TILE), Math.floor(m.y / TILE))) { ({ x, y } = map.moveCircle(m.x, m.y, a.r, 0, 0)); o.stuck = 0; }
    const act = s === o.spent ? '' : s.act;                      // whoever has just shot does not go on loading, though the message before that says so
    if (m.look !== o.look) this.dress(o);
    if (a.wi !== s.gun && a.weapons[s.gun]) { a.wi = s.gun; a.refreshLook(); }
    a.lamp = s.lamp; a.laser = s.laser; a.bleed = s.bleed ? 1 : 0; a.hp = Math.max(1, s.hp * a.maxHp); a.doing = act;
    if (o.look) { a.armorTier = o.look.armor; a.helmetTier = o.look.helmet; a.packSize = o.look.pack; }       // (what refreshLook() has found on him is nothing)
    a.showAt(raid, { x, y, aim: m.aim, face: m.face, gait: s.gait }, dt);
    a.showHands(act, dt);
  }

  /** What he wears: guns are real ones, of the rest only what can be seen of it is known. */
  dress(o) {
    const { a } = o, l = o.look = o.m.look, guns = [l.gun0, l.gun1, l.quiet0, l.quiet1].join();
    a.loud = l.loud; a.mist = l.mist; a.clank = l.metal; a.reach = [l.reach0, l.reach1]; a.aiSkill = SKILL[l.skill] || 1;
    if (guns === o.guns) return;
    o.guns = guns;
    a.inv.primary = gunFrom('primary', l.gun0, l.quiet0); a.inv.secondary = gunFrom('secondary', l.gun1, l.quiet1);
    a.syncFromInv();
  }

  /** Something that one of them has done. Each thing comes once, in the moment in which he is shown doing it; ago: s that it is late. */
  happened(e) {
    const { raid } = this, o = this.others.find((x) => x.a.seat === e.seat), can = !!o && inRaid(o) && !o.a.down && !o.a.away;
    if (e.type === 'shot') { if (can && e.ago < VOLLEY && o.a.showShot(raid, e.aim, o.a.weapons[e.gun] ? e.gun : undefined)) o.spent = o.m.state; }
    else if (e.type === 'noise') { const k = NOISES[e.kind]; if (can && k && e.ago < BYGONE) raid.emitNoise(o.a.x, o.a.y, Math.min(e.r, k[1]), k[0], o.a); }
    else if (e.type === 'toss' && e.foe === null) { if (o && e.ago < BYGONE && this.world.wasUp(e.seat, e.ago)) this.thrown(o, e); }      // (it flies on, whatever has become of him)
    else if (e.type === 'glare') { if (o && !o.glared && e.ago < BYGONE && Math.hypot(e.x - o.a.x, e.y - o.a.y) < REACH + TOP * (1 + e.ago)) { o.glared = true; this.glare(o.a, e); } }
    else if (e.type === 'help') { if (o && e.who === raid.seat) helped(raid, o.a); }          // (whoever has fallen or gone since then has done it all the same: raid/down.js)
    else if (e.type === 'call') { if (o && e.kind < CALLS && e.ago < OVER) { o.calls.push(e); if (o.calls.length > WAITING) o.calls.shift(); } }
    else this.world.hear(e);
  }
  /** His 暁の羅針 has held him up: the light is seen on every page, and blinds the enemies on the one that thinks for them (raid/charm.js). */
  glare(a, { x, y }) {
    if (this.raid.world === 'own') dazzle(this.raid, x, y);
    emit('charm', { phase: 'rise', a, x, y, r: RISE.far });
  }
  thrown(o, { kind, x, y, tx, ty, fuse, ago }) {
    const { a } = o, id = throwOf(kind), d = id && def(id);
    if (!d || Math.hypot(x - a.x, y - a.y) > REACH + TOP * ago) return;
    // Places cross the line in whole px, so what just passes a corner on his page may meet it on mine: a way one px beside it will do as well.
    const l = Math.hypot(tx - x, ty - y) || 1, u = (y - ty) / l, v = (tx - x) / l, [to, ...beside] = [0, 1, -1].map((k) => landing(this.raid, { x: x + u * k, y: y + v * k, fit: ARM }, d, tx + u * k, ty + v * k)), far = (p) => Math.hypot(p.x - x, p.y - y);
    for (const p of beside) if (far(p) > far(to) + 2) Object.assign(to, p);
    // He has aimed at what he saw, and that was late already; and I see him throw later still. Where the enemies are thought for it makes up for both, or it would come down
    // behind whoever walks. So it goes off in the moment that he has seen, and among those whom he has seen there: as with his shots, which only his own page decides.
    const ahead = this.raid.world === 'own' ? Math.max(0, Math.min(HASTE, 2 * (o.m.delay || 0) - HOLD)) : 0;
    if (showThrow(this.raid, a, { id, x, y, tx: to.x, ty: to.y, fuse: Math.min(fuse, d.fuse || 0.1) }, ago, ahead)) o.spent = o.m.state;
  }

  /** What he calls out, also from the ground. link.js counts by the times he gives himself; here one a second is all that anybody gets to hear of him, and what the line had held up follows in turn. */
  calling(o, now) {
    if (now - o.called < EVERY || !o.calls.length) return;
    const { map } = this.raid, { kind, x, y } = o.calls.shift();
    if (!inRaid(o) || !this.hears(o.a)) return;
    o.called = now;
    emit('call', { a: o.a, kind, x: Math.min(x, map.pxW - 1), y: Math.min(y, map.pxH - 1) });
  }
  /** Do I hear the calls of a? on: from now on I do, or do not (メニュー). */
  hears(a, on) {
    const page = this.link.seats[a.seat];
    if (on !== undefined) HUSHED[on ? 'delete' : 'add'](page);
    return !HUSHED.has(page);
  }

  // ---------------------------------------------------------------- how good the line is
  measure(now) {
    const { line } = this.raid, span = Math.min(0.25, now - this.before);
    for (const o of this.others) {
      const l = o.m.play.heard; let k = l.length;
      o.a.lag += ((o.m.delay ?? 0) - o.a.lag) * Math.min(1, span * 2);                          // (the enemies ask it: raid/ai.js sooner)
      if (o.m.at !== null && now - o.m.heard < SILENT && inRaid(o) && !o.a.away) o.secs += span;
      while (k > 0 && l[k - 1].now > o.last) k--;
      if (k === l.length) continue;
      if (o.n >= WARM && l[k].now - o.last > 1 && !o.a.away && !o.aside) o.gaps++;            // (whoever puts his page away, or has not drawn his first picture yet, has not been cut off)
      o.n += l.length - k; o.last = l[l.length - 1].now; o.aside = o.m.last?.act === 'away';
    }
    if (now - this.timed < 1) return;
    this.timed = now;
    line.rtt = Math.round(1000 * Math.max(0, ...this.others.map((o) => (inRaid(o) && !o.a.away && !this.alone ? median(o.m.echo) : 0))));
    if (line.rtt) this.rtts.push(line.rtt);
  }
  /** For the summary after a walk: ms there and back (the slowest of them, as it was most of the time), messages a second from each, how often somebody was silent for more
   *  than 1 s, and that a minute; for how many s somebody else was there; and who has gone without a word and not come back: 'mine' my own line, 'his' somebody else, whose
   *  line may have broken, or who may have closed his page: that cannot be told apart, and so it is not counted. */
  report() {
    const { others, cuts } = this, sum = (k) => others.reduce((n, o) => n + o[k], 0), all = sum('secs'), secs = Math.max(0, ...others.map((o) => o.secs)), often = (n, s) => n / Math.max(1, s / 60);
    return {
      rtt: median(this.rtts), rate: all > 1 ? Math.round(10 * sum('n') / all) / 10 : 0, secs, gone: this.torn ? 'mine' : others.some((o) => o.broke) ? 'his' : '',
      gaps: Math.max(cuts, ...others.map((o) => o.gaps)), often: Math.max(often(cuts, secs), ...others.map((o) => often(o.gaps, o.secs))),
    };
  }
}
