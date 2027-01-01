// Content & balance tests for js/data/{items,loot,traders,tasks}.js — run: node --test tests/*.test.mjs
import { test } from 'node:test';
import { table } from '../js/data/cat/row.js';
import { SHORE } from '../js/data/cat/shore.js';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeRng } from '../js/core/util.js';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { itemValue, magOf, wear } from '../js/game/itemutil.js';
import { CALIBERS as GUN_CALIBERS, WCLASS } from '../js/data/gunsys.js';
import { TAGS, RARES, parseTag, pickTag } from '../js/data/pools.js';
import { MAPS } from '../js/data/maps.js';
import { dexCode } from '../js/game/dex.js';
import { ITEMS, ICON_VOCAB } from '../js/data/items.js';
import {
  CONTAINERS, CHAR_TO_KIND, LOOT_TABLES, GROUND_TABLE, LOADOUTS, FACTIONS, TAG_TABLES, GUN_TAGS, MAP_GOODS, SUPPLY_STAGES,
  goodsOf, rollContainer, rollContainerGrid, rollGoods, rollGround, rollLoadout, ammoFor, packItems, loadoutItems,
} from '../js/data/loot.js';
import { BROKER, TRUST, offersFor, offerPrice } from '../js/data/traders.js';
import { ALL_TASKS, TASKS, TASK_BY_ID, GOAL_TYPES, EXTRACT_NAMES, SWITCH_NAMES, exitParticle, goalPlace, goalText } from '../js/data/tasks.js';
import { TRADER_TASKS } from '../js/data/jobs.js';
import { TRADERS } from '../js/data/traders.js';

// ───────────────────────────── reference lists (from docs/SPEC.md, with a hard-coded fallback) ─────────────────────────────

const SPEC_REQUIRED = `pistol_hound smg_wasp sg_mule ar_kestrel br_vulture dmr_heron a9_fmj a9_ap a556_fmj a556_ap a762_fmj a762_ap
  a12_buck a12_slug vest_soft vest_plate vest_heavy helm_cap helm_combat helm_heavy rig_chest rig_assault bp_sling bp_day
  bp_hiker bp_raid bandage medkit surgkit adrenaline v_watch v_ring v_lighter v_drive v_phone v_board v_battery v_fogvial
  v_ampoule v_binoc v_camera v_tools v_goldbar v_docs v_cat v_whisky v_radio v_canned j_bolts j_wires j_tape j_fuel key_vault`.split(/\s+/).filter(Boolean);
const SPEC_ICONS = `pistol smg shotgun rifle dmr ammo_small ammo_rifle ammo_shell vest_soft vest_plate vest_heavy helmet_cap helmet
  helmet_heavy rig backpack_small backpack backpack_large bandage medkit surgkit syringe watch ring lighter drive phone board
  battery vial ampoule binoculars camera toolkit goldbar documents luckycat bottle radio can bolts wires tape fuelcan keycard
  reel relay chart prism mallet axe hemostat antidote v_gauge v_manifest v_catalyst v_flarebox j_valve j_filter`.split(/\s+/).filter(Boolean);

/** Pull the id lists out of the spec so the test follows spec edits; falls back to the copies above. */
function specLists() {
  let required = SPEC_REQUIRED, icons = SPEC_ICONS;
  try {
    const md = readFileSync(new URL('../docs/SPEC.md', import.meta.url), 'utf8');
    const req = md.split('Required ids')[1];
    if (req) {
      const ids = [...req.split('###')[0].matchAll(/`([^`]+)`/g)].flatMap((m) => m[1].split(',')).map((s) => s.trim()).filter((s) => /^[a-z0-9_]+$/.test(s));
      if (ids.length >= 40) required = [...new Set([...required, ...ids])];
    }
    const ic = md.split('### 6.1')[1];
    if (ic) {
      const m = ic.match(/`([^`]+)`/);
      const keys = m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : [];
      if (keys.length >= 40) icons = keys;
    }
  } catch { /* fallback lists */ }
  return { required, icons };
}
const { required: REQUIRED_IDS, icons: ICONS } = specLists();

// BETA 0.8: the catalogue (docs/CATALOG.md) brought food, parts, throwables, tools and auxiliary gear, more calibers and classes
const TYPES = ['weapon', 'ammo', 'part', 'throw', 'tool', 'armor', 'helmet', 'aux', 'rig', 'backpack', 'med', 'food', 'valuable', 'junk', 'key', 'charm', 'slip'];
const CALIBERS = Object.keys(GUN_CALIBERS);
const WCLASSES = Object.keys(WCLASS);
const EXTRACT_IDS = ['pier', 'tunnel', 'gate', 'tower', 'train'];
const SWITCH_IDS = ['sw_signal'];
const TASK_FACTIONS = ['stray', 'warden', 'rival', 'boss'];
const INSTANCE_KEYS = new Set(['u', 'id', 'n', 'r', 'd', 'm', 'p', 'ld', 'g', 'q']);   // m: how far it can be repaired, p: parts of a gun
const SEEDS = 300;

const isInt = (v) => Number.isInteger(v);
const isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isColor = (v) => typeof v === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
const fitsDims = (d, w, h) => (d.w <= w && d.h <= h) || (d.h <= w && d.w <= h);
const area = (it) => ITEMS[it.id].w * ITEMS[it.id].h;
const sumValue = (items) => items.reduce((s, it) => s + itemValue(it), 0);

/** Optional integration modules (other owners). Missing/broken → null, tests fall back to own checks. */
async function tryImport(path) { try { return await import(path); } catch { return null; } }
const INV = await tryImport('../js/game/inventory.js');
const CONFIG = await tryImport('../js/config.js');
const MAP = await tryImport('../js/data/map_port.js');
const ICONS_MOD = await tryImport('../js/render/plates.js');

/** Validate one item instance against SPEC §3.2. Returns an error string or ''. */
function instanceError(it) {
  if (!it || typeof it !== 'object') return 'not an object';
  const d = ITEMS[it.id];
  if (!d) return 'unknown id ' + it.id;
  if (typeof it.u !== 'string' || !it.u) return it.id + ': missing uid';
  for (const k of Object.keys(it)) if (!INSTANCE_KEYS.has(k)) return it.id + ': unexpected key ' + k;
  if (d.stack) { if (!isInt(it.n) || it.n < 1 || it.n > d.stack) return it.id + ': bad stack n=' + it.n; }
  else if (it.n !== undefined) return it.id + ': n on non-stackable';
  if (it.r !== undefined && it.r !== 1) return it.id + ': bad r';
  // armour, helmets, armoured rigs and guns wear; a gun as new carries no d
  const [now, top, max] = wear(it);
  if (max) { if (!(now > 0 && now <= top && top <= max)) return it.id + ': bad durability ' + [now, top, max]; if (d.type !== 'weapon' && !isNum(it.d)) return it.id + ': no durability'; }
  else if (it.d !== undefined || it.m !== undefined) return it.id + ': d or m on something that does not wear';
  if (it.p !== undefined && d.type !== 'weapon') return it.id + ': parts on a non-weapon';
  for (const [slot, id] of Object.entries(it.p || {})) if (!ITEMS[id] || ITEMS[id].type !== 'part' || ITEMS[id].slot !== slot) return it.id + ': bad part ' + slot + ' ' + id;
  if (d.type === 'weapon') {
    if (!it.ld || !isInt(it.ld.n) || it.ld.n < 0 || it.ld.n > magOf(it)) return it.id + ': bad ld';
    if (it.ld.a !== null) {
      const a = ITEMS[it.ld.a];
      if (!a || a.type !== 'ammo' || a.caliber !== d.caliber) return it.id + ': loaded with wrong ammo ' + it.ld.a;
    } else if (it.ld.n > 0) return it.id + ': rounds without ammo type';
  } else if (it.ld !== undefined) return it.id + ': ld on non-weapon';
  if (d.type === 'rig' || d.type === 'backpack') {
    if (!it.g || it.g.w !== d.grid[0] || it.g.h !== d.grid[1] || !Array.isArray(it.g.items)) return it.id + ': bad bag grid';
  } else if (it.g !== undefined) return it.id + ': g on non-bag';
  if (d.uses > 1) { if (!isInt(it.q) || it.q < 1 || it.q > d.uses) return it.id + ': bad uses q=' + it.q; }
  else if (it.q !== undefined) return it.id + ': q on single-use item';
  if (JSON.stringify(JSON.parse(JSON.stringify(it))) !== JSON.stringify(it)) return it.id + ': not JSON-safe';
  return '';
}

/** Independent overlap/bounds check of a placement list. */
function placementError(grid) {
  const occ = new Uint8Array(grid.w * grid.h);
  for (const { it, x, y } of grid.items) {
    const d = ITEMS[it.id];
    const w = it.r ? d.h : d.w, h = it.r ? d.w : d.h;
    if (!isInt(x) || !isInt(y) || x < 0 || y < 0 || x + w > grid.w || y + h > grid.h) return it.id + ' out of bounds';
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) {
      if (occ[yy * grid.w + xx]) return it.id + ' overlaps';
      occ[yy * grid.w + xx] = 1;
    }
  }
  return '';
}

