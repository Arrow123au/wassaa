// FOGLINE — checks the catalogue (js/data/cat/*.js) and its drawings. The rules are in docs/CATALOG.md.
//   node tools/catlint.mjs [guns parts_a …]   problems of these modules (default: all); exit code 1 if there are any
// Every module is loaded on its own, so a broken one never hides the problems of the others.
import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CALIBERS, WCLASS, FAMILIES, PART_SLOTS, PART_STATS } from '../js/data/gunsys.js';
import { VAULT_BY_ID } from '../js/data/vaults.js';
import { LOCK_BY_ID } from '../js/data/locks.js';
import { TRAITS } from '../js/data/traits.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MODULES = ['guns', 'parts_a', 'parts_b', 'armor', 'bags', 'meds', 'goods_a', 'goods_b', 'rare', 'tideguns', 'tideparts', 'tidegear', 'tidefield', 'tideworks', 'tidetown', 'tiderare', 'trekbook', 'trekfield', 'trekwear', 'trekguns', 'trekparts', 'atoll', 'capedive', 'shore', 'quay', 'coastmounts', 'coastkit', 'coastcases', 'coastmarks', 'coastwinter', 'soundings',
  'dawn', 'dawncharm', 'dawngear', 'dawnslip', 'dawnbounty', 'dawncase', 'dawnpage', 'dawnguns', 'dawnparts', 'dawnfield', 'dawngoods'];
export const GOODS = ['elec', 'tool', 'hard', 'ind', 'chem', 'build', 'house', 'cloth', 'office', 'medsup', 'jewel', 'art', 'doc', 'coll', 'toy', 'sport', 'souv', 'sea', 'book'];
export const BUFFS = ['stam', 'run', 'aim', 'carry', 'reg', 'res', 'hear', 'sight', 'nv', 'fog', 'search', 'quiet', 'thirst', 'hunger', 'med', 'blast', 'clot', 'swap', 'toss'];
/** … and those that only clothes and お守り have */
export const WORN = [...BUFFS, 'rain', 'metal', 'mist', 'first', 'still', 'grit', 'jam', 'plate', 'pry', 'purse', 'way', 'learn'];
const MATS = ['aramid', 'poly', 'steel', 'alu', 'ceramic', 'titan', 'comp'];
const COVER = ['belly', 'arms', 'legs', 'neck'];
/** value range in CR per rarity (index = rarity); guns, armour, bags and keys may cost more */
export const PRICE = [null, [20, 3000], [80, 9000], [300, 24000], [1200, 60000], [6000, 180000], [90000, 1200000], [1200000, 2400000], [3600000, 5400000]];

// Real makers, brands and names from other games have no place here. Lower case, matched anywhere in the texts.
const BANNED = ['glock', 'グロック', 'colt', 'コルト', 'beretta', 'ベレッタ', 'sig sauer', 'heckler', 'h&k', 'kalashnikov', 'カラシニコフ', 'ak-47', 'ak47', 'akm', 'ak74', 'm4a1', 'm16', 'mp5', 'mp7', 'p90', 'uzi', 'ウージー', 'remington', 'レミントン', 'mossberg', 'モスバーグ', 'winchester', 'ウィンチェスター', 'magpul', 'マグプル', 'eotech', 'aimpoint', 'エイムポイント', 'surefire', 'シュアファイア', 'picatinny', 'ピカティニー', 'keymod', 'm-lok', 'mlok', 'desert eagle', 'デザートイーグル', 'barrett', 'バレット', 'dragunov', 'ドラグノフ', 'mosin', 'モシン', 'saiga', 'サイガ', 'vector', 'fn scar', 'scar-', 'hk416', 'tarkov', 'タルコフ', 'スカブ', 'scav', 'usec', 'bear', 'コーラ', 'coca', 'pepsi', 'ペプシ', 'カップヌードル', '日清', '味の素', 'ポカリ', 'カロリーメイト', 'ソニー', 'sony', 'nintendo', '任天堂', 'ゲームボーイ', 'apple', 'iphone', 'アンドロイド', 'バンドエイド', 'ロレックス', 'rolex', 'ガンダム', 'ポケモン', 'ドラえもん', 'ハローキティ', 'レゴ', 'lego', 'ルービック', 'zippo', 'ジッポ', 'ウォークマン', 'セロテープ', 'マジックテープ', 'タッパー', 'ホッチキス', 'シャープペン', 'サランラップ', 'クレラップ', 'ガムテープ®', '発煙筒', 'ランナー', 'モルヒネ', 'ヘロイン', '覚醒剤', '覚せい剤', 'コカイン', '大麻'];

