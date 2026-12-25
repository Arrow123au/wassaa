// Meeting before a walk together (docs/SYSTEMS.md §18): which rooms are open, who is in mine, who is ready, who says where to, and that all start the
// same raid at the same moment. No DOM, no timer, no clock and nothing of the game in here: js/ui/coopui.js calls tick() a few times a second and
// draws view(), tests/lobby.test.mjs does the same by hand.
//
// There are no messages, only states. Every page has one object (its presence), and the others see it late, unevenly, and not every state of it. So
// nothing here waits for a message: every tick looks at what stands there now and says what follows from it, and whoever has missed something is
// right again at the next look. What stands where:
//
//   in the lobby, the room of everybody    v h n    version, catalogue, call sign: of whoever has the sheet open
//                                          c m s o  code, map, people, open: of the maker of a room. The list of open rooms is made of these
//   in the room                            v h n c  as above
//                                          j        seconds since he came, renewed all the time: he is there, and this is who was here first.
//                                                   Whoever says my code and this and plays the same version is in my room
//                                          d q r    on a phone, the maps open to him, ready
//                                          mk m     his claim to be the maker, and the maker's map
//                                          i        the number of the last start he has agreed to
//                                          g k x y  a start: the question, an answer (b: I cannot, just now), the signal, why it came to nothing
//   Where the platform refuses rooms of their own everything stands in the one object in the lobby.
//
// Why all of them come to the same answer:
//   The maker chooses the map and gives the signal. It is whoever has the highest claim, and of equal ones the smaller label. The first one here has 1.
// When nobody has had a claim for a while, the one longest here says one more than was ever seen, and if he does not (his page may be asleep) the next
// in line does. Two at once, or somebody back from a cut line with his old claim: the rule decides, and whoever has lost takes his claim back.
// Whoever walks still has his: the role does not go to the first who comes home. Only the one who has made the room takes it back when his page was
// away for a moment: on a phone he has to leave the game to send somebody the code.
//   A start is a question that everybody has to answer. The maker asks (g: who in which seat, which map and seed), everybody builds that world and
// answers with its sum (k), and only when all sums are here and equal does he give the signal (x) and go. Whoever has answered is bound: until the
// question is taken back or has grown old he answers no other. So two starts with one person in common cannot both come about, and nobody gets
// into a raid that somebody else in it has not agreed to. Whoever does not say for a while that he is ready, or says it and twice does not answer, is
// not asked: he holds up nobody, and waits in the room until they are back. The first word of a raid wipes out the signal, therefore anybody among
// those asked who already walks in this very raid is as good as the signal, once the maker himself says nothing more in the room.
//   "Ready" is said to the maker one knows. If somebody who never had the role takes it from under him, everybody is asked again.
//
// NOTHING that comes in is trusted: read() lets through what can be true, and the rest is as if it had not been said.
import { PROTOCOL, roomName, cleanName, decode } from './codec.js';
import { deadBy } from './room.js';

export const MOST = 4;                                           // people in a room
const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ', DIGITS = '23456789';  // without I L O 0 1: a code is read aloud and typed in
const SAY = 1800, SOON = 600, QUIET = 10000, LOST = 45000;       // ms: what I say is renewed; the same during a start; so silent, he is waited for; so silent, he does not count any more
const CLAIM = 1500, TIE = 1000, CROWD = 1000;                    // ms without a maker before the next in line claims; came at once; a fifth is given to settle
const TAKEN = 1000, SETTLE = 700, FOUND = 4000, JOIN = 12000;    // ms until a new code is free; a room is seen as a whole; there is no such room; there is no line
const AGREE = 8000, BOUND = 15000, ALONE = 3000, NAP = 3000;     // ms for all to answer; an answer binds; the same without the one who asked; without a tick: I have slept
const WAIT = 20000, REGAIN = 10000, ROLE = 1500;                 // ms not ready until the others may go without him; between two times that the role comes back; so long mine, its loss is worth a word
const HAND = 150, VAIN = 4;                                      // ms between the signal and my own first step; so many questions that came to nothing, and I am asked again whether I am ready
const DEAF = 60000, TIMES = 3;                                   // so often without an answer in this time, and the others set off without him
const REFUSED = 3000, NEVER = 20000, TOLD = 12000;               // ms in which the platform takes no word of mine: nobody can see me; without any line since the sheet was opened; that it says who has the role now
const TOP = 9999, LAP = 1 << 16;                                 // the highest claim (from there on the label decides); the numbers of the starts go round
const EVER = -1e12, BEFORE = 5000;                               // here since before I came; ms after which a walker whom I have not seen until then was not
/** Everything that I or the raid (codec.js) may have left in my presence: it goes with the next thing I say. */
const NOTHING = Object.fromEntries('v h n c m s o j d q r mk i g k x y p l f a e w'.split(' ').map((k) => [k, null]));
export const NAMELESS = '同業者';
/** By the room of everybody: who has closed the sheet and has not been heard with his last word yet, which is that nothing of him is left there. */
const going = new WeakMap();

