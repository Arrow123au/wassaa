// node --test tests/cofight.test.mjs — several people fight the same enemies (js/net/coworld.js, js/raid/actor.js takeHit): what one of them hits on his own page is
// booked on the page that thinks for the enemies, once and in full, and what an enemy does to one of them is as hard for him as for one alone. Over the stand-in for the
// room (copages.mjs), and message by message.
import test from 'node:test';
import assert from 'node:assert/strict';
import { COOP, TILE } from '../js/config.js';
import { on } from '../js/core/events.js';
import { makeRng } from '../js/core/util.js';
import { ITEMS } from '../js/data/items.js';
import { TRAITS } from '../js/data/traits.js';
import { autoPlace } from '../js/game/inventory.js';
import { def, newItem } from '../js/game/itemutil.js';
import { DEED } from '../js/game/skills.js';
import { throwNumber } from '../js/net/catalog.js';
import { hardest } from '../js/net/coworld.js';
import { defaultAmmo } from '../js/raid/actor.js';
import { AI_DEBUG } from '../js/raid/ai.js';
import { landing, showThrow, startThrow } from '../js/raid/throw.js';
import { pages } from './copages.mjs';

const T = TILE, sum = (l) => l.reduce((a, b) => a + b, 0), near = (a, b, e = 0.02, say = '') => assert.ok(Math.abs(a - b) <= e, `${say} ${a} is not ${b}`);
/** A strip of open ground, 3 tiles high and n wide: the middle of its left end, px. */
function clear(raid, n) {
  const { map } = raid, free = (x, y) => map.walkable(x, y) && !map.blocksMove(x, y);
  for (let y = 4; y < map.h - 6; y++) for (let x = 4, run = 0; x < map.w - 4; x++) {
    run = free(x, y - 1) && free(x, y) && free(x, y + 1) ? run + 1 : 0;
    if (run === n) return [(x - n + 1.5) * T, (y + 0.5) * T];
  }
  throw new Error('no such place');
}
/**
 * One enemy on every page, on open ground m metres to the right of page `by`; the others stand behind him. tame: he stays there and does nothing.
 * f: what sort of man, armor: the plate he wears (null: none), hp. Gives his number (his place in raid.enemies).
 */
function target(w, { by = 1, m = 6, f = 'stray', hp, armor, helmet = null, tame = true } = {}) {
  const [x, y] = clear(w.pages[by].raid, m + 10), i = w.pages[by].raid.enemies.findIndex((a) => a.faction === f);
  w.pages.forEach((p, k) => {
    const a = p.raid.enemies[i], me = p.raid.player; a.x = x + (m + 6) * T; a.y = y; a.vx = a.vy = 0; a.aim = a.face = 0;
    if (armor !== undefined) { a.inv.armor = a.armor = armor && newItem(armor); a.inv.helmet = a.helmet = helmet && newItem(helmet); a.armorTier = armor ? def(armor).tier : 0; }
    if (hp) a.maxHp = a.hp = hp;
    p.raid.actors.push(a); me.x = x + (k === by ? 6 : 4 - k) * T; me.y = y; me.aim = me.face = 0; me.god = true;
    if (tame && p.raid.world === 'own') hold(p.raid, a);
  });
  return i;
}
/** He stays where he is ... */
const stay = (a) => { for (const k of ['x', 'y']) { const at = a[k]; Object.defineProperty(a, k, { get: () => at, set() {}, configurable: true, enumerable: true }); } };
/** ... and turns on nobody. */
function hold(raid, a) {
  stay(a);
  Object.defineProperty(raid, 'quiet', { get: () => 1, set() {}, configurable: true });
}
/** Hands that aim at somebody and shoot as long as `on()` says so. */
const shoots = (to, on = () => true) => (page) => {
  const p = page.raid.player, a = to(page.raid), l = Math.hypot(a.x - p.x, a.y - p.y);
  Object.assign(page.input.state, { aim: { x: (a.x - p.x) / l, y: (a.y - p.y) / l }, aimActive: true, aimMag: 1, fire: on(page, a) });
};

/** What the pages see of one enemy: every hit, fall, rise and death on every page. hp: what he had on that page after it. */
function watch(w, i) {
  const log = [], at = () => +w.now().toFixed(3), his = (e) => e.a === w.page?.raid.enemies[i], me = () => w.page.me;
  on('hit', (e) => { const a = w.page?.raid.enemies[i]; if (e.target === a) log.push({ k: 'hit', me: me(), at: at(), by: e.from?.seat ?? null, dmg: e.dmg, zone: e.zone, armored: e.armored, blocked: e.blocked, seen: !!e.seen, hp: a.hp }); });
  on('bleed', (e) => his(e) && log.push({ k: 'bleed', me: me(), at: at() }));
  on('fall', (e) => his(e) && log.push({ k: 'fall', me: me(), at: at(), by: e.killer?.seat }));
  on('rise', (e) => his(e) && log.push({ k: 'rise', me: me(), at: at(), hp: e.a.hp }));
  on('death', (e) => his(e) && log.push({ k: 'death', me: me(), at: at(), by: e.killer?.seat ?? null, fell: !!e.fell }));
  return (k, me = null, more = () => true) => log.filter((l) => l.k === k && (me === null || l.me === me) && more(l));
}
const total = (raid) => sum(Object.values(raid.stats.kills)), quiet = (w) => { for (const p of w.pages) p.bot = null; };

const hits = (l) => l.map((x) => [x.zone, x.armored, x.blocked, x.dmg]);
const gun = (id, a, n) => (p, seat) => { if (seat) p.loadout.primary = newItem(id, { ld: { a, n } }); };

// ---------------------------------------------------------------- one of the others shoots
test('what a guest hits is taken off where the enemies think, once and exactly: through plates, with wounds, with pellets, over a bad line', () => {
  const bad = { latency: 120, jitter: 40, loss: 0.1 };
  for (const [name, armor, helmet, kit] of [['nothing on', null, null], ['cloth', 'vest_soft', null], ['steel', 'vest_heavy', 'helm_combat'], ['pellets', 'vest_soft', null, gun('sg_mule', 'a12_buck', 6)]]) {
    const w = pages(2, { map: 'refinery', calm: true, net: bad, kit }), i = target(w, { hp: 3000, armor, helmet, m: kit ? 4 : 6 }), see = watch(w, i), [h, g] = w.pages;
    const [a, b] = w.pages.map((x) => x.raid.enemies[i]), ups = [], shots = () => g.raid.stats.shots; let was = b.hp;
    w.run(1); a.bleed = b.bleed = 0; g.bot = shoots((r) => r.enemies[i]);
    w.run(kit ? 4 : 2.4, (x) => { if (x === g) { if (b.hp > was + 1e-9) ups.push(b.hp - was); was = b.hp; } });
    g.bot = null; g.input.state.fire = false; w.run(1.5);
    const mine = see('hit', 1, (l) => !l.seen), booked = see('hit', 0);
    assert.ok(mine.length > 6, name + ': he has hit ' + mine.length); near(sum(booked.map((l) => l.dmg)), sum(mine.map((l) => l.dmg)), 1e-9, name + ': all of it');
    assert.ok(mine.every((l) => l.dmg * 2 === Math.round(l.dmg * 2)) && booked.every((l) => l.by === 1 && l.seen), name);
    if (kit) assert.ok(booked.length < mine.length * 0.7, `a word for several pellets: ${booked.length} for ${mine.length} of ${shots()} shells`); else assert.deepEqual(hits(booked), hits(mine), name + ': shot by shot');
    assert.equal(see('bleed', 0).length, see('bleed', 1).length, name + ': his wounds'); assert.deepEqual(ups, [], name + ': his strength does not come back because the line is slow');
    assert.ok(a.dealt[1] >= sum(mine.map((l) => l.dmg)) - 1e-6 && a.lastAttacker === h.raid.party[1], name);
    assert.ok(b.hp >= a.hp - 1e-6 && b.hp - a.hp < 3000 / 31 + 1, `${name}: what he sees is right: ${a.hp} ${b.hp}`);
    if (armor) { const x = def(armor).dur - a.armor.d, y = def(armor).dur - b.armor.d; assert.ok(y > 0 && Math.abs(x - y) <= 0.35 * y + 1, `${name}: the plate wears here as there: ${x.toFixed(1)}, ${y.toFixed(1)}`); }
  }
});

