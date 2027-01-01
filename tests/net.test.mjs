// The line of a raid without the raid (js/net/codec.js, link.js, seat.js): what is sent comes back, nonsense does no harm, whatever happens
// arrives once, and one page moves the enemies.   node --test tests/net.test.mjs     How good it looks: node tools/netsim.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { encode, decode, near, before, cleanName, fingerprint, roomName, EVENT_TYPES, LIMIT, PROTOCOL } from '../js/net/codec.js';
import { Link, Playout, Track, TOP, OFTEN } from '../js/net/link.js';
import { Seat } from '../js/net/seat.js';
import { makeRng } from '../js/core/util.js';
import { PLAYER } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { DESTINATIONS } from '../js/data/maps.js';
import { TRAITS } from '../js/data/traits.js';
import { partFits } from '../js/game/gun.js';
import { newProfile, beginRaid } from '../js/game/profile.js';
import { SKILLS, STRENGTH, MAX, valueAt } from '../js/game/skills.js';
import { FX_CAP } from '../js/raid/body.js';
import { Raid } from '../js/raid/raid.js';
import { makeRoom, memoryBus, handClock } from './fakeroom.mjs';
import { simulate, fullest, bytes, cost, pct } from '../tools/netsim.mjs';

// ------------------------------------------------------------------ the records
const PI = Math.PI, T18 = 2 ** 18 - 1, GAITS = ['stand', 'sneak', 'walk', 'sprint'], bool = [false, true];
const span = (from, to, step = 1, up = false) => ({ from, to, step, up }), or = (...o) => o;
const place = { x: span(0, 16383), y: span(0, 16383) }, foe = span(0, 254), foeOrNone = or(null, foe), seatOrNone = or(null, 0, 1, 2, 3), target = or(null, 0, 1, 2, 3, 4), exit = span(0, 8);
/** What may come out of every record, written down here once more and on purpose not taken from codec.js: a mistake there must not confirm itself. */
const MAY = {
  me: {
    at: span(0, T18), x: span(0, 16383.5, 0.5), y: span(0, 16383.5, 0.5), face: span(-PI, PI, PI / 128), aim: span(-PI, PI, PI / 256), gait: GAITS, hp: span(0, 1, 1 / 63, true),
    life: ['up', 'down', 'dead', 'out'], act: ['', 'reload', 'heal', 'throw', 'search', 'unlock', 'help', 'radio', 'exit', 'away', 'strike'], gun: span(0, 3), lamp: span(0, 3), laser: bool, bleed: bool, exit: or(null, exit), rest: span(0, 63), paid: bool,
  },
  look: { gun0: span(0, 16383), gun1: span(0, 16383), quiet0: bool, quiet1: bool, reach0: span(0, 3048, 24), reach1: span(0, 3048, 24), armor: span(0, 7), helmet: span(0, 7), pack: span(0, 3), skill: span(0, 3), loud: span(0, 1.55, 0.05) },
  follow: { host: span(0, 3), term: span(0, 1023), raid: span(0, 63) },
  ack: { need: Array(4).fill(span(0, 65535)), to: span(0, 3), heard: span(0, T18), held: span(0, 255) },
  own: { age: span(0, 63), aim: span(-PI, PI, PI / 512) },
  foes: { age: span(0, 63), aim: span(-PI, PI, PI / 512), foe, target, error: span(-0.896, 0.8925, 0.0035), mark: span(0, 15) },
  hit: { foe, dmg: span(0, 2047.5, 0.5), part: span(0, 7), flags: span(0, 15) },
  door: { n: span(0, 7), open: bool, own: bool }, switch: { n: span(0, 3), left: span(0, 63.5, 0.5) }, pay: { exit, own: bool }, lock: { n: span(0, 63) }, box: { n: span(0, 510) },
  died: { foe, by: seatOrNone, head: bool, helpers: Array(4).fill(bool), when: span(0, 2047), stock: span(0, 2 ** 24 - 1), ...place },
  toss: { kind: span(0, 255), foe: foeOrNone, ...place, tx: span(0, 16383), ty: span(0, 16383), fuse: span(0, 12.75, 0.05) },
  noise: { kind: span(0, 15), r: span(0, 2016, 32) }, voice: { foe, line: span(0, 15) }, help: { who: span(0, 3) }, call: { kind: span(0, 15), ...place },
  out: { how: ['left', 'dead', 'exit'], exit: or(null, exit) }, pulse: { foe, rage: bool, ...place },
  world: {
    t: span(0, T18), doors: Array(8).fill(bool), switches: Array(4).fill(bool), exits: Array(9).fill(span(0, 3)), locks: Array(64).fill(bool), until: Array(4).fill(span(0, 63.5, 0.5)),
    supply: span(0, 15), sx: span(0, 511), sy: span(0, 511), tide: span(0, 3), signal: span(0, 7), signalT: span(0, 127), wave: span(0, 255),
  },
  foe: {
    ...place, aim: span(-PI, PI, PI / 64), gait: GAITS, alert: span(0, 3), act: ['', 'reload', 'heal', 'throw', 'search', 'radio', 'exit'], hp: span(0, 1, 1 / 31, true),
    target, gun: span(0, 1), lamp: bool, laser: bool,
  },
};
const EVENT_AT = span(0, 4095);
/** What a broken field may be besides: null, but only where nth or a word can miss. */
const ORNULL = new Set(['exit', 'by', 'foe', 'target', 'act', 'how']);

/** Is v something that `may` says? */
function fits(may, v) {
  if (Array.isArray(may)) return may.some((m) => (m !== null && typeof m === 'object' ? fits(m, v) : m === v));
  if (typeof v !== 'number' || !(v >= may.from - 1e-9 && v <= may.to + 1e-9)) return false;
  const n = v / may.step; return may.step === PI || Math.abs(n - Math.round(n)) < 1e-6;
}
/** A row of so many of the same kind, as MAY has it. */
const isRow = (may) => Array.isArray(may) && may.length > 2 && may.every((m) => m === may[0]);
function checkRecord(name, o, broken = false) {
  const may = MAY[name];
  for (const k in may) {
    const row = isRow(may[k]), v = o[k];
    if (row ? !(v.length === may[k].length && v.every((x) => fits(may[k][0], x))) : !(fits(may[k], v) || (broken && v === null && ORNULL.has(k)))) assert.fail(`${name}.${k}: ${v}`);
  }
  for (const k in o) if (!(k in may || k === 'type' || k === 'at' || (name === 'world' && (k === 'later' || k === 'foes')))) assert.fail(`${name}: ${k} is new`);
}
/** Everything that decode() gives, or it says why not. */
function checkMessage(d) {
  for (const k of ['me', 'look', 'follow', 'ack', 'world']) if (d[k]) checkRecord(k, d[k], true);
  assert.ok(d.name === null || (typeof d.name === 'string' && [...d.name].length <= 8));
  if (d.shots) {
    assert.ok(d.shots.own.length <= 31 && d.shots.foes.length <= 63);
    for (const x of d.shots.own) checkRecord('own', x);
    for (const x of d.shots.foes) { assert.notEqual(x.foe, null); checkRecord('foes', x, true); }
  }
  if (d.events) {
    assert.ok(fits(span(0, 65535), d.events.first) && d.events.list.length <= 255);
    for (const e of d.events.list) if (e) {
      assert.ok(EVENT_TYPES.includes(e.type) && fits(EVENT_AT, e.at)); checkRecord(e.type, e, true);
      if (['hit', 'died', 'voice', 'pulse'].includes(e.type)) assert.notEqual(e.foe, null);
      if (e.type === 'pay') assert.notEqual(e.exit, null);
    }
  }
  if (d.world) {
    assert.ok(d.world.foes.length <= 255 && d.world.later.length <= d.world.foes.length);
    for (const k of d.world.later) assert.ok(fits(span(0, 7), k));
    for (const f of d.world.foes) if (f !== null && f !== 'dead') checkRecord('foe', f, true);
  }
}

/** Any value that `may` says; edge: 0 the smallest, 1 the largest, otherwise somewhere, and not on a step. */
function some(may, r, edge = -1) {
  if (isRow(may)) return may.map((m) => some(m, r, edge));
  if (Array.isArray(may)) { const m = edge === 0 ? may[0] : edge === 1 ? may[may.length - 1] : r.pick(may); return m !== null && typeof m === 'object' ? some(m, r, edge) : m; }
  return edge === 0 ? may.from : edge === 1 ? may.to : may.step === 1 ? r.int(may.from, may.to) : r.range(may.from, may.to);
}
const someOf = (name, r, edge) => Object.fromEntries(Object.entries(MAY[name]).map(([k, may]) => [k, some(may, r, edge)]));
/** The same as before, as near as the steps allow? A share is never rounded down. */
function same(name, was, is) {
  for (const k in MAY[name]) {
    const may = MAY[name][k], a = was[k], b = is[k];
    if (Array.isArray(a)) { a.forEach((v, i) => same_(may[0], v, b[i], `${name}.${k}[${i}]`)); continue; }
    same_(Array.isArray(may) ? may.find((m) => m !== null && typeof m === 'object') : may, a, b, `${name}.${k}`);
  }
}
function same_(may, a, b, what) {
  if (typeof a !== 'number' || !may) { assert.equal(b, a, what); return; }
  let d = b - a; if (may.from === -PI) d = Math.abs(d) > PI ? 2 * PI - Math.abs(d) : Math.abs(d);
  assert.ok(may.up ? d > -1e-6 && d < may.step + 1e-9 : Math.abs(d) <= may.step / 2 + 1e-9, `${what}: ${a} came back as ${b}`);
}
/** A whole message full of any values. */
function someMessage(r, edge = -1) {
  const list = (n, f) => Array.from({ length: n }, (_, i) => f(i)), living = () => someOf('foe', r, edge), foes = list(r.int(0, 60), () => (r() < 0.6 ? living() : r() < 0.5 ? 'dead' : null));
  return {
    me: someOf('me', r, edge), look: someOf('look', r, edge), follow: someOf('follow', r, edge), ack: someOf('ack', r, edge), name: r.pick(['', '同業者1', 'a"b\\c', '🦊🦊🦊']),
    shots: { own: list(r.int(0, 31), () => someOf('own', r, edge)), foes: list(r.int(0, 63), () => someOf('foes', r, edge)) },
    events: { first: some(span(0, 65535), r, edge), list: list(r.int(0, 26), () => { const type = r.pick(EVENT_TYPES); return { ...someOf(type, r, edge), type, at: some(EVENT_AT, r, edge) }; }) },
    world: r() < 0.7 ? { ...someOf('world', r, edge), foes, later: list(r.int(0, foes.length), () => r.int(0, 7)) } : null,
  };
}

