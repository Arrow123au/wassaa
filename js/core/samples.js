/**
 * Recorded sound effects: banks, cue table and the rules that turn a sound name into cues (docs/SOUNDS.md).
 *
 * - A bank is one MP3 with many short recordings behind a marker click (tools/sfxpack.py). It is decoded once, at a low
 *   sample rate, and kept as 16 bit PCM: half the memory of an AudioBuffer. A recording becomes an AudioBuffer when it is
 *   played; the last few stay in a small cache.
 * - Browsers disagree on the silence in front of a decoded MP3. The marker click tells how much there is.
 * - Nothing here needs an AudioContext of its own or plays anything; js/core/audio.js does. Importing it is free of side
 *   effects, so node tests can read the tables.
 */
import { SFX_BANKS, SFX_CUES, SFX_MARK } from '../data/sfx.js';

const GL = typeof globalThis !== 'undefined' ? globalThis : {};
const has = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const CACHE_BYTES = 4e6;
const SLICE = 4e5;   // samples worked on in one go: a slow phone must not miss frames while a bank is unpacked

/** cue → { name, bank, gain (linear), jitter, bus, loop, at: [start, length, …], n, last } */
const cues = Object.create(null);
for (const k of Object.keys(SFX_CUES)) {
  const [bank, g, jitter, bus, loop, at] = SFX_CUES[k];
  cues[k] = { name: k, bank, gain: Math.pow(10, g / 20), jitter, bus, loop: !!loop, at, n: at.length / 2, last: -1 };
}
export const CUE_NAMES = Object.keys(cues);
export const BANK_NAMES = Object.keys(SFX_BANKS);
/** Banks every raid needs, in load order. The ambience of a map is loaded with the map. */
export const CORE_BANKS = BANK_NAMES.filter((b) => SFX_BANKS[b].order < 9).sort((a, b) => SFX_BANKS[a].order - SFX_BANKS[b].order);

/** bank → { state: 'loading'|'ready'|'failed', pcm: Int16Array[], sr, off (samples), scale, promise } */
const banks = Object.create(null);
const cache = new Map();
let cacheBytes = 0;

const urlOf = (file) => {
  try { return new URL('../../' + file, import.meta.url).href; } catch (e) { return file; /* not a hierarchical URL: relative to the page */ }
};

function decode(bytes, b) {
  const OAC = GL.OfflineAudioContext || GL.webkitOfflineAudioContext;
  if (!OAC) return Promise.reject(new Error('no OfflineAudioContext'));
  const run = (sr) => new Promise((done, fail) => {
    const p = new OAC(b.ch, 1, sr).decodeAudioData(bytes.slice(0), done, fail); // decoding detaches its input; Safari 14 only knows the callbacks
    if (p && p.then) p.then(done, fail);
  });
  return Promise.resolve().then(() => run(b.sr)).catch(() => run(44100)); // old browsers refuse low rates
}

async function sliced(n, f) {
  for (let i = 0; i < n; i += SLICE) { f(i, Math.min(n, i + SLICE)); await new Promise((r) => setTimeout(r, 0)); }
}

/** Decoded MP3 → 16 bit PCM and the position of the marker click. */
async function pack(buf) {
  const sr = buf.sampleRate, ch = [], pcm = [];
  for (let c = 0; c < buf.numberOfChannels; c++) ch.push(buf.getChannelData(c));
  let at = 0, pk = 0, all = 0;
  const x = ch[0], n = Math.min(x.length, Math.round(sr * 0.25));
  for (let i = 0; i < n; i++) { const a = Math.abs(x[i]); if (a > pk) { pk = a; at = i; } }
  const off = at - Math.round(SFX_MARK * sr);
  if (pk < 0.2 || Math.abs(off) > sr * 0.15) throw new Error('marker click not found');
  for (const d of ch) await sliced(d.length, (i, e) => { for (; i < e; i++) { const a = d[i] < 0 ? -d[i] : d[i]; if (a > all) all = a; } });
  const scale = Math.max(1, all), k = 32767 / scale; // MP3 overshoots a little: keep the headroom instead of clipping
  for (const d of ch) {
    const y = new Int16Array(d.length);
    await sliced(d.length, (i, e) => { for (; i < e; i++) y[i] = d[i] * k; });
    pcm.push(y);
  }
  return { pcm, sr, off, scale };
}

