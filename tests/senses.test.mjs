// FOGLINE — weather and senses: how far the runner sees with every device in every weather, what a lamp gives and what it costs,
// thermal sights, the shares of the weather, and what rain does to steps.
//   node --test tests/senses.test.mjs
import assert from 'node:assert/strict';
import test from 'node:test';
import { LAMP, NOISE, TILE, VISION, WEATHER } from '../js/config.js';
import { ITEMS } from '../js/data/items.js';
import { MAPS } from '../js/data/maps.js';
import { gunDef, partFits } from '../js/game/gun.js';
import { newItem } from '../js/game/itemutil.js';
import { emptyLoadout } from '../js/game/profile.js';
import { factLine, factRows } from '../js/ui/itemfacts.js';
import { Raid } from '../js/raid/raid.js';
import { lighthouseBeam } from '../js/render/cape.js';
import { shaftAt } from '../js/render/haze.js';
import { lightOn, rainSplash, rainStreak } from '../js/render/render.js';
import { GameMap } from '../js/world/map.js';

const T = TILE, FOGS = Object.keys(WEATHER), DEG = Math.PI / 180;
const profile = () => ({ level: 9, flags: { tutorial: true, recordings: [] }, hideout: {} });
const m = (px) => px / T;

// ---------------------------------------------------------------- the runner in an empty field

/** A hall without walls or people: the runner stands at tile (x, y) and looks east. */
function field(fog, w = 60, h = 40) {
  const rows = [];
  for (let y = 0; y < h; y++) rows.push([...Array(w)].map((_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1 ? '#' : '.')).join(''));
  const def = { id: 'field', name: 'field', rows, zones: [{ id: 'field', name: 'field', rect: [1, 1, w - 2, h - 2], tier: 1 }], extracts: [], switches: [], playerSpawns: [[2, 2]], aiSpawns: [] };
  const raid = new Raid({ mapDef: def, inv: emptyLoadout(), profile: profile(), seed: 5, fog, quiet: 0, supply: false, timeLimit: 1e5, dev: { god: true } });
  raid.nextReinforce = 1e9;
  stand(raid.player, 20, 20, 0);
  return raid;
}
function stand(a, tx, ty, face) { a.x = (tx + 0.5) * T; a.y = (ty + 0.5) * T; a.vx = a.vy = 0; a.face = a.aim = face; }

/** Puts gear on the runner, lets the eye settle, and says how far he sees: { R, R2, heat } in px. */
function look(raid, gear = {}, aim = false) {
  const p = raid.player;
  for (const k of ['primary', 'secondary', 'helmet', 'aux', 'armor', 'rig', 'backpack']) p.inv[k] = null;
  Object.assign(p.inv, gear);
  p.wi = 0; p.aiming = aim; p.reload = p.swap = p.heal = p.toss = null;
  p.syncFromInv();
  raid.view = null;
  for (let i = 0; i < 90; i++) raid.updateView();
  return { ...raid.view };
}
const FIELD = Object.fromEntries(FOGS.map((f) => [f, field(f)]));
const LONG = 'ar_kestrel', HAND = 'pistol_hound';
/** What the runner wears or carries to use this item. */
function kit(id) {
  const d = ITEMS[id];
  if (d.type === 'aux' || d.type === 'helmet') return { [d.type]: newItem(id) };
  if (d.type === 'weapon') return { [d.slot]: newItem(id) };
  const g = [LONG, HAND].find((x) => partFits({ id: x }, d));
  assert.ok(g, id + ' fits a test gun');
  return { [ITEMS[g].slot]: newItem(g, { p: { [d.slot]: id } }) };
}
const eye = (id, fog = 'night') => look(FIELD[fog], id ? kit(id) : {}).R;
const scope = (id, fog = 'night') => look(FIELD[fog], kit(id), true).R2;
const warmth = (id, fog = 'night') => look(FIELD[fog], kit(id), true).heat;
const all = Object.values(ITEMS), parts = all.filter((d) => d.type === 'part');
const TORCH = 'tac_l_wadome', BARE = eye(null);

test('the weather table is the only source of sight distances', () => {
  assert.equal(VISION.range.light, WEATHER.light.visRange);
  assert.equal(VISION.range.heavy, WEATHER.heavy.visRange, 'the old second table said 380 for thick fog');
  for (const f of FOGS) {
    assert.equal(FIELD[f].cond.visRange, WEATHER[f].visRange, f);
    assert.equal(eye(null, f), WEATHER[f].visRange, f + ': with nothing on, the runner sees what the weather allows');
    assert.ok(WEATHER[f].visRange <= VISION.range.light, f + ': nothing is clearer than light fog');
  }
});