test('what is written comes back: every field at its limits and in between', () => {
  const r = makeRng(1), seen = new Set();
  for (let i = 0; i < 1500; i++) {
    const o = someMessage(r, i < 20 ? i % 2 : -1), sent = encode(o), d = decode(JSON.parse(JSON.stringify(sent)));
    checkMessage(d);
    for (const k of ['me', 'look', 'follow', 'ack']) same(k, o[k], d[k]);
    assert.equal(d.name, o.name);
    assert.equal(d.shots.own.length, o.shots.own.length); o.shots.own.forEach((x, k) => same('own', x, d.shots.own[k]));
    assert.equal(d.shots.foes.length, o.shots.foes.length); o.shots.foes.forEach((x, k) => same('foes', x, d.shots.foes[k]));
    assert.equal(d.events.first, o.events.first); assert.equal(d.events.list.length, o.events.list.length);
    o.events.list.forEach((x, k) => { const y = d.events.list[k]; seen.add(x.type); assert.equal(y.type, x.type); assert.equal(y.at, x.at); same(x.type, x, y); });
    if (!o.world) { assert.equal(sent.w, null); assert.equal(d.world, null); continue; }
    same('world', o.world, d.world); assert.deepEqual(d.world.later, o.world.later); assert.equal(d.world.foes.length, o.world.foes.length);
    o.world.foes.forEach((f, k) => { if (f && f !== 'dead') same('foe', f, d.world.foes[k]); else assert.equal(d.world.foes[k], f); });
  }
  assert.deepEqual([...seen].sort(), [...EVENT_TYPES].sort(), 'every kind of event was among them');
  for (const type of EVENT_TYPES) assert.ok(MAY[type], type + ' is known here');
});

test('both guns pass the old 13-bit limit, without moving the other fields or a death event', () => {
  assert.ok(PROTOCOL >= 5);
  const r = makeRng(806);
  for (const [gun0, gun1] of [[8191, 8192], [8192, 8191], [16383, 0], [0, 16383]]) {
    const look = { ...someOf('look', r), gun0, gun1 };
    const events = { first: 94, list: [
      { type: 'died', at: 5, ...someOf('died', r), stock: 0xffffff },
      { type: 'door', at: 6, n: 3, open: true, own: true },
    ] };
    const d = decode(encode({ look, events }));
    same('look', look, d.look);
    for (const [i, e] of events.list.entries()) {
      assert.equal(d.events.list[i].type, e.type);
      same(e.type, e, d.events.list[i]);
    }
  }
});

test('what is out of range becomes the nearest that can be said, never something else', () => {
  const d = decode(encode({
    me: { at: 2 ** 18 + 5, x: -40, y: 1e9, face: 7, aim: -100, gait: 'flying', hp: 0.0001, life: undefined, act: 'dancing', gun: NaN, lamp: Infinity, exit: 9 }, look: null,
    shots: { own: Array.from({ length: 40 }, (_, i) => ({ age: 60 - i, aim: 0 })), foes: null }, events: { first: 7, list: [{ type: 'hit', at: 4096 + 3, foe: 255, dmg: 900 }, { type: 'switch', at: 1, n: 3, left: 99 }] },
  }));
  assert.deepEqual([d.me.at, d.me.x, d.me.y, d.me.gait, d.me.life, d.me.act, d.me.gun, d.me.lamp, d.me.exit], [5, 0, 16383.5, 'stand', 'up', '', 0, 3, null]);
  assert.ok(d.me.hp > 0 && d.me.hp < 0.02, 'who has a little left is not shown with nothing');
  assert.ok(Math.abs(d.me.face - (7 - 2 * PI)) < 0.02 && Math.abs(Math.sin(d.me.aim - -100)) < 0.01, 'a direction goes round');
  assert.equal(d.look.gun0, 0); assert.equal(d.shots.own.length, 31); assert.equal(d.shots.own[30].age, 21, 'the newest shots stay');
  assert.deepEqual(d.events, { first: 7, list: [null, { type: 'switch', at: 1, n: 3, left: 63.5 }] }, 'an event about nobody is empty, and the next one keeps its number');
  assert.equal(d.world, null);
  const many = decode(encode({ world: { t: 1, foes: Array.from({ length: 300 }, (_, i) => ({ x: i })), later: Array(300).fill(9) } })).world;
  assert.equal(many.foes.length, 255); assert.equal(many.foes[254].x, 254); assert.deepEqual(new Set(many.later), new Set([1]));
});

test('200,000 pieces of nonsense: no exception, and nothing outside its range', () => {
  const r = makeRng(3), ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', ODD = ABC + ' +/="\\\u0000é日🦊';
  const LONG = { p: 15, l: 8, f: 3, a: 16, s: 40, e: 40, w: 90, n: 9 }, KEYS = Object.keys(LONG);
  const noise = (n, abc) => { let s = ''; while (n-- > 0) s += abc[Math.floor(r() * abc.length)]; return s; };
  let whole = 0, n = 0;
  const look = (d) => { const o = decode(d); checkMessage(o); n++; return o; };
  for (let i = 0; i < 120000; i++) {                             // of nearly the right length, now and then with letters that do not belong
    const k = KEYS[i & 7], o = look({ [k]: noise(LONG[k] + r.int(-1, 1) * (r() < 0.3), r() < 0.9 ? ABC : ODD) });
    if (o.me || o.look || o.follow || o.ack || o.shots || o.events || o.world) whole++;
  }
  assert.ok(whole > 2000, 'some are by chance a valid record, and still in range: ' + whole);
  let d = null;
  for (let i = 0; i < 80000; i++) {                              // real messages, damaged
    if (i % 40 === 0) d = encode(someMessage(r));
    const k = r.pick(KEYS), text = d[k] || '', at = r.int(0, text.length), how = i & 3;
    look({ [k]: how === 0 ? text.slice(0, at) : how === 1 ? text.slice(0, at) + noise(1, ABC) + text.slice(at + 1) : how === 2 ? d[r.pick(KEYS)] : text.slice(0, at) + noise(r.int(1, 3), ODD) + text.slice(at) });
  }
  for (const v of [null, undefined, 0, 1.5, true, [], {}, 'x', () => 1, new Array(5), { length: 15 }, ['A'], 'A'.repeat(1e6)]) { look(v); for (const k of KEYS) look({ [k]: v }); }
  assert.ok(n >= 200000, String(n));
});

test('one broken part leaves the others as they are', () => {
  const o = someMessage(makeRng(5)), d = encode({ ...o, world: null });
  for (const [k, name] of Object.entries({ p: 'me', l: 'look', f: 'follow', a: 'ack', s: 'shots', e: 'events' })) {
    const a = decode(d), b = decode({ ...d, [k]: d[k] + 'A' });
    assert.equal(b[name], null, name + ' with a letter too many');
    for (const q of ['me', 'look', 'follow', 'name', 'ack', 'shots', 'events']) if (q !== name) assert.deepEqual(b[q], a[q]);
  }
});

test('the longest message a raid can need fits, and its size is counted right', () => {
  const full = fullest(), d = encode(full), bare = bytes(encode({ ...full, events: {} })), back = decode(d);
  assert.ok(bytes(d) <= LIMIT && LIMIT < 4096, bytes(d) + ' bytes'); assert.ok(bytes(d) > LIMIT - 20, 'and the events fill it: ' + bytes(d));
  assert.ok(bare < 3100, 'everybody alive, all shots, the longest name: ' + bare);
  assert.equal(back.world.foes.length, 255); assert.equal(back.shots.foes.length, 63); assert.ok(back.events.list.length > 50, back.events.list.length + ' events in the same message');
  assert.ok(!/[^A-Za-z0-9_-]/.test(d.p + d.l + d.f + d.a + d.s + d.e + d.w), 'no letter that JSON would write as two');
  for (const name of ['"'.repeat(8), '\\"'.repeat(4), '\u{20BB7}'.repeat(8), 'ﷺ'.repeat(8)]) { const s = bytes(encode({ ...full, name })); assert.ok(s <= LIMIT && s > LIMIT - 20, name + ' ' + s); }
  // The table of the design: 30 alive of 45, as it was measured there, and the busiest second.
  const usual = bytes(encode({ ...full, events: {}, shots: {}, world: { ...full.world, later: [], foes: full.world.foes.slice(0, 45).map((f, i) => (i < 30 ? f : 'dead')) } }));
  assert.ok(usual < 460, usual + ' bytes in an ordinary moment');
});

test('the game of today fits into the records', () => {            // if not: widen the field in codec.js, raise PROTOCOL, and look what that makes of the longest message
  const items = Object.values(ITEMS), upTo = (k) => k.to + 1;
  const noi = (l) => Math.max(0, ...l), loudest = Math.max(...items.filter((d) => d.type === 'weapon').map((g) => {      // … and from how far a shot of the loudest gun is heard, with the loudest part in every place and the loudest round
    const parts = {}; for (const d of items) if (d.type === 'part' && d.mod?.noi > 0 && partFits(g, d)) parts[d.slot] = noi([parts[d.slot] || 0, d.mod.noi]);
    return g.noise * Object.values(parts).reduce((k, n) => k * (1 + n / 100), 1) * (1 + noi(items.filter((d) => d.type === 'ammo' && d.caliber === g.caliber).map((d) => d.noi || 0)) / 100);
  }));
  assert.ok(loudest > 2000 && loudest <= MAY.look.reach0.to, Math.round(loudest) + ' px');
  assert.ok(items.length <= MAY.look.gun0.to, items.length + ' items; 0 is none'); assert.ok(items.filter((d) => d.type === 'throw').length <= upTo(MAY.toss.kind));
  for (const [id, mapDef] of Object.entries(DESTINATIONS)) {
    const p = newProfile(), r = new Raid({ mapDef, inv: beginRaid(p), profile: p, seed: 1 }), m = r.map;
    const has = { wide: m.w, high: m.h, boxes: m.containers.length, locks: m.containers.filter((c) => c.lock).length, doors: m.doors.length, switches: r.switches.length, exits: r.extracts.length, enemies: r.actors.length };
    const most = { wide: 512, high: 512, boxes: upTo(MAY.box.n), locks: upTo(MAY.lock.n), doors: upTo(MAY.door.n), switches: upTo(MAY.switch.n), exits: upTo(exit), enemies: 84, secs: MAY.died.when.to };
    has.secs = r.timeLimit + 300;                                // the tide after it lets nobody live for minutes (RAID.tide)
    for (const k in has) assert.ok(has[k] <= most[k], `${id}: ${has[k]} ${k}, the records hold ${most[k]}`);
  }
  const skill = valueAt(SKILLS.run.fx.find((f) => f[0] === 'fast'), MAX) * STRENGTH, gear = Math.max(1, ...items.map((d) => d.speedMul || 1));
  const run = PLAYER.speed.sprint * gear * TRAITS.light.k * (1 + skill / 100) * (1 + FX_CAP.run[1] / 100);
  assert.ok(run < TOP, `somebody can run ${run.toFixed(0)} px/s: raise TOP in link.js, or he jumps on every other page`);
  // The fastest a gun can fire: the best part in every slot, and fired for so long that it runs at its full speed. Who shoots through one enemy hits two.
  const quicker = items.filter((d) => d.type === 'part' && d.mod?.rpm > 0); let fastest = 0;
  for (const g of items.filter((d) => d.type === 'weapon' && d.rpm)) {
    const more = {}; for (const p of quicker) if (partFits(g, p)) more[p.slot] = Math.max(more[p.slot] || 0, p.mod.rpm);
    const shots = g.rpm / 60 * (1 + Object.values(more).reduce((a, b) => a + b, 0) / 100) * (g.tr === 'spin' ? 1 + TRAITS.spin.max : 1); fastest = Math.max(fastest, shots);
    assert.ok(shots < OFTEN.shot && shots * (g.tr === 'bore' ? 2 : 1) < OFTEN.hit, `${g.id} fires ${shots.toFixed(1)} times a second: raise OFTEN in link.js, or the others lose shots and hits of it`);
  }
  assert.ok(fastest > 25, 'the fastest one fires ' + fastest);
});

