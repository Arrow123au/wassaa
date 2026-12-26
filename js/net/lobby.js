// Meeting before a raid together (docs/SYSTEMS.md §18): which rooms are open, who is in mine, who is ready, who says where to, and that all start the
// same raid at the same moment. No DOM, no timer, no clock and nothing of the game in here: js/ui/coopui.js calls tick() a few times a second and
// draws view(), tests/lobby.test.mjs does the same by hand.
//
// There are no messages, only states. Every page has one object (its presence), and the others see it late, unevenly, and not every state of it. So
// nothing here waits for a message: every tick looks at what stands there now and says what follows from it, and whoever has missed something is
// right again at the next look. What stands where:
//
//   in the lobby, the room of everybody    v h n    version, catalogue, call sign: of whoever has the sheet open
//                                          c s o m t  code, people, open, map, mode (1: 試し歩き, 0: 本番) of the maker of a room. The list of open
//                                                   rooms is made of these
//   in the room                            v h n c  as above
//                                          j        seconds since he came, renewed all the time: he is there, and this is who was here first.
//                                                   Whoever says my code and this and plays the same version is in my room
//                                          d q b    on a phone, the maps open to him, his sheet is put aside (he is at home, and nobody takes him along)
//                                          r m      ready (1: for a 試し歩き, 2: for a 本番), and for which map
//                                          mk m t u his claim to be the maker, and the maker's map, mode and (本番 only) forecast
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
//   And it is said to one map and one mode, those that the maker showed at that moment. The word names both: so his page does not count it for anything
// else, not even in the moment before mine has seen that he has changed his mind; and mine answers no question but one for exactly these.
//   In a 本番 there is something to lose. Before anybody counts as ready, and before the maker's question goes out, his own page asks everything that a
// raid alone would ask first (check), and that answer holds as long as map, mode, maker and the save stay what they were. Whoever has put the sheet
// aside stays in the room, but is not ready, and no signal reaches him.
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
const SEEDS = 2 ** 32 - 1;                                       // the seed of the next real raid has 32 bits (nextRaidSeed in js/game/intel.js), and the forecast is true for no other
const EVER = -1e12, BEFORE = 5000;                               // here since before I came; ms after which a walker whom I have not seen until then was not
/** Everything that I or the raid (codec.js) may have left in my presence: it goes with the next thing I say. */
const NOTHING = Object.fromEntries('v h n c m t s o j d q r b mk u i g k x y p l f a e w solo'.split(' ').map((k) => [k, null]));
export const NAMELESS = '同業者';
/** By the room of everybody: who has closed the sheet and has not been heard with his last word yet, which is that nothing of him is left there. */
const going = new WeakMap();

export const isCode = (s) => typeof s === 'string' && /^[A-HJKMNP-Z2-9]{4}$/.test(s);
/**
 * What was typed, in wide letters or small ones; or the whole invitation, as a phone pastes it: its last words are 「コード」 and the code. The link to the game may
 * stand beside it, and an address is full of what looks like one. Of several invitations the last one counts.
 */
export function codeIn(text) {
  const t = text.normalize('NFKC').toUpperCase(), last = (s, re) => [...s.matchAll(re)].at(-1);
  const said = last(t, /コード[\s:「]*([A-Z])\s*(\d)\s*([A-Z])\s*([A-Z])/g) || last(t.replace(/HTTPS?:\/\/[!-~]+|[A-Z\d.-]+\.[A-Z]{2,}\/[!-~]*/g, ' '), /([A-Z])(\d)([A-Z])([A-Z])/g);
  return said ? said.slice(1).join('') : t.replace(/[\s-]/g, '');
}
const int = (v, from, to) => (Number.isInteger(v) && v >= from && v <= to ? v : null);
/** Numbers go round: is a after b? And is it b itself, or one of those shortly before it? */
const newer = (a, b) => { const d = (a - b) & (LAP - 1); return d > 0 && d < LAP / 2; }, stale = (a, b) => ((b - a) & (LAP - 1)) < 8;

