// The line of a raid (docs/SYSTEMS.md §18): when this page speaks, what it believes of the others, and when it shows what they say.
// Every message carries the clock of the page that sent it, and everything in it is shown by that clock: a little late, so that the
// next message is already there. No timer and no clock of its own: tools/netsim.mjs runs two minutes of a raid for four in a second.
//   NOTHING that comes in is trusted. What can be checked without the game is checked here: who speaks, form and range (codec.js),
// places on the map, how fast, how often, and what only the host may say. What needs the game is left to it and listed at accept().
//
//   const link = new Link({ … })          when all pages have agreed on the raid
//   for (const e of link.frame()) …       once a frame: what has happened since the last one, each thing once
//   link.mates, link.foes, link.world     where everybody is shown now, and how doors, locks and exits are
//   link.raidTime, link.seat.leads        how late it is in the raid for a guest; do I move the enemies?
//   link.shoot(), foeShoot(), tell()      what the others have to hear of; tell() gives the number of the thing, by which the state of an enemy says whether it is in it
//   link.hide(true), hide(false)          the page goes to the background, and is back (or has slept): a host hands over in time
//   link.stop()                           nothing is heard any more; what I said last stays in the room until the game leaves it
import { clamp, angleDiff, wrapAngle } from '../core/util.js';
import { encode, decode, near, before, TICKS, EVENT_TYPES, FOES, SILENCE } from './codec.js';
import { Seat, LISTEN } from './seat.js';

export const RATE = 12, CALM = 6, NEAR = 800;                    // messages a second; and where nobody is within 25 m (px) of each other
const GATHER = 0.02, APART = 0.034;                              // s: an event waits for others; the room sends every 33 ms at most, and what waits there grows old
const WINDOW = 8, LEAST = 0.06, MOST = 0.35;                     // s: how long lateness is remembered; the shortest and the longest delay
export const TOP = 260;                                          // px/s: nobody runs faster; tests/net.test.mjs works out how fast the game lets anybody run
const AHEAD = 0.15;                                              // s: so far a figure goes on beyond its last place known
const FADE = 0.09, FAR = 96;                                     // s in which a wrong place fades; px from which on it is set at once
const SHOTS = 50, OLD = 15, GONE = 10, CLAIM = 3;                // ticks for which a shot is repeated; s: nobody waits any more for an older event to be heard,
                                                                 // for a page that has been silent so long, for the one who says such a thing to become the host
/** More often than this in a second nobody can. Counted by the times he gives himself: what the line had held up is not lost. And by my own clock (tooOften). */
export const OFTEN = { shot: 40, hit: 40, toss: 2, call: 1, noise: 6, died: FOES, pulse: 4, glare: 1 };           // the fastest guns fire 30: tests/net.test.mjs works it out from the data; and whoever
                                                                 // comes back is told at once where all of the dead lie
const OTHERS = 50, WAIT = 600, STALE = 1;                        // of every other event; how many things may wait to be given out; s: so old, a shot is neither heard nor seen any more
/** These belong to the moment in which the one who does them is shown; the others are given out as soon as they are here. */
const SHOWN = new Set(['shot', 'foeShot', 'died', 'voice', 'noise', 'toss', 'pulse', 'glare']);
/** Of these there are many, and soon they are nothing any more. Of what lasts (who has died, whose kill it was, a call) nothing gets lost for them. */
const PASSING = new Set(['shot', 'foeShot', 'hit', 'voice', 'noise', 'toss', 'pulse']);
/** Only the host can know these. (But who has died while I have not seen the raid, anybody may tell me: frame.) */
const hostsWord = (e) => e.type === 'died' || e.type === 'voice' || e.type === 'box' || e.type === 'pulse' || (e.type === 'toss' && e.foe !== null);
const ticks = (s) => Math.round(s * TICKS), living = (f) => f !== null && typeof f === 'object';
const inRaid = (me) => !!me && (me.life === 'up' || me.life === 'down');
const rank = (list, p) => Float64Array.from(list).sort()[Math.floor(list.length * p)];

// ------------------------------------------------------------------ smoothing
/** When to show what a page sends: how its clock runs against mine, and how long to wait so that 95 of 100 messages are there in time. */
export class Playout {
  constructor() { this.heard = []; this.t = this.lag = null; this.want = this.best = this.now = this.last = 0; }