const isInt = Number.isInteger, isNum = (v) => typeof v === 'number' && Number.isFinite(v);
const isColor = (v) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v);
const within = (v, a, b) => isNum(v) && v >= a && v <= b;

/** Canvas stand-in: counts paints and rejects NaN coordinates. */
export function stubCtx() {
  const n = { paints: 0 }, gradient = () => ({ addColorStop() {} });
  const own = {
    fill() { n.paints++; }, stroke() { n.paints++; }, createLinearGradient: gradient, createRadialGradient: gradient,
    measureText: () => ({ width: 10 }), getTransform: () => ({ a: 2, b: 0, c: 0, d: 2, e: 0, f: 0 }),
  };
  const call = (k) => (...a) => { if (!a.every((v) => typeof v !== 'number' || Number.isFinite(v))) throw new Error(k + '(' + a.join() + ')'); };
  return [new Proxy(own, { get: (o, k) => (k in o ? o[k] : call(String(k))), set: () => true }), n];
}

/** nv: % more sight at night (parts work along the barrel only, so they begin lower), lamp: strength 1-3, heat: tiles. */
const checkNight = (d, bad, lo) => {
  if (d.nv !== undefined && !(isInt(d.nv) && within(d.nv, lo, 50))) bad('nv ' + lo + '-50 %');
  if (d.lamp !== undefined && ![1, 2, 3].includes(d.lamp)) bad('lamp 1, 2 or 3');
  if (d.heat !== undefined && !within(d.heat, 4, 16)) bad('heat 4-16 tiles');
};
const checkBuffs = (list, bad) => { for (const b of list || []) { if (!BUFFS.includes(b.id)) bad('unknown buff ' + b.id); if (!isNum(b.v) || !b.v || Math.abs(b.v) > 100) bad('buff ' + b.id + ': value'); if (!within(b.s, 10, 600)) bad('buff ' + b.id + ': 10-600 s'); } };

/** What worn gear does (fx=): known effects, one to three of them, none so strong that it alone decides a raid. */
const checkWorn = (d, bad) => {
  const l = Object.entries(d.fx || {});
  if (l.length > 3) bad('fx: at most three effects');
  for (const [k, v] of l) { if (!WORN.includes(k)) bad('fx: unknown effect ' + k); if (!isInt(v) || !v || Math.abs(v) > (k === 'reg' ? 6 : k === 'carry' ? 12 : k === 'run' ? 8 : k === 'purse' ? 8 : k === 'way' ? 80 : 40)) bad('fx: ' + k + ':' + v + ' is out of range'); }
};