export class Lobby {
  /**
   * lobby   the room of everybody; join   (name) => Promise of { room, named } (js/net/room.js)
   * now     () => ms. Never runs backwards, and does not stand still while the device sleeps
   * v, h    version of the game and listPrint(); d   on a phone; name   my call sign, '' without one
   * maps    the ids of all maps, in the same order on every page; open   those of them that I may enter
   * hash    (g) => App.partyHash(g); start   (go, over) => App.startParty(go, over)
   * For a 本番: seed   (map) => App.partySeed(map), { seed, near } of my own next raid there; sky   (map) => its forecast, [weather, weather, 1: certain]
   * may     (map, lead) => App.readyForRaid(map, lead), a promise that is kept at some time: can I set out, giving the signal or following it? true: yes, false: I do not want to, anything else: it
   *         cannot be now, and nobody has told me. mark   () => the copy of the save that counts, null while one has to be chosen
   */
  constructor({ lobby, join, now, rand = Math.random, v, h, d = false, name = '', maps, real = [], open, hash, start, seed, sky, may, mark }) {
    Object.assign(this, { lobby, join, now, rand, h, maps, real, hash, start, seed, sky, may, mark });      // real: those of the maps that nobody can try out (試し歩き)
    going.get(lobby)?.gone();                                    // the sheet is open again: what the old one would wipe out is mine now
    this.v = v + '/' + PROTOCOL;
    this.self = { id: '', n: cleanName(name), d: d ? 1 : 0, q: 0, b: false, mk: 0, r: 0, m: '', i: null, born: 0, heard: 0, raid: false, no: null };
    this.state = 'list';                                         // list, make or enter (at the door), room, raid, end
    this.note = null;                                            // { what, who: [names] }: what has gone wrong last
    this.map = ''; this.trial = true;                            // where to and how, if I were the maker
    this.turn = 0; this.said = new Map(); this.last = now();
    this.dead = ''; this.met = false; this.opened = now();       // why there is no line any more (deadBy); has there ever been one; since when I ask for it
    this.about = this.heir = '';                                 // the room that the note speaks of, and who has the role after me
    this.clear(); this.allow(open);
    this.off = lobby.onPeers(() => this.tick(), (e) => { this.dead = deadBy(e); });
  }
  clear() {
    this.room = null; this.named = this.lost = this.moved = false; this.code = ''; this.people = new Map(); this.offRoom = null;      // lost: the platform has closed the room; moved: all of us have gone over into the lobby
    this.top = 0; this.boss = ''; this.known = new Set(); this.deaf = new Map();         // the highest claim ever seen here; who has the role, and who has ever had it; whom a question of mine did not reach, and when
    this.aim = { m: '', t: 1 };                                  // what the maker shows now, as far as I know: map and mode
    this.ask = this.ans = this.x = this.y = null;                // my question, the answer that binds me, my signal, my reason
    this.test = this.held = this.outlook = null;                 // what my own page is asking me; the save for which I have said yes; my forecast, for the others
    this.walk = this.orphan = this.crowd = this.found = null;    // how the last walk was; since when: no maker, too many, somebody behind the door
    this.built = this.regained = -Infinity;
    this.mine = false; this.led = this.vain = 0; this.mute = null;               // have I made this room; since when is the role mine; questions in vain; since when is every word of mine refused
    Object.assign(this.self, { mk: 0, r: 0, m: '' });            // but not i: whoever comes back must not agree to a number that somebody out there still walks in
  }