test('writing and reading the largest world takes no time', () => {
  const o = { ...fullest(), shots: {}, events: {} }, d = encode(o), w = cost(() => encode(o)), r = cost(() => decode(d));
  assert.ok(w < 0.5 && r < 0.5, `write ${w.toFixed(3)} ms, read ${r.toFixed(3)} ms (0.06 each where it was written; the limit is for slow machines)`);
});

test('a call sign is plain text of at most eight letters', () => {
  for (const [a, b] of [
    ['  渡し守  ', '渡し守'], ['a\u202Eb\u200Bc\u0007d', 'abcd'], ['123456789', '12345678'], ['🦊🦊🦊🦊🦊🦊🦊🦊🦊', '🦊🦊🦊🦊🦊🦊🦊🦊'], ['a \n\t b', 'a b'], ['1234567  9', '1234567'],
    ['\u3164\u2800\uFEFF', ''], ['\uD800a', 'a'], ['x'.repeat(1e6), 'xxxxxxxx'], [null, ''], [{}, ''], [12, ''],
  ]) assert.equal(cleanName(a), b);
  assert.equal(decode(encode({ name: '<b>"\\&' })).name, '<b>"\\&', 'and what the page makes of it is the business of textContent');
});

test('the name of the room and the sum of the items tell different versions apart', () => {
  assert.equal(roomName('K7QM'), `fl${PROTOCOL}-k7qm`);
  for (const code of ['A2AA', 'Z9ZZ', 'K7RM']) assert.match(roomName(code), /^[a-z0-9][a-z0-9_.-]{0,47}$/, 'what the platform allows');
  const a = fingerprint(['knife', 'rope', 'lamp']);
  for (const other of [['rope', 'knife', 'lamp'], ['knife', 'rope'], ['kniferope', 'lamp'], ['knife', 'rope', 'lamp', ''], []]) assert.notEqual(fingerprint(other), a);
  assert.equal(fingerprint(['knife', 'rope', 'lamp']), a);
});

test('a clock that goes round is put right again', () => {
  for (const bits of [12, 18]) {
    const round = 2 ** bits;
    for (const base of [0, 5, round - 3, round + 1, 7 * round - 1, 1e8]) for (const off of [1 - round / 2, -1000, -1, 0, 1, 1000, round / 2 - 1]) {
      const n = base + off, low = ((n % round) + round) % round;
      assert.equal(near(low, bits, base), n);
      if (off <= 0) assert.equal(before(low, bits, base), n);
    }
  }
  assert.equal(before(1, 12, 0), 1 - 4096, 'what would lie in the future was one round ago');
});

// ------------------------------------------------------------------ smoothing
test('the delay fits the line, moves slowly and stays between 60 and 350 ms', () => {
  const r = makeRng(9), line = (jitter, gap, secs, p = new Playout(), from = 0) => {
    let next = 0, arrive = [], shown = null, worst = [1, 1];
    for (let f = 0; f < secs * 60; f++) {
      const now = from + f / 60;
      if (now >= from + next) { next += gap; arrive.push([now + 0.1 - (jitter / 1000) * Math.log(1 - r() * 0.999), now + 5000]); arrive.sort((a, b) => a[0] - b[0]); }
      while (arrive.length && arrive[0][0] <= now) { const [at, t] = arrive.shift(); p.hear(at, t); }
      if (p.lag === null) continue;
      const t = p.time(now); if (shown !== null) { const v = (t - shown) * 60; worst = [Math.min(worst[0], v), Math.max(worst[1], v)]; } shown = t;
    }
    return { p, delay: p.lag - p.best, worst };
  };
  const calm = line(1, 1 / 12, 20), rough = line(60, 1 / 12, 20), wild = line(400, 1 / 12, 20), quick = line(0.1, 1 / 30, 20);
  assert.ok(calm.delay > 0.09 && calm.delay < 0.12, 'one interval and a little: ' + calm.delay); assert.ok(rough.delay > 0.18 && rough.delay < 0.35, 'rough ' + rough.delay);
  assert.ok(Math.abs(wild.delay - 0.35) < 0.02, 'never more: ' + wild.delay); assert.ok(quick.delay >= 0.06 && quick.delay < 0.08, 'never less: ' + quick.delay);
  for (const x of [calm, rough, wild, quick]) assert.ok(x.worst[0] > 0.87 && x.worst[1] < 1.07, 'time runs on evenly: ' + x.worst);
  const p = new Playout(); p.hear(10, 9.96); assert.ok(Math.abs(10 - p.time(10) - 0.19) < 1e-9, 'one message says nothing of the line yet: 150 ms to begin with');
});

test('a message that hangs now and then does not make everything late', () => {
  const p = new Playout(); let due = 0;
  for (let i = 0; i < 12 * 30; i++) { const t = i / 12, hangs = i % 45 === 20 ? 0.35 : 0; due = Math.max(due + 0.0001, t + 0.08 + hangs); p.hear(due, t); p.time(due); }     // those behind it come with it
  assert.ok(p.want - p.best < 0.12, 'the delay is ' + (p.want - p.best));
});

test('a page whose clock stood still while it slept, or mine, is believed again within a second or so', () => {
  for (const jump of [-6, 6, 400, -400]) {
    const p = new Playout();
    let off = 0, right = null;
    for (let f = 0; f < 60 * 14; f++) {
      const now = f / 60;
      if (f === 60 * 10) off = jump;                             // -: his clock has lost the time, +: mine has
      if (f % 5 === 0) p.hear(now + 0.08, now + off);
      if (f > 30) { const d = now - (p.time(now) - off); if (now > 10 && right === null && d > 0.05 && d < 0.4) right = now - 10; }
    }
    assert.ok(right !== null && right < 1.6, `${jump} s: right again after ${right}`);
  }
});

test('a figure goes on a little when nothing comes, then stands; what comes late does not make it jump', () => {
  const at = (x) => ({ x, y: 0, aim: 0 }), k = new Track(), step = 1 / 60;
  for (let i = 0; i <= 10; i++) k.push(i / 12, at(i * 15));      // 180 px/s
  const last = 10 / 12, seen = [];
  for (let t = 0.5; t < last + 1; t += step) { k.show(t); seen.push([t, k.x]); }
  const x = (t) => seen.reduce((b, s) => (Math.abs(s[0] - t) < Math.abs(b[0] - t) ? s : b))[1];
  assert.ok(Math.abs(x(0.7) - 126) < 1.6, 'in between on the way: ' + x(0.7)); assert.ok(Math.abs(x(last + 0.1) - 168) < 1.6, 'a little further: ' + x(last + 0.1));
  assert.ok(Math.abs(k.x - 177) < 0.01, '150 ms and no more: ' + k.x);
  k.push(last + 1, at(150)); let before = k.x, most = 0;          // he had turned round: 27 px from where he is shown
  for (let t = last + 1; t < last + 2; t += step) { k.show(t); most = Math.max(most, Math.abs(k.x - before)); before = k.x; }
  assert.ok(most < 6 && Math.abs(k.x - 150) < 0.5, `the difference fades: at most ${most} px a frame, ends at ${k.x}`);
  k.push(last + 3, at(2000)); k.show(last + 2.9); assert.ok(k.x < 200, 'nobody runs that fast: no way is drawn ' + k.x); k.show(last + 3); assert.equal(k.x, 2000);
  const on = (l, t) => { const f = new Track(); for (const [t, x] of l) f.push(t, at(x)); f.show(t); return f; };
  assert.ok(on([[0, 0], [0.083, 15], [0.166, 30], [0.176, 35.5]], 0.276).x < 60, 'two messages 10 ms apart do not say how fast he is');
  assert.equal(on([[0, 0], [0.05, 0], [3, 200]], 3.15).x, 200, 'nor does one from 3 s ago');
  for (const [x, shown] of [[90, 0], [100, 100]]) {
    const f = on([[0, 0]], 0); f.turn(); f.push(50, at(x)); f.show(50);
    assert.equal(f.x, shown, 'another host says he is somewhere else: up to 3 m that fades, beyond it he is set there');
  }
  const late = new Track(); late.push(5, at(1)); late.show(4.9); assert.equal(late.state, null, 'nobody is there before his time'); late.show(5); assert.equal(late.x, 1);
  const round = new Track(); round.push(0, { ...at(0), aim: 3.1 }); round.push(0.1, { ...at(0), aim: -3.1 }); round.show(0.05);
  assert.ok(Math.abs(Math.abs(round.aim) - PI) < 0.01, 'turns the short way: ' + round.aim);
});

// ------------------------------------------------------------------ whole pages
const SIZE = [4000, 3000];
/** Which hosts have made this world what it is, one after the other, written into its 64 locks. */
const toLocks = (line) => Array.from({ length: 64 }, (_, i) => line[i >> 2] === String(i & 3));
const fromLocks = (l) => Array.from({ length: 16 }, (_, k) => l.slice(k * 4, k * 4 + 4).indexOf(true)).filter((i) => i >= 0).join('');

/**
 * n pages in one raid for `secs` seconds. script: [s, what, page, more], what being sleep, wake, cut (more: nobody notices), mend, close, dies, away
 * (more: it still hears, like a tab on a PC), back. halts: a page that sleeps has a clock that does not run on. start: when the pages begin, s.
 * each(now, pages): before every frame.
 */