// ───────────────────────────── items ─────────────────────────────

test('every required item id exists', () => {
  const missing = REQUIRED_IDS.filter((id) => !ITEMS[id]);
  assert.deepEqual(missing, [], 'missing ids: ' + missing.join(', '));
});

test('item common fields are valid', () => {
  assert.deepEqual([...ICON_VOCAB].sort(), [...ICONS].sort(), 'items.js ICON_VOCAB must equal SPEC §6.1');
  for (const [key, d] of Object.entries(ITEMS)) {
    const at = 'item ' + key;
    assert.equal(d.id, key, at + ': id must equal its key');
    assert.ok(typeof d.name === 'string' && d.name.length >= 2 && d.name.length <= 17, at + ': name');
    assert.ok(typeof d.short === 'string' && d.short.length >= 1 && d.short.length <= 6, at + ': short must be 1..6 chars (got "' + d.short + '")');
    assert.ok(TYPES.includes(d.type), at + ': type');
    assert.ok(isInt(d.w) && isInt(d.h) && d.w >= 1 && d.h >= 1 && d.w <= 6 && d.h <= 5, at + ': w/h');
    assert.ok(isNum(d.weight) && d.weight > 0 && d.weight <= 25, at + ': weight');
    assert.ok(isInt(d.value) && d.value > 0, at + ': value');
    if (['relic_chain', 'relic_glass', 'relic_wire', 'relic_well'].includes(key)) {
      assert.equal(d.rarity, 7, at + ': 秘宝級');
      assert.equal(d.map, 'atoll');
    } else if (SHORE.includes(d)) {
      assert.ok(d.shore && !d.map && d.type === 'valuable', at + ': 4地区の秘宝');
      assert.equal(d.rarity, 7, at + ': 秘宝級');
    } else if (d.dawn) assert.equal(d.rarity, 8, at + ': 暁級');
    else assert.ok(isInt(d.rarity) && d.rarity >= 1 && d.rarity <= 6, at + ': rarity');
    // the first items use the drawings of §6.1, the catalogue has more than five hundred forms of its own
    assert.ok(ICONS.includes(d.icon) || ICONS_MOD.forms().includes(d.icon), at + ': no drawing "' + d.icon + '"');
    assert.ok(typeof d.desc === 'string' && d.desc.length >= 8 && d.desc.length <= 60 && !/[\n\r]/.test(d.desc), at + ': desc (one line)');
    assert.ok(/[\u3040-\u30ff\u4e00-\u9fff]/.test(d.desc), at + ': desc should be Japanese');
    if (d.tint !== undefined) assert.ok(isColor(d.tint), at + ': tint');
    if (d.stack !== undefined) assert.ok(isInt(d.stack) && d.stack > 1, at + ': stack');
    // grid labels must stay legible: anything that can sit 1 cell wide gets ≤ ~4 full-width characters
    const vis = [...d.short].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? 0.55 : 1), 0);
    assert.ok(vis <= (Math.min(d.w, d.h) === 1 ? 4 : 6), at + ': short label too wide for a ' + d.w + '×' + d.h + ' item');
  }
});

test('item type-specific fields are valid', () => {
  for (const d of Object.values(ITEMS)) {
    const at = 'item ' + d.id;
    switch (d.type) {
      case 'weapon':
        assert.ok(['primary', 'secondary'].includes(d.slot), at + ': slot');
        assert.ok(WCLASSES.includes(d.wclass), at + ': wclass');
        assert.ok(CALIBERS.includes(d.caliber), at + ': caliber');
        assert.ok(isInt(d.mag) && d.mag > 0, at + ': mag');
        assert.equal(typeof d.auto, 'boolean', at + ': auto');
        for (const k of ['rpm', 'spread', 'moveSpread', 'bloom', 'bloomMax', 'bloomRecover', 'dmgMul', 'speed', 'range', 'reload', 'equip', 'noise']) {
          assert.ok(isNum(d[k]) && d[k] > 0, at + ': ' + k);
        }
        assert.ok(isNum(d.kick) && d.kick >= 0 && d.kick <= 1, at + ': kick 0..1');
        assert.ok(d.bloomMax >= d.bloom, at + ': bloomMax >= bloom');
        assert.equal(d.stack, undefined, at + ': weapons are not stackable');
        break;
      case 'ammo':
        assert.ok(CALIBERS.includes(d.caliber), at + ': caliber');
        assert.ok(isNum(d.dmg) && d.dmg > 0, at + ': dmg');
        assert.ok(isNum(d.pen) && d.pen >= 0 && d.pen <= 75, at + ': pen 0..75');
        assert.ok(isNum(d.armorDmg) && d.armorDmg >= 0 && d.armorDmg <= 1, at + ': armorDmg 0..1');
        assert.ok(d.pellets === undefined || (isInt(d.pellets) && d.pellets >= 1), at + ': pellets');
        assert.ok(isInt(d.stack) && d.stack >= 5, at + ': ammo must stack');
        assert.ok(isColor(d.tracer), at + ': tracer color');
        assert.equal(d.w * d.h, 1, at + ': ammo is 1×1');
        break;
      case 'armor': case 'helmet':
        assert.ok(isInt(d.tier) && d.tier >= 1 && d.tier <= 6, at + ': tier');
        assert.ok(isNum(d.dur) && d.dur > 0, at + ': dur');
        assert.ok(isNum(d.speedMul) && d.speedMul > 0 && d.speedMul <= 1.05, at + ': speedMul');
        break;
      case 'rig': case 'backpack':
        assert.ok(Array.isArray(d.grid) && d.grid.length === 2 && d.grid.every((v) => isInt(v) && v > 0), at + ': grid');
        assert.ok(isNum(d.speedMul) && d.speedMul > 0 && d.speedMul <= 1.05, at + ': speedMul');
        assert.ok(d.grid[0] * d.grid[1] > d.w * d.h, at + ': a bag must hold more than it occupies');
        break;
      case 'med':
        assert.ok(d.use && isNum(d.use.time) && d.use.time > 0, at + ': use.time');
        assert.ok(isNum(d.use.heal) && d.use.heal >= 0, at + ': use.heal');
        assert.equal(typeof d.use.stopBleed, 'boolean', at + ': use.stopBleed');
        assert.equal(typeof d.use.stamina, 'boolean', at + ': use.stamina');
        assert.ok(isInt(d.uses) && d.uses >= 1, at + ': uses');
        break;
      case 'key':
        assert.ok(d.opens === undefined || typeof d.opens === 'string', at + ': opens');
        break;
      default: break;
    }
  }
});

