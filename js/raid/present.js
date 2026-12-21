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
import { FACTION_NAMES } from '../data/tasks.js';
import { TAU } from '../core/util.js';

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
    fx(() => { FX.muzzle(e.x, e.y, e.ang, e.wclass); FX.casing(a.x, a.y, e.ang, e.wclass); });
    if (isPlayer(a)) {
      fx(() => FX.shake(Math.min(7, 1.2 + (e.kick || 0.2) * 6)));
      try { Input.haptic('fire'); } catch (err) { /* ignore */ }
      play('shot', { wclass: e.wclass });
    } else {
      play('shot', { x: e.x, y: e.y, wclass: e.wclass, occluded: occluded(e.x, e.y) });
    }
  });

  on('impact', (e) => {
    if (e.surface === 'water') fx(() => FX.splash(e.x, e.y));
    else {
      fx(() => FX.impact(e.x, e.y, e.ang, e.surface));
      if (e.block) fx(() => FX.decal('hole', e.x, e.y, e.ang, 1));
    }
    if (d2(e.x, e.y) < 640 * 640) {
      const ric = e.block === 2 && (e.surface === 'metal' || e.surface === 'concrete') && Math.random() < 0.25;
      play(ric ? 'ricochet' : 'hit_wall', { x: e.x, y: e.y, surface: e.surface });
    }
  });

  on('hit', (e) => {
    const t = e.target;
    if (!e.blocked) fx(() => FX.blood(e.x, e.y, e.ang, Math.min(3, 0.6 + e.dmg / 22)));
    const snd = e.armored ? (e.zone === 'head' ? 'hit_helmet' : 'hit_armor') : 'hit_flesh';
    if (isPlayer(t)) {
      play(snd);
      play('hurt', { vol: Math.min(1, 0.4 + e.dmg / 40) });
      try { Input.haptic('hurt'); } catch (err) { /* ignore */ }
      fx(() => FX.shake(3 + Math.min(9, e.dmg / 5)));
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
    fx(() => FX.blood(a.x, a.y, a.face || 0, 3));
    fx(() => FX.decal('blood', a.x, a.y, a.face || 0, 1.4));
    if (isPlayer(killer) && !isPlayer(a)) {
      hud(() => HUD.hitMarker('kill'));
      hud(() => HUD.feed((FACTION_NAMES[a.faction] || '敵') + 'を倒した', 'good'));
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
  });

  on('bleed', ({ a }) => fx(() => FX.blood(a.x, a.y, Math.random() * TAU, 0.5)));
  on('open', ({ c }) => play('open', { x: c.x, y: c.y }));
  on('search', (e) => { if (e.c) play(e.done ? 'zip' : 'search', { x: e.c.x, y: e.c.y, vol: 0.7 }); });
  on('pickup', () => { play('pickup'); try { Input.haptic('pickup'); } catch (err) { /* ignore */ } });
  on('drop', () => play('drop'));
  on('switch', ({ s }) => play('switch', { x: s.x, y: s.y }));
  on('door', (e) => play('door_unlock', { x: e.tx * 32 + 16, y: e.ty * 32 + 16 }));
  on('extract_open', () => play('extract_open'));
  on('extract_tick', () => { play('extract_tick'); try { Input.haptic(12); } catch (err) { /* ignore */ } });
  on('extract_cancel', () => play('ui_error', { vol: 0.5 }));
  on('siren', ({ ex }) => play('siren', { x: ex.x + ex.w / 2, y: ex.y + ex.h / 2 }));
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
  if (dt > 0) fx(() => FX.update(dt));
}