export const isCode = (s) => typeof s === 'string' && /^[A-HJKMNP-Z2-9]{4}$/.test(s);
const int = (v, from, to) => (Number.isInteger(v) && v >= from && v <= to ? v : null);
/** Numbers go round: is a after b? And is it b itself, or one of those shortly before it? */
const newer = (a, b) => { const d = (a - b) & (LAP - 1); return d > 0 && d < LAP / 2; }, stale = (a, b) => ((b - a) & (LAP - 1)) < 8;

export class Lobby {
  /**
   * lobby   the room of everybody; join   (name) => Promise of { room, named } (js/net/room.js)
   * now     () => ms. Never runs backwards, and does not stand still while the device sleeps
   * v, h    version of the game and listPrint(); d   on a phone; name   my call sign, '' without one
   * maps    the ids of all maps in the same order on every page; open   those I may enter; live   the one paid destination
   * tag     (seed) => one short, departure-specific word to spot one save on two seats before paying
   * hash    (g) => App.partyHash(g); start   (go, over) => App.startParty(go, over)
   */
  constructor({ lobby, join, now, rand = Math.random, v, h, d = false, name = '', maps, open, live = '', tag, hash, start }) {
    Object.assign(this, { lobby, join, now, rand, h, maps, live, tag, hash, start });
    going.get(lobby)?.gone();                                    // the sheet is open again: what the old one would wipe out is mine now
    this.v = v + '/' + PROTOCOL;
    this.self = { id: '', n: cleanName(name), d: d ? 1 : 0, q: maps.reduce((q, m, i) => (open.includes(m) ? q | 1 << i : q), 0), mk: 0, r: false, i: null, born: 0, heard: 0, raid: false, no: null };
    this.state = 'list';                                         // list, make or enter (at the door), room, raid, end
    this.note = null;                                            // { what, who: [names] }: what has gone wrong last
    this.map = open[0]; this.turn = 0; this.said = new Map(); this.last = now();
    this.dead = ''; this.met = false; this.opened = now();       // why there is no line any more (deadBy); has there ever been one; since when I ask for it
    this.about = this.heir = '';                                 // the room that the note speaks of, and who has the role after me
    this.clear();
    this.off = lobby.onPeers(() => this.tick(), (e) => { this.dead = deadBy(e); });
  }
  clear() {
    this.room = null; this.named = this.lost = this.moved = false; this.code = ''; this.people = new Map(); this.offRoom = null;      // lost: the platform has closed the room; moved: all of us have gone over into the lobby
    this.top = 0; this.boss = ''; this.known = new Set(); this.deaf = new Map();         // the highest claim ever seen here; who has the role, and who has ever had it; whom a question of mine did not reach, and when
    this.ask = this.ans = this.x = this.y = null;                // my question, the answer that binds me, my signal, my reason
    this.walk = this.orphan = this.crowd = this.found = null;    // how the last walk was; since when: no maker, too many, somebody behind the door
    this.paidTo = '';
    this.built = this.regained = -Infinity;
    this.mine = false; this.led = this.vain = 0; this.mute = null;               // have I made this room; since when is the role mine; questions in vain; since when is every word of mine refused
    Object.assign(this.self, { mk: 0, r: false });               // but not i: whoever comes back must not agree to a number that somebody out there still walks in
  }