test('item numbers follow the brief', () => {
  const W = (id) => ITEMS[id];
  const wcheck = (id, wclass, caliber, mag, auto, rpmLo, rpmHi, slot) => {
    const d = W(id);
    assert.equal(d.wclass, wclass, id); assert.equal(d.caliber, caliber, id); assert.equal(d.mag, mag, id);
    assert.equal(d.auto, auto, id); assert.ok(d.rpm >= rpmLo && d.rpm <= rpmHi, id + ' rpm'); assert.equal(d.slot, slot, id);
  };
  wcheck('pistol_hound', 'pistol', '9mm', 15, false, 250, 600, 'secondary');
  wcheck('smg_wasp', 'smg', '9mm', 30, true, 750, 850, 'primary');
  wcheck('sg_mule', 'shotgun', '12g', 6, false, 60, 80, 'primary');
  wcheck('ar_kestrel', 'rifle', '556', 30, true, 650, 750, 'primary');
  wcheck('br_vulture', 'rifle', '762', 20, true, 550, 650, 'primary');
  wcheck('dmr_heron', 'dmr', '762', 10, false, 150, 350, 'primary');
  // of the first guns; sniper rifles, which came later, shoot tighter
  assert.ok(W('dmr_heron').spread < Math.min(...['pistol_hound', 'smg_wasp', 'sg_mule', 'ar_kestrel', 'br_vulture'].map((id) => W(id).spread)), 'DMR has the tightest spread');
  const mean = (c) => { const l = Object.values(ITEMS).filter((d) => d.wclass === c); return l.reduce((s, d) => s + d.spread, 0) / l.length; };
  assert.ok(mean('sniper') < mean('dmr') && mean('dmr') < mean('rifle') && mean('rifle') < mean('smg') && mean('smg') < mean('shotgun'), 'classes by spread');
  const ammo = { a9_fmj: [32, 12], a9_ap: [28, 28], a556_fmj: [44, 26], a556_ap: [40, 42], a762_fmj: [56, 34], a762_ap: [52, 50], a12_buck: [18, 4], a12_slug: [85, 22] };
  for (const [id, [dmg, pen]] of Object.entries(ammo)) { assert.equal(W(id).dmg, dmg, id + ' dmg'); assert.equal(W(id).pen, pen, id + ' pen'); }
  assert.equal(W('a12_buck').pellets, 8);
  const tiers = { vest_soft: 2, vest_plate: 3, vest_heavy: 4, helm_cap: 1, helm_combat: 3, helm_heavy: 4 };
  for (const [id, t] of Object.entries(tiers)) assert.equal(W(id).tier, t, id + ' tier');
  const grids = { rig_chest: [3, 2], rig_assault: [4, 2], bp_sling: [3, 3], bp_day: [4, 4], bp_hiker: [5, 5], bp_raid: [6, 5] };
  for (const [id, g] of Object.entries(grids)) assert.deepEqual(W(id).grid, g, id + ' grid');
  assert.deepEqual([W('bandage').use.stopBleed, W('bandage').use.time, W('bandage').uses], [true, 2, 1]);
  assert.deepEqual([W('medkit').uses, W('medkit').use.heal, W('medkit').use.stopBleed, W('medkit').use.time], [3, 35, true, 3]);
  assert.deepEqual([W('surgkit').uses, W('surgkit').use.heal, W('surgkit').use.stopBleed, W('surgkit').use.time], [2, 30, true, 6.5]);
  assert.deepEqual([W('adrenaline').use.heal, W('adrenaline').use.stamina, W('adrenaline').use.time], [10, true, 1]);
  assert.equal(W('key_vault').type, 'key'); assert.equal(W('key_vault').opens, 'vault');
  // economy sanity: the starter weapon is cheap, tiers get pricier
  assert.ok(W('pistol_hound').value < W('sg_mule').value && W('sg_mule').value < W('smg_wasp').value && W('smg_wasp').value < W('ar_kestrel').value);
  assert.ok(W('vest_soft').value < W('vest_plate').value && W('vest_plate').value < W('vest_heavy').value);
  assert.ok(W('bp_sling').value < W('bp_day').value && W('bp_day').value < W('bp_hiker').value && W('bp_hiker').value < W('bp_raid').value);
});

test('every weapon caliber has FMJ and AP ammo (ammoFor)', () => {
  for (const d of Object.values(ITEMS).filter((x) => x.type === 'weapon')) {
    for (const kind of ['fmj', 'ap']) {
      const id = ammoFor(d.caliber, kind);
      assert.ok(id && ITEMS[id] && ITEMS[id].type === 'ammo' && ITEMS[id].caliber === d.caliber, d.id + ' ' + kind);
    }
    assert.ok(Object.values(ITEMS).some((a) => a.type === 'ammo' && a.caliber === d.caliber), d.id + ' has ammo');
  }
  assert.equal(ammoFor('12g', 'slug'), 'a12_slug');
  assert.equal(ammoFor('12g', 'buck'), 'a12_buck');
  assert.equal(ammoFor('5.56', 'ap'), 'a556_ap');
  assert.equal(ammoFor('nope'), null);
  assert.equal(ammoFor(undefined), null);
  assert.equal(ammoFor('9mm', 'weird'), 'a9_fmj');
});

test('icons used by items exist in the renderer (when js/render/plates.js is loadable)', (t) => {
  if (!ICONS_MOD || !Array.isArray(ICONS_MOD.ICON_KEYS)) { t.diagnostic('plates.js not loadable in node — skipped'); return; }
  const forms = ICONS_MOD.forms();
  for (const d of Object.values(ITEMS)) assert.ok(forms.includes(d.icon), d.id + ' icon ' + d.icon);
  for (const f of forms) assert.ok(Object.values(ITEMS).some((d) => d.icon === f), f + ' is drawn for nothing');
  assert.deepEqual([...ICONS_MOD.ICON_KEYS].sort(), [...ICON_VOCAB].sort(), 'icons.js ICON_KEYS must equal items.js ICON_VOCAB (§6.1)');
});

/** Canvas stand-in for node: counts fills and strokes, rejects NaN / Infinity coordinates. */
function stubCtx() {
  const n = { paints: 0 }, gradient = () => ({ addColorStop() {} });
  const own = {
    fill() { n.paints++; }, stroke() { n.paints++; }, createLinearGradient: gradient, createRadialGradient: gradient,
    measureText: () => ({ width: 10 }), getTransform: () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 }),
  };
  const call = (k) => (...a) => assert.ok(a.every((v) => typeof v !== 'number' || Number.isFinite(v)), k + '(' + a.join() + ')');
  return [new Proxy(own, { get: (o, k) => (k in o ? o[k] : call(String(k))), set: () => true }), n];
}

test('every icon has a drawing that works in all cell shapes, small items stay cheap to draw', () => {
  const { ICON_KEYS, drawIcon, iconOpts } = ICONS_MOD;
  const paints = (key, w, h, o) => { const [ctx, n] = stubCtx(); drawIcon(ctx, key, 0, 0, w * 40, h * 40, { ...o, strict: true }); return n.paints; };
  assert.throws(() => paints('no_such_icon', 1, 1), /no_such_icon/, 'strict mode reports a missing drawing');
  for (const key of ICON_KEYS) for (const [w, h] of [[1, 1], [2, 1], [1, 2], [2, 2]]) assert.ok(paints(key, w, h) >= 8, key + ' ' + w + 'x' + h);
  for (const d of Object.values(ITEMS)) {
    const n = paints(d.icon, d.w, d.h, iconOpts(d));
    if (d.w * d.h <= 2) assert.ok(n <= 70, d.id + ': ' + n + ' paint calls (the stash draws dozens of these at once)');
  }
});

test('no two items show the same picture', () => {
  const seen = {}, own = {};
  for (const d of Object.values(ITEMS)) {
    const { id, ...o } = ICONS_MOD.iconOpts(d), pic = [d.icon, d.w, d.h, JSON.stringify(o)].join('|');   // form, size, tints, variant, emblem
    assert.equal(seen[pic], undefined, d.id + ' looks like ' + seen[pic]);
    seen[pic] = d.id;
    (own[d.icon] = own[d.icon] || []).push(d);
  }
  // with 1,700 items a drawing serves a family of things: every member differs in colour, variant or emblem (above), and nothing
  // of another kind may use it, so that a find is recognised without its label
  for (const [icon, list] of Object.entries(own)) {
    const kinds = new Set(list.map((d) => (d.type === 'junk' ? 'valuable' : d.type)));
    assert.equal(kinds.size, 1, icon + ' is shared by ' + list.map((d) => d.id));
  }
});

