// The world of a raid that several pages share (docs/SYSTEMS.md §18). One of them thinks for the enemies and says how everything is (packWorld),
// the others show it (World), and each of them can go on with it at any moment. This file knows the raid and the messages, not the room:
// js/net/coraid.js calls it.
//   What the host says is how the world IS, and that wins. Events only make a thing quicker and give it its sound, its line and the one who has
// done it. So whatever was missed, came twice or came in the wrong order is right again with the next message.
//   Only of the time he has not seen himself can the host be wrong: his page has slept, or nobody has led, and he goes on from how it was before. Whom he has alive though he has died
//   then, whoever knows it tells him. What anybody has done in a world of his own meanwhile, for his line was cut, he does not believe.
//   In a real raid (raid.co) everybody works out on his own page what his rounds do to an enemy: he aims at what he sees. He tells it as `hit`, the host looks
// whether it can be and books it, and the enemy dies there. Until the host's word contains it, every page takes such a hit off his HP itself: the state of an
// enemy says up to which event of every seat it goes (link.js), so nothing is taken off twice and nothing is forgotten, however slow the line is.
//   An enemy is his number (a.n, Raid.enemies): it makes the man, his face and his gear (Raid.spawnAI), so nothing of that has to travel.
//   NOTHING that comes in is trusted. link.js and codec.js have looked at who speaks, at form and range; here it is asked whether there is such a
// thing, and whether whoever says he has opened it stands at it.
import { COMBAT, COOP, NOISE, RAID, SUPPLY, TILE } from '../config.js';
import { DENT, POWER, REACH } from '../raid/melee.js';
import { emit, on } from '../core/events.js';
import { angleDiff, clamp, dist2, fmt } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { TRAITS } from '../data/traits.js';
import { gunDef } from '../game/gun.js';
import { def } from '../game/itemutil.js';
import { canMark, mark } from '../raid/atoll.js';
import { aiTake, bearing, boltCue, medFor, pocketBest, radioCall, rummage, stepCue } from '../raid/ai.js';
import { unlockedBy, wornInVain } from '../raid/lock.js';
import { counts, partOf } from '../raid/party.js';
import { deathStock, matchStock } from '../raid/remains.js';
import { showSignal, tuneIn } from '../raid/signal.js';
import { callOn, land, lift } from '../raid/supply.js';
import { carriedThrows, nearing, overdue, showThrow, throwRange } from '../raid/throw.js';
import { leave } from '../raid/traits.js';
import { throwNumber, throwOf } from './catalog.js';
import { EXITS, FOES, SEATS } from './codec.js';
import { TOP } from './link.js';

const T = TILE, BURN = SUPPLY.burn / 14;                         // the flare of the crate burns down in 14 steps; 0 there is none, 15 it is out
const ROOM = { door: 8, switch: 4, pay: EXITS, lock: 64 };       // so many of each have a place in a message (codec.js WORLD)
const LOOKS = ['patrol', 'suspicious', 'search', 'combat'], ALERT = [0, 0.4, 0.6, 1];       // what an enemy has in mind, as far as one can see it, and the ring round his mark
const STAGES = ['idle', 'receiving', 'located'];
const RISE = 1.5, DOUBT = 3, AGAIN = 3, INSIST = 2, LATELY = 30;  // s: so long the host has to say that somebody lives before he stands up from the dead here; and so much longer if his body
                                                                 // lies here, for that I have to tell the host first; until I tell once more what is open here only; until I believe
                                                                 // somebody who by my picture does not stand at it; whoever takes over tells where those lie who have died in this time,
                                                                 // or all of them if somebody has come back in it

const ZONES = ['head', 'torso', 'limbs'], HP_STEP = 1 / 31;       // hit.part; the HP of an enemy travel in 31 steps, rounded up (codec.js FOE)
const KEPT = 10, LATE = 3, AFTER = 1;                            // s: so long a hit is remembered, for the word of a host who has not had it yet; so old, it is not booked any more: whoever has no
                                                                 // line shoots at enemies who stand still; and so long after his end a hit of his still counts, for the end may be here first
const LIFT = 1.21, ROOM_FOR = 2 * T + 1.1 * TOP;                 // what parts can add to a gun, all of them together; px that he and the enemy may have gone meanwhile

/** What sort of man a number stands for, where he came after the start: 3 bits. All that Raid.spawnAI can be asked for, the common ones first. */
const SORTS = [
  ['stray', { role: 'patrol', reinforcement: true }], ['rival', { role: 'rival' }], ['warden', { role: 'patrol' }], ['warden', { role: 'guard' }],
  ['boss', { role: 'boss' }], ['stray', { role: 'patrol' }], ['warden', { role: 'sentry' }], ['stray', { role: 'sentry' }],
];
const BOSS = 4;                                                  // he is there from the start, or not at all
function sortOf(a) {
  const role = a?.info.role, same = SORTS.findIndex(([f, i]) => f === a?.faction && i.role === role && !i.reinforcement === !a.info.reinforcement);
  return same < 0 ? Math.max(0, SORTS.findIndex(([f]) => f === a?.faction)) : same;
}
/** [faction, info] of a newcomer of this sort. Who was sent after others came from one of the places where strays come in. */
function newcomer(raid, sort, x, y) {
  const [faction, info] = SORTS[sort], from = (p) => dist2(p.x * T, p.y * T, x, y), points = info.reinforcement ? raid.strayPoints : [];
  const spawn = points.length ? points.reduce((p, q) => (from(q) < from(p) ? q : p)) : null;
  return [faction, { ...info, ...(spawn && { spawn, zone: spawn.zone }) }];                 // (his own: Raid.once() writes in it)
}

