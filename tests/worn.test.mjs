// node --test tests/worn.test.mjs — what clothes, full sets and お守り do together (js/game/itemutil.js gearEffects, js/data/gearsets.js), each effect where it
// acts, and the two dawn things that do something by themselves: 暁の羅針 (js/raid/charm.js) and 夜明けの方舟 (js/game/care.js bagHome).
import test from 'node:test';
import assert from 'node:assert/strict';
import { NOISE, TILE } from '../js/config.js';
import { clearAll, on } from '../js/core/events.js';
import { CREW, CREWS, FIVE, THREE } from '../js/data/gearsets.js';
import { ITEMS } from '../js/data/items.js';
import { backTitle, collectReturns } from '../js/game/care.js';
import { autoPlace, makeGrid, place } from '../js/game/inventory.js';
import { charmOf, crewsOn, def, gearEffects, newItem } from '../js/game/itemutil.js';
import { applyRaidResult, beginRaid, migrate, newProfile, ownedItems, recoverInterruptedRaid } from '../js/game/profile.js';
import { FX_CAP, FX_NAMES, FX_SAY, FX_STEP, WORN_ONLY } from '../js/raid/body.js';
import { PURSES, RISE, findPurse } from '../js/raid/charm.js';
import { counts } from '../js/raid/party.js';
import { Raid } from '../js/raid/raid.js';
import { UNIT, factRows } from '../js/ui/itemfacts.js';
import { charmSay, crewHTML, fxWords, kitSigns } from '../js/ui/wornui.js';
import { empty, hands, pages, somebody } from './copages.mjs';

const T = TILE, DT = 1 / 30;
const near = (a, b, e = 0.01) => assert.ok(Math.abs(a - b) <= e, `${a} is not ${b}`);
/** A thing made up for the test. */
const mk = (id, type, o) => { ITEMS[id] = { id, name: id, short: id, type, icon: '', value: 100, rarity: 2, w: 1, h: 1, weight: 0.1, ...o }; return id; };
const charm = (id, fx, rarity = 2, o = {}) => mk(id, 'charm', { fx, rarity, ...o });
const WEAR = { armor: { tier: 2, dur: 40, mat: 'aramid', speedMul: 1, cov: [] }, helmet: { tier: 2, dur: 30, mat: 'poly', speedMul: 1 }, rig: { grid: [3, 2], speedMul: 1 }, backpack: { grid: [4, 4], speedMul: 1 }, aux: { hear: 1 } };
for (const k in WEAR) { mk('t_' + k, k, { ...WEAR[k], crew: 'todai' }); mk('t_own_' + k, k, { ...WEAR[k], crew: 'kazami' }); mk('t_bare_' + k, k, WEAR[k]); }
const wear = (lo, ...ids) => { for (const id of ids) lo[def(id).type] = newItem(id); return lo; };
/** Somebody alone in a raid, without anybody else; kit(loadout) dresses him before it begins. */
function one(kit = () => {}, o = {}) {
  clearAll();
  const p = somebody(); kit(p.loadout);
  const r = new Raid({ mapDef: 'port', inv: beginRaid(p), profile: p, seed: 11, ...o }), input = hands(), heard = [];
  empty(r); r.party.forEach((a, i) => { a.x = (30.5 + i) * T; a.y = 71.5 * T; });
  for (const k of ['charm', 'toast', 'death', 'down']) on(k, (e) => heard.push(k + ' ' + (e.phase || e.msg || '')));
  return { r, p: r.player, profile: p, heard, input, run: (s) => { for (let i = 0; i < Math.round(s / DT); i++) r.update(DT, input); } };
}
const lucky = (...ids) => (lo) => { for (const id of ids) assert.ok(autoPlace(lo.pockets, newItem(id))); };
const strike = (r, k = 'chest') => { r.player.body.hp[k] = 0; r.player.diedOf = k; r.kill(r.player, null); };