  // ------------------------------------------------------------------ reading
  /** What a page says, as far as it can be true. */
  read(d) {
    const o = d !== null && typeof d === 'object' ? d : {}, g = o.g ?? {}, k = o.k ?? {}, y = o.y ?? {}, no = (v) => int(v, 0, LAP - 1), map = (m) => (this.maps.includes(m) ? m : '');
    const list = (l, least, ok) => Array.isArray(l) && l.length >= least && l.length <= MOST && l.every(ok) && new Set(l).size === l.length;
    return {
      same: o.v === this.v && o.h === this.h, n: cleanName(o.n), c: isCode(o.c) ? o.c : '', m: map(o.m), s: int(o.s, 1, MOST), o: o.o === 1,
      j: Number.isFinite(o.j) && o.j >= 0 ? o.j : null, d: o.d === 1 ? 1 : 0, q: int(o.q, 0, 2 ** this.maps.length - 1) ?? 0, r: o.r === 1, mk: int(o.mk, 1, TOP) ?? 0, i: no(o.i),
      g: no(g.i) !== null && map(g.m) && int(g.s, 1, 2 ** 31 - 1) && g.t === (g.m === this.live ? 2 : 1) && list(g.p, 2, (p) => typeof p === 'string') ? g : null,
      k: no(k.i) !== null && int(k.h, 0, 2 ** 32 - 1) !== null ? k : null, x: no(o.x),
      y: no(y.i) !== null && ['deaf', 'world', 'busy', 'twice'].includes(y.w) && list(y.p, 1, (s) => int(s, 0, MOST - 1) !== null) ? y : null,
      raid: typeof o.p === 'string',
    };
  }
  /** Everybody else who is behind this door, as far as I can tell. */
  others(room) { return room.peers().filter((p) => !p.sameTab && p.kind !== 'agent' && typeof p.peer === 'string').map(({ peer, presence }) => ({ peer, presence, d: this.read(presence) })); }

  /** Who is in my room, and what he says. */
  look(t) {
    const me = this.self;
    me.id = (this.room.peers().find((p) => p.sameTab) || {}).peer || ''; me.heard = t;
    for (const p of this.people.values()) p.here = false;
    for (const { peer, presence, d } of this.others(this.room)) {
      // In the lobby there are walkers of other rooms as well: only those I know from before are mine
      if (d.raid ? !this.named && !this.people.has(peer) : d.c !== this.code || !d.same || d.j === null) { if (!d.raid) this.people.delete(peer); continue; }
      let p = this.people.get(peer);
      if (!p) this.people.set(peer, p = { ...d, id: peer, born: d.raid && t - me.born < BEFORE ? EVER : t, word: null, heard: t, idle: t, ...(d.raid && { mk: null }) });       // mk null: a walker of whom I do not know whether he is the maker
      else if (!d.raid) { if (p.raid || (p.r && !d.r) || (p.mk && !d.mk)) p.idle = t; Object.assign(p, d); }        // idle: since when he is here and not ready
      p.here = true; p.raid = d.raid; p.no = d.raid ? (decode({ f: presence.f }).follow || {}).raid : null;     // no: the raid he walks in
      const word = d.raid ? presence.p : d.j;
      if (word !== p.word) {
        p.word = word; p.heard = t;
        // The quickest of his words says best when he came; one far off means that he has come anew
        const born = t - word * 1000;
        if (!d.raid && (born < p.born || born > p.born + 5000)) p.born = born;
      }
      if (d.raid) continue;
      this.top = Math.max(this.top, d.mk);
    }
    for (const [id, p] of this.people) if (!p.here && t - p.heard > LOST) this.people.delete(id);
  }

  // ------------------------------------------------------------------ who is who
  /** Everybody who counts, whoever came first in front. When the others came I know only as well as their words are quick, so those who came within
   *  a second of each other go by their labels, which are the same on every page. Too many for too long: then they do so within some seconds. */
  crew(t) {
    const tie = this.crowd !== null && t - this.crowd > 4 * CROWD ? 5 * TIE : TIE, out = [];
    const l = [this.self, ...[...this.people.values()].filter((p) => p.here && t - p.heard < LOST)].sort((a, b) => a.born - b.born);
    for (let i = 0, j; i < l.length; i = j) {
      for (j = i + 1; j < l.length && l[j].born - l[j - 1].born < tie;) j++;
      out.push(...l.slice(i, j).sort((a, b) => (a.id < b.id ? -1 : 1)));
    }
    return out;
  }
  maker(crew) { return crew.reduce((b, p) => (p.mk && (!b || p.mk > b.mk || (p.mk === b.mk && p.id < b.id)) ? p : b), null); }
  /** The people as they are shown, the maker in front: so two who came almost a second apart see the same list, whichever of them each page takes for the
   *  first. And no more than there are places: a fifth has only not gone yet, and nobody waits for him or asks him. */
  shown(crew) { const lead = this.maker(crew); return (lead ? [lead, ...crew.filter((p) => p !== lead)] : crew).slice(0, MOST); }
  /** Whom nobody has to wait for as long as anybody else is ready: not ready for so long. */
  rest(t, crew) { const others = this.shown(crew).filter((p) => p !== this.self && !p.raid); return others.some((p) => p.r) ? others.filter((p) => !p.r && t - p.idle > WAIT) : []; }
  /** How somebody is called here: by his call sign, or by his place. */
  called(p, crew) { return (p && p.n) || NAMELESS + (this.shown(crew).indexOf(p) + 1 || ''); }
  opens(p, map) { return !!(p.q >> this.maps.indexOf(map) & 1); }