  /** A message with the time t of his clock has come. */
  hear(now, t) {
    const l = this.heard, late = now - t, gap = l.length ? Math.min(0.4, t - this.last) : 1 / RATE;
    const waited = l.length > 0 && now - l[l.length - 1].now < 0.01;     // if one hangs, those behind it wait as well and all come at once: that is one delay, not four
    // Far quicker than ever before, or all of the last second as much slower: one of the two clocks has stood still (a phone that slept). Begin anew.
    if (l.length && late < this.best - 0.5) l.length = 0;
    l.push({ now, late, waited, gap }); this.last = t;
    while (l[0].now < now - WINDOW) l.shift();
    const least = (m) => m.reduce((b, x) => Math.min(b, x.late), Infinity), second = l.filter((x) => x.now > now - 1);
    this.best = least(l);                                        // the quickest message shows how the clocks differ
    if (second.length > 3 && least(second) > this.best + 0.5) { l.splice(0, l.length - second.length); this.best = least(second); }
    // One interval, as it usually is (not the long one after a loss), and the lateness that only 5 of 100 exceed.
    this.want = this.best + clamp(rank(l.slice(-12).map((x) => x.gap), 0.75) + rank(l.map((x) => (x.waited ? 0 : x.late - this.best)), 0.95) + 0.01, LEAST, MOST);
    if (this.lag === null) { this.lag = Math.max(this.want, this.best + 0.15); this.now = now; }
  }
  /** The moment of his clock that is shown now. It runs at most 6 % faster or 12 % slower than time does; only a wholly wrong one is set at once. */
  time(now) {
    const off = this.want - this.lag, dt = now - this.now;
    this.now = now;
    this.lag += Math.abs(off) > 0.5 ? off : clamp(off, -0.06 * dt, 0.12 * dt);
    return this.t = now - this.lag;
  }
}

/** One figure: where it was, by the clock of the page that says so, and where it is shown (x, y, aim, face).
 *  state: what else was said of that moment; null as long as it is not there yet. */
export class Track {
  constructor() { this.list = []; this.state = null; this.t = -Infinity; this.x = this.y = this.aim = this.face = 0; this.ex = this.ey = this.ea = 0; this.turned = false; }

  push(t, state) {
    const l = this.list, last = l[l.length - 1];
    if (last && t <= last.t) return;
    // Faster than anybody runs: then he is set there, and nobody draws a way.
    l.push({ t, state, leap: !!last && Math.hypot(state.x - last.state.x, state.y - last.state.y) > TOP * (t - last.t + 0.01) + 2 });
    if (l.length > 24) l.shift();
    if (last && this.t > last.t) { this.place(this.t); this.ease(); }      // he was shown beyond the last place known, and now it is known better
  }
  /** Where he was at t. Between two messages on the straight way; after the last one he goes on for a moment, then he stands. */
  place(t) {
    const l = this.list; let i = l.length - 1, k = 0;
    while (i > 0 && l[i].t > t) i--;
    const p = l[i], next = l[i + 1], s = p.state; let to = s;
    if (next && !next.leap) { to = next.state; k = clamp((t - p.t) / (next.t - p.t), 0, 1); }
    else if (!next && i > 0) {
      let j = i - 1;
      while (j > 0 && p.t - l[j].t < 0.06) j--;                  // two messages in a row say little about his speed
      const leapt = l.slice(j + 1).some((x) => x.leap);
      if (!leapt && p.t - l[j].t < 0.5) { to = l[j].state; k = -clamp(t - p.t, 0, AHEAD) / (p.t - l[j].t); }
    }
    const angle = (a, b) => (k > 0 ? a + angleDiff(a, b) * k : a);
    this.px = s.x + (to.x - s.x) * k; this.py = s.y + (to.y - s.y) * k;
    this.pa = angle(s.aim, to.aim); this.pf = s.face === undefined ? this.pa : angle(s.face, to.face);
    this.state = s;
  }
  /** He is shown somewhere else than he should be: without a jump, unless it is far. */
  ease() {
    this.ex = this.x - this.px; this.ey = this.y - this.py; this.ea = angleDiff(this.pa, this.aim);
    if (Math.hypot(this.ex, this.ey) > FAR) this.ex = this.ey = this.ea = 0;
  }
  show(t) {
    if (!this.list.length || (!this.state && t < this.list[0].t)) return;
    this.place(t);
    if (this.turned) { this.turned = false; this.ease(); }
    else if (this.ex || this.ey || this.ea) {
      const k = Math.abs(this.ex) + Math.abs(this.ey) + Math.abs(this.ea) < 0.05 ? 0 : Math.exp(Math.min(0, this.t - t) / FADE);
      this.ex *= k; this.ey *= k; this.ea *= k;
    }
    this.t = t; this.x = this.px + this.ex; this.y = this.py + this.ey; this.aim = wrapAngle(this.pa + this.ea); this.face = wrapAngle(this.pf);
  }
  /** From now on another page says where he is, by another clock. Until it does he stands. */
  turn() { this.list = []; this.t = -Infinity; this.turned = this.state !== null; }
}

