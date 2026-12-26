// What the person on this screen did in a raid, counted for 腕前 (js/game/skills.js): raid.deeds, one object per raid. It listens to
// the events of the simulation and looks at the runner once per step; it draws nothing, knows no profile and never asks raid.rng.
// Only first times count (a square, a box, a body, an enemy heard), only wounds that enemies made, only what is done to enemies:
// waiting, walking in circles, shooting walls and hurting oneself bring nothing.
//   raid.deeds.raw          { [skill]: points } so far, before the limits of gainOf()
//   raid.deeds.count(id, n) books something in
import { PLAYER, TILE as T } from '../config.js';
import { emit, on } from '../core/events.js';
import { clamp } from '../core/util.js';
import { DEED, GUN_SKILL, after, levelOf } from '../game/skills.js';

const ACTIVE = 30;                                  // s: hunger and thirst are kept off by somebody on his way, not by somebody who waits
const HEARD = [0.3, 30];                            // s between the sound of an enemy and the first sight of him
const SURPRISE = 5;                                 // s in which a surprised enemy has to fall
const PRESSED = 20;                                 // s after a hit by an enemy in which smoke and decoys are more than fireworks
const LOAD = 0.7;                                   // share of the comfortable weight from which a load is a load
const NEAR = 14 * T;                                // sneaking past somebody: within this distance
const NOTE = { first: 20, gap: 20, most: 3 };       // toasts: not in the first seconds, s between two, how many in a raid
const WALKED = 1, LOADED = 2, RAN = 4, CREPT = 8;   // what a square has seen
const ON_GUARD = new Set(['suspicious', 'investigate', 'search', 'combat']);

/** How far away (px) the runner makes out the noise n. The HUD draws its sound marks from the same number. */
export function earshot(p, n) {
  const k = n.kind, r = n.r || 100, ears = 1 + clamp(p.feels ? p.feels('hear') : 0, -60, 60) / 100;
  return ears * (k === 'shot' ? clamp(r * 1.25, 500, 1500) : k === 'step' || k === 'voice' ? clamp(r * 2.6, 110, 700) : clamp(r * 2.2, 200, 1500));
}

let listening = null;   // one raid at a time: a page that starts the next one without ending the last must not count twice

export class Deeds {
  /** points: those the player came with, as in profile.skills. Only the toasts need them. */
  constructor(points) {
    this.from = { ...points }; this.raw = {};
    this.off = null; this.t = 0;
    this.track = null; this.at = -1; this.movedAt = 0;          // squares, the one he stands on, when he last came to a new one
    this.guns = new WeakMap();                                  // gun -> { fired, hit, ever, n0 }: since it was loaded; ever: it has hit somebody in this raid
    this.hits = new Map(); this.met = new WeakSet(); this.heard = new Map(); this.crept = new Map(); this.surprised = new Map();
    this.lastNoise = null;
    this.boom = null; this.clouds = new WeakMap();
    this.owed = { light: 0, heavy: 0, frac: 0, surgery: 0, hp: 0 }; this.cut = null; this.gone = new Set();
    this.hp = null; this.water = 0; this.energy = 0;
    this.plates = 0; this.meals = 0; this.supply = false; this.done = new Set();
    this.said = new Set(); this.saidAt = NOTE.first - NOTE.gap; this.dirty = false;
  }

  count(id, n) { if (n > 0) { this.raw[id] = (this.raw[id] || 0) + n; this.dirty = true; } }

  /** The sums of the raid, short enough for a log. */
  result() { const o = {}; for (const id in this.raw) o[id] = Math.round(this.raw[id] * 100) / 100; return o; }

  /** Once, whatever comes of it afterwards: a box, a body, a lock. */
  first(thing) { return !this.done.has(thing) && !!this.done.add(thing); }