  // ------------------------------------------------------------------ reading
  /** What a page says, as far as it can be true. */
  read(d) {
    const o = d !== null && typeof d === 'object' ? d : {}, g = o.g ?? {}, k = o.k ?? {}, y = o.y ?? {}, no = (v) => int(v, 0, LAP - 1), map = (m) => (this.maps.includes(m) ? m : '');
    const can = (m, t) => t !== 1 || !this.real.includes(m), t = o.t === 0 || (o.t !== 1 && o.r === 2) ? 0 : 1;       // nobody can walk there for a trial; whoever is only ready says the mode by that
    const list = (l, least, ok) => Array.isArray(l) && l.length >= least && l.length <= MOST && l.every(ok) && new Set(l).size === l.length;
    return {
      same: o.v === this.v && o.h === this.h, n: cleanName(o.n), c: isCode(o.c) ? o.c : '', m: can(o.m, t) ? map(o.m) : '', t: o.t === 0 ? 0 : 1, s: int(o.s, 1, MOST), o: o.o === 1,
      j: Number.isFinite(o.j) && o.j >= 0 ? o.j : null, d: o.d === 1 ? 1 : 0, q: int(o.q, 0, 2 ** this.maps.length - 1) ?? 0, r: int(o.r, 0, 2) ?? 0, b: o.b === 1, mk: int(o.mk, 1, TOP) ?? 0, i: no(o.i),
      u: Array.isArray(o.u) && o.u.length === 3 && o.u.every((v, i) => int(v, 0, i < 2 ? 9 : 1) !== null) ? o.u : null,
      g: no(g.i) !== null && map(g.m) && can(g.m, g.t) && int(g.s, 1, SEEDS) && (g.t === 0 ? g.n === undefined || g.n === 1 : g.t === 1 && g.n === undefined) && list(g.p, 2, (p) => typeof p === 'string') ? g : null,
      k: no(k.i) !== null && int(k.h, 0, 2 ** 32 - 1) !== null ? k : null, x: no(o.x),
      y: no(y.i) !== null && ['deaf', 'world', 'busy'].includes(y.w) && list(y.p, 1, (s) => int(s, 0, MOST - 1) !== null) ? y : null,
      raid: typeof o.p === 'string' || o.solo === 1, solo: typeof o.p !== 'string' && o.solo === 1,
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
      else if (!d.raid) { if (p.raid || (this.set(p) && !this.set(d)) || (p.mk && !d.mk)) p.idle = t; Object.assign(p, d); }        // idle: since when he is here and not ready
      p.here = true; p.raid = d.raid; p.no = d.raid ? (decode({ f: presence.f }).follow || {}).raid : null;     // no: the raid he walks in
      if (d.solo) { p.heard = t; p.mk = 0; }                       // his line was gone for too long, and he plays on alone (link.js): he will be back, but he says nothing until then, and as the maker nobody waits for him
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
  rest(t, crew) { const others = this.shown(crew).filter((p) => p !== this.self && !p.raid); return others.some((p) => this.set(p)) ? others.filter((p) => !this.set(p) && t - p.idle > WAIT) : []; }
  /** Is he ready, and for exactly what the maker shows now? */
  set(p) { return p.r === 2 - this.aim.t && p.m === this.aim.m; }
  /** How somebody is called here: by his call sign, or by his place. */
  called(p, crew) { return (p && p.n) || NAMELESS + (this.shown(crew).indexOf(p) + 1 || ''); }
  opens(p, map) { return !!(p.q >> this.maps.indexOf(map) & 1); }
  /** What the maker shows now. If it is something else than before, nobody is ready for it yet, I am not either, and everybody gets his time once more (rest). */
  turnTo(t, m, trial) {
    const { aim, self: me } = this;
    if (m === aim.m && trial === aim.t) return;
    if (me.r || (this.test && !me.mk)) this.note = { what: 'turn', map: aim.m, trial: !!aim.t };
    this.aim = { m, t: trial }; me.r = 0; this.test = this.outlook = null;
    for (const p of this.people.values()) p.idle = t;
  }

  // ------------------------------------------------------------------ what I do
  /** The maps that I may enter; after a raid there may be more of them. */
  allow(open) {
    this.self.q = this.maps.reduce((q, m, i) => (open.includes(m) ? q | 1 << i : q), 0);
    if (!open.includes(this.map) || (this.trial && this.real.includes(this.map))) this.map = open[0];
  }
  /** A room of my own. */
  create(map, trial = true) { if (this.state === 'list') { if (this.opens(this.self, map)) this.map = map; this.trial = !!trial; if (trial && this.real.includes(this.map)) this.map = this.maps[0]; this.knock('make', this.newCode()); } }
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
  /**
   * For what the maker shows now, and only as long as there is one. map, trial: what stood on the screen when he pressed. If that is not true any more, he
   * has not said it to this. For a 本番 my own page is asked first.
   */
  ready(on, map = this.aim.m, trial = !!this.aim.t) {
    const me = this.self, { aim } = this, t = this.now(), yes = () => { me.r = 2 - aim.t; me.m = aim.m; };
    if (this.state !== 'room' || me.b || this.ans || me.mk || (on && (this.test || !aim.m || !this.maker(this.crew(t))))) return;
    this.note = null;
    if (!on) { me.r = 0; this.test = null; } else if (map !== aim.m || trial !== !!aim.t) this.note = { what: 'turn', map, trial }; else if (aim.t) yes(); else if (!me.r) this.check(yes);
    this.speak(t);
  }
  /**
   * Can I set out for real? That may take a while, for he may have to answer something (App.readyForRaid). His yes is one to what the maker shows now: if
   * that changes before it is here, it was for nothing (turnTo). And it counts for the save that is there when it comes, for the one in the cloud may have
   * been waited for.
   */
  check(then) {
    const mine = this.test = {};
    (async () => this.may(this.aim.m, !!this.self.mk))().catch((e) => { console.error('[lobby]', e); }).then((ok) => {
      if (this.test !== mine) return;
      this.test = null;
      if (ok === true) { this.held = this.mark(); if (this.held === null) this.note = { what: 'save' }; else then(); } else if (ok !== false) this.note = { what: 'busy' };
      this.tick();
    });
  }
  /** Where to, and whether for real: only the maker's choice counts, and of the maps only one that is open to him. */
  pick(map, trial = this.trial) {
    if (this.state !== 'room' || !this.self.mk || this.ask || !this.opens(this.self, map) || (trial && this.real.includes(map))) return;
    const t = this.now();
    if (map !== this.map || !!trial !== this.trial) this.note = null;      // why it did not work before says nothing about another destination
    this.map = map; this.trial = !!trial; this.turnTo(t, map, trial ? 1 : 0); this.speak(t);
  }
  /**
   * My sheet is put aside, or is there again. Without it I am in the room, but not ready; what I have asked is taken back, and what I have answered was a no.
   * Returns whether that could be: not in the moment after my own signal, which the others have heard already.
   */
  aside(on) {
    const me = this.self;
    if (on && this.x !== null) return false;
    me.b = !!on;
    if (on) { me.r = 0; this.test = null; if (this.ask) this.ask = this.ans = null; else if (this.ans) this.balk(null); }
    this.speak(this.now());
    return true;
  }
  /** I am still bound by my answer, but it is a no now, and no signal counts for me. why: what my own page will say about it */
  balk(why) { Object.assign(this.ans, { b: true, why }); this.self.r = 0; }
  rename(name) { this.self.n = cleanName(name); this.speak(this.now()); }

  /** The maker wants to set off. Returns whether that has begun: a 本番 begins with what my own page has to ask me. */
  go() {
    if (this.trial) return this.put();
    const t = this.now();
    if (this.state !== 'room' || this.self.b || !['go', 'rest'].includes(this.step(t, this.crew(t)).what)) return false;
    this.note = null; this.check(() => this.put());
    return true;
  }
  /** The maker's question to everybody here. without: whom I do not ask once more (fail) */
  put(without = []) {
    const t = this.now(), me = this.self, all = this.state === 'room' && !me.b ? this.crew(t) : [], crew = all.filter((p) => !without.includes(p.id));
    if (!crew.length || !['go', 'rest'].includes(this.step(t, crew).what)) return false;
    // A 本番 is my own next raid, the one my forecast speaks of: asked for only now, and until I have really set out it stays the same. A 試し歩き is any
    // other one, or somebody could have a look at his next raid before it counts
    let next = null;
    try { next = this.trial ? { seed: 1 + Math.floor(this.rand() * (2 ** 31 - 1)) } : this.seed(this.map); } catch (e) { console.error('[lobby]', e); }
    if (int(next?.seed, 1, SEEDS) === null) { this.note = { what: 'busy' }; return false; }
    // A number that nobody here can take for an old one, and not that of a raid in which somebody is still out
    let i = all.reduce((n, o) => (o.i !== null && (n === null || newer(o.i, n)) ? o.i : n), null) ?? 0;
    do i = (i + 1) % LAP; while (all.some((o) => o.no === (i & 63) || (o.i !== null && stale(i, o.i))));
    // The first seat moves the enemies: a PC or tablet rather than a phone, which darkens and changes to other apps
    const rest = this.rest(t, crew), p = this.shown(crew).filter((o) => !o.raid && (o === me || (this.set(o) && !rest.includes(o)))).sort((a, b) => a.d - b.d || (b === me) - (a === me)).map((o) => o.id);
    this.ask = { g: { i, m: this.map, s: next.seed, p, t: this.aim.t, ...(!this.trial && next.near && { n: 1 }) }, until: t + AGREE };
    me.r = 2 - this.aim.t; me.m = this.map; this.y = this.note = null;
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
    if (this.state === 'room') this.watch();
    if (this.state === 'room' && this.self.id) this.meet(t);
    if (this.state === 'room' && this.self.mk && !this.trial) try { this.outlook = this.sky(this.map); } catch (e) { this.outlook = null; }
    this.speak(t);
  }
  /** What I have said yes to for real holds only as long as my save is the same: another tab or another device may have gone on with it. */
  watch() {
    if ((this.ans ? this.ans.g.t || this.ans.b : this.self.r !== 2) || this.mark() === this.held) return;
    if (this.ans) this.balk({ what: 'save' }); else { this.self.r = 0; this.note = { what: 'save' }; }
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
      if (lead !== me && old && !this.known.has(lead.id) && (old === me || (old.here && !old.raid && t - old.heard < QUIET)) && !this.ans) { me.r = 0; this.test = null; }
      this.boss = lead.id; this.known.add(lead.id);
    }
    if (lead && lead !== me) {
      // Four are asked to go, and I am none of them: two of us came for the last place, and the maker has seen the other one first
      if (lead.g && !lead.raid && lead.g.p.length === MOST && !lead.g.p.includes(me.id)) { this.leave('full'); return; }
      if (lead.m && !lead.raid) { this.trial = !!lead.t; if (this.opens(me, lead.m)) this.map = lead.m; }          // should I become the maker, it stays with his map and his mode
      if (me.mk && this.mine && !lead.raid && !lead.g && !this.ask && !this.ans && t - this.regained > REGAIN) { this.regained = this.led = t; me.mk = this.top = Math.min(this.top + 1, TOP); lead = this.maker(crew); }
      if (lead !== me) { if (me.mk && t - this.led > ROLE) { if (this.note?.what !== 'shore') this.note = { what: 'role', mine: false, who: [this.called(lead, crew)] }; this.heir = lead.id; this.led = t; } me.mk = 0; }
    }
    if (lead || !this.room.connected() || crew.some((p) => p.mk === null)) this.orphan = null;
    else {
      this.orphan ??= t;
      const line = crew.filter((p) => !p.raid && t - p.heard < QUIET);
      if (t - this.orphan > CLAIM * (1 + line.indexOf(me))) { me.mk = this.top = Math.min(this.top + 1, TOP); this.led = t; lead = me; }
    }

    if (this.note && this.note.what === 'role' && lead && (lead.id !== this.heir || t - this.led > TOLD)) this.note = null;
    if (lead === me) this.turnTo(t, this.map, this.trial ? 1 : 0); else if (lead && lead.m && !lead.raid && !this.ans) this.turnTo(t, lead.m, lead.t);

    if (this.ask && this.x === null && lead !== me) { this.ask = this.ans = null; me.r = 0; }       // somebody else has the say now, and may have other plans
    if (this.ans) { this.judge(t, crew); return; }
    const g = this.ask ? this.ask.g : lead && lead !== me && !lead.raid && me.r ? lead.g : null;
    if (!g) return;
    const mine = this.ask || (g.m === me.m && g.t === 2 - me.r && g.p.includes(me.id) && g.p.includes(lead.id) && this.opens(me, g.m) && (me.i === null || !stale(g.i, me.i)));
    if (mine && t - this.built > 1000) this.answer(g, lead.id);  // building a world takes a while: nobody can make me do it all the time
  }

  /** Builds the world that was asked for and says its sum. From now on I am bound. */
  answer(g, from) {
    let h = 0;
    try { h = this.hash({ map: g.m, seed: g.s, near: g.n === 1, trial: g.t === 1, party: g.p.length, pays: from === this.self.id }); } catch (e) { console.error('[lobby]', e); }
    this.built = this.now(); this.self.i = g.i; this.note = null;
    this.ans = { g, from, h: h >>> 0, b: h === null, until: this.built + BOUND };         // null: my page cannot begin just now
  }

  /** What has become of the question that I have answered? */
  judge(t, crew) {
    const { g, from, h, b } = this.ans, who = g.p.map((id) => this.people.get(id)), me = g.p.indexOf(this.self.id);
    if (from === this.self.id) {
      if (this.x === g.i) { if (t - this.signed >= HAND) this.begin(); return; }   // the signal is given, whatever happens to the others now
      const seats = (bad) => who.flatMap((p, s) => (s !== me && bad(p) ? [s] : [])), mute = (p) => !p || !p.k || p.k.i !== g.i;
      const left = seats((p) => !p || !p.here || p.raid || !this.set(p)), late = seats(mute), stuck = b ? [me] : seats((p) => !mute(p) && p.k.b === 1);
      if (stuck.length) this.fail('busy', stuck, crew);
      // Too old, and it does not matter that all the answers are here by now: I have slept, and they have been told long ago
      else if (left.length || t > this.ask.until) this.fail('deaf', left.length ? left : late.length ? late : [me], crew);
      else if (!late.length) { const odd = seats((p) => p.k.h !== h); if (odd.length) this.fail('world', odd, crew); else this.sign(t, g.i); }
      return;
    }
    const lead = this.people.get(from), gone = !lead || !lead.here || lead.raid;
    if (gone || t - lead.heard > 2 * SOON ? who.some((p) => p && p.here && p.raid && p.no === (g.i & 63)) : lead.x === g.i) { if (b) this.told('off', [], g, crew); else this.begin(); return; }
    if (gone) this.ans.until = Math.min(this.ans.until, t + ALONE);              // perhaps the others know more
    if (!gone && !(lead.g && lead.g.i === g.i)) { const y = lead.y && lead.y.i === g.i ? lead.y : null; this.told(y ? y.w : 'off', y ? y.p : [], g, crew); }
    else if (t > this.ans.until) this.told('deaf', [g.p.indexOf(from)], g, crew);
  }
  fail(what, seats, crew) {
    const { g } = this.ask, t = this.now(), mute = what === 'deaf' ? seats.map((s) => g.p[s]).filter((id) => id !== this.self.id) : [];
    for (const id of mute) this.deaf.set(id, [...(this.deaf.get(id) || []).filter((at) => t - at < DEAF), t].slice(-TIMES));
    this.y = { i: g.i, w: what, p: seats }; this.told(what, seats, g, crew);
    // It is always the same one, whether his line is bad or his page is not honest: he has had his chances, and the others need not press once more
    if (mute.length && mute.every((id) => this.deaf.get(id).length >= TIMES)) this.put(mute);
  }
  told(what, seats, g, crew) {
    // My own question said that I am ready; I may want something else now. And nobody can hold me here with one question after the other
    const { why } = this.ans;
    if (this.ask || ++this.vain >= VAIN) { this.self.r = 0; this.vain = 0; }
    this.ask = this.ans = null;
    this.note = why !== undefined ? why : { what, mine: seats.includes(g.p.indexOf(this.self.id)), who: seats.filter((s) => g.p[s] && g.p[s] !== this.self.id).map((s) => this.called(this.people.get(g.p[s]), crew)) };
  }

  /** The signal. I go a moment later than I say so: the first picture of a raid keeps a phone busy for a second or two, and the word might wait as long. */
  sign(t, i) { this.x = i; this.signed = t; this.speak(t); }
  /** Off, all of us. From here on the room belongs to the raid. (Only my own signal can have come before my no: then the others go without me.) */
  begin() {
    const { g, from, b, why } = this.ans, me = this.self;
    const names = g.p.map((id, s) => (id === me.id ? me.n : (this.people.get(id) || {}).n) || NAMELESS + (s + 1));
    this.state = 'raid'; this.ask = this.ans = this.x = this.y = this.note = this.walk = null; me.r = 0; this.vain = 0;
    let ok = false;
    if (!b) try { ok = this.start({ room: this.room, seats: [...g.p], me: g.p.indexOf(me.id), names, raid: g.i & 63, map: g.m, seed: g.s, near: g.n === 1, trial: g.t === 1, payer: g.p.indexOf(from) }, (walk) => this.back(walk)) === true; } catch (e) { console.error('[lobby]', e); }
    if (!ok && this.state === 'raid') { this.state = 'room'; this.note = why || { what: 'busy' }; this.speak(this.now()); }
  }
  /** The raid is over, and the room is mine again. walk: how it was, null if the room need not say it */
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
    const hall = here && me.mk ? { ...who, c: code, m: this.map, t: this.trial ? 1 : 0, s: Math.min(MOST, this.crew(t).length), o: this.ask || this.x !== null ? 0 : 1 } : who;
    if (!here) { this.say(this.lobby, hall, t); return; }
    const mine = {
      ...who, c: code, d: me.d, q: me.q, b: me.b ? 1 : null, i: me.i, ...(me.r && { r: me.r, m: me.m }),
      ...(me.mk && { mk: me.mk, m: this.map, t: this.trial ? 1 : 0, u: this.trial ? null : this.outlook }),
      g: this.ask && this.ask.g, k: ans && { i: ans.g.i, h: ans.h, ...(ans.b && { b: 1 }) }, x: this.x, y: this.y,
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
    const quiet = (l) => l.filter((p) => t - p.heard >= QUIET), idle = (l) => l.filter((p) => p !== lead && !this.set(p)), busy = idle(others);
    if (!this.room.connected()) return say('line');
    if (this.ask || this.ans) return say('asking');
    if (this.test) return say('check');
    if (!lead) return say(crew.some((p) => p.raid) ? 'back' : 'maker', crew.filter((p) => p.raid));
    if (lead === me) {
      if (!others.length) { const out = crew.filter((p) => p.raid); return say(out.length ? 'back' : 'alone', out); }
      const rest = this.rest(t, crew), here = others.filter((p) => !rest.includes(p)), shut = here.filter((p) => !this.opens(p, this.map));
      return shut.length ? say('shut', shut) : quiet(here).length ? say('quiet', quiet(here)) : idle(here).length ? say('busy', idle(here)) : rest.length ? say('rest', rest) : say('go', crew.filter((p) => p.raid));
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
      l.set(d.c, { code: d.c, name: d.n, map: d.m, trial: !!d.t, people: d.s, state: !d.same ? 'version' : !d.o ? 'out' : d.s >= MOST ? 'full' : 'open' });
    }
    return [...l.values()].sort((a, b) => ORDER.indexOf(a.state) - ORDER.indexOf(b.state) || (a.code < b.code ? -1 : 1));
  }

  view() {
    const t = this.now(), { state, code, note, walk, self: me } = this, line = this.dead || ((this.room || this.lobby).connected() ? 'ok' : this.met ? 'cut' : t - this.opened > NEVER ? 'never' : 'wait');
    if (state !== 'room') return { state, code, note, about: this.about, line, rooms: ['list', 'enter', 'make'].includes(state) ? this.rooms() : [] };
    const crew = this.crew(t), all = this.shown(crew), lead = this.maker(crew), mine = lead === me, map = mine ? this.map : (lead && lead.m) || '', step = this.step(t, crew);
    const trial = mine ? this.trial : !!(lead || this.aim).t, here = (p) => !p.raid && !p.b && t - p.heard < QUIET;
    return {
      state, code, note, walk, line, map, trial, lead: mine, maker: lead ? this.called(lead, crew) : '', ready: !!me.r, step,
      sky: trial ? null : mine ? this.outlook : lead && lead.u,                            // the maker's forecast: numbers, which mean something only to whoever knows the weathers
      // Everybody else is there and waits for me (I may be at home, and not see it)
      due: mine ? ['go', 'rest'].includes(step.what) : step.what === 'ready' && !!lead && here(lead) && all.every((p) => p === me || p === lead || p.raid || this.set(p)),
      places: all.map((p) => ({
        name: this.called(p, crew), me: p === me, lead: p === lead, phone: !!p.d, shut: !p.raid && !!map && !this.opens(p, map),
        state: p.raid ? 'raid' : t - p.heard >= QUIET ? 'quiet' : p.b ? 'home' : p === lead ? 'lead' : this.set(p) ? 'ready' : 'busy',
      })),
    };
  }
}
/** What the platform refuses is said again later, or nobody needs it any more. */
function hush(promise, then = () => {}) { Promise.resolve(promise).catch(then); }