  // ------------------------------------------------------------------ what I do
  /** A room of my own. */
  create(map) { if (this.state === 'list') { if (this.opens(this.self, map)) this.map = map; this.knock('make', this.newCode()); } }
  enter(code) {
    if (this.state !== 'list') return;
    if (!isCode(code)) { this.note = { what: 'code' }; return; }
    this.knock('enter', code);
  }
  /** A letter in front and a digit behind it: so no code is ever a word. */
  newCode() { return [LETTERS, DIGITS, LETTERS, LETTERS].map((l) => l[Math.floor(this.rand() * l.length)]).join(''); }
  knock(how, code) {
    const turn = ++this.turn, said = this.others(this.lobby).filter(({ d }) => d.c === code);
    this.clear(); this.state = how; this.code = this.about = code; this.note = null; this.since = this.now();
    if (how === 'enter' && said.length && !said.some(({ d }) => d.same)) { this.leave('version'); return; }
    // A room whose maker speaks in the lobby itself is there and nowhere else
    const there = said.some(({ d }) => d.same && d.j !== null) ? Promise.resolve({ room: this.lobby, named: false }) : this.join(roomName(code));
    there.then(({ room, named }) => {
      if (turn !== this.turn || this.state === 'end') { if (named) hush(room.leave()); return; }                  // I have gone away meanwhile
      this.room = room; this.named = named; this.since = this.now();
      if (named) this.offRoom = room.onPeers(() => this.tick(), () => { if (this.room === room) this.lost = true; });
      this.tick();
    }, () => { if (turn === this.turn) this.leave('line'); });
  }
  /** Out of the room, or away from its door. why: what the list has to say about it. Not during a walk: then the room is the raid's. */
  leave(why = '') {
    if (this.state === 'raid' || this.state === 'end') return;
    const { room, named, offRoom } = this;
    this.turn++; this.clear(); this.state = 'list'; this.since = this.now(); this.note = why ? { what: why } : null;
    if (offRoom) offRoom();
    if (room && named) { this.said.delete(room); hush(room.leave()); }
    this.speak(this.now());
  }
  /** The sheet is closed: I am nowhere any more. Refused, that is said again whenever anybody else says something: else my room would stand in the list for as long as this page lives. */
  end() {
    if (this.state === 'raid' || this.state === 'end') return;
    this.leave(); this.state = 'end'; going.set(this.lobby, this); this.say(this.lobby, {}, this.now());
  }
  /** And nobody has to hear that from me any more. */
  gone() { this.off(); if (going.get(this.lobby) === this) going.delete(this.lobby); }
  ready(on) {
    if (this.state !== 'room' || this.ans) return;
    this.paidTo = on && this.map === this.live ? this.boss : '';
    this.self.r = !!on; this.note = null; this.speak(this.now());
  }
  /** Where to: only the maker's choice counts, and only among what is open to him. */
  pick(map) { if (this.state === 'room' && this.self.mk && !this.ask && this.opens(this.self, map)) { this.map = map; this.speak(this.now()); } }
  rename(name) { this.self.n = cleanName(name); this.speak(this.now()); }

  /** The maker's question to everybody here. without: whom I do not ask once more (fail) */
  go(without = []) {
    const t = this.now(), me = this.self, all = this.state === 'room' ? this.crew(t) : [], crew = all.filter((p) => !without.includes(p.id));
    if (!crew.length || !['go', 'rest'].includes(this.step(t, crew).what)) return false;
    // A number that nobody here can take for an old one, and not that of a raid in which somebody is still out
    let i = all.reduce((n, o) => (o.i !== null && (n === null || newer(o.i, n)) ? o.i : n), null) ?? 0;
    do i = (i + 1) % LAP; while (all.some((o) => o.no === (i & 63) || (o.i !== null && stale(i, o.i))));
    // The first seat moves the enemies: a PC or tablet rather than a phone, which darkens and changes to other apps
    const rest = this.rest(t, crew), p = this.shown(crew).filter((o) => !o.raid && (o === me || (o.r && !rest.includes(o)))).sort((a, b) => a.d - b.d || (b === me) - (a === me)).map((o) => o.id);
    const live = this.map === this.live;
    // The maker holds the ticket and must start first. A faster device can still take over in the raid.
    if (live) p.unshift(...p.splice(p.indexOf(me.id), 1));
    this.ask = { g: { i, m: this.map, s: 1 + Math.floor(this.rand() * (2 ** 31 - 1)), p, t: live ? 2 : 1 }, until: t + AGREE };
    me.r = true; this.y = this.note = null;
    this.speak(t);
    return true;
  }