async function fetchBank(name) {
  const b = SFX_BANKS[name], r = await fetch(urlOf(b.file));
  if (!r.ok) throw new Error(b.file + ' ' + r.status);
  return pack(await decode(await r.arrayBuffer(), b));
}

/** Load a bank (once). Resolves to true when it can be played; one that failed is fetched again when it is asked for again. */
export function loadBank(name) {
  if (!has(SFX_BANKS, name)) return Promise.resolve(false);
  const old = banks[name];
  if (old && old.state !== 'failed') return old.promise;
  const me = banks[name] = { state: 'loading', pcm: null, sr: 0, off: 0, scale: 1, error: '', promise: null };
  me.promise = fetchBank(name).then((d) => {
    if (banks[name] !== me) return false; // dropped meanwhile
    Object.assign(me, d);
    me.state = 'ready';
    return true;
  }).catch((e) => {
    me.state = 'failed'; me.error = String(e && e.message || e);
    return false;
  });
  return me.promise;
}

/** Load several banks one after another. @returns {Promise<boolean>} all of them can be played */
export async function loadBanks(names = CORE_BANKS) {
  let ok = true;
  for (const n of names) if (!(await loadBank(n))) ok = false;
  return ok;
}

/** Forget a bank (the ambience of another map). */
export function dropBank(name) {
  if (!banks[name]) return;
  delete banks[name];
  for (const [k, e] of cache) if (e.bank === name) { cache.delete(k); cacheBytes -= e.bytes; }
}

export const bankReady = (name) => !!banks[name] && banks[name].state === 'ready';
export const cueReady = (name) => name in cues && bankReady(cues[name].bank);
/** @returns the cue of the contract with that name, or null */
export const cueOf = (name) => (has(cues, name) ? cues[name] : null);

/** Debug snapshot: which banks are there and what they cost (bytes of decoded audio). */
export function bankInfo() {
  const r = { ready: [], loading: [], failed: [], bytes: cacheBytes, errors: [] };
  for (const n of Object.keys(banks)) {
    const b = banks[n];
    r[b.state].push(n);
    if (b.pcm) for (const p of b.pcm) r.bytes += p.byteLength;
    if (b.error) r.errors.push(n + ': ' + b.error);
  }
  return r;
}

/** The next variant of a cue: never the same twice in a row. last: Map cue name → variant, one per engine. */
export function pickVariant(cue, rnd, last) {
  let i = (rnd() * cue.n) | 0;
  if (cue.n > 1 && i === last.get(cue.name)) i = (i + 1 + ((rnd() * (cue.n - 1)) | 0)) % cue.n;
  last.set(cue.name, i);
  return i;
}