/** An enemy, as the host moves him. gone: '' as long as he is shown alive, 'dead', or 'out' when he has left the map. kind: what he is, if he came later.
 *  He goes when his time has come, but at once where nobody has seen him alive (who comes in late), or when another host takes over: he must not
 *  stand there again for a moment. */
class Foe extends Track {
  constructor() { super(); this.gone = ''; this.end = null; this.kind = null; }
  finish(t, how) { this.end ??= { t, how }; if (!this.list.length && !this.state) this.gone = how; }
  show(t) { if (this.end && t >= this.end.t) this.gone = this.end.how; else super.show(t); }
  turn() { super.turn(); if (this.end) { this.end.t = -Infinity; this.gone = this.end.how; } }
}

/** The page in one seat. last: its newest state, whether shown or not; look: what it wears; heard: when, by my clock; at: its own clock then, in full ticks;
 *  world: the last one it has sent, whether it is my host or not: { w, t, term }. */
class Mate extends Track {
  constructor(seat, now) {
    super(); this.seat = seat; this.heard = now; this.at = this.last = this.look = this.rtt = this.world = null; this.name = ''; this.raw = ''; this.play = new Playout();
    this.need = this.next = this.told = 0;                       // the number of the event he needs next from me, and I from him; and up to which one of his the game has had them
    this.shot = -Infinity; this.foeShots = new Map(); this.often = {}; this.echo = [];
  }
  /** s from what he does to what is shown of it here; null until he has said how long there and back takes. */
  get delay() { return this.rtt === null ? null : this.rtt / 2 + this.play.lag - this.play.best; }
}

// ------------------------------------------------------------------ the line
export class Link {
  /**
   * room   of this raid (js/net/room.js)
   * clock  () => seconds. Runs on evenly even when the raid stands still or stutters, so it is not the raid's own time
   * seats  the labels of the pages by seat, fixed when the raid begins: nobody else is listened to; me: my seat
   * raid   a number that tells this raid from the last one of the same room (0 … 63); size: [width, height] of the map in px
   * say    (lead) => { me, look, name, world }: what is to be said now, as codec.js has it; world.t in s; no world unless I lead
   * missed (t) => have I not seen the raid at t? Asked while I lead (coworld.js)
   */
  constructor({ room, clock, seats, me, raid = 0, size, say, missed = () => false }) {
    Object.assign(this, { room, clock, seats, me, raid, size, say, missed });
    const now = this.now = clock();
    this.seat = new Seat(me, seats.length, now); this.role = '';
    this.former = -1; this.changed = -Infinity;                  // who was the host before, and since when he is not
    this.met = null;                                             // when I heard the first word of anybody
    this.mates = seats.map((peer, s) => new Mate(s, now));       // by seat; my own stays empty
    this.others = this.mates.filter((m) => m.seat !== me);
    this.foes = []; this.world = null;                           // as the host has them. While I lead: foes as I took them over, no world
    this.raidT = null; this.raidNow = 0;                         // the host's raid clock in full ticks, and when it was that
    /** The time of the raid that belongs to the enemies as they are shown now: a guest's raid follows it. null if there is nobody to follow.
     *  Without news it soon stands still, and it does not run backwards. Who has led himself lets his own clock stand until this one has passed it.
     *  Only more than a second is another matter: then he has come into another world. */
    this.raidTime = null;
    this.first = 0; this.list = [];                              // my events that somebody may still need, and the number of the first
    this.shots = []; this.foeShots = []; this.fired = new Map(); // of the last half second; and the last one of every gun
    this.due = [];                                               // what is here, but not given out yet
    this.alive = true; this.away = this.dead = false;            // am I in the raid; is my page in the background; has the room given up
    this.sent = this.said = -Infinity; this.next = now; this.echoTo = me;       // when I spoke last, and the time that stood in it
    this.mute = null;                                            // since when the platform has refused every word of mine, though the others may still be heard
    this.stats = { sent: 0, refused: 0, broken: 0, dropped: 0, missed: 0 };
    this.off = room.onPeers((c) => this.hear(c.peers), () => { this.dead = true; });
  }
  time() { return this.now = Math.max(this.now, this.clock()); }
  get up() { return !this.dead && this.room.connected(); }
  stop() { this.off(); }