// ------------------------------------------------------------------ the sum
test('only one お守り works: the highest rank, then the first as they lie; in a pocket or the safe pouch, nowhere else', () => {
  charm('t_a', { stam: 3 }); charm('t_b', { stam: 4 }); charm('t_c', { stam: 20 }, 5);
  const lo = newProfile().loadout, put = (g, id, x, y = 0) => { const it = newItem(id); assert.ok(place(g, it, x, y), id); return it; };
  lo.pockets.items.length = lo.pouch.items.length = 0;
  lo.backpack = newItem('t_bare_backpack'); put(lo.backpack.g, 't_c', 0);
  assert.equal(charmOf(lo), null, 'not out of a bag'); assert.deepEqual(gearEffects(lo), {});
  const b = put(lo.pockets, 't_b', 2), a = put(lo.pockets, 't_a', 1); assert.equal(charmOf(lo), a, 'the first, not the one that was put there first');
  put(lo.pouch, 't_a', 0); assert.equal(charmOf(lo), a, 'of the same rank the pockets come before the pouch');
  const c = put(lo.pouch, 't_c', 1); assert.equal(charmOf(lo), c); assert.deepEqual(gearEffects(lo), { stam: 20 }, 'and never the sum of all');
  lo.pouch.items.length = 0; lo.pockets.items = lo.pockets.items.filter((e) => e.it !== a); assert.equal(charmOf(lo), b);
  assert.equal(charmOf(null), null); assert.deepEqual(gearEffects({}), {});
});

test('three and five pieces of one crew, and what does not count', () => {
  const lo = newProfile().loadout, base = () => gearEffects(lo); lo.pockets.items.length = 0; for (const k in WEAR) lo[k] = null;
  wear(lo, 't_armor', 't_rig'); assert.deepEqual([crewsOn(lo), base()], [{ todai: 2 }, {}]);
  wear(lo, 't_helmet'); assert.deepEqual(base(), CREW.todai.three);
  wear(lo, 't_backpack'); assert.deepEqual(base(), CREW.todai.three, 'four do no more than three');
  wear(lo, 't_aux'); assert.deepEqual(base(), { ...CREW.todai.three, ...CREW.todai.five });
  ITEMS.t_helmet.noaux = 1; try { assert.equal(crewsOn(lo).todai, 4, 'under such a helmet there is no room for the fifth'); assert.deepEqual(base(), CREW.todai.three); } finally { delete ITEMS.t_helmet.noaux; }
  wear(lo, 't_own_aux', 't_own_rig'); assert.deepEqual([crewsOn(lo), base()], [{ todai: 3, kazami: 2 }, CREW.todai.three]);
  ITEMS.t_rig.fx = { stam: 4 }; try { wear(lo, 't_rig'); assert.equal(base().stam, 4); } finally { delete ITEMS.t_rig.fx; }
});

test('no bonus is larger than one good piece of auxiliary gear, and every crew does something of its own', () => {
  const steps = (fx) => Object.entries(fx).reduce((s, [k, v]) => s + v / FX_STEP[k], 0);
  // the senses of an aux are fields of their own; its worth in steps of the same measure
  const worth = (d) => steps(d.fx || {}) + (d.hear || 0) / FX_STEP.hear + (d.sight || 0) / FX_STEP.sight + (d.fog || 0) / FX_STEP.fog + (d.aim || 0) / FX_STEP.aim + (d.nv || 0) / FX_STEP.nv;
  const good = Object.values(ITEMS).filter((d) => d.type === 'aux' && d.rarity >= 4 && d.rarity <= 5 && !d.crew).map(worth).sort((a, b) => a - b), top = good[Math.floor(good.length * 0.75)];
  assert.equal(CREWS.length, 24); assert.equal(new Set(CREWS.map((c) => c.id)).size, 24); assert.equal(new Set(CREWS.map((c) => c.name)).size, 24);
  const seen = new Set();
  for (const c of CREWS) {
    for (const fx of [c.three, c.five]) for (const k in fx) { assert.ok(FX_NAMES[k] && fx[k] > 0, c.id + ' ' + k); assert.ok(!FX_CAP[k] || fx[k] <= FX_CAP[k][1]); }
    assert.ok(steps(c.three) >= 0.7 && steps(c.three) <= 1.35, c.id + ': three ' + steps(c.three).toFixed(2));
    assert.ok(steps(c.five) >= 0.7 && steps(c.five) <= 1.5, c.id + ': five ' + steps(c.five).toFixed(2));
    assert.ok(steps(c.three) + steps(c.five) <= top, c.id + ': both ' + (steps(c.three) + steps(c.five)).toFixed(2) + ', a good aux ' + top.toFixed(2));
    const both = Object.keys({ ...c.three, ...c.five }).sort().join(); assert.ok(!seen.has(both), c.id + ' is like another: ' + both); seen.add(both);
  }
});