test('whom a guest has shot down falls at once, and dies once on every page; it is written down with who did it', () => {
  const w = pages(3, { map: 'refinery', calm: true, net: { latency: 150 } }), i = target(w, { m: 9 }), see = watch(w, i), foe = w.pages.map((p) => p.raid.enemies[i]), gear = foe[1].inv.primary;
  w.run(1); w.pages[1].bot = shoots((r) => r.enemies[i], (p, a) => !a.dead); w.run(4);
  const last = see('hit', 1, (l) => !l.seen).pop(), fall = see('fall');
  assert.deepEqual(fall.map((l) => [l.me, l.by]), [[1, 1]], 'only he sees it before it is said'); assert.equal(fall[0].at, last.at, 'in the frame of the hit');
  assert.deepEqual([0, 1, 2].map((n) => see('death', n).map((l) => [l.by, l.fell])), [[[1, false]], [[1, true]], [[1, false]]]); assert.ok(see('death', 0)[0].at - fall[0].at < 0.4); assert.equal(see('rise').length, 0);
  const stats = w.pages.map((p) => p.raid.stats); assert.deepEqual(stats.map((s) => [s.kills.stray, s.log.length, s.near.stray || 0, s.assists.stray || 0]), [[0, 0, 1, 0], [1, 1, 0, 0], [0, 0, 1, 0]]);
  assert.deepEqual(stats[1].log[0].slice(0, 3), ['stray', 'rifle', last.zone === 'head' ? 1 : 0]); near(stats[1].log[0][3], 9, 1, 'metres');
  assert.ok(foe.every((a) => a.dead && !a.fallen && a.loot)); assert.equal(foe[1].inv.primary, gear); for (const a of foe) near(a.x, foe[0].x, 8, 'and he lies in one place');
});

test('who has done his part is a helper, whoever fires the last shot; two at the same moment kill him once', () => {
  const half = pages(3, { map: 'refinery', calm: true, net: { latency: 90 } }), i = target(half, { hp: 400, armor: null }), foe = half.pages.map((p) => p.raid.enemies[i]), see = watch(half, i);
  half.run(1); half.pages[1].bot = shoots((r) => r.enemies[i], (p, a) => a.dealt[1] < 200); half.run(3); half.pages[1].bot = null; half.pages[1].input.state.fire = false;
  assert.ok(foe[0].dealt[1] >= foe[1].dealt[1] && foe[2].dealt[1] === foe[1].dealt[1] && foe[1].dealt[1] >= 200, 'everybody keeps count: ' + foe.map((a) => a.dealt[1])); near(foe[2].hp, foe[0].hp, 400 / 31 + 1, 'and sees how he is');
  half.pages[2].raid.player.x += 5 * T; half.pages[2].bot = shoots((r) => r.enemies[i], (p, a) => !a.dead); half.run(4);
  assert.deepEqual(half.pages.map((p) => [total(p.raid), p.raid.stats.assists.stray || 0, p.raid.stats.near.stray || 0]), [[0, 0, 1], [0, 1, 0], [1, 0, 0]]); assert.equal(see('death').length, 3);

  const both = pages(3, { map: 'refinery', calm: true, net: { latency: 110 }, kit: (p, seat) => { if (seat) p.loadout.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 30 } }); } }), k = target(both, { hp: 30, armor: null }), look = watch(both, k);
  both.pages[2].raid.player.x = both.pages[1].raid.player.x + 6 * T * 2 + T; both.run(1);         // one from each side
  for (const n of [1, 2]) both.pages[n].bot = shoots((r) => r.enemies[k], (p, a) => !a.dead); both.run(3);
  assert.deepEqual(look('fall').map((l) => l.me).sort(), [1, 2], 'both have shot him down'); assert.deepEqual([0, 1, 2].map((n) => look('death', n).length), [1, 1, 1]); assert.equal(look('rise').length, 0);
  const kills = both.pages.map((p) => total(p.raid)), helps = both.pages.map((p) => p.raid.stats.assists.stray || 0), who = look('death', 0)[0].by;
  assert.ok(sum(kills) === 1 && kills[who] === 1 && helps[3 - who] === 1, 'one kill, and the other one has helped: ' + kills + ' ' + helps);
});

test('if the host has shot him first it is his; and if he does not believe a hit, the man gets up again, with all he has', () => {
  const w = pages(2, { map: 'refinery', calm: true, net: { latency: 200 } }), i = target(w, { hp: 60, armor: null }), see = watch(w, i), [h, g] = w.pages;
  w.run(1); g.bot = shoots((r) => r.enemies[i], (p, a) => !a.dead); assert.notEqual(w.until(() => see('fall').length, 3), null); h.raid.enemies[i].lastHit = { zone: 'torso', cls: 'rifle', m: 3 }; h.raid.kill(h.raid.enemies[i], h.raid.player); w.run(1.5);
  assert.deepEqual([see('death', 1).map((l) => [l.by, l.fell]), see('rise').length, total(h.raid), total(g.raid), g.raid.stats.assists.stray], [[[0, true]], 0, 1, 0, 1]);

  const no = pages(2, { map: 'refinery', calm: true, net: { latency: 200 } }), k = target(no, { hp: 60, armor: null }), look = watch(no, k), [x, y] = no.pages, a = y.raid.enemies[k], { armor, info } = a, bag = a.inv;
  no.run(1); x.co.world.struck = () => {}; y.bot = shoots((r) => r.enemies[k], (p, e) => !e.dead && !look('rise').length); no.run(2.5);
  const [fall] = look('fall', 1), [rise] = look('rise', 1); assert.ok(rise && rise.at - fall.at > 0.4 && rise.at - fall.at < 1, 'as soon as the host has had it: ' + (rise?.at - fall.at)); assert.equal(look('death').length, 0);
  assert.ok(y.raid.enemies[k] === a && !a.dead && a.inv === bag && a.armor === armor && a.info === info); near(a.hp, 60, 0.01); assert.deepEqual([total(y.raid), y.raid.stats.log.length], [0, 0]);
  delete x.co.world.struck; y.bot = shoots((r) => r.enemies[k], (p, e) => !e.dead); no.run(3); assert.deepEqual([a.dead, a.fallen, total(y.raid)], [true, false, 1], 'and he can be shot again');
});

// ---------------------------------------------------------------- what he throws
test('what a guest throws does to the enemies what it does where they think, and it counts as his', () => {
  for (const [id, m, secs] of [['th_frag_cast', 8, 5], ['th_fire_bottle', 8, 9], ['th_gas_pepper', 8, 9], ['th_flash_std', 8, 5]]) {
    const w = pages(2, { map: 'refinery', calm: true, net: { latency: 130 } }), i = target(w, { m, hp: id === 'th_gas_pepper' ? 6 : 40, armor: null }), see = watch(w, i), [h, g] = w.pages, foe = w.pages.map((p) => p.raid.enemies[i]), burns = [[], []], kind = def(id).kind, told = [];
    if (kind === 'flash') for (const a of foe) a.maxHp = a.hp = 400;
    on('burn', (e) => e.a === foe[w.page?.me] && burns[w.page.me].push(e.dmg)); const { tell } = g.co.link; g.co.link.tell = (type, o) => { told.push(type); return tell.call(g.co.link, type, o); };
    w.run(1); const p = g.raid.player, it = newItem(id); assert.ok(autoPlace(p.inv.backpack.g, it)); assert.ok(startThrow(g.raid, p, it, foe[1].x, foe[1].y)); w.run(secs);
    assert.ok(!told.includes('hit') && told.includes('toss'), id + ': nothing is told but the throw');
    if (kind === 'flash') { assert.deepEqual([see('hit').length, see('fall').length, see('death').length], [0, 0, 0]); continue; }      // (whom it blinds: below)
    if (kind === 'frag') assert.ok(see('hit', 0).length && see('hit', 1, (l) => l.seen && l.by === 1).length, 'the mark is on his page as well'); else assert.ok(burns[0].length > 1 && burns[1].length > 1, `${id}: ${burns.map((b) => b.length)}`);
    assert.deepEqual([see('death', 0).map((l) => l.by), see('death', 1).map((l) => [l.by, l.fell]), see('fall').length], [[1], [[1, false]], 0], id);
    assert.deepEqual([total(h.raid), g.raid.stats.log.map((l) => l.slice(0, 3))], [0, [['stray', 'throw', 0]]], id); assert.ok(g.raid.stats.dmgDealt > 5, id + ': ' + g.raid.stats.dmgDealt);
  }
});

test('whoever is blinded by a flash looks like it on every page; and a guest learns from what he does as if he were alone, also from a kill that he hears of late or that nobody can tell him any more', () => {
  const w = pages(3, { map: 'refinery', calm: true, net: { latency: 130 } }), i = target(w, { m: 8, hp: 400, armor: null }), [, g] = w.pages, { deeds, player: p } = g.raid, blind = [0, 0, 0], it = newItem('th_flash_std');
  for (const o of w.pages) if (o !== g) o.raid.deeds.step = () => {};                          // (one page of a process can learn at a time)
  w.run(1); assert.ok(autoPlace(p.inv.backpack.g, it)); const at = g.raid.enemies[i]; assert.ok(startThrow(g.raid, p, it, at.x, at.y));
  w.until(() => { w.pages.forEach((o, n) => { blind[n] = Math.max(blind[n], o.raid.enemies[i].blindT); }); return false; }, 5);
  assert.ok(blind[0] > 1, 'blind: ' + blind); for (const n of [1, 2]) near(blind[n], blind[0], 0.7, 'and page ' + n + ' sees it:'); assert.equal(deeds.raw.throw, DEED.throw);
  w.run(8); assert.ok(w.pages.every((o) => o.raid.enemies[i].blindT <= 0), 'not for ever');

  const [k, l] = g.raid.enemies.flatMap((a, n) => (a.faction === 'stray' && n !== i && !a.dead ? [n] : [])), had = () => [total(g.raid), deeds.raw.rifle || 0], mark = { zone: 'torso', cls: 'rifle', m: 9 }, late = { type: 'died', seat: 0, ago: 5, foe: k, by: 1, head: false, helpers: [false, true, false, false], x: g.raid.enemies[k].x, y: g.raid.enemies[k].y };
  w.page = g; g.raid.enemies[k].lastHit = mark; for (let n = 0; n < 2; n++) { g.co.world.hear(late); assert.deepEqual(had(), [1, DEED.kill], 'told late, and once'); }
  g.raid.enemies[l].lastHit = mark; g.raid.fell(g.raid.enemies[l], p); assert.deepEqual(had(), [1, DEED.kill]); g.raid.end('extracted'); w.page = null; assert.deepEqual(had(), [2, 2 * DEED.kill], 'shot down in the last moment');
});