// ---------------------------------------------------------------- night vision

const GOGGLES = ['aux_t_cave', 'aux_lampscope', 'aux_monotube', 'aux_bino', 'aux_quad'];      // by price
const AMPLIFIERS = ['st_t_dawn', 'st_nt_yomawari', 'st_nt_futatsume', 'st_t_light'];
const PLAIN = { st_t_dawn: 'st_sc_ashibumi', st_nt_yomawari: 'st_sc_sabaku', st_nt_futatsume: 'st_sc_misaki', st_t_light: 'st_sc_misaki' };   // plain glass: as dear or dearer

test('whoever pays for night vision sees farther at night than the man with a kitchen torch, and the dearer device farther than the cheaper', () => {
  const torch = eye(TORCH);
  assert.ok(torch > BARE);
  let before = torch;
  for (const id of GOGGLES) {
    const r = eye(id);
    assert.ok(r > before, ITEMS[id].name + ': ' + m(r).toFixed(1) + ' m after ' + m(before).toFixed(1) + ' m');
    before = r;
  }
  for (const id of ['helm_quad', 'x_aux_abyss', 'aux_t_press']) assert.ok(eye(id) > torch + 0.8 * T, ITEMS[id].name);
  assert.ok(before < 17.2 * T, 'and nobody sees at night as far as in light fog');
  for (let i = 1; i < GOGGLES.length; i++) assert.ok(ITEMS[GOGGLES[i]].value > ITEMS[GOGGLES[i - 1]].value, 'the list goes by price');
});

test('night vision works at night only, and is no better in the dark than the same eyes in light fog', () => {
  for (const d of all.filter((x) => (x.type === 'aux' || x.type === 'helmet') && x.nv)) {
    for (const f of ['light', 'heavy', 'rain']) assert.equal(Math.round(eye(d.id, f)), Math.round(WEATHER[f].visRange * (1 + (d.sight || 0) / 100)), d.name + ' in ' + f);
    assert.equal(Math.round(eye(d.id)), Math.round(WEATHER.night.visRange * (1 + ((d.sight || 0) + d.nv) / 100)), d.name);
    assert.ok(eye(d.id) < eye(d.id, 'light'), d.name);
  }
});

test('a scope that amplifies the light looks farther into the night than plain glass of its price, but only along the barrel', () => {
  let before = 0;
  for (const id of AMPLIFIERS) {
    const r = scope(id), plain = scope(PLAIN[id]);
    assert.ok(ITEMS[PLAIN[id]].value >= ITEMS[id].value * 0.99 && !ITEMS[PLAIN[id]].nv, PLAIN[id]);
    assert.ok(r > plain, ITEMS[id].name + ' ' + m(r).toFixed(1) + ' m, ' + ITEMS[PLAIN[id]].name + ' ' + m(plain).toFixed(1) + ' m');
    assert.ok(r > before, ITEMS[id].name + ' beats the cheaper one');
    before = r;
    assert.equal(look(FIELD.night, kit(id), true).R, BARE, 'the rest of the cone stays as it is');
    assert.ok(scope(id, 'light') < scope(PLAIN[id], 'light') + 1, 'by day the plain glass is as good');
  }
});

test('the reach of such a scope grows while the eye settles behind it, without a jump', () => {
  const raid = FIELD.night, p = raid.player;
  look(raid, kit('st_nt_futatsume'), false);
  assert.equal(raid.view.R2, raid.view.R);
  p.aiming = true;
  let last = raid.view.R2, most = 0;
  for (let i = 0; i < 90; i++) { const r = raid.updateView().R2; most = Math.max(most, r - last); assert.ok(r >= last - 1e-6); last = r; }
  assert.ok(last > 19 * T);
  assert.ok(most < (last - BARE) * 0.2, 'at most ' + Math.round(most) + ' px in one step');
  p.aiming = false;
  for (let i = 0; i < 90; i++) raid.updateView();
  assert.equal(raid.view.R2, raid.view.R);
});