/** AudioBuffer of one variant (null while the bank is missing). */
export function clip(ctx, cue, i) {
  const key = cue.name + '#' + i, hit = cache.get(key);
  if (hit) { cache.delete(key); cache.set(key, hit); return hit.buf; }
  const b = banks[cue.bank];
  if (!b || b.state !== 'ready') return null;
  const i0 = Math.max(0, Math.round(cue.at[i * 2] * b.sr) + b.off), n = Math.min(Math.round(cue.at[i * 2 + 1] * b.sr), b.pcm[0].length - i0);
  if (n < 8) return null;
  const buf = ctx.createBuffer(b.pcm.length, n, b.sr), k = b.scale / 32767, f = cue.loop ? 0 : Math.round(Math.min(n * 0.3, b.sr * 0.11));   // many recordings stop while something still rings: let them die away
  for (let c = 0; c < b.pcm.length; c++) {
    const y = buf.getChannelData(c), x = b.pcm[c];
    for (let j = 0; j < n; j++) y[j] = x[i0 + j] * k;
    for (let j = 0; j < f; j++) { const g = j / f; y[n - 1 - j] *= g * g * (3 - 2 * g); }
    if (f) y[0] = 0;
  }
  const bytes = n * 4 * b.pcm.length;
  if (bytes < CACHE_BYTES) {
    cache.set(key, { buf, bytes, bank: cue.bank });
    cacheBytes += bytes;
    for (const [q, e] of cache) { if (cacheBytes <= CACHE_BYTES) break; cache.delete(q); cacheBytes -= e.bytes; }
  }
  return buf;
}

// ---------------------------------------------------------------------------------------------
// Weapons
// ---------------------------------------------------------------------------------------------
/**
 * Sound sets. cls: class of the reload and action sounds · range: how far the shot carries (px) · mech: seconds from the
 * shot to the action being worked by hand (0 = the weapon cycles by itself) · tail: gain of the reflections
 */
export const SHOT_SETS = {
  pistol:       { cls: 'pistol',   range: 1100, mech: 0,    tail: 0.7 },
  pistol_heavy: { cls: 'pistol',   range: 1200, mech: 0,    tail: 0.8 },
  revolver:     { cls: 'revolver', range: 1250, mech: 0,    tail: 0.9 },
  smg:          { cls: 'smg',      range: 1100, mech: 0,    tail: 0.65 },
  smg_heavy:    { cls: 'smg',      range: 1150, mech: 0,    tail: 0.75 },
  shotgun:      { cls: 'shotgun',  range: 1400, mech: 0.32, tail: 1 },
  shotgun_semi: { cls: 'shotgun',  range: 1400, mech: 0,    tail: 0.95 },
  rifle_light:  { cls: 'rifle',    range: 1400, mech: 0,    tail: 0.85 },
  rifle_mid:    { cls: 'rifle',    range: 1450, mech: 0,    tail: 0.9 },
  rifle_heavy:  { cls: 'rifle',    range: 1550, mech: 0,    tail: 1 },
  dmr:          { cls: 'dmr',      range: 1700, mech: 0,    tail: 1.1 },
  sniper:       { cls: 'sniper',   range: 2000, mech: 0.42, tail: 1.25 },
  antimat:      { cls: 'sniper',   range: 2400, mech: 0.5,  tail: 1.45 },
  lmg:          { cls: 'lmg',      range: 1600, mech: 0,    tail: 0.95 },
};
const CLASS_SET = { pistol: 'pistol', smg: 'smg', shotgun: 'shotgun', rifle: 'rifle_mid', dmr: 'dmr', sniper: 'sniper', lmg: 'lmg' };

/** Sound set of a weapon definition (js/data/items.js, js/data/cat/guns.js): class, caliber and family decide. */
export function soundSetOf(d) {
  if (!d) return 'rifle_mid';
  const cal = d.caliber;
  switch (d.wclass) {
    case 'pistol': return d.fam === 'rvl' ? 'revolver' : cal === '45' || cal === '357' ? 'pistol_heavy' : 'pistol';
    case 'smg': return cal === '45' ? 'smg_heavy' : 'smg';
    case 'shotgun': return d.auto || d.rpm > 120 ? 'shotgun_semi' : 'shotgun';
    case 'rifle': return cal === '556' || cal === '545' || cal === '57' ? 'rifle_light' : cal === '762' || cal === '86' ? 'rifle_heavy' : 'rifle_mid';
    case 'sniper': return cal === '127' ? 'antimat' : 'sniper';
    default: return has(CLASS_SET, d.wclass) ? CLASS_SET[d.wclass] : 'rifle_mid';
  }
}
/** Set of a shot from the options of play(): opts.set, else the weapon class. */
export const setOf = (o) => (o && has(SHOT_SETS, o.set) ? o.set : o && has(CLASS_SET, o.wclass) ? CLASS_SET[o.wclass] : 'rifle_mid');