test('over a slow line he sees the man a few steps from where he is: whom his throw kills over there is his all the same, but not one who was nowhere near it', () => {
  for (const id of ['th_frag_cast', 'th_fire_bottle']) for (const [off, his] of [[3, true], [30, false]]) {
    const w = pages(2, { map: 'refinery', calm: true, net: { latency: 250 } }), i = target(w, { m: 8, hp: 20, armor: null }), see = watch(w, i), [h, g] = w.pages, [there, here] = w.pages.map((p) => p.raid.enemies[i]);
    w.run(1); here.x = there.x + (def(id).rad + off) * T; hold(g.raid, here); const p = g.raid.player, it = newItem(id); assert.ok(autoPlace(p.inv.backpack.g, it)); assert.ok(startThrow(g.raid, p, it, there.x, there.y)); w.run(9);
    assert.deepEqual([see('hit', 1, (l) => l.by === 1).length, see('death', 0).map((l) => l.by), see('death', 1).map((l) => l.by), total(h.raid)], [0, [1], [his ? 1 : null], 0], id + ' ' + off);
    assert.deepEqual(g.raid.stats.log.map((l) => l.slice(0, 3)), his ? [['stray', 'throw', 0]] : [], id + ' ' + off);
  }
});

test('what a guest throws at somebody who walks goes off in the moment that he has seen, and among those whom he has seen there, however slow the line is', () => {
  const WALK = 110, id = 'th_frag_cast', { fuse } = def(id);
  for (const latency of [30, 100, 200]) for (const by of [0, 1]) {
    const w = pages(2, { map: 'refinery', calm: true, net: { latency, jitter: 10 } }), i = target(w, { by, m: 14, hp: 20, armor: null }), see = watch(w, i), me = w.pages[by].raid, p = me.player, off = [];
    const a = w.pages[0].raid.enemies[i], from = a.x, begun = w.now(), it = newItem(id); Object.defineProperty(a, 'x', { get: () => from - WALK * (w.now() - begun), set() {}, configurable: true, enumerable: true });
    on('boom', (e) => { off[w.page.me] = w.page.raid.enemies[i].x - e.x; });
    w.run(1); assert.ok(autoPlace(p.inv.backpack.g, it)); assert.ok(startThrow(me, p, it, me.enemies[i].x - WALK * (0.38 + fuse), a.y)); w.run(5);
    near(off[by], 0, 14, 'where he saw him,'); near(off[0], off[by], 20, `${latency} ms, seat ${by}: where the enemies are thought for,`);
    assert.deepEqual([see('death', 0).map((l) => l.by), total(me), me.stats.log.map((l) => l[1])], [[by], 1, ['throw']], `${latency} ms, seat ${by}`);
    if (by) assert.ok(see('hit', by).length === 1 && see('hit', by)[0].at <= Math.min(...['fall', 'death'].flatMap((k) => see(k, by)).map((l) => l.at)), 'he sees the mark, and only then that he has killed him');
  }
});

test('everybody sees a throw fly and go off, and only then somebody die of it, whatever the lines are like; and he who threw it has the mark, the kill and what he learns from it', () => {
  const LINES = [[[30, 8], [30, 8], [30, 8]], [[60, 60], [30, 8], [40, 20]], [[80, 80], [40, 10], [150, 40]], [[200, 50], [200, 50], [60, 10]],      // ms to each of the three, and by so much uneven
    [[20, 5], [20, 5, 120, 60], [20, 5]], [[20, 40, 20, 40], [20, 40, 20, 40], [20, 40, 20, 40]]];                                                    // … and from him: he who throws sends something large at the same time; and all have a weak one
  for (const lines of LINES) for (const id of ['th_frag_cast', 'th_fire_bottle', 'th_t_cinder']) for (const seed of [40, 41, 42]) {      // (the last one goes off as it lands; and each page has had the time to learn what its lines are like)
    const w = pages(3, { map: 'refinery', seed, calm: true }), i = target(w, { m: 8, hp: 8, armor: null }), [h, g] = w.pages, order = [[], [], []], say = `${lines.join(' | ')} ms, ${id}, ${seed}`, sight = []; let mark = 0;
    w.pages.forEach((p, n) => { const [latency, jitter, up = 0, upJitter = 0] = lines[n]; Object.assign(p.room.net, { latency, jitter, up, upJitter }); if (p !== g) p.raid.deeds.step = () => {}; });
    on('boom', () => order[w.page.me].push('boom')); on('death', (e) => e.a === w.page.raid.enemies[i] && order[w.page.me].push('death'));
    for (const k of ['hit', 'burn']) on(k, (e) => { if (w.page === g && (e.target || e.a) === g.raid.enemies[i]) mark++; });
    w.run(5); const p = g.raid.player, a = g.raid.enemies[i], it = newItem(id); assert.ok(autoPlace(p.inv.backpack.g, it)); assert.ok(startThrow(g.raid, p, it, a.x, a.y));
    w.run(7, (o) => { const [x] = o.raid.thrown; if (x) sight[o.me] ??= x.t / x.fly; });
    assert.deepEqual(order, Array(3).fill(['boom', 'death']), say); assert.ok(mark > 0, 'the mark: ' + say); assert.deepEqual(w.pages.map((o) => total(o.raid)), [0, 1, 0], say); assert.equal(g.raid.stats.log[0][1], 'throw'); assert.ok(g.raid.deeds.raw.throw >= DEED.throw, 'learned: ' + say);
    for (const n of [0, 2]) assert.ok(sight[n] < (n || def(id).kind === 'frag' ? 0.4 : 0.8), `page ${n} sees it from ${sight[n].toFixed(2)} of its way on: ${say}`);
  }
});

test('the word that a throw of mine has killed him may be here before it goes off here: then it counts as mine, if it will go off near him', () => {
  for (const [far, his] of [[3, true], [30, false]]) {
    const w = pages(2, { map: 'refinery', calm: true }), i = target(w, { m: 8, armor: null }), [, g] = w.pages, a = g.raid.enemies[i], p = g.raid.player; w.run(1);
    w.page = g; showThrow(g.raid, p, { id: 'th_frag_cast', x: p.x, y: p.y, tx: a.x + far * T, ty: a.y, fuse: 3 }); assert.ok(!a.thrownAt);
    g.co.world.hear({ type: 'died', seat: 0, ago: 0, foe: i, by: 1, head: false, helpers: [false, true, false, false], x: a.x, y: a.y }); w.page = null;
    assert.ok(a.dead); assert.deepEqual([total(g.raid), g.raid.stats.log.map((l) => l[1])], his ? [1, ['throw']] : [0, []]);
  }
});

test('what somebody throws in the moment before he falls, dies or puts his page away flies on for everybody, also if the line brings both at once', () => {
  for (const end of ['down', 'dead', 'asleep']) for (const late of [0.05, 0.3, 0.6]) {
    const w = pages(3, { map: 'refinery', calm: true, net: { latency: 100, jitter: 0, stallMs: 900 } }), i = target(w, { m: 8, hp: 20, armor: null }), see = watch(w, i), [h, g, o] = w.pages, p = g.raid.player, foe = h.raid.enemies[i], it = newItem('th_frag_cast'), seen = [];
    on('toss', (e) => { if (e.phase === 'out' && e.a.seat === 1) seen.push(w.page?.me); }); const hangs = (n) => { h.room.net.stall = o.room.net.stall = n; };
    w.run(1); assert.ok(autoPlace(p.inv.backpack.g, it)); assert.ok(startThrow(g.raid, p, it, foe.x, foe.y)); hangs(1); assert.ok(w.until(() => seen.length > 0) !== null); w.run(late);
    if (end === 'asleep') { g.co.hide(true); g.on = false; } else { w.page = g; if (end === 'dead') g.raid.stats.downs = COOP.down.times; p.body.hp.chest = 0; p.diedOf = 'chest'; g.raid.kill(p, null); w.page = null; assert.equal(end === 'dead' ? p.dead : p.down, true); }
    hangs(0); w.run(6); assert.deepEqual([seen.sort(), see('death', 0).map((l) => l.by), foe.dead, o.raid.enemies[i].dead], [[0, 1, 2], [1], true, true], end + ' ' + late);
  }
});