  // ------------------------------------------------------------------ a few times a second, and whenever somebody has said something
  tick() {
    const t = this.now(), gap = t - this.last;
    this.last = t;
    if (this.state === 'end') { if (going.get(this.lobby) === this) this.say(this.lobby, {}, t); return; }
    this.met ||= this.lobby.connected();
    if (this.lost && this.state !== 'raid') { this.leave('line'); return; }      // after a cut it could not get me back in: whoever wants to can enter again
    // It was I who has slept, not they who were silent
    if (gap > NAP) { for (const p of this.people.values()) { p.heard += gap; p.idle += gap; } this.orphan = this.crowd = this.mute = null; }
    // The line is there, but takes nothing from me: nobody can see me, and nobody will come
    if (this.mute !== null && !(this.room || this.lobby).connected()) this.mute = null;
    if (this.mute !== null && t - this.mute > REFUSED && ['make', 'enter', 'room'].includes(this.state)) { this.leave('line'); return; }
    // 「…もう出撃した」, 「…満員」, 「見つからない」 (whoever has made it was in the other app, sending the code): until one can go in there (what stands in the list in the first moments is older than that)
    if (this.state === 'list' && this.note && t - this.since > FOUND && ['out', 'full', 'none'].includes(this.note.what) && this.rooms().some((r) => r.code === this.about && r.state === 'open')) this.note = null;
    if (this.state === 'make' || this.state === 'enter') this.door(t);
    if (this.state === 'room' || this.state === 'raid') this.look(t);
    if (this.state === 'room' && this.self.id) this.meet(t);
    this.speak(t);
  }

  /** Is the new code free? Is there anybody behind this one? */
  door(t) {
    const late = t - this.since;
    if (!this.room) { if (late > JOIN) this.leave('line'); return; }
    const all = this.others(this.room), said = all.filter(({ d }) => d.c === this.code), mine = said.filter(({ d }) => d.j !== null), away = this.named ? all.filter(({ d }) => d.raid).length : 0;
    if (this.state === 'make') {
      if (this.named ? all.length : said.length) { this.leave(); this.knock('make', this.newCode()); } else if (late > TAKEN) this.settle(t, 1);
      return;
    }
    if (!said.length && !away) { if (this.moved && late > SETTLE) this.settle(t, 0); else if (late > FOUND) this.leave('none'); return; }
    this.found ??= t;
    if (t - this.found < SETTLE) return;                         // not all of them are seen at once
    // Only the maker's entry in the lobby, and nobody in here: they have a room of their own, and it was this page that did not get into it
    if (!mine.length) this.leave(away ? 'out' : 'line'); else if (!mine.some(({ d }) => d.same)) this.leave('version');
    else if (mine.length + away >= MOST) this.leave('full'); else this.settle(t, 0);
  }
  settle(t, mk) { this.state = 'room'; this.self.born = t; this.self.mk = this.top = mk; this.mine = !!mk; this.led = t; }

