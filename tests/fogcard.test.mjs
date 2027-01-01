// 霧札: every one of the 24 effects does what its two sides say, and nothing else moves. A raid without a card is the raid it always was.
import test from 'node:test';
import assert from 'node:assert/strict';
import { RAID, TILE, WEATHER } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { CARDS, GIST, LEVELS, cardOf, numbers, sides } from '../js/data/fogcards.js';
import { mapById } from '../js/data/maps.js';
import { on } from '../js/core/events.js';
import { autoPlace } from '../js/game/inventory.js';
import { itemValue, newItem } from '../js/game/itemutil.js';
import { fx } from '../js/raid/body.js';
import { applyRaidResult, migrate, newProfile, recoverInterruptedRaid, sellPrice } from '../js/game/profile.js';
import { depart, nextRaid } from '../js/game/intel.js';
import { AT_ONCE, cardsGo, cardsOf, laidCard, layCard } from '../js/game/slips.js';
import { lockWay } from '../js/raid/lock.js';
import { updateSupply } from '../js/raid/supply.js';
import { worldHash } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';

const input = { state: { move: { x: 0, y: 0 }, touch: true }, pressed: () => false };
const player = () => { const p = newProfile(); p.flags.tutorial = false; p.stats.raids = 5; return p; };
const raid = (card, { seed = 4242, map = 'port', profile = player(), ...o } = {}) => new Raid({ mapDef: mapById(map), seed, inv: profile.loadout, profile, card, ...o });
const count = (r, f) => r.actors.filter((a) => a.faction === f).length;
const n = (id, lv) => numbers(CARDS.find((c) => c.id === id), lv);
const both = (id, lv, o) => [raid(null, o), raid({ id, lv }, o), n(id, lv)];
/** How far a noise of mine goes that is made with `by`, the weather aside */
function reach(r, kind, by = 500) { const mul = r.cond.noiseMul; r.cond.noiseMul = 1; r.emitNoise(r.player.x, r.player.y, by, kind, r.player); r.cond.noiseMul = mul; return r.noises.pop().r; }
const things = (r) => r.containers.reduce((s, c) => s + c.grid.items.length, 0);