test('a throw that only just passes a corner lands in the same place on the other pages, though places cross the line in whole px; through a wall there is no way', () => {
  const w = pages(2, { map: 'port', calm: true }); w.run(1);
  const [h, g] = w.pages, { map } = h.raid, [o] = h.co.others, d = def('th_frag_tin'), rng = makeRng(5), far = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), whole = (p) => ({ x: Math.round(p.x), y: Math.round(p.y) }), fit = { toss: 0 };
  let close = 0, walls = 0;
  for (let i = 0; i < 60000 && (close < 12 || walls < 12); i++) {
    const from = { x: rng.range(2, map.w - 2) * T, y: rng.range(2, map.h - 2) * T }, a = rng() * Math.PI * 2, to = { x: from.x + Math.cos(a) * 250, y: from.y + Math.sin(a) * 250 }; if (!map.walkable(Math.floor(from.x / T), Math.floor(from.y / T))) continue;
    const s = whole(from), t = whole(to), here = landing(g.raid, { ...from, fit }, d, to.x, to.y), there = landing(h.raid, { ...s, fit }, d, t.x, t.y), free = far(here, from) > 245, cut = far(there, s) < 200;
    if (!cut || (free ? close >= 12 : walls >= 12 || far(here, from) > 200)) continue;
    if (free) close++; else walls++;
    Object.assign(o.a, s); h.co.thrown(o, { kind: throwNumber(d.id), ...s, tx: t.x, ty: t.y, fuse: 3, ago: 0 }); const { tx: x, ty: y } = h.raid.thrown.pop();
    if (free) assert.ok(far({ x, y }, to) < 4, `${i}: ${far({ x, y }, to).toFixed(0)} px beside it`); else assert.ok(far({ x, y }, s) < 240, `${i}: it has gone through a wall`);
  }
  assert.ok(close === 12 && walls === 12, close + ' ' + walls);
});

// ---------------------------------------------------------------- what cannot be
test('nobody believes a hit that cannot be', () => {
  const w = pages(2, { map: 'refinery', calm: true }), i = target(w, { hp: 500, armor: null }), [h, g] = w.pages, a = h.raid.enemies[i], mate = h.raid.party[1]; w.run(1);
  const say = (e = {}) => { const hp = a.hp; h.co.world.hear({ type: 'hit', seat: 1, nth: 0, ago: 0.1, foe: i, dmg: 20, part: 1, flags: 0, ...e }); return hp - a.hp; };
  assert.equal(say(), 20, 'this one can be'); assert.equal(say({ part: 4, flags: 2, dmg: 3 }), 3);
  const most = hardest(def('ar_kestrel')); assert.ok(most > 100 && most < 400, 'one round of his rifle: ' + most);
  for (const [why, e] of [['nobody', { foe: 9999 }], ['no number', { foe: null }], ['nothing', { dmg: 0 }], ['less than nothing', { dmg: -5 }], ['no gun of his can do that', { dmg: most + 1 }], ['no such place', { part: 6 }], ['long ago', { ago: 5 }], ['who is that', { seat: 3 }]]) assert.equal(say(e), 0, why);
  for (const k of ['dead', 'down', 'away', 'left']) { mate[k] = true; assert.equal(say(), 0, k); mate[k] = false; }
  const { x } = mate; mate.x = a.x - 60 * T; assert.equal(say(), 0, 'too far'); mate.x = x; assert.equal(say(), 20);
  w.pages[0].raid.kill(a, null); a.dealt.fill(0); h.co.world.hear({ type: 'hit', seat: 1, nth: 0, ago: 0, foe: i, dmg: 20, part: 1, flags: 0 }); assert.equal(sum(a.dealt), 0, 'on a dead man');
  const b = h.raid.enemies.find((x) => !x.dead && x !== a); b.inv = null; h.co.world.hear({ type: 'hit', seat: 1, nth: 0, ago: 0, foe: b.n - 1, dmg: 20, part: 1, flags: 0 }); assert.equal(b.hp, b.maxHp);
});

test('a hit just before his end counts: his page has told both, and the end may be here first', () => {
  const w = pages(2, { map: 'refinery', calm: true }), i = target(w, { hp: 500, armor: null }), [h] = w.pages, a = h.raid.enemies[i], mate = h.raid.party[1]; w.run(1);
  mate.dead = true; h.co.world.ended[1] = h.co.world.now - 0.3; const say = (ago) => { const { hp } = a; h.co.world.hear({ type: 'hit', seat: 1, nth: 0, ago, foe: i, dmg: 20, part: 1, flags: 0 }); return hp - a.hp; };
  assert.equal(say(0.2), 20); w.run(3); assert.equal(say(0.2), 0, 'but not for ever');
});

// ---------------------------------------------------------------- somebody else thinks for the enemies from now on
test('if the host is lost between a hit and the death, whoever takes over keeps his word, and everybody gets what is his', () => {
  // the shooter himself takes over; and another one does, who has heard of the hits
  for (const [n, shooter] of [[2, 1], [3, 2]]) {
    const w = pages(n, { map: 'refinery', calm: true, net: { latency: 100 } }), i = target(w, { by: shooter, hp: 60, armor: null }), see = watch(w, i), foe = w.pages.map((p) => p.raid.enemies[i]);
    w.run(1); w.pages[0].on = false; w.pages[shooter].bot = shoots((r) => r.enemies[i], (p, a) => !a.dead); assert.notEqual(w.until(() => see('fall').length, 3), null); w.pages[shooter].bot = null; w.pages[shooter].input.state.fire = false;
    w.run(6); assert.equal(w.pages[1].raid.world, 'own'); assert.ok(foe[1].dead && !foe[1].fallen && foe[shooter].dead && !foe[shooter].fallen, `${n}: dead for good`);
    assert.deepEqual([total(w.pages[shooter].raid), w.pages[shooter].raid.stats.log.length, see('death', shooter).map((l) => l.by), see('rise').length], [1, 1, [shooter], 0], n + ' people');
    if (n === 3) assert.deepEqual([total(w.pages[1].raid), w.pages[1].raid.stats.near.stray], [0, 1]);
  }
});

test('that he is dead may be known here before whose work it was: it counts all the same, and once', () => {
  for (const [what, e, mine, want] of [['I have helped', { by: 2, helpers: [false, true, true, false] }, true, [0, 1]], ['it was I', { by: 1, helpers: [false, true, false, false] }, true, [1, 0]], ['I have not touched him', { by: 2, helpers: [false, true, true, false] }, false, [0, 0]], ['one of his own kind', { by: null, helpers: [false, true, false, false] }, true, [0, 0]]]) {
    const w = pages(3, { map: 'refinery', calm: true }), i = target(w, { armor: null }), [, g] = w.pages, a = g.raid.enemies[i]; w.run(1); const { stats } = g.raid, had = () => [total(g.raid), sum(Object.values(stats.assists))];
    if (mine) a.lastHit = { zone: 'torso', cls: 'rifle', m: 6 };
    w.page = g; g.co.world.gone(i, a, { gone: 'dead', kind: null }); assert.ok(a.dead && a.loot); assert.deepEqual(had(), [0, 0], what);
    const word = { type: 'died', seat: 0, ago: 2, foe: i, head: false, x: a.x, y: a.y, ...e }; g.co.world.hear(word); assert.deepEqual(had(), want, what); assert.equal(a.slayer, e.by === null ? null : g.raid.party[e.by]);
    g.co.world.hear(word); g.co.world.hear({ ...word, by: 1 }); assert.deepEqual(had(), what === 'one of his own kind' ? [1, 0] : want, what + ', said once more'); w.page = null;
    assert.equal(sum(Object.values(stats.near)), 0, 'and nobody was near by when he heard of it so late');
  }
});

test('a new host finishes a pending hit before the helper report arrives: replace nearby credit once', () => {
  for (const mode of ['near', 'far', 'near with another', 'no hit', 'no share', 'wrong killer', 'already helped', 'own kill', 'raid over']) {
    const w = pages(3, { map: 'refinery', calm: true }), i = target(w, { armor: null });
    w.run(1);
    const [, g] = w.pages, { raid } = g, { world } = g.co, a = raid.enemies[i], f = a.faction;
    w.page = g;
    // The thrower was a guest and saw the strike. The previous host resolved the damage.
    if (mode !== 'no hit') a.lastHit = { zone: 'torso', cls: 'throw', m: 0 };
    if (mode === 'already helped') a.dealt[1] = a.maxHp;
    if (mode === 'far') raid.player.x = a.x + (COOP.metres + 3) * T;
    const prior = mode === 'near with another' ? 1 : 0;
    if (prior) raid.stats.near[f] = prior;
    const by = mode === 'own kill' ? 1 : 2, credit = () => [total(raid), raid.stats.assists[f] || 0, (raid.stats.near[f] || 0) - prior, raid.counted[a.n] || 0];
    // The new host has to resolve a teammate's last shot during the handoff.
    world.lead({ foes: [] });
    world.hits[i] = [{ nth: 0, seat: by, dmg: 5 }];
    world.settle({ [i]: { state: { hp: 1 / a.maxHp } } });
    assert.ok(a.dead && a.loot && a.slayer === raid.party[by], mode);
    const initial = mode === 'own kill' ? [1, 0, 0, 1] : mode === 'already helped' ? [0, 1, 0, 1] : mode === 'far' ? [0, 0, 0, 0] : [0, 0, 1, 1];
    assert.deepEqual(credit(), initial, mode);
    const remains = a.loot, report = { type: 'died', seat: 0, when: raid.t, ago: 0.16, foe: i, by: mode === 'wrong killer' ? 0 : by,
      x: a.x, y: a.y, head: false, helpers: [false, mode !== 'no share', true, false] };
    if (mode === 'raid over') raid.state = 'dying';
    const want = ['near', 'far', 'near with another'].includes(mode) ? [0, 1, 0, 1] : initial;
    for (let j = 0; j < 3; j++) {
      world.hear(report);
      assert.deepEqual(credit(), want, mode + ' report ' + j);
      assert.equal(a.loot, remains);
      assert.equal(a.slayer, raid.party[by]);
    }
    world.hear({ ...report, helpers: [false, false, false, false] });
    assert.deepEqual(credit(), want, mode + ' on a later report without helpers');
    w.page = null;
  }
});