test('the glass and the log book of the cape are not the prism and the folder in another colour', () => {
  const lines = (id, w, h) => {                              // what is drawn, whatever its colour
    const path = [], [ctx] = stubCtx(), d = ITEMS[id], pen = new Set(['moveTo', 'lineTo', 'ellipse', 'arcTo', 'quadraticCurveTo', 'bezierCurveTo', 'rect']);
    ICONS_MOD.drawIcon(new Proxy(ctx, { get: (o, k) => (pen.has(k) ? (...a) => { path.push(k, ...a.map((v) => (typeof v === 'number' ? Math.round(v) : v))); } : o[k]) }), d.icon, 0, 0, w * 40, h * 40, { ...ICONS_MOD.iconOpts(d), strict: true });
    return path.join();
  };
  assert.equal(lines('v_gauge', 1, 1), lines('v_gauge', 1, 1));
  assert.notEqual(lines('v_lens', 1, 1), lines('v_prism', 1, 1), 'a lamp glass is round');
  assert.notEqual(lines('v_logbook', 2, 1), lines('v_docs', 2, 1), 'a log book is a book');
  assert.deepEqual([ITEMS.v_logbook.w, ITEMS.v_logbook.h], [2, 1], 'wide like its picture');
});

test('item texts: the hand flare is a 発炎筒, medicine names its number of uses', () => {
  for (const d of Object.values(ITEMS)) {
    assert.doesNotMatch(d.name + d.short + d.desc, /発煙筒/, d.id);
    // the first medicines say it; for the catalogue the item card prints 「残り n/m 回」 (invui.js) and the text tells what a thing is
    if (d.uses > 1 && REQUIRED_IDS.includes(d.id)) assert.ok(d.desc.includes(d.uses + '回使える'), d.id + ': ' + d.desc);
  }
  assert.match(ITEMS.v_flarebox.name + ITEMS.v_flarebox.desc, /発炎筒.*発炎筒/);
});

// ───────────────────────────── containers & ground ─────────────────────────────

test('container definitions and tables are consistent', () => {
  assert.deepEqual(CHAR_TO_KIND, { K: 'crate', W: 'weapon', M: 'med', F: 'file', X: 'tool', S: 'safe', L: 'locker', B: 'body' });
  const names = { crate: '木箱', weapon: '武器ケース', med: '医療棚', file: '書類棚', tool: '工具箱', safe: '金庫', locker: 'ロッカー', body: '遺体' };
  for (const [kind, name] of Object.entries(names)) {
    const c = CONTAINERS[kind];
    assert.ok(c, kind);
    assert.equal(c.name, name, kind + ' name');
    assert.ok(Array.isArray(c.grid) && c.grid.every((v) => isInt(v) && v >= 2 && v <= 6), kind + ' grid');
    const tbl = LOOT_TABLES[kind];
    assert.ok(tbl && tbl.count.length === 3 && tbl.pool.length > 0, kind + ' table');
    for (const row of [...tbl.pool, ...(tbl.guns || [])]) {
      assert.ok(ITEMS[row[0]], kind + ': unknown pool id ' + row[0]);
      assert.ok(fitsDims(ITEMS[row[0]], c.grid[0], c.grid[1]), kind + ': ' + row[0] + ' can never fit');
      assert.ok(row.length === 4 && row.slice(1).every((w) => isNum(w) && w >= 0), kind + ': weights of ' + row[0]);
    }
    for (const [lo, hi] of tbl.count) assert.ok(isInt(lo) && isInt(hi) && lo >= 0 && hi >= lo, kind + ' count');
  }
  for (const row of GROUND_TABLE.pool) assert.ok(ITEMS[row[0]] && fitsDims(ITEMS[row[0]], 2, 2), 'ground ' + row[0]);
});

test('rollContainer: every kind × tier 1..3 × 300 seeds gives valid instances that fit', () => {
  for (const kind of Object.keys(CONTAINERS)) {
    const [gw, gh] = CONTAINERS[kind].grid;
    for (let tier = 1; tier <= 3; tier++) {
      for (let s = 1; s <= SEEDS; s++) {
        const items = rollContainer(kind, tier, makeRng(s * 31 + tier));
        const at = `${kind} t${tier} seed ${s}`;
        assert.ok(Array.isArray(items), at);
        const uids = new Set();
        for (const it of items) {
          const err = instanceError(it);
          assert.equal(err, '', at + ': ' + err);
          assert.ok(fitsDims(ITEMS[it.id], gw, gh), at + ': ' + it.id + ' does not fit ' + gw + 'x' + gh);
          assert.ok(!uids.has(it.u), at + ': duplicate uid'); uids.add(it.u);
        }
        assert.ok(items.reduce((a, it) => a + area(it), 0) <= gw * gh, at + ': total area exceeds grid');
        // the exact consumer path (raid.js): autoPlace in the returned order into a fresh grid
        if (INV) {
          const g = INV.makeGrid(gw, gh, 'loot');
          for (const it of items) assert.ok(INV.autoPlace(g, it), at + ': autoPlace failed for ' + it.id);
          assert.equal(g.items.length, items.length, at + ': stacks merged unexpectedly');
        }
      }
    }
  }
});

test('rollContainerGrid placements are in bounds and non-overlapping; weapon cases always hold a gun', () => {
  for (const kind of Object.keys(CONTAINERS)) {
    for (let tier = 1; tier <= 3; tier++) {
      for (let s = 1; s <= SEEDS; s++) {
        const g = rollContainerGrid(kind, tier, makeRng(s * 977 + tier));
        assert.deepEqual([g.w, g.h], CONTAINERS[kind].grid);
        assert.equal(placementError(g), '', `${kind} t${tier} seed ${s}`);
        if (kind === 'weapon') assert.ok(g.items.some((e) => ITEMS[e.it.id].type === 'weapon'), 'weapon case without a weapon');
      }
    }
  }
});

test('rolls are deterministic per seed and degrade gracefully on bad input', () => {
  const strip = (items) => items.map((it) => [it.id, it.n, it.d, it.q, it.r, it.ld && it.ld.n]);
  assert.deepEqual(strip(rollContainer('safe', 3, makeRng(42))), strip(rollContainer('safe', 3, makeRng(42))));
  assert.deepEqual(strip(loadoutItems(rollLoadout('warden', makeRng(7)))), strip(loadoutItems(rollLoadout('warden', makeRng(7)))));
  assert.ok(Array.isArray(rollContainer('nope', 2, makeRng(1))), 'unknown kind');
  assert.ok(Array.isArray(rollContainer('crate', NaN, makeRng(1))), 'NaN tier');
  assert.ok(Array.isArray(rollContainer('crate', 99, undefined)), 'missing rng');
  let x = 0.123;
  const plain = () => (x = (x * 9301 + 49297) % 233280 / 233280);
  assert.ok(Array.isArray(rollContainer('crate', 2, plain)), 'plain function rng');
  assert.ok(rollLoadout('nobody', makeRng(3)).primary || rollLoadout('nobody', makeRng(3)).secondary, 'unknown faction → stray');
  assert.doesNotThrow(() => rollGround(undefined, null));
  const r = packItems(null, 3, 3);
  assert.deepEqual(r.placed, []);
  // prototype-ish keys must not match tables
  assert.ok(Array.isArray(rollContainer('__proto__', 1, makeRng(1))) && Array.isArray(rollContainer('constructor', 1, makeRng(1))));
  assert.ok(rollLoadout('constructor', makeRng(2)).carry.length > 0);
  assert.equal(ammoFor('9mm', '__proto__'), 'a9_fmj');
  assert.equal(ammoFor('__proto__'), null);
  assert.equal(packItems([{ id: 'a9_fmj', u: 'x', n: 1 }], 2.7, 1.2).placed.length, 1, 'fractional grid sizes are floored');
});

test('rollGround gives small valid items (or null) for every tier', () => {
  for (let tier = 1; tier <= 3; tier++) {
    let got = 0;
    for (let s = 1; s <= SEEDS; s++) {
      const it = rollGround(tier, makeRng(s * 13 + tier));
      if (it === null) continue;
      got++;
      assert.equal(instanceError(it), '', 'ground t' + tier);
      const d = ITEMS[it.id];
      assert.ok(d.w <= 2 && d.h <= 2, 'ground items are small');
    }
    assert.ok(got > SEEDS * 0.8, 'ground roll should rarely be empty');
  }
});

// ───────────────────────────── tags: every table names something that exists ─────────────────────────────

