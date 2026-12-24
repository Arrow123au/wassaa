// The line test (設定 → 回線を確かめる): can this page and others exchange what a raid for four would need, and how fast?
// Every page sets its presence RATE times a second, about as large as the host of a raid will send it. It numbers what it sends and
// tells everybody the last number it heard from them and how long ago that was: from that each page has the time there and back
// without comparing clocks. No timers and no screen here (js/ui/lineui.js), so that tests/line.test.mjs can run it on a clock of its own.
import { deadBy, myPeer } from './room.js';

export const RATE = 12;                                          // updates a second
const SIZE = 280, GAP = 1000, MOST = 8, KEEP = 400;              // letters of ballast; ms of silence that count as a break; others answered; samples kept
export const DEVICES = ['パソコン', 'iPhone', 'iPad', 'Android', '別の端末'];
/** What the player is told after a while. Two halves of the way are 0.25 s: more than that and enemies move noticeably late. */
export const GOOD = { rtt: 500, slow: 1000, rate: 9, gaps: 1, after: 20 };

/** Which kind of device this is: an index of DEVICES, never a text of its own. */
export function deviceKind(ua = navigator.userAgent, touches = navigator.maxTouchPoints || 0) {
  return /iPhone|iPod/.test(ua) ? 1 : /iPad/.test(ua) || (/Macintosh/.test(ua) && touches > 1) ? 2 : /Android/.test(ua) ? 3 : /Windows|Macintosh|Linux|CrOS/.test(ua) ? 0 : 4;
}

const int = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : -1);
const at = (list, q) => { const s = [...list].sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(s.length * q))] : 0; };

export class LineTest {
  /** @param room a room of the platform @param {() => number} now ms @param {number} kind deviceKind() */
  constructor(room, now, kind = 0) {
    this.room = room; this.now = now; this.kind = kind;
    this.n = 0; this.sentAt = new Map(); this.others = new Map(); this.away = false; this.refused = 0; this.t0 = now();
    this.ballast = 'x'.repeat(SIZE);
    this.off = room.onPeers((c) => this.hear(c.peers), (e) => { this.dead = deadBy(e); });
  }

  /** Say something: called RATE times a second. */
  send() {
    const t = this.now(), e = {};
    for (const [peer, o] of [...this.others].slice(0, MOST)) if (o.n >= 0) e[peer] = [o.n, Math.round(t - o.last)];
    this.n++;
    this.sentAt.set(this.n, t);
    this.sentAt.delete(this.n - 30 * RATE);
    Promise.resolve(this.room.presence({ lt: 1, n: this.n, d: this.kind, b: this.away ? 1 : 0, e, x: this.ballast })).catch(() => { this.refused++; });
  }

  /** The page went to the background or came back: its silence is no fault of the line. */
  hide(away) {
    this.away = away;
    if (away) this.send();
    else for (const o of this.others.values()) o.last = this.now();
  }

  hear(peers) {
    const t = this.now(), me = myPeer(this.room), here = new Set();
    for (const p of peers) {
      const q = p.presence || {}, n = int(q.n, 1e7);
      if (p.sameTab || p.kind === 'agent' || q.lt !== 1 || n < 0) continue;
      here.add(p.peer);
      let o = this.others.get(p.peer);
      if (!o) this.others.set(p.peer, o = { n: -1, heard: 0, since: t, last: t, gaps: 0, worst: 0, rtt: [], when: [], kind: 4, guest: false, away: false });
      o.kind = int(q.d, DEVICES.length - 1) < 0 ? 4 : q.d; o.guest = p.guest === true;
      if (n === o.n) continue;                                   // somebody else's news
      if (o.n >= 0 && !o.away && !this.away) { const g = t - o.last; o.worst = Math.max(o.worst, g); if (g > GAP) o.gaps++; }
      o.away = q.b === 1; o.n = n; o.last = t; o.heard++;
      o.when.push(t); while (o.when.length && o.when[0] < t - 10000) o.when.shift();
      const a = me && q.e && typeof q.e === 'object' ? q.e[me] : null, sent = Array.isArray(a) ? this.sentAt.get(int(a[0], 1e7)) : undefined, held = Array.isArray(a) ? int(a[1], 60000) : -1;
      if (sent === undefined || held < 0 || o.echo === a[0]) continue;      // every number of mine is timed once: when it first comes back
      o.echo = a[0];
      const r = t - sent - held;
      if (r >= 0 && r < 60000) { o.rtt.push(r); if (o.rtt.length > KEEP) o.rtt.shift(); }
    }
    for (const [peer, o] of this.others) o.gone = !here.has(peer);
  }

  /** What is known by now, about everybody else who has the test open. */
  report() {
    const t = this.now();
    return {
      secs: (t - this.t0) / 1000, dead: !!this.dead,
      others: [...this.others].map(([peer, o]) => {
        const secs = (t - o.since) / 1000, still = !o.gone && !o.away && !this.away && t - o.last > GAP, rtt = Math.round(at(o.rtt, 0.5)), rate = o.when.length / Math.min(10, Math.max(1, secs));
        const gaps = o.gaps + (still ? 1 : 0), perMin = gaps / Math.max(1, secs / 60);
        return { peer, device: DEVICES[o.kind], guest: o.guest, gone: !!o.gone, away: o.away, secs, rtt, late: Math.round(at(o.rtt, 0.95)), rate, gaps, worst: Math.max(o.worst, still ? t - o.last : 0),
          verdict: secs < GOOD.after || !o.rtt.length ? '' : rtt > GOOD.slow ? 'bad' : gaps && perMin >= GOOD.gaps ? 'shaky' : rate < GOOD.rate ? 'shaky' : rtt > GOOD.rtt ? 'slow' : 'good' };
      }),
    };
  }

  stop() { this.off(); }
}
