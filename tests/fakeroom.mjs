// A stand-in for claude.use('room'), after the words of the artifact runtime contract 0.2.111: one merged presence object per page,
// sent whole and at most 30 times a second, at most 4 KiB; peers(), onPeers(), connected(), onConnection(), join(). What it does
// not know is how good the real line is: delay, unevenness and loss are chosen here. For node (a clock and a bus of the test's own)
// and for two pages of one browser context (inBrowser(), over a BroadcastChannel).

/**
 * One page in one room. bus: { post(msg), on(fn) }, clock: { now() ms, after(ms, fn) }
 * net, one way: latency ms, jitter ms on average on top (exponential), loss 0..1, stall: share of the messages that hang for about stallMs
 * oneLine: everything a page hears comes in one behind the other, so what hangs holds up the words of all others as well. Otherwise it holds up
 * only the same sender's, as if there were a line for every two pages. Which of the two is more like the real room nobody has measured yet.
 * late: ms until the platform answers, as when a page has just opened: until then there is no connection and nobody here, not even I. A named room is
 * entered only after as long again. deny: this person may not be connected: every listener hears not_granted once, and every call is refused with it.
 */
export function makeRoom({ bus, clock, peer, name = '', guest = false, kind = 'viewer', rand = Math.random, net = {} }) {
  const n = { latency: 80, jitter: 0, up: 0, upJitter: 0, loss: 0, stall: 0, stallMs: 300, oneLine: false, named: true, late: 0, deny: false, ...net }, others = new Map(), subs = new Set(), cons = new Set(), fails = new Set(), rooms = new Map(), due = new Map();
  const stats = { sent: 0, bytes: 0, max: 0, refused: 0, heard: 0, heardBytes: 0 };
  const err = (code) => Object.assign(new Error(code), { code });
  let mine = {}, dirty = false, waiting = false, online = !n.deny && !(n.late && !name), silent = false, alive = true, last = -1e9, me = null, over = n.deny ? 'not_granted' : '';
  let answered = online;                                         // has the platform ever told this page who is here
  let way = 0;                                                   // up: ms from this page to the platform, which latency (from there to it) does not hold; nothing overtakes here either
  const post = (m) => {
    if (!alive || !online || silent) return;
    const x = { room: name, peer, guest, kind, ...m }, t = clock.now();
    if (!n.up && t >= way) { bus.post(x); return; }
    way = Math.max(way + 0.01, t + n.up - n.upJitter * Math.log(1 - rand() * 0.999)); clock.after(way - t, () => bus.post(x));
  };
  const self = () => (me = me && me.presence === mine ? me : Object.freeze({ peer, by: null, isMe: true, sameTab: true, kind, guest, presence: mine, updatedAt: last }));
  const tell = () => { for (const f of [...subs]) f({ peers: api.peers(), joined: [], left: [], updated: [] }); };
  const size = (j) => new TextEncoder().encode(j).length;
  const flush = () => {
    waiting = false; if (!dirty || !alive) return;
    const j = JSON.stringify(mine), b = size(j);
    dirty = false; last = clock.now(); stats.sent++; stats.bytes += b; stats.max = Math.max(stats.max, b);
    post({ k: 'p', j });
  };
  bus.on((m) => {
    if (!alive || m.peer === peer || m.room !== name || rand() < n.loss) return;
    const t = clock.now(), hangs = n.stall && rand() < n.stall ? n.stallMs * (0.5 + rand()) : 0, from = n.oneLine ? '' : m.peer, line = due.get(from) || { at: 0, q: [] };
    line.at = Math.max(line.at + 0.01, t + n.latency - n.jitter * Math.log(1 - rand() * 0.999) + hangs); line.q.push(m); due.set(from, line);
    clock.after(line.at - t, () => {
      const m = line.q.shift();                                  // nothing overtakes on a line; a browser's timer counts whole ms, and two of them may come the wrong way round
      if (!alive || !online || silent) return;
      if (m.k === 'bye') { if (others.delete(m.peer)) tell(); return; }
      const fresh = !others.has(m.peer);
      stats.heard++; stats.heardBytes += size(m.j);
      others.set(m.peer, Object.freeze({ peer: m.peer, by: null, isMe: false, sameTab: false, kind: m.kind, guest: m.guest, presence: JSON.parse(m.j), updatedAt: clock.now() }));
      if (fresh) post({ k: 'p', j: JSON.stringify(mine) });        // a newcomer hears what is there
      tell();
    });
  });
  const api = {
    name, stats, net: n,                                         // (net: a test can make the line slower on the way)
    async presence(patch) {
      if (over || !alive) throw err(over || 'invalid_argument');
      const next = { ...mine, ...patch };
      for (const k of Object.keys(next)) if (next[k] === null) delete next[k];
      if (size(JSON.stringify(next)) > 4096) { stats.refused++; throw err('invalid_argument'); }
      mine = next; dirty = true;
      if (!waiting) { waiting = true; clock.after(Math.max(0, last + 33 - clock.now()), flush); }
    },
    async emit() { throw err(over || 'not_permitted'); },        // a viewer may not
    peers: () => Object.freeze(answered ? [self(), ...others.values()] : []),
    onPeers(f, fail = () => {}) {
      if (over) { clock.after(0, () => fail(err(over))); return () => {}; }
      subs.add(f); fails.add(fail);
      clock.after(0, () => { if (subs.has(f)) f({ peers: api.peers(), joined: api.peers(), left: [], updated: [] }); });
      return () => { subs.delete(f); fails.delete(fail); };
    },
    on: () => () => {},
    connected: () => online,
    onConnection(f) { cons.add(f); clock.after(0, () => f(online)); return () => cons.delete(f); },
    async join(room) {
      if (over) throw err(over);
      if (typeof room !== 'string' || !/^[a-z0-9][a-z0-9_.-]{0,47}$/.test(room)) throw err('invalid_argument');
      if (!n.named) throw err('not_permitted');
      if (n.late) await new Promise((r) => clock.after(n.late, r));
      let r = rooms.get(room);                                   // whoever is in it already gets the same object
      if (!r || !r.open()) rooms.set(room, r = makeRoom({ bus, clock, peer, name: room, guest, kind, rand, net }));
      return r;
    },
    open: () => alive && !over,
    async leave() { post({ k: 'bye' }); alive = false; subs.clear(); fails.clear(); },
    /** for tests: the connection of this page is gone, or back. unseen: nothing gets through any more, and the room does not notice */
    cut(gone, unseen = false) {
      if (silent || (gone && unseen)) silent = gone; else { online = !gone; for (const f of cons) f(online); }
      if (!gone) post({ k: 'p', j: JSON.stringify(mine) });
    },
    /** … and the platform has ended it for this page, for a reason that every listener hears once */
    shut(code) { post({ k: 'bye' }); over = code; online = false; others.clear(); const l = [...fails]; subs.clear(); fails.clear(); for (const f of l) f(err(code)); },
  };
  if (n.late && !name && !over) clock.after(n.late, () => { answered = online = true; post({ k: 'p', j: JSON.stringify(mine) }); for (const f of [...cons]) f(true); tell(); });
  post({ k: 'p', j: '{}' });
  return api;
}