// ---------------------------------------------------------------------------------------------
// Names
// ---------------------------------------------------------------------------------------------
/** Containers of the maps (js/data/loot.js) → sort of sound. */
const BOX = { weapon: 'metal', med: 'locker', file: 'paper', tool: 'metal', safe: 'metal', body: 'cloth', signal: 'metal', supply: 'crate' };
/** Goods by category (js/data/cat/, docs/CATALOG.md) and the older ones by icon → sort of sound; the rest is 'small'. */
const GOODS = { tool: 'metal', hard: 'metal', ind: 'metal', build: 'metal', sea: 'metal', chem: 'glass', medsup: 'glass', cloth: 'cloth', office: 'paper', doc: 'paper', book: 'paper' };
const ICONS = { chart: 'paper', documents: 'paper', v_manifest: 'paper', prism: 'glass', vial: 'glass', ampoule: 'glass', bottle: 'glass', antidote: 'glass', syringe: 'glass',
  mallet: 'metal', axe: 'metal', toolkit: 'metal', goldbar: 'metal', can: 'metal', v_gauge: 'metal', v_flarebox: 'metal', bolts: 'metal', j_valve: 'metal', fuelcan: 'metal', lighter: 'metal',
  bandage: 'cloth', hemostat: 'cloth', medkit: 'cloth', surgkit: 'cloth', tape: 'cloth' };
const pick = (o, base, kinds, dflt) => { let k = o && o.kind; if (!kinds.includes(k) && has(BOX, k)) k = BOX[k]; return base + '.' + (kinds.includes(k) ? k : dflt); };
/** Sort of sound an item makes when it is picked up or dropped (opts.kind), from its definition. */
export function itemSoundOf(d) {
  if (!d) return 'small';
  switch (d.type) {
    case 'weapon': return 'gun';
    case 'ammo': return 'ammo';
    case 'armor': case 'backpack': case 'rig': return 'cloth';
    case 'helmet': case 'key': case 'part': case 'throw': case 'tool': return 'metal';
    default: return has(GOODS, d.cat) ? GOODS[d.cat] : has(ICONS, d.icon) ? ICONS[d.icon] : 'small';
  }
}
/** Sort of a treatment (opts.kind) from the item's `use`; with its definition also 'eat' and 'drink' (cues of their own). */
export function healSoundOf(u, d) {
  if (!u) return 'kit';
  if (d && d.type === 'food') return (d.drink ?? ((u.w || 0) > (u.e || 0))) ? 'drink' : 'eat';
  if (u.sg) return 'surgery';
  if (u.fr && !u.bl) return 'splint';
  if (u.bl || u.stopBleed) return u.heal > 30 ? 'kit' : 'bandage';
  return u.stamina || (d && (INJECT.has(d.icon) || d.id.startsWith('med_in_'))) ? 'inject' : u.w > 0 ? 'drink' : 'pills';
}
const INJECT = new Set(['syringe', 'ampoule']);
const HEAL = ['bandage', 'kit', 'pills', 'inject', 'splint', 'surgery'], SEARCH = ['crate', 'locker', 'metal', 'paper', 'cloth'];
const OPEN = ['crate', 'locker', 'metal', 'paper', 'cloth', 'safe'], ITEM = ['small', 'metal', 'cloth', 'paper', 'glass', 'ammo', 'gun'];
const WALL = { metal: 'metal', steel: 'metal', container: 'metal', wood: 'wood', crate: 'wood', water: 'water', glass: 'glass' };
const reloadCls = (o) => { const c = o && typeof o.cls === 'string' ? o.cls : SHOT_SETS[setOf(o)].cls; return cues['reload.' + c + '.out'] ? c : 'rifle'; };