  listen(raid) {
    if (listening && listening !== this) listening.stop();
    listening = this;
    const mine = (a) => a === raid.player, foe = (a) => !!a && a.kind === 'ai', killed = (e) => { if (foe(e.a) && mine(e.killer)) this.killed(raid, e.a); };
    const offs = [
      on('shot', (e) => { if (mine(e.a)) this.gun(e.a).fired++; }),
      on('reload', (e) => { if (mine(e.a)) this.reloaded(raid, e); }),
      on('bleed', (e) => { if (mine(e.a) && e.part) this.cut = e.heavy ? 'heavy' : 'light'; }),   // the hit that made it follows at once
      on('hit', (e) => { if (mine(e.target)) this.wounded(raid, e, foe(e.from)); else if (mine(e.from) && foe(e.target)) this.struck(raid, e.target); }),
      on('death', killed), on('kill', killed),
      on('heal', (e) => { if (mine(e.a) && e.phase === 'done') this.treated(raid.player, e.did || []); }),
      on('search', (e) => { if (e.done && this.first(e.c)) this.count('search', DEED.box[clamp(e.c.tier | 0, 0, 3)]); }),
      on('loot_open', (e) => { const l = e.target; if (l && l.type === 'corpse' && this.first(l.obj)) this.count('search', DEED.corpse); }),
      on('unlock', (e) => { if (e.phase === 'done' && mine(e.a) && this.first(e.c.lock || e.c)) this.count('lock', e.way === 'key' ? DEED.key : e.way === 'pick' ? DEED.tool : DEED.force); }),
      on('door', (e) => { if (mine(e.a) && this.first('door' + e.tx + ',' + e.ty)) this.count('lock', DEED.key); }),
      on('signal', (e) => { if (e.phase !== 'pulse' && !e.far && this.first('signal ' + e.phase)) this.count('ear', DEED.radio); }),
      on('toss', (e) => { if (mine(e.a) && e.phase === 'out' && (e.kind === 'smoke' || e.kind === 'decoy') && this.pressed(raid)) this.count('throw', DEED.smoke); }),
      on('boom', (e) => { this.boom = mine(e.by) ? { x: e.x, y: e.y, r: e.r, kind: e.kind, hurt: new Set(), blind: new Map(raid.actors.map((a) => [a, a.blindT || 0])) } : null; }),
      on('help', (e) => { if (e.phase === 'up' && raid.party[e.to?.seat] === e.to && this.first(e.to)) this.count('heal', DEED.help); }),      // one of us, once: nobody lies down for the other to practise
      on('burn', (e) => { if (e.c && mine(e.c.by) && foe(e.a)) { let s = this.clouds.get(e.c); if (!s) this.clouds.set(e.c, s = new Set()); this.caught(s, e.a); } }),
    ];
    this.off = () => { for (const f of offs) f(); };
  }

  /** The raid is over: nothing is counted from here on. */
  stop() { if (this.off) this.off(); this.off = null; if (listening === this) listening = null; }

  /** Once per step of the simulation, after everybody has moved, shot and been seen. */
  step(raid, dt) {
    if (raid.state !== 'play') return;
    if (!this.off) this.listen(raid);
    if (raid.player.down) return;                   // on the ground there is nothing to learn
    const p = raid.player, b = p.body;
    this.t += dt;
    this.feet(raid, p);
    this.ears(raid, p);
    if (this.boom) {   // a flash says nobody whom it blinds: look at them in the same step
      const o = this.boom;
      if (o.kind === 'flash') for (const a of raid.actors) if (a.kind === 'ai' && !a.dead && (a.blindT || 0) > (o.blind.get(a) || 0)) this.caught(o.hurt, a);
      this.boom = null;
    }
    if (b) {
      if (b.water >= 50 && b.energy >= 50 && this.t - this.movedAt < ACTIVE) this.count('food', DEED.fed * dt / 60);
      this.water = b.water; this.energy = b.energy;
    }
    this.hp = p.hp;
    if (!this.supply && raid.supplyDrop && raid.supplyDrop.reached) { this.supply = true; this.count('ear', DEED.crate); }
    if (this.dirty && this.t - this.saidAt >= NOTE.gap && this.said.size < NOTE.most) this.note(raid);
  }

  // ---------------------------------------------------------------- ways
  feet(raid, p) {
    const W = raid.map.w, i = Math.floor(p.y / T) * W + Math.floor(p.x / T);
    if (i === this.at) return;
    const start = this.at < 0;
    if (!this.track) this.track = new Uint8Array(W * raid.map.h);
    this.at = i;
    if (start || !p.moving) return;                 // a step into the next square counts, not the place where he was put down
    const was = this.track[i];
    let now = was | WALKED;
    if (!was) this.movedAt = this.t;
    if (!(was & LOADED) && p.weight >= LOAD * (PLAYER.weight.soft + ((p.fit && p.fit.carry) || 0))) { now |= LOADED; this.count('carry', DEED.haul); }
    if (!(was & RAN) && p.sprinting) { now |= RAN; this.count('run', DEED.sprint); }
    if (!(was & CREPT) && p.sneaking) {
      let best = null, d = NEAR * NEAR;
      for (const a of raid.actors) {
        if (a.kind !== 'ai' || a.dead || !a.brain || ON_GUARD.has(a.brain.state) || (this.crept.get(a) || 0) >= DEED.stalkMax) continue;
        const l = (a.x - p.x) ** 2 + (a.y - p.y) ** 2;
        if (l < d) { d = l; best = a; }
      }
      if (best) { now |= CREPT; this.crept.set(best, (this.crept.get(best) || 0) + 1); this.count('quiet', DEED.stalk); }
    }
    this.track[i] = now;
  }

  // ---------------------------------------------------------------- ears: heard first, seen later
  ears(raid, p) {
    const l = raid.noises;
    for (let i = l.length - 1; i >= 0 && l[i] !== this.lastNoise; i--) {
      const n = l[i], a = n.src;
      if (!a || a.kind !== 'ai' || a.dead || a.seenByPlayer || this.met.has(a) || n.kind === 'impact') continue;
      const R = earshot(p, n);
      if ((n.x - p.x) ** 2 + (n.y - p.y) ** 2 <= R * R) { const h = this.heard.get(a); if (h) h[1] = this.t; else this.heard.set(a, [this.t, this.t]); }
    }
    if (l.length) this.lastNoise = l[l.length - 1];
    for (const a of raid.actors) {
      if (!a.seenByPlayer || a === p || this.met.has(a)) continue;
      this.met.add(a);
      const h = this.heard.get(a);
      if (h && !a.dead && this.t - h[0] > HEARD[0] && this.t - h[1] < HEARD[1]) this.count('ear', DEED.heard);
      this.heard.delete(a);
    }
  }