function raid(n, secs, { net = {}, script = [], seed = 1, start = [], halts = false, each = () => {}, fps = 60, foes = 3 } = {}) {
  const time = handClock(), bus = memoryBus(), rand = makeRng(seed), rng = makeRng(seed + 50), seats = Array.from({ length: n }, (_, i) => 'peer' + i), line = { latency: 100, jitter: 20, ...net };
  const pages = seats.map((peer, i) => ({
    i, skew: rng.range(0, 6000), room: makeRoom({ bus, clock: time, peer, rand, net: line }), life: 'up', x: 500 + 100 * i, y: 700, asleep: false, gone: false, wait: null,
    host: 0, line: '0', w: 0, t: 0, foes: Array(foes).fill(true), dead: new Set(), // his world: whom he follows, who has made it, its number, how late it is, who lives
    got: [], roles: [], rose: 0, clock: null,                    // what he has heard, how often somebody dead has stood up, the time of the raid that he was shown last
  }));
  const out = { pages, two: 0, still: 0, time, back: [], early: 0, steps: 0 };
  // Every host who takes over makes a new world out of the one he has. The number stands where the supply crate is.
  const worlds = [{ parent: -1, from: 0 }], path = (w) => (w < 0 ? [] : [...path(worlds[w].parent), w]);
  /** s that p has seen and that have never happened in world w */
  const lost = (p, w) => {
    const a = path(p.w), b = path(w), from = (x) => (x === undefined ? Infinity : worlds[x].from); let k = 0;
    while (k < a.length && a[k] === b[k]) k++;
    return p.t - Math.min(from(a[k]), from(b[k]));               // the two have been the same until one of them split off
  };
  const begin = (p) => {
    const room = { ...p.room, onPeers: (f, dead) => p.room.onPeers((c) => { if (p.asleep && !p.hears) p.wait = () => f(c); else f(c); }, dead) };       // a page that sleeps hears of nothing until it wakes
    p.link = new Link({ room, seats, me: p.i, size: SIZE, clock: () => time.now() / 1000 + p.skew, say: (lead) => {
      if (lead && p.host !== p.i) out.early++;                   // asked for his world, and nobody has told him yet that he leads
      return {
        me: { x: p.x, y: p.y, face: 0, aim: 0, gait: 'walk', hp: 1, life: p.life, act: '' }, name: 'p' + p.i,
        world: lead ? { t: p.t, locks: toLocks(p.line.slice(1)), sx: p.w & 255, sy: p.w >> 8, foes: p.foes.map((alive, k) => (alive ? { x: 600 + 40 * k, y: 800, aim: 0, gait: 'stand', hp: 1, target: 0 } : 'dead')) } : null,
      };
    } });
  };
  const frame = (p) => {
    for (const e of p.link.frame()) {
      if (e.type !== 'role') { p.got.push({ ...e, on: time.now() / 1000 }); if (e.type === 'died') p.foes[e.foe] = false; continue; }
      p.roles.push([time.now() / 1000, e.state, e.seat]);
      if (e.state === 'lead' && p.host !== p.i) {
        worlds.push({ parent: p.w, from: p.t }); p.w = worlds.length - 1; p.line += p.i;
        p.link.foes.forEach((f, k) => { p.foes[k] = !f.gone; });  // he takes them over as they are shown, the dead as well
      }
      p.host = e.seat;
    }
    if (p.link.seat.leads) p.t += 1 / fps; else p.link.foes.forEach((f, k) => { p.foes[k] = !f.gone; if (f.gone) p.dead.add(k); else if (p.dead.delete(k)) p.rose++; });
    const w = p.link.world, no = w && (w.sx | w.sy << 8), t = p.link.raidTime;
    if (t !== null && p.clock !== null && t < p.clock && t > p.clock - 1) out.steps++;
    p.clock = t;
    if (p.link.seat.leads || !w) return;
    if (no !== p.w) { if (lost(p, no) > 1) out.back.push(p.i); p.w = no; }         // what he has seen happen has not happened any more
    p.t = w.t; p.line = '0' + fromLocks(w.locks);
  };
  // Asleep twice is asleep once, and its clock never runs backwards.
  const rest = (p, now, hears = false) => { if (!p.asleep) { p.asleep = true; p.hears = hears; p.slept = now; } };
  const rise = (p, now) => { if (p.asleep) { p.asleep = false; if (halts) p.skew -= now - p.slept; p.wait?.(); p.wait = null; } };
  let still = 0, left = [...script];
  for (let f = 0; f < secs * fps; f++) {
    const now = f / fps;
    for (const p of pages) if (!p.link && now >= (start[p.i] || 0)) begin(p);
    for (const [, what, who, more] of left.filter((s) => s[0] <= now)) {
      const p = pages[who];
      if (p.gone) continue;
      if (what === 'sleep') rest(p, now); if (what === 'wake') rise(p, now);
      if (what === 'cut') p.room.cut(true, !!more); if (what === 'mend') p.room.cut(false);
      if (what === 'close') { p.gone = p.asleep = true; p.room.leave(); }
      if (what === 'dies') p.life = 'dead';
      if (what === 'away') { p.link.hide(true); rest(p, now, !!more); } if (what === 'back') { rise(p, now); p.link.hide(false); }
    }
    left = left.filter((s) => s[0] > now);
    each(now, pages);
    for (const p of pages) { time.run(1000 / fps / n); if (p.link && !p.asleep) frame(p); }
    const on = pages.filter((p) => p.link && !p.asleep && p.link.seat.state !== 'alone');
    if (new Set(on.map((p) => p.link.seat.host)).size > 1) out.two += 1 / fps;
    still = on.some((p) => p.life === 'up' && !p.link.seat.leads && p.link.now - p.link.seat.seen[p.link.seat.host].world > 0.6) ? still + 1 / fps : 0;
    out.still = Math.max(out.still, still);
  }
  const on = pages.filter((p) => !p.gone && !p.asleep && p.link.seat.state !== 'alone');
  out.hosts = [...new Set(on.map((p) => p.link.seat.host))]; out.leads = on.filter((p) => p.link.seat.leads).map((p) => p.i); out.lines = [...new Set(on.map((p) => p.line))];
  return out;
}
const ROUGH = { latency: 120, jitter: 40, loss: 0.1, stall: 0.02, stallMs: 400 };

/** Every page says something now and then; has everybody heard everything once, in the order in which it was said? */
function talk(n, secs, opts, until = secs - 4) {
  const rng = makeRng(77), said = Array.from({ length: n }, () => []);
  const say = (p, now) => {
    const k = said[p.i].push(now) - 1;
    if (k % 5) p.link.tell('hit', { foe: 1, dmg: k & 255, part: k >> 8, flags: 0 }); else p.link.tell('door', { n: k % 8, open: k % 2 === 0 });
  };
  const r = raid(n, secs, { ...opts, each(now, pages) { opts.also?.(now, pages); for (const p of pages) if (p.link && !p.asleep && !p.gone && now < until && rng() < 3 / 60) say(p, now); } });
  const heard = (to, from) => r.pages[to].got.filter((e) => e.seat === from && (e.type === 'hit' || e.type === 'door'));
  const is = (e, k) => (k % 5 ? e.type === 'hit' && e.dmg === (k & 255) && e.part === k >> 8 : e.type === 'door' && e.n === k % 8);
  return { ...r, said, heard, right: (to, from) => heard(to, from).length === said[from].length && heard(to, from).every(is) };
}
const pairs = (n) => { const l = []; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (a !== b) l.push([a, b]); return l; };

test('what must arrive arrives once and in order, on a bad line, after a pause, and for a page that comes late', () => {
  for (const [what, opts] of Object.entries({
    'a bad line': { net: ROUGH },
    'a slow line': { net: { latency: 400, jitter: 100 } },
    'one line for all that a page hears': { net: { ...ROUGH, oneLine: true } },
    'a page that hangs for 5 s': { net: ROUGH, script: [[8, 'cut', 2, true], [13, 'mend', 2]] },
    'a page that is cut off for 5 s': { net: ROUGH, script: [[8, 'cut', 1], [13, 'mend', 1]] },
    'one that comes 5 s late': { net: ROUGH, start: [0, 0, 0, 5] },
    'one that sleeps for 6 s, and its clock with it': { script: [[8, 'sleep', 3], [14, 'wake', 3]], halts: true },
  })) {
    const t = talk(4, 24, opts);
    for (const [to, from] of pairs(4)) assert.ok(t.right(to, from), `${what}: page ${to} heard ${t.heard(to, from).length} of ${t.said[from].length} of page ${from}`);
    for (const p of t.pages) { assert.equal(p.link.stats.missed + p.link.stats.broken + p.link.stats.dropped, 0, what); assert.equal(p.link.list.length, 0, 'and nothing is repeated any more'); }
  }
});

test('who was away for longer than 10 s goes on from the oldest there is, and holds nobody up', () => {
  let most = 0;
  const watch = (now, pages) => { if (now > 17 && now < 21) for (const p of pages.slice(0, 3)) most = Math.max(most, p.link.list.length); };
  const t = talk(4, 40, { net: { jitter: 30 }, script: [[6, 'cut', 3, true], [22, 'mend', 3]], also: watch });
  assert.ok(most < 8, 'after 10 s nobody keeps anything for him: ' + most);
  for (const [to, from] of pairs(4)) if (to !== 3 && from !== 3) assert.ok(t.right(to, from), `${to} and ${from} were never apart`);
  for (const from of [0, 1, 2]) {
    const l = t.heard(3, from), nos = l.map((e) => Math.round(e.t * 100));
    assert.equal(new Set(nos.map((n, k) => n + ':' + l[k].type + (l[k].dmg ?? l[k].n))).size, l.length, 'nothing twice'); assert.ok(nos.every((n, k) => !k || n >= nos[k - 1]), 'and in order');
    const after = t.said[from].filter((s) => s > 23).length, got = l.filter((e) => e.on > 22).length;
    assert.ok(got >= after, `since he is back he has heard everything: ${got} of ${after}`); assert.ok(l.length < t.said[from].length, 'and some of the time between never');
  }
  assert.ok(t.pages[3].link.stats.missed > 0);
  for (const p of t.pages) assert.equal(p.link.list.length, 0, 'nothing is kept for ever');
});

test('events are sent on time, and a message is never larger than the room takes', () => {
  const flood = (now, pages) => { if (now > 3 && now < 6) for (const p of pages) for (let k = 0; k < 4; k++) p.link.tell('toss', { kind: 1, foe: null, x: 1, y: 2, tx: 3, ty: 4, fuse: 1 }); };
  const t = raid(4, 14, { net: { latency: 50 }, each: flood });  // 240 a second: far more than there will ever be
  for (const p of t.pages) { assert.equal(p.link.stats.refused, 0); assert.ok(p.room.stats.max <= LIMIT + 10, p.room.stats.max + ' bytes'); assert.equal(p.link.list.length, 0); }
  const told = [], far = raid(2, 14, { net: { latency: 50, jitter: 0 }, foes: 0, each(now, pages) {
    pages[1].x = 2000;                                           // far away, so it speaks only six times a second; what it has to tell does not wait for that
    if (told.length < 9 && now > 2 + told.length * 1.13) { told.push(now); pages[0].link.tell('call', { kind: 3, x: 5, y: 6 }); }
  } });
  far.pages[1].got.forEach((e, i) => assert.ok(e.on - told[i] < 0.115, 'heard after ' + (e.on - told[i]))); assert.equal(far.pages[1].got.length, 9);
  assert.throws(() => far.pages[0].link.tell('halt'), /no such event/);
});

test('a page speaks twelve times a second where somebody is near, and six times where nobody is', () => {
  const rate = (x, y, foes) => raid(2, 12, { foes, net: { latency: 50 }, each: (now, pages) => { pages[1].x = x; pages[1].y = y; } }).pages.map((p) => Math.round(p.link.stats.sent / 12));
  assert.deepEqual(rate(900, 700, 0), [12, 12], 'two people'); assert.deepEqual(rate(3000, 700, 0), [6, 6], 'far from each other');
  assert.deepEqual(rate(600, 2900, 3), [12, 6], 'the host is near an enemy'); assert.deepEqual(rate(3900, 2900, 0), [6, 6]);
});

