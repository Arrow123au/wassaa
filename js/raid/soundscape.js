// The sounds of what BETA 0.8 brought into the raid (docs/SYSTEMS.md): jams, thrown things and what they leave behind, locks,
// broken bones, and ears that ring after a blast. present.js calls it; the recordings are described in docs/SOUNDS.md.
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { Audio, cueInfo, gunSound } from '../core/audio.js';
import { ITEMS } from '../data/items.js';

const T = 32;
const isPlayer = (a) => !!a && !!G.raid && a === G.raid.player;
const play = (name, o) => { try { Audio.play(name, o); } catch (e) { /* audio must never break a raid */ } };
const loop = (key, name, o) => { try { Audio.loop(key, name, o); } catch (e) { /* the same */ } };
/** Position and occlusion of something in the world, for Audio.play. */
const at = (x, y, o) => {
  const p = G.raid && G.raid.player;
  return { x, y, occluded: !!p && !G.raid.map.raySight(p.x, p.y, x, y), ...o };
};
/** Something an actor does with his hands: right at the ear when it is the player, else from where he stands. */
const hands = (a, name, reach, o) => {
  if (!a || !G.raid) return;
  if (isPlayer(a)) { play(name, o); return; }
  const p = G.raid.player;
  if ((a.x - p.x) ** 2 + (a.y - p.y) ** 2 < reach * reach) play(name, at(a.x, a.y, o));
};

const BOOM = { frag: ['explode', 1], flash: ['flashbang', 1], smoke: ['smoke_pop', 1], gas: ['smoke_pop', 0.9], fire: ['smoke_pop', 1.3], flare: ['smoke_pop', 0.6] };
const BED = { fire: 'fire_loop', gas: 'gas_hiss', flare: 'flare' };
/** keys of the beds that sound at the moment */
const beds = new Set();
let deaf = 0, burnT = 0, lock = '', nextGun = 0, gunT = 0;

export function initSoundscape() {
  on('jam', ({ a }) => { let o; try { o = gunSound(a.weaponDef()); } catch (e) { /* any gun will do */ } hands(a, 'jam', 300, o); });
  on('toss', ({ a, phase }) => hands(a, phase === 'start' ? 'pin' : 'throw', 380));
  on('bounce', (e) => play('bounce', at(e.x, e.y, e.surface === 'metal' ? { rate: 1.15 } : e.surface === 'grass' || e.surface === 'water' ? { vol: 0.5, rate: 0.85 } : undefined)));
  on('boom', (e) => {
    const b = BOOM[e.kind], p = G.raid && G.raid.player;
    if (!b || !p) return;
    play(b[0], at(e.x, e.y, { vol: b[1] }));
    if (e.kind === 'fire') play('hit.glass', at(e.x, e.y, { vol: 1.4 }));
    if (e.kind === 'frag' || e.kind === 'flash') {   // the ears close up, the nearer the longer
      const k = 1 - Math.hypot(e.x - p.x, e.y - p.y) / (7 * T);
      if (k > 0) ring(1.2 + 2.6 * k);
    }
  });
  on('flashed', ({ dur }) => ring(dur));
  on('decoy', (e) => play('shot', at(e.x, e.y, { set: 'rifle_light', vol: 0.8 })));
  on('burn', ({ a }) => {
    if (!isPlayer(a) || burnT > 0) return;
    burnT = 1.1;
    play('hurt', { vol: 0.5 });
  });
  on('hit', (e) => { if (e.broke && isPlayer(e.target)) play('bone', { delay: 0.06 }); });
  // a lock: the key turns, a tool scrapes, or somebody goes at it with force
  on('unlock', ({ a, phase, way, c }) => {
    if (!c) return;
    const o = at(c.x, c.y, { occluded: false }), mine = isPlayer(a);      // the scraping is only ever mine: one of the others may be done while I am still at it
    if (phase === 'start') {
      if (way === 'key') play('key_turn', o); else if (mine) { lock = 'lock'; loop(lock, 'lock_force', { ...o, vol: way === 'force' ? 1.1 : 0.4 }); }
    } else if (phase === 'tick' && way === 'force') play('hit.metal', { ...o, vol: 0.8 });
    else if (phase === 'done' || phase === 'cancel') {
      if (lock && mine) { loop(lock, null); lock = ''; }
      if (phase === 'done') { if (way === 'force') play('lock_break', o); else play(way === 'key' ? 'switch' : 'key_turn', { ...o, vol: 0.6 }); }
    }
  });
  // the spade in the earth, and the lid it strikes at last
  on('dig', ({ dig, phase }) => {
    const o = at(dig.x, dig.y, { occluded: false });
    if (phase === 'tick') { if (cueInfo('dig')) play('dig', o); else play('step', { ...o, surface: 'gravel', mode: 'sprint', vol: 1 }); }
    else if (phase === 'done') play('chest.open', o);
  });
  on('rare', ({ id }) => play(ITEMS[id]?.rarity === 8 ? 'dawn.find' : 'ui.rare', { delay: 0.15 }));   // 暁級 has a sound of its own
  on('raid_end', quiet);
}

const ring = (s) => { if (s > 0.6 && s > deaf) { if (deaf < 0.8) play('ear_ring', { vol: Math.min(1, 0.4 + s / 6) }); deaf = Math.min(6, s); } };

function quiet() {
  for (const k of beds) loop(k, null);
  beds.clear();
  if (lock) { loop(lock, null); lock = ''; }
}

export function resetSoundscape() { quiet(); deaf = burnT = nextGun = gunT = 0; }

/** Who is near enough to be heard gets his gun's voice made before he fires: one actor at a time. */
function expectGuns(raid, dt) {
  if ((gunT -= dt) > 0) return;
  gunT = 0.15;
  const all = raid.actors, a = all && all.length ? all[nextGun++ % all.length] : null, p = raid.player;
  if (!a || a.dead || !p) return;
  const d = Math.hypot(a.x - p.x, a.y - p.y);
  if (d < 1000) { const g = a.weaponDef && a.weaponDef(); if (g && g.wclass) Audio.expect(gunSound(g), isPlayer(a) ? -1 : d); }
}

/**
 * Per frame: fire, gas and flares burn where they lie, and the guns around are made ready.
 * @returns {number} how dull the world sounds after a bang, 0..0.85
 */
export function soundscape(raid, dt) {
  const cs = raid.clouds;
  if (cs && (cs.length || beds.size)) {
    for (const k of beds) if (!cs.some((c) => c.id === k)) { loop(k, null); beds.delete(k); }
    for (const c of cs) if (BED[c.kind]) { beds.add(c.id); loop(c.id, BED[c.kind], c); }
  }
  try { expectGuns(raid, dt); } catch (e) { /* then the first shot makes it */ }
  if (burnT > 0) burnT -= dt;
  if (deaf > 0) deaf = Math.max(0, deaf - dt);
  return Math.min(0.85, deaf / 2.4);
}
