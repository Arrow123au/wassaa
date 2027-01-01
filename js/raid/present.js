// Presentation glue (core): simulation events → sound, particles, haptics and HUD cues.
// The simulation never imports audio/fx/hud; everything audible or visible that is not a
// persistent entity is triggered from here.
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { Audio, gunSound, healSoundOf, itemSoundOf, loadCue } from '../core/audio.js';
import { FX } from '../render/fx.js';
import { muzzleOf } from '../render/folk.js';
import { Input } from '../core/input.js';
import { Pad } from '../core/pad.js';
import { HUD } from '../ui/hud.js';
import { CALLS } from '../ui/callui.js';
import { def } from '../game/itemutil.js';
import { TAU } from '../core/util.js';
import { COOP, SUPPLY } from '../config.js';
import { inside } from './atoll.js';
import { CHEST } from './dawn.js';
import { LAST } from './down.js';
import { bodyOf } from './frisk.js';
import { initSoundscape, resetSoundscape, soundscape } from './soundscape.js';

/** The one on this screen: a mate's shots are heard like everybody's, they shake nothing here. */
const isPlayer = (a) => !!a && a === G.raid?.player;

/** Squared distance from the player (Infinity outside a raid). */
function d2(x, y) {
  const r = G.raid;
  if (!r || !r.player) return Infinity;
  const dx = x - r.player.x, dy = y - r.player.y;
  return dx * dx + dy * dy;
}

/** True when a wall blocks the straight line between the player and (x, y). */
function occluded(x, y) {
  const r = G.raid;
  if (!r || !r.player) return false;
  try { return !r.los(r.player.x, r.player.y, x, y); } catch (e) { return false; }
}

function play(name, opts) { try { Audio.play(name, opts); } catch (e) { /* audio must never break the game */ } }
function fx(fn) { try { fn(); } catch (e) { /* visual only */ } }
function hud(fn) { try { fn(); } catch (e) { /* hud cue only */ } }

/** How far sounds carry in this weather: the rain that hides the runner's steps from the enemies hides theirs from him. */
const reach = () => G.raid?.cond?.noiseMul || 1;

/** Adds what the weapon in an actor's hands sounds like: its voice, suppressor, length of the reload. */
function gunOf(a, o) {
  try {
    const d = a.weaponDef();
    if (d) Object.assign(o, gunSound(d));
    if (a.reload && !a.reload.one) o.time = a.reload.total - a.reload.t;   // a master goes on where he left off; round by round every one is heard when it goes in
    o.indoor = G.raid.map.isIndoor(Math.floor(a.x / 32), Math.floor(a.y / 32));   // the room around the gun answers
  } catch (e) { /* the class alone will do */ }
  return o;
}

/** Calibers that pass with a thump instead of a hiss. */
const HEAVY = { 762: 1, 86: 1, 127: 1 };

/** What is heard over the thud when a chief of the atoll strikes: his chain, his mirrors, his cable, the water. */
const STRUCK = { chain: 'lock_break', glass: 'hit.glass', wire: 'crack', well: 'hit.water' };

let bound = false;