test('every shot is played once and has the same number everywhere, whatever the frame rate', () => {
  for (const fps of [30, 60, 144]) {
    const rng = makeRng(4), mine = [[], [], []], theirs = [];
    const t = raid(3, 14, { fps, net: { ...ROUGH, loss: 0.05 }, each: (now, pages) => {
      if (now < 1 || now > 11) return;
      for (const p of pages) if (rng() < 8 / fps) mine[p.i].push(p.link.shoot(rng() * 6));
      if (rng() < 20 / fps) for (let foe = rng.int(0, 2), k = rng() < 0.2 ? 2 : 1; k > 0; k--) {              // two of one gun in one frame are two
        theirs.push(foe + ':' + pages[0].link.foeShoot({ foe, aim: 1, target: rng.pick([null, 1]), error: 0.1, mark: 3 }));
      }
    } });
    for (const [to, from] of pairs(3)) assert.deepEqual(t.pages[to].got.filter((e) => e.type === 'shot' && e.seat === from).map((e) => e.no), mine[from], `${fps} fps, page ${to}: the shots of ${from}`);
    for (const to of [1, 2]) assert.deepEqual(t.pages[to].got.filter((e) => e.type === 'foeShot').map((e) => e.foe + ':' + e.no).sort(), [...theirs].sort(), fps + ' fps: the shots of the enemies');
    for (const p of t.pages) {
      const l = p.got.filter((e) => e.type === 'shot' || e.type === 'foeShot'), late = l.filter((e) => e.ago > 1 / fps + 0.002).length;
      assert.ok(late < l.length * 0.15, `${late} of ${l.length} came too late for their moment`);
    }
  }
});

test('one that dies on the host is shown dead everywhere at his time, and whoever came later is known as such', () => {
  const fell = [];
  const t = raid(4, 8, { foes: 2, start: [0, 0, 0, 5], each: (now, pages) => {
    if (Math.abs(now - 3) < 0.001) { pages[0].foes[1] = false; pages[0].link.tell('died', { foe: 1, by: 2, head: true, helpers: [false, true, false, false], x: 640, y: 800 }); }
    if (Math.abs(now - 5) < 0.001) pages[0].foes.push(true);
    for (const p of pages.slice(1, 3)) if (now > 1 && p.link.foes[1].gone && !fell[p.i]) fell[p.i] = now;
    const late = pages[3].link?.foes[1]; if (late) assert.equal(late.gone, 'dead', 'who comes in later never sees him alive');
  } });
  assert.deepEqual(t.pages[3].link.foes.map((f) => f.gone), ['', 'dead', '']);
  for (const p of t.pages.slice(1, 3)) {
    const [d, ...more] = p.got.filter((e) => e.type === 'died');
    assert.equal(more.length, 0); assert.deepEqual([d.foe, d.by, d.head, d.helpers, d.x], [1, 2, true, [false, true, false, false], 640]);
    assert.ok(d.on > 3.15 && d.on < 3.5, 'at ' + d.on); assert.ok(fell[p.i] > d.on - 0.01 && fell[p.i] < d.on + 0.1, `he falls when it is told, not before: ${fell[p.i]}, ${d.on}`);
    assert.deepEqual(p.link.foes.map((f) => f.gone), ['', 'dead', '']); assert.ok(p.link.foes[2].state);
    assert.ok(Math.abs(p.link.raidTime - (8 - 0.25)) < 0.1, 'the clock of the raid: ' + p.link.raidTime);
  }
  assert.equal(t.pages[0].link.raidTime, null, 'the host follows nobody');
  const m = t.pages[1].link.mates[0]; assert.ok(Math.abs(m.delay - 0.26) < 0.06, 'and this late I see him: ' + m.delay); assert.equal(m.name, 'p0'); assert.equal(m.look.gun0, 0);
});

test('an enemy who dies in the last moment of a host is dead for all, and does not stand up again', () => {
  const kill = (now, pages) => { if (Math.abs(now - 6) < 0.001) { pages[0].foes[1] = false; pages[0].link.tell('died', { foe: 1, by: 0, x: 640, y: 800 }); } };
  for (const [what, script] of Object.entries({
    'the host dies': [[6.05, 'dies', 0]], 'the host goes to the background': [[6.02, 'away', 0]], 'the host closes his page': [[6.3, 'close', 0]], 'the host sleeps': [[6.3, 'sleep', 0], [12, 'wake', 0]],
  })) {
    const t = raid(4, 16, { script, foes: 2, each: kill });
    assert.deepEqual(t.hosts, [1], what);
    for (const p of t.pages.slice(1)) {
      assert.equal(p.got.filter((e) => e.type === 'died').length, 1, `${what}: page ${p.i} has heard of it once`);
      assert.equal(p.rose, 0, `${what}: he stood up again on page ${p.i}`); assert.deepEqual(p.foes, [true, false], what);
    }
  }
});

test('the word of a new host counts from the start, and he may know better than the last one', () => {
  const c = court(3), host = liar({ room: c.rooms[0], me: 0 }), next = liar({ room: c.rooms[2], me: 2 }), foe = WORLD(100).foes[0];
  for (let i = 0; i < 20; i++) { host((o) => { o.world = { ...WORLD(100), foes: [i < 10 ? foe : 'dead'] }; }); c.run(0.09); }
  assert.equal(c.link.foes[0].gone, 'dead');
  const lead = (o) => { o.follow = { host: 2, term: 2, raid: 0 }; o.world = WORLD(100); o.events = { first: 0, list: [{ type: 'died', at: 9, foe: 7, by: 2, x: 1, y: 1 }] }; };
  for (let i = 0; i < 6; i++) { host((o) => { o.world = { ...WORLD(100), foes: ['dead'] }; }); next(lead); c.run(0.09); }
  assert.deepEqual([c.link.seat.host, c.out.filter((e) => e.type === 'died').length], [0, 0], 'he leads, but here nobody knows yet that he may say so');
  host((o) => { o.follow.host = 2; }); for (let i = 0; i < 9; i++) { next(lead); c.run(0.09); }
  assert.deepEqual([c.link.seat.host, c.out.filter((e) => e.type === 'died').map((e) => e.foe), c.link.foes[0].gone], [2, [7], '']);
});

test('who has led for a while and then follows again keeps nothing of the enemies as he had them', () => {
  let looked = 0;
  const t = raid(3, 16, { foes: 2, script: [[4, 'away', 0], [8, 'away', 1], [11, 'back', 1], [12, 'back', 0]], each: (now, pages) => {
    const p = pages[1], f = p.link.foes[1];
    if (now > 6 && now < 7) { assert.equal(p.link.seat.leads, true); p.foes[1] = false; }     // he dies while page 1 leads
    if (now > 11 && !p.link.seat.leads && f && ++looked) assert.equal(f.gone, 'dead', 'he had been alive when page 1 took him over');
  } });
  assert.ok(looked > 200); assert.deepEqual([t.hosts, t.pages[1].link.foes.map((f) => f.gone), t.pages[0].link.foes.map((f) => f.gone)], [[2], ['', 'dead'], ['', 'dead']]);
});

test('a page in the background that still hears: nobody who has died is forgotten, and no shot is heard that is long past', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 }), foe = { foe: 0, aim: 1, target: 1 }, died = (k) => ({ type: 'died', at: 9 * 10 * k, foe: k % 255, by: 0, x: 1, y: 1 }); let k = 0;
  const say = (i) => { if (i % 10 === 0) k++; host((o) => { o.world = WORLD(100); o.shots = { own: [{ age: 5, aim: 1 }, { age: 0, aim: 1 }], foes: [{ ...foe, age: 1 }] }; o.events = { first: k - 1, list: [died(k)] }; }); };
  say(10); c.run(0.09); c.link.hide(true);
  for (let i = 11; i < 2400; i++) { say(i); c.time.run(90); assert.ok(c.link.due.length <= 600, 'and what waits does not grow for ever'); }        // three and a half minutes without a frame
  c.link.hide(false); c.run(1);
  const got = (type) => c.out.filter((e) => e.type === type);
  assert.deepEqual(got('died').map((e) => e.foe), Array.from({ length: k }, (_, i) => (i + 1) % 255)); assert.ok(c.link.stats.dropped > 5000);
  for (const type of ['shot', 'foeShot']) {
    const l = got(type).map((e) => e.ago); assert.ok(l.length > 2 && l.length < 30 && l.every((s) => s <= 1), `${type}: ${l.length}, the oldest ${Math.max(...l)} s old`);
  }
});

test('the last words are heard, however soon they follow the ones before them', () => {
  const c = court(2), said = () => decode(c.rooms[1].peers()[0].presence).me, ticks = 2 ** 18;
  for (let i = 0; i < 30; i++) {
    const sent = c.link.stats.sent; while (c.link.stats.sent === sent) c.run(1 / 60);
    const was = said(); c.time.run(i % 3 * 4); c.link.hide(true);
    assert.ok((said().at - was.at + ticks) % ticks > 0 && said().act === 'away', `${i % 3 * 4} ms after the last message`); c.link.hide(false);
  }
});

test('the clock of the raid goes on for a moment without news, then it stands; it only runs back into another world, and who leads has none', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 }), clock = (...worlds) => { for (const t of worlds) { host((o) => { o.world = { ...WORLD(100), t }; }); c.run(0.09); } return c.link.raidTime; };
  clock(500, 509, 518, 527, 536); c.run(1); const last = c.link.raidTime; assert.ok(Math.abs(last - 5.51) < 0.011, `${last - 5.36} s after the last world`);
  assert.equal(clock(480, 489, 498, 507, 516), last, 'it waits'); assert.ok(clock(525, 534, 543, 552, 561, 570, 579) > last);
  assert.ok(Math.abs(clock(300, 309, 318, 327, 336) - 3.2) < 0.2, 'more than a second back: that is not the same world');
  c.run(3); assert.deepEqual([c.link.seat.leads, c.link.raidTime], [true, null]);
});

test('the clock of the raid runs on when its bits have gone round', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 }), round = 2 ** 18, seen = [];                            // 43 minutes
  for (let i = 0; i < 25; i++) { host((o) => { o.world = { ...WORLD(100), t: round - 90 + i * 9 }; }); c.run(0.09); if (c.link.raidTime !== null) seen.push(c.link.raidTime); }
  assert.ok(seen.every((t, i) => !i || (t >= seen[i - 1] && t < seen[i - 1] + 0.2)), String(seen)); assert.ok(seen.at(-1) > round / 100 + 0.8);
});