test('every effect of clothes has a name, a unit, a step and a line that says what it means', () => {
  for (const k of WORN_ONLY) { assert.ok(FX_NAMES[k] && UNIT[k] && FX_STEP[k] && FX_CAP[k], k); assert.ok(FX_SAY[k]?.length > 6, k); }
  charm('t_say', { mist: 8, run: -1 });
  const rows = factRows('t_say'); assert.equal(rows.find((r) => r.k === FX_NAMES.mist).hint, FX_SAY.mist); assert.equal(rows.find((r) => r.k === FX_NAMES.run).tone, 'bad');
});

// ------------------------------------------------------------------ each effect where it acts
test('what is worn is added up when the kit changes, not in every frame', () => {
  charm('t_mist', { mist: 20, metal: 30, run: 2 });
  const { r, p, run } = one(lucky('t_mist')), w = p.worn;
  assert.deepEqual([p.mist, p.clank, p.worn.mist], [20, 30, 20]); assert.equal(p.body.gear, w);
  run(1); assert.equal(p.worn, w, 'the same object still');
  const e = p.inv.pockets.items.find((x) => x.it.id === 't_mist'); p.inv.pockets.items.splice(p.inv.pockets.items.indexOf(e), 1);
  r.onInventoryChanged(); assert.deepEqual([p.mist, p.clank, p.worn.mist], [0, 0, undefined]);
  // never more than the cap, however much comes together
  charm('t_much', { mist: 400, first: 400, jam: 400 }); assert.ok(autoPlace(p.inv.pockets, newItem('t_much'))); r.onInventoryChanged();
  assert.deepEqual([p.mist, p.worn.first, p.worn.jam], [FX_CAP.mist[1], FX_CAP.first[1], FX_CAP.jam[1]]);
});

test('steps: quieter in rain, quieter on metal, and only there', () => {
  charm('t_rain', { rain: 30 }); charm('t_metal', { metal: 25 });
  const loud = (id, cond, metal) => one(lucky(id)).p.footfall('', cond, metal), plain = one().p.footfall('', { fog: 'light' });
  near(loud('t_rain', { fog: 'rain' }), plain - 0.3); near(loud('t_rain', { fog: 'light' }), plain); near(loud('t_rain', undefined), plain);
  near(loud('t_metal', { fog: 'light' }, true), plain - 0.25); near(loud('t_metal', { fog: 'light' }), plain);
  // as it is in a raid: he runs, and the noise goes out
  const heard = (id) => { const g = one(id ? lucky(id) : undefined); g.r.cond = { ...g.r.cond, fog: 'rain' }; g.input.state.move = { x: 1, y: 0 }; g.run(1.5); return Math.max(...g.r.noises.filter((n) => n.kind === 'step').map((n) => n.r)); };
  assert.ok(heard('t_rain') < heard(null) * 0.75); assert.ok(heard(null) > NOISE.step.walk * 0.4, 'and without it: ' + heard(null));
});

test('enemies notice whoever wears 霧隠れ later: wholly in thick fog, half as much otherwise', () => {
  charm('t_mist', { mist: 40 });
  const rate = (id, fog) => {
    const { r, p, run } = one(id ? lucky(id) : undefined); r.cond = { ...r.cond, fog }; r.quiet = 0; r.start = [p.x, p.y]; p.god = true;
    const foe = r.spawnAI('warden', p.x + 4 * T, p.y, { role: 'guard' });
    for (let i = 0; i < 90; i++) { foe.face = foe.aim = Math.PI; foe.alert = 0; run(DT); if (foe.brain.seenRate > 0) return foe.brain.seenRate; }
    return 0;
  };
  const plain = rate(null, 'heavy'); assert.ok(plain > 0, 'he sees him');
  near(rate('t_mist', 'heavy') / plain, 0.6, 0.02); near(rate('t_mist', 'light') / rate(null, 'light'), 0.8, 0.02); near(rate('t_mist', 'night') / rate(null, 'night'), 0.8, 0.02);
});

