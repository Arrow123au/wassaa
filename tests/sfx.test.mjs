// The recorded sounds: the generated table against the banks on disk, the names the game uses, the licences. How they sound is
// checked in a browser by tools/audiocheck.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { SFX_BANKS, SFX_CUES, SFX_MARK } from '../js/data/sfx.js';
import { Audio, CUE_NAMES, EXTRA_SOUNDS, SHOT_SETS, SOUND_NAMES, loadBanks, renderCue, soundSetOf } from '../js/core/audio.js';
import { CORE_BANKS, cueFor, cueOf, cueReady, familyOf, itemSoundOf, healSoundOf, pickVariant } from '../js/core/samples.js';
import { ITEMS } from '../js/data/items.js';

const root = new URL('../', import.meta.url);
const SETS = ['pistol', 'pistol_heavy', 'revolver', 'smg', 'smg_heavy', 'shotgun', 'shotgun_semi', 'rifle_light', 'rifle_mid', 'rifle_heavy', 'dmr', 'sniper', 'antimat', 'lmg'];
const SURFACES = ['grass', 'asphalt', 'concrete', 'gravel', 'indoor', 'metal', 'water'];
const X = (a, b) => a.flatMap((p) => b.map((q) => p + '.' + q));

test('the banks on disk are the ones in the table and stay small', () => {
  let all = 0, first = 0;
  for (const [name, b] of Object.entries(SFX_BANKS)) {
    const size = statSync(new URL(b.file, root)).size;
    assert.equal(size, b.bytes, name);
    all += size;
    if (['guns', 'foley', 'ui'].includes(name)) first += size;
    assert.ok(b.sr <= 44100 && b.dur > 1, name);
  }
  assert.ok(all <= 6e6, 'all ' + all);
  assert.ok(first <= 3.2e6, 'guns + foley + ui ' + first);
  assert.deepEqual(readdirSync(new URL('assets/sfx/', root)).filter((f) => f.endsWith('.mp3')).sort(), Object.values(SFX_BANKS).map((b) => b.file.split('/').pop()).sort());
  assert.deepEqual(CORE_BANKS.slice(0, 3).sort(), ['foley', 'guns', 'ui'], 'needed first');
});

test('every cue lies inside its bank and none overlap', () => {
  const at = {};
  for (const name of CUE_NAMES) {
    const c = cueOf(name), b = SFX_BANKS[c.bank];
    assert.ok(b, name + ' bank');
    assert.ok(c.n >= 1 && c.at.length === c.n * 2, name);
    for (let i = 0; i < c.n; i++) (at[c.bank] ??= []).push([c.at[i * 2], c.at[i * 2 + 1], name]);
  }
  for (const [bank, list] of Object.entries(at)) {
    list.sort((p, q) => p[0] - q[0]);
    let end = SFX_MARK;
    for (const [t, d, name] of list) { assert.ok(t >= end && d > 0, bank + ' ' + name + ' at ' + t); end = t + d; }
    assert.ok(end <= SFX_BANKS[bank].dur, bank + ' ends at ' + end);
  }
  assert.equal(CUE_NAMES.length, Object.keys(SFX_CUES).length);
});

test('every cue the game relies on exists, with enough variants', () => {
  const need = [...X(SETS.map((s) => 'shot.' + s), ['near', 'mid', 'far', 'sup']), ...X(['tail'], ['open', 'indoor']), ...X(['mech'], ['pistol', 'smg', 'shotgun', 'rifle', 'dmr', 'sniper', 'lmg']),
    'dry', 'swap', 'jam', 'unjam', ...X(['case'], ['concrete', 'metal', 'soft']), 'casehull', 'whiz', 'whiz_heavy', 'crack', 'ricochet', ...X(['explode'], ['near', 'mid', 'far']), 'flashbang',
    ...X(SURFACES.map((s) => 'step.' + s), ['sneak', 'walk', 'sprint']), 'cloth', 'land', ...X(['hit'], ['flesh', 'armor', 'plate_break', 'helmet', 'concrete', 'metal', 'wood', 'water', 'glass']),
    'bone', 'fall', 'hurt', 'breath', 'breath_hurt', 'heartbeat', ...X(['heal'], ['bandage', 'kit', 'pills', 'inject', 'splint', 'surgery']), 'eat', 'drink',
    ...X(['search'], ['crate', 'locker', 'metal', 'paper', 'cloth']), ...X(['open'], ['crate', 'locker', 'metal', 'paper', 'cloth', 'safe']), 'lock_force', 'lock_break', 'key_turn', 'door_unlock', 'switch',
    ...X(['pickup', 'drop'], ['small', 'metal', 'cloth', 'paper', 'glass', 'ammo', 'gun']), 'zip', 'pin', 'throw', 'bounce', 'smoke_pop', 'fire_loop', 'gas_hiss', 'flare', 'siren', 'radio', 'signal', 'signal_lock', 'supply',
    ...X(['ui'], ['click', 'tab', 'buy', 'sell', 'error', 'task', 'equip', 'craft', 'repair', 'levelup', 'rare']), 'extract_tick', 'extract_done', 'extract_open', 'kia', 'mia', 'survive',
    ...X(['amb'], ['port', 'refinery', 'shipyard', 'indoor', 'tide', 'foghorn', 'gull', 'creak', 'clank', 'bell', 'drip', 'gust', 'pipe', 'thunder', 'distant_shots'])];
  assert.deepEqual(need.filter((n) => !cueOf(n)), []);
  for (const n of CUE_NAMES) if (/^shot\./.test(n)) assert.ok(cueOf(n).n >= 3, n + ' ' + cueOf(n).n);
  for (const s of SURFACES) for (const m of ['walk', 'sprint']) assert.ok(cueOf('step.' + s + '.' + m).n >= 6, s + ' ' + m);
  for (const n of ['amb.port', 'amb.refinery', 'amb.shipyard', 'amb.indoor', 'amb.tide', 'fire_loop']) assert.ok(cueOf(n).loop, n + ' loops');
});