// ------------------------------------------------------------------ who leads
/** what: [pages, script, who leads in the end, its world came from, who was thrown back, s with two minds at most, s without a world at most] */
const MISHAPS = {
  'the host sleeps 6 s and comes back': [4, [[10, 'sleep', 0], [16, 'wake', 0]], 1, '01', [], 0.9, 2.6],
  'the host sleeps 2 s': [4, [[10, 'sleep', 0], [12, 'wake', 0]], 0, '0', [], 0.1, 1.9],
  'a guest is cut off for 6 s, and the room says so': [4, [[10, 'cut', 1], [16, 'mend', 1]], 0, '0', [], 0.1, 6],
  'a guest is cut off for 6 s, and nobody notices': [4, [[10, 'cut', 1, true], [16, 'mend', 1]], 0, '0', [1], 4.5, 2.4],
  'the host is cut off for 6 s, and nobody notices': [4, [[10, 'cut', 0, true], [16, 'mend', 0]], 1, '01', [0], 4.5, 2.6],
  'of two, the host sleeps 6 s and comes back': [2, [[10, 'sleep', 0], [16, 'wake', 0]], 1, '01', [], 0.9, 2.6],
  'of two, the guest is cut off for 6 s, and nobody notices': [2, [[10, 'cut', 1, true], [16, 'mend', 1]], 0, '0', [1], 4.5, 2.4],
  'the host closes his page, and 5 s later the next one does': [4, [[10, 'close', 0], [15, 'close', 1]], 2, '012', [], 1.2, 2.7],
  'the host is cut off for 6 s, and the room says so': [4, [[10, 'cut', 0], [16, 'mend', 0]], 1, '01', [0], 4, 6],
  'the host dies': [4, [[10, 'dies', 0]], 1, '01', [], 0.6, 0.6],
  'the host goes to the background and comes back': [4, [[10, 'away', 0], [16, 'back', 0]], 1, '01', [], 0.9, 0.7],
  'of two, the host goes to the background and comes back': [2, [[10, 'away', 0], [16, 'back', 0]], 1, '01', [], 0.9, 0.7],
  'the host dies while the next one sleeps': [4, [[9, 'sleep', 1], [10, 'dies', 0]], 2, '02', [], 0.8, 0.8],
  'all are cut off for 4 s, and the room says so': [3, [[10, 'cut', 0], [10, 'cut', 1], [10, 'cut', 2], [14, 'mend', 0], [14, 'mend', 1], [14, 'mend', 2]], 0, '0', [], 1.2, 5],
  // The first host is back, and the one who has led after him is not there: on from the world of the last one, whoever still has it.
  'of two, the next one is away as well when the first is back': [2, [[5, 'away', 0], [15, 'away', 1], [17, 'back', 0], [19, 'back', 1]], 0, '010', [], 0.6, 0.7],
  'the next one closes his page, and then the first is back': [3, [[5, 'away', 0], [14, 'close', 1], [15, 'back', 0]], 2, '012', [], 1, 2.7],
  'two have led while a guest was away, and both are away when he is back': [3, [[5, 'away', 1], [8, 'away', 0], [14, 'away', 2], [16, 'back', 1], [18, 'back', 2], [19, 'back', 0]], 1, '021', [], 0.9, 0.7],
  'a guest is back, and only another one knows who has led last': [4, [[5, 'away', 0], [9, 'back', 0], [13, 'away', 2], [14, 'away', 1], [19, 'close', 0], [19.35, 'back', 2], [24, 'back', 1]], 3, '0103', [], 1.5, 2.7],
  'the host goes to the background and names one who has just done the same, and that one is back': [3, [[10, 'away', 1], [10.05, 'away', 0], [16, 'back', 1]], 2, '02', [], 0.6, 2.2],
  'the same, but his line is not back yet': [3, [[10, 'away', 1], [10.05, 'away', 0], [10.4, 'cut', 1, true], [16, 'back', 1], [17.5, 'mend', 1]], 2, '02', [], 1.8, 1.8],
  // The first host is back before his line is: as long as he hears nobody he does not know that he has been replaced.
  'of two, the host is back, but his line is not yet': [2, [[5, 'away', 0], [5.2, 'cut', 0, true], [15, 'back', 0], [16.2, 'mend', 0]], 1, '01', [], 2, 2],
  'the same, and he had last heard that the other one was away': [2, [[5, 'away', 1], [8, 'away', 0], [8.1, 'cut', 0, true], [12, 'back', 1], [19, 'back', 0], [20.2, 'mend', 0]], 1, '01', [], 2, 2],
  'of two, the host is back, and his line long after him': [2, [[5, 'away', 0], [5.2, 'cut', 0, true], [15, 'back', 0], [19, 'mend', 0]], 1, '01', [0], 4.5, 2.7],
  'of two, the next one was away as well, and the first has gone on without a line': [2, [[5, 'away', 0], [5.2, 'cut', 0, true], [10, 'away', 1], [12, 'back', 0], [17, 'back', 1], [17.1, 'mend', 0]], 1, '01', [0], 1.5, 2.7],
  'the first has gone on without a line, and is back when the next one has just gone': [3, [[5, 'away', 0], [5.2, 'cut', 0, true], [12, 'back', 0], [16.5, 'close', 1], [17, 'mend', 0]], 2, '012', [0], 6.5, 2.7],
  'a guest is back, but his line is not yet': [3, [[6, 'cut', 2, true], [6.2, 'away', 2], [14, 'back', 2], [16, 'mend', 2]], 0, '0', [], 0.1, 2.3],
  // The host cannot lead any more, and nobody is there. The world is his until somebody is.
  'of two, both go to the background, and the guest is back first': [2, [[5, 'away', 1], [15, 'away', 0], [17, 'back', 1], [19, 'back', 0]], 1, '01', [], 0.6, 0.7],
  'of two, the host dies while the guest is away': [2, [[6, 'away', 1], [12, 'dies', 0], [18, 'back', 1]], 1, '01', [], 0.6, 0.7],
  'of two, the guest falls silent, and just then the host dies': [2, [[9.7, 'sleep', 1], [10, 'dies', 0], [16, 'wake', 1]], 1, '01', [], 0.6, 0.7],
  // Who has led a world of his own does not get the others into it.
  'the host stands still for 2 s, and just then one is back who was cut off': [3, [[5, 'cut', 2, true], [18.4, 'sleep', 0], [20, 'mend', 2], [20.4, 'wake', 0]], 0, '0', [2], 14, 2.4],
  'the host falls silent for good, and just then one is back who was cut off': [3, [[5, 'cut', 2, true], [18.4, 'sleep', 0], [20, 'mend', 2]], 1, '01', [2], 15.6, 2.7],
  'the host stands still for 2 s, and one who was cut off is back for a moment only': [3, [[5, 'cut', 2, true], [14, 'mend', 2], [14.2, 'sleep', 0], [14.4, 'close', 2], [16.4, 'wake', 0]], 0, '0', [], 7.7, 2.4],
  'the host is cut off, and one of the other two is dead and only watches': [3, [[4, 'dies', 1], [6, 'cut', 0, true], [14, 'mend', 0]], 2, '02', [0], 6.5, 2.6],
  'a guest is cut off, goes to the background, and then his line is back': [3, [[5, 'cut', 1, true], [12, 'away', 1], [13, 'mend', 1], [18, 'back', 1]], 0, '0', [1], 6.5, 2.4],
  'but if nobody else is left who can lead, he does': [3, [[4, 'dies', 2], [6, 'cut', 1, true], [13.9, 'close', 0], [14.3, 'mend', 1]], 1, '01', [2], 10, 2.4],
  // Nobody waits for those who cannot, and nobody listens long where nobody can be leading.
  'all go to the background, the host as the last one, and a guest is back first': [3, [[5, 'away', 1], [8, 'away', 2], [14, 'away', 0], [18, 'back', 1]], 1, '01', [], 0.1, 0.9],
  'the last one there looks at something else': [2, [[4, 'dies', 1], [5, 'close', 1], [10, 'away', 0], [16, 'back', 0]], 0, '0', [], 0.1, 0.9],
  'the host goes to the background, and the next one is dead': [3, [[6, 'dies', 1], [12, 'away', 0]], 2, '02', [], 0.6, 0.7],
  'the host closes his page, and the next two are dead': [4, [[6, 'dies', 1], [7, 'dies', 2], [12, 'close', 0]], 3, '03', [], 0.9, 2.7],
};
test('the enemies never have two masters for long, and nobody is thrown back but who was cut off', () => {
  for (const [what, [n, script, host, line, back, two, still]] of Object.entries(MISHAPS)) for (const halts of [false, true]) {
    if (halts && !script.some((s) => s[1] === 'away')) continue;
    const r = raid(n, 26, { script, halts, net: { latency: 150, jitter: 30, stall: 0.01 } });
    assert.deepEqual([r.hosts, r.leads, r.lines], [[host], [host], [line]], what + ': one host, one world');
    assert.deepEqual(r.back, back, what + ': thrown back');
    assert.ok(r.two <= two, `${what}: two minds for ${r.two.toFixed(2)} s`); assert.ok(r.still <= still, `${what}: stood still for ${r.still.toFixed(2)} s`);
    assert.equal(r.early, 0, what + ': nobody is asked for his world before he knows that he leads'); assert.equal(r.steps, 0, what + ': the clock of the raid never runs backwards a little');
  }
});

test('a host whose page begins late does not throw the others back to the start', () => {
  for (const start of [[3, 0], [6, 0], [6, 0, 0, 0], [6, 0, 6]]) {
    const r = raid(start.length, 20, { start });
    assert.deepEqual([r.hosts, r.leads, r.lines, r.back], [[1], [1], ['01'], []], 'begins at ' + start);
  }
  assert.deepEqual([raid(2, 12, { start: [2, 0] }).hosts, raid(2, 12, { start: [2, 0] }).lines], [[0], ['0']], 'two seconds are nothing');
});

test('whatever goes wrong, and however often: in the end one page leads and all follow it', () => {
  for (let k = 0; k < 40; k++) {
    const r = makeRng(1000 + k), n = r.int(2, 4), script = [], net = { latency: r.pick([40, 100, 200]), jitter: r.range(5, 40), loss: r.pick([0, 0.03]), stall: 0.01 }; let t = 5;
    for (let i = r.int(1, 4); i > 0; i--) {                      // one after the other, or the next before the last one is over
      const who = r.int(0, n - 1), long = r.range(0.5, 7), [a, b, more] = r.pick([['sleep', 'wake'], ['cut', 'mend'], ['cut', 'mend', true], ['away', 'back']]);
      script.push([t, a, who, more], [t + long, b, who]); t += r() < 0.4 ? r.range(0.1, long) : long + r.range(0, 4);
    }
    script.sort((a, b) => a[0] - b[0]);
    const x = raid(n, script.at(-1)[0] + 12, { script, net, seed: k, foes: 1 });
    assert.ok(x.hosts.length === 1 && x.leads.length === 1 && x.lines.length === 1, `run ${k}, ${n} pages: hosts ${x.hosts}, lead ${x.leads}, worlds ${x.lines}  ${JSON.stringify(script)}`);
    assert.deepEqual([x.early, x.steps], [0, 0], 'run ' + k);
  }
});