test('the first shot of a raid is softened, with all of its pellets; the next one is not', () => {
  charm('t_first', { first: 40 });
  const hit = (p, r, shot) => p.takeHit(r, { dmg: 10, pen: 0, armorDmg: 1, from: { kind: 'ai' }, ang: 0, x: p.x, y: p.y, part: 'belly', shot }).dmg, bare = one(), g = one(lucky('t_first'));
  const full = hit(bare.p, bare.r, 7); near(hit(g.p, g.r, 7), full * 0.6); near(hit(g.p, g.r, 7), full * 0.6); near(hit(g.p, g.r, 8), full); near(hit(g.p, g.r, 7), full * 0.6);
  // put into the pocket after the first hit it comes too late
  const h = one(); hit(h.p, h.r, 7); autoPlace(h.p.inv.pockets, newItem('t_first')); h.r.onInventoryChanged(); near(hit(h.p, h.r, 8), full);
  // splinters of one grenade are one hit, those of the next are not
  const k = one(lucky('t_first')); near(hit(k.p, k.r), full * 0.6); near(hit(k.p, k.r), full * 0.6); k.r.t += 1; near(hit(k.p, k.r), full);
});

test('armour lasts longer, stoppages are rarer, locks go quicker, XP grows', () => {
  charm('t_tool', { plate: 40, pry: 30, learn: 10 });
  const dent = (kit) => { const g = one((lo) => { kit(lo); lo.armor = newItem('vest_plate'); }); const v = g.p.inv.armor, d = v.d ?? def(v).dur; g.r.rng = Object.assign(() => 0.5, { chance: () => false, range: (a, b) => (a + b) / 2 }); g.p.takeHit(g.r, { dmg: 30, pen: 20, armorDmg: 1, from: { kind: 'ai' }, ang: 0, x: g.p.x, y: g.p.y, part: 'chest', shot: 1 }); return d - v.d; };
  const plain = dent(() => {}), less = dent(lucky('t_tool')); assert.ok(plain > 0); near(less, plain * 0.6, 0.05);
  assert.equal(one(lucky('t_tool')).p.worn.pry, 30);
  const xp = (kit) => { const g = one(kit); g.r.stats.kills.stray = 20; g.r.end('extracted', g.r.extracts[0]); return g.r.result.xp; };
  assert.ok(xp(lucky('t_tool')) > xp(() => {}) * 1.07);
});

test('the answer of an uncertain exit from farther away, and never nearer than without', () => {
  charm('t_way', { way: 40 }); charm('t_off', { way: -40 });
  const knows = (id, m) => { const g = one(id ? lucky(id) : undefined), ex = g.r.extracts.find((e) => e.type === 'chance'); ex.known = false; g.p.x = ex.x + ex.w / 2 + m * T; g.p.y = ex.y + ex.h / 2; g.r.updateExtract(DT); return !!ex.known; };
  const r = one().r, chance = r.extracts.find((e) => e.type === 'chance');
  if (!chance) return;
  assert.deepEqual([knows(null, 5), knows(null, 20), knows('t_way', 20), knows('t_way', 45), knows('t_off', 5)], [true, false, true, false, true]);
});

test('小銭運: a few coins in a box that was searched to the end, the same for the same raid, once for each box, and nothing without it', () => {
  charm('t_purse', { purse: 8 });
  const g = one(lucky('t_purse')), boxes = g.r.containers; let n = 0, cr = 0;
  const before = JSON.stringify(g.r.rng.state ?? null), seen = [];
  for (const c of boxes) { const l = c.grid.items.length; c.seen ??= new Set(); c.orig ??= new Set(); findPurse(g.r, c); const more = c.grid.items.length - l; findPurse(g.r, c); assert.equal(c.grid.items.length, l + more, 'once'); if (more) { const it = c.grid.items.at(-1).it; assert.ok(PURSES.includes(it.id)); n++; cr += def(it).value; seen.push(c.tx + ',' + c.ty); } }
  assert.equal(JSON.stringify(g.r.rng.state ?? null), before, 'no draw of the raid is used');
  const share = n / boxes.length; assert.ok(boxes.length > 60 && share > 0.02 && share < 0.16, `${n} of ${boxes.length}`); assert.ok(cr / boxes.length < 180, 'small money: ' + (cr / boxes.length).toFixed(0) + ' CR for each box');
  const h = one(lucky('t_purse')), again = []; for (const c of h.r.containers) { const l = c.grid.items.length; findPurse(h.r, c); if (c.grid.items.length > l) again.push(c.tx + ',' + c.ty); } assert.deepEqual(again, seen);
  const k = one(); for (const c of k.r.containers) { const l = c.grid.items.length; findPurse(k.r, c); assert.equal(c.grid.items.length, l); }
});