test('lamp, goggles, scope and eye drops do not add up: the best one counts', () => {
  const night = FIELD.night, gun = (p) => ({ primary: newItem(LONG, { p }) });
  assert.equal(look(night, { aux: newItem('aux_bino'), ...gun({ tac: 'tac_l_todaimori' }) }).R, eye('aux_bino'));
  assert.equal(look(night, { aux: newItem('aux_lampscope'), ...gun({ tac: 'tac_l_todaimori' }) }).R, WEATHER.night.visRange * (1 + (ITEMS.aux_lampscope.sight + LAMP.nv[3]) / 100), 'here the lamp is the brighter one');
  const both = look(night, { aux: newItem('aux_monotube'), ...gun({ st: 'st_nt_futatsume' }) }, true), alone = look(night, { aux: newItem('aux_monotube'), ...gun({ st: 'st_sc_gomu' }) }, true);
  assert.ok(both.R2 > alone.R2 && both.R2 < alone.R2 + 1.2 * T, 'behind goggles the amplifier adds only what it does better');
  const p = night.player;
  look(night, {});
  const drops = ITEMS.med_in_mi5.use.b, val = (k) => drops.find((b) => b.id === k)?.v || 0;
  assert.ok(val('nv') > LAMP.nv[1], '夜目剤 helps at night');
  p.fit = { ...p.fit, sight: val('sight'), nv: val('nv') };
  assert.equal(night.updateView().R, WEATHER.night.visRange * (1 + (val('sight') + val('nv')) / 100));
  look(night, {}); p.giveBody(null);
});

test('whatever the texts promise, the thing can do: seeing in the dark, seeing warmth, giving light', () => {
  const text = (d) => d.name + ' ' + d.desc, gear = all.filter((d) => ['aux', 'helmet', 'part', 'weapon'].includes(d.type));
  const dark = gear.filter((d) => /暗視|増光|夜光鏡|暗所用|受光筒|光と熱を一枚|星明かりの|暗い所でも遠く|薄明かりを集める|大目玉/.test(text(d)) && !/売り払われた/.test(d.desc));
  assert.ok(dark.length >= 14, dark.length + ' found');
  for (const d of dark) assert.ok(d.nv > 0, d.name + ' should see at night');
  for (const d of gear) if (d.nv) assert.ok(dark.includes(d), d.name + ' has nv, but its text does not say so');
  const warm = gear.filter((d) => ['aux', 'part'].includes(d.type) && /熱画像|熱感|熱源|熱線|熱融合|暖視|体温|温度検査|温度差/.test(text(d)));
  assert.ok(warm.length >= 18, warm.length + ' found');
  for (const d of warm) assert.ok(d.heat >= 4, d.name + ' should see warmth');
  const light = gear.filter((d) => (d.type === 'part' && d.slot === 'tac' && /灯|ライト|投光/.test(d.name)) || /灯りは標準装備|灯りは弱い/.test(d.desc));
  assert.ok(light.length >= 50, light.length + ' found');
  for (const d of light) assert.ok([1, 2, 3].includes(d.lamp), d.name + ' should give light');
});

// ---------------------------------------------------------------- warmth

test('at night and in thick fog every thermal device shows people whom the eye does not see', () => {
  const thermal = all.filter((d) => d.heat && ['aux', 'part'].includes(d.type));
  for (const d of thermal) for (const f of ['heavy', 'night']) {
    const v = look(FIELD[f], kit(d.id), true);
    assert.ok(v.heat >= v.R + 1.9 * T, d.name + ' in ' + f + ': eye ' + m(v.R).toFixed(1) + ' m, warmth ' + m(v.heat).toFixed(1) + ' m');
  }
  for (const d of thermal) for (const f of ['light', 'rain']) assert.equal(warmth(d.id, f), d.heat * T, d.name + ' in ' + f + ': through smoke, no farther');
  const koba = look(FIELD.night, kit('st_th_koba'), true);          // the one the bench makes; as the review measured it
  assert.ok(koba.heat > koba.R2 && Math.abs(m(koba.heat) - 13.6) < 0.2);
});

test('the warmth reaches on from the plain sight: a long scope before it does not carry it along', () => {
  const p = FIELD.night.player, gear = { aux: newItem('aux_thermclip'), primary: newItem(LONG, { p: { st: 'st_sc_misaki' } }) };
  const free = look(FIELD.night, gear), aimed = look(FIELD.night, gear, true);
  assert.equal(aimed.heat, free.heat);
  assert.ok(aimed.R2 > free.R2 && p.aux);
});