test('without a line the world stands still after 2 s, and after 8 s everybody goes on alone, for good', () => {
  const r = raid(3, 30, { script: [[10, 'cut', 2], [22, 'mend', 2]] }), p = r.pages[2], roles = p.roles.map((x) => x[1]);
  assert.deepEqual(roles, ['follow', 'cut', 'alone']); assert.ok(Math.abs(p.roles[1][0] - 12) < 0.1 && Math.abs(p.roles[2][0] - 18) < 0.1, String(p.roles));
  assert.deepEqual([p.link.seat.leads, p.link.raidTime], [true, null]); assert.deepEqual([r.hosts, r.leads], [[0], [0]], 'the others go on');
  const sent = p.link.stats.sent; p.link.tell('call', { kind: 1, x: 1, y: 1 });
  for (let i = 0; i < 60; i++) { r.time.run(17); assert.deepEqual(p.link.frame(), []); }
  p.link.hide(true); assert.equal(p.link.stats.sent, sent, 'and say nothing any more');

  let seen = 0;
  const look = (now, pages) => { for (const q of pages) if (q.link.seat.host === q.i) { seen++; assert.equal(q.link.raidTime, null, 'who leads, or did until the line went, follows no clock'); } };
  const host = raid(2, 34, { script: [[6, 'dies', 0], [20, 'cut', 1]], each: look }).pages[1];
  assert.ok(seen > 1000); assert.deepEqual([host.link.seat.state, host.line], ['alone', '01'], 'the same for who has become the host');
});

test('a host who leaves is followed until the one he has named has taken over, whoever else claims to lead', () => {
  const says = { 0: { host: 1, term: 1, leads: true, able: false }, 1: { host: 0, term: 1, leads: false, able: true }, 2: { host: 2, term: 3, leads: true, able: true } }, run = (me, change = {}) => {
    const s = new Seat(me, 4, 0); let t = 0;
    for (; t < 0.5; t += 0.05) { for (const k in says) if (+k !== me) s.hear(+k, t, { ...says[k], ...change[k] }); s.step(t); }
    return s;
  };
  assert.equal(run(3).host, 0, 'the others wait for him'); assert.deepEqual([run(1).host, run(1).term, run(1).leads], [1, 2, true], 'and he does not wait for anybody');
  assert.equal(run(3, { 1: { host: 1, term: 2, leads: true } }).host, 1);

  const s = new Seat(0, 3, 0), there = { host: 0, term: 1, leads: false, able: true }; let t = 0;       // the one he has named is there, but does not do it
  for (; t < 3 && s.leads; t += 0.02) { for (const k of [1, 2]) s.hear(k, t, there); s.step(t, true, false); }
  assert.ok(t > 0.98 && t < 1.08, `he goes on for ${t.toFixed(2)} s`); assert.deepEqual([s.state, s.follow.host], ['follow', 1]);
});

test('two that lead at the same time: more followers win, then the older one, and never both give way', () => {
  const hear = (s, now, of) => { for (const [k, o] of Object.entries(of)) s.hear(+k, now, { able: true, ...o }); };
  for (const [mine, theirs, stays] of [[{ term: 1 }, { term: 2 }, true], [{ term: 2 }, { term: 1 }, false], [{ term: 1 }, { term: 1 }, true]]) {
    const s = new Seat(0, 2, 0); s.term = mine.term;
    for (let t = 0; t < 2; t += 0.05) { hear(s, t, { 1: { host: 1, term: theirs.term, leads: true } }); s.step(t); }
    assert.equal(s.host === 0, stays, JSON.stringify([mine, theirs]));
  }
  const s = new Seat(0, 4, 0), other = { host: 1, term: 5, leads: true }, his = { ...other, leads: false }; let t = 0;          // the older one, but the other two follow somebody else
  for (; t < 0.38; t += 0.02) { hear(s, t, { 1: other, 2: his, 3: his }); s.step(t); assert.equal(s.leads, true, 'not at once ' + t); }
  for (; t < 0.6; t += 0.02) { hear(s, t, { 1: other }); s.step(t); }
  assert.deepEqual([s.host, s.term, s.state], [1, 5, 'follow']);
});

test('a sleep is no cut, whom the host has named goes first, and who is away has no vote', () => {
  const s = new Seat(1, 2, 0), leads = { host: 0, term: 1, leads: true, able: true }, follows = { host: 0, term: 1, leads: false, able: true };
  s.step(0.02); s.step(10, false); assert.equal(s.state, 'listen', 'the line may be back in a moment');

  const second = new Seat(2, 4, 0); let t = 0;
  for (; t < 1; t += 0.02) { second.hear(0, t, { ...leads, term: 5 }); second.hear(3, t, follows); second.step(t); }
  assert.deepEqual(second.follow, { host: 0, term: 5 }, 'whose world I have, I know from its host');
  const left = t; for (; !second.leads && t < left + 2; t += 0.02) { second.hear(0, t, { host: 3, term: 5, leads: false, able: false }); second.step(t); }
  assert.ok(t - left > 0.48 && t - left < 0.56, `he had named another one, and I wait ${(t - left).toFixed(2)} s for him, however often he says so`);

  const first = new Seat(0, 4, 0);                               // he was cut off. One of the others went to the background before they had a new host
  for (t = 0; t < 0.6; t += 0.02) { first.hear(1, t, { ...leads, host: 1, term: 2 }); first.hear(2, t, { ...follows, host: 1 }); first.hear(3, t, { ...follows, able: false, away: true }); first.step(t); }
  assert.equal(first.host, 1);
});

// ------------------------------------------------------------------ distrust
/** A page that says what it likes: the message of an honest one, changed by `change`. */
function liar({ room, me, change }) {
  let n = 0;
  return (more = change) => {
    n += 9;
    const o = { me: { at: n, x: 500, y: 500, life: 'up', hp: 1 }, look: {}, follow: { host: 0, term: 1, raid: 0 }, name: 'x', ack: { need: [0, 0, 0, 0], to: me, heard: 0, held: 0 }, shots: {}, events: {}, world: null };
    more?.(o, n); return room.presence(encode(o));
  };
}
/** One real page, number 1 of n, and the rooms of the others: they say what a test makes them say. */
function court(n = 3, kinds = {}) {
  const time = handClock(), bus = memoryBus(), seats = Array.from({ length: n }, (_, i) => 'peer' + i), out = [];
  const rooms = seats.map((peer, i) => makeRoom({ bus, clock: time, peer, kind: kinds[i], net: { latency: 5 } }));
  const link = new Link({ room: rooms[1], seats, me: 1, size: SIZE, clock: () => time.now() / 1000 + 77, say: () => ({ me: { x: 100, y: 100, life: 'up', hp: 1 }, name: 'me' }) });
  const run = (s) => { for (let i = 0; i < s * 60; i++) { time.run(1000 / 60); out.push(...link.frame()); } };
  return { link, rooms, out, run, bus, time, seats };
}
const WORLD = (x) => ({ t: 100, locks: [true], foes: [{ x, y: 5, hp: 1 }] });

test('a stranger, an agent and a second host are not listened to', () => {
  const c = court(3, { 2: 'agent' }), stranger = makeRoom({ bus: c.bus, clock: c.time, peer: 'nobody', net: { latency: 5 } });
  const host = liar({ room: c.rooms[0], me: 0 }), agent = liar({ room: c.rooms[2], me: 2 }), alien = liar({ room: stranger, me: 0 });
  const lead = (x) => (o) => { o.follow.host = 0; o.world = WORLD(x); };
  for (let i = 0; i < 30; i++) {
    host(lead(100));
    alien((o) => { lead(900)(o); o.events.list = [{ type: 'call', at: 1, kind: 1, x: 1, y: 1 }]; o.shots = { own: [{ age: 1, aim: 1 }] }; });
    agent((o) => { o.follow = { host: 2, term: 9, raid: 0 }; o.world = WORLD(700); o.events.list = [{ type: 'call', at: 1, kind: 1, x: 1, y: 1 }]; });
    c.run(0.09);
  }
  assert.deepEqual(c.out.map((e) => e.type), ['role']); assert.equal(c.link.foes[0].x, 100); assert.equal(c.link.mates[2].state, null); assert.equal(c.link.seat.host, 0);
  assert.equal(c.link.seat.followers(0, c.link.now), 1, 'and nobody counts whom they follow');

  const d = court(3), h = liar({ room: d.rooms[0], me: 0 }), second = liar({ room: d.rooms[2], me: 2 });       // a mate who says that he is the host too
  const hosts = [{ type: 'died', foe: 0 }, { type: 'box', n: 3 }, { type: 'voice', foe: 0, line: 1 }, { type: 'toss', foe: 0, kind: 1, fuse: 1 }], anybodys = { type: 'toss', foe: null, kind: 1, fuse: 1 };
  const all = [...hosts, anybodys].map((e) => ({ at: 5, x: 1, y: 1, tx: 1, ty: 1, ...e }));
  for (let i = 0; i < 40; i++) {
    h(lead(100));
    second((o) => { o.follow = { host: 2, term: 9, raid: 0 }; o.world = WORLD(700); o.shots = { foes: [{ age: 0, aim: 1, foe: 0, target: 1 }] }; o.events = { first: 0, list: all }; });
    d.run(0.09);
  }
  assert.deepEqual(d.out.map((e) => e.type + e.seat), ['role0', 'toss2'], 'of his events only what everybody may say');
  assert.deepEqual([d.link.seat.host, d.link.foes[0].x, d.link.world.locks[0], d.link.due.length], [0, 100, true, 0]);
});