// ------------------------------------------------------------------ the host: how everything is
const gaitOf = (a) => (!a.moving ? 'stand' : a.sprinting ? 'sprint' : a.sneaking ? 'sneak' : 'walk');
const mindOf = (a, s) => (s === 'combat' ? 3 : s === 'investigate' || s === 'search' ? 2 : s === 'suspicious' || a.alert > 0.12 ? 1 : 0);
const actOf = (a, b) => (a.reload ? 'reload' : a.heal ? 'heal' : a.toss ? 'throw' : b.radioT > 0 ? 'radio' : b.state !== 'patrol' ? '' : b.rphase === 'loot' ? 'search' : b.rphase === 'leaving' ? 'exit' : '');
function foeState(a) {
  if (!a || a.left) return null;
  if (a.dead) return 'dead';
  const b = a.brain, t = b.state === 'combat' ? b.tgt : null;
  return { x: a.x, y: a.y, aim: a.aim, gait: gaitOf(a), alert: mindOf(a, b.state), act: actOf(a, b), hp: a.hp / a.maxHp, target: t && (t.kind === 'player' ? t.seat : SEATS), gun: a.wi, lamp: a.lamp > 0, laser: a.laser };
}
/** 0 closed, 1 open, 2 paid, 3 on its way */
const exitState = (ex) => (ex.kind === 'paid' ? (ex.paid ? 2 : 0) : ex.open ? 1 : ex.openAt === null ? 0 : 3);
/** What a panel calls. */
const routeOf = (raid, s) => raid.extracts.find((ex) => ex.kind === 'switch' && ex.switchId === s.id);
/** s until it is there; 0: it has not been called, or it has come. */
const untilOf = (raid, s) => { const ex = routeOf(raid, s); return ex && !ex.open && ex.openAt !== null ? Math.max(0.5, ex.openAt - raid.t) : 0; };

/** The world as codec.js writes it, for every message of the host. */
export function packWorld(raid) {
  const { signal: s, supplyDrop: d } = raid, foes = raid.enemies.slice(0, FOES);
  return {
    t: raid.t, doors: raid.map.doors.map((x) => x.open), switches: raid.switches.map((x) => x.on), exits: raid.extracts.map(exitState), locks: raid.locks.map((c) => c.lock.open),
    until: raid.switches.map((s) => untilOf(raid, s)),
    supply: d ? Math.min(15, 1 + Math.floor(d.t / BURN)) : 0, sx: d?.tx, sy: d?.ty, tide: raid.tide ? 1 : 0,
    signal: Math.max(0, STAGES.indexOf(s?.stage)), signalT: s ? Math.round(127 * s.elapsed / s.need) : 0,
    foes: Array.from(foes, foeState), later: Array.from(foes.slice(raid.settled), sortOf), wave: raid.nextReinforce - raid.t,
  };
}

// ------------------------------------------------------------------ what is opened for all
/**
 * Every single thing that the people open for each other. type, n: what an event calls it; o: the thing; x, y, r: where one stands to open it;
 * mate: how the HUD is told whose work it was (core/events.js); paid: have I paid for it, and not had it back (of a door: the key that has lost a use); is(): is it open? open(by, ago): the same as if he had done it here, null: nobody
 * knows who; said(w): is it open where the host is? since(w): and since when, by the clock of the raid? null: that he does not say. Of a panel: left() s until what it calls is there, and
 * gone(left): how long ago it was pressed, then.
 */
function things(raid) {
  const { map, switches, extracts, locks, signal } = raid, out = [];
  const add = (type, n, o, x, y, r, mate, does) => { if (n < ROOM[type]) out.push({ type, n, o, x, y, r, mate, ...does, known: false, odd: null, claim: null, paid: false }); };
  map.doors.forEach((d, n) => add('door', n, d, (d.tx + 0.5) * T, (d.ty + 0.5) * T, 0, { phase: 'vault', d }, { is: () => d.open, open: (by) => raid.openVault(d, by), said: (w) => w.doors[n] }));
  extracts.forEach((ex, n) => {
    if (ex.kind === 'paid') add('pay', n, ex, ex.x + ex.w / 2, ex.y + ex.h / 2, Math.hypot(ex.w, ex.h) / 2, { phase: 'pay', ex }, { is: () => ex.paid, open: (by) => raid.payFor(ex, by), said: (w) => w.exits[n] === 2 });
    // Which a panel has called, and it is there. Whoever leads may have slept, and then he does not know it: he believes those who insist, wherever they stand.
    // If he did not even know of the panel, that was long ago, and he hears no siren.
    if (ex.kind === 'switch') add('pay', n, ex, 0, 0, -Infinity, null, { is: () => ex.open, open: () => { ex.open = ex.openAt === null; ex.openAt = Math.min(ex.openAt ?? raid.t, raid.t); }, said: (w) => w.exits[n] === 1 });
  });
  switches.forEach((s, n) => add('switch', n, s, s.x, s.y, 0, { phase: 'switch', s }, {
    is: () => s.on, open: (by, ago) => raid.flip(s, by, ago), said: (w) => w.switches[n], since: (w) => (w.until[n] ? w.t + w.until[n] - (routeOf(raid, s)?.delay ?? 60) : null),
    left: () => untilOf(raid, s), gone: (left) => Math.max(0, (routeOf(raid, s)?.delay ?? 60) - (left ?? 60)),
  }));
  locks.forEach((c, n) => add('lock', n, c, c.x, c.y, 0, { phase: 'lock', c }, { is: () => c.lock.open, open: (by) => unlockedBy(raid, c, by), said: (w) => w.locks[n] }));
  if (signal) {                                                  // codec.js has no word of its own for the receiver: it is one more panel, or one more lock
    const [type, n] = switches.length < ROOM.switch ? ['switch', switches.length] : ['lock', locks.length], { x, y } = signal.radio;
    add(type, n, signal, x, y, 0, { phase: 'switch', s: { id: 'signal', name: '受信機', x, y } }, { is: () => signal.stage !== 'idle', open: (by) => tuneIn(raid, by), said: (w) => w.signal > 0 });
  }
  return out;
}