  meet(t) {
    const me = this.self, { code } = this;
    // Somebody is at home in the lobby with our code, and that is where everybody who comes now will go. All of us see it, and all of us move there,
    // whether he is still there or not: so his word can call us away once, but not drive us apart
    if (this.named && !this.ask && !this.ans && this.others(this.lobby).some(({ d }) => d.c === code && d.same && d.j !== null)) { this.leave(); this.knock('enter', code); this.moved = true; return; }
    let crew = this.crew(t);
    if (crew.length <= MOST) this.crowd = null;
    else { this.crowd ??= t; if (t - this.crowd > CROWD && crew.indexOf(me) >= MOST) { this.leave('full'); return; } }

    let lead = this.maker(crew);
    if (lead && lead.id !== this.boss) {
      const old = this.boss === me.id ? me : this.people.get(this.boss);
      if (lead !== me && old && !this.known.has(lead.id) && (old === me || (old.here && !old.raid && t - old.heard < QUIET)) && !this.ans) me.r = false;
      if (this.paidTo && this.paidTo !== lead.id && !this.ans) me.r = false;
      this.boss = lead.id; this.known.add(lead.id);
    }
    if (lead && lead !== me) {
      // Four are asked to go, and I am none of them: two of us came for the last place, and the maker has seen the other one first
      if (lead.g && !lead.raid && lead.g.p.length === MOST && !lead.g.p.includes(me.id)) { this.leave('full'); return; }
      if (!this.ans && !lead.raid && (lead.m === this.live || this.map === this.live) && this.map !== lead.m) {
        me.r = false; this.paidTo = '';
      }
      if (lead.m && !lead.raid && this.opens(me, lead.m)) this.map = lead.m;     // should I become the maker, it stays with his map
      if (me.mk && this.mine && !lead.raid && !lead.g && !this.ask && !this.ans && t - this.regained > REGAIN) { this.regained = this.led = t; me.mk = this.top = Math.min(this.top + 1, TOP); lead = this.maker(crew); }
      if (lead !== me) { if (me.mk && t - this.led > ROLE) { this.note = { what: 'role', mine: false, who: [this.called(lead, crew)] }; this.heir = lead.id; this.led = t; } me.mk = 0; }
    }
    if (lead || !this.room.connected() || crew.some((p) => p.mk === null)) this.orphan = null;
    else {
      this.orphan ??= t;
      const line = crew.filter((p) => !p.raid && t - p.heard < QUIET);
      if (t - this.orphan > CLAIM * (1 + line.indexOf(me))) { me.mk = this.top = Math.min(this.top + 1, TOP); this.led = t; lead = me; }
    }

    if (this.note && this.note.what === 'role' && lead && (lead.id !== this.heir || t - this.led > TOLD)) this.note = null;

    if (this.ask && this.x === null && lead !== me) { this.ask = this.ans = null; me.r = false; }       // somebody else has the say now, and may have other plans
    if (this.ans) { this.judge(t, crew); return; }
    const g = this.ask ? this.ask.g : lead && lead !== me && !lead.raid && me.r ? lead.g : null;
    if (!g) return;
    if (!this.ask && (g.m === this.live || this.paidTo) &&
        (g.m !== this.live || lead.m !== g.m || g.p[0] !== lead.id || this.paidTo !== lead.id)) return;
    const mine = this.ask || (g.p.includes(me.id) && g.p.includes(lead.id) && this.opens(me, g.m) && (me.i === null || !stale(g.i, me.i)));
    if (mine && t - this.built > 1000) this.answer(g, lead.id);  // building a world takes a while: nobody can make me do it all the time
  }

  /** Builds the world that was asked for and says its sum. From now on I am bound. */
  answer(g, from) {
    let h = 0, tag;
    try {
      h = this.hash({ map: g.m, seed: g.s, party: g.p.length, trial: g.t === 1, ...(g.t === 2 && { seat: g.p.indexOf(this.self.id) }) });
      if (g.t === 2 && h) tag = this.tag(g.s);
    } catch (e) { console.error('[lobby]', e); }
    this.built = this.now(); this.self.i = g.i; this.note = null;
    this.ans = { g, from, h: h >>> 0, tag, b: h === null || (g.t === 2 && !tag), until: this.built + BOUND };         // null: my page cannot begin just now
  }

