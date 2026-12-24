// Who moves the enemies? In a raid of several people one page does it for all, the host (docs/SYSTEMS.md §18). Here is only the decision: which
// seat leads, when the next one takes over, who gives way when two lead, and what a page does that has lost its line. No room, no clock and no
// game: hear() is told what a message says, step() the time, once a frame. Seats are numbers; the lowest one that is there is the next host.
//   The obvious rule, "the newest host wins", is wrong: a page that was cut off for some seconds and thought the others had gone would come
// back as the newest and throw all of them into its own old world. So the host with more followers stays, and on a tie the older one.

export const FRESH = 1.5;                                        // s: a page heard within this is there, and while my host's world is that fresh nobody else's claim counts
export const SILENT = 2.5, NEXT = 0.5;                           // s without a world until the next seat takes over; every seat behind it waits so much longer
export const SURE = 0.4;                                         // s: so long another host must have had the better claim before I give way. Whom the others follow is known to
                                                                 // both of us only when it has crossed the line; at once, two hosts gave way to each other and all were thrown back
export const LISTEN = 0.7;                                       // s: who stood still or had no line for longer than SILENT has been replaced: he only listens at first
export const PASS = 1;                                           // s: so long a host who leaves goes on after he has named the next one
export const CUT = 2, ALONE = 8;                                 // s without a line until the world stands still, and until I go on alone, for good

export class Seat {
  /** me: my seat, n: how many there are, now: in seconds, host: who begins */
  constructor(me, n, now, host = 0) {
    this.me = me; this.host = host; this.term = 1;               // whom I follow, and after how many changes
    this.state = host === me ? 'lead' : 'follow';                // or 'listen' (just woken), 'cut' (no line): the world stands still; or 'alone'
    this.next = -1;                                              // the seat I hand over to
    this.last = this.since = now;                                // the last step; since when I wait for a world of my host
    this.woken = -Infinity; this.down = 0;                       // when I last woke up; seconds without a line
    this.left = this.doubt = null;                               // since when I cannot lead any more; since when somebody else has the better claim
    // Of every seat, from its messages: when the last one came, whom he follows, the term, does he send a world and could he; when the last
    // world came; and since when he says himself that he does not lead (any more).
    this.seen = Array.from({ length: n }, () => ({ at: -Infinity, host, term: 1, leads: false, able: true, world: -Infinity, quit: null }));
  }

  /** What stands in a message of seat s. leads: there is a world in it; able: he is alive in the raid and his page is not in the background. */
  hear(s, now, { host, term, leads, able }) {
    const o = Object.assign(this.seen[s], { at: now, host, term, leads, able });
    if (leads) o.world = now;
    if (leads && able && host === s) o.quit = null; else o.quit ??= now;
  }
  /** My page was in the background: what it knows is old. */
  woke(now) { this.woken = now; }

  /** Do I move the enemies (and send the world)? */
  get leads() { return this.state === 'lead' || this.state === 'alone'; }
  /** What my own messages say of it: whom I follow, or the next one when I leave. */
  get follow() { return { host: this.next >= 0 ? this.next : this.host, term: this.term }; }

  here(s, now) { return now - this.seen[s].at < FRESH; }
  /** Does s lead, and not only until the next one has taken over? */
  claims(s, now) { const o = this.seen[s]; return s !== this.me && o.quit === null && now - o.world < FRESH; }
  followers(s, now) { return this.seen.filter((o, k) => k !== s && (k === this.me ? this.host === s : o.host === s && o.able && this.here(k, now))).length; }
  /** Has a the better right to lead than b? More followers, then the older term, then the lower seat: every page comes to the same answer. */
  better(a, b, now) {
    const term = (s) => (s === this.me ? this.term : this.seen[s].term);
    return (this.followers(a, now) - this.followers(b, now) || term(b) - term(a) || b - a) > 0;
  }

  /** Once a frame. up: does the room say that the line is there; able: could I lead (alive or down, and the page in front)? */
  step(now, up = true, able = true) {
    if (this.state === 'alone') return;
    const gap = now - this.last, lost = this.down;
    this.last = now;
    this.down = up ? 0 : lost + Math.min(gap, 0.25);             // what the line did while the page itself stood still, nobody knows
    if (gap > SILENT || (up && lost > SILENT)) this.woke(now);
    if (this.down > ALONE) { this.host = this.me; this.next = -1; this.state = 'alone'; return; }
    if (this.down > CUT) { this.state = 'cut'; return; }
    const listen = now - this.woken < LISTEN;
    const best = this.seen.reduce((b, o, s) => (this.claims(s, now) && (b < 0 || this.better(s, b, now)) ? s : b), -1);   // of all others who lead
    if (this.host === this.me) this.lead(now, able, listen, best); else this.obey(now, able && up && !listen, listen, best);
  }

  lead(now, able, listen, best) {
    // Dead, out or away: the next one is named, and the world goes on until he has it. If nobody is there, it stands still.
    if (able) { this.left = null; this.next = -1; }
    else if (this.left === null) { this.left = now; this.next = this.seen.findIndex((o, s) => s !== this.me && o.able && this.here(s, now)); }
    if (this.next >= 0 && (this.claims(this.next, now) || now - this.left > PASS)) return this.turnTo(this.next, now);
    if (best >= 0 && (listen || (!able && this.next < 0))) return this.turnTo(best, now);          // I was away: whoever leads now is right
    if (best < 0 || !this.better(best, this.me, now)) this.doubt = null;
    else if (now - (this.doubt ??= now) >= SURE) return this.turnTo(best, now);
    this.state = listen ? 'listen' : able || this.next >= 0 ? 'lead' : 'follow';
  }

  obey(now, could, listen, best) {
    const h = this.seen[this.host], fresh = now - Math.max(h.world, this.since) < FRESH;
    const heir = fresh && h.leads && h.host !== this.host ? h.host : -1;                           // my host leaves, but goes on until the one he names has it
    this.state = listen ? 'listen' : 'follow';
    if (heir >= 0) { if (this.claims(heir, now)) this.turnTo(heir, now); else if (heir === this.me && could) this.take(); }
    else if (fresh && h.quit === null) this.term = h.term;
    else if (best >= 0) this.turnTo(best, now);
    else if (could && now >= this.due(now)) this.take();
  }

  /** From when on I take over: a silent host gets some time, one who says himself that he does not lead gets none. Whom he names comes first, then the lower seats. */
  due(now) {
    const h = this.seen[this.host], heir = h.quit !== null && h.host !== this.host ? h.host : -1;
    const before = this.seen.filter((o, k) => k !== this.me && (k === heir || (k < this.me && o.able && this.here(k, now)))).length;
    return (h.quit === null ? Math.max(h.world, this.since, this.woken) + SILENT : Math.max(h.world, h.quit)) + before * NEXT;
  }
  /** I lead from now on, with everything as it was last shown here. */
  take() { this.term = Math.max(this.term, this.seen[this.host].term) + 1; this.host = this.me; this.left = this.doubt = null; this.state = 'lead'; }
  turnTo(s, now) { this.host = s; this.term = this.seen[s].term; this.since = now; this.next = -1; this.left = this.doubt = null; this.state = 'follow'; }
}