/** What there is to hear of an enemy besides steps, shots and hands, by the number of the line (event 'voice'). */
const SUSPECTS = 0, SPOTS = 1, CALLS = 2, CALLED = 3, BOLT = 4, STEP = 5;
const VOICES = [
  (raid, a) => emit('alert', { a, level: 'suspicious' }),
  (raid, a) => { raid.emitNoise(a.x, a.y, NOISE.voice, 'voice', a); emit('alert', { a, level: 'combat' }); },
  radioCall, (raid, a) => emit('radio', { a, phase: 'done' }), boltCue, stepCue,
];

const ROUNDS = Object.values(ITEMS).filter((d) => d.type === 'ammo'), MOST = new Map();
/** What one shot of this gun can take off an enemy at most: the best round there is for it, all of it, in the head, near or far as its 持ち味 likes it. */
export function hardest(d) {
  let n = MOST.get(d.id);
  if (n === undefined) {
    const round = Math.max(0, ...ROUNDS.filter((a) => a.caliber === d.caliber).map((a) => (a.dmg || 0) * (a.pellets || 1)));
    MOST.set(d.id, n = round * (def(d.id).dmgMul || 1) * LIFT * COMBAT.mul.head * Math.max(1, (['ambush', 'near', 'far', 'last'].includes(d.tr) && TRAITS[d.tr].k) || 1) + 0.5);
  }
  return n;
}

const NOBODY = [], AT = { x: 0, y: 0, aim: 0, face: 0, gait: 'stand' };                       // (one sheet for all figures: showAt only reads it)
const place = (x, y, aim, face, how) => { AT.x = x; AT.y = y; AT.aim = aim; AT.face = face; AT.gait = how; return AT; };

export class World {
  /** One for each raid, made before its first step. co: { tell(type, fields), foeShoot(shot), leads(), late() } of js/net/coraid.js. */
  constructor(raid, co) {
    Object.assign(this, { raid, co, things: things(raid) });
    this.link = null; this.w = null;                             // the line; the last world I have looked at
    this.now = 0;                                                // s for which this page has been running: the clock of the raid may jump (coraid.js)
    this.had = null;                                             // the enemies I took over: where nobody else has led since then, mine go on
    this.first = Infinity;                                       // so many there were when I last began to lead. Whoever has come in since is mine: nobody else can have seen him before that
    this.seen = 0; this.gaps = [];                               // how late it was in the raid when I last knew how everything stands; from when to when I did not see it (knows)
    this.news = []; this.risen = []; this.sworn = [];            // by enemy: the last word of the host; since when he has somebody alive who is dead here; and for which such time I have told him
    this.fell = []; this.late = [];                              // where a body lies, by enemy; words of deaths from somebody who was not my host, and when they came (this.now)
    this.taker = null; this.picks = [];                          // who takes something; when something was taken out of the crate (0) and from every body, so that it counts once
    this.back = -Infinity;                                       // when the last one came back of whom nothing had been heard, or whose page had slept (this.now)
    this.mine = []; this.hits = [];                              // my hits since the last frame; by enemy: hits that a host may not have booked yet, mine and the others': { seat, nth, dmg, at }
    this.ended = [];                                             // by seat: when he fell, died, got out or put his page away (this.now)
    const did = (o) => { const x = this.things.find((k) => k.o === o); if (x) { x.known = true; this.tell(x); } return x; };
    const me = (a) => a === raid.player, voice = (a, line) => { const foe = this.foe(a); if (foe >= 0) co.tell('voice', { foe, line }); };
    this.offs = [
      on('door', (e) => { const x = me(e.a) && this.things.find(({ type, o }) => type === 'door' && o.tx === e.tx && o.ty === e.ty); if (x) { x.paid = e.key || false; did(x.o); } }),
      on('switch', (e) => {
        if (!me(e.a)) return;
        // My page may have slept until just now, and my clock is set only in a moment (coraid.js follow): what I have called comes so long after the press all the same.
        for (const ex of raid.extracts) if (ex.switchId === e.s.id && ex.openAt !== null && !ex.open) ex.openAt += Math.max(0, -this.ago(0));
        did(e.s);
      }),
      on('ui_buy', (e) => { const x = this.things.find((k) => k.o === e?.ex); if (x) { x.paid = true; did(x.o); } }),
      on('unlock', (e) => { if (me(e.a) && e.phase === 'done') did(e.c); }),
      on('signal', (e) => { if (e.a && me(e.a)) did(raid.signal); }),
      on('shot', (e) => this.shot(e.a)),
      on('death', ({ a, killer }) => this.fallen(a, killer)),
      on('hit', (e) => { if (me(e.from) && !e.seen && raid.co && raid.world === 'shown' && raid.enemies[e.target.n - 1] === e.target) this.landed(e); }),
      on('mate', ({ phase, a }) => {
        if (!a || a !== raid.party[a.seat]) return;
        if (['down', 'dead', 'out', 'quit', 'away'].includes(phase)) this.ended[a.seat] = this.now;
        // How long he has heard nothing only he knows. If nobody leads just now (two who come back look who goes on), lead() says it.
        if (phase !== 'back' && phase !== 'found') return;
        this.back = this.now; this.bodies(Infinity);
        for (const x of this.things) if (x.paid) this.tell(x);    // nor does he know that I have paid: what is said is not kept for somebody who is gone (link.js GONE)
      }),
      on('toss', ({ a, phase, it }) => {
        const foe = phase === 'out' && it ? this.foe(a) : -1, g = raid.thrown[raid.thrown.length - 1];
        if (foe >= 0) co.tell('toss', { kind: throwNumber(it), foe, x: g.sx, y: g.sy, tx: g.tx, ty: g.ty, fuse: g.fuse });
      }),
      on('atoll_warning', ({ raid: r, site: s }) => { const foe = r === raid ? this.foe(s.chief) : -1; if (foe >= 0) co.tell('pulse', { foe, rage: s.pulse.rage, x: s.pulse.x, y: s.pulse.y }); }),
      on('alert', ({ a, level }) => voice(a, level === 'combat' ? SPOTS : SUSPECTS)),
      on('radio', ({ a, phase }) => voice(a, phase === 'done' ? CALLED : CALLS)),
      on('reload', ({ a, phase, clear }) => { if (clear && phase === 'start') voice(a, BOLT); }),
      on('step', ({ a }) => { if (!a.moving) voice(a, STEP); }),
      on('pocket', ({ a, c }) => { if (this.foe(a) >= 0) for (const n of [FOES + a.n, c.grid ? 0 : c.n]) co.tell('box', { n }); }),        // who, and then where: picked
    ];
  }
  end() { for (const off of this.offs) off(); }

