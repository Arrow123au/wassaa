// Tiny synchronous event bus (core). The simulation emits; presentation (audio/fx/hud) listens.
const handlers = new Map();

export function on(type, fn) {
  if (!handlers.has(type)) handlers.set(type, []);
  handlers.get(type).push(fn);
  return () => off(type, fn);
}

export function off(type, fn) {
  const a = handlers.get(type);
  if (!a) return;
  const i = a.indexOf(fn);
  if (i >= 0) a.splice(i, 1);
}

export function emit(type, data) {
  const a = handlers.get(type);
  if (!a) return;
  for (let i = 0; i < a.length; i++) {
    try { a[i](data); } catch (e) { console.error('[event ' + type + ']', e); }
  }
}

export function clearAll() { handlers.clear(); }

/*
Simulation events (payload fields):
 shot        { a, x, y, ang, wclass }                 muzzle position
 impact      { x, y, ang, surface, block, b }         bullet stopped by wall/cover/water
 hit         { target, from, zone, dmg, blocked, x, y, ang, armor }
 death       { a, killer }
 whiz        { x, y }                                  bullet passed close to the player
 dry         { a }                                     empty magazine click
 reload      { a, phase: 'start'|'done' }
 swap        { a, phase: 'start'|'done' }
 heal        { a, phase: 'start'|'done'|'cancel', it }
 step        { a, x, y, surface, mode }
 bleed       { a }                                     bleeding started/increased
 search      { c, done }                               an item revealed while searching
 loot_open   { target }  loot_close {}
 pickup      { it }  drop { it }
 switch      { s }  door { tx, ty }
 signal      { phase: 'pulse'|'located'|'secured', at }  霧中通信
 supply_drop { drop }                                 the supply crate is down and its flare burns (raid/supply.js)
 extract_open { ex }  extract_tick { ex, left }  extract_cancel { ex }
 siren       { ex }                                   a switch exit has just opened
 tide        { phase: 'start'|'tick', dmg }           the white tide after the time limit
 toast       { msg, kind: 'info'|'warn'|'good'|'bad' }
 alert       { a, level: 'suspicious'|'combat' }      AI noticed something / spotted a hostile (voice cue)
 raid_end    { state, result }
 ui_buy      {}                                       a paid exit was opened (cash sound)
 render_quality { q, auto, slow }                     the renderer lowered the quality by itself
*/