export function initPresent() {
  if (bound) return;
  bound = true;
  initSoundscape();

  on('shot', (e) => {
    const a = e.a;
    fx(() => { const m = (e.x !== a.x || e.y !== a.y) && muzzleOf(a) || e; FX.muzzle(m.x, m.y, e.ang, e.wclass, e.sup ? 2 : e.flash ? 1 : 0, e.dawn); FX.casing(a.x, a.y, e.ang, e.wclass); });
    if (isPlayer(a)) {
      fx(() => FX.shake(Math.min(0.3, 0.05 + (e.kick || 0.2) * 0.35), e.ang + Math.PI));
      try { Input.haptic('fire'); } catch (err) { /* ignore */ }
      play('shot', gunOf(a, { wclass: e.wclass }));
    } else {
      play('shot', gunOf(a, { x: e.x, y: e.y, wclass: e.wclass, occluded: occluded(e.x, e.y), reach: reach() }));
    }
  });

  on('impact', (e) => {
    if (e.surface === 'water') fx(() => FX.splash(e.x, e.y, 0.6));
    else fx(() => FX.impact(e.x, e.y, e.ang, e.surface, e.nx, e.ny, e.block ? 1 : 0.6)); // leaves its own decal
    if (d2(e.x, e.y) < 640 * 640) {
      const ric = e.block === 2 && (e.surface === 'metal' || e.surface === 'concrete' || e.surface === 'wall') && Math.random() < 0.25;
      play(ric ? 'ricochet' : 'hit_wall', { x: e.x, y: e.y, surface: e.surface });
    }
  });
  // thrown things, burns and locks: the picture only
  on('boom', (e) => { const near = 1 - Math.sqrt(d2(e.x, e.y)) / (e.r * 2 + 420); if (near > 0.05) Pad.rumble('boom', 0.3 + near * 0.9); fx(() => FX.boom(e.kind, e.x, e.y, e.r, 1 - Math.sqrt(d2(e.x, e.y)) / (e.r * 2 + 260), G.raid.map.surfaceAt(e.x, e.y))); });
  on('charm', (e) => {
    if (e.phase !== 'rise') return;
    fx(() => FX.boom('dawn', e.x, e.y, e.r, 0));
    play('charm', isPlayer(e.a) ? undefined : { x: e.x, y: e.y });
    if (isPlayer(e.a)) Pad.rumble([180, 60, 420]);
  });
  on('bounce', (e) => fx(() => FX.bounce(e.x, e.y, e.surface)));
  on('decoy', (e) => fx(() => FX.pop(e.x, e.y)));
  on('burn', (e) => fx(() => FX.burn(e.a.x, e.a.y, e.kind)));
  on('unlock', (e) => fx(() => FX.pry(e.c.x, e.c.y, e.phase, e.way)));
  on('dig', ({ dig, phase }) => { if (phase === 'tick' || phase === 'done') fx(() => FX.dig(dig.x, dig.y, phase === 'done')); });

  on('hit', (e) => {
    const t = e.target;
    if (!e.blocked) fx(() => FX.blood(e.x, e.y, e.ang, Math.min(3, 0.6 + e.dmg / 22)));
    const worn = e.armored && (e.zone === 'head' ? t.helmet : t.armor);
    const snd = !e.armored ? 'hit_flesh' : worn && worn.d <= 0 ? 'hit.plate_break' : e.zone === 'head' ? 'hit_helmet' : 'hit_armor';
    if (isPlayer(t)) {
      play(snd);
      play('hurt', { vol: Math.min(1, 0.4 + e.dmg / 40) });
      try { Input.haptic('hurt'); } catch (err) { /* ignore */ }
      fx(() => FX.shake(Math.min(0.7, 0.2 + e.dmg / 60), e.ang));
      const from = e.from ? Math.atan2(e.from.y - t.y, e.from.x - t.x) : e.ang + Math.PI;
      hud(() => HUD.damage(from, e.dmg));
    } else {
      play(snd, { x: e.x, y: e.y, vol: isPlayer(e.from) ? 1.5 : 1 });   // the shooter has to hear that it landed
      if (isPlayer(e.from)) {
        hud(() => HUD.hitMarker(e.armored && e.blocked ? 'armor' : e.own ? 'own' : 'hit'));
        try { Input.haptic('hit'); } catch (err) { /* ignore */ }
      }
    }
  });

  const falls = (a, killer) => {
    play('death', { x: a.x, y: a.y, occluded: occluded(a.x, a.y) });
    fx(() => FX.blood(a.x, a.y, a.face || 0, 2));
    fx(() => FX.decal('pool', a.x, a.y, a.face || 0));
    if (isPlayer(a)) Pad.rumble([420, 90, 260]);
    if (isPlayer(killer) && !isPlayer(a)) hud(() => HUD.hitMarker('kill'));
  };
  on('fall', ({ a, killer }) => falls(a, killer));       // in a raid of several people one sees him fall a moment before it is said that he is dead
  // (a chief of the atoll: raid/atoll.js tells it to everybody, and how many are left)
  const mine = ({ a, killer }) => { if (isPlayer(killer) && !isPlayer(a) && !G.raid.stations?.some((s) => s.chief === a)) hud(() => HUD.feed((a.name || '敵') + 'を倒した', 'good')); };
  on('death', (e) => { if (!e.fell) falls(e.a, e.killer); mine(e); });
  on('kill', mine);

  // on the ground and up again (raid/down.js). One heart that beats means the same in all of it: somebody's life is running out
  on('down', ({ a }) => {
    if (!isPlayer(a)) return;
    play('fall'); play('breath_hurt', { delay: 0.5 }); breathT = 4;
    try { Input.haptic([260, 90, 160]); } catch (e) { /* ignore */ }
  });
  on('up', ({ a }) => {
    if (!isPlayer(a)) return;
    play('cloth', { vol: 1.5 }); play('swap', { delay: 0.3 });
    try { Input.haptic([18, 55, 18]); } catch (e) { /* ignore */ }
  });
  on('help', ({ phase, to }) => {
    if (phase === 'start') play('heal', { kind: 'bandage', time: COOP.down.help });
    else if (phase !== 'up') Audio.stop('heal');
    if (phase === 'cancel' && to.down && !to.dead) play('ui_error', { vol: 0.4 });       // (not if he stands, because somebody else was quicker)
    if (phase === 'up') { play('ui.equip'); try { Input.haptic('pickup'); } catch (e) { /* ignore */ } }
  });
  on('mate', ({ phase, a }) => {
    if (phase !== 'down' || !a) return;
    for (const delay of [0, 0.65]) play('heartbeat', { i: 1, delay });
    if (d2(a.x, a.y) < (560 * reach()) ** 2) play('fall', { x: a.x, y: a.y, occluded: occluded(a.x, a.y), reach: reach() });
    try { Input.haptic([60, 90, 60]); } catch (e) { /* ignore */ }
  });

  // 合図: a click of the radio, and from one of the others a tone after it, for danger two high ones. It has no place in the world: a radio is heard as well through a wall
  on('call', ({ a, kind }) => {
    if (!G.raid?.party.includes(a) || !CALLS[kind]) return;
    play('ui_click', { rate: 1.35 });
    if (isPlayer(a)) return;
    if (!CALLS[kind].bad) { play('extract_tick', { delay: 0.07, rate: 0.75, vol: 0.5 }); return; }
    for (const delay of [0.07, 0.19]) play('extract_tick', { delay, rate: 1.4 });
    try { Input.haptic([40, 70, 40]); } catch (e) { /* ignore */ }
  });

  on('whiz', (e) => play('whiz', { x: e.x, y: e.y, heavy: !!HEAVY[e.from ? gunOf(e.from, {}).gun?.caliber : ''] }));
  on('dry', ({ a, door }) => { if (isPlayer(a)) { if (door) play('key_turn'); else play('dry', gunOf(a, {})); } });

  on('reload', ({ a, phase, clear }) => {
    if (clear) {   // a stoppage: the bolt is worked by hand
      if (phase === 'start') { if (isPlayer(a)) play('unjam', gunOf(a, {})); else if (d2(a.x, a.y) < 300 * 300) play('unjam', gunOf(a, { x: a.x, y: a.y, vol: 0.6, reach: reach() })); }
      return;
    }
    if (phase === 'one') { if (isPlayer(a)) { const o = gunOf(a, {}); play(loadCue(o), { gun: o.gun }); } return; }   // loading round by round (trait 'shell')
    const name = phase === 'done' ? 'reload_done' : 'reload', time = phase === 'done' ? 1 : 0; // 1: the magazine already went in
    if (isPlayer(a)) play(name, gunOf(a, { time }));
    else if (d2(a.x, a.y) < 420 * 420) play(name, gunOf(a, { x: a.x, y: a.y, vol: 0.6, time, reach: reach() }));
  });

  on('swap', ({ a, phase }) => { if (phase === 'start' && isPlayer(a)) play('swap', gunOf(a, {})); });
  // a strike at arm's length: the sleeve, and the air it cuts (the whizz of a heavy round, slowed down). Whether it landed says 'hit'
  on('swing', ({ a }) => {
    if (isPlayer(a)) { play('cloth', { vol: 1.8, rate: 1.15 }); play('whiz', { heavy: true, vol: 0.45, rate: 0.6 }); }
    else if (d2(a.x, a.y) < 300 * 300) play('whiz', { x: a.x, y: a.y, heavy: true, vol: 0.4, rate: 0.6, occluded: occluded(a.x, a.y) });
  });

  on('heal', ({ a, phase, it }) => {
    if (!isPlayer(a) || !it) return;
    if (phase === 'cancel') Audio.stop('heal');
    if (phase !== 'start') return;
    const kind = healSoundOf(def(it).use, def(it));
    play(kind === 'eat' || kind === 'drink' ? kind : 'heal', { kind, time: a.heal ? a.heal.total : 0 });
  });

  on('step', (e) => {
    const a = e.a, far = 560 * reach();
    if (isPlayer(a)) play('step', { surface: e.surface, mode: e.mode });
    else if (d2(e.x, e.y) < far * far) play('step', { x: e.x, y: e.y, vol: 1.7, surface: e.surface, mode: e.mode, occluded: occluded(e.x, e.y), reach: reach() });   // others stand out: the ear is the only warning in the fog
    if (e.mode !== 'sneak' && d2(e.x, e.y) < 700 * 700) fx(() => FX.dust(e.x, e.y, Math.atan2(a.vy || 0, a.vx || 0), e.surface, e.mode === 'sprint' ? 1 : 0.5));
  });

  on('bleed', ({ a }) => fx(() => FX.blood(a.x, a.y, Math.random() * TAU, 0.4)));
  let lastTideShake = -1e9;
  on('tide', ({ phase }) => {
    if (phase === 'start') { play('siren', { vol: 0.8 }); try { Input.haptic([60, 80, 60]); } catch (err) { /* ignore */ } return; }
    // ticks arrive several times a second: shake at most once a second so the warning stays readable
    const now = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    if (now - lastTideShake < 1000) return;
    lastTideShake = now;
    fx(() => FX.shake(0.12));
  });
  on('open', ({ c }) => play(c.lock?.id === CHEST.lock || c.kind === 'chest' ? 'chest.open' : 'open', { x: c.x, y: c.y, kind: c.kind }));
  // looting: the hands rummage, every find is laid open, and on it goes until the box is empty
  on('loot_open', ({ target: l }) => {
    if (!l) return;
    if (l.type === 'corpse') { play('open.cloth', { vol: 0.8 }); if (bodyOf(l.grid)?.searched === false) play('search', { kind: 'cloth', vol: 0.7, delay: 0.4 }); }
    else if (l.type === 'container' && l.obj && !l.obj.searched) play('search', { kind: l.obj.kind, vol: 0.8, delay: 0.4 });
  });
  on('loot_close', () => Audio.stop('search'));
  on('search', (e) => {
    if (!e.c) return;
    if (e.it) play('pickup', { kind: itemSoundOf(def(e.it)), vol: 0.45 });
    if (!e.done) play('search', { kind: e.c.kind, vol: 0.8, delay: 0.1 });
    else if (!e.it) play('zip', { vol: 0.7 });
  });
  on('frisk', ({ it, bag, done }) => {
    if (it) play('pickup', { kind: itemSoundOf(def(it)), vol: 0.45 }); else if (bag) play(bag.key === 'pockets' ? 'open.cloth' : 'zip', { vol: 0.6 });
    if (!done) play('search', { kind: 'cloth', vol: 0.7, delay: it ? 0.1 : 0.3 }); else Audio.stop('search');
  });
  on('raid_end', (e) => { if (e && e.state === 'extracted') Pad.rumble('extract'); Audio.loop('supply', null); for (const g of ['heal', 'search', 'reload', 'breath']) Audio.stop(g); });
  on('pickup', ({ it }) => {
    play('pickup', { kind: it ? itemSoundOf(def(it)) : '' }); try { Input.haptic('pickup'); } catch (err) { /* ignore */ } });
  on('drop', ({ it }) => play('drop', { kind: it ? itemSoundOf(def(it)) : '' }));
  on('switch', ({ s }) => play('switch', { x: s.x, y: s.y }));
  on('signal', ({ phase, far }) => {
    if (far) return;   // one of the others listens: it sounds and shakes in his hands
    play(phase === 'pulse' ? 'signal' : phase === 'located' ? 'signal_lock' : 'pickup');
    if (phase === 'located') { try { Input.haptic([18, 55, 18]); } catch (e) { /* ignore */ } }
  });
  on('door', (e) => play('door_unlock', { x: e.tx * 32 + 16, y: e.ty * 32 + 16 }));
  on('extract_open', () => play('extract_open'));
  on('extract_tick', () => { play('extract_tick'); try { Input.haptic(12); } catch (err) { /* ignore */ } });
  on('extract_cancel', () => play('ui_error', { vol: 0.5 }));
  on('siren', ({ ex }) => play('siren', { x: ex.x + ex.w / 2, y: ex.y + ex.h / 2 }));
  on('atoll_strike', ({ raid, site: s, hit: { x, y } }) => {
    if (raid !== G.raid) return;
    const near = 1 - Math.sqrt(d2(x, y)) / 520;
    play('explode', { x, y, vol: 0.55 }); play(STRUCK[s.id], { x, y, vol: 1.5 });
    if (near > 0) Pad.rumble('boom', 0.25 + near * 0.5);
    fx(() => { FX.impact(x, y, 0, 'metal', 0, -1, 1); if (near > 0) FX.shake(0.32 * near); });
  });
  on('supply_drop', ({ drop }) => play('supply', { x: drop.x, y: drop.y }));
  on('alert', ({ a, level }) => {
    if (!a || level !== 'combat') return;
    if (d2(a.x, a.y) < 760 * 760) play('voice_alert', { x: a.x, y: a.y, occluded: occluded(a.x, a.y) });
  });
  on('radio', ({ a, phase }) => {      // an enemy calls for help: time to stop him or to leave
    if (phase !== 'start' || d2(a.x, a.y) > 900 * 900) return;
    const at = { x: a.x, y: a.y, occluded: occluded(a.x, a.y) };
    play('radio', at); play('voice_alert', { ...at, vol: 0.7 });
  });
  on('ui_buy', () => play('ui_buy'));
  on('errand', () => play('ui_task', { vol: 0.7 }));       // a step of a request is done
}