test('every old sound name leads to a recording', () => {
  for (const n of [...SOUND_NAMES, ...EXTRA_SOUNDS]) {
    if (n === 'shot') continue;   // built from layers: near / mid / far, tail, action
    const c = cueFor(n, {}, { surface: 'concrete', mode: 'walk' });
    assert.ok(c && (cueOf(c) || cueOf(c + '.near')), n + ' → ' + c);
  }
  for (const n of CUE_NAMES) assert.ok(familyOf(n).mix > 0, n);
});

test('every weapon has a sound set, every item a sort of sound', () => {
  assert.deepEqual(Object.keys(SHOT_SETS).sort(), [...SETS].sort());
  const used = new Set();
  for (const d of Object.values(ITEMS)) {
    if (d.type === 'weapon') { const s = soundSetOf(d); assert.ok(SETS.includes(s), d.id + ' ' + s); used.add(s); }
    assert.ok(cueOf('pickup.' + itemSoundOf(d)) && cueOf('drop.' + itemSoundOf(d)), d.id);
    if (d.use) assert.ok(cueOf('heal.' + healSoundOf(d.use)), d.id);
  }
  assert.ok(used.size >= 5, [...used].join(' '));
  assert.ok(SETS.includes(soundSetOf(null)) && SETS.includes(soundSetOf({})));
});

test('a variant is never played twice in a row', () => {
  const last = new Map(), cue = cueOf('shot.smg.near');
  let prev = -1, r = 7;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, seen = new Set();
  for (let i = 0; i < 300; i++) { const v = pickVariant(cue, rnd, last); assert.notEqual(v, prev); assert.ok(v >= 0 && v < cue.n); seen.add(prev = v); }
  assert.equal(seen.size, cue.n);
});