/** Every row that asks for goods by a tag, with the conditions it asks under: [where, tag, options of pickTag]. */
function* tagAsks() {
  const maps = Object.keys(MAPS), tiers = [1, 2, 3];
  const rows = (where, list, o) => list.filter((r) => r[0] !== null && r[0][0] === '@').map((r) => [where, r[0], o]);
  for (const map of maps) for (const tier of tiers) {
    for (const kind in TAG_TABLES) for (const locked of kind === 'ground' ? [false] : [false, true]) {
      const o = { tier, locked, map, lies: true, fit: kind === 'ground' ? [2, 2] : CONTAINERS[kind].grid };
      yield* rows(kind + ' t' + tier + ' ' + map, TAG_TABLES[kind].filter((r) => r[tier] > 0), o);
      if (kind === 'weapon') yield* rows('gun case t' + tier + ' ' + map, GUN_TAGS.filter((r) => r[tier] > 0), o);
    }
  }
  for (const map in MAP_GOODS) for (const kind in CONTAINERS) {
    yield* rows('MAP_GOODS.' + map + ' in ' + kind, goodsOf(map, kind), { tier: 3, map, lies: true, fit: CONTAINERS[kind].grid });
  }
  for (const s of SUPPLY_STAGES) {
    yield* rows('supply crate, Lv ' + s.level, s.guns, { tier: 2, fit: [4, 2] });
    yield* rows('supply crate, Lv ' + s.level, [...s.meds[1], ...s.vals[1]], { tier: 2, fit: [2, 1] });
  }
  for (const who in LOADOUTS) for (const map of maps.filter((m) => !who.includes('_') || who.endsWith('_' + m))) {
    const L = LOADOUTS[who], o = { tier: who.startsWith('boss') ? 3 : who === 'stray' ? 1 : 2, map };
    for (const k of ['primary', 'armor', 'helmet', 'aux', 'rig', 'backpack', 'meds']) yield* rows(who + '.' + k + ' ' + map, L[k], o);
    yield* rows(who + '.pistol ' + map, L.pistol[1], o);
    yield* rows(who + '.throws ' + map, L.throws[2], o);
    yield* rows(who + '.extra ' + map, L.extra.pool, { ...o, fit: [2, 2] });
  }
  for (const id in TRADERS) {
    const T = TRADERS[id];
    for (const [tag, , from] of T.rota) for (let lv = from; lv <= TRUST.length; lv++) yield [id + ' at trust ' + lv, tag + ':' + TRUST[lv - 1].rar.join('-'), { tier: lv > 2 ? 3 : 2, shop: true }];
    for (const tag of T.find || []) yield [id + ', 掘り出し物', tag + ':4-5', { tier: 3, shop: true }];
  }
}

test('tags: a rarity is a rarity for rounds, parts and thrown things too; a slot, a caliber and a kind stay what they are', () => {
  for (const [spec, tag, lo, hi] of [['@ammo:1-3', 'ammo', 1, 3], ['@ammo:2-5', 'ammo', 2, 5], ['@part:4-5', 'part', 4, 5], ['@part:4', 'part', 4, 4], ['@throw:1-3', 'throw', 1, 3], ['@rifle:2-4', 'rifle', 2, 4],
    ['@ammo:45', 'ammo:45', 1, 5], ['@ammo:57', 'ammo:57', 1, 5], ['@ammo:45:2', 'ammo:45', 2, 2], ['@part:mz', 'part:mz', 1, 5], ['@part:mz:2-3', 'part:mz', 2, 3], ['@throw:fire:2-5', 'throw:fire', 2, 5], ['@elec', 'elec', 1, 5]]) {
    assert.deepEqual(parseTag(spec), { tag, lo, hi }, spec);
  }
  for (const [spec, type, lo, hi] of [['@part:4-5', 'part', 4, 5], ['@ammo:2-4', 'ammo', 2, 4], ['@throw:1-3', 'throw', 1, 3]]) {
    const R = makeRng(41);
    for (let i = 0; i < 300; i++) { const d = ITEMS[pickTag(R, spec, { tier: 3 })]; assert.ok(d.type === type && d.rarity >= lo && d.rarity <= hi, spec + ' gave ' + d.id); }
  }
});

test('every tag in every table gives something: containers, the ground, what a map is known for, the supply crate, enemies, shops', () => {
  const R = makeRng(17), dead = new Set();
  let n = 0;
  for (const [where, spec, o] of tagAsks()) {
    const id = pickTag(R, spec, o), d = id && ITEMS[id];
    n++;
    if (!d) { dead.add(spec + ' (' + where + ')'); continue; }
    if (o.fit) assert.ok(fitsDims(d, ...o.fit), id + ' does not fit: ' + where);
    if (d.map) assert.equal(d.map, o.map, id + ' belongs to ' + d.map + ': ' + where);
  }
  assert.ok(n > 3000, n + ' rows looked at');
  assert.deepEqual([...dead], []);
});

test('what lies about has parts, thrown things and good rounds among it, and a gun case of the later maps holds a part besides', () => {
  const N = 6000, by = { part: 0, throw: 0, rounds: 0 }, R = makeRng(23);
  for (let i = 0; i < N; i++) { const it = rollGround(3, R, 'cape'), d = it && ITEMS[it.id]; if (!d) continue; if (d.type === 'part' || d.type === 'throw') by[d.type]++; if (d.type === 'ammo' && d.rarity > 1) by.rounds++; }
  for (const k in by) assert.ok(by[k] > N * 0.015 && by[k] < N * 0.1, k + ': ' + by[k] + ' of ' + N);
  for (const [map, lo] of [['refinery', 3], ['shipyard', 4], ['cape', 4]]) for (let i = 0; i < 200; i++) {
    const it = rollGoods(map, 'weapon', makeRng(900 + i));
    if (!it) { assert.equal(map, 'refinery', 'nothing in a gun case of ' + map); continue; }
    assert.ok(ITEMS[it.id].type === 'part' && ITEMS[it.id].rarity >= lo, map + ' ' + it.id);
  }
});

// ───────────────────────────── loadouts ─────────────────────────────

test('rollLoadout: every faction × 300 seeds gives loaded weapons with matching calibers', () => {
  const slotType = { armor: 'armor', helmet: 'helmet', rig: 'rig', backpack: 'backpack' };
  assert.deepEqual(FACTIONS, TASK_FACTIONS);
  for (const f of FACTIONS) {
    for (let s = 1; s <= SEEDS; s++) {
      const lo = rollLoadout(f, makeRng(s * 7 + f.length));
      const at = `${f} seed ${s}`;
      assert.ok(lo.primary || lo.secondary, at + ': no weapon');
      for (const k of ['primary', 'secondary']) {
        const w = lo[k];
        if (!w) continue;
        const d = ITEMS[w.id];
        assert.equal(instanceError(w), '', at);
        assert.equal(d.type, 'weapon', at);
        assert.equal(d.slot, k, at + ': ' + w.id + ' in wrong slot');
        assert.ok(w.ld && w.ld.a, at + ': unloaded ' + w.id);
        assert.equal(ITEMS[w.ld.a].caliber, d.caliber, at + ': caliber mismatch ' + w.id + '/' + w.ld.a);
        assert.equal(w.ld.n, magOf(w), at + ': not a full mag');
      }
      for (const [k, type] of Object.entries(slotType)) {
        if (!lo[k]) continue;
        assert.equal(instanceError(lo[k]), '', at + ' ' + k);
        assert.equal(ITEMS[lo[k].id].type, type, at + ': ' + k + ' slot holds ' + lo[k].id);
      }
      assert.ok(Array.isArray(lo.carry), at + ': carry');
      for (const it of lo.carry) assert.equal(instanceError(it), '', at + ' carry');
      const main = lo.primary || lo.secondary;
      assert.ok(lo.carry.some((it) => ITEMS[it.id].type === 'ammo' && ITEMS[it.id].caliber === ITEMS[main.id].caliber), at + ': no spare ammo');
      const packed = packItems(lo.carry.map((it) => ({ ...it })), CONTAINERS.body.grid[0], CONTAINERS.body.grid[1]);
      assert.equal(packed.rest.length, 0, at + ': carry does not fit a body grid');
      if (f === 'boss') {
        assert.ok(lo.carry.some((it) => it.id === 'key_vault'), at + ': boss must carry key_vault');
        // BETA 0.8: class 4 or better from the whole catalogue, a vest or an armoured rig
        const plate = Math.max(lo.armor ? ITEMS[lo.armor.id].tier : 0, (lo.rig && ITEMS[lo.rig.id].tier) || 0);
        assert.ok(plate >= 4 && lo.helmet && ITEMS[lo.helmet.id].tier >= 4, at + ': boss armor');
        assert.ok(!(lo.armor && lo.rig && ITEMS[lo.rig.id].tier), at + ': plates twice');
        assert.ok(lo.carry.some((it) => ITEMS[it.id].type === 'valuable' && ITEMS[it.id].rarity >= 3), at + ': boss high-value loot');
      }
    }
  }
  const known = (id) => (id[0] === '@' ? TAGS.some((t) => id.slice(1) === t || id.slice(1).startsWith(t + ':')) : !!ITEMS[id]);
  for (const f in LOADOUTS) for (const k of ['primary', 'armor', 'helmet', 'aux', 'rig', 'backpack']) for (const [id] of LOADOUTS[f][k]) if (id) assert.ok(known(id), f + ' ' + id);
});