test('whom I have killed while I was cut off stands up again, for he still lives where the host is; but he counts only once for me', () => {
  for (const again of ['by me', 'by a mate']) {
    const w = pages(3, { map: 'refinery', calm: true, net: { latency: 60 } }), i = target(w, { by: 2, hp: 100, armor: null }), [h, , s] = w.pages, foe = () => s.raid.enemies[i];
    const had = () => [total(s.raid), ...[s.raid.stats.assists, s.raid.stats.near].map((o) => sum(Object.values(o))), s.raid.stats.log.length], die = (p, by) => { const a = p.raid.enemies[i]; w.page = p; a.lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; p.raid.kill(a, p.raid.party[by]); w.page = null; };
    w.run(1); s.room.cut(true, true); w.run(3.4); assert.equal(s.raid.world, 'own'); die(s, 2); assert.deepEqual(had(), [1, 0, 0, 1]); s.room.cut(false, true);
    assert.notEqual(w.until(() => s.raid.world === 'shown' && !foe().dead, 8), null, again + ': he stands up again'); foe().lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; die(h, again === 'by me' ? 2 : 1); w.run(1.5);
    assert.ok(foe().dead && !foe().fallen, again); assert.deepEqual(had(), [1, 0, 0, 1], again);
  }
  // but those of the same sort who come in one after the other are each a man of his own
  const w = pages(2, { map: 'refinery', calm: true, net: { latency: 60 } }), [h, g] = w.pages, n = h.raid.enemies.length, { x, y } = h.raid.player, on = (f) => { w.page = h; f(h.raid); w.page = null; w.run(1.5); };
  on((r) => { for (const f of ['warden', 'warden', 'rival', 'rival']) r.spawnAI(f, x + 60, y, { role: f === 'rival' ? f : 'patrol' }); }); assert.equal(g.raid.enemies.length, n + 4);
  for (const a of g.raid.enemies.slice(n)) a.lastHit = { zone: 'torso', cls: 'rifle', m: 6 };
  on((r) => { for (const a of r.enemies.slice(n)) r.kill(a, r.party[1]); }); assert.deepEqual([g.raid.stats.kills.warden, g.raid.stats.kills.rival, sum(Object.values(h.raid.stats.near))], [2, 2, 4]);
});

test('whom I have killed while I was cut off does not fall dead before the eyes of the others, whatever has become of their host meanwhile', () => {
  // he goes for good and somebody else leads; he sleeps for a minute while they play on; his page only stands still for three seconds, and he leads on
  for (const how of ['goes', 'sleeps', 'stutters']) {
    const w = pages(3, { map: 'refinery', calm: true, net: { latency: 60 } }), i = target(w, { by: 1, hp: 100, armor: null }), [h, g, s] = w.pages, foe = (p) => p.raid.enemies[i], still = () => (how === 'stutters' ? h : g); let fell = 0;
    w.run(1); s.room.cut(true, true); w.run(3.4); assert.equal(s.raid.world, 'own'); w.page = s; foe(s).lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; s.raid.kill(foe(s), s.raid.player); w.page = null; w.run(4);
    if (how === 'goes') { h.on = false; h.room.leave(); } else { h.on = false; if (how === 'sleeps') { w.run(60); h.on = true; h.co.hide(false); w.run(5); } else { w.run(3); h.on = true; } }
    assert.notEqual(w.until(() => still().raid.world === 'own', 12), null, how); w.run(2); assert.ok(!foe(still()).dead && foe(s).dead, how);
    s.room.cut(false, true); assert.notEqual(w.until(() => { fell += foe(still()).dead; return s.raid.world === 'shown' && !foe(s).dead; }, 9), null, how + ': he stands up again there');
    w.run(3); assert.deepEqual([fell, foe(still()).dead, foe(s).dead], [0, false, false], how);
  }
});

/** Two phones in turn: a goes to sleep, b leads on and does f(b), then sleeps too, and the room lets go of both. a is back first, with the raid as he knew it, and does g(a); then b is back. */
function inTurn({ n = 2, first = 0, net = { latency: 60 }, away: [s1, s2, s3] = [14, 6, 15] }, f, g = () => {}) {
  const w = pages(n, { map: 'refinery', calm: true, net }), a = w.pages[first], b = w.pages[1 - first], as = (p, does) => { w.page = p; does(p); w.page = null; w.run(1.5); };
  const sleep = (p) => { w.page = p; p.co.hide(true); w.page = null; w.run(0.1); p.on = false; p.room.cut(true, true); w.bus.post({ room: '', peer: 'peer' + p.me, guest: false, kind: 'viewer', k: 'bye' }); };
  const wake = (p) => { p.room.cut(false); p.on = true; w.page = p; p.co.hide(false); w.page = null; };
  w.run(2); if (n > 2) { w.pages[2].on = false; w.pages[2].room.leave(); w.run(1); }
  sleep(a); w.run(s1); assert.equal(b.raid.world, 'own'); as(b, f); sleep(b); w.run(s2); wake(a); w.run(s3); assert.equal(a.raid.world, 'own'); as(a, g); wake(b);
  return { w, a, b };
}

test('two put their phones away in turn: whoever has died meanwhile is dead for both of them, whichever comes back first; nobody stands up, and each kill counts once', () => {
  const bad = { latency: 400, jitter: 120, loss: 0.2 }, mark = { zone: 'torso', cls: 'rifle', m: 6 }, 
    // (far from everybody: who was near by would have a part in it, and where they stand changes with the catalogue)
    some = (p) => p.raid.enemies.filter((e) => !e.dead && ['stray', 'warden'].includes(e.faction) && p.raid.party.every((q) => Math.hypot(q.x - e.x, q.y - e.y) > (COOP.metres + 1) * TILE));
  const fell = (from, lie) => (p) => some(p).slice(from, from + 3).forEach((e) => { e.lastHit = { ...mark }; p.raid.kill(e, p.raid.player); lie.push([p, e.n - 1, e, p.raid.t]); });
  for (const o of [{}, { first: 1 }, { net: bad }, { first: 1, net: bad }, { n: 3, first: 1, away: [30, 40, 70] }, { n: 3, away: [30, 40, 70] }]) {
    const say = JSON.stringify(o), lie = [], { w, a, b } = inTurn(o, fell(0, lie), fell(3, lie)), before = w.log.length; let up = 0; assert.equal(new Set(lie.map((l) => l[1])).size, 6, say);
    w.run(12, (p) => { for (const [q, i, e] of lie) if (p === q && (p.raid.enemies[i] !== e || !e.dead)) up++; }); assert.equal(up, 0, say + ': nobody stands up where he has died');
    assert.ok(!w.log.slice(before).some((e) => e.k === 'death' && w.pages[e.me].raid.t - (w.now() - e.at) - lie.find((l) => l[1] === e.a.n - 1)[3] > 5), say + ': and nobody is heard or seen falling who has been dead for so long');
    for (const p of [a, b]) for (const [, i] of lie) assert.ok(p.raid.enemies[i].dead && p.raid.enemies[i].loot, `${say}: number ${i} lies there on page ${p.me}`);
    for (const p of [a, b]) assert.deepEqual([total(p.raid), p.raid.stats.log.length, sum(Object.values(p.raid.stats.assists)), sum(Object.values(p.raid.stats.near))], [3, 3, 0, 0], say);
  }
  // he says so at once, for he may have no time for it: he falls for good right after he has come back
  for (const first of [0, 1]) {
    const lie = [], { w, a, b } = inTurn({ first }, fell(0, lie)); assert.ok(!lie.some(([, i]) => a.raid.enemies[i].dead)); w.run(2); w.page = b; b.raid.end('dead'); w.page = null; w.run(3);
    assert.deepEqual([a.raid.world, ...lie.map(([, i]) => a.raid.enemies[i].dead)], ['own', true, true, true], 'first ' + first);
  }
  // but a man who has come in since is not the one who has died there under his number, even if he looks like him
  const come = (does) => (p) => { const { x, y } = p.raid.player; p.raid.spawnAI('warden', x + 60, y, { role: 'patrol' }); does?.(p); }, { w, a, b } = inTurn({ first: 1 }, come((p) => { const e = p.raid.enemies.at(-1); e.lastHit = { ...mark }; p.raid.kill(e, p.raid.player); }), come());
  const i = a.raid.enemies.length - 1; assert.equal(b.raid.enemies.length - 1, i); w.run(12); assert.deepEqual([a, b].map((p) => [p.raid.enemies[i].dead, p.raid.enemies.length]), [[false, i + 1], [false, i + 1]]);
});