/** He stands where one of the chiefs of the atoll is about to strike. Heard and felt once for each mark, whatever lies over the picture: the bag, the chart, the sheet of the room. */
const told = new WeakSet();
function underfoot(raid, p) {
  for (const { pulse } of raid.stations) if (pulse && !told.has(pulse) && inside(pulse, p)) {
    told.add(pulse);
    play('signal_lock');
    try { Input.haptic([70, 45, 70]); } catch (e) { /* ignore */ }
  }
}

/** The picture runs on for a second after the end; a sound that is started then would go on in the hub. */
const going = (raid) => raid.state === 'play' || raid.state === 'dying';

let lastBeat = -1, lastMuffle = -1, lastTide = 0, breathT = 0, winded = false, hissing = false;
let lastSec = -1, handsT = 0;

/** I lie on the ground: how my heart beats (0..1), the last seconds one by one in the hands, and the hands of whoever works on me. */
function lying(l, dt) {
  const still = l.by || l.none > 0.4, s = Math.ceil(l.left);                                // his time stands still
  if (s !== lastSec) { lastSec = s; if (s <= LAST && !still) { try { Pad.rumble('beat') || Input.haptic(12); } catch (e) { /* ignore */ } } }
  handsT = l.by ? handsT - dt : 0;
  if (l.by && handsT <= 0) { handsT = 2.3; play('heal', { kind: 'bandage', x: l.by.x, y: l.by.y }); }
  return still ? 0.3 : l.lost || l.left <= LAST ? 1 : 0.55;
}