  // ---------------------------------------------------------------- speaking
  /** I have fired. Gives the number of the shot, the same on every page: for what has to look the same everywhere, like the spread of pellets. */
  shoot(aim) { return this.fire(this.shots, { aim }); }
  /** An enemy has fired: { foe, aim, target, error, mark }. Only the host says so. */
  foeShoot(o) { return this.fire(this.foeShots, o); }
  fire(list, o) {
    const at = Math.max(ticks(this.time()), (this.fired.get(o.foe) ?? -1) + 1);      // the time is the number: two of one gun never have the same
    this.fired.set(o.foe, at); list.push({ ...o, at });
    return at & 0x3ffff;
  }
  /** Something has happened that everybody has to hear of. The types and what belongs to them stand in codec.js. Gives its number: they go up by one. */
  tell(type, o = {}) {
    if (!EVENT_TYPES.includes(type)) throw new Error('no such event: ' + type);
    this.list.push({ ...o, type, at: ticks(this.time()) });
    this.next = Math.min(this.next, Math.max(this.now + GATHER, this.sent + APART));
    return this.first + this.list.length - 1;
  }
  /** The page goes to the background, or comes back. A phone runs nothing there, so these are the last words, and they name the next host.
   *  Call hide(false) as well when the page has slept and nobody has said so. Its clock may have stood still meanwhile, then nothing here can
   *  notice it: Date.now() can. Without that a host goes on with his old world, and the others are thrown back into it. */
  hide(away) {
    const now = this.time();
    this.away = away;
    if (!away) this.seat.woke(now); else if (this.seat.state !== 'alone') { this.decide(now); this.speak(now); }
  }

  speak(now) {
    // The time is what tells my messages apart, so no two have the same: the last words may follow the message before them within 10 ms.
    const lead = this.seat.leads, o = { world: null, ...this.say(lead) }, at = this.said = Math.max(ticks(now), this.said + 1);
    this.alive = inRaid(o.me);
    // An event goes out until everybody has it. Nobody waits for who has long been silent, and for no event for ever.
    let done = this.list.length;
    for (const m of this.others) if (now - m.heard < GONE) done = Math.min(done, Math.max(0, m.need - this.first));
    while (done < this.list.length && this.list[done].at < at - OLD * TICKS) done++;
    this.list.splice(0, done); this.first += done;
    this.shots = this.shots.filter((x) => x.at > at - SHOTS); this.foeShots = this.foeShots.filter((x) => x.at > at - SHOTS);
    const aged = (l) => l.filter((x) => x.at <= at).map((x) => ({ ...x, age: at - x.at }));
    const d = encode({
      me: { ...o.me, at, act: this.away ? 'away' : o.me.act }, look: o.look, name: o.name, follow: { ...this.seat.follow, raid: this.raid }, ack: this.ack(now),
      shots: { own: aged(this.shots), foes: aged(this.foeShots) }, events: { first: this.first, list: this.list }, world: o.world && { ...o.world, t: ticks(o.world.t) },
    });
    // What the lobby has left in my presence would go out with every message, and count.
    if (this.sent === -Infinity) for (const k in (this.room.peers().find((p) => p.sameTab) || {}).presence) if (!(k in d)) d[k] = null;
    this.stats.sent++; this.sent = now;
    this.next = Math.max(this.next + 1 / (this.busy(o, lead) ? RATE : CALM), now + APART);
    this.put(d);
  }
  /** … and since when has every word been refused (mute)? */
  put(d) { Promise.resolve(this.room.presence(d)).then(() => { this.mute = null; }, () => { this.stats.refused++; this.mute ??= this.now; }); }

