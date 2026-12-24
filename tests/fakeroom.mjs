// A stand-in for claude.use('room'), after the words of the artifact runtime contract 0.2.111: one merged presence object per page,
// sent whole and at most 30 times a second, at most 4 KiB; peers(), onPeers(), connected(), onConnection(), join(). What it does
// not know is how good the real line is: delay, unevenness and loss are chosen here. For node (a clock and a bus of the test's own)
// and for two pages of one browser context (inBrowser(), over a BroadcastChannel).

/**
 * One page in one room. bus: { post(msg), on(fn) }, clock: { now() ms, after(ms, fn) }
 * net, one way: latency ms, jitter ms on average on top (exponential), loss 0..1, stall: share of the messages that hang for about stallMs
 * oneLine: everything a page hears comes in one behind the other, so what hangs holds up the words of all others as well. Otherwise it holds up
 * only the same sender's, as if there were a line for every two pages. Which of the two is more like the real room nobody has measured yet.
 */
export function makeRoom({ bus, clock, peer, name = '', guest = false, kind = 'viewer', rand = Math.random, net = {} }) {
  const n = { latency: 80, jitter: 0, loss: 0, stall: 0, stallMs: 300, oneLine: false, named: true, ...net }, others = new Map(), subs = new Set(), cons = new Set(), due = new Map();
  const stats = { sent: 0, bytes: 0, max: 0, refused: 0, heard: 0, heardBytes: 0 };
  let mine = {}, dirty = false, waiting = false, online = true, silent = false, alive = true, last = -1e9, me = null;
  const post = (m) => { if (alive && online && !silent) bus.post({ room: name, peer, guest, kind, ...m }); };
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
    const t = clock.now(), hangs = n.stall && rand() < n.stall ? n.stallMs * (0.5 + rand()) : 0, line = n.oneLine ? '' : m.peer;
    const when = Math.max((due.get(line) || 0) + 0.01, t + n.latency - n.jitter * Math.log(1 - rand() * 0.999) + hangs);     // nothing overtakes on a line
    due.set(line, when);
    clock.after(when - t, () => {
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
    name, stats,
    async presence(patch) {
      const next = { ...mine, ...patch };
      for (const k of Object.keys(next)) if (next[k] === null) delete next[k];
      if (size(JSON.stringify(next)) > 4096) { stats.refused++; throw Object.assign(new Error('too large'), { code: 'invalid_argument' }); }
      mine = next; dirty = true;
      if (!waiting) { waiting = true; clock.after(Math.max(0, last + 33 - clock.now()), flush); }
    },
    async emit() { throw Object.assign(new Error('not permitted'), { code: 'not_permitted' }); },          // a viewer may not
    peers: () => Object.freeze([self(), ...others.values()]),
    onPeers(f) { subs.add(f); clock.after(0, () => { if (subs.has(f)) f({ peers: api.peers(), joined: api.peers(), left: [], updated: [] }); }); return () => subs.delete(f); },
    on: () => () => {},
    connected: () => online,
    onConnection(f) { cons.add(f); clock.after(0, () => f(online)); return () => cons.delete(f); },
    async join(room) { if (!n.named) throw Object.assign(new Error('no'), { code: 'not_permitted' }); return makeRoom({ bus, clock, peer, name: room, guest, kind, rand, net }); },
    async leave() { post({ k: 'bye' }); alive = false; subs.clear(); },
    /** for tests: the connection of this page is gone, or back. unseen: nothing gets through any more, and the room does not notice */
    cut(gone, unseen = false) {
      if (silent || (gone && unseen)) silent = gone; else { online = !gone; for (const f of cons) f(online); }
      if (!gone) post({ k: 'p', j: JSON.stringify(mine) });
    },
  };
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