/**
 * Per-frame presentation update (listener position, heartbeat, muffling, particles).
 * @param {import('./raid.js').Raid} raid
 * @param {number} dt simulation dt this frame (0 while paused)
 * @param {boolean} paused
 */
export function present(raid, dt, paused) {
  const p = raid.player;
  try {
    Audio.setListener(p.x, p.y);
    Audio.setIndoor(raid.map.isIndoor(Math.floor(p.x / 32), Math.floor(p.y / 32)));
    const tide = raid.tide ? Math.min(1, 0.4 + raid.tide.t / 30) : 0;
    if (Math.abs(tide - lastTide) > 0.04) { lastTide = tide; Audio.setTide(tide); }
  } catch (e) { /* ignore */ }
  if (raid.stations && raid.state === 'play' && !p.dead && !p.down) underfoot(raid, p);
  const b = p.body;   // the head and the chest decide
  const frac = !p.maxHp ? 1 : b ? Math.min(p.hp / p.maxHp, b.hp.head / b.max.head, b.hp.chest / b.max.chest) : p.hp / p.maxHp;
  let beat = 0;
  if (p.down && raid.lying) beat = lying(raid.lying, dt);
  else if (!p.dead && frac < 0.4) beat = 0.25 + (0.4 - frac) / 0.4 * 0.75;
  beat = Math.round(beat * 20) / 20;
  if (beat !== lastBeat) { lastBeat = beat; try { Audio.setHeartbeat(beat); } catch (e) { /* ignore */ } }
  // out of breath after a sprint, or badly hurt
  if (dt > 0 && !p.dead) {
    const st = p.stamina ?? 100;
    winded = st < 25 || (winded && st < 60);
    breathT -= dt;
    if (breathT <= 0 && (frac < 0.3 || winded)) {
      play(frac < 0.3 ? 'breath_hurt' : 'breath', { vol: frac < 0.3 ? 1 : 0.7 + (60 - Math.min(60, st)) / 100 });
      breathT = frac < 0.3 ? 3.5 + Math.random() * 2.5 : 1.7 + st / 60;
    }
  }
  // heavy suppression briefly dulls the soundscape; the pause menu handles its own muffle
  const dull = paused || !going(raid) ? 0 : soundscape(raid, dt);
  if (!paused) {
    const m = Math.max(dull && Math.round(dull * 20) / 20, Math.round(Math.min(0.6, Math.max(0, raid.suppress - 0.5)) * 10) / 10);
    if (m !== lastMuffle) { lastMuffle = m; try { Audio.setMuffle(m); } catch (e) { /* ignore */ } }
  } else lastMuffle = -1;
  if (dt > 0) fx(() => {
    FX.trails(raid.bullets);
    FX.update(dt);
    const sd = raid.supplyDrop;
    if ((sd || hissing) && going(raid)) { Audio.loop('supply', sd?.active ? 'flare' : null, sd || undefined); hissing = !!sd; }   // (another page's world may take the crate away again: supply.js lift)
    // it dies down over its last seconds; nothing to paint while it is far off the screen
    if (sd?.active && d2(sd.x, sd.y) < 1200 * 1200) {
      const x = sd.x + SUPPLY.flare[0], y = sd.y + SUPPLY.flare[1];
      FX.flare(x, y, dt, (SUPPLY.burn - sd.t) / 8, d2(x, y) < (raid.view.R || raid.cond.visRange) ** 2 && raid.los(raid.player.x, raid.player.y, x, y));
    }
  });
}

/** Per-raid setup for presentation modules (call after FX.reset at raid start). */
export function presentBegin(raid) {
  lastBeat = lastSec = -1; lastMuffle = -1; breathT = handsT = 0; winded = hissing = false; resetSoundscape();
  try { Audio.setRain(raid.cond && raid.cond.fog === 'rain' ? 1 : 0); } catch (e) { /* ignore */ }   // before the ambience of the map starts
  fx(() => FX.setCollider((x, y) => raid.map.blocksMove(Math.floor(x / 32), Math.floor(y / 32))));
}