// ------------------------------------------------------------------ 暁の羅針
test('暁の羅針: once in a raid he stands where he would have fallen, and nothing hurts him for a moment', () => {
  const { r, p, heard, run } = one(lucky('dawn_lamp')), foe = r.spawnAI('warden', p.x + 3 * T, p.y, { role: 'patrol' }), far = r.spawnAI('warden', p.x + 14 * T, p.y, { role: 'patrol' });
  p.body.heavy.belly = 1; p.bleed = 1;
  strike(r); assert.ok(!p.dead && r.state === 'play'); assert.deepEqual([p.body.hp.chest, p.bleed, p.safeT, r.stats.risen], [1, 0, RISE.safe, 'dawn_lamp']);
  assert.ok(foe.blindT > 1.5 && foe.stun > 0 && !(far.blindT > 0), 'the near one is blinded, the far one is not'); assert.ok(heard.some((h) => h === 'charm rise'));
  r.actors = r.actors.filter((a) => a === p);
  assert.equal(p.takeHit(r, { dmg: 200, pen: 50, armorDmg: 1, from: foe, ang: 0, x: p.x, y: p.y, part: 'head', shot: 1 }), null);
  strike(r, 'head'); assert.ok(!p.dead, 'not even what does not ask for it: the tide, a fire'); assert.equal(p.body.hp.head, 1); assert.equal(heard.filter((h) => h === 'charm rise').length, 1);
  run(RISE.safe + 0.1); assert.ok(p.safeT <= 0); strike(r); assert.ok(p.dead, 'once'); assert.equal(r.state, 'dying');
});

test('… not out of a bag, not out of the safe pouch, not in a trial, and it does not wear off for the next raid', () => {
  const pack = (lo) => { lo.backpack = newItem('t_bare_backpack'); autoPlace(lo.backpack.g, newItem('dawn_lamp')); };
  const a = one(pack); strike(a.r); assert.ok(a.p.dead);
  const t = one(lucky('dawn_lamp'), { trial: true, party: 2 }); strike(t.r); assert.ok(t.p.dead);
  const pr = newProfile(); assert.equal(autoPlace(pr.loadout.pouch, newItem('dawn_lamp')), false);
  for (let i = 0; i < 2; i++) { const g = one(lucky('dawn_lamp')); strike(g.r); assert.ok(!g.p.dead); }
});

test('the white tide: it holds him up once, and the raid ends as the tide ends it', () => {
  const g = one(lucky('dawn_lamp')); g.r.t = g.r.timeLimit + 1; for (const k in g.p.body.hp) g.p.body.hp[k] = 2;
  let t = 0; while (!g.p.dead && t < 90) { g.run(0.5); t += 0.5; }
  assert.ok(g.p.dead && g.r.stats.risen); g.run(3); assert.equal(g.r.result.state, 'mia');
});

test('with others: he does not go down, the page of the host blinds the enemies, everybody sees the light, and the world stays one', () => {
  const w = pages(3, { calm: true, kit: (p, me) => { if (me === 2) lucky('dawn_lamp')(p.loadout); } }), seen = [];
  const { x, y } = w.pages[0].raid.player; w.pages.forEach((p, i) => { if (i) w.put(i, x + 40 * i, y); }); w.run(3);
  on('charm', (e) => seen.push([w.page?.me, e.a.seat, e.phase]));
  const host = w.pages[0].raid, foe = host.spawnAI('warden', x + 40 * 2 + 4 * T, y, { role: 'patrol' }); foe.ai && (foe.ai.state = 'idle'); foe.think = () => {}; host.actors.push(...(host.actors.includes(foe) ? [] : [foe]));
  const me = w.pages[2]; w.page = me; strike(me.raid); w.page = null;
  assert.ok(!me.raid.player.down && !me.raid.player.dead); w.run(1.2);
  assert.ok(foe.dead || foe.blindT > 0.5, 'blinded where he is thought for: ' + foe.blindT);
  assert.deepEqual(seen.map((s) => s.join(' ')).sort(), ['0 2 rise', '1 2 rise', '2 2 rise']);
  for (const i of [0, 1]) assert.ok(!w.mate(i, 2).down && !w.mate(i, 2).dead); w.run(2);
  w.page = me; strike(me.raid); w.page = null; assert.ok(me.raid.player.down, 'the second time he goes down like anybody'); w.run(1.5); assert.ok(w.mate(0, 2).down);
});