  /**
   * What was s seconds ago for the host, by the clock of the raid here: after a pause that has still to be set, and then it has to be right. How late it is there CoRaid
   * knows (late), for whoever has slept hears of what has happened before he knows it, and a host may just have fallen silent.
   */
  ago(s) { const { raid, link } = this; return raid.t - (this.co.late?.() ?? link?.raidTime ?? raid.t) + s; }
  /** More enemies there cannot be by now: a wave is a rival, some strays and a patrol (Raid.updateReinforcements), and where hosts take turns each of them has a clock of his own.
   *  How late it is the host says, but only a little beyond my own clock: that is set to his in the same frame, unless he names a time that cannot be (coraid.js follow). */
  most() {
    const { raid, link } = this;
    if (!raid.strayPoints.length) return raid.settled;           // nobody comes after the start: the atoll
    const waves = Math.ceil((Math.max(raid.t, Math.min(link?.raidTime ?? 0, raid.t + 20)) + 30) / (RAID.reinforceEvery[0] * raid.more.wave));
    return raid.settled + raid.party.length * waves * (1 + (raid.map.def.wave || [1, 2])[1] + Math.ceil(COOP.patrol[raid.map.id][raid.party.length]));
  }
  /** Can somebody like that have come in under this number? */
  may(i, kind) { return i < this.most() && kind !== BOSS; }
  /** The index of an enemy for whom I speak, −1: of nobody, somebody else's, or of another raid that runs on this page. */
  foe(a) { const { raid } = this, i = a?.kind === 'ai' ? a.n - 1 : -1; return i >= 0 && i < FOES && raid.enemies[i] === a && raid.world === 'own' && this.co.leads() ? i : -1; }
  /** I have opened this; or I say once more that it is open. own: I have paid for it, and still have not got it back. */
  tell(x) {
    const o = x.type === 'pay' ? { exit: x.n, own: x.paid } : x.type === 'door' ? { n: x.n, open: true, own: !!x.paid } : { n: x.n, open: true };
    if (x.left) o.left = Math.max(0, x.left() + Math.min(0, this.ago(0)));                     // (by the clock of him who leads: mine may be behind)
    this.co.tell(x.type, o);
  }
  fallen(a, killer) { if (this.foe(a) >= 0) this.report(a, killer); }
  /**
   * At t I know how everything stands: the host has just said it, or I lead. Is it long since I last knew it (most, in s), then I have not seen what happened in between, and who has
   * died then I may not know, whoever leads now. (A second more on both sides, for two clocks and whole seconds.)
   */
  knows(t, most = 1) {
    const { gaps, seen } = this, last = gaps[gaps.length - 1];
    if (t - seen > most) { if (last && seen - 1 <= last[1]) last[1] = t + 1; else gaps.push([seen - 1, t + 1]); }
    this.seen = t;
  }
  missed(t) { return this.gaps.some(([from, to]) => t >= from && t <= to); }

  /** That he is dead, since when, where he lies and whose work it was. */
  report(a, killer) {
    this.co.tell('died', { foe: a.n - 1, by: killer?.kind === 'player' ? killer.seat : null, head: a.lastHit?.zone === 'head', helpers: a.dealt.map((n, seat) => partOf(a, seat)), when: a.diedAt, stock: deathStock(a.loot), x: a.x, y: a.y });
  }
  /** Where those lie who have died in the last s seconds, and whose work it was. That they are dead is in every message, but not that; and who was away, or had another host, may not know. */
  bodies(s) { for (const a of this.raid.enemies) if (a?.loot && a.dead && a.deathT < s) this.fallen(a, a.slayer); }
  /** An enemy has fired. Whom he aims at everybody sees somewhere else, so what counts is how far off him it goes. */
  shot(a) {
    const foe = this.foe(a);
    if (foe < 0) return;
    // Where the round really goes, for on the page of the one who is meant nothing is added to it. The pellets of a shell spread there anew.
    const l = this.raid.bullets, q = l[l.length - 1], aim = q?.owner === a && l[l.length - 2]?.shot !== q.shot ? Math.atan2(q.vy, q.vx) : a.aim;
    const b = a.brain, t = b.state === 'combat' && b.tVis ? b.tgt : null, error = t ? angleDiff(bearing(a, t), aim) : 0;
    this.co.foeShoot({ foe, aim, target: t && Math.abs(error) < 0.85 ? (t.kind === 'player' ? t.seat : SEATS) : null, error, mark: Math.round(((a.mark || 0) + 1) * 7.5) });
  }

  // ---------------------------------------------------------------- the others show it
  /** Once a frame before the raid's own step. There is something to show as long as another page thinks for the enemies, or none (no line: everybody stands). */
  show(link, dt) {
    const { raid } = this, w = link.world;
    this.link = link; this.now += dt;
    if (this.co.leads()) { this.knows(raid.t - this.ago(0)); return; }
    raid.world = 'shown';
    if (w && w !== this.w) {
      const same = this.w?.seat === w.seat;
      this.w = w; this.knows(w.t);
      if (!same) for (const [e, t] of this.late.splice(0)) if (e.seat === w.seat && this.now - t < AGAIN) this.died({ ...e, ago: e.ago + this.now - t }, raid.enemies[e.foe]);     // said a moment before he was my host
      this.apply(w);
    }
    this.figures(link.foes === this.had ? NOBODY : link.foes, dt);
  }