test('what cannot be is left out: places off the map, seats that nobody has, more than anybody can do in a second', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 }), lead = (o) => { o.world = WORLD(100); };
  for (let i = 0; i < 12; i++) { host(lead); c.run(0.09); }
  const x0 = c.link.mates[0].x, broken = c.link.stats.broken, say = (change, s = 0.09) => { host((o) => { lead(o); change(o, o.world.foes[0]); }); c.run(s); };
  c.out.length = 0; say((o) => { o.shots.foes = [{ foe: 0, aim: 1, target: 3, age: 1 }, { foe: 0, aim: 1, target: 1, age: 0 }]; }, 0.3);
  assert.deepEqual(c.out.map((e) => [e.type, e.target]), [['foeShot', 1]], 'nobody shoots at a seat that nobody has');
  say((o) => { o.me.x = 4000.5; o.follow.host = 3; }); assert.equal(c.link.stats.broken, broken + 1, 'he follows a seat that is not there');
  say((o) => { o.me.x = 4000.5; }); say((o, foe) => { foe.x = 4001; }); assert.equal(c.link.stats.broken, broken + 3, 'he, and then an enemy, off the map');
  say((o, foe) => { foe.target = 3; }, 0.5); assert.equal(c.link.foes[0].state.target, null, 'a seat that nobody has is nobody');
  say((o, foe) => { foe.target = 1; }, 0.5); assert.equal(c.link.foes[0].state.target, 1);
  assert.deepEqual([c.link.mates[0].x, c.link.foes[0].x], [x0, 100]);
  c.out.length = 0;
  say((o) => { o.events = { first: 0, list: [
    { type: 'died', foe: 0, by: null, x: 4001, y: 1 }, { type: 'call', kind: 1, x: 4001, y: 1 }, { type: 'toss', foe: null, x: 1, y: 1, tx: 1, ty: 3001 }, { type: 'help', who: 0 }, { type: 'help', who: 3 }, { type: 'died', foe: 0, by: 2, x: 1, y: 1 }, { type: 'help', who: 1 },
  ].map((e) => ({ ...e, at: o.me.at })) }; }, 0.5);
  assert.deepEqual(c.out.map((e) => [e.type, e.who]), [['call', undefined], ['help', 1]], 'and nobody helps himself up. (A call off the map is nothing but a place on a picture: coraid.js moves it in)');

  for (const [type, most] of [['hit', OFTEN.hit], ['toss', 2], ['call', 1], ['noise', 6]]) {
    const d = court(2), h = liar({ room: d.rooms[0], me: 0 }), list = []; h(lead); d.run(0.1);
    for (let i = 0; i < 40; i++) {
      for (let k = 0; k < 6; k++) list.push({ type, at: 9 * (i + 2), foe: type === 'hit' ? 0 : null, x: 1, y: 1, tx: 1, ty: 1 });
      const first = Math.max(0, list.length - 100);
      h((o) => { lead(o); o.events = { first, list: list.slice(first) }; }); d.run(0.09);
    }
    const secs = 40 * 0.09, got = d.out.filter((e) => e.type === type).length;
    assert.ok(got >= most * 3 && got <= most * (secs + 1), `${type}: ${got} of 240 in ${secs} s`);
  }
  const v = court(2), t = liar({ room: v.rooms[0], me: 0 }); t(lead); v.run(0.1);
  t((o) => { lead(o); o.events = { first: 0, list: [0, 1, 2, 3, 4, null, null, null].map((foe) => ({ type: 'toss', at: o.me.at, kind: 1, foe, x: 1, y: 1, tx: 1, ty: 1, fuse: 1 })) }; }); v.run(0.5);
  assert.deepEqual(v.out.filter((e) => e.type === 'toss').map((e) => e.foe), [0, 1, 2, 3, 4, null, null], 'five of his enemies may throw at once, he himself only twice in a second');
  const s = court(2), g = liar({ room: s.rooms[0], me: 0 }); for (let i = 0; i < 40; i++) { g((o) => { o.shots = { own: Array.from({ length: 9 }, (_, k) => ({ age: 8 - k, aim: 1 })) }; }); s.run(0.09); }
  const shots = s.out.filter((e) => e.type === 'shot').length; assert.ok(shots > 70 && shots <= OFTEN.shot * 4.6, 'shots: ' + shots + ' of 360');
});

test('who puts his clock forward with every message may not say more for it than a line can hold up; and what it has held up is all heard', () => {
  for (const [type, most, each] of [['call', 1, 1], ['noise', 6, 6], ['toss', 2, 2]]) {
    const c = court(2), h = liar({ room: c.rooms[0], me: 0 }), list = []; let clock = 0;
    for (let i = 0; i < 60; i++) {
      clock += 200;                                              // two seconds forward in each: by his own times he keeps to what is allowed
      for (let k = 0; k < each; k++) list.push({ type, at: clock, kind: 1, foe: null, x: 1, y: 1, tx: 1, ty: 1, fuse: 1 });
      const first = Math.max(0, list.length - 60);
      h((o) => { o.me.at = clock; o.world = WORLD(100); o.events = { first, list: list.slice(first) }; }); c.run(0.09);
    }
    const secs = 60 * 0.09, got = c.out.filter((e) => e.type === type).length;
    assert.ok(got >= most * 15 && got <= most * (15 + secs + 1), `${type}: ${got} of ${60 * each} in ${secs} s`);
  }
  const d = court(2), h = liar({ room: d.rooms[0], me: 0 }), first = [1, 2, 3].map((k) => ({ type: 'call', at: k * 100, kind: k, x: 1, y: 1 }));
  h((o) => { o.me.at = 310; o.world = WORLD(100); o.events = { first: 0, list: first }; }); d.run(14);        // then nothing for 14 s; he goes on speaking once a second
  const late = Array.from({ length: 14 }, (_, k) => ({ type: 'call', at: 400 + k * 100, kind: k % 8, x: 1, y: 1 }));
  h((o) => { o.me.at = 1720; o.world = WORLD(100); o.events = { first: 3, list: late }; }); d.run(1);
  assert.equal(d.out.filter((e) => e.type === 'call').length, 17);
});

test('an event waits 15 s for a mate who speaks but never says that he has it, and no longer', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 });
  for (let i = 0; i < 270; i++) { if (i % 10 === 0) c.link.tell('door', { n: 1, open: true }); host(); c.run(0.09); }
  assert.ok(c.link.list.length > 14 && c.link.list.length < 19, c.link.list.length + ' of 27');
});

test('there and back: the quickest of the last answers counts, and only one that can be', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 });
  const after = (secs, n, held = 0) => { for (let i = 0; i < n; i++) { host((o) => { Object.assign(o.ack, { to: 1, heard: Math.round((c.link.now - secs) * 100), held }); }); c.run(0.09); } return c.link.mates[0].rtt; };
  assert.deepEqual([after(12, 3), after(1, 3, 255), c.link.mates[0].delay], [null, null, null], 'an answer after 12 s, and one from before the question');
  for (const [secs, n] of [[0.1, 4], [0.4, 17], [0.2, 2]]) { const r = after(secs, n); assert.ok(Math.abs(r - secs) < 0.035, `${r} instead of ${secs}: the line changes`); }
});

test('a message older than the last one is not believed any more', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 });
  for (let i = 0; i < 10; i++) { host((o) => { o.world = WORLD(100); }); c.run(0.09); }
  const was = c.link.mates[0].at; c.out.length = 0;
  host((o, n) => { o.me.at = n - 40; o.me.x = 510; o.follow.term = 7; o.world = WORLD(110); o.events = { first: 0, list: [{ type: 'call', at: 1, kind: 1, x: 1, y: 1 }] }; }); c.run(0.3);
  assert.deepEqual([c.out.length, c.link.mates[0].at, c.link.seat.term, c.link.mates[0].last.x, c.link.world.foes[0].x], [0, was, 1, 500, 100]);
});

test('nobody runs faster than anybody can: he is set there, and no way is drawn', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 }), xs = []; let x = 500;
  for (let i = 0; i < 40; i++) {
    x = i === 20 ? 1500 : x + 15;
    host((o) => { o.me.x = x; o.world = WORLD(100); });
    for (let k = 0; k < 6; k++) { c.run(0.015); if (c.link.mates[0].state) xs.push(c.link.mates[0].x); }
  }
  assert.ok(xs.at(-1) > 1700); assert.equal(xs.filter((v) => v > 800 && v < 1499).length, 0, 'nowhere in between'); assert.ok(xs.every((v, i) => !i || v >= xs[i - 1] - 0.01));
});

test('what is left of the lobby or of the last raid does not get into this one', () => {
  const c = court(2), host = liar({ room: c.rooms[0], me: 0 });
  c.rooms[1].presence({ code: 'K7QM', g: { seed: 5 }, n: 'old' }); c.time.run(50); c.run(0.2);
  assert.deepEqual(Object.keys(c.rooms[1].peers()[0].presence).sort(), ['a', 'e', 'f', 'l', 'n', 'p', 's'], 'my presence holds nothing but this raid');
  for (let i = 0; i < 10; i++) { host((o) => { o.follow.raid = 5; o.world = WORLD(900); o.events = { first: 300, list: [{ type: 'call', at: 1, kind: 1, x: 1, y: 1 }] }; }); c.run(0.09); }
  assert.deepEqual([c.out.length, c.link.mates[0].state, c.link.foes.length, c.link.mates[0].next], [1, null, 0, 0]);
  for (let i = 0; i < 10; i++) { host((o) => { o.world = WORLD(100); o.events = { first: 0, list: [{ type: 'call', at: 1, kind: 1, x: 1, y: 1 }] }; }); c.run(0.09); }
  assert.equal(c.out.filter((e) => e.type === 'call').length, 1); assert.equal(c.link.foes[0].x, 100);
});

test('noise of all sorts from a page that belongs to the raid does no harm', () => {
  const c = court(3), r = makeRng(12), good = liar({ room: c.rooms[0], me: 0 }), odd = [null, 1, 'x', '', [], {}, -1, NaN, true, '<b>', 'A'.repeat(3000)], KEYS = ['p', 'l', 'f', 'n', 'a', 's', 'e', 'w'];
  for (let i = 0; i < 1200; i++) {
    good((o) => { o.world = WORLD(100); });
    const d = encode(someMessage(r)); for (let k = r.int(0, 3); k > 0; k--) d[r.pick(KEYS)] = r.pick(odd);
    c.rooms[2].presence(d).catch(() => {}); c.run(0.05);
    for (const m of c.link.mates) { for (const k of ['x', 'y', 'aim', 'face']) assert.ok(Number.isFinite(m[k])); assert.equal(typeof m.name, 'string'); }
    for (const p of c.link.mates) if (p.last) { assert.ok(p.last.x <= SIZE[0] && p.last.y <= SIZE[1]); }
  }
  for (const e of c.out) assert.ok(e.type === 'role' || (e.ago >= 0 && e.seat !== 1 && Number.isFinite(e.t)), JSON.stringify(e));
  assert.ok(c.link.stats.broken > 100); assert.ok(c.link.due.length <= 600);
});

// ------------------------------------------------------------------ all of it together
test('four pages, 30 enemies, a middling line: everybody is shown where he was, a third of a second late', () => {
  const r = simulate({ net: { latency: 150, jitter: 25, stall: 0.01 }, secs: 30, seed: 4 });
  assert.deepEqual([r.told - r.came, r.doubled, r.twice, r.shots - r.heard], [0, 0, 0, 0], 'nothing lost, nothing twice'); assert.ok(r.told > 300 && r.shots > 100);
  const late = pct(r.late, 0.5), off = pct(r.path, 0.95), mates = pct(r.matePath, 0.95);
  assert.ok(late > 0.25 && late < 0.42, 'late ' + late); assert.ok(off < 3 && mates < 3, `off the way ${off} and ${mates} px`); assert.ok(r.held < r.frames * 0.08, 'without news ' + r.held / r.frames);
  assert.ok(r.inTime > r.shots * 0.9, `${r.inTime} of ${r.shots} shots known in time`); assert.ok(r.jumps < r.frames / 5000, r.jumps + ' jumps');
  assert.ok(pct(r.arrive, 0.95) < 0.6, 'what must arrive took ' + pct(r.arrive, 0.95)); assert.ok(r.rooms[0].max < 700 && r.rooms.every((x) => x.sent / r.secs < 14), 'bytes ' + r.rooms[0].max);
});