test('what the others know of his clothes: how late he is noticed and how quiet he is on metal', () => {
  charm('t_mm', { mist: 21, metal: 32 });
  const w = pages(2, { calm: true, kit: (p, me) => { if (me === 1) lucky('t_mm')(p.loadout); } }); w.run(4);
  const a = w.mate(0, 1); assert.deepEqual([a.mist, a.clank], [21, 32]); near(a.footfall('', null, true), a.loud * 0.68); near(a.footfall('', null, false), a.loud);
  assert.deepEqual([w.mate(1, 0).mist, w.mate(1, 0).clank], [0, 0]);
});

// ------------------------------------------------------------------ 夜明けの方舟
const out = (p) => { const r = beginRaid(p); return r; };
const ark = (p) => { p.loadout.backpack = newItem('dawn_bag'); autoPlace(p.loadout.backpack.g, newItem('g_co_holed')); p.flags.tutorial = false; return p; };
const arks = (p) => [...ownedItems(p), ...(p.returns || []).flatMap((r) => r.items)].filter((it) => it.id === 'dawn_bag');
const lost = (state = 'dead') => ({ state, kills: {}, xp: 0, switches: [], time: 300, map: 'port', seed: 5 });

test('夜明けの方舟: whoever dies finds it empty in the stash; who comes home still wears it', () => {
  for (const state of ['dead', 'mia']) {
    const p = ark(newProfile()), u = p.loadout.backpack.u; out(p); const res = applyRaidResult(p, lost(state));
    assert.deepEqual(res.homeBag, { id: 'dawn_bag', desk: false }); assert.ok(!res.gone.includes('dawn_bag')); assert.equal(p.loadout.backpack, null);
    const [b, ...more] = arks(p); assert.equal(more.length, 0); assert.equal(b.u, u); assert.equal(b.g.items.length, 0); assert.ok(p.stash.items.some((e) => e.it === b));
    migrate(p); assert.equal(arks(p).length, 1);
  }
  const p = ark(newProfile()); out(p); const res = applyRaidResult(p, { ...lost('extracted'), found: [] }); assert.equal(res.homeBag, null); assert.equal(arks(p).length, 1); assert.equal(p.loadout.backpack.g.items.length, 1);
});

test('no room in the stash: Minato keeps it until there is, and it can be taken once', () => {
  const p = ark(newProfile()); while (autoPlace(p.stash, newItem('g_co_holed'))) { /* full */ }
  out(p); assert.deepEqual(applyRaidResult(p, lost()).homeBag, { id: 'dawn_bag', desk: true }); assert.equal(arks(p).length, 1);
  const kept = JSON.parse(JSON.stringify(p)); migrate(kept); assert.equal(arks(kept).length, 1, 'a save keeps it');
  assert.equal(collectReturns(p).ok, false); assert.equal(backTitle(p.returns[0].items), 'ミナトに届いた装備');
  p.stash = makeGrid(10, 30); const got = collectReturns(p); assert.ok(got.ok && got.msg.startsWith('届いていた1点')); assert.equal(arks(p).length, 1); assert.equal(collectReturns(p).n, 0);
});

test('never two: broken off in a quiet moment, in a fight, under the first protection, insured, swapped or left behind', () => {
  let p = ark(newProfile()); out(p); assert.equal(recoverInterruptedRaid(p, {}), 'restored'); assert.equal(arks(p).length, 1); assert.equal(p.loadout.backpack.g.items.length, 1);
  p = ark(newProfile()); out(p); const o = { danger: true }; assert.equal(recoverInterruptedRaid(p, o), 'mia'); assert.equal(arks(p).length, 1); assert.equal(o.bag.id, 'dawn_bag'); assert.equal(recoverInterruptedRaid(p, o), ''); assert.equal(arks(p).length, 1);
  p = ark(newProfile()); p.flags.tutorial = true; out(p); const safe = applyRaidResult(p, lost()); assert.ok(safe.protected && !safe.homeBag); assert.equal(arks(p).length, 1); assert.equal(p.loadout.backpack.g.items.length, 1);
  p = ark(newProfile()); p.credits = 1e7; p.flags.ins = true; out(p); assert.ok(!(p.inRaid.ins || []).includes(p.inRaid.backup.backpack.u)); (p.inRaid.ins ||= []).push(p.inRaid.backup.backpack.u); applyRaidResult(p, lost()); assert.equal(arks(p).length, 1);
  // left on the ground out there, or changed for another bag: then it stays there
  p = ark(newProfile()); out(p).backpack = newItem('t_bare_backpack'); let r = applyRaidResult(p, lost()); assert.equal(r.homeBag, null); assert.equal(arks(p).length, 0); assert.ok(r.gone.includes('dawn_bag'));
  // one that was found out there does not know the way yet
  p = newProfile(); p.flags.tutorial = false; out(p).backpack = newItem('dawn_bag'); assert.equal(applyRaidResult(p, lost()).homeBag, null); assert.equal(arks(p).length, 0);
});