test('AI corpses fit the corpse loot grid via the raid.js flow (when inventory.js is loadable)', (t) => {
  if (!INV) { t.diagnostic('inventory.js not loadable — skipped'); return; }
  const [cw, ch] = (CONFIG && CONFIG.GRIDS && CONFIG.GRIDS.corpse) || [8, 8];
  const rates = [];
  for (const f of FACTIONS) {
    let over = 0;
    for (let s = 1; s <= SEEDS; s++) {
      const lo = rollLoadout(f, makeRng(s * 7 + f.length));
      // raid.spawnAI: carry goes into rig → backpack → pockets(4×1); leftovers stay loose
      const pockets = INV.makeGrid(4, 1, 'pockets');
      const loose = [];
      for (const it of lo.carry) if (!INV.autoPlaceAny([lo.rig && lo.rig.g, lo.backpack && lo.backpack.g, pockets].filter(Boolean), it)) loose.push(it);
      // raid.buildCorpseLoot: equipment first, then pocket items, then loose carry
      const grid = INV.makeGrid(cw, ch, 'loot');
      const items = [lo.primary, lo.secondary, lo.armor, lo.helmet, lo.aux, lo.backpack, lo.rig, ...pockets.items.map((e) => e.it), ...loose].filter(Boolean);
      let ok = true;
      for (const it of items) if (!INV.autoPlace(grid, it)) { ok = false; grid.h += 2; assert.ok(INV.autoPlace(grid, it) || ((grid.h += 4), INV.autoPlace(grid, it)), f + ': nothing is lost when the grid grows'); }
      if (!ok) over++;
    }
    rates.push(`${f} ${(100 * over / SEEDS).toFixed(1)}%`);
    assert.ok(over / SEEDS <= 0.05, `${f}: corpse grid ${cw}x${ch} overflows in ${over}/${SEEDS} rolls`);
  }
  t.diagnostic(`corpse ${cw}x${ch} overflow (raid.js grows the grid): ` + rates.join(', '));
});

// ───────────────────────────── trader ─────────────────────────────

test('trader offers and level gates are valid', () => {
  assert.equal(BROKER.id, 'minato');
  assert.equal(BROKER.name, 'ミナト');
  assert.equal(BROKER.title, 'ブローカー');
  assert.ok(Array.isArray(BROKER.greeting) && BROKER.greeting.length >= 3 && BROKER.greeting.length <= 10);
  for (const g of BROKER.greeting) assert.ok(typeof g === 'string' && g.length > 4);
  assert.equal(BROKER.buyMul, 1.25);
  assert.equal(BROKER.sellMul, 0.4);      // BETA 0.8: Minato takes everything, the specialists pay more for their own trade
  for (const id of ['yoichi', 'nagi', 'kanna', 'toji', 'yura']) assert.equal(TRADERS[id].rate, 0.5, id);
  const seen = new Set();
  for (const o of BROKER.offers) {
    const d = ITEMS[o.id];
    assert.ok(d, 'offer ' + o.id);
    assert.ok(!seen.has(o.id), 'duplicate offer ' + o.id); seen.add(o.id);
    assert.ok(isInt(o.minLevel) && o.minLevel >= 1 && o.minLevel <= 10, o.id + ' minLevel');
    if (o.n !== undefined) assert.ok(d.stack && isInt(o.n) && o.n >= 1 && o.n <= d.stack, o.id + ' pack size');
    if (d.type === 'ammo') assert.ok(o.n >= 10, o.id + ' ammo sold in packs');
    assert.ok(offerPrice(o) > 0, o.id + ' price');
    if (d.type === 'weapon') {
      const ammoOk = BROKER.offers.some((a) => ITEMS[a.id].type === 'ammo' && ITEMS[a.id].caliber === d.caliber && a.minLevel <= o.minLevel);
      assert.ok(ammoOk, o.id + ' has no ammo for sale at its level');
    }
  }
  const lvl = (id) => BROKER.offers.find((o) => o.id === id)?.minLevel;
  for (const id of ['pistol_hound', 'sg_mule', 'a9_fmj', 'a556_fmj', 'a762_fmj', 'vest_soft', 'helm_cap', 'bp_sling', 'bp_day', 'rig_chest', 'bandage', 'medkit']) assert.equal(lvl(id), 1, id);
  for (const id of ['smg_wasp', 'ar_kestrel', 'vest_plate', 'helm_combat', 'rig_assault', 'bp_hiker', 'surgkit', 'a9_ap', 'a12_slug']) assert.equal(lvl(id), 3, id);
  for (const id of ['br_vulture', 'dmr_heron', 'vest_heavy', 'helm_heavy', 'bp_raid', 'a556_ap', 'a762_ap', 'adrenaline']) assert.equal(lvl(id), 5, id);
  assert.equal(offersFor(1).length, BROKER.offers.filter((o) => o.minLevel <= 1).length);
  assert.equal(offersFor(10).length, BROKER.offers.length);
  assert.equal(offersFor(NaN).length, offersFor(1).length);
  assert.equal(offerPrice({ id: 'a9_fmj', n: 30 }), Math.round(ITEMS.a9_fmj.value * 30 * 1.25));
  assert.equal(offerPrice({ id: 'nope' }), 0);
  // offersFor returns buy-ready copies (profile.buy reads offer.price and offer.n; NaN would corrupt credits)
  for (const o of offersFor(10)) {
    assert.ok(isInt(o.n) && o.n >= 1, o.id + ' offersFor n');
    assert.ok(isInt(o.price) && o.price > 0 && o.price === offerPrice(o), o.id + ' offersFor price');
  }
  offersFor(10)[0].price = -1;
  assert.equal(BROKER.offers[0].price, undefined, 'offersFor must not hand out the shared offer objects');
  // a fresh 25,000 CR profile can afford a basic kit (shotgun + ammo + soft vest + cap + rig)
  const kit = ['sg_mule', 'a12_buck', 'vest_soft', 'helm_cap', 'rig_chest'].map((id) => offerPrice(BROKER.offers.find((o) => o.id === id)));
  assert.ok(kit.reduce((a, b) => a + b, 0) <= 25000, 'starter kit affordable');
});

// ───────────────────────────── tasks ─────────────────────────────

