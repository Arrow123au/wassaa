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
 death       { a, killer, fell }                      fell: he has been lying there since 'fall', and that was the picture and the sound of it
 fall        { a, killer }  rise { a }                 a real raid of several people: an enemy falls as this page sees it, by a hit of mine, and nothing is counted yet: 'death' follows
                                                      from the page that thinks for him, or he lives after all and stands up again (Raid.fell)
 kill        { a, killer }                             … or it is told late, or never, because killer has gone home in that moment: he counts, and there is no 'death' (Raid.credit, end)
 whiz        { x, y }                                  bullet passed close to the player
 dry         { a }                                     empty magazine click
 jam         { a, w }                                  a round is stuck: pulling the trigger again or reloading clears it
 reload      { a, phase: 'start'|'one'|'done', clear }  one: a single round went in; clear: a stoppage
 swap        { a, phase: 'start'|'done' }
 heal        { a, phase: 'start'|'done'|'cancel', it }
 step        { a, x, y, surface, mode }
 bleed       { a }                                     bleeding started/increased
 open        { c }                                     a container is opened by anybody
 search      { c, done }                               an item revealed while searching; like loot_open, pickup and drop only ever the one on this screen
 rare        { id }                                    a 幻 item came to light: once per raid and kind
 loot_open   { target }  loot_close {}
 unlock      { a, phase: 'start'|'tick'|'done'|'cancel', way, c }  a lock is opened, with a key or by force (raid/lock.js)
 pickup      { it }  drop { it }
 switch      { s, a }  door { a, tx, ty }                a: who has done it (null: nobody knows)
 signal      { phase: 'pulse'|'located'|'secured', at, far, a }  霧中通信. far: one of the others is with it, not the one on this screen; a: who has just switched the receiver on, only with the first pulse
 supply_drop { drop }                                 the supply crate is down and its flare burns (raid/supply.js)
 extract_open { ex }  extract_tick { ex, left }  extract_cancel { ex }
 siren       { ex }                                   a switch exit has just opened, or the bell of the atoll
 atoll_warning { raid, site }  atoll_strike { raid, site, hit }  a chief marks the ground (site.pulse), and it goes off (raid/atoll.js)
 tide        { phase: 'start'|'tick', dmg }           the white tide after the time limit
 skill       { id, lv, port }                         腕前: a safe return would bring level lv (raid/deeds.js); port: the level is there (game/skills.js)
 toast       { msg, kind: 'info'|'warn'|'good'|'bad' }
 toss        { a, phase: 'start'|'out', it, kind }    something is thrown (raid/throw.js)
 bounce      { x, y, kind, surface }                  … it hits the ground
 boom        { x, y, kind, r, dur, by }               … it goes off
 decoy       { x, y }                                 … it makes its noise
 flashed     { dur }                                  the player is blinded
 charm       { phase: 'rise', a, x, y, r }            an お守り has held a up where he would have fallen, and lights up r px around him (raid/charm.js)
 burn        { a, kind, dmg, c }                      somebody stands in fire or gas; c: the cloud, with by
 alert       { a, level: 'suspicious'|'combat' }      AI noticed something / spotted a hostile (voice cue)
 radio       { a, phase: 'start'|'done' }             an enemy calls the others
 down        { a, killer }  up { a, by }              a, the one on this screen, lies on the ground and is up again (raid/down.js); by: who has helped him, null: nobody. Of the others: mate
 help        { phase: 'start'|'cancel'|'done'|'up', to }  I help one of the others up. done: my part of it; up: he stands (his page has the last word)
 raid_end    { state, result }
 call        { a, kind, x, y }                         合図 of a raid with others (js/ui/callui.js has the eight words): a has said it, the one on this screen or somebody else; x, y: the place he means
 mate        { phase, a, … }                          one of the others (js/net/coraid.js, coworld.js). phase: 'out' { exit: name or '' }, 'dead', 'quit' (left through the menu),
                                                      'down', 'up', 'away' (his page is in the background), 'back', 'lost' (nothing heard of him any more), 'found' (heard again),
                                                      'switch' { s }, 'pay' { ex }, 'vault' { d }, 'lock' { c }; and without a: 'alone' (nobody else is left in the raid),
                                                      'cut' (this page has no line; the enemies stand still), 'joined' (it is back), 'solo' (it goes on alone, for good)
 ui_buy      { ex }                                   a paid exit was opened (cash sound)
 pocket      { a, c }                                 a rival takes the best piece out of a crate or a body (raid/ai.js)
 render_quality { q, auto, slow }                     the renderer lowered the quality by itself
*/