test('an enemy wears such clothes as well, and nothing of their effects or of a full set helps him', () => {
  const { r, p } = one(), foe = r.spawnAI('warden', p.x + 3 * T, p.y, { role: 'patrol' });
  wear(foe.inv, 't_armor', 't_rig', 't_backpack', 't_helmet', 't_aux'); foe.helmet = foe.inv.helmet; foe.aux = foe.inv.aux; foe.syncFromInv();
  assert.deepEqual([foe.worn, foe.mist, foe.clank, foe.body], [{}, 0, 0, null]); assert.ok(counts(foe)); assert.equal(THREE + FIVE, 8);
});

/* ---- the items themselves ---- */
const GEAR = Object.values(ITEMS).filter((d) => d.id.startsWith('dg_')), CHARMS = Object.values(ITEMS).filter((d) => d.id.startsWith('dc_')), TYPES = ['armor', 'helmet', 'rig', 'backpack', 'aux'];
const byRank = (list) => [1, 2, 3, 4, 5, 6].map((r) => list.filter((d) => d.rarity === r).length);

test('24 crews of 25 pieces: five of each kind in several ranks, each with a picture of its own', () => {
  assert.equal(GEAR.length, 600); byRank(GEAR).forEach((n, i) => assert.ok(Math.abs(n - [120, 150, 150, 120, 54, 6][i]) <= 2, 'rank ' + (i + 1) + ': ' + n));
  for (const c of CREWS) for (const t of TYPES) {
    const l = GEAR.filter((d) => d.crew === c.id && d.type === t);
    assert.equal(l.length, 5, c.id + ' ' + t); assert.ok(new Set(l.map((d) => d.rarity)).size >= 3, c.id + ' ' + t + ': in several ranks');
  }
  const look = (d) => [d.icon, d.iv || 0, d.tint, d.tint2, d.mark].join();
  assert.equal(new Set(GEAR.map((d) => d.type + look(d))).size, GEAR.length, 'no two pieces of a kind look the same');
});

test('every crew can be worn as five at once, for little money too, and then both bonuses work', () => {
  for (const c of CREWS) for (const dear of [false, true]) {
    const inv = { pockets: makeGrid(4, 1), pouch: makeGrid(2, 2) };
    for (const t of TYPES) { const l = GEAR.filter((d) => d.crew === c.id && d.type === t && !d.noaux).sort((a, b) => a.value - b.value); assert.ok(l.length, c.id + ' ' + t); inv[t] = newItem(l[dear ? l.length - 1 : 0].id); }
    assert.equal(crewsOn(inv)[c.id], FIVE);
    const own = {}; for (const t of TYPES) for (const [k, v] of Object.entries(def(inv[t]).fx || {})) own[k] = (own[k] || 0) + v;
    for (const k of new Set([...Object.keys(c.three), ...Object.keys(c.five)])) assert.ok(Math.abs(gearEffects(inv)[k] - ((own[k] || 0) + (c.three[k] || 0) + (c.five[k] || 0))) < 1e-9, c.id + ' ' + k);
  }
});