test('tasks are valid, reference real ids and form an acyclic chain', () => {
  assert.ok(TASKS.length >= 8 && TASKS.length <= 10, 'task count');
  const ids = new Set();
  for (const t of TASKS) {
    const at = 'task ' + t.id;
    assert.ok(/^[a-z0-9_]+$/.test(t.id) && !ids.has(t.id), at + ': id'); ids.add(t.id);
    assert.equal(TASK_BY_ID[t.id], t);
    assert.equal(t.giver, 'minato', at);
    assert.ok(typeof t.name === 'string' && t.name.length >= 2 && t.name.length <= 12, at + ': name');
    assert.ok(typeof t.desc === 'string' && t.desc.length >= 15 && /[\u3040-\u30ff\u4e00-\u9fff]/.test(t.desc), at + ': desc');
    const g = t.goal;
    assert.ok(g && GOAL_TYPES.includes(g.type), at + ': goal type');
    assert.ok(isInt(g.n) && g.n >= 1, at + ': n');
    if (g.type === 'kill') assert.ok(TASK_FACTIONS.includes(g.faction), at + ': faction');
    if (g.type === 'handover') assert.ok(ITEMS[g.item], at + ': item');
    if (g.type === 'extract_via') assert.ok(EXTRACT_IDS.includes(g.extract), at + ': extract');
    if (g.type === 'switch') assert.ok(SWITCH_IDS.includes(g.switch), at + ': switch');
    if (g.type === 'loot_value') assert.ok(g.n >= 10000, at + ': loot_value threshold');
    assert.ok(isInt(t.reward.cr) && t.reward.cr >= 0 && isInt(t.reward.xp) && t.reward.xp >= 0, at + ': reward');
    for (const [id, n] of t.reward.items || []) {
      assert.ok(ITEMS[id], at + ': reward item ' + id);
      assert.ok(isInt(n) && n >= 1, at + ': reward count');
    }
    assert.ok(Array.isArray(t.requires), at + ': requires');
    assert.ok(isInt(t.minLevel) && t.minLevel >= 1 && t.minLevel <= 10, at + ': minLevel');
    assert.ok(goalText(t.goal).length > 3, at + ': goalText');
  }
  for (const t of TASKS) for (const r of t.requires) assert.ok(ids.has(r) && r !== t.id, t.id + ' requires unknown ' + r);
  // acyclic: every task reachable by repeatedly unlocking tasks whose requirements are done
  const done = new Set();
  let progress = true;
  while (progress) {
    progress = false;
    for (const t of TASKS) if (!done.has(t.id) && t.requires.every((r) => done.has(r))) { done.add(t.id); progress = true; }
  }
  assert.equal(done.size, TASKS.length, 'cyclic or unreachable tasks');
  assert.ok(TASKS[0].requires.length === 0 && TASKS[0].minLevel === 1 && TASKS[0].goal.type === 'extract', 'onboarding starts with one extraction');
  const has = (pred) => TASKS.some((t) => pred(t.goal));
  assert.ok(has((g) => g.type === 'kill' && g.faction === 'stray'), 'kill strays');
  assert.ok(has((g) => g.type === 'handover' && g.item === 'v_drive'), 'hand over data drives');
  assert.ok(has((g) => g.type === 'switch' && g.switch === 'sw_signal'), 'flip the signal switch');
  assert.ok(has((g) => g.type === 'extract_via' && g.extract === 'train'), 'leave by train');
  assert.ok(has((g) => g.type === 'kill' && g.faction === 'boss'), 'kill Tetsumen');
  for (const type of GOAL_TYPES) assert.ok(ALL_TASKS.some((t) => t.goal.type === type), 'goal type used: ' + type);
  // a task never unlocks below the level of the tasks it depends on
  for (const t of TASKS) for (const r of t.requires) assert.ok(TASK_BY_ID[r].minLevel <= t.minLevel, t.id + ' level gate');
  assert.equal(goalText(null), '');
  assert.equal(goalText({ type: 'kill', faction: 'stray', n: 5 }), 'ストレイを5人倒す');
  assert.equal(goalText({ type: 'extract_via', extract: 'train', n: 1 }), '最終貨物便で脱出する');
  assert.equal(goalText({ type: 'extract_via', extract: 'tunnel', n: 1 }), '山手隧道から脱出する');
  assert.equal(goalText({ type: 'extract_via', extract: 'gate', n: 1 }, { extractName: () => 'X門' }), 'X門から脱出する');
  assert.equal(goalText({ type: 'extract_via', extract: 'train', n: 1 }, null), '最終貨物便で脱出する', 'null names must not throw');
  assert.equal(goalText({ type: 'switch', switch: 'sw_signal', n: 1 }, null), '信号所の制御盤を起動する');
  // 「舟で脱出」, 「門から脱出」: whatever carries somebody away is in the list of js/data/tasks.js, also on the ground a map has grown by
  for (const m of Object.values(MAPS)) for (const e of m.extracts) assert.equal(exitParticle(m.id, e.id), /(舟|船|艇|艀|便|籠|車|いかだ)$/.test(e.name) ? 'で' : 'から', m.name + '：' + e.name);
});

test('BETA 0.8: the jobs of the six traders', () => {
  const ids = new Set(), voices = {};
  for (const t of ALL_TASKS) {
    assert.ok(!ids.has(t.id), t.id + ' twice'); ids.add(t.id);
    assert.ok(TRADERS[t.giver], t.id + ': giver ' + t.giver);
    voices[t.giver] = (voices[t.giver] || 0) + 1;
    assert.ok(GOAL_TYPES.includes(t.goal.type) && isInt(t.goal.n) && t.goal.n >= 1, t.id + ': goal');
    for (const [id, n] of t.reward.items) assert.ok(ITEMS[id] && isInt(n) && n >= 1, t.id + ': reward ' + id);
    for (const r of t.requires) assert.ok(TASK_BY_ID[r] && TASK_BY_ID[r].minLevel <= t.minLevel, t.id + ' requires ' + r);
    assert.ok(t.minLevel >= 1 && t.minLevel <= CONFIG.XP.levels.length, t.id + ': minLevel');
  }
  for (const id in TRADERS) assert.ok(voices[id] >= 4, id + ' has jobs');
  for (const t of TRADER_TASKS) {
    const g = t.goal, at = 'job ' + t.id;
    assert.ok(t.name.length >= 2 && t.name.length <= 12, at + ': name');
    assert.ok(t.desc.length >= 15 && t.desc.length <= 60, at + ': desc ' + t.desc.length);
    assert.ok(goalText(g).length > 3 && goalText(g).length <= 34, at + ': ' + goalText(g));
    if (g.type === 'handover') assert.ok(g.item ? ITEMS[g.item] : Object.values(ITEMS).filter((d) => d.cat === g.cat).length >= g.n * 2, at + ': goods');
    if (g.wclass) assert.ok(WCLASS[g.wclass] || g.wclass === 'throw', at + ': wclass');
    if (g.from) assert.ok(g.from * 32 < CONFIG.VISION.range.light, at + ': can be seen from there');
    if (g.type === 'trust') assert.ok(TRADERS[g.trader] && g.n <= 4, at + ': trust');
    if (['kill', 'extract', 'unlock', 'loot_value'].includes(g.type)) assert.ok(g.map === 'any' || goalPlace(g), at + ': where');
  }
  assert.equal(goalPlace({ type: 'dex', n: 5 }), '');
  assert.equal(goalPlace({ type: 'extract', n: 1 }), '霧浜港湾地区');
  assert.equal(goalText({ type: 'kill', map: 'any', wclass: 'pistol', head: true, n: 3 }), '拳銃で敵の頭を撃って3人倒す');
  assert.equal(goalText({ type: 'handover', cat: 'elec', n: 5 }), '電子部品を5点納品する');
});

test('a line of a table becomes a definition: defaults, size, numbers, lists and marks in the picture; a typo never ships', () => {
  const base = (id, more) => ({ id, name: '品 ' + id, short: '品', desc: '説明。', ...more }), line = (id, rest) => `    ${id} | 品 ${id} | 品 | ${rest}\n`;
  const goods = table('valuable', '\n    // a remark | with a stroke\n    @ cat=hard kg=0.5\n' + line('t_a', 'ring.3 #aabbcc #112233 *moon | 120 | 2 | 説明。 |') + line('t_b', 'can|  30 | 1 | 説明。 | 2x1   kg=.25 map=port') +
    '    @ cat=doc\n' + line('t_c', 'v_docs #010203 | 5 | 1 | 説明。 | kg=1 teach=med:5:3'));
  assert.deepEqual(goods, [
    base('t_a', { value: 120, rarity: 2, icon: 'ring', iv: 3, tint: '#aabbcc', tint2: '#112233', mark: 'moon', type: 'valuable', w: 1, h: 1, weight: 0.5, cat: 'hard' }),
    base('t_b', { value: 30, rarity: 1, icon: 'can', type: 'valuable', w: 2, h: 1, weight: 0.25, cat: 'hard', map: 'port' }),
    base('t_c', { value: 5, rarity: 1, icon: 'v_docs', tint: '#010203', type: 'valuable', w: 1, h: 1, weight: 1, cat: 'doc', teach: { id: 'med', pt: 5, to: 3 } }),
  ]);
  const [part] = table('part', line('t_p', 'rail | 9 | 1 | 説明。 | slot=tac kg=0.07 fits=12g,S,long acc=-7 rec=+5 mount'), (x) => ({ mount: x.mount }));
  assert.deepEqual([part.fits, part.mod, part.mount], [['12g', 'S', 'long'], { acc: -7, rec: 5 }, 1]);
  assert.throws(() => table('junk', line('t_x', 'can | 5 | 1')), /6 columns/);
});