test('all recordings are public domain and listed', () => {
  const credits = readFileSync(new URL('assets/sfx/CREDITS.txt', root), 'utf8').split('\n').filter((l) => l.includes('https://') && l.includes(' - '));
  assert.ok(credits.length > 50);
  for (const l of credits) assert.match(l, / - (CC0 1\.0|Public domain[^-]*) - https:\/\//i);
  const doc = readFileSync(new URL('docs/SOUNDS.md', root), 'utf8');
  for (const l of credits) assert.ok(doc.includes(l.slice(l.lastIndexOf('https://'))), l);
});

test('without Web Audio nothing throws', async () => {
  assert.equal(await loadBanks(), false);
  assert.equal(cueReady('dry'), false);
  assert.equal(renderCue('dry'), null);
  Audio.play('shot', { set: 'sniper', sup: true, indoor: true });
  Audio.play('hit.glass');
  assert.ok(!Audio.loop('k', 'fire_loop'));
  Audio.setIndoor(true); Audio.setIndoor(false); Audio.setTide(1); Audio.setTide(0);
});

test('every sound the code asks for by name exists', () => {
  const files = ['js/main.js', 'js/raid/present.js', ...['invui', 'screens', 'hubparts', 'hideoutui', 'signals', 'hud', 'coach'].map((f) => 'js/ui/' + f + '.js')];
  const seen = new Set();
  for (const f of files) {
    const s = readFileSync(new URL(f, root), 'utf8');
    for (const m of s.matchAll(/(?:\bsfx|\bplay)\(([^;{]*)/g)) for (const q of m[1].matchAll(/'([a-z][a-z0-9_.]*)'/g)) if (/[_.]|^(shot|step|swap|dry|zip|open|search|pickup|drop|switch|reload|heal|bandage|whiz|hurt|death|siren|supply|signal|levelup|survive|kia|mia|explode)$/.test(q[1])) seen.add(q[1]);
  }
  assert.ok(seen.size > 30, [...seen].join(' '));
  assert.deepEqual([...seen].filter((n) => n !== 'shot' && !cueFor(n, {}, { surface: 'concrete', mode: 'walk' })), []);
});

test('items sound like what they are made of', () => {
  const k = (id) => itemSoundOf(ITEMS[id]);
  assert.deepEqual(['v_docs', 'v_whisky', 'v_goldbar', 'bandage', 'vest_plate', 'key_vault', 'v_watch', 'smg_tern'].map(k), ['paper', 'glass', 'metal', 'cloth', 'cloth', 'metal', 'small', 'gun']);
  assert.equal(itemSoundOf({ type: 'valuable', cat: 'chem' }), 'glass');
  assert.equal(itemSoundOf({ type: 'valuable', cat: 'constructor', icon: '__proto__' }), 'small');
  for (const c of ['crate', 'weapon', 'med', 'file', 'tool', 'safe', 'locker', 'body', 'signal', 'supply']) for (const n of ['open', 'search']) assert.ok(cueOf(cueFor(n, { kind: c }, {})), n + ' ' + c);
  assert.equal(cueFor('open', { kind: 'safe' }, {}), 'open.safe');
  assert.equal(cueFor('search', { kind: 'file' }, {}), 'search.paper');
});

test('events of a raid reach the right sounds', async () => {
  const { G } = await import('../js/core/state.js'), { emit } = await import('../js/core/events.js'), { initPresent } = await import('../js/raid/present.js');
  const log = [], stopped = [], keep = { play: Audio.play, stop: Audio.stop, loop: Audio.loop, raid: G.raid };
  Audio.play = (n, o = {}) => { log.push([n, o]); return true; };
  Audio.stop = (g) => stopped.push(g);
  Audio.loop = (key, n) => { stopped.push(key + ':' + n); return false; };
  const gun = (id) => ({ weaponDef: () => ITEMS[id], reload: null });
  const me = { kind: 'player', x: 100, y: 100, ...gun('smg_tern') }, foe = { kind: 'ai', x: 300, y: 100, ...gun('dmr_heron') };
  if (!ITEMS.dmr_heron) foe.weaponDef = () => Object.values(ITEMS).find((d) => d.wclass === 'dmr');
  G.raid = { player: me, los: () => true, map: { isIndoor: (tx) => tx > 6 } };
  const of = (type, data) => { log.length = 0; emit(type, data); return log.map(([n, o]) => (o.kind ? n + ':' + o.kind : n)); };
  try {
    initPresent();
    emit('shot', { a: me, x: 100, y: 100, ang: 0, wclass: 'smg' });
    assert.deepEqual([log[0][0], log[0][1].set, log[0][1].sup, log[0][1].indoor], ['shot', 'smg', true, false]);
    log.length = 0; emit('shot', { a: foe, x: 300, y: 100, ang: 0, wclass: 'dmr' });
    assert.deepEqual([log[0][1].set, log[0][1].sup, log[0][1].indoor, log[0][1].x], ['dmr', false, true, 300]);
    log.length = 0; emit('whiz', { x: 90, y: 90, from: foe });
    assert.equal(log[0][1].heavy, true, 'a heavy round passes');
    const c = { x: 100, y: 100, kind: 'file', searched: false };
    assert.deepEqual(of('open', { c }), ['open:file']);
    assert.deepEqual(of('loot_open', { target: { type: 'container', obj: c } }), ['search:file']);
    assert.deepEqual(of('loot_open', { target: { type: 'corpse' } }), ['open.cloth']);
    assert.deepEqual(of('search', { c, done: false, it: { id: 'v_docs', u: 'a1' } }), ['pickup:paper', 'search:file']);
    assert.deepEqual(of('search', { c, done: true, it: { id: 'v_docs', u: 'a2' } }), ['pickup:paper']);
    emit('loot_close', {}); assert.ok(stopped.includes('search'));
    ITEMS.x_test = { ...ITEMS.v_docs, id: 'x_test', rarity: 6 };
    assert.deepEqual(of('search', { c, done: true, it: { id: 'x_test', u: 'r1' } }), ['ui.rare']);
    assert.deepEqual(of('pickup', { it: { id: 'x_test', u: 'r1' } }), ['pickup:paper'], 'a 幻 item is greeted once');
    assert.deepEqual(of('dry', { a: me }), ['dry']);
    assert.deepEqual(of('dry', { a: me, door: {} }), ['key_turn']);
    const hit = (t, x) => of('hit', { target: t, from: me, zone: 'torso', dmg: 20, x: 300, y: 100, ang: 0, ...x });
    assert.deepEqual(hit(foe, {}), ['hit_flesh']);
    assert.deepEqual(hit({ ...foe, armor: { d: 12 } }, { armored: true }), ['hit_armor']);
    assert.deepEqual(hit({ ...foe, armor: { d: 0 } }, { armored: true }), ['hit.plate_break']);
    emit('heal', { a: me, phase: 'cancel', it: { id: 'medkit' } }); assert.ok(stopped.includes('heal'));
    emit('raid_end', { state: 'dead' }); assert.ok(stopped.includes('supply:null'));
  } finally { delete ITEMS.x_test; Object.assign(Audio, { play: keep.play, stop: keep.stop, loop: keep.loop }); G.raid = keep.raid; }
});