  /** Is anybody near enough to see exactly where I am? Or, if I move the enemies: any of us near one of them? */
  busy({ me, world }, lead) {
    const close = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2 < NEAR * NEAR, mates = this.others.map((m) => m.last).filter(inRaid);
    const us = inRaid(me) ? [me] : [], foes = lead ? (world ? world.foes : []).filter(living) : this.foes.filter((f) => f.state && !f.gone);
    return us.some((a) => mates.some((b) => close(a, b))) || (lead ? [...us, ...mates] : us).some((a) => foes.some((b) => close(a, b)));
  }

  /** What the game has had of everybody (so what a host confirms here is in the world of the same message); and to one after the other: the clock of your last message, and how long I have had it. */
  ack(now) {
    const n = this.seats.length; let to = this.me;
    for (let i = 1; i <= n && to === this.me; i++) { const m = this.mates[(this.echoTo + i) % n]; if (m.at !== null && now - m.heard < 2.5) to = m.seat; }
    this.echoTo = to;
    return { need: this.mates.map((m) => m.told), to, heard: this.mates[to].at || 0, held: ticks(now) - ticks(this.mates[to].heard) };
  }

  // ---------------------------------------------------------------- listening
  hear(peers) {
    if (this.seat.state === 'alone') return;
    const now = this.time();
    for (const { peer, sameTab, kind, presence: d } of peers) {
      const s = this.seats.indexOf(peer);
      if (s < 0 || s === this.me || sameTab || kind === 'agent' || !d || typeof d.p !== 'string') continue;
      const m = this.mates[s];
      if (d.p !== m.raw) { m.raw = d.p; this.message(m, decode(d), now); }                   // his clock is in it: the same p is the same message
    }
  }

  message(m, d, now) {
    const { me, follow } = d;
    if (!me || !follow || follow.host >= this.seats.length) { this.stats.broken++; return; }
    if (follow.raid !== this.raid) return;                       // he is still in the last raid of this room
    const at = m.at === null ? me.at : near(me.at, 18, m.at + ticks(now - m.heard)), t = at / TICKS;
    if (m.at !== null && at <= m.at) return;                     // older than what I have: the room may say so when the line is back
    m.at = at; m.heard = now; m.play.hear(now, t);
    this.met ??= now;                                            // I should lead, but they have begun without me and gone on: the same as if I had slept
    if (this.seat.leads && now - this.met < LISTEN && follow.term > this.seat.term) this.seat.woke(now);
    const away = me.act === 'away';
    this.seat.hear(m.seat, now, { host: follow.host, term: follow.term, leads: d.world !== null, able: inRaid(me) && !away, away });
    if (this.inside(me.x, me.y)) { m.last = me; m.push(t, me); } else this.stats.broken++;
    if (d.look) m.look = d.look;
    if (d.name !== null) m.name = d.name;
    if (d.ack) this.acked(m, d.ack, now);
    if (d.shots) this.shotsOf(m, d.shots, at, now, me.gun);
    if (d.events) this.eventsOf(m, d.events, at, now);
    if (d.world) { m.world = { w: d.world, t, term: follow.term, need: d.ack?.need }; if (m.seat === this.seat.host) this.see(m.world, m.seat, now); }
  }
  inside(x, y) { return x === undefined || (x <= this.size[0] && y <= this.size[1]); }
  taken(seat) { return seat === undefined || seat === null || seat < this.seats.length; }

  /** What he has of me, and, if it is my turn, how long there and back takes. The quickest of the last ones counts, as for the clocks. */
  acked(m, a, now) {
    const r = now - (before(a.heard, 18, ticks(now)) + a.held) / TICKS;
    m.need = a.need[this.me];                                    // who says too much here misses something, but nobody else does
    if (a.to !== this.me || r <= 0 || r > GONE) return;
    m.echo.push(r); if (m.echo.length > 16) m.echo.shift();
    m.rtt = Math.min(...m.echo);
  }

  /**
   * A shot stands in about six messages. Its time is its number, so only what is newer than the last one of that gun is news. gun: what he has in his hands in that
   * message. It goes with his shots: the first one after a change lies before the first picture of him that has the other gun.
   */
  shotsOf(m, { own, foes }, at, now, gun) {
    for (const { age, aim } of own) {
      const a = at - age, t = a / TICKS;
      if (a <= m.shot) continue;
      m.shot = a;
      if (!this.tooOften(m, 'shot', t, now)) this.queue({ type: 'shot', seat: m.seat, aim, gun, no: a & 0x3ffff, t });
    }
    if (m.seat === this.seat.host) for (const { age, ...x } of foes) {
      const a = at - age;
      if (a <= (m.foeShots.get(x.foe) ?? -Infinity) || (x.target < 4 && !this.taken(x.target))) continue;
      m.foeShots.set(x.foe, a);
      this.queue({ ...x, type: 'foeShot', seat: m.seat, no: a & 0x3ffff, t: a / TICKS });
    }
  }