  /** What has become of the question that I have answered? */
  judge(t, crew) {
    const { g, from, h, b } = this.ans, who = g.p.map((id) => this.people.get(id)), me = g.p.indexOf(this.self.id);
    if (from === this.self.id) {
      if (this.x === g.i) { if (t - this.signed >= HAND) this.begin(); return; }   // the signal is given, whatever happens now
      const seats = (bad) => who.flatMap((p, s) => (s !== me && bad(p) ? [s] : [])), mute = (p) => !p || !p.k || p.k.i !== g.i;
      const left = seats((p) => !p || !p.here || p.raid || !p.r), late = seats(mute), stuck = b ? [me] : seats((p) => !mute(p) && p.k.b === 1);
      if (stuck.length) this.fail('busy', stuck, crew);
      // Too old, and it does not matter that all the answers are here by now: I have slept, and they have been told long ago
      else if (left.length || t > this.ask.until) this.fail('deaf', left.length ? left : late.length ? late : [me], crew);
      else if (!late.length) {
        const odd = seats((p) => p.k.h !== h);
        if (odd.length) this.fail('world', odd, crew);
        else if (g.t === 2) {
          const tags = who.map((p, i) => i === me ? this.ans.tag : p.k.u);
          const twice = tags.flatMap((s, i) => typeof s !== 'string' || !/^[a-z0-9]{1,7}$/.test(s) || tags.indexOf(s) !== tags.lastIndexOf(s) ? [i] : []);
          if (twice.length) this.fail('twice', twice, crew);
          else this.begin();
        } else this.sign(t, g.i);
      }
      return;
    }
    const lead = this.people.get(from), gone = !lead || !lead.here || lead.raid;
    // For a paid crossing only the maker's actual raid is a signal. A spoken promise or another guest cannot open the gate.
    const started = g.t === 2 ? lead?.here && lead.raid && lead.no === (g.i & 63)
      : gone || t - lead.heard > 2 * SOON ? who.some((p) => p && p.here && p.raid && p.no === (g.i & 63)) : lead.x === g.i;
    if (started) { this.begin(); return; }
    if (gone) this.ans.until = Math.min(this.ans.until, t + ALONE);              // perhaps the others know more
    if (!gone && !(lead.g && lead.g.i === g.i)) { const y = lead.y && lead.y.i === g.i ? lead.y : null; this.told(y ? y.w : 'off', y ? y.p : [], g, crew); }
    else if (t > this.ans.until) this.told('deaf', [g.p.indexOf(from)], g, crew);
  }
  fail(what, seats, crew) {
    const { g } = this.ask, t = this.now(), mute = what === 'deaf' ? seats.map((s) => g.p[s]).filter((id) => id !== this.self.id) : [];
    for (const id of mute) this.deaf.set(id, [...(this.deaf.get(id) || []).filter((at) => t - at < DEAF), t].slice(-TIMES));
    this.y = { i: g.i, w: what, p: seats }; this.told(what, seats, g, crew);
    // It is always the same one, whether his line is bad or his page is not honest: he has had his chances, and the others need not press once more
    if (mute.length && mute.every((id) => this.deaf.get(id).length >= TIMES)) this.go(mute);
  }
  told(what, seats, g, crew) {
    // My own question said that I am ready; I may want something else now. And nobody can hold me here with one question after the other
    if (this.ask || ++this.vain >= VAIN) { this.self.r = false; this.vain = 0; }
    this.ask = this.ans = null;
    this.note = { what, mine: seats.includes(g.p.indexOf(this.self.id)), who: seats.filter((s) => g.p[s] && g.p[s] !== this.self.id).map((s) => this.called(this.people.get(g.p[s]), crew)) };
  }

  /** The signal. I go a moment later than I say so: the first picture of a raid keeps a phone busy for a second or two, and the word might wait as long. */
  sign(t, i) { this.x = i; this.signed = t; this.speak(t); }
  /** Off, all of us. From here on the room belongs to the raid. */
  begin() {
    const { g } = this.ans, me = this.self;
    const names = g.p.map((id, s) => (id === me.id ? me.n : (this.people.get(id) || {}).n) || NAMELESS + (s + 1));
    this.state = 'raid'; this.ask = this.ans = this.x = this.y = this.note = this.walk = null; me.r = false; this.vain = 0;
    let ok = false;
    try { ok = this.start({ room: this.room, seats: [...g.p], me: g.p.indexOf(me.id), names, raid: g.i & 63, map: g.m, seed: g.s, trial: g.t === 1 }, (walk) => this.back(walk)) === true; } catch (e) { console.error('[lobby]', e); }
    if (!ok && this.state === 'raid') { this.state = 'room'; this.note = { what: 'busy' }; this.speak(this.now()); }
  }
  /** The walk is over, and the room is mine again. */
  back(walk) {
    if (this.state !== 'raid') return;
    this.state = 'room'; this.walk = walk; this.said.delete(this.room);
    this.mute = null;                                            // whether the platform takes my words shows now: during the walk nothing was said here, and a word refused before it is no longer refused
    this.tick();
  }