/** The sound of a single round going into the gun (o: set or cls as for 'reload'). */
export function loadCue(o) { const c = 'reload.' + reloadCls(o); return c + '.shell' in cues ? c + '.shell' : c + '.in'; }

/** Names of the synth engine (SPEC §8) → cue. `kind` of the options picks the sort of container, item or treatment. */
const NAMES = {
  dry: () => 'dry', swap: () => 'swap', ricochet: () => 'ricochet', hurt: () => 'hurt', death: () => 'fall', zip: () => 'zip', siren: () => 'siren', switch: () => 'switch',
  door_unlock: () => 'door_unlock', voice_alert: () => 'radio', signal: () => 'signal', signal_lock: () => 'signal_lock', supply: () => 'supply', heartbeat: () => 'heartbeat',
  hit_flesh: () => 'hit.flesh', hit_armor: () => 'hit.armor', hit_helmet: () => 'hit.helmet',
  hit_wall: (o) => 'hit.' + (o && has(WALL, o.surface) ? WALL[o.surface] : 'concrete'),
  whiz: (o) => (o && o.heavy ? 'whiz_heavy' : 'whiz'),
  reload: (o) => 'reload.' + reloadCls(o) + '.out', reload_done: (o) => 'reload.' + reloadCls(o) + '.in',
  heal: (o) => pick(o, 'heal', HEAL, 'kit'), bandage: (o) => pick(o, 'heal', HEAL, 'bandage'),
  search: (o) => pick(o, 'search', SEARCH, 'crate'), open: (o) => pick(o, 'open', OPEN, 'crate'),
  pickup: (o) => pick(o, 'pickup', ITEM, 'small'), drop: (o) => pick(o, 'drop', ITEM, 'small'),
  extract_tick: () => 'extract_tick', extract_done: () => 'extract_done', extract_open: () => 'extract_open', kia: () => 'kia', mia: () => 'mia', survive: () => 'survive',
  ui_click: () => 'ui.click', ui_buy: () => 'ui.buy', ui_sell: () => 'ui.sell', ui_error: () => 'ui.error', ui_task: () => 'ui.task', levelup: () => 'ui.levelup',
  amb_foghorn: () => 'amb.foghorn', amb_gull: () => 'amb.gull', amb_creak: () => 'amb.creak', amb_clank: () => 'amb.clank', amb_bell: () => 'amb.bell', amb_drip: () => 'amb.drip',
};
/** Cue for a sound name (either kind). `step` takes the normalised surface and mode; `shot` and `explode` are layered by the engine. */
export function cueFor(name, o, P) {
  if (has(cues, name)) return name;
  if (name === 'step') { const c = 'step.' + P.surface + '.' + P.mode; return c in cues ? c : null; }
  if (!has(NAMES, name)) return null;
  const c = NAMES[name](o);
  return c in cues ? c : null;
}

/** Synth sound that stands in for a cue while its bank is missing: [name, options]; null = stay silent. */
export function standIn(cue) {
  const p = cue.split('.'), set = p[1];
  switch (p[0]) {
    case 'shot': return has(SHOT_SETS, set) ? ['shot', { wclass: CLASS_SET[SHOT_SETS[set].cls] ? SHOT_SETS[set].cls : 'pistol' }] : null;
    case 'explode': return ['shot', { wclass: 'shotgun', rate: 0.5 }];
    case 'step': return ['step', { surface: p[1], mode: p[2] }];
    case 'reload': return [p[2] === 'out' ? 'reload' : 'reload_done', null];
    case 'unjam': return ['reload_done', null];
    case 'jam': return ['dry', null];
    case 'whiz_heavy': case 'crack': return ['whiz', null];
    case 'fall': return ['death', null];
    case 'radio': return ['voice_alert', null];
    case 'hit': return [p[1] === 'flesh' ? 'hit_flesh' : p[1] === 'armor' || p[1] === 'plate_break' ? 'hit_armor' : p[1] === 'helmet' ? 'hit_helmet' : 'hit_wall', null];
    case 'heal': return [p[1] === 'bandage' ? 'bandage' : 'heal', null];
    case 'search': case 'open': case 'pickup': case 'drop': return [p[0], null];
    case 'ui': return [p[1] === 'levelup' || p[1] === 'rare' ? 'levelup' : ({ buy: 'ui_buy', sell: 'ui_sell', error: 'ui_error', task: 'ui_task' })[p[1]] || 'ui_click', null];
    case 'amb': return ({ foghorn: ['amb_foghorn', null], gull: ['amb_gull', null], creak: ['amb_creak', null], clank: ['amb_clank', null], bell: ['amb_bell', null], drip: ['amb_drip', null] })[p[1]] || null;
    default: return null;
  }
}