test('a new man comes in at both of two hosts under the same number: that the one of the former host has died is no word about mine', () => {
  for (const latency of [60, 200]) for (const wait of [1, 2.5]) {
    const w = pages(3, { map: 'refinery', calm: true, net: { latency } }), [a, h] = w.pages, say = `${latency} ms, ${wait} s`, come = (p, far) => { w.page = p; const { x, y } = p.raid.player, q = p.raid.spawnAI('rival', x + far, y, { role: 'rival' }); w.page = null; return q.n - 1; };
    w.run(4); a.room.cut(true, true); w.run(3.5); assert.deepEqual([a.raid.world, h.raid.world], ['own', 'own'], say); const i = come(a, 60); assert.equal(come(h, 90), i); w.run(wait);
    w.page = a; a.raid.enemies[i].lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; a.raid.kill(a.raid.enemies[i], a.raid.player); w.page = null; w.run(0.3); a.room.cut(false, true); let fell = 0;
    w.run(10, (p) => { if (p !== a && p.raid.enemies[i].dead) fell++; }); assert.deepEqual([fell, h.raid.world, a.raid.enemies[i].dead], [0, 'own', false], say);
  }
});

test('whoever has slept says of the men who came and died meanwhile only what is so by the clock of the raid, not by his own that has stood still', () => {
  const sleep = (w, p) => { w.page = p; p.co.hide(true); w.page = null; w.run(0.1); p.on = false; p.room.cut(true, true); w.bus.post({ room: '', peer: 'peer' + p.me, guest: false, kind: 'viewer', k: 'bye' }); }, wake = (w, p) => { p.room.cut(false); p.on = true; w.page = p; p.co.hide(false); w.page = null; };
  const come = (w, p) => { w.page = p; const { x, y } = p.raid.player, q = p.raid.spawnAI('stray', x + 90, y, { role: 'patrol', reinforcement: true }); w.page = null; return q; }, kill = (w, p, i) => { w.page = p; const e = p.raid.enemies[i]; e.lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; p.raid.kill(e, p.raid.player); w.page = null; };
  // (the men who come in think and shoot: nobody is to die of that here, whatever gun they have been given; and everybody stands on open ground, wherever the draw of the entry has put them)
  const stand = (w) => { const [x, y] = clear(w.pages[0].raid, 8); w.pages.forEach((q, n) => w.put(n, x + 40 * n, y)); };
  const three = (latency) => { const w = pages(3, { map: 'refinery', calm: true, net: { latency } }); for (const p of w.pages) p.raid.player.god = true; stand(w); return w; };
  for (const latency of [40, 100]) {
    // a man comes in and dies at a; at b, who has slept since before that, another one under the same number; c sees that one when he wakes up, and it is he who hears of the first
    let w = three(latency), [a, b, c] = w.pages; w.run(3); sleep(w, b); w.run(1); sleep(w, c); w.run(6); const i = come(w, a).n - 1; w.run(5); kill(w, a, i); w.run(2); sleep(w, a); w.run(8);
    wake(w, b); w.run(6); const y = come(w, b); assert.equal(y.n - 1, i); w.run(4); wake(w, c); w.run(6); assert.ok(c.raid.enemies[i].cameAt > y.cameAt - 0.1, `${latency} ms: ${c.raid.enemies[i].cameAt}`);
    sleep(w, b); w.run(6); assert.equal(c.raid.world, 'own'); wake(w, a); let fell = 0; w.run(12, (p) => { if (p === c && c.raid.enemies[i].dead) fell++; }); assert.deepEqual([fell, a.raid.enemies[i].dead], [0, false], latency + ' ms');
    // he has died while c slept, and b, who has slept since then, leads on with him alive: c knows it, and says it as it was
    w = three(latency); [a, b, c] = w.pages; w.run(3); sleep(w, c); w.run(17); const x = come(w, a), k = x.n - 1; w.run(3); sleep(w, b); w.run(10); kill(w, a, k); const { diedAt } = x; w.run(15); wake(w, c); w.run(8);
    const lies = c.raid.enemies[k]; assert.ok(lies.dead && lies.diedAt > diedAt - 1, `${latency} ms: ${lies.diedAt}, not ${diedAt}`); sleep(w, a); w.run(5); sleep(w, c); w.run(4); wake(w, b); w.run(6); assert.deepEqual([b.raid.world, b.raid.enemies[k].dead], ['own', false]);
    wake(w, c); let up = 0; w.run(14, (p) => { if (p === c && c.raid.enemies[k] !== lies) up++; }); assert.deepEqual([up, b.raid.enemies[k].dead], [0, true], latency + ' ms');
  }
});

test('while I was cut off somebody else has come in here than there, under the same number: each of the two is a kill of mine', () => {
  const w = pages(3, { map: 'refinery', calm: true, net: { latency: 60 } }), [h, , s] = w.pages, n = h.raid.enemies.length, let_in = (p, f) => { w.page = p; const { x, y } = p.raid.player; p.raid.spawnAI(f, x + 60, y, { role: f === 'rival' ? f : 'patrol' }); w.page = null; };
  const die = (p, by) => { const a = p.raid.enemies[n]; w.page = p; a.lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; p.raid.kill(a, p.raid.party[by]); w.page = null; };
  w.run(1); s.room.cut(true, true); w.run(3.4); assert.equal(s.raid.world, 'own'); let_in(s, 'stray'); die(s, 2); let_in(h, 'rival'); w.run(1); s.room.cut(false, true);
  assert.notEqual(w.until(() => s.raid.world === 'shown' && s.raid.enemies[n]?.faction === 'rival' && !s.raid.enemies[n].dead, 8), null); s.raid.enemies[n].lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; die(h, 2); w.run(1.5);
  assert.ok(s.raid.enemies[n].dead); assert.deepEqual([s.raid.stats.kills.stray, s.raid.stats.kills.rival, s.raid.stats.log.length], [1, 1, 2]);
});

test('who has come and died while a page slept lies there for it too: in the same place, with the same things on him', () => {
  for (const n of [2, 3]) for (const s of [3, 9, 20]) {
    const w = pages(n, { calm: true, map: 'refinery' }), h = w.pages[0], q = w.pages[n - 1], say = `${n} people, ${s} s`; w.run(4); const had = h.raid.enemies.length, late = (p) => p.raid.enemies.slice(had), as = (p, f) => { w.page = p; f(); w.page = null; };
    as(q, () => q.co.hide(true)); q.on = false; q.room.cut(true, true); w.run(1);
    as(h, () => { for (let i = 0; i < 3; i++) h.raid.spawnAI('stray', ...h.raid.map.nearestFree(h.raid.start[0] + 60 * i, h.raid.start[1] + 40 * i, 9), { role: 'patrol', reinforcement: true }); }); w.run(1);
    as(h, () => { for (const a of late(h)) h.raid.kill(a, null); }); w.run(s); q.on = true; q.room.cut(false); as(q, () => q.co.hide(false)); w.run(5);
    const on = (a) => a.loot && a.loot.items.map((e) => e.it.id).sort().join(); assert.equal(late(h).length, 3); assert.ok(late(h).every((a) => a.dead && on(a)), say);
    late(h).forEach((a, i) => { const b = late(q)[i]; assert.ok(b?.dead && b.loot, `${say}: number ${i} lies there`); near(a.x, b.x, 3, say); near(a.y, b.y, 3, say); assert.equal(on(b), on(a), say); });
  }
});

test('a host who lies: under one number he can send one new man after the other, but no more than two of them are mine, one if I was only near by, and nobody who cannot come late', () => {
  const lie = (kinds, by, late = 1, said = 0) => {
    const w = pages(2, { map: 'port', calm: true }), [h, g] = w.pages, n = h.raid.settled, { say } = h.co.link; let turn = 0, most = 0;
    w.run(3); const road = clear(h.raid, 12); w.put(1, ...road); w.put(0, road[0] + 30, road[1]); w.run(1.5);
    const at = (k) => ({ x: g.raid.player.x + 40 + (k % 16) * 12, y: g.raid.player.y + 40 });
    h.co.link.say = (lead) => {
      const o = say(lead), v = o.world, t = turn++; if (!v) return o;
      while (v.foes.length < n) v.foes.push(null);
      if (said) v.t = said;
      v.foes.length = n; v.later = Array(late).fill(kinds[(t >> 1) % kinds.length]);
      for (let k = 0; k < late; k++) {
        v.foes.push(t % 2 ? 'dead' : { ...at(k), aim: 0, gait: 'stand', alert: 0, act: '', hp: 1, target: null, gun: 0, lamp: false, laser: false });
        if (t % 2) h.co.link.tell('died', { foe: n + k, by, head: false, helpers: [true, true, false, false], when: said || h.raid.t, ...at(k) });
      }
      return o;
    };
    w.run(10, (p) => { if (p !== g) return; most = Math.max(most, g.raid.enemies.length); const a = g.raid.enemies[n]; if (by && a && !a.dead) a.lastHit = { zone: 'torso', cls: 'rifle', m: 6 }; }); return { stats: g.raid.stats, more: most - n, may: g.co.world.most() - n };
  };
  const mine = lie([1, 2], 1).stats, his = lie([1, 2], 0).stats; assert.deepEqual([sum(Object.values(mine.kills)), mine.log.length, mine.near], [2, 2, {}]); assert.deepEqual([sum(Object.values(his.kills)), sum(Object.values(his.near)), his.assists], [0, 1, {}]);
  const chief = lie([4], 1); assert.deepEqual([sum(Object.values(chief.stats.kills)), chief.more], [0, 0], 'a boss is there from the start');
  const crowd = lie([1], 0, 120, 1000); assert.ok(crowd.more > 0 && crowd.more <= crowd.may && crowd.may < 20, `${crowd.more} have come, of ${crowd.may} who can: that he says it is late does not make it late`); assert.equal(crowd.stats.near.rival, crowd.more);
});