test('a warden beyond the end of sight shows by his warmth, and only with the device', () => {
  const raid = field('night');
  const w = raid.spawnAI('warden', (20 + 12.5) * T, 20.5 * T, {});
  const see = (gear, aim) => { look(raid, gear, aim); raid.updateVisibility(); return [w.seenByPlayer, w.warm]; };
  assert.deepEqual(see({}, false), [false, false], 'at 12 m the naked eye sees nobody');
  assert.deepEqual(see(kit('st_th_koba'), true), [true, true]);
  assert.deepEqual(see(kit('st_th_koba'), false), [false, false], 'the sight has to be raised');
  assert.deepEqual(see(kit('aux_thermclip'), false), [true, true]);
});

// ---------------------------------------------------------------- lamps

test('gun lamps come in three strengths, which the card shows and the night respects', () => {
  const lamps = parts.filter((d) => d.lamp), by = [1, 2, 3].map((n) => lamps.filter((d) => d.lamp === n));
  for (const l of by) assert.ok(l.length >= 10, 'every strength is on offer: ' + by.map((x) => x.length));
  const price = by.map((l) => l.map((d) => d.value).sort((a, b) => a - b)[l.length >> 1]);
  assert.ok(price[0] < price[1] && price[1] < price[2], 'light costs money: ' + price);
  const gain = by.map((l) => { const r = new Set(l.map((d) => Math.round(eye(d.id) - BARE))); assert.equal(r.size, 1, [...r].join()); return [...r][0]; });
  assert.ok(Math.abs(gain[0] - 40) < 3 && Math.abs(gain[1] - 60) < 3 && Math.abs(gain[2] - 85) < 3, gain.join() + ' px at night');
  for (const d of [by[0][0], by[2][0]]) for (const f of ['light', 'heavy', 'rain']) assert.equal(eye(d.id, f), WEATHER[f].visRange, 'only at night');
  const card = (id) => factRows(id).map((r) => r.k + ' ' + r.v).join('|');
  assert.match(card(TORCH), /ライト 弱い\|夜の見通し \+12%/);
  assert.match(card('tac_l_todaimori'), /ライト 強い\|夜の見通し \+25%/);
  assert.match(card('tac_l_todaimori'), /敵が光に気づく 17 m/);
  assert.match(card('aux_monotube'), /夜の見通し \+26%/);
  assert.match(factLine('aux_quad'), /熱を見る 12 m · 夜の見通し \+45%/);
});

test('a gun keeps the brightest of its lamps, a helmet can carry one too', () => {
  const g = (id, p) => gunDef(newItem(id, { p }));
  assert.equal(g('pistol_husky', {}).lamp, 1, '灯りは標準装備');
  assert.equal(g('pistol_husky', { tac: 'tac_h_isaribi' }).lamp, 3);
  assert.equal(g('pistol_husky', { tac: 'tac_h_pen' }).lamp, 1);
  assert.equal(g('dmr_goisagi', { st: 'st_nt_futatsume' }).nv, 34);
  assert.equal(g('dmr_goisagi', { st: 'st_sc_gomu' }).nv, ITEMS.dmr_goisagi.nv);
  const p = FIELD.night.player;
  look(FIELD.night, kit('tac_l_todaimori')); assert.equal(p.lamp, 3);
  look(FIELD.night, { helmet: newItem('helm_lamp') }); assert.equal(p.lamp, 1);
  look(FIELD.night, { helmet: newItem('helm_lamp'), ...kit('tac_l_sagyo') }); assert.equal(p.lamp, 2);
  look(FIELD.night, {}); assert.equal(p.lamp, 0);
  assert.ok(look(FIELD.night, kit('dmr_goisagi'), true).R2 > BARE + 2 * T, 'its own dark scope works without a part');
});

const DT = 1 / 60, IDLE = { state: { move: { x: 0, y: 0 }, moveMag: 0, aim: { x: 1, y: 0 }, aimActive: false, aimMag: 0, fire: false, mouse: { x: 0, y: 0, active: false } }, pressed: () => false };
/**
 * Night in the field: the runner stands still, an enemy (faction) stands `d` metres east of him and looks `turned` degrees away
 * from him. Returns what the enemy did within `sec` seconds: { states, nearest (m), shots }.
 */