test('the catalogue: over 3,200 items, one name each, one code each in the 図鑑, all to be found', () => {
  const list = Object.values(ITEMS), names = new Map(), codes = new Map();
  assert.ok(list.length >= 3279, list.length + ' items');
  assert.ok(list.filter((d) => d.rarity === 6).length >= 84, 'very rare items');
  for (const d of list) {
    assert.equal(names.get(d.name), undefined, d.id + ' and ' + names.get(d.name) + ' are both called ' + d.name); names.set(d.name, d.id);
    const c = dexCode(d.id);
    assert.equal(codes.get(c), undefined, d.id + ' and ' + codes.get(c) + ' share a code'); codes.set(c, d.id);
  }
  assert.doesNotThrow(() => execFileSync(process.execPath, [fileURLToPath(new URL('../tools/catlint.mjs', import.meta.url))], { stdio: 'pipe' }), 'node tools/catlint.mjs finds problems');
  // every rarity 1..5 item has a tag the tables pick from; the 幻 ones are placed one by one
  const tagOf = (d) => (d.type === 'tool' ? 'kit' : d.type);
  for (const d of list) if (!d.issue && !d.story && d.rarity < 6) assert.ok(TAGS.includes(tagOf(d)), d.id);
  assert.equal(RARES.length, list.filter((d) => d.rarity === 6 && !d.issue && !d.story).length);
});

test('task/map cross-check (when js/data/map_port.js is loadable)', (t) => {
  const map = MAP && MAP.default;
  if (!map || !Array.isArray(map.extracts)) { t.diagnostic('map_port.js not loadable — skipped'); return; }
  const exIds = new Set(map.extracts.map((e) => e.id));
  const swIds = new Set((map.switches || []).map((s) => s.id));
  for (const tk of TASKS) {
    if (tk.goal.type === 'extract_via') assert.ok(exIds.has(tk.goal.extract), tk.id + ': map has no extract ' + tk.goal.extract);
    if (tk.goal.type === 'switch') assert.ok(swIds.has(tk.goal.switch), tk.id + ': map has no switch ' + tk.goal.switch);
  }
  for (const e of map.extracts) if (EXTRACT_NAMES[e.id] && EXTRACT_NAMES[e.id] !== e.name) t.diagnostic(`extract name drift: ${e.id} map="${e.name}" tasks="${EXTRACT_NAMES[e.id]}"`);
  for (const s of map.switches || []) if (SWITCH_NAMES[s.id] && SWITCH_NAMES[s.id] !== s.name) t.diagnostic(`switch name drift: ${s.id} map="${s.name}" tasks="${SWITCH_NAMES[s.id]}"`);
});

// ───────────────────────────── balance report ─────────────────────────────

test('balance report: average CR per container kind/tier and per faction corpse', () => {
  const N = 600;
  const fmt = (v) => Math.round(v).toLocaleString('en-US').padStart(8);
  const stats = (vals) => { const s = [...vals].sort((a, b) => a - b); return { avg: s.reduce((a, b) => a + b, 0) / s.length, p10: s[Math.floor(s.length * 0.1)], p90: s[Math.floor(s.length * 0.9)] }; };
  const lines = ['', 'BALANCE (base value CR, ' + N + ' seeds)      avg      p10      p90'];
  const avg = {};
  for (const kind of Object.keys(CONTAINERS)) {
    for (let tier = 1; tier <= 3; tier++) {
      const st = stats(Array.from({ length: N }, (_, i) => sumValue(rollContainer(kind, tier, makeRng(100000 + i * 17 + tier)))));
      avg[kind + tier] = st.avg;
      lines.push(`  ${(CONTAINERS[kind].name + ' ' + kind).padEnd(16)} t${tier}  ${fmt(st.avg)} ${fmt(st.p10)} ${fmt(st.p90)}`);
    }
  }
  for (const f of FACTIONS) {
    const st = stats(Array.from({ length: N }, (_, i) => sumValue(loadoutItems(rollLoadout(f, makeRng(200000 + i * 29))))));
    avg[f] = st.avg;
    lines.push(`  corpse ${f.padEnd(12)}      ${fmt(st.avg)} ${fmt(st.p10)} ${fmt(st.p90)}`);
  }
  for (let tier = 1; tier <= 3; tier++) {
    const v = Array.from({ length: N }, (_, i) => itemValue(rollGround(tier, makeRng(300000 + i * 3 + tier))));
    lines.push(`  ground item          t${tier}  ${fmt(stats(v).avg)}`);
  }
  // "good raid" model: a typical route of 8 containers + one stray kill; carry the best value per cell into
  // 26 cells (day pack 4×4 + chest rig 3×2 + pockets 4×1) plus the stray's gun in hand.
  const ROUTE = [['crate', 1], ['crate', 2], ['locker', 1], ['tool', 2], ['file', 2], ['locker', 2], ['body', 1], ['crate', 3]];
  const greedy = (found, cells) => {
    found.sort((a, b) => itemValue(b) / area(b) - itemValue(a) / area(a));
    let v = 0;
    for (const it of found) if (area(it) <= cells) { cells -= area(it); v += itemValue(it); }
    return v;
  };
  const haul = Array.from({ length: N }, (_, i) => {
    const R = makeRng(400000 + i);
    const found = ROUTE.flatMap(([k, tier]) => rollContainer(k, tier, R));
    const stray = rollLoadout('stray', R);
    found.push(...stray.carry);
    return itemValue(stray.primary || stray.secondary) + greedy(found, 26);
  });
  const hs = stats(haul);
  lines.push(`  good-raid model      ${fmt(hs.avg)} ${fmt(hs.p10)} ${fmt(hs.p90)}   (8-container route + 1 stray, 26 cells)`);
  const map = MAP && MAP.default;
  if (map && Array.isArray(map.rows) && Array.isArray(map.zones)) { // informational: the real map's container mix
    const tierAt = (x, y) => { let tr = 1; for (const z of map.zones) { const [zx, zy, zw, zh] = z.rect; if (x >= zx && x < zx + zw && y >= zy && y < zy + zh) tr = z.tier || 1; } return tr; };
    const list = [];
    map.rows.forEach((row, y) => { for (let x = 0; x < row.length; x++) { const k = CHAR_TO_KIND[row[x]]; if (k) list.push([k, tierAt(x, y)]); } });
    if (list.length) {
      let total = 0;
      const h8 = Array.from({ length: 200 }, (_, i) => {
        const R = makeRng(500000 + i);
        const all = list.map(([k, tier]) => rollContainer(k, tier, R));
        total += all.reduce((a, items) => a + sumValue(items), 0);
        return greedy(R.shuffle(all.slice()).slice(0, 8).flat(), 26);
      });
      lines.push(`  map ${map.id}: ${list.length} containers ≈ ${fmt(total / 200).trim()} CR per raid; 8 random ones → 26 cells ≈ ${fmt(stats(h8).avg).trim()}`);
    }
  }
  console.log(lines.join('\n'));

  const band = (k, lo, hi) => assert.ok(avg[k] >= lo && avg[k] <= hi, `${k} avg ${Math.round(avg[k])} outside ${lo}..${hi}`);
  // BETA 0.8: a safe is worth what its zone is worth; bosses carry guns with parts and armour of class 4 to 6, which cost more
  // than anything the alpha had (and wear them down: a trader pays half of these figures)
  band('crate2', 3000, 9000); band('crate3', 8000, 20000);
  band('safe1', 5000, 12000); band('safe2', 11000, 24000); band('safe3', 16000, 36000);
  for (let tier = 1; tier <= 3; tier++) band('weapon' + tier, 9000, 30000);
  band('stray', 4000, 10000); band('warden', 15000, 36000); band('boss', 140000, 280000);
  assert.ok(avg.crate1 < avg.crate2 && avg.crate2 < avg.crate3, 'crate value rises with tier');
  assert.ok(hs.avg >= 30000 && hs.avg <= 80000, 'good raid model ' + Math.round(hs.avg));
});