  // ---------------------------------------------------------------- the gun
  gun(a) {
    const w = a.activeWeapon();
    if (!w) return { fired: 0 };
    let g = this.guns.get(w);
    if (!g) this.guns.set(w, g = { fired: 0, hit: false, ever: false, n0: 0 });
    return g;
  }

  reloaded(raid, e) {
    const a = e.a, w = a.activeWeapon(), g = this.gun(a);
    if (!w || e.phase === 'one') return;
    if (e.phase === 'start') { g.n0 = w.ld ? w.ld.n : 0; return; }
    if (e.clear) { if (g.ever || this.pressed(raid)) this.count('load', DEED.unjam); return; }
    const mag = (a.weaponDef() || {}).mag || 30;
    if (!w.ld || w.ld.n <= g.n0) return;
    if (g.hit && g.fired >= mag / 3) this.count('load', DEED.reload);
    g.fired = 0; g.hit = false;
  }

  struck(raid, a) {
    const cls = a.lastHit && a.lastHit.cls, id = GUN_SKILL[cls], n = this.hits.get(a) || 0;
    if (!n && !(a.brain && (a.brain.state === 'combat' || a.brain.state === 'search'))) this.surprised.set(a, this.t);
    this.hits.set(a, n + 1);
    if (cls === 'blade') return;
    if (cls === 'throw') { if (this.boom) this.caught(this.boom.hurt, a); return; }
    if (id && n < DEED.hitMax) this.count(id, DEED.hit);
    const g = this.gun(raid.player);
    if (g.fired) g.hit = g.ever = true;
  }

  killed(raid, a) {
    const id = GUN_SKILL[a.lastHit && a.lastHit.cls], s = this.surprised.get(a);
    if (id) this.count(id, DEED.kill);
    if (s !== undefined && this.t - s <= SURPRISE) this.count('quiet', DEED.ambush);
  }

  caught(set, a) { if (set.size < DEED.throwMax && !set.has(a)) { set.add(a); this.count('throw', DEED.throw); } }

  /** An enemy is after him, or was a moment ago. */
  pressed(raid) {
    return this.t - (this.foeAt ?? -99) < PRESSED || raid.actors.some((a) => a.kind === 'ai' && !a.dead && a.brain && a.brain.state === 'combat' && a.brain.tgt === raid.player);
  }

  // ---------------------------------------------------------------- the body
  wounded(raid, e, byFoe) {
    const p = raid.player, cut = this.cut, hp = p.hp, lost = this.hp === null ? 0 : this.hp - hp;
    this.cut = null; this.hp = hp;
    const gone = p.body && e.part && p.body.hp[e.part] <= 0 && !this.gone.has(e.part);
    if (gone) this.gone.add(e.part);
    if (!byFoe) return;
    this.foeAt = this.t;
    if (e.armored && this.plates < DEED.plateMax) { this.plates++; this.count('wear', DEED.plate); }
    const o = this.owed;
    if (lost > 0) o.hp += lost;
    if (cut) o[cut]++;
    if (e.broke) o.frac++;
    if (gone) o.surgery++;
  }

  treated(p, did) {
    const o = this.owed, b = p.body;
    for (const k of ['light', 'heavy', 'frac', 'surgery']) if (did.includes(k) && o[k] > 0) { o[k]--; this.count('heal', DEED[k]); }
    if (did.includes('surgery')) this.gone = new Set([...this.gone].filter((k) => b.hp[k] <= 0));   // it can be shot to pieces again
    const back = Math.min(o.hp, Math.max(0, p.hp - (this.hp ?? p.hp)));
    if (back > 0) { o.hp -= back; this.count('heal', back * DEED.hp); }
    this.hp = p.hp;
    if (b && this.meals < DEED.mealMax && Math.max(0, b.water - this.water) + Math.max(0, b.energy - this.energy) >= DEED.mealMin) { this.meals++; this.count('food', DEED.meal); }
    if (b) { this.water = b.water; this.energy = b.energy; }
  }

  // ---------------------------------------------------------------- one quiet line when a safe return would bring a level
  note(raid) {
    this.dirty = false;
    let best = null, won = 0;
    for (const id in this.raw) {
      if (this.said.has(id)) continue;
      const from = this.from[id] || 0, to = after(from, this.raw[id]);
      if (levelOf(to) > levelOf(from) && to - from > won) { won = to - from; best = id; }
    }
    if (!best) return;
    this.dirty = true;
    if (raid.inDanger()) { this.saidAt = this.t - NOTE.gap + 1; return; }      // not now: look again in a second
    this.said.add(best); this.saidAt = this.t;
    emit('skill', { id: best, lv: levelOf(after(this.from[best] || 0, this.raw[best])) });
  }
}