  /** He repeats his events until I have said that I have them: from every message those that are new to me. */
  eventsOf(m, { first, list }, at, now) {
    if (first > m.next) { this.stats.missed += first - m.next; m.next = first; }              // he has let go of some, for I was silent too long: on from the oldest there is
    for (const e of list.slice(m.next - first)) {
      const nth = m.next++;
      if (e) this.accept(m, { ...e, nth }, before(e.at, 12, at) / TICKS, now); else this.stats.broken++;
    }
  }

  /**
   * One thing that a mate says has happened. Left to the game, because only it can tell:
   *   hit     the enemy lives, stands within the range of one of the mate's guns, and one shot of it can do so much
   *   toss    there is such a throwable, and it starts at most 2 m from the one who throws it
   *   noise   how far it reaches comes from the table of its kind, never more than is said here
   *   help    I am the one on the ground, and he is beside me
   *   glare   he has not said so before in this raid, and it is where he stands
   *   call    it is one of our words, and I want to hear him; a place off the map is moved into it, for it is nothing but a place on a picture
   *   died    once for every enemy, and only for one I know; it is my kill only if I have hit him myself, or something I have thrown went off near him. Do I lead, then
   *           also from somebody who is not the last host, but only that he had died while I did not see the raid: my page has slept, and hears it now
   *   door, switch, pay, lock, box, foe     there is such a one, and whoever opens or pays stands at it
   * And of a mate's look: the items exist and are what they should be, else he is a bare figure. His name only as textContent.
   */
  accept(m, e, t, now) {
    const sense = (e.type === 'call' || this.inside(e.x, e.y)) && this.inside(e.tx, e.ty) && this.taken(e.by) && this.taken(e.who) && e.who !== m.seat;
    if (!sense) this.stats.broken++; else if (!this.tooOften(m, e.type === 'toss' && e.foe !== null ? 'volley' : e.type, t, now)) this.queue({ ...e, seat: m.seat, t, came: now });   // (his enemies throw as well, and they are many)
  }
  /** By the times he gives himself; and by my clock, for he could put his forward with every message: at once never more than an honest line can hold up (OLD). */
  tooOften(m, type, t, now) {
    const l = m.often[type] ??= { at: [], left: 0, now: -Infinity }, most = OFTEN[type] || OTHERS;
    l.left = Math.min(OLD * most, l.left + (now - l.now) * most); l.now = now;
    if (l.left < 1 || (l.at.length === most && t - l.at[0] < 1)) { this.stats.dropped++; return true; }
    l.left--; l.at.push(t); if (l.at.length > most) l.at.shift();
    return false;
  }
  /** So many wait only where no frame has run for long: a tab in the background of a PC still hears everything. */
  queue(x) {
    this.due.push(x);
    if (this.due.length > WAIT) { this.due.splice(Math.max(0, this.due.findIndex((o) => PASSING.has(o.type))), 1); this.stats.dropped++; }
  }

  /** The world of my host: everything in it as it is, so whoever missed something is right again. The state of an enemy says what it contains (need): of
   *  every seat the events before this number, and of the host all he has done. */
  see({ w, t, need: had }, seat, now) {
    const need = had?.map((n, k) => (k === seat ? Infinity : n));
    this.raidT = this.raidT === null ? w.t : near(w.t, 18, this.raidT + ticks(now - this.raidNow)); this.raidNow = now;
    this.world = { ...w, t: this.raidT / TICKS, seat, at: t };
    const n = w.foes.length, first = n - w.later.length;
    while (this.foes.length < n) this.foes.push(new Foe());
    this.foes.forEach((f, i) => {
      const s = i < n ? w.foes[i] : null;
      f.kind = i >= first && i < n ? w.later[i - first] : null;
      if (!living(s)) { f.finish(t, s || 'out'); return; }
      if (!this.inside(s.x, s.y)) { this.stats.broken++; return; }
      if (s.target < 4 && !this.taken(s.target)) s.target = null;
      s.need = need;
      if (f.end) { f.end = null; f.gone = ''; f.list = []; }     // the last host had been wrong about him
      f.push(t, s);
    });
  }

