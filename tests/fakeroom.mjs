// A stand-in for claude.use('room'), after the words of the artifact runtime contract 0.2.111: one merged presence object per page,
// sent whole and at most 30 times a second, at most 4 KiB; peers(), onPeers(), connected(), onConnection(), join(). What it does
// not know is how good the real line is: delay, unevenness and loss are chosen here. For node (a clock and a bus of the test's own)
// and for two pages of one browser context (inBrowser(), over a BroadcastChannel).

/** One page in one room. bus: { post(msg), on(fn) }, clock: { now() ms, after(ms, fn) } */
export function makeRoom({ bus, clock, peer, name = '', guest = false, rand = Math.random, net = {} }) {
  const n = { latency: 80, jitter: 0, loss: 0, named: true, ...net }, others = new Map(), subs = new Set(), cons = new Set(), due = new Map();
  let mine = {}, dirty = false, waiting = false, online = true, alive = true, last = -1e9, me = null;
  const post = (m) => { if (alive && online) bus.post({ room: name, peer, guest, ...m }); };
  const self = () => (me = me && me.presence === mine ? me : Object.freeze({ peer, by: null, isMe: true, sameTab: true, kind: 'viewer', guest, presence: mine, updatedAt: last }));
  const tell = () => { for (const f of [...subs]) f({ peers: api.peers(), joined: [], left: [], updated: [] }); };
  const flush = () => { waiting = false; if (!dirty || !alive) return; dirty = false; last = clock.now(); post({ k: 'p', j: JSON.stringify(mine) }); };
  bus.on((m) => {
    if (!alive || m.peer === peer || m.room !== name || rand() < n.loss) return;
    const t = clock.now(), when = Math.max((due.get(m.peer) || 0) + 0.01, t + n.latency - n.jitter * Math.log(1 - rand() * 0.999));   // in order, as on one connection
    due.set(m.peer, when);
    clock.after(when - t, () => {
      if (!alive || !online) return;
      if (m.k === 'bye') { if (others.delete(m.peer)) tell(); return; }
      const fresh = !others.has(m.peer);
      others.set(m.peer, Object.freeze({ peer: m.peer, by: null, isMe: false, sameTab: false, kind: 'viewer', guest: m.guest, presence: JSON.parse(m.j), updatedAt: clock.now() }));
      if (fresh) post({ k: 'p', j: JSON.stringify(mine) });        // a newcomer hears what is there
      tell();
    });
  });
  const api = {
    name,
    async presence(patch) {
      const next = { ...mine, ...patch };
      for (const k of Object.keys(next)) if (next[k] === null) delete next[k];
      if (new TextEncoder().encode(JSON.stringify(next)).length > 4096) throw Object.assign(new Error('too large'), { code: 'invalid_argument' });
      mine = next; dirty = true;
      if (!waiting) { waiting = true; clock.after(Math.max(0, last + 33 - clock.now()), flush); }
    },
    async emit() { throw Object.assign(new Error('not permitted'), { code: 'not_permitted' }); },          // a viewer may not
    peers: () => Object.freeze([self(), ...others.values()]),
    onPeers(f) { subs.add(f); clock.after(0, () => { if (subs.has(f)) f({ peers: api.peers(), joined: api.peers(), left: [], updated: [] }); }); return () => subs.delete(f); },
    on: () => () => {},
    connected: () => online,
    onConnection(f) { cons.add(f); clock.after(0, () => f(online)); return () => cons.delete(f); },
    async join(room) { if (!n.named) throw Object.assign(new Error('no'), { code: 'not_permitted' }); return makeRoom({ bus, clock, peer, name: room, guest, rand, net }); },
    async leave() { post({ k: 'bye' }); alive = false; subs.clear(); },
    /** for tests: the connection of this page is gone, or back */
    cut(gone) { online = !gone; for (const f of cons) f(online); if (online) post({ k: 'p', j: JSON.stringify(mine) }); },
  };
  post({ k: 'p', j: '{}' });
  return api;
}

/** All pages of a test in node hear each other. */
export function memoryBus() { const l = []; return { post: (m) => { for (const f of [...l]) f(m); }, on: (f) => { l.push(f); } }; }

/** A clock that runs only when told to. */
export function handClock() {
  let t = 0, id = 0; const q = [];
  return { now: () => t, after: (ms, fn) => { q.push([t + Math.max(0, ms), id++, fn]); },
    run(ms) { const end = t + ms; for (;;) { q.sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (!q.length || q[0][0] > end) break; const [at, , fn] = q.shift(); t = Math.max(t, at); fn(); } t = end; } };
}

/** The init script of a page: window.claude with a room and nothing else. */
export const inBrowser = (net = {}) => `(() => { const makeRoom = ${makeRoom}; const c = new BroadcastChannel('fakeroom');
  const bus = { post: (m) => c.postMessage(m), on: (f) => c.addEventListener('message', (e) => f(e.data)) }, clock = { now: () => performance.now(), after: (ms, fn) => setTimeout(fn, ms) };
  let room = null; const peer = Math.random().toString(36).slice(2, 12);
  window.claude = { use: async (n) => (n === 'room' ? (room = room || makeRoom({ bus, clock, peer, net: ${JSON.stringify(net)} })) : null) }; })();`;