  // ------------------------------------------------------------------ speaking
  speak(t) {
    if (this.state === 'raid' || this.state === 'end') return;
    const { self: me, code, ans } = this, here = this.state === 'room', who = { v: this.v, h: this.h, n: me.n };
    const hall = here && me.mk ? { ...who, c: code, m: this.map, s: Math.min(MOST, this.crew(t).length), o: this.ask || this.x !== null ? 0 : 1 } : who;
    if (!here) { this.say(this.lobby, hall, t); return; }
    const mine = {
      ...who, c: code, d: me.d, q: me.q, r: me.r ? 1 : 0, i: me.i, ...(me.mk && { mk: me.mk, m: this.map }),
      g: this.ask && this.ask.g, k: ans && { i: ans.g.i, h: ans.h, ...(ans.b && { b: 1 }), ...(ans.tag && { u: ans.tag }) }, x: this.x, y: this.y,
    };
    if (this.named) this.say(this.lobby, hall, t);
    this.say(this.room, this.named ? mine : { ...hall, ...mine }, t, Math.round((t - me.born) / 100) / 10);
  }
  /** Everything I have to say in a room, whenever it has changed, and again and again: a word may get lost. */
  say(room, what, t, j = null) {
    const text = JSON.stringify(what), was = this.said.get(room);
    if (was && was.text === text && t - was.t < (this.ask || this.ans ? SOON : SAY)) return;
    this.said.set(room, { text, t });
    const counts = () => room === (this.room || this.lobby), bye = this.state === 'end';      // where the others look for me; my last word
    hush((async () => { await room.presence({ ...NOTHING, ...what, j }); if (bye) this.gone(); else if (counts()) this.mute = null; })(), () => { this.said.delete(room); if (counts()) this.mute ??= this.now(); });
  }

  // ------------------------------------------------------------------ what the screen has to know
  /** What this page is waiting for: { what, who: [names] }, the first thing first. */
  step(t, crew) {
    const me = this.self, lead = this.maker(crew), others = this.shown(crew).filter((p) => p !== me && !p.raid), say = (what, who = []) => ({ what, who: who.map((p) => this.called(p, crew)) });
    const quiet = (l) => l.filter((p) => t - p.heard >= QUIET), idle = (l) => l.filter((p) => p !== lead && !p.r), busy = idle(others);
    if (!this.room.connected()) return say('line');
    if (this.ask || this.ans) return say('asking');
    if (!lead) return say(crew.some((p) => p.raid) ? 'back' : 'maker', crew.filter((p) => p.raid));
    if (lead === me) {
      if (!others.length) { const out = crew.filter((p) => p.raid); return say(out.length ? 'back' : 'alone', out); }
      const rest = this.rest(t, crew), here = others.filter((p) => !rest.includes(p)), shut = here.filter((p) => !this.opens(p, this.map));
      return shut.length ? say('shut', shut) : quiet(here).length ? say('quiet', quiet(here)) : idle(here).length ? say('busy', idle(here)) : rest.length ? say('rest', rest) : say('go');
    }
    if (lead.m && !lead.raid && !this.opens(me, lead.m)) return say('closed', [lead]);
    if (!me.r) return say('ready');
    return lead.raid ? say('back', [lead]) : quiet([lead]).length ? say('quiet', [lead]) : busy.length ? say('busy', busy) : say('signal', [lead]);
  }

  /** The rooms that are announced in the lobby: open ones first, and in an order that does not jump. */
  rooms() {
    const ORDER = ['open', 'full', 'out', 'version'], l = new Map();
    for (const { d } of this.others(this.lobby)) {
      const old = l.get(d.c);
      if (!d.c || d.s === null || d.raid || (old && old.people >= d.s)) continue;
      l.set(d.c, { code: d.c, name: d.n, map: d.m, people: d.s, state: !d.same ? 'version' : !d.o ? 'out' : d.s >= MOST ? 'full' : 'open' });
    }
    return [...l.values()].sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || (a.code < b.code ? -1 : 1));
  }

  view() {
    const t = this.now(), { state, code, note, walk, self: me } = this, line = this.dead || ((this.room || this.lobby).connected() ? 'ok' : this.met ? 'cut' : t - this.opened > NEVER ? 'never' : 'wait');
    if (state !== 'room') return { state, code, note, about: this.about, line, rooms: state === 'list' ? this.rooms() : [] };
    const crew = this.crew(t), lead = this.maker(crew), map = lead === me ? this.map : (lead && lead.m) || '';
    return {
      state, code, note, walk, line, map, lead: lead === me, maker: lead ? this.called(lead, crew) : '', ready: me.r, step: this.step(t, crew),
      places: this.shown(crew).map((p) => ({
        name: this.called(p, crew), me: p === me, lead: p === lead, phone: !!p.d, shut: !p.raid && !!map && !this.opens(p, map),
        state: p.raid ? 'raid' : t - p.heard >= QUIET ? 'quiet' : p === lead ? 'lead' : p.r ? 'ready' : 'busy',
      })),
    };
  }
}
/** What the platform refuses is said again later, or nobody needs it any more. */
function hush(promise, then = () => {}) { Promise.resolve(promise).catch(then); }