// ---------------------------------------------------------------------------------------------
// Mix and distance, by family
// ---------------------------------------------------------------------------------------------
/**
 * mix: gain of the family on top of the cue · range/r0: audible range and half-loudness distance (px) · ff: low-pass (Hz) at
 * the end of the range · send: reverb · vj: loudness jitter · group/cap: voices of that group at the same time
 */
const F = { mix: 0.5, range: 600, r0: 200, ff: 600, send: 0.08, vj: 0.08, group: 'misc', cap: 10, tau: 0.15 };
const fam = (o) => Object.assign({}, F, o);
const FAMILY = {
  shot: fam({ mix: 1, range: 1400, r0: 420, ff: 620, send: 0.05, vj: 0.05, group: 'shot', cap: 12, tau: 0.18 }),
  tail: fam({ mix: 1, range: 1400, r0: 700, ff: 900, send: 0, vj: 0.08, group: 'tail', cap: 3, tau: 0.35 }),
  mech: fam({ mix: 1, range: 260, r0: 110, ff: 1500, send: 0.02, group: 'mech', cap: 4, tau: 0.1 }),
  reload: fam({ mix: 0.75, range: 450, r0: 140, ff: 900, send: 0.04, group: 'reload', cap: 5, tau: 0.2 }),
  dry: fam({ mix: 1.2, range: 400, r0: 120, send: 0.03 }), swap: fam({ mix: 1, range: 400, r0: 120, send: 0.03 }),
  jam: fam({ mix: 1.2, range: 400, r0: 120, send: 0.03 }), unjam: fam({ mix: 0.75, range: 400, r0: 120, send: 0.03, group: 'reload', cap: 5 }),
  case: fam({ mix: 1, range: 320, r0: 120, ff: 1800, send: 0.05, vj: 0.25, group: 'case', cap: 4 }), casehull: fam({ mix: 1, range: 320, r0: 120, ff: 1800, send: 0.05, group: 'case', cap: 4 }),
  whiz: fam({ mix: 1.25, range: 380, r0: 170, ff: 2500, send: 0.04, group: 'whiz', cap: 4 }), whiz_heavy: fam({ mix: 1.25, range: 420, r0: 190, ff: 2500, send: 0.05, group: 'whiz', cap: 4 }),
  crack: fam({ mix: 1.2, range: 420, r0: 190, ff: 2500, send: 0.06, group: 'whiz', cap: 4 }), ricochet: fam({ mix: 2.6, range: 700, r0: 240, ff: 1200, send: 0.15, group: 'hit', cap: 6 }),
  explode: fam({ mix: 1, range: 3200, r0: 700, ff: 420, send: 0.1, vj: 0.04, group: 'boom', cap: 4, tau: 0.6 }), flashbang: fam({ mix: 1, range: 2200, r0: 520, ff: 500, send: 0.12, group: 'boom', cap: 4, tau: 0.4 }),
  step: fam({ mix: 0.38, range: 330, r0: 150, ff: 1800, send: 0.03, vj: 0.14, group: 'step', cap: 6, tau: 0.06 }),
  cloth: fam({ mix: 0.5, range: 160, r0: 80, send: 0, vj: 0.2, group: 'step', cap: 6 }), land: fam({ mix: 0.4, range: 400, r0: 130 }),
  hit: fam({ mix: 0.42, range: 700, r0: 220, ff: 800, send: 0.09, vj: 0.12, group: 'hit', cap: 6, tau: 0.1 }), bone: fam({ mix: 0.6, range: 300, r0: 120 }),
  fall: fam({ mix: 0.5, range: 700, r0: 220, tau: 0.3 }), hurt: fam({ mix: 0.5, range: 700, r0: 220, tau: 0.2 }), breath: fam({ mix: 1, range: 160, r0: 60, send: 0, group: 'breath', cap: 1 }), breath_hurt: fam({ mix: 1, range: 200, r0: 80, send: 0, group: 'breath', cap: 1 }),
  search: fam({ mix: 0.4, range: 450, r0: 150, group: 'search', cap: 2 }), open: fam({ mix: 0.4, range: 450, r0: 150 }), pickup: fam({ mix: 0.35, range: 350, r0: 120 }), drop: fam({ mix: 0.4, range: 400, r0: 130 }),
  heal: fam({ mix: 0.45, range: 400, r0: 120, group: 'heal', cap: 3 }), zip: fam({ mix: 0.45, range: 300, r0: 100 }), door_unlock: fam({ range: 900, r0: 280, send: 0.18 }), switch: fam({ range: 900, r0: 280, send: 0.18 }),
  lock_force: fam({ mix: 0.5, range: 600, r0: 200 }), lock_break: fam({ mix: 0.6, range: 800, r0: 240, send: 0.12 }), radio: fam({ mix: 0.6, range: 1000, r0: 300, send: 0.1 }),
  extract_open: fam({ mix: 0.6, range: 1800, r0: 500, ff: 400, send: 0.25, tau: 0.5 }), siren: fam({ mix: 0.8, range: 3200, r0: 900, ff: 400, send: 0.35, vj: 0.02, tau: 3 }), supply: fam({ mix: 0.7, range: 2600, r0: 700, ff: 350, send: 0.3, vj: 0.02, tau: 0.9 }),
  fire_loop: fam({ mix: 0.5, range: 420, r0: 130, group: 'loop' }), gas_hiss: fam({ mix: 0.8, range: 420, r0: 130, group: 'loop' }), flare: fam({ mix: 0.8, range: 500, r0: 150, group: 'loop' }), smoke_pop: fam({ mix: 0.7, range: 900, r0: 260, send: 0.15 }),
  ui: fam({ mix: 0.68, vj: 0.03, send: 0, group: 'ui', cap: 6 }), heartbeat: fam({ mix: 0.8, vj: 0, send: 0, group: 'ui', cap: 6 }), extract_tick: fam({ mix: 0.5, vj: 0, send: 0, group: 'ui', cap: 6 }),
  signal: fam({ mix: 1, vj: 0, send: 0, group: 'ui', cap: 6 }), signal_lock: fam({ mix: 1, vj: 0, send: 0, group: 'ui', cap: 6 }),
  sting: fam({ mix: 1.35, vj: 0, send: 0, group: 'sting', cap: 2, tau: 1 }),
  amb: fam({ mix: 1.7, range: 1e9, vj: 0.15, send: 0, group: 'amb', cap: 6 }),
};
FAMILY.kia = FAMILY.mia = FAMILY.survive = FAMILY.extract_done = FAMILY.sting;
/** Mix and distance rules of a cue. */
export const familyOf = (cue) => { if (cue === 'ui.levelup' || cue === 'ui.rare') return FAMILY.sting; const i = cue.indexOf('.'), f = i < 0 ? cue : cue.slice(0, i); return has(FAMILY, f) ? FAMILY[f] : F; };