test('nothing of the crews is better than the best there was of its kind', () => {
  const old = Object.values(ITEMS).filter((d) => !GEAR.includes(d));
  for (const t of ['armor', 'helmet']) for (const k of ['tier', 'dur']) for (const tier of [1, 2, 3, 4, 5, 6]) {
    const top = (l) => Math.max(0, ...l.filter((d) => d.type === t && (k === 'tier' || d.tier === tier)).map((d) => d[k] || 0));
    assert.ok(top(GEAR) <= top(old), t + ' ' + k + ' ' + tier + ': ' + top(GEAR) + ' > ' + top(old));
  }
  const cells = (d) => (d.grid ? d.grid[0] * d.grid[1] : 0);
  for (const t of ['rig', 'backpack']) for (let r = 1; r <= 6; r++) assert.ok(Math.max(0, ...GEAR.filter((d) => d.type === t && d.rarity === r).map(cells)) <= Math.max(0, ...old.filter((d) => d.type === t && d.rarity === r).map(cells)), t + ' r' + r);
});

test('240 お守り: two or three effects each, tiny in the low ranks, strong and with a price in the fifth, and dearer the more they do', () => {
  assert.equal(CHARMS.length, 240); assert.deepEqual(byRank(CHARMS), [48, 60, 60, 48, 22, 2]);
  const steps = (d, f) => Object.entries(d.fx).filter(([, v]) => f(v)).reduce((n, [k, v]) => n + Math.abs(v) / FX_STEP[k], 0);
  for (const d of CHARMS) {
    const n = Object.keys(d.fx).length; assert.ok(n === 2 || n === 3, d.id + ': ' + n);
    for (const k of Object.keys(d.fx)) assert.ok(FX_NAMES[k] && FX_STEP[k], d.id + ' ' + k);
    if (d.rarity <= 2) assert.ok(steps(d, (v) => v > 0) < 3, d.name + ' is too strong for its rank: ' + steps(d, (v) => v > 0));
    if (d.rarity === 5) assert.ok(steps(d, (v) => v < 0) >= 0.5, d.name + ' costs nothing');
  }
  const mean = (r) => { const l = CHARMS.filter((d) => d.rarity === r); return l.reduce((s, d) => s + steps(d, (v) => v > 0), 0) / l.length; };
  for (let r = 2; r <= 5; r++) assert.ok(mean(r) > mean(r - 1), 'rank ' + r);
  for (let r = 2; r <= 6; r++) assert.ok(Math.min(...CHARMS.filter((d) => d.rarity === r).map((d) => d.value)) > Math.min(...CHARMS.filter((d) => d.rarity === r - 1).map((d) => d.value)), 'price of rank ' + r);
  assert.ok(CHARMS.filter((d) => Object.values(d.fx).some((v) => v < 0)).length > CHARMS.length / 2, 'most of them cost something');
});

/* ---- what the screens say ---- */
test('the card of a crew piece counts the pieces and lights the bonuses that work; the お守り says whether it works', () => {
  const c = CREWS[0], of = (t) => GEAR.find((d) => d.crew === c.id && d.type === t && !d.noaux), inv = { pockets: makeGrid(4, 1), pouch: makeGrid(2, 2) };
  const lit = () => (crewHTML(of('aux'), inv).match(/<li class="on">/g) || []).length;
  assert.equal(crewHTML(def('aux_neckband'), inv), ''); assert.equal(lit(), 0);
  TYPES.forEach((t, i) => { inv[t] = newItem(of(t).id); assert.match(crewHTML(of('aux'), inv), new RegExp((i + 1) + '/' + FIVE)); assert.equal(lit(), i + 1 >= FIVE ? 2 : i + 1 >= THREE ? 1 : 0); });
  const a = newItem(CHARMS.find((d) => d.rarity === 2).id), b = newItem(CHARMS.find((d) => d.rarity === 4).id);
  autoPlace(inv.pockets, a); assert.equal(charmSay(a, inv).t, '効いている');
  autoPlace(inv.pouch, b); assert.equal(charmSay(b, inv).on, true); assert.equal(charmSay(a, inv).t, '休んでいる'); assert.match(charmSay(a, inv).why, new RegExp(def(b).name));
  assert.equal(charmSay({ id: b.id }, inv).on, true, 'a card of the kind alone'); assert.equal(charmSay(newItem(b.id), inv).on, false, 'a second one in the stash'); assert.equal(charmSay(inv.armor, inv), null);
  const signs = kitSigns(inv, () => ''); assert.match(signs, /効いているお守り/); assert.match(signs, /kit-sign"/); assert.equal(kitSigns({ pockets: makeGrid(4, 1), pouch: makeGrid(2, 2) }, () => ''), '');
  for (const e of CREWS) for (const s of fxWords({ ...e.three, ...e.five })) assert.doesNotMatch(s, /undefined|NaN/);
});