test('whom I shoot down in the moment in which I am out counts, though the word that he is dead comes too late; and what somebody else has shot does not', () => {
  for (const latency of [60, 300]) {
    const w = pages(2, { map: 'refinery', calm: true, net: { latency } }), i = target(w, { hp: 60, armor: null }), see = watch(w, i), [h, g] = w.pages;
    w.run(1); g.bot = shoots((r) => r.enemies[i], (p, a) => !a.dead); assert.notEqual(w.until(() => see('fall').length, 3), null); g.bot = null; assert.equal(total(g.raid), 0);
    w.page = g; g.raid.end('extracted', g.raid.extracts[0]); w.page = null; assert.deepEqual([g.raid.result.kills.stray, g.raid.stats.log.length], [1, 1], latency + ' ms'); w.run(2);
    assert.equal(see('death', 0)[0].by, 1); assert.deepEqual([total(g.raid), total(h.raid), h.raid.stats.near.stray], [1, 0, 1]);
  }
});

test('the host goes right after he has said whose kill it was, and the one whose it was has no line for some seconds: whoever takes over says it again', () => {
  const w = pages(3, { map: 'refinery', calm: true, net: { latency: 100 } }), i = target(w, { by: 2, hp: 60, armor: null }), see = watch(w, i), [h, next, s] = w.pages;
  w.run(1); s.bot = shoots((r) => r.enemies[i], (p, a) => !a.dead); assert.notEqual(w.until(() => see('fall').length, 3), null); s.bot = null; s.input.state.fire = false; w.run(0.1); s.room.cut(true);
  assert.notEqual(w.until(() => see('death', 1).length, 2), null); h.on = false; h.room.leave(); w.run(4); assert.deepEqual([see('death', 0)[0].by, see('death', 1)[0].by, next.raid.world, total(s.raid)], [2, 2, 'own', 0]); s.room.cut(false); w.run(3);
  assert.deepEqual([s.raid.world, total(s.raid), total(next.raid), see('rise').length], ['shown', 1, 0, 0]);
});

test('the host falls dead in the moment in which he has said whose kill it was: whoever gets the world from him hears that before he goes on with it', () => {
  for (const latency of [60, 160]) {
    const w = pages(3, { map: 'refinery', calm: true, net: { latency } }), i = target(w, { by: 2, hp: 60, armor: null }), see = watch(w, i), [h, next, s] = w.pages, [lead] = h.raid.party;
    w.run(1); s.bot = shoots((r) => r.enemies[i], (p, a) => !a.dead); lead.god = false; h.raid.stats.downs = COOP.down.times;
    w.run(4, (p) => { if (p === h && !lead.dead && see('death', 0).length) { lead.body.hp.chest = 0; h.raid.kill(lead, null); } }); assert.ok(lead.dead && !lead.down);
    assert.deepEqual([next.raid.world, ...[0, 1, 2].map((p) => see('death', p).map((l) => l.by).join())], ['own', '2', '2', '2'], latency + ' ms'); assert.deepEqual([total(s.raid), total(next.raid), next.raid.stats.near.stray], [1, 0, 1]);
  }
});

test('whoever takes over knows how much everybody has done, and when the next ones come', () => {
  const w = pages(3, { map: 'refinery', calm: true, net: { latency: 100 } }), i = target(w, { by: 2, hp: 600, armor: null }), foe = w.pages.map((p) => p.raid.enemies[i]);
  w.pages[0].raid.nextReinforce = w.pages[0].raid.t + 60; w.run(1); w.pages[2].bot = shoots((r) => r.enemies[i], (p, a) => a.dealt[2] < 250); w.run(3); const hp = foe[0].hp, due = w.pages[0].raid.nextReinforce; w.pages[0].on = false; w.run(5);
  const lead = w.pages[1].raid; assert.equal(lead.world, 'own'); assert.ok(foe[2].dealt[2] >= 250 && foe[1].dealt[2] >= foe[2].dealt[2]); assert.ok(foe[1].hp <= hp + 600 / 31 + 1, `${foe[1].hp} of ${hp}`);
  near(lead.nextReinforce, due, 1.5, 'the next ones');
});

// ---------------------------------------------------------------- how the enemies take it
test('a quiet gun is as quiet in the hands of a guest as in those of the host: how far its shot is heard goes over the line, with its parts and its round', () => {
  const hush = { mz: 'x_t_hush' }, loud = { mz: 'mz_l_souka', grp: 'grp_b_pod', brl: 'brl_owl_octa' }, reach = [];
  for (const [id, parts, a] of [['ar_kestrel', {}, 'a556_fmj'], ['ar_kestrel', {}, 'a556_sub'], ['ar_kestrel', hush, 'a556_fmj'], ['ar_kestrel', hush, 'a556_sub'], ['sr_torafu', loud, defaultAmmo(def('sr_torafu').caliber)]]) {
    const w = pages(3, { map: 'refinery', calm: true, kit: (p, seat) => { if (seat === 1) p.loadout.primary = newItem(id, { p: parts, ld: { a, n: 5 } }); } }), [, g] = w.pages, heard = [0, 0, 0];
    for (const p of w.pages) { const { raid } = p, { emitNoise } = raid; raid.emitNoise = (x, y, r, kind, src) => { if (kind === 'shot' && src === raid.party[1]) heard[p.me] = r; emitNoise.call(raid, x, y, r, kind, src); }; }
    w.run(1); Object.assign(g.input.state, { aim: { x: 1, y: 0 }, aimActive: true, aimMag: 1, fire: true }); w.run(1.5);
    near(heard[0], heard[1], 12.1, id + ' where the enemies are thought for:'); near(heard[2], heard[1], 12.1, id + ' on the page of the third:'); reach.push(heard[1]);
  }
  assert.ok(reach[0] > 2 * reach[1] && reach[1] > reach[2] && reach[2] > 2 * reach[3] && reach[3] > 60 && reach[4] > reach[0], reach.join(' '));
});

test('he changes to the other gun and shoots at once: also the first round is heard as far as that one is', () => {
  const pistol = Object.values(ITEMS).find((d) => d.type === 'weapon' && d.wclass === 'pistol'), kit = (p, seat) => { if (seat === 1) p.loadout.secondary = newItem(pistol.id, { ld: { a: defaultAmmo(pistol.caliber), n: 10 } }); };
  for (const latency of [30, 100, 200]) for (let k = 0; k < 6; k++) {
    const w = pages(3, { map: 'refinery', calm: true, seed: 11 + k, kit, net: { latency, jitter: latency / 4 } }), [, g] = w.pages, p = g.raid.player, heard = [[], [], []];
    for (const { raid, me } of w.pages) { const { emitNoise } = raid; raid.emitNoise = (x, y, r, kind, src) => { if (kind === 'shot' && src === raid.party[1]) heard[me].push(r); emitNoise.call(raid, x, y, r, kind, src); }; }
    w.run(1.5 + k * 0.013); assert.equal(p.wi, 0); Object.assign(g.input.state, { touch: true, aim: { x: 0, y: -1 }, aimActive: true, aimMag: 1, fire: true }); w.page = g; assert.ok(p.startSwap(g.raid)); w.page = null; w.run(1.6); g.input.state.fire = false; w.run(1);
    assert.ok(heard[1].length && p.wi === 1); for (const n of [0, 2]) near(heard[n][0], heard[1][0], 12.1, `${latency} ms, ${k}, page ${n}:`);
  }
  const w = pages(2, { map: 'refinery', calm: true, kit }), g = w.pages[1], p = g.raid.player, m = w.mate(0, 1); let shots = 0;
  w.run(1.5); m.inv.secondary = null; m.syncFromInv(); on('shot', (e) => { if (e.a === m) shots++; });
  w.page = g; p.startSwap(g.raid); w.page = null; Object.assign(g.input.state, { touch: true, aim: { x: 0, y: -1 }, aimActive: true, aimMag: 1, fire: true }); w.run(2);
  assert.ok(p.wi === 1 && shots > 0, 'and if his other gun is not known here, he shoots with the one that is: ' + shots);
});