function watch(faction, d, lamp, { turned = 0, aim = 0, fog = 'night', sec = 6, still = true } = {}) {
  const raid = field(fog), p = raid.player;
  raid.t = 60;
  look(raid, lamp ? { primary: newItem(LONG, { p: { tac: lamp } }) } : { primary: newItem(LONG) });
  const a = raid.spawnAI(faction, p.x + d * T, p.y, { home: [p.x + d * T, p.y] });
  a.face = a.aim = Math.PI + turned * DEG;
  a.brain.waitT = 1e9; a.brain.hasGoal = false;
  const states = new Set(), x0 = a.x;
  let nearest = 1e9, shots = 0;
  for (let t = 0; t < sec; t += DT) {
    p.face = p.aim = aim * DEG;
    if (still) { a.x = x0; a.vx = a.vy = 0; if (a.brain.state === 'patrol') a.face = a.aim = Math.PI + turned * DEG; }   // on patrol he would look about
    raid.update(DT, IDLE);
    states.add(a.brain.state);
    nearest = Math.min(nearest, Math.hypot(a.x - p.x, a.y - p.y));
    if (raid.noises.some((n) => n.src === a && n.kind === 'shot')) shots++;
  }
  return { states, nearest: m(nearest), shots, a, raid };
}

test('in the dark a lamp gives its owner away beyond the sight of the enemies, a strong one from farther', () => {
  const noticed = (f, d, lamp, o) => { const s = watch(f, d, lamp, o).states; return s.has('suspicious') || s.has('investigate'); };
  const [weak, mid, strong] = [TORCH, 'tac_l_sagyo', 'tac_l_todaimori'];
  for (const f of ['warden', 'stray', 'boss']) {
    assert.equal(noticed(f, 12, null), false, f + ': nobody without a light is seen at 12 m');
    assert.equal(noticed(f, 12, weak), true, f + ': a weak lamp at 12 m');
    assert.equal(noticed(f, 13.5, weak), false, f + ': not at 13.5 m');
    assert.equal(noticed(f, 14, mid), true, f + ': a medium one at 14 m');
    assert.equal(noticed(f, 16, mid), false, f + ': not at 16 m');
    assert.equal(noticed(f, 16, strong), true, f + ': a strong one at 16 m');
    assert.equal(noticed(f, 18, strong), false, f + ': not at 18 m');
  }
  assert.equal(noticed('warden', 16, strong, { turned: 120 }), true, 'with his back half turned he notices the light that falls on him');
  assert.equal(noticed('warden', 16, strong, { aim: 90 }), true, 'he looks that way and sees it move');
  assert.equal(noticed('warden', 16, strong, { turned: 120, aim: 90 }), false, 'neither: he goes on unaware');
  for (const fog of ['light', 'heavy', 'rain']) assert.equal(noticed('warden', WEATHER[fog].visRange / T + 1, strong, { fog }), false, fog + ': there the fog swallows it');
});

test('who sees only a light comes to look and does not shoot', () => {
  const r = watch('warden', 16, 'tac_l_todaimori', { sec: 4.5, still: false });
  assert.ok(r.states.has('suspicious') && r.states.has('investigate'), [...r.states].join());
  assert.ok(!r.states.has('combat') && r.shots === 0, 'no fight from far away');
  assert.ok(r.nearest < 15.5, 'he is on his way: ' + r.nearest.toFixed(1) + ' m');
  const far = watch('warden', 16, 'tac_l_todaimori', { sec: 8 });     // held where he is: he never gets the runner in sight
  assert.ok(!far.states.has('combat') && far.shots === 0 && far.a.alert < 0.9);
});

// ---------------------------------------------------------------- the picture: beams, outlines, rain

test('the beam of the lighthouse goes round, and lights a person only while it is on him and he stands in the open', () => {
  const def = Object.values(MAPS).find((x) => x.tower);
  const at = (t, fog = 'night') => lighthouseBeam(def, t, fog);
  assert.ok(Math.abs(at(1).ang - at(0).ang) > 0.1, 'it turns');
  const b = at(3), who = (ang, d) => ({ id: 7, x: b.x + Math.cos(ang) * d, y: b.y + Math.sin(ang) * d, aim: 0, lamp: 0 });
  const none = new Float32Array(256), light = (a, open = true, beam = b) => lightOn([a], a, open, beam, none, none);
  assert.ok(light(who(b.ang, 300)) > 0.5, 'in the beam');
  assert.equal(light(who(b.ang + 0.6, 300)), 0, 'beside it');
  assert.equal(light(who(b.ang, b.len + 10)), 0, 'beyond its end');
  assert.equal(light(who(b.ang, 300), false), 0, 'under a roof');
  assert.equal(light(who(b.ang, 300), true, null), 0, 'on a map without a lighthouse');
  assert.ok(shaftAt(0, 0, 0, 100, 50, 5) > shaftAt(0, 0, 0, 100, 50, 14) && shaftAt(0, 0, 0, 100, 30, 0) > shaftAt(0, 0, 0, 100, 80, 0), 'brighter in the middle and near the lamp');
  assert.equal(shaftAt(0, 0, 0.1, 100, 50, 5), shaftAt(0, 0, 0.1 - 2 * Math.PI, 100, 50, 5));
});