/** Checks of one definition by type; bad(message) reports. */
const TYPE = {
  weapon(d, bad) {
    const c = WCLASS[d.wclass];
    if (!FAMILIES[d.fam]) return bad('fam ' + d.fam);
    if (FAMILIES[d.fam].cls !== d.wclass && !['smg', 'rifle', 'pistol', 'dmr', 'lmg', 'shotgun', 'sniper'].includes(d.wclass)) bad('class');
    if (!within(d.mag, 1, 150) || !isInt(d.mag)) bad('mag');
    if (!within(d.rpm, 20, 1300)) bad('rpm');
    if (d.tr !== undefined && !Object.hasOwn(TRAITS, d.tr)) bad('no such trait: tr=' + d.tr);
    if (d.tr && TRAITS[d.tr].auto && !d.auto) bad('the trait ' + d.tr + ' needs an automatic weapon');
    if (!within(d.spread, 0.15, 13) || !within(d.kick, 0.05, 1) || !within(d.dmgMul, 0.55, 1.8) || !within(d.rel, 0.5, 1.7)) bad('stats out of range: spread ' + d.spread + ' kick ' + d.kick + ' dmg ' + d.dmgMul + ' rel ' + d.rel);
    if (d.rarity < 6 && !within(d.value, c.price[0] * 0.8, c.price[1] * 1.25)) bad('value ' + d.value + ' outside ' + c.price + ' of the class');
    if (d.wclass !== 'pistol' && d.w * d.h < 5) bad('a long gun takes at least 3x2 or 5x1 cells');
    checkNight(d, bad, 5);
  },
  ammo(d, bad) {
    if (!within(d.dmg, 5, 190) || !within(d.pen, 0, 75) || !within(d.armorDmg, 0, 1)) bad('dmg/pen/ad');
    if (!within(d.stack, 5, 120) || d.w * d.h !== 1) bad('stack / size');
    if (!isColor(d.tracer)) bad('tr');
    for (const k of ['acc', 'rec', 'noi', 'spd', 'frag']) if (d[k] !== undefined && !within(d[k], -60, 60)) bad(k);
    if (d.jam !== undefined && !within(d.jam, -90, 400)) bad('jam');
  },
  part(d, bad) {
    if (!PART_SLOTS[d.slot]) return bad('slot ' + d.slot);
    if (!d.fits.length) bad('fits');
    const ok = { mz: ['S', 'M', 'L', 'X', 'G'], st: ['hand', 'long'], tac: ['hand', 'long'], grp: ['hand', 'long'], brl: Object.keys(FAMILIES), mag: Object.keys(FAMILIES), stk: ['A', 'B', 'C', 'D', 'E'], inr: Object.keys(WCLASS) }[d.slot];
    for (const f of d.fits) if (!ok.includes(f)) bad('fits ' + f + ' is no socket of ' + d.slot);
    const m = Object.entries(d.mod);
    for (const [k, v] of m) if (!PART_STATS[k] || !within(v, -75, 60) || !v) bad('mod ' + k + '=' + v);
    if (d.slot === 'mag' ? !within(d.mag, 2, 200) : d.mag !== undefined) bad('mag= belongs to magazines, and every magazine has one');
    if (!m.length && !d.zoom && !d.lamp && !d.laser && !d.mag) bad('a part has to change something');
    if (d.zoom !== undefined && !within(d.zoom, 1, 2.2)) bad('zoom 1-2.2');
    if ((d.nv || d.heat) && d.slot !== 'st') bad('nv and heat belong to sights');
    if (d.lamp && d.slot !== 'tac') bad('lamp belongs to slot tac');
    checkNight(d, bad, 5);
    if (d.w * d.h > 6) bad('size');
  },
  armor(d, bad) {
    if (!within(d.tier, 1, 6) || !within(d.dur, 15, 160) || !within(d.speedMul, 0.7, 1)) bad('tier/dur/spd');
    if (!MATS.includes(d.mat)) bad('mat ' + d.mat);
    for (const c of d.cov) if (!COVER.includes(c)) bad('cov ' + c);
    checkWorn(d, bad);
  },
  helmet(d, bad) {
    if (!within(d.tier, 1, 6) || !within(d.dur, 8, 90) || !within(d.speedMul, 0.85, 1)) bad('tier/dur/spd');
    if (!MATS.includes(d.mat)) bad('mat ' + d.mat);
    for (const k of ['hear', 'sight']) if (d[k] !== undefined && !within(d[k], -50, 30)) bad(k);
    checkNight(d, bad, 15);
    checkWorn(d, bad);
  },
  aux(d, bad) {
    const k = ['hear', 'sight', 'nv', 'fog', 'heat', 'flash', 'aim'].filter((x) => d[x] !== undefined);
    if (!k.length && !d.fx) bad('auxiliary gear has to do something');
    checkWorn(d, bad);
    for (const x of ['hear', 'sight', 'fog', 'flash', 'aim']) if (d[x] !== undefined && !within(d[x], -40, 80)) bad(x);
    checkNight(d, bad, 15);
  },
  rig(d, bad) { TYPE.bag(d, bad, 24); if (d.tier && (!within(d.tier, 1, 6) || !within(d.dur, 15, 140) || !MATS.includes(d.mat))) bad('tier/dur/mat'); },
  backpack(d, bad) { TYPE.bag(d, bad, d.dawn ? 56 : 48); if (d.load !== undefined && !within(d.load, -40, 0)) bad('load'); },
  bag(d, bad, max) {
    if (!Array.isArray(d.grid) || d.grid.length !== 2 || !d.grid.every((v) => isInt(v) && v > 0 && v <= 8)) return bad('grid');
    if (d.grid[0] * d.grid[1] > max) bad('grid larger than ' + max);
    if (d.grid[0] * d.grid[1] <= d.w * d.h) bad('a bag must hold more than it takes');
    if (!within(d.speedMul, 0.8, 1)) bad('spd');
    checkWorn(d, bad);
  },
  med(d, bad) {
    const u = d.use;
    if (!within(u.time, 0.5, 14)) bad('t');
    if (!within(d.uses, 1, 10)) bad('n');
    if (!(u.heal || u.bl || u.fr || u.sg || u.pk || u.stamina || u.b || u.w || u.e)) bad('a medicine has to do something');
    if (d.uses > 1 && !d.desc.includes(d.uses + '回使える')) bad('desc must say 「' + d.uses + '回使える」');
    checkBuffs(u.b, bad); checkBuffs(u.a, bad);
  },
  food(d, bad) {
    const u = d.use;
    if (!within(u.time, 1, 12)) bad('t');
    if (!(u.w || u.e)) bad('food gives water (w) or energy (e)');
    for (const k of ['w', 'e']) if (u[k] !== undefined && !within(u[k], -40, 100)) bad(k);
    if (d.uses > 1 && !d.desc.includes(d.uses + '回')) bad('desc must say 「' + d.uses + '回…」');
    checkBuffs(u.b, bad); checkBuffs(u.a, bad);
  },
  throw(d, bad) {
    if (!['frag', 'smoke', 'flash', 'fire', 'decoy', 'gas', 'flare'].includes(d.kind)) bad('kind');
    if (!within(d.rad, 1, d.kind === 'decoy' ? 13 : 9) || !within(d.thr, 4, 18) || !within(d.fuse, 0.2, 8)) bad('rad/thr/fuse');
  },
  tool(d, bad) { if (!d.fix && !d.pick) bad('a tool repairs (fix=armor|gun) or opens locks (pick=1)'); if (d.uses > 1 && !d.desc.includes(d.uses + '回使える')) bad('desc must say 「' + d.uses + '回使える」'); },
  key(d, bad) {
    if (d.vault) {
      const v = VAULT_BY_ID[d.vault];
      if (!v || v.key !== d.id || !d.story || d.entry || d.lock || d.uses !== v.uses || d.rarity !== v.grade + 2) bad('wrong floating vault');
      return;
    }
    if (!LOCK_BY_ID[d.lock] && d.lock !== 'any' && !(d.entry === 'atoll' && !d.lock && d.story && d.id === 'key_atoll')) bad('lock ' + d.lock); if (!within(d.uses, 1, 40)) bad('n'); },
  valuable(d, bad) { if (!GOODS.includes(d.cat)) bad('cat ' + d.cat); },
  junk(d, bad) { if (!GOODS.includes(d.cat)) bad('cat ' + d.cat); },
  charm(d, bad) { if (!d.fx || d.w * d.h !== 1) bad('a charm has effects (fx) and takes one cell'); checkWorn(d, bad); },
  slip(d, bad) { if (d.w * d.h !== 1) bad('a slip takes one cell'); },
};