test('96 cards: 24 effects in 4 levels, each with a good and a bad side that grow together', () => {
  const cards = Object.values(ITEMS).filter((d) => d.slip === 'card');
  assert.equal(cards.length, 96);
  assert.equal(CARDS.length, 24);
  for (const c of CARDS) {
    const own = cards.filter((d) => cardOf(d).c === c).map((d) => cardOf(d).lv).sort();
    assert.deepEqual(own, [1, 2, 3, 4], c.id);
    const t = [1, 2, 3, 4].map((lv) => sides(c, lv));
    for (const s of t) for (const k of ['up', 'down']) assert.ok(s[k].length > 4 && !/\{|undefined|NaN/.test(s[k]), c.id + ' ' + s[k]);
    assert.ok(t[0].up !== t[3].up, c.id); assert.ok(t[0].down !== t[3].down || ['latch', 'calm', 'mute'].includes(c.id), c.id + ': the levels differ');
    // a dearer card of the same kind always gives more: every number of its good side goes one way, step by step
    for (const [, k] of c.up.matchAll(/\{(\w+)\}/g)) { const v = [1, 2, 3, 4].map((lv) => numbers(c, lv)[k]), up = v[3] > v[0]; assert.ok(v.every((x, i) => !i || (up ? x > v[i - 1] : x < v[i - 1])), c.id + ' ' + k + ' ' + v); }
  }
  assert.deepEqual(Object.keys(GIST), CARDS.map((c) => c.id)); for (const k in GIST) assert.ok(GIST[k].length < 13, k);
});

test('without a card the raid has none of it; a card that is unknown, for several people or at the atoll does nothing', () => {
  const r = raid(null);
  assert.deepEqual([r.card, r.loud, r.damp, r.waves, r.extractTime], [null, null, 1, 1, RAID.extractTime]);
  assert.equal(raid({ id: 'nothing', lv: 2 }).card, null);
  assert.equal(raid({ id: 'wall', lv: 2 }, { party: 2, seat: 0 }).card, null);
  assert.equal(raid({ id: 'wall', lv: 2 }, { map: 'atoll' }).card, null);
  assert.equal(raid({ id: 'wall', lv: 2 }, { trial: true }).card, null);
  // the card is laid on top: the boxes, the patrols and the exits of the seed are the same
  const a = raid(null), b = raid({ id: 'iron', lv: 4 });
  assert.equal(worldHash(a), worldHash(b));
  assert.deepEqual(a.containers.map((c) => c.grid.items.map((e) => e.it.id)), b.containers.map((c) => c.grid.items.map((e) => e.it.id)));
});

const sky = (fog) => WEATHER[fog];
test('白壁: thick fog for everybody, my steps and shots carry less far', () => {
  const [, b, m] = both('wall', 3);
  assert.equal(b.cond.fog, 'heavy'); assert.equal(b.cond.visRange, Math.round(sky('heavy').visRange * m.sees));
  assert.equal(reach(b, 'step'), 500 * m.step); assert.equal(reach(b, 'shot'), 500 * m.shot); assert.equal(reach(b, 'impact'), 500);
});
test('宵闇: night, and more behind the locks', () => {
  const at = (r) => r.containers.filter((c) => c.lock), worth = (r) => at(r).reduce((s, c) => s + c.grid.items.reduce((q, e) => q + itemValue(e.it), 0), 0);
  let was = 0, now = 0;
  for (const seed of [1, 2, 3, 4, 5, 6]) for (const map of ['port', 'refinery']) {
    const [a, b, m] = both('dusk', 4, { seed, map });
    assert.equal(b.cond.fog, 'night'); assert.equal(b.cond.visRange, Math.round(sky('night').visRange * m.sees));
    was += worth(a); now += worth(b);
  }
  assert.ok(now > was * 1.02 && now < was * 1.3, now / was + ' times the worth');
});
test('雨脚: rain, quiet steps, and powder that jams', () => {
  const [a, b, m] = both('rain', 4);
  assert.equal(b.cond.fog, 'rain'); assert.equal(reach(b, 'step'), 500 * m.step); assert.equal(reach(b, 'shot'), 500);
  assert.equal(b.damp, m.jam);
  assert.equal(a.damp, 1);
});
test('凪晴: thin fog, farther sight, and the state of every exit from the start', () => {
  const [, b, m] = both('calm', 4);
  assert.equal(b.cond.fog, 'light'); assert.equal(b.cond.visRange, Math.round(sky('light').visRange * m.sees));
  const some = b.extracts.filter((e) => e.kind === 'chance');
  assert.ok(some.length && some.every((e) => e.known));
  assert.ok(b.extractInfo().every((e) => e.status !== 'unknown'));
});
test('二つ影: another leader with guards, far from the first, and both carry more', () => {
  for (const [i, map] of ['port', 'refinery', 'shipyard', 'cape'].entries()) {
    const [a, b, m] = both('twin', i + 1, { map });
    assert.equal(count(b, 'boss'), count(a, 'boss') + 1, map); assert.equal(count(b, 'warden'), count(a, 'warden') + m.wardens, map);
    const [one, two] = b.actors.filter((x) => x.faction === 'boss');
    assert.ok(Math.hypot(one.x - two.x, one.y - two.y) > 20 * TILE, map); assert.ok(two.double && two.name !== one.name);
    assert.ok(Math.hypot(two.x - b.start[0], two.y - b.start[1]) > 20 * TILE);
    assert.ok(b.map.reachable(Math.floor(two.x / TILE), Math.floor(two.y / TILE)));
    assert.equal(b.settled, b.spawned);
  }
});
test('錆びた閂: the vault opens by itself when its time has come, without a noise, and no crate comes', () => {
  const r = raid({ id: 'latch', lv: 3 }), m = n('latch', 3), doors = r.map.doors.filter((d) => !d.vault);
  assert.ok(doors.length && doors.every((d) => !d.open)); assert.equal(r.supplyDropAt, Infinity);
  r.player.god = true; r.t = m.vault - .2;
  let loud = 0; const off = on('noise', (e) => { if (e.kind === 'door') loud++; });
  r.update(1 / 30, input); assert.ok(doors.every((d) => !d.open));
  for (let i = 0; i < 10; i++) r.update(1 / 30, input);
  off();
  assert.ok(doors.every((d) => d.open)); assert.ok(r.map.doors.filter((d) => d.vault).every((d) => !d.open)); assert.equal(loud, 0);
  const now = raid({ id: 'latch', lv: 4 }); now.update(1 / 30, input);
  assert.ok(now.map.doors.filter((d) => !d.vault).every((d) => d.open));
});
test('早潮: less time, and so many % of what the finds sell for on top', () => {
  const [a, b, m] = both('ebb', 4);
  assert.equal(b.timeLimit, Math.round(a.timeLimit * m.time / 10) * 10); assert.equal(b.timeLeft, b.timeLimit);
  const p = player(), goods = Object.values(ITEMS).filter((d) => d.type === 'valuable' && !d.casket && d.rarity === 3).slice(0, 3);
  const found = goods.map((d) => ({ id: d.id, n: 1 })), lootValue = goods.reduce((s, d) => s + d.value, 0), sold = goods.reduce((s, d) => s + sellPrice(newItem(d.id), null), 0);
  const res = (state, payUp) => ({ state, mapId: 'port', time: 300, xp: 0, kills: {}, found, lootValue, inv: p.loadout, payUp });
  const cr = p.credits, out = applyRaidResult(p, res('extracted', m.pay));
  assert.ok(Math.abs(out.cardPay - sold * m.pay / 100) < sold * .06 + 2, out.cardPay + ' of ' + sold);
  assert.ok(p.credits - cr >= out.cardPay);
  assert.equal(applyRaidResult(player(), res('extracted', undefined)).cardPay, 0);
  assert.equal(applyRaidResult(player(), res('kia', m.pay)).cardPay, 0);
});
test('遅潮: more time, but they come sooner', () => {
  const [a, b, m] = both('slack', 4);
  assert.equal(b.timeLimit, Math.round(a.timeLimit * m.time / 10) * 10); assert.ok(Math.abs(b.nextReinforce - a.nextReinforce * m.waves) < 1e-6 && m.waves < 1);
});
test('群れ鴉: more strays out of sight, more experience', () => {
  for (const map of ['port', 'refinery', 'shipyard', 'cape']) {
    const [a, b, m] = both('crows', 4, { map });
    assert.equal(count(b, 'stray'), count(a, 'stray') + m.strays); assert.equal(b.strayCap, a.strayCap + m.strays);
    const fresh = b.actors.filter((x) => x.kind === 'ai').slice(-m.strays);
    for (const x of fresh) { assert.ok(Math.hypot(x.x - b.start[0], x.y - b.start[1]) > 20 * TILE); assert.ok(b.map.reachable(Math.floor(x.x / TILE), Math.floor(x.y / TILE)), map); }
    assert.equal(b.player.perks.xp, (a.player.perks.xp || 0) + m.xp);
  }
});
test('風下, 鉄衣, 素足, 底抜け袋, 凍み手, 腹の虫: what lasts on the runner', () => {
  for (const [id, keys] of Object.entries({ lee: ['hear'], iron: ['res', 'run'], bare: ['run', 'res'], sack: ['carry', 'stam'], frost: ['clot', 'aim'], worm: ['med', 'thirst', 'hunger'] })) {
    for (const lv of [1, 4]) {
      const [a, b, m] = both(id, lv);
      for (const k of keys) assert.equal(fx(b.player.body, k) - fx(a.player.body, k), m[k], id + ' ' + k);
    }
  }
  const [a, b, m] = both('lee', 2);
  assert.equal(reach(b, 'step'), 500 * m.step); assert.equal(reach(a, 'step'), 500);
});
test('探り手: quicker hands that are heard', () => {
  const [a, b, m] = both('hands', 4);
  assert.equal((b.player.perks.search || 0) - (a.player.perks.search || 0), m.fast); assert.equal(reach(b, 'loot', 110), 110 * m.search);
});
test('鍵師: a lock gives way sooner, and louder', () => {
  const [a, b, m] = both('smith', 4), lock = (r) => r.containers.find((c) => c.lock);
  const was = lockWay(a, lock(a)), now = lockWay(b, lock(b));
  assert.ok(Math.abs(now.need - was.need * (1 - m.pry / 100)) < .01); assert.equal(reach(b, 'force'), 500 * m.force);
});
test('口封じ: no rival all raid long, quiet steps, more guards', () => {
  const [a, b, m] = both('hush', 4);
  assert.ok(count(a, 'rival') > 0); assert.equal(count(b, 'rival'), 0); assert.equal(count(b, 'warden'), count(a, 'warden') + m.wardens); assert.equal(reach(b, 'step'), 500 * m.step);
  b.player.god = true;
  for (let i = 0; i < 12; i++) { b.t = b.nextReinforce + 1; b.updateReinforcements(); }
  assert.equal(count(b, 'rival'), 0);
});
test('篝火: every exit that depends on luck is open, the toll is lower, leaving takes longer', () => {
  for (const lv of [1, 4]) {
    const [a, b, m] = both('fire', lv);
    assert.ok(b.extracts.filter((e) => e.kind === 'chance').every((e) => e.open && e.known));
    a.extracts.forEach((e, i) => { if (e.kind === 'paid') { assert.ok(Math.abs(b.extracts[i].cost - e.cost * m.toll) <= 25); assert.equal(b.extracts[i].open, !m.toll); } });
    assert.equal(b.extractTime, m.wait);
    const ex = b.extracts.find((e) => e.kind === 'always'), p = b.player;
    for (const x of b.actors) if (x !== p) x.dead = true;
    p.x = ex.x + ex.w / 2; p.y = ex.y + ex.h / 2; p.god = true; b.quiet = 0;
    let s = 0; while (b.state === 'play' && s < 20) { b.update(1 / 30, input); s += 1 / 30; }
    assert.ok(Math.abs(s - m.wait) < .3, s + ' s for ' + m.wait);
  }
});
test('沈黙の海: they come later, no crate', () => {
  const [a, b, m] = both('mute', 4);
  assert.ok(Math.abs(b.nextReinforce - a.nextReinforce * m.waves) < 1e-6 && m.waves > 1); assert.equal(b.supplyDropAt, Infinity); assert.ok(a.supplyDropAt < 1e4);
  b.t = b.nextReinforce + 1; b.updateReinforcements();
  assert.ok(b.nextReinforce - b.t >= RAID.reinforceEvery[0] * m.waves);
});
test('落とし灯: the crate comes early with more in it, and more people want it', () => {
  const [a, b, m] = both('flare', 4);
  assert.ok(Math.abs(b.supplyDropAt - a.supplyDropAt * m.crate) < 1e-6);
  const drop = (r) => { r.player.god = true; r.t = r.supplyDropAt + 1; const was = new Set(r.actors); for (let i = 0; i < 3000 && !r.supplyDrop; i++) { r.t += .05; updateSupply(r, .05); } return [r.supplyDrop, r.actors.filter((x) => !was.has(x)).length]; };
  const [x] = drop(a), [y] = drop(b);
  assert.ok(x && y);
  const box = (r) => r.containers.find((c) => c.kind === 'supply');
  assert.ok(box(b).grid.items.length > box(a).grid.items.length, box(b).grid.items.length + ' things instead of ' + box(a).grid.items.length);
});
test('埋み火: a chest without a chart, far from the entry; more strays', () => {
  for (const map of ['port', 'refinery', 'shipyard', 'cape']) for (const lv of [1, 4]) {
    const [a, b, m] = both('ember', lv, { map });
    assert.equal(b.digs.length, 1, map); assert.equal(b.digs[0].rank, m.buried); assert.equal(b.digs[0].it, null);
    assert.ok(Math.hypot(b.digs[0].x - b.start[0], b.digs[0].y - b.start[1]) >= 18 * TILE); assert.equal(a.digs.length, 0);
    assert.equal(count(b, 'stray'), count(a, 'stray') + m.strays);
  }
});
test('砦守: tougher guards who carry more', () => {
  const [a, b, m] = both('fort', 4), of = (r) => r.actors.filter((x) => x.faction === 'warden');
  of(a).forEach((x, i) => { assert.equal(of(b)[i].maxHp, Math.round(x.maxHp * m.tough)); assert.equal(of(b)[i].hp, of(b)[i].maxHp); });
  const bags = (r) => of(r).reduce((s, x) => s + [x.inv.rig?.g, x.inv.backpack?.g, x.inv.pockets].reduce((q, g) => q + (g?.items.length || 0), 0) + x.inv.carry.length, 0);
  assert.ok(bags(b) >= bags(a) + of(a).length * .5);
});
test('赤土: more in the red districts, nothing in many a box of the green ones', () => {
  let red = 0, was = 0, empty = 0, green = 0;
  for (const seed of [1, 2, 3, 4]) {
    const [a, b] = both('clay', 4, { seed });
    b.containers.forEach((c, i) => {
      const o = a.containers[i];
      if (c.tier === 3) { red += c.grid.items.length; was += o.grid.items.length; }
      if (c.tier === 1 && !c.lock && c.kind !== 'body') { green++; if (!c.grid.items.length) { empty++; assert.ok(c.searched); } }
    });
  }
  assert.ok(red > was, red + ' after ' + was); assert.ok(empty / green > .45 && empty / green < .75, empty + ' of ' + green);
});

test('no card raises the number of 伝説 things in the boxes and on the people by more than a half', () => {
  const great = (r) => {
    let s = 0; const see = (g) => { for (const { it } of g?.items || []) { if (ITEMS[it.id].rarity >= 5) s++; if (it.g) see(it.g); } };
    for (const c of r.containers) see(c.grid);
    for (const a of r.actors) if (a.kind === 'ai') { see(a.inv.rig?.g); see(a.inv.backpack?.g); see(a.inv.pockets); for (const it of a.inv.carry) if (ITEMS[it.id].rarity >= 5) s++; }
    return s;
  };
  const sum = (card) => { let s = 0; for (let i = 0; i < 36; i++) s += great(raid(card, { seed: 11 + i, map: ['port', 'refinery', 'shipyard', 'cape'][i % 4] })); return s; }, plain = sum(null);
  assert.ok(plain > 30, 'only ' + plain);
  for (const id of ['dusk', 'twin', 'fort', 'clay']) { const s = sum({ id, lv: 4 }); if (process.env.SHOW) console.log(id, s, plain); assert.ok(s <= plain * 1.5, id + ': ' + s + ' instead of ' + plain); }
});

test('every card runs: a minute of each without an error, with the same result twice', () => {
  for (const [i, c] of CARDS.entries()) {
    const go = () => { const r = raid({ id: c.id, lv: 1 + i % 4 }, { map: ['port', 'refinery', 'shipyard', 'cape'][i % 4], seed: 900 + i }); r.player.god = true; for (let k = 0; k < 60 * 15; k++) r.update(1 / 15, input); return [r.t, things(r), r.actors.length, Math.round(r.actors[3]?.x || 0)]; };
    assert.deepEqual(go(), go(), c.id);
  }
});

test('on the table: one card, used up when the raid starts, his again when the raid does not count, gone with a raid that was left in danger', () => {
  const p = player(), one = newItem('fc_wall2'), two = newItem('fc_ebb3'), twin = newItem('fc_wall2');
  p.stash.h = 40; for (const it of [one, twin, two]) assert.ok(autoPlace(p.stash, it));
  assert.deepEqual(cardsOf(p).map((e) => [e.it.id, e.n]), [['fc_ebb3', 1], ['fc_wall2', 2]].sort((a, b) => ITEMS[b[0]].rarity - ITEMS[a[0]].rarity));
  assert.equal(nextRaid(p, 'port').card, undefined);
  layCard(p, one); assert.deepEqual(nextRaid(p, 'port').card, { id: 'wall', lv: 2 });
  assert.equal(nextRaid(p, 'atoll').card, undefined); assert.equal(cardsGo(p, 'atoll'), false);
  layCard(p, two); assert.deepEqual(nextRaid(p, 'port').card, { id: 'ebb', lv: 3 }, 'one at a time');
  const has = (it) => p.stash.items.some((e) => e.it.u === it.u), back = structuredClone(p);
  const next = depart(p, { map: 'port' });
  assert.deepEqual(next.card, { id: 'ebb', lv: 3 }); assert.ok(!has(two) && has(one)); assert.equal(laidCard(p), null); assert.equal(p.inRaid.slip.u, two.u);
  // the page was closed before the raid counted
  const q = JSON.parse(JSON.stringify(p));
  assert.equal(recoverInterruptedRaid(q), 'restored'); assert.ok(q.stash.items.some((e) => e.it.u === two.u)); assert.equal(q.inRaid, null);
  // with others it stays at home
  const go = depart(back, { map: 'port', alone: false });
  assert.equal(go.card, undefined); assert.equal(back.inRaid.slip, undefined); assert.ok(back.stash.items.some((e) => e.it.u === two.u)); assert.equal(back.slips.laid, two.u);
  // the raid ends: it is gone
  applyRaidResult(p, { state: 'extracted', mapId: 'port', time: 200, xp: 0, kills: {}, found: [], lootValue: 0, inv: p.loadout });
  assert.ok(!has(two)); assert.equal(p.slips.used, 1);
  // he sells the one that lies there
  layCard(p, one); p.stash.items = p.stash.items.filter((e) => e.it !== one); assert.equal(laidCard(p), null); assert.equal(nextRaid(p, 'port').card, undefined);
  // the first raid teaches the game
  const f = newProfile(); f.flags.tutorial = true; const c = newItem('fc_wall1'); autoPlace(f.stash, c); layCard(f, c); assert.equal(nextRaid(f, 'port').card, undefined);
  assert.ok(AT_ONCE === 3 && migrate(p));
});