test('a lamp shows who carries it and who stands before it', () => {
  const K = new Float32Array(256), L = new Float32Array(256);
  const man = { id: 1, x: 0, y: 0, aim: 0, lamp: 2 }, before = { id: 2, x: 200, y: 10, aim: 0, lamp: 0 }, behind = { id: 3, x: -80, y: 0, aim: 0, lamp: 0 }, acts = [man, before, behind];
  assert.equal(lightOn(acts, man, true, null, K, L), 0, 'the lamp is off, or nobody can see it');
  K[1] = 0.6; L[1] = 435;
  assert.ok(Math.abs(lightOn(acts, man, true, null, K, L) - 0.6) < 1e-6);
  assert.ok(lightOn(acts, before, true, null, K, L) > 0.4);
  assert.equal(lightOn(acts, behind, true, null, K, L), 0);
});

test('it does not rain into the houses', () => {
  const out = new Float32Array(3), roofed = (map, x, y) => map.isIndoor(Math.floor(x / T), Math.floor(y / T));
  for (const id of ['port', 'refinery', 'shipyard', 'cape']) {
    const map = new GameMap(MAPS[id]);
    let drawn = 0, kept = 0, rings = 0;
    for (const [x0, y0] of [[0, 0], [map.w * T * 0.4, map.h * T * 0.4], [map.w * T - 1200, map.h * T - 900]]) for (let t = 0; t < 12; t += 0.37) for (let i = 0; i < 64; i++) {
      if (rainStreak(map, i, t, x0, y0, 1200, 900, out)) {
        drawn++;
        assert.ok(!roofed(map, out[0], out[1]) && !roofed(map, out[0] - 7, out[1] + 26), id + ': a streak under a roof at ' + [out[0], out[1]].map(Math.round));
      } else kept++;
      assert.ok(out[0] >= x0 && out[0] < x0 + 1200 && out[1] >= y0 && out[1] < y0 + 900, 'inside the picture');
      if (rainSplash(map, i, t, x0, y0, 1200, 900, out)) { rings++; assert.ok(!roofed(map, out[0], out[1]), id + ': a splash under a roof'); }
    }
    assert.ok(drawn > 2000 && kept > 200 && rings > 1000, id + ': ' + [drawn, kept, rings]);
  }
});

// ---------------------------------------------------------------- the weather itself

test('every weather comes as often as it should', () => {
  const n = { light: 0, heavy: 0, rain: 0, night: 0 }, N = 400;
  const def = FIELD.light.map.def;
  for (let i = 0; i < N; i++) n[new Raid({ mapDef: def, inv: emptyLoadout(), profile: profile(), seed: i * 7919 + 13, supply: false }).cond.fog]++;
  const want = { light: 38, heavy: 24, rain: 20, night: 18 };
  for (const f of FOGS) assert.ok(Math.abs(n[f] * 100 / N - want[f]) < 7, f + ': ' + (n[f] * 100 / N).toFixed(1) + ' % instead of ' + want[f] + ' %');
});

test('rain dampens steps, shots and rummaging alike, and nothing else', () => {
  const raid = FIELD.rain, r = (kind) => { raid.noises.length = 0; raid.emitNoise(100, 100, 1000, kind, null); return Math.round(raid.noises[0].r); };
  for (const k of ['step', 'shot', 'impact', 'loot']) assert.equal(r(k), 720, k);
  for (const k of ['signal', 'switch', 'door', 'voice', 'force', 'supply']) assert.equal(r(k), 1000, k);
  raid.noises.length = 0;
  assert.ok(NOISE.step.walk > 0 && WEATHER.rain.noiseMul === 0.72);
});
