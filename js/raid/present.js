// Presentation glue (core): simulation events → sound, particles, haptics and HUD cues.
// The simulation never imports audio/fx/hud; everything audible or visible that is not a
// persistent entity is triggered from here.
import { on } from '../core/events.js';
import { G } from '../core/state.js';
import { Audio } from '../core/audio.js';
import { FX } from '../render/fx.js';
import { Input } from '../core/input.js';
import { HUD } from '../ui/hud.js';
import { def } from '../game/itemutil.js';
import { TAU } from '../core/util.js';
import { SUPPLY } from '../config.js';

const isPlayer = (a) => !!a && a.kind === 'player';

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

let bound = false;

export function initPresent() {
  if (bound) return;
  bound = true;

  on('shot', (e) => {
    const a = e.a;
    fx(() => { FX.muzzle(e.x, e.y, e.ang, e.wclass, e.sup ? 2 : e.flash ? 1 : 0); FX.casing(a.x, a.y, e.ang, e.wclass); });
    if (isPlayer(a)) {
      fx(() => FX.shake(Math.min(0.3, 0.05 + (e.kick || 0.2) * 0.35), e.ang + Math.PI));
      try { Input.haptic('fire'); } catch (err) { /* ignore */ }
      play('shot', { wclass: e.wclass, vol: a.activeWeapon()?.id === 'smg_tern' ? 0.52 : 1 });
    } else {
      play('shot', { x: e.x, y: e.y, wclass: e.wclass, occluded: occluded(e.x, e.y) });
    }
  });

  on('impact', (e) => {
    if (e.surface === 'water') fx(() => FX.splash(e.x, e.y, 0.6));
    else fx(() => FX.impact(e.x, e.y, e.ang, e.surface, e.nx, e.ny, e.block ? 1 : 0.6)); // leaves its own decal
    if (d2(e.x, e.y) < 640 * 640) {
      const ric = e.block === 2 && (e.surface === 'metal' || e.surface === 'concrete') && Math.random() < 0.25;
      play(ric ? 'ricochet' : 'hit_wall', { x: e.x, y: e.y, surface: e.surface });
    }
  });
  // thrown things, burns and locks: the picture only
  on('boom', (e) => fx(() => FX.boom(e.kind, e.x, e.y, e.r, 1 - Math.sqrt(d2(e.x, e.y)) / (e.r * 2 + 260), G.raid.map.surfaceAt(e.x, e.y))));
  on('bounce', (e) => fx(() => FX.bounce(e.x, e.y, e.surface)));
  on('decoy', (e) => fx(() => FX.pop(e.x, e.y)));
  on('burn', (e) => fx(() => FX.burn(e.a.x, e.a.y, e.kind)));
  on('unlock', (e) => fx(() => FX.pry(e.c.x, e.c.y, e.phase, e.way)));

  on('hit', (e) => {
    const t = e.target;
    if (!e.blocked) fx(() => FX.blood(e.x, e.y, e.ang, Math.min(3, 0.6 + e.dmg / 22)));
    const snd = e.armored ? (e.zone === 'head' ? 'hit_helmet' : 'hit_armor') : 'hit_flesh';
    if (isPlayer(t)) {
      play(snd);
      play('hurt', { vol: Math.min(1, 0.4 + e.dmg / 40) });
      try { Input.haptic('hurt'); } catch (err) { /* ignore */ }
      fx(() => FX.shake(Math.min(0.7, 0.2 + e.dmg / 60), e.ang));
      const from = e.from ? Math.atan2(e.from.y - t.y, e.from.x - t.x) : e.ang + Math.PI;
      hud(() => HUD.damage(from, e.dmg));
    } else {
      play(snd, { x: e.x, y: e.y });
      if (isPlayer(e.from)) {
        hud(() => HUD.hitMarker(e.armored && e.blocked ? 'armor' : 'hit'));
        try { Input.haptic('hit'); } catch (err) { /* ignore */ }
      }
    }
  });

  on('death', ({ a, killer }) => {
    play('death', { x: a.x, y: a.y, occluded: occluded(a.x, a.y) });
    fx(() => FX.blood(a.x, a.y, a.face || 0, 2));
    fx(() => FX.decal('pool', a.x, a.y, a.face || 0));
    if (isPlayer(killer) && !isPlayer(a)) {
      hud(() => HUD.hitMarker('kill'));
      hud(() => HUD.feed((a.name || '敵') + 'を倒した', 'good'));
    }
  });

  on('whiz', (e) => play('whiz', { x: e.x, y: e.y }));
  on('dry', ({ a }) => { if (isPlayer(a)) play('dry'); });

  on('reload', ({ a, phase }) => {
    const name = phase === 'done' ? 'reload_done' : 'reload';
    if (isPlayer(a)) play(name);
    else if (d2(a.x, a.y) < 420 * 420) play(name, { x: a.x, y: a.y, vol: 0.6 });
  });

  on('swap', ({ a, phase }) => { if (phase === 'start' && isPlayer(a)) play('swap'); });

  on('heal', ({ a, phase, it }) => {
    if (!isPlayer(a) || phase !== 'start' || !it) return;
    const u = def(it).use || {};
    play(u.stopBleed && !u.heal ? 'bandage' : 'heal');
  });

  on('step', (e) => {
    const a = e.a;
    if (isPlayer(a)) play('step', { surface: e.surface, mode: e.mode });
    else if (d2(e.x, e.y) < 560 * 560) play('step', { x: e.x, y: e.y, surface: e.surface, mode: e.mode, occluded: occluded(e.x, e.y) });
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
  on('open', ({ c }) => play('open', { x: c.x, y: c.y }));
  on('search', (e) => { if (e.c) play(e.done ? 'zip' : 'search', { x: e.c.x, y: e.c.y, vol: 0.7 }); });
  on('pickup', () => { play('pickup'); try { Input.haptic('pickup'); } catch (err) { /* ignore */ } });
  on('drop', () => play('drop'));
  on('switch', ({ s }) => play('switch', { x: s.x, y: s.y }));
  on('signal', ({ phase }) => {
    play(phase === 'pulse' ? 'signal' : phase === 'located' ? 'signal_lock' : 'pickup');
    if (phase === 'located') { try { Input.haptic([18, 55, 18]); } catch (e) { /* ignore */ } }
  });
  on('door', (e) => play('door_unlock', { x: e.tx * 32 + 16, y: e.ty * 32 + 16 }));
  on('extract_open', () => play('extract_open'));
  on('extract_tick', () => { play('extract_tick'); try { Input.haptic(12); } catch (err) { /* ignore */ } });
  on('extract_cancel', () => play('ui_error', { vol: 0.5 }));
  on('siren', ({ ex }) => play('siren', { x: ex.x + ex.w / 2, y: ex.y + ex.h / 2 }));
  on('supply_drop', ({ drop }) => play('supply', { x: drop.x, y: drop.y }));
  on('alert', ({ a, level }) => {
    if (!a || level !== 'combat') return;
    if (d2(a.x, a.y) < 760 * 760) play('voice_alert', { x: a.x, y: a.y, occluded: occluded(a.x, a.y) });
  });
  on('ui_buy', () => play('ui_buy'));
}

let lastBeat = -1, lastMuffle = -1;

/**
 * Per-frame presentation update (listener position, heartbeat, muffling, particles).
 * @param {import('./raid.js').Raid} raid
 * @param {number} dt simulation dt this frame (0 while paused)
 * @param {boolean} paused
 */
export function present(raid, dt, paused) {
  const p = raid.player;
  try { Audio.setListener(p.x, p.y); } catch (e) { /* ignore */ }
  const frac = p.maxHp ? p.hp / p.maxHp : 1;
  let beat = 0;
  if (!p.dead && frac < 0.4) beat = 0.25 + (0.4 - frac) / 0.4 * 0.75;
  beat = Math.round(beat * 20) / 20;
  if (beat !== lastBeat) { lastBeat = beat; try { Audio.setHeartbeat(beat); } catch (e) { /* ignore */ } }
  // heavy suppression briefly dulls the soundscape; the pause menu handles its own muffle
  if (!paused) {
    const m = Math.round(Math.min(0.6, Math.max(0, raid.suppress - 0.5)) * 10) / 10;
    if (m !== lastMuffle) { lastMuffle = m; try { Audio.setMuffle(m); } catch (e) { /* ignore */ } }
  } else lastMuffle = -1;
  if (dt > 0) fx(() => {
    FX.trails(raid.bullets);
    FX.update(dt);
    const sd = raid.supplyDrop;
    // it dies down over its last seconds; nothing to paint while it is far off the screen
    if (sd?.active && d2(sd.x, sd.y) < 1200 * 1200) {
      const x = sd.x + SUPPLY.flare[0], y = sd.y + SUPPLY.flare[1];
      FX.flare(x, y, dt, (SUPPLY.burn - sd.t) / 8, d2(x, y) < raid.cond.visRange ** 2 && raid.los(raid.player.x, raid.player.y, x, y));
    }
  });
}

/** Per-raid setup for presentation modules (call after FX.reset at raid start). */
export function presentBegin(raid) {
  lastBeat = -1; lastMuffle = -1;
  fx(() => FX.setCollider((x, y) => raid.map.blocksMove(Math.floor(x / 32), Math.floor(y / 32))));
}