const imp = async (rel) => { try { return [await import(pathToFileURL(path.join(root, rel)).href), null]; } catch (e) { return [null, e]; } };

export async function lint(only) {
  const problems = [];
  const say = (mod, id, msg) => problems.push(`${mod}: ${id}: ${msg}`);
  const kit = (await imp('js/render/iconkit.js'))[0];
  await imp('js/render/plates.js');
  const all = [];
  for (const m of MODULES) {
    const [data, e1] = await imp(`js/data/cat/${m}.js`);
    const [, e2] = await imp(`js/render/ico_${m}.js`);
    if (only.includes(m)) { if (e1) say(m, 'data', e1.message); if (e2) say(m, 'drawings', e2.stack.split('\n').slice(0, 2).join(' ')); }
    for (const d of (data && data.default) || []) all.push([m, d]);
  }
  for (const f of readdirSync(path.join(root, 'js/data/cat'))) if (f !== 'row.js' && !MODULES.includes(f.replace(/\.js$/, ''))) say(f, 'file', 'not in MODULES of tools/catlint.mjs, so nothing in it would be checked');
  for (const m of only) if (!MODULES.includes(m)) say(m, 'module', 'not in MODULES of tools/catlint.mjs');
  const old = (await imp('js/data/items.js'))[0];
  const cat = new Set(all.map(([, d]) => d.id));
  for (const d of Object.values((old && old.ITEMS) || {})) if (!cat.has(d.id)) all.unshift(['items', d]);
  const seen = { id: new Map(), name: new Map(), pic: new Map(), lock: new Map() };
  const once = (kind, key, m, d) => { const s = seen[kind]; if (s.has(key) && only.includes(m)) say(m, d.id, `same ${kind} as ${s.get(key)}: ${key}`); s.set(key, d.id); };
  for (const [m, d] of all) {
    once('id', d.id, m, d); once('name', d.name, m, d);
    const o = kit.iconOpts(d);
    once('pic', [d.icon, d.w, d.h, o.tint, o.tint2, o.v, o.mark, o.caliber, o.variant].join('|'), m, d);
    if (d.lock) once('lock', d.lock, m, d);
    if (!only.includes(m)) continue;
    const bad = (msg) => say(m, d.id, msg);
    if (!/^[a-z][a-z0-9_]{2,23}$/.test(d.id)) bad('id');
    if (!d.name || d.name.length < 2 || d.name.length > 16) bad('name must have 2-16 characters: ' + d.name);
    const vis = [...d.short].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? 0.55 : 1), 0);
    if (!d.short || d.short.length > 6 || vis > (Math.min(d.w, d.h) === 1 ? 4 : 6)) bad('short too wide for ' + d.w + 'x' + d.h + ': ' + d.short);
    if (d.type === 'ammo') {   // the cell shows the name without the calibre, which stands in the drawing (cellLabel() in js/ui/invgrid.js)
      if ([...d.short.replace(/^[\d.]+(?![\d.\u53f7])/, '')].reduce((a, c) => a + (/[\x20-\x7e]/.test(c) ? 0.55 : 1), 0) > 3) bad('the cell of a round has room for three full-width letters: ' + d.short);
      const s = kit.D[d.icon] || {}, R = new kit.Rec(s.w || 100, s.h || 100, 0.4, 2.5, kit.LX, kit.LY, 40, o), cal = /^[\d.]+/.exec(d.name);
      if (s.draw) s.draw(R, R.W, R.H, o);
      if (!cal || !R.ops.some((x) => x.k === kit.K_TEXT && String(x.str).startsWith(cal[0]))) bad('the drawing does not write the calibre: ' + d.icon);
    }
    if (!isInt(d.w) || !isInt(d.h) || d.w < 1 || d.h < 1 || d.w > 6 || d.h > 5) bad('size');
    if (!within(d.weight, 0.001, 25)) bad('kg');
    const relic = m === 'atoll' && d.map === 'atoll' && ['armor', 'helmet', 'rig', 'backpack'].includes(d.type);
    const treasure = m === 'shore' && d.shore && d.type === 'valuable' && !d.map;
    if (!isInt(d.rarity) || (d.dawn ? m !== 'dawn' || d.rarity !== 8 : relic || treasure ? d.rarity !== 7 : d.rarity < 1 || d.rarity > 6)) { bad('rarity'); continue; }
    if (!isInt(d.value) || d.value < 1) bad('value');
    else if (!['weapon', 'ammo', 'armor', 'helmet', 'rig', 'backpack', 'key', 'aux', 'part'].includes(d.type) && !within(d.value, ...PRICE[d.rarity])) bad(`value ${d.value} does not suit rarity ${d.rarity} (${PRICE[d.rarity]})`);
    if (d.desc.length < 8 || d.desc.length > 60 || !/[。！？」]$/.test(d.desc) || !/[\u3040-\u30ff\u4e00-\u9fff]/.test(d.desc)) bad('desc must be one Japanese line of 8-60 characters that ends with 。 (' + d.desc.length + ')');
    const text = (d.name + ' ' + d.short + ' ' + d.desc).toLowerCase();
    for (const b of BANNED) if (text.includes(b)) bad('names something real or forbidden: ' + b);
    for (const k of ['tint', 'tint2']) if (d[k] !== undefined && !isColor(d[k])) bad(k + ' ' + d[k]);
    if (d.map && !relic && !['port', 'refinery', 'shipyard', 'cape'].includes(d.map)) bad('map ' + d.map);
    TYPE[d.type](d, bad);
    if (!kit.D[d.icon]) { bad('no drawing for form ' + d.icon); continue; }
    if (d.iv && d.iv >= kit.formV(d.icon)) bad(`form ${d.icon} has ${kit.formV(d.icon)} variants, not .${d.iv}`);
    if (d.mark && !kit.EMBLEMS[d.mark] && [...d.mark].length > 4) bad('mark is neither an emblem nor up to 4 characters: ' + d.mark);
    try {
      const [ctx, n] = stubCtx();
      kit.drawIcon(ctx, d.icon, 0, 0, d.w * 40, d.h * 40, { ...o, strict: true });
      if (n.paints < 8) bad('the drawing is too plain: ' + n.paints + ' paint calls');
      if (n.paints > (d.w * d.h <= 2 ? 70 : 130)) bad('the drawing is too expensive: ' + n.paints + ' paint calls');
    } catch (e) { bad('drawing ' + d.icon + ' fails: ' + e.message); }
  }
  return { problems, count: Object.fromEntries(only.map((m) => [m, all.filter(([x]) => x === m).length])), all };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const only = process.argv.slice(2).filter((a) => a[0] !== '-');
  const { problems, count, all } = await lint(only.length ? only : MODULES);
  for (const p of problems.slice(0, 80)) console.log(p);
  if (problems.length > 80) console.log(`… and ${problems.length - 80} more`);
  const mine = all.filter(([m]) => m in count).map(([, d]) => d);
  const by = {}; for (const d of mine) { const k = d.type + (d.slot && d.type === 'part' ? ':' + d.slot : d.wclass ? ':' + d.wclass : d.cat ? ':' + d.cat : ''); by[k] = (by[k] || 0) + 1; }
  console.log(JSON.stringify(count), JSON.stringify(by));
  console.log(problems.length ? `FAIL ${problems.length} problems` : `PASS ${mine.length} items`);
  process.exitCode = problems.length ? 1 : 0;
}