/** All pages of a test in node hear each other. */
export function memoryBus() { const l = []; return { post: (m) => { for (const f of [...l]) f(m); }, on: (f) => { l.push(f); } }; }

/** A clock that runs only when told to. */
export function handClock() {
  let t = 0; const q = [];                                       // in the order of time, and what is due at the same moment in the order in which it was asked for
  return { now: () => t, after: (ms, fn) => { const at = t + Math.max(0, ms); let i = q.length; while (i > 0 && q[i - 1][0] > at) i--; q.splice(i, 0, [at, fn]); },
    run(ms) { const end = t + ms; while (q.length && q[0][0] <= end) { const [at, fn] = q.shift(); t = Math.max(t, at); fn(); } t = end; } };
}

/** The init script of a page: window.claude with a room and nothing else. */
export const inBrowser = (net = {}) => `(() => { const makeRoom = ${makeRoom}; const c = new BroadcastChannel('fakeroom');
  const bus = { post: (m) => c.postMessage(m), on: (f) => c.addEventListener('message', (e) => f(e.data)) }, clock = { now: () => performance.now(), after: (ms, fn) => setTimeout(fn, ms) };
  let room = null; const peer = Math.random().toString(36).slice(2, 12);
  addEventListener('pagehide', () => { if (room) room.leave(); });                 // a closed page is gone at once
  window.claude = { use: async (n) => (n === 'room' ? (room = room || makeRoom({ bus, clock, peer, net: ${JSON.stringify(net)} })) : null) }; })();`;