  /** What is open there opens here. Nothing ever closes again; and what is open only here he has not heard of, so I tell once more. */
  apply(w) {
    const { raid } = this;
    for (const x of this.things) {
      if (x.said(w)) { x.odd = null; if (!x.is()) { const at = x.since?.(w) ?? null; x.open(null, at === null ? this.ago(0) : raid.t - at); } } else if (x.is() && this.now - (x.odd ??= this.now) > AGAIN) { x.odd = this.now; this.tell(x); }
    }
    if (raid.signal && w.signal) showSignal(raid, STAGES[w.signal] === 'located' ? 1 : Math.min(0.99, w.signalT / 127));
    this.crate(w);
  }

  crate({ supply: n, sx, sy }) {
    const { raid } = this, d = raid.supplyDrop, p = raid.player, x = (sx + 0.5) * T, y = (sy + 0.5) * T, from = n < 15 ? (n - 1) * BURN : SUPPLY.burn;
    if (d && (!n || d.tx !== sx || d.ty !== sy)) lift(raid);
    if (!n) return;
    if (raid.supplyDrop) d.t = n < 15 ? clamp(d.t, from - 0.5, from + BURN + 0.5) : Math.max(d.t, from);    // how far its flare has burnt down, when the two have come apart
    else if (raid.map.walkable(sx, sy) && dist2(p.x, p.y, x, y) > T * T) land(raid, sx, sy, from);          // (never on top of me: then the next message has to do it)
  }

  /** Everybody where and how the host shows him. dt 0: nobody goes on, it only settles who is there. */
  figures(foes, dt) {
    const { raid, w } = this, list = raid.enemies, n = Math.min(foes.length, w ? w.foes.length : Infinity);     // (the line keeps those of an earlier host too)
    if (n && list.length > n) {                                  // I have led for a while and let somebody in of whom the host knows nothing
      for (let i = n; i < list.length; i++) if (list[i] && !list[i].left) this.leave(list[i]);
      raid.spawned = list.length = Math.max(n, raid.settled);
    }
    for (let i = 0; i < Math.max(n, list.length); i++) this.figure(i, foes[i], dt);
  }

  figure(i, f, dt) {
    const { raid } = this, s = f?.state || null; let a = raid.enemies[i] || null, who = null;
    if (a && i >= raid.settled && typeof f?.kind === 'number' && sortOf(a) !== f.kind) { if (!a.left) this.leave(a); a = null; }    // while I led, somebody else has come in under this number
    if (f?.gone) {
      if (a?.fallen && this.now - (this.risen[i] ??= this.now) < RISE) return;                 // (whose work it was is on its way)
      this.risen[i] = null; this.gone(i, a, f); return;
    }
    if (!s) { if (a && !a.dead) a.showAt(raid, place(a.x, a.y, a.aim, a.face, 'stand'), dt); return; }
    if (!a && !this.may(i, f.kind)) return;
    const fresh = s !== this.news[i];
    this.news[i] = s;
    if (a?.fallen) {                                             // by a hit of mine, as I see it. Has the host had it, and he is still alive there? Then it was not to be
      if (s.need ? (this.hits[i] || NOBODY).some((h) => h.seat === raid.seat && h.nth >= s.need[h.seat]) : this.now - (this.risen[i] ??= this.now) < RISE) return;
      this.risen[i] = null; raid.rise(a, s.hp * a.maxHp - this.open(i, s));
    }
    if (a?.dead) {
      if (!a.left && (!fresh || this.lies(i, a))) return;
      who = [a.faction, a.loot ? { ...a.info, remains: a.loot } : a.info]; this.leave(a); a = null;      // (what has been taken from him is gone)
    }
    if (!a) {
      who ??= f.kind === null ? null : newcomer(raid, f.kind, f.x, f.y);
      a = who && this.bring(i, who, f.x, f.y);
      if (!a) return;
      a.hp = s.hp * a.maxHp; this.risen[i] = null;
    }
    if (fresh) this.look(a, s);
    a.showAt(raid, place(f.x, f.y, f.aim, f.face, s.gait), dt);
    this.hands(a, s.act || '', dt);
  }

  /**
   * He is dead here, and the host has him alive. Does he still lie there? His death may have been told a moment before the world without him. If by the clock of the host it was
   * longer ago than that, he does not know it: his page may have slept then. So I tell him, once; and if he does not take my word (died), he is right.
   */
  lies(i, a) {
    const since = this.risen[i] ??= this.now, s = this.now - since;
    if (!a.loot) return s < RISE;
    if (this.sworn[i] !== since && Math.max(s, (this.link?.raidTime ?? 0) - a.diedAt) > RISE) { this.sworn[i] = since; this.report(a, a.slayer); }
    return s < RISE + DOUBT;
  }

  /** What is new of him: what he has in mind, what he holds (his lamp and his laser go with it), how he is. */
  look(a, s) {
    const b = a.brain, step = a.maxHp * HP_STEP, most = s.hp * a.maxHp - this.open(a.n - 1, s);
    // His steps are wide. As long as he does not say otherwise what I have worked out myself counts; else his word, and he rounds up.
    const hp = Math.max(1, a.hp > most || a.hp < most - step - 0.01 ? most : a.hp), hurt = a.hp - hp;
    b.state = LOOKS[s.alert]; a.alert = ALERT[s.alert]; b.tgt = s.target < SEATS && s.target !== null ? this.raid.party[s.target] || null : null;
    a.swap = null;
    if (s.gun !== a.wi && a.weapons[s.gun]) { a.wi = s.gun; a.refreshLook(); }
    a.hp = hp;
    if (a.hurtT > 30) a.bleed = 0;                               // (he has bound it by now: Actor.tick)
    if (hurt > Math.max(step * 1.01, Math.min(a.maxHp * 0.08, 12))) { a.hurtT = 0; emit('hit', { target: a, from: null, zone: 'torso', dmg: hurt, blocked: false, armored: false, own: false, x: a.x, y: a.y, ang: a.aim + Math.PI }); }
  }