test('an enemy turns on a mate who hits him as on me, and a round that staggers, slows or only passes does so over there', () => {
  const w = pages(2, { map: 'refinery', net: { latency: 100 } }), i = target(w, { hp: 900, armor: null, tame: false }), [h, g] = w.pages, a = h.raid.enemies[i];
  stay(a); h.raid.actors = h.raid.actors.filter((x) => x.kind === 'player' || x === a); w.run(0.6); a.aim = a.face = 0; a.brain.state = 'patrol'; a.brain.tgt = null;
  let at = null, saw = null; on('hit', (e) => { if (w.page === h && e.target === a) at ??= w.now(); });
  g.bot = shoots((r) => r.enemies[i], (p, e) => e.dealt[1] < 60); w.run(3, (p) => { if (p === h && at !== null && a.brain.tgt === h.raid.party[1]) saw ??= w.now() - at; });
  assert.ok(saw !== null && saw < 1.2, 'he knows who it was: ' + saw);

  const of = (tr) => Object.values(ITEMS).find((d) => d.type === 'weapon' && d.wclass !== 'pistol' && d.tr === tr), round = (d) => Object.values(ITEMS).find((x) => x.type === 'ammo' && x.caliber === d.caliber).id;
  for (const tr of ['shove', 'slow', 'pin']) {
    const d = of(tr), v = pages(2, { map: 'refinery', calm: true, kit: gun(d.id, round(d), 5) }), k = target(v, { hp: 4000, armor: null, m: 7 }), e = v.pages[0].raid.enemies[k], had = { shove: 0, slow: 0, pin: 0 }; v.run(1);
    if (tr === 'pin') v.pages[1].bot = (p) => { shoots(() => ({ x: e.x, y: e.y + 26 }))(p); }; else v.pages[1].bot = shoots((r) => r.enemies[k]);
    v.run(3, (p) => { if (p.me) return; had.shove = Math.max(had.shove, e.stun); had.slow = Math.max(had.slow, e.slowT); had.pin = Math.max(had.pin, e.pinT); });
    for (const k of Object.keys(had)) assert.equal(had[k] > 0, k === tr, `${d.id} (${tr}): ${JSON.stringify(had)}`);
  }
});

test('夜明け in a party: over low cover a mate\'s rounds hurt him where the enemies think, only the shooter\'s page sees him glow, and no other gun does it', () => {
  const shot = (id, ammo) => {
    const w = pages(2, { map: 'refinery', calm: true, kit: gun(id, ammo, 20) }), i = target(w, { hp: 4000, armor: null, m: 7 }), [h, g] = w.pages, me = g.raid.player;
    const wall = Math.floor(me.x / T) + 4, row = Math.floor(me.y / T);
    for (const q of w.pages) for (let y = row - 2; y <= row + 2; y++) q.raid.map.tiles[y * q.raid.map.w + wall] = 'c'.charCodeAt(0);
    const [there, here] = w.pages.map((q) => q.raid.enemies[i]); let glow = 0, his = 0, past = 0;      // s that he still glows, here and where the enemies think; and how far past the wall (tiles) they see his rounds fly there
    w.run(1); g.bot = shoots((r) => r.enemies[i]); w.run(2, () => { glow = Math.max(glow, here.markT - g.raid.t); his = Math.max(his, there.markT - h.raid.t); for (const b of h.raid.bullets) if (b.owner.remote) past = Math.max(past, b.x / T - wall - 1); });
    g.bot = null; g.input.state.fire = false; w.run(1);
    return { lost: there.maxHp - there.hp, off: Math.abs(there.hp - here.hp), glow, his, past, shots: g.raid.stats.shots };
  };
  const d = shot('dawn_gun', 'a68_fmj'), k = shot('ar_kestrel', 'a556_fmj');
  assert.ok(d.lost > 0 && d.off < d.lost * 0.02, 'one and the same enemy, but for what he bleeds meanwhile: ' + JSON.stringify(d));
  assert.ok(Math.abs(d.glow - TRAITS.dawn.s) < 0.1 && d.his === 0, JSON.stringify(d));
  assert.ok(k.shots > 0 && k.lost === 0 && k.glow === 0, JSON.stringify(k));
  assert.ok(d.past > 0 && k.past <= 0, 'and seen to fly over it on the page of the other one: ' + d.past + ', ' + k.past);
});

test('nothing of this happens in a trial walk', () => {
  const w = pages(2, { map: 'refinery', calm: true, trial: true }), i = target(w, { hp: 200, armor: null }), see = watch(w, i), told = [], { tell } = w.pages[1].co.link; w.pages[1].co.link.tell = (type, o) => { told.push(type); return tell.call(w.pages[1].co.link, type, o); };
  w.run(1); w.pages[1].bot = shoots((r) => r.enemies[i]); w.run(2); assert.deepEqual([see('hit').length, see('fall').length, told.filter((t) => t === 'hit').length, w.pages[0].raid.enemies[i].hp], [0, 0, 0, 200]); assert.ok(w.pages[1].raid.stats.shots > 5);
});

// ---------------------------------------------------------------- an enemy shoots at one of them
test('an enemy shoots at a mate behind a slow line as at somebody alone: as early for him, as well, and the first hit finds neither head nor chest', () => {
  /** One enemy with a rifle at 10 m of open ground against somebody who walks to and fro, n fights of 8 s: what happens on the page of the one who is shot at. */
  const fights = (people, latency, n = 14) => {
    const o = { first: [], hits: 0, shots: 0, early: [] };
    for (let k = 0; k < n; k++) {
      const w = pages(people, { map: 'refinery', seed: 300 + k, calm: true, net: { latency, jitter: latency / 8 } }), h = w.pages[0], me = w.pages[people - 1], i = h.raid.enemies.findIndex((a) => a.faction === 'warden' && a.weaponDef()?.wclass === 'rifle'), p = me.raid.player;
      for (const q of w.pages) { const a = q.raid.enemies[i], y = 21.5 * T; a.x = 51.5 * T; a.y = y; a.aim = a.face = 0; a.maxHp = a.hp = 1e5; q.raid.actors.push(a); q.raid.player.god = true; q.raid.player.x = (q === me ? 61.5 : 76) * T; q.raid.player.y = q === me ? y : 57 * T; }
      const a = h.raid.enemies[i], mate = h.raid.party[people - 1]; for (const c of ['x', 'y']) { const v = a[c]; Object.defineProperty(a, c, { get: () => v, set() {} }); }
      h.raid.quiet = 5; w.run(1.2); h.raid.quiet = 0; let from = null, turn = 0, dir = 1; const mine = [];
      on('shot', (e) => { if (w.page === me && e.a === me.raid.enemies[i]) { o.shots++; mine.first ??= w.now(); } }); on('hit', (e) => { if (w.page === me && e.target === p) { o.hits++; mine.push([w.now(), e.part]); } });
      h.bot = () => { if (a.brain.state === 'patrol') a.aim = a.face = 0; else from ??= w.now(); };
      const walk = () => { if ((turn -= w.dt) <= 0 || Math.abs(p.y / T - 21.5) > 2.6) { dir = p.y / T > 21.5 ? -1 : 1; turn = 0.9; } me.input.state.move = { x: 0, y: dir }; }; if (me === h) { const { bot } = h; h.bot = () => { bot(); walk(); }; } else me.bot = walk;
      w.run(8); if (from !== null && mine.first) o.first.push(mine.first - from); o.early.push(...mine.filter(([t]) => t - mine[0][0] < 0.6).map(([, part]) => part)); assert.equal(mate.lag > 0, people > 1 && latency > 0);
    }
    return { share: o.hits / o.shots, first: sum(o.first) / o.first.length, early: o.early, fights: o.first.length };
  };
  const alone = fights(1, 0), far = fights(2, 150), say = JSON.stringify([alone, far].map((x) => [x.share.toFixed(3), x.first.toFixed(2), x.fights]));
  assert.ok(alone.fights >= 12 && far.fights >= 12, say); assert.ok(Math.abs(alone.first - far.first) < 0.15, 'as long until the first shot: ' + say); assert.ok(Math.abs(alone.share - far.share) < 0.12, 'as many hits: ' + say);
  assert.ok(far.early.length >= 12 && !far.early.includes('head') && !far.early.includes('chest'), 'the first ones are a warning: ' + far.early); assert.equal(AI_DEBUG.errors, 0, AI_DEBUG.lastError || '');
});

test('two pay the same toll while they do not hear each other: once they do again one of them has his money back, however long that was', () => {
  for (const [n, cut, s] of [[2, 1, 3], [2, 1, 14], [3, 0, 20]]) {
    const w = pages(n, { map: 'port', seed: 7, calm: true, kit: (p) => { p.credits = 50000; } }), all = w.pages, ex = all[0].raid.extracts.find((e) => e.kind === 'paid');
    w.run(5); for (const p of all) w.put(p.me, ex.x + ex.w / 2 + 12 * p.me, ex.y + ex.h / 2); w.run(2);
    all[cut].room.cut(true, true); w.run(0.5); for (const p of all.slice(0, 2)) { p.input.press('interact'); w.run(0.2); }
    const spent = () => all.map((p) => 50000 - p.raid.profile.credits); assert.deepEqual(spent().slice(0, 2), [ex.cost, ex.cost], 'both have paid');
    for (const p of all) w.put(p.me, ...p.raid.start); w.run(s); all[cut].room.cut(false); w.run(8);
    assert.deepEqual(spent(), all.map((p) => (p.me ? 0 : ex.cost)), n + ' people, ' + s + ' s without a line');
  }
});