  // ---------------------------------------------------------------- once a frame
  /**
   * Moves everything on to now, speaks when it is time, and gives what has happened: { type, seat, ago, … }. seat: who says so, ago: s since then,
   * as it is shown. The events of codec.js also have nth, their number with him. Besides them: shot { aim, no }, foeShot { foe, aim, target, error, mark, no }, and
   * role { seat: the host, state } at the start and whenever that changes. What stands before it in the list belongs to the world of the last host. After 'alone' there is nothing more.
   * When it says 'lead' and somebody else has led so far, the game takes over every enemy as he stands in foes, whether he is gone as well: a
   * host who forgets that lets the dead stand up again on every page. foes is empty if nobody has shown me his world since I led myself: then
   * mine goes on. Not before the frame after that is the game asked for its world.
   * After a pause much comes at once, and ago is large: it counts, but it wants neither sound nor picture. (Old shots do not come at all.)
   */
  frame() {
    const now = this.time(), seat = this.seat, out = [];
    if (seat.state === 'alone') return out;
    this.decide(now);
    const role = seat.state + seat.host, news = this.role !== role;
    // Whoever is dead where the last host was is dead here at once (Foe.turn). So what that host has still said of them comes at once as well, and before anybody goes on with his world.
    if (news) this.due = this.due.filter((x) => x.type !== 'died' || x.seat !== this.former || !out.push({ ...x, ago: Math.max(0, this.mates[x.seat].play.t - x.t) }));
    if (news) { this.role = role; out.push({ type: 'role', seat: seat.host, state: seat.state, ago: 0 }); }
    // For good: when the line is back, what I said last must not sound like a new word. Only that I am still in the raid, for those who are back in the room (lobby.js).
    // But if I am out or dead by now that was my last word, it is still true, and the others may not have heard it yet.
    if (seat.state === 'alone') { this.stop(); if (this.alive) this.put({ ...SILENCE, solo: 1 }); return out; }
    for (const m of this.others) if (m.at !== null) m.show(m.play.time(now));
    if (seat.host !== this.me && this.mates[seat.host].at !== null) for (const f of this.foes) f.show(this.mates[seat.host].play.t);
    this.showTime();
    this.due = this.due.filter((x) => {
      const t = this.mates[x.seat].play.t, ago = Math.max(0, t - x.t);
      if (SHOWN.has(x.type) && t < x.t) return true;
      if (ago > STALE && (x.type === 'shot' || x.type === 'foeShot')) return false;
      // Who leads is known here a moment later than there, so the word of a new host may have to wait. And what the last one said still counts; and of the time I have not seen myself
      // every word: who led then may have slept since, and comes back only now.
      const host = x.seat === seat.host || (x.seat === this.former && now - this.changed < GONE) || (x.type === 'died' && seat.leads && this.missed(x.when));
      if (hostsWord(x) && !host) return now - x.came < CLAIM;
      out.push({ ...x, ago });
      return false;
    });
    if (now >= this.next && !(news && seat.leads)) this.speak(now);        // he does not know yet that his world is asked for: it would still be the old one
    for (const m of this.others) m.told = m.next;                // (what he gets now is in his world from the next frame on)
    return out;
  }

  decide(now) {
    const was = this.seat.host;
    this.seat.step(now, this.up, this.alive && !this.away);
    const host = this.seat.host;
    if (host === was) return;
    this.former = was; this.changed = now;
    if (was === this.me) this.foes = [];                         // until now the game has moved them, and it knows better where they are
    else for (const f of this.foes) f.turn();
    if (host === this.me) { this.world = this.raidTime = null; return; }        // from now on the game moves them, from where they are shown
    const last = this.mates[host].world;                         // he has sent one before I followed him, and it may be all that is left of it
    if (last && last.term === this.seat.seen[host].term) this.see(last, host, now);
  }

  showTime() {
    const w = this.world;
    if (!w) return;
    const t = w.t + Math.min(AHEAD, this.mates[w.seat].play.t - w.at);
    if (this.raidTime === null || t >= this.raidTime || t < this.raidTime - 1) this.raidTime = t;
  }
}