  /** What he does with his hands. If he was as good as done with it when he stops, it is done: the gun is loaded, and what he has treated himself with is gone. */
  hands(a, act, dt) {
    const { raid } = this, starts = (act === 'reload' || act === 'heal') && !a[act];
    if (a.reload && act !== 'reload' && a.reload.t > a.reload.total * 0.8) a.finishReload(raid);
    if (a.heal?.it && act !== 'heal' && a.heal.t > a.heal.total * 0.8) { const { hp } = a; a.finishHeal(raid); a.hp = hp; }     // (how he is now the host says)
    a.showHands(act, dt);
    if (starts) a.handNoise(raid, NOISE[act], act);
    if (starts && act === 'heal' && (a.heal.it = medFor(a) || medFor(a, true))) a.heal.total = def(a.heal.it).use.time || 2;      // (that he bleeds nobody tells)
    if (act === 'search') rummage(raid, a);
  }

  /** The number i + 1 comes in: the same man as on every other page. */
  bring(i, [faction, info], x, y) {
    const { raid, time } = this;                                 // (my own clock may not have been set yet: I have just woken)
    raid.spawned = i;
    const a = raid.spawnAI(faction, x, y, info) || raid.spawnAI(faction, ...raid.start, info);
    raid.spawned = raid.enemies.length;
    if (a) { a.x = x; a.y = y; a.cameAt = time; }
    return a;
  }
  /** How late it was where the host is when he said what I know from him. */
  get time() { return this.w ? this.w.t : this.raid.t - this.ago(0); }
  /** He is dead there, and nobody has told me since when: at any rate since then. */
  lay(a) { this.raid.kill(a, null, true); a.diedAt = this.time; }

  /** He is dead where the host is, or has left the map. Of one who has never been seen here only that is kept, and the place if it is known. And he may have gone home here
   *  while I had no line, but died there: then he lies there after all. */
  gone(i, a, f) {
    const { raid, w } = this, out = w ? !w.foes[i] : f.gone === 'out';                         // (the line keeps the word of the first host who said so)
    if (a && out) { if (!a.left) this.leave(a); return; }
    if (a && !a.left) { if (!a.dead || a.fallen) this.lay(a); return; }
    if (!a && (f.kind === null || !this.may(i, f.kind))) return;
    const [x, y, stock] = this.fell[i] || raid.start, who = a ? [a.faction, a.info] : newcomer(raid, f.kind, x, y), body = !out && this.fell[i] && this.bring(i, who, x, y);
    if (body) { matchStock(body, stock); this.lay(body); } else raid.enemies[i] = { n: i + 1, faction: who[0], info: who[1], dead: true, left: out, loot: null };
    raid.spawned = raid.enemies.length;
  }

  /** He is not in the raid any more, and no body stays. */
  leave(a) {
    if (this.raid.looting?.obj === a) this.raid.closeLoot();
    a.dead = a.left = true; a.loot = a.reload = a.heal = a.toss = null; a.vx = a.vy = a.alert = 0;
    if (a.brain) a.brain.state = 'patrol';
  }

  // ---------------------------------------------------------------- what happens
  /** One event of Link.frame(). Was it one of the world's? Then nobody else has to look at it. */
  hear(e) {
    const { raid } = this, foe = e.foe ?? null, a = foe === null ? null : raid.enemies[foe], up = !!a && !a.dead, shown = raid.world === 'shown';
    switch (e.type) {
      case 'door': case 'switch': case 'pay': case 'lock': this.opened(e); return true;
      case 'died': this.died(e, a); return true;
      case 'hit': this.struck(e, a); return true;
      case 'foeShot':
        if (up && shown) {
          const t = e.target !== null && e.target < SEATS ? raid.party[e.target] : null;
          a.mark = e.mark / 7.5 - 1;
          a.showShot(raid, t ? bearing(a, t) + e.error : e.aim, a.wi, true);
        }
        return true;
      case 'voice': if (up && shown && e.ago < 1) VOICES[e.line]?.(raid, a); return true;
      case 'box': if (shown) this.picked(e); return true;
      case 'pulse': { const s = up && shown ? raid.stations?.find((x) => x.n === foe + 1) : null; if (s && canMark(s, e.x, e.y)) mark(raid, s, e, e.ago); return true; }
      case 'toss': if (foe === null) return false; if (up) this.thrown(a, e); return true;
      default: return false;
    }
  }

  /**
   * One of the others says that something is open. If he stands at it, as far as I can see, it is his work, and that is said once, also when the host
   * has said before that it is open. If not, he has to say it again after a while (apply): then it is open, but whoever has done it.
   */
  opened(e) {
    const { t, party } = this.raid, n = e.type === 'pay' ? e.exit : e.n, x = this.things.find((k) => k.type === e.type && k.n === n), by = party[e.seat];
    if (!x || !by || e.open === false) return;
    const his = Math.hypot(by.x - x.x, by.y - x.y) < x.r + RAID.interactRange + T + TOP * (0.5 + Math.min(2, e.ago));
    if (!x.is() && (his || t - (x.claim ??= t) >= INSIST)) x.open(his ? by : null, this.ago(e.ago) + (x.gone?.(e.left) || 0));      // (a panel: he may say it once more long after he has pressed it)
    // Both of us have paid before either had heard of the other: the toll is his who sits lower, and I have mine back. (A line may hang for long, and by then he may be out.)
    // So it is with two keys to one door.
    if (e.own && x.paid && e.seat < this.raid.player.seat) {
      if (x.type === 'door') wornInVain(this.raid, x.paid);
      else { this.raid.profile.credits += x.o.cost || 0; emit('toast', { msg: `仲間も払っていた。${fmt(x.o.cost || 0)} CR が戻った`, kind: 'info' }); }
      x.paid = false;
    }
    if (!his || x.known) return;
    x.known = true;
    if (e.ago < 8) emit('mate', { ...x.mate, a: by });
  }

