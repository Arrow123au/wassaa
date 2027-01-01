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
  assert.ok(all <= 6.2e6, 'all ' + all);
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
    'dawn.find', 'dig', 'chest.open', 'casket.open', 'page.turn', 'title.start', 'logo', 'quest.done', 'charm',
    ...X(['amb'], ['port', 'refinery', 'shipyard', 'indoor', 'tide', 'foghorn', 'gull', 'creak', 'clank', 'bell', 'drip', 'gust', 'pipe', 'thunder', 'distant_shots'])];
  assert.deepEqual(need.filter((n) => !cueOf(n)), []);
  for (const n of CUE_NAMES) if (/^shot\./.test(n)) assert.ok(cueOf(n).n >= 3, n + ' ' + cueOf(n).n);
  for (const s of SURFACES) for (const m of ['walk', 'sprint']) assert.ok(cueOf('step.' + s + '.' + m).n >= 6, s + ' ' + m);
  for (const n of ['amb.port', 'amb.refinery', 'amb.shipyard', 'amb.indoor', 'amb.tide', 'fire_loop', 'dig']) assert.ok(cueOf(n).loop, n + ' loops');
});

test('every old sound name leads to a recording', () => {
  for (const n of [...SOUND_NAMES, ...EXTRA_SOUNDS]) {
    if (n === 'shot' || n === 'ear_ring') continue;   // built from layers: near / mid / far, tail, action; ringing ears are a tone by nature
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
    if (d.use) { const k = healSoundOf(d.use, d); assert.ok(cueOf(k === 'eat' || k === 'drink' ? k : 'heal.' + k), d.id + ' ' + k); }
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
  const files = ['js/main.js', 'js/raid/present.js', 'js/raid/soundscape.js', ...readdirSync(new URL('js/ui/', root)).filter((f) => f.endsWith('.js')).map((f) => 'js/ui/' + f)];
  const seen = new Set();
  for (const f of files) {
    const s = readFileSync(new URL(f, root), 'utf8');
    for (const m of s.matchAll(/(?:\bsfx|\bplay)\(([^;{]*)/g)) for (const q of m[1].matchAll(/'([a-z][a-z0-9_.]*)'/g)) if (/[_.]|^(shot|step|swap|dry|zip|open|search|pickup|drop|switch|reload|heal|bandage|whiz|hurt|death|siren|supply|signal|levelup|survive|kia|mia|explode)$/.test(q[1])) seen.add(q[1]);
  }
  assert.ok(seen.size > 30, [...seen].join(' '));
  const OWN = ['shot', 'ear_ring', 'explode'], audio = readFileSync(new URL('js/core/audio.js', root), 'utf8');      // put together by js/core/audio.js itself, out of several
  for (const n of OWN) assert.ok(audio.includes("'" + n + "'"), n);
  assert.deepEqual([...seen].filter((n) => !OWN.includes(n) && !cueFor(n, {}, { surface: 'concrete', mode: 'walk' })), []);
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
  const { G } = await import('../js/core/state.js'), { emit } = await import('../js/core/events.js'), { initPresent, present } = await import('../js/raid/present.js'), { soundscape } = await import('../js/raid/soundscape.js');
  const log = [], stopped = [], keep = { play: Audio.play, stop: Audio.stop, loop: Audio.loop, raid: G.raid };
  Audio.play = (n, o = {}) => { log.push([n, o]); return true; };
  Audio.stop = (g) => stopped.push(g);
  Audio.loop = (key, n) => { stopped.push(key + ':' + n); return false; };
  const gun = (id) => ({ weaponDef: () => ITEMS[id], reload: null });
  const me = { kind: 'player', x: 100, y: 100, ...gun('smg_tern') }, foe = { kind: 'ai', x: 300, y: 100, ...gun('dmr_heron') };
  if (!ITEMS.dmr_heron) foe.weaponDef = () => Object.values(ITEMS).find((d) => d.wclass === 'dmr');
  G.raid = { player: me, los: () => true, clouds: [], map: { isIndoor: (tx) => tx > 6, raySight: () => true } };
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
    // the chest out of the earth: its lid is heard once, whoever has dug it up
    assert.deepEqual(of('dig', { a: me, phase: 'tick', dig: { x: 100, y: 100 } }), ['dig']);
    assert.deepEqual(of('dig', { a: me, phase: 'done', dig: { x: 100, y: 100 } }), []);
    assert.deepEqual(of('open', { c: { ...c, kind: 'chest' } }), ['chest.open:chest']);
    assert.deepEqual(of('loot_open', { target: { type: 'container', obj: c } }), ['search:file']);
    assert.deepEqual(of('loot_open', { target: { type: 'corpse' } }), ['open.cloth']);
    assert.deepEqual(of('search', { c, done: false, it: { id: 'v_docs', u: 'a1' } }), ['pickup:paper', 'search:file']);
    assert.deepEqual(of('search', { c, done: true, it: { id: 'v_docs', u: 'a2' } }), ['pickup:paper']);
    emit('loot_close', {}); assert.ok(stopped.includes('search'));
    assert.deepEqual(of('rare', { id: 'x_key_master' }), ['ui.rare']);
    assert.deepEqual(of('errand', { msg: '' }), ['ui_task']);
    assert.deepEqual(of('dry', { a: me }), ['dry']);
    assert.deepEqual(of('dry', { a: me, door: {} }), ['key_turn']);
    const hit = (t, x) => of('hit', { target: t, from: me, zone: 'torso', dmg: 20, x: 300, y: 100, ang: 0, ...x });
    assert.deepEqual(hit(foe, {}), ['hit_flesh']);
    assert.deepEqual(hit({ ...foe, armor: { d: 12 } }, { armored: true }), ['hit_armor']);
    assert.deepEqual(hit({ ...foe, armor: { d: 0 } }, { armored: true }), ['hit.plate_break']);
    emit('heal', { a: me, phase: 'cancel', it: { id: 'medkit' } }); assert.ok(stopped.includes('heal'));
    // what BETA 0.8 brought: jams, thrown things, locks, broken bones (js/raid/soundscape.js)
    assert.deepEqual(of('jam', { a: me }), ['jam']);
    assert.deepEqual(of('reload', { a: me, phase: 'start', clear: true }), ['unjam']);
    assert.deepEqual(of('reload', { a: me, phase: 'done', clear: true }), [], 'no magazine goes in');
    assert.deepEqual(of('toss', { a: me, phase: 'start' }).concat(of('toss', { a: foe, phase: 'out' })), ['pin', 'throw']);
    assert.deepEqual(of('bounce', { x: 120, y: 100, surface: 'metal' }), ['bounce']);
    assert.deepEqual(of('boom', { kind: 'frag', x: 900, y: 100 }), ['explode'], 'far away the ears stay open');
    assert.deepEqual(of('boom', { kind: 'smoke', x: 120, y: 100 }), ['smoke_pop']);
    assert.ok(soundscape(G.raid, 0) === 0);
    assert.deepEqual(of('boom', { kind: 'frag', x: 130, y: 100 }), ['explode', 'ear_ring']);
    assert.ok(soundscape(G.raid, 0.1) > 0.5, 'dull for a while');
    for (let i = 0; i < 80; i++) soundscape(G.raid, 0.1);
    assert.equal(soundscape(G.raid, 0.1), 0, 'and it passes');
    assert.deepEqual(of('decoy', { x: 300, y: 100 }), ['shot']);
    assert.ok(hit(me, { from: foe, broke: true }).includes('bone') && !hit(me, { from: foe }).includes('bone'));
    const box = { x: 100, y: 100, kind: 'safe' };
    assert.deepEqual(of('unlock', { a: me, phase: 'start', way: 'key', c: box }), ['key_turn']);
    stopped.length = 0;
    assert.deepEqual(of('unlock', { a: me, phase: 'start', way: 'force', c: box }), []);
    assert.deepEqual(of('unlock', { a: me, phase: 'tick', way: 'force', c: box }), ['hit.metal']);
    // one of the others is done with his: it is heard, and the scraping of mine goes on
    { const n = stopped.length; assert.deepEqual(of('unlock', { a: { ...me, kind: 'mate' }, phase: 'done', way: 'pick', c: box }), ['key_turn']); assert.equal(stopped.length, n); }
    assert.deepEqual(of('unlock', { a: me, phase: 'done', way: 'force', c: box }), ['lock_break']);
    assert.deepEqual(stopped, ['lock:lock_force', 'lock:null']);
    stopped.length = 0;
    G.raid.clouds.push({ id: 7, kind: 'fire', x: 1, y: 2 }, { id: 8, kind: 'smoke', x: 1, y: 2 });
    soundscape(G.raid, 0.1); G.raid.clouds.length = 0; soundscape(G.raid, 0.1);
    assert.deepEqual(stopped, ['7:fire_loop', '7:null'], 'a fire is heard until it is out');
    // the raid is over, the picture runs on for a second: nothing may start again
    G.raid.clouds.push({ id: 8, kind: 'gas', x: 0, y: 0 }); G.raid.state = 'play'; G.raid.supplyDrop = { active: true, x: 0, y: 0, t: 0 };
    present(G.raid, 0.1); stopped.length = 0;
    G.raid.state = 'extracted'; emit('raid_end', {});
    assert.ok(stopped.includes('8:null') && stopped.includes('supply:null'), stopped.join(' ')); stopped.length = 0;
    present(G.raid, 0.1); assert.deepEqual(stopped, [], 'quiet after the end');
    assert.deepEqual(['medkit', 'surgkit', 'med_softsplint', 'food_sardine', 'drink_water', 'adrenaline'].map((id) => healSoundOf(ITEMS[id].use, ITEMS[id])), ['kit', 'surgery', 'splint', 'eat', 'drink', 'inject']);
    emit('raid_end', { state: 'dead' }); assert.ok(stopped.includes('supply:null'));
  } finally { Object.assign(Audio, { play: keep.play, stop: keep.stop, loop: keep.loop }); G.raid = keep.raid; }
});

test('two levels at once are heard as one, and the pictures of the story only ask for what is there', async () => {
  const { App } = await import('../js/core/app.js'), { ringLevel } = await import('../js/ui/shopui.js'), { ENDING } = await import('../js/data/campaign.js'), { OPENING } = await import('../js/ui/cinema.js');
  const keep = App.sfx, heard = []; App.sfx = (n) => heard.push(n);
  try { ringLevel(20); ringLevel(5); await new Promise((r) => setTimeout(r, 80)); } finally { App.sfx = keep; }
  assert.deepEqual(heard, ['levelup']);
  for (const shots of [OPENING, ENDING]) { const s = shots.filter((x) => x.sound); assert.ok(s.length >= 4); for (const x of s) for (const [name] of Array.isArray(x.sound) ? x.sound : [[x.sound]]) assert.ok(cueOf(cueFor(name, {}, {})), name); }
  // title.start is the flare that is struck: nothing else is played on top of it
  const ui = readFileSync(new URL('js/ui/screens.js', root), 'utf8'), go = ui.slice(ui.indexOf('function startFromTitle'), ui.indexOf('Title.go()'));
  assert.deepEqual([...go.matchAll(/sfx\('([^']+)'/g)].map((m) => m[1]), ['title.start']);
});

test('a bank that could not be fetched is fetched again when it is asked for again', async () => {
  const net = globalThis.fetch;
  let n = 0;
  globalThis.fetch = async () => { n++; throw new Error('no net'); };
  try { for (let i = 0; i < 5; i++) assert.equal(await loadBanks(['ui']), false); } finally { globalThis.fetch = net; }
  assert.equal(n, 5);   // a tunnel at the start must not leave the whole visit without recordings
});