  /**
   * Once for everybody, and he lies where he lies on the other pages. What counts is the word of my host; whoever becomes that a moment later has it
   * counted then (show). Do I lead, then the last one's still counts, and what anybody says of the times I have not seen (knows): his page may have slept since, too. But
   * whoever has come in here only after that, or while I led, is another man under the same number.
   */
  died(e, a) {
    const { raid, w } = this, own = raid.world === 'own', by = e.by === null ? null : raid.party[e.by] || null, here = raid.map.walkable(Math.floor(e.x / T), Math.floor(e.y / T));
    if (w?.seat !== e.seat && this.late.push([e, this.now]) > FOES) this.late.shift();
    if (own ? !a?.inv || e.foe >= this.first || e.when < a.cameAt - 1 : w?.seat !== e.seat) return;
    if (!own) this.fell[e.foe] = here ? [e.x, e.y, e.stock] : null;
    if (!a?.inv) { if (a) a.left = true; return; }                                             // (nobody has seen him here yet: now that the place is known, gone lays him there)
    const seen = a.fallen && dist2(a.x, a.y, e.x, e.y) < (2 * T) ** 2;                         // (I have seen him fall, a step from there: nobody shifts him now)
    if (here && !seen && !(own && a.dead && !a.fallen)) { a.x = e.x; a.y = e.y; }
    if (!own && by) overdue(raid, by, e.x, e.y);
    const quiet = e.ago > 1 || raid.t - this.ago(0) - e.when > LATE, fell = !a.dead || a.fallen;      // (it may be said once more long after it has happened: bodies, lies)
    if ((a.thrownAt || nearing(raid, a)) && (raid.isMe(by) || e.helpers?.[raid.seat])) a.lastHit ??= { zone: 'torso', cls: 'throw', m: 0 };      // (a throw of mine has met him over there, though not as I see it: raid/throw.js)
    if (!own || fell) matchStock(a, e.stock);
    raid.kill(a, raid.isMe(by) && !a.lastHit ? null : by, quiet, !!e.helpers?.[raid.seat] || partOf(a, raid.seat));      // (mine only if I have hit him; and a hit that came too late over there was one)
    a.diedAt = fell ? e.when : Math.min(a.diedAt, e.when);
    if (quiet && fell) this.fallen(a, by);                       // I lead, and there may be somebody for whom the one who says so has never been the host
  }

  // ---------------------------------------------------------------- shots at enemies, where not all of them are thought for here
  /** A round of mine has met one (Actor.takeHit): what it did is worked out. The pellets of a shell that did the same go together; but of its wounds everyone is told. */
  landed({ target: a, zone, dmg, blocked, armored, bled, lasts, shot, blade }) {
    const h = { foe: a.n - 1, shot, blade, part: ZONES.indexOf(zone) + (armored ? 3 : 0), blocked, lasts }, same = this.mine.find((x) => Object.keys(h).every((k) => x[k] === h[k]) && !(bled && x.bled));
    if (same) { same.dmg += dmg; same.bled ||= bled; } else this.mine.push({ ...h, dmg, bled });
  }
  /** Before anything new is heard: what I have hit since the last frame. */
  tellHits() {
    const { raid } = this;
    for (const h of this.mine.splice(0)) this.note(h.foe, raid.seat, this.co.tell('hit', { foe: h.foe, dmg: h.dmg, part: h.part, flags: (h.bled ? 1 : 0) | (h.blocked ? 2 : 0) | (h.lasts ? 4 : 0) | (h.blade ? 8 : 0) }), h.dmg);
  }
  note(foe, seat, nth, dmg) { (this.hits[foe] = (this.hits[foe] || NOBODY).filter((h) => this.now - h.at < KEPT)).push({ seat, nth, dmg, at: this.now }); }
  /** So much has been taken off this enemy that the state s of him does not contain yet. */
  open(foe, s) { let n = 0; for (const h of this.hits[foe] || NOBODY) if (!s.need || h.nth >= s.need[h.seat]) n += h.dmg; return n; }

  /** Was he on his feet when he did what I hear of only now, `ago` s later? The line may bring his last hits and throws together with his end. */
  wasUp(seat, ago) { return counts(this.raid.party[seat]) || this.now - (this.ended[seat] ?? -Infinity) < AFTER + ago; }

  /**
   * One of the others has hit an enemy. Can that be? He is up, or has been until a moment ago; from where I see him one of his guns reaches that far, and one
   * shot of it can do so much. Then I book it if I think for the enemies, just as if it had been done here; else it only shows, and is remembered.
   */
  struck(e, a) {
    const { raid } = this, by = raid.party[e.seat], own = raid.world === 'own', zone = ZONES[e.part % 3], armored = e.part > 2, blocked = armored && !!(e.flags & 2);
    if (!raid.co || !a?.inv || !by || e.part > 5 || !(e.dmg > 0) || (a.dead && !a.fallen)) return;
    if (!this.wasUp(e.seat, e.ago)) return;
    const far = Math.hypot(a.x - by.x, a.y - by.y);
    if (e.ago > LATE) return;
    const blade = e.flags & 8;
    if (blade) {
      // Same displacement allowance as a round, but no credit for the range or power of a carried gun.
      if ((e.flags & 4) || far > REACH * T + ROOM_FOR + TOP * e.ago || e.dmg > POWER * COMBAT.mul[zone] + .5) return;
    } else if (!by.weapons.some((w) => { const d = w && gunDef(w); return d && far < (d.range || 900) + ROOM_FOR + TOP * e.ago && e.dmg <= hardest(d); })) return;
    if (!own) {
      const s = this.news[e.foe];
      if (s?.need && e.nth < s.need[e.seat]) { a.dealt[e.seat] += e.dmg; return; }               // (what I see contains it already)
      this.note(e.foe, e.seat, e.nth, e.dmg);
    }
    a.dealt[e.seat] += e.dmg;
    if (a.fallen) return;
    const last = a.hp - e.dmg, d = by.weaponDef();
    a.hp = own ? last : Math.max(1, last);
    a.hurtT = 0; a.lastAttacker = by;
    if (armored) a.dent(zone, e.dmg, blocked, blade ? DENT : ROUNDS.find((x) => x.caliber === d?.caliber)?.armorDmg);
    if (e.flags & 1 && a.bleed < COMBAT.bleedMax) { a.bleed++; a.bledBy = by; if (e.ago < 1) emit('bleed', { a }); }
    if (e.ago < 1) emit('hit', { target: a, from: by, zone, dmg: e.dmg, blocked, armored, own: false, x: a.x, y: a.y, ang: Math.atan2(a.y - by.y, a.x - by.x), seen: true });
    if (!own) return;
    if (a.hp <= 0) raid.kill(a, by); else if (e.flags & 4) leave(raid, d?.tr === 'slow' ? { tr: 'slow' } : { stop: true }, a);
  }

  thrown(a, e) {
    const id = throwOf(e.kind), d = id && def(id), own = carriedThrows(a).find((x) => x.id === id);
    if (!d || e.ago > (d.fuse || 0) + 1 || dist2(e.x, e.y, a.x, a.y) > (4 * T) ** 2 || Math.hypot(e.tx - e.x, e.ty - e.y) > throwRange(a, d) + T) return;
    if (own) { if (own.it.n > 1) own.it.n--; else a.removeCarried(own.it); }
    showThrow(this.raid, a, { id, x: e.x, y: e.y, tx: e.tx, ty: e.ty, fuse: d.fuse || 0.1 }, e.ago);
  }

  /**
   * A rival has taken the best piece out of the crate (0) or from a body (its number). Who it was has come just before, as a number beyond all bodies.
   * My box is my own, but he has been at it here as well (unless I am at it: pocketBest).
   */
  picked({ n, t }) {
    const { raid, taker: a } = this, c = n ? raid.enemies[n - 1] : raid.supplyDrop?.container;
    this.taker = n > FOES ? raid.enemies[n - FOES - 1] : null;
    if (n > FOES || a?.faction !== 'rival' || a.dead || this.picks[n] === t || !(c?.grid || c?.loot)) return;
    this.picks[n] = t;
    if (c.grid && !c.opened) { c.opened = true; emit('open', { c }); }
    pocketBest(raid, a, c);
  }

  // ---------------------------------------------------------------- who thinks
  /** From now on I do. Everybody goes on from where and how he is shown; if nobody else has led since I did, mine have only stood still. */
  lead(link) {
    const { raid } = this, { foes } = link, last = this.w;
    this.knows(raid.t - this.ago(0), 0);
    if (foes.length && foes !== this.had) {
      this.figures(foes, 0);
      if (last) raid.nextReinforce = Math.max(raid.t, last.t + last.wave);                     // the next ones come when they would have come
      for (const a of raid.enemies) if (a?.brain && !a.dead) {
        const s = foes[a.n - 1]?.state, p = raid.map.moveCircle(a.x, a.y, a.r, 0, 0);
        a.x = p.x; a.y = p.y;                                    // beyond the last place known he may have been shown walking into a wall
        aiTake(raid, a, s ? s.alert : 0, s?.act, s ? this.target(a, s.target) : null);
      }
      if (raid.supplyDrop) callOn(raid.supplyDrop);
    }
    this.had = foes; this.first = raid.enemies.length; raid.world = 'own'; this.anew();
    for (const [e, t] of this.late.splice(0)) if (this.now - t < AGAIN && this.missed(e.when)) this.died({ ...e, ago: e.ago + this.now - t }, raid.enemies[e.foe]);        // said a moment before I was it
    this.bodies(this.now - this.back < LATELY ? Infinity : LATELY); this.settle(foes);
  }
  /** What the last host may not have booked any more counts now: it is my word. Who has fallen here is dead, and so is he for whom the others' hits have been enough. */
  settle(foes) {
    const { raid } = this;
    raid.enemies.forEach((a, i) => {
      const s = foes[i]?.state, l = this.hits[i], open = s && l?.length ? this.open(i, s) : 0;
      if (a?.fallen) raid.kill(a, raid.player); else if (a?.brain && !a.dead && open && s.hp * a.maxHp - open <= 0) raid.kill(a, raid.party[l[l.length - 1].seat]);
    });
    this.hits = [];
  }
  /** From now on another page does, or nobody (I have just woken, or have no line). */
  follow() { this.raid.world = 'shown'; this.anew(); }
  anew() { this.w = null; this.news = []; this.risen = []; for (const x of this.things) x.odd = x.claim = null; }

  /** Whom he fights: a seat, or 4 for another enemy, and then most likely the nearest one the way he looks. */
  target(a, seat) {
    const { raid } = this; let best = null, bd = 900 ** 2;
    if (seat !== SEATS) return seat === null ? null : raid.party[seat] || null;
    for (const o of raid.actors) {
      const q = o.kind !== 'ai' || o.dead || !raid.hostile(a, o) ? Infinity : dist2(a.x, a.y, o.x, o.y) * (Math.abs(angleDiff(a.aim, Math.atan2(o.y - a.y, o.x - a.x))) > 0.5 ? 9 : 1);
      if (q < bd) { bd = q; best = o; }
    }
    return best;
  }
}
