// Actor: shared body/weapon/health logic for the player and AI (core). No DOM access.
import { COOP, PLAYER, COMBAT, NOISE, FACTION } from '../config.js';
import { charmOf, def, gearEffects, itemWeight, WEAR_MAX } from '../game/itemutil.js';
import { gunDef, jamChance, shotReach, shotWear } from '../game/gun.js';
import { allItems, findItem, removeItem, countItem, autoPlaceAny, loadRounds, unloadRounds } from '../game/inventory.js';
import { clamp, DEG, turnToward } from '../core/util.js';
import { emit } from '../core/events.js';
import { ward } from '../game/atoll.js';
import { plateWear, SWING } from './melee.js';
import { CALIBERS } from '../data/gunsys.js';
import { finishThrow } from './throw.js';
import { TRAITS } from '../data/traits.js';
import { arm, handTrait, shotTrait } from './traits.js';
import { NO_SKILLS, gunSkill } from '../game/skills.js';
import { BODY, WORN_ONLY, WOUND, applyUse, bleeds, capped, condition, dead as bodyDead, destroyed, embody, hurt, rollPart, tell, tickBody, wound } from './body.js';

// s after the last hit until an enemy has stopped its bleeding: hit by another enemy / by the runner
const AI_BIND = 10, AI_BIND_RUNNER = 30;
const BOSS_AVA = 0.35;                   // of the damage other enemies do to a boss: he is still there when the runner comes
const STRIDE = { sneak: 44, walk: 56, sprint: 70 };
const LEAP = 64;                         // px in one frame: farther, a figure moved by another page has been set there and has not walked
/** How fast a material wears when it is hit (× the damage it takes). */
const MAT_WEAR = { aramid: 1, poly: 0.9, steel: 0.62, alu: 0.95, ceramic: 1.35, titan: 0.72, comp: 0.82 };
const FIRST_HIT = 8, WARNING = 0.9;                      // s without a hit after which the next one never finds the player's head (a fight is over, see FIGHT_GAP in ai.js), nor does any other for WARNING s
const FIRST_BURST = 0.65;                // the beginning of WARNING: unaimed hits go to belly and limbs (body.js rollPart)
const FACE = 0.22, NECK = 0.25;          // of the hits to the head: into the open face of a helmet, to the neck
const GEAR = ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'];
const NO_PERKS = Object.freeze({}), NO_WORN = Object.freeze({});
const LONG_HAUL = 5;                     // kg beyond the limit a master of 荷運び still runs with
const HALF_LOADED = 10;                  // s a master of 弾込め remembers how far he was
let _nextId = 1, _shot = 0;
/** What a round of one of the others does on its way here as well. pin: whom it only passes nobody tells, that is seen where the enemies think; bore, dawn: it flies over low cover. What it does to whom it hits his own page says. */
const ALONG = new Set(['pin', 'bore', 'dawn']);

/**
 * What kg on the back do, with `more` kg of extra strength and what the runner knows about carrying (skillSet().carry): { speed ×,
 * drain (breath a sprint costs ×), rattle (what the steps gain in loudness), heavy (too much to run with), soft, hard (limits in kg) }
 */
export function loadEffect(kg, more = 0, skill = NO_SKILLS.carry) {
  const W = PLAYER.weight, over = kg - W.soft - more, span = W.hard - W.soft, run = skill.top ? LONG_HAUL : 0, pull = W.drain * clamp(kg / W.hard, 0, 1.5);
  return {
    speed: over <= 0 ? 1 : over <= span ? 1 - (1 - W.slow) * over / span : Math.max(W.min, W.slow - (over - span) * 0.02),
    drain: 1 + pull * (1 + skill.load), rattle: Math.max(0, 1 + pull - 1.6), heavy: over > span + run, soft: W.soft + more, hard: W.hard + more + run,
  };
}

export class Actor {
  /**
   * @param {object} o { kind, faction, x, y, inv, name?, hp?, r?, face?, sk?, perks?, seat?, remote? }
   * seat: the place of one of the people in raid.party; remote: he plays on another page, here he is only a figure (party.js)
   * sk: skillSet() of the player whose runner this is, perks: his lasting bonuses (withSkills), both worked out once, when the raid begins
   * inv = { primary, secondary, armor, helmet, aux, rig, backpack, pockets, pouch, carry? }
   */
  constructor(o) {
    const f = FACTION[o.faction] || FACTION.runner;
    this.id = _nextId++;
    this.sk = o.sk || NO_SKILLS; this.perks = o.perks || NO_PERKS;
    this.kind = o.kind || 'ai';            // 'player': one of the people, not always the one on this screen (Raid.isMe)
    this.seat = o.seat || 0; this.remote = !!o.remote;
    this.down = false; this.away = false; this.left = false;   // on the ground; his page is in the background; not in this raid any more
    this.rest = 0;             // s that one of the others can still lie there, as his page has said it last. Of my own player raid/down.js knows it
    this.worn = NO_WORN; this.mist = 0; this.clank = 0;        // what clothes and お守り do (gearFx); of it what the page needs to know that thinks for the enemies: how late they notice him, and how quiet he is on metal, in %
    this.safeT = 0; this.eased = null;                         // s in which nothing hurts him (raid/charm.js); the first shot that has hit him in this raid, which 初弾の守り softens
    this.raised = 0; this.mercy = 0;                           // raid/down.js: s that I wait for him to stand up; and s after that in which no enemy turns on him
    this.gone = '';            // … and why: 'out' through an exit, 'quit' through the menu or by closing the page, 'lost': nothing was heard of him for too long
    this.doing = '';           // what one of the others is busy with: '' or a word of ME.act (js/net/codec.js), 'search', 'exit', 'away' …
    this.silent = 0;           // s since his page was last heard, 0 as long as that is not worth a word (js/net/coraid.js)
    this.loud = 1;             // how loud his steps are, ×, where it cannot be worked out here: one of the others
    this.reach = null;         // … and from how many px a shot of each of his guns is heard: nobody here knows its parts, nor the round in it
    this.lag = 0;              // s until his page knows what an enemy does here, and as many again until this one knows how he takes it: the enemies wait for him less long (js/net/coraid.js)
    this.aiSkill = 1;          // how practised one of the people is: below 1 the enemies are gentler to him (ai.js skillVs)
    this.faction = o.faction || 'stray';
    this.name = o.name || f.name || '';
    this.x = o.x; this.y = o.y;
    this.r = o.r ?? f.r ?? 12;
    this.vx = 0; this.vy = 0;
    this.face = o.face ?? 0;
    this.aim = this.face;
    this.speed = 0;
    this.maxHp = o.hp ?? f.hp ?? 100;
    this.hp = this.maxHp;
    this.bleed = 0;
    this.healMul = 1;          // med use time × (隠れ家 医務室 perk, player only)
    this.bleedMul = 1;         // bleed damage × (same)
    this.stamina = PLAYER.stamina.max;
    this.staminaT = 0;
    this.sprinting = false; this.sneaking = false; this.moving = false;
    this.inv = o.inv || { primary: null, secondary: null, armor: null, helmet: null, rig: null, backpack: null, pockets: null, pouch: null };
    this.weapons = [null, null];
    this.wi = 0; this.gunOf = null; this.gunNow = null;
    this.armor = null; this.helmet = null; this.aux = null;
    this.body = null; this.fit = null;   // the player's seven body parts (body.js) and how fit he is (condition())
    this.jams = new Set();                 // guns with a stoppage
    this.sense = { hear: 0, sight: 0, nv: 0, fog: 0, flash: 0, heat: 0, aim: 0 };   // what helmet and auxiliary gear add, in % (heat: tiles; nv: sight at night)
    this.rigReload = 1; this.heavy = false; this.drainMul = 1; this.rattle = 0;
    this.stun = 0; this.blindT = 0; this.burst = 0;
    this.slowT = 0; this.markT = -1; this.pinT = -1;   // what a round with a trait has left behind (traits.js)
    this.stillT = 0; this.restT = 99; this.drawnT = -99;    // s on the spot; s since the last shot; when the gun in hand was drawn
    this.toss = null; this.throwId = null;   // a throw in the making, and the throwable taken in hand (throw.js)
    this.reload = null; this.heal = null; this.swap = null;
    this.half = null; this.guarded = false;   // special effects of skills: a reload that was broken off { w, share, at }; the first round was caught by the armour
    this.swing = 0; this.fireCd = 0; this.dryCd = 0; this.bloom = 0;
    this.dead = false; this.deathT = 0; this.loot = null;
    this.cameAt = this.diedAt = 0;   // how late it was in the raid when he came in and when he died, for several pages that do not think for him at the same time (js/net/coworld.js)
    this.fallen = false;       // dead only as this page sees it (Raid.fell)
    this.seenByPlayer = false;
    this.hurtT = 99; this.warnT = -99; this.lastAttacker = null; this.bledBy = null; this.alert = 0; this.brain = null;
    this.dealt = [0, 0, 0, 0];   // damage the people have done to him, by seat
    this.stepAcc = 0;
    this.speedMul = 1;      // AI may lower
    this.accMul = 1;        // spread multiplier (AI skill)
    this.reloadMul = 1;
    this.infiniteAmmo = !this.me;
    this.god = false;
    this.loadMul = 1;
    this.wclass = null; this.armorTier = 0; this.helmetTier = 0; this.packSize = 0;
    this.syncFromInv();
  }

  /** Is he the one on this screen (Raid.isMe)? Only he pays, tires, gets hints and has the traits of his guns: the others do on their own pages. */
  get me() { return this.kind === 'player' && !this.remote; }

  /** Re-read equipment from inv (call after inventory changes). */
  syncFromInv() {
    const inv = this.inv;
    this.weapons[0] = inv.primary || null;
    this.weapons[1] = inv.secondary || null;
    if (!this.weapons[this.wi]) this.wi = this.weapons[0] ? 0 : 1;
    // a rig with plates is as good as a vest; with both on, the better one takes the hits
    const rig = inv.rig && def(inv.rig).tier ? inv.rig : null;
    this.armor = rig && inv.armor ? (def(rig).tier > def(inv.armor).tier ? rig : inv.armor) : inv.armor || rig || null;
    this.helmet = inv.helmet || null;
    if (this.kind === 'player') this.hasBlade = !!findItem(this.carriedGrids(), it => def(it).blade);
    this.aux = inv.aux && !(this.helmet && def(this.helmet).noaux) ? inv.aux : null;   // some helmets leave no room for it
    if (this.reload && !this.activeWeapon()) this.reload = null;
    this.rigReload = 1 + (inv.rig ? def(inv.rig).rld || 0 : 0) / 100;
    for (const k in this.sense) this.sense[k] = (this.helmet ? def(this.helmet)[k] || 0 : 0) + (this.aux ? def(this.aux)[k] || 0 : 0);
    if (this.body) this.dressBody();
    this.refreshLook();
    this.refreshLoad();
  }

  /** The player gets a body of seven parts (body.js): saved = what the last raid left of it, bonus = more hit points in %, base = lasting effects (this.perks). */
  giveBody(saved = null, bonus = 0, base = this.perks) {
    embody(this, saved, bonus).base = base;
    this.dressBody();
    this.bleed = bleeds(this.body);
    this.refreshLoad();
  }

  /** What clothes, a full set of them and the お守り do besides protecting and carrying: { effect: sum }. */
  gearFx() { return gearEffects({ armor: this.inv.armor, helmet: this.helmet, aux: this.aux, rig: this.inv.rig, backpack: this.inv.backpack, pockets: this.inv.pockets, pouch: this.inv.pouch }); }
  /** … worked out anew when the kit has changed, and never in between. */
  dressBody() {
    const w = this.worn = this.body.gear = this.gearFx();
    this.luck = charmOf(this.inv);                            // the お守り at work, for the sign on the screen
    for (const k of WORN_ONLY) if (w[k]) w[k] = capped(k, w[k]);
    this.mist = w.mist || 0; this.clank = w.metal || 0;
    this.fit = condition(this.body);
  }

  /** Sum of a sense from gear and medicine in %: hear, sight, nv, fog, flash, heat, aim. */
  feels(k) { return (this.sense[k] || 0) + ((this.fit && this.fit[k]) || 0); }

  refreshLook() {
    const w = this.activeWeapon();
    this.wclass = w ? def(w).wclass : null;
    this.lamp = Math.max((w && gunDef(w).lamp) || 0, (this.helmet && def(this.helmet).lamp) || 0);   // strength 0-3 (config.js LAMP)
    this.laser = !!(w && gunDef(w).laser);
    this.armorTier = this.armor ? (def(this.armor).tier || 0) : 0;
    this.helmetTier = this.helmet ? (def(this.helmet).tier || 0) : 0;
    const bp = this.inv.backpack;
    const g = bp ? def(bp).grid || [3, 3] : null;
    this.packSize = g ? (g[0] * g[1] >= 20 ? 2 : 1) : 0;
  }

  /** Total carried weight (kg). */
  totalWeight() {
    const inv = this.inv;
    let w = 0;
    for (const k of GEAR) w += itemWeight(inv[k]);
    for (const k of ['pockets', 'pouch']) if (inv[k]) for (const e of inv[k].items) w += itemWeight(e.it);
    return w;
  }

  refreshLoad() {
    if (!this.me) { this.loadMul = 1; return; }
    const l = loadEffect(this.weight = this.totalWeight(), (this.fit && this.fit.carry) || 0, this.sk.carry);
    this.heavy = l.heavy; this.drainMul = l.drain; this.rattle = l.rattle;
    let gearMul = 1;
    const used = this.sk.wear.gear;        // who is used to armour is slowed less by it, not by the bag
    for (const k of ['armor', 'helmet', 'rig', 'backpack']) { const it = this.inv[k]; if (it) { const m = def(it).speedMul || 1; gearMul *= used && k !== 'backpack' ? 1 - (1 - m) * (1 + used) : m; } }
    this.loadMul = l.speed * gearMul;
  }

  activeWeapon() { return this.weapons[this.wi] || null; }
  /** The gun in hand with its parts worked in (gun.js), or null. */
  weaponDef() {
    const w = this.activeWeapon();
    if (!w || this.kind === 'player' || this.dead) return w ? gunDef(w) : null;
    if (this.gunOf !== w) { this.gunOf = w; this.gunNow = gunDef(w); }   // no enemy changes the parts of his gun: asked for in every frame, worked out once
    return this.gunNow;
  }
  /** Does the gun in hand have a stoppage? */
  jammed() { const w = this.activeWeapon(); return !!w && this.jams.has(w); }
  ammoInMag() { const w = this.activeWeapon(); return w && w.ld ? w.ld.n : 0; }
  busy() { return !!(this.swing > 0 || this.reload || this.heal || this.swap || this.toss); }

  /** Grids the actor can pull ammo/meds from, in priority order. */
  carriedGrids() {
    const inv = this.inv;
    return [inv.rig && inv.rig.g, inv.pockets, inv.backpack && inv.backpack.g, inv.pouch].filter(Boolean);
  }

  /** Movement with acceleration and tile collision. ix,iy = desired direction (|v| <= 1). */
  moveInput(raid, ix, iy, dt, mode = 'walk') {
    const mag = Math.min(1, Math.hypot(ix, iy)), hand = this.kind === 'player' && !this.swap ? handTrait(this, this.weaponDef()) : '';
    let target = 0;
    if (mag > 0.05) {
      target = (PLAYER.speed[mode] || PLAYER.speed.walk) * this.speedMul * this.loadMul;
      if (this.heal) target = Math.min(target, PLAYER.speed.sneak);
      if (this.reload) target *= 0.85;
      if (this.fit) target *= this.fit.speed;
      if (this.hp < this.maxHp * 0.25) target *= 0.9 * (1 + (this.worn.grit || 0) / 100);
      if (this.stun > 0) target *= 0.6;
      if (this.slowT > 0) target *= TRAITS.slow.k;
      if (hand === 'light') target *= TRAITS.light.k;
      if (mode === 'sneak') target *= 1 + this.sk.quiet.sneak; else if (mode === 'sprint') target *= 1 + this.sk.run.fast; else if (mode === 'crawl') target = COOP.down.speed;      // on the ground (raid/down.js)
    }
    const tvx = mag > 0.05 ? (ix / mag) * target : 0;
    const tvy = mag > 0.05 ? (iy / mag) * target : 0;
    const a = PLAYER.accel * dt;
    const dvx = tvx - this.vx, dvy = tvy - this.vy;
    const dl = Math.hypot(dvx, dvy);
    if (dl <= a) { this.vx = tvx; this.vy = tvy; } else { this.vx += (dvx / dl) * a; this.vy += (dvy / dl) * a; }
    const p = raid.map.moveCircle(this.x, this.y, this.r, this.vx * dt, this.vy * dt);
    const mx = p.x - this.x, my = p.y - this.y;
    this.x = p.x; this.y = p.y;
    const moved = Math.hypot(mx, my);
    this.speed = dt > 0 ? moved / dt : 0;
    // kill velocity into walls so we don't keep pushing
    if (dt > 0 && moved < Math.hypot(this.vx, this.vy) * dt * 0.5) { this.vx = mx / dt; this.vy = my / dt; }
    this.moving = this.speed > 8;
    this.sprinting = mode === 'sprint' && this.moving;
    this.sneaking = mode === 'sneak' || mode === 'crawl';
    // stamina
    const S = PLAYER.stamina;
    if (this.sprinting && !this.remote) { this.stamina = Math.max(0, this.stamina - S.sprintDrain * this.drainMul * (hand === 'light' ? TRAITS.light.drain : 1) * (1 + this.sk.run.sprint) * dt); this.staminaT = 0; }
    else { this.staminaT += dt; if (this.staminaT > S.regenDelay) this.stamina = Math.min(S.max, this.stamina + S.regen * (this.fit ? this.fit.stam : 1) * dt); }
    if (this.moving) this.walked(raid, moved, hand);
  }

  /** How loud his steps are, ×, in this weather and on this ground. Of one of the others his own page has worked it out, but for the metal under his feet. */
  footfall(hand, cond, metal = false) {
    if (!this.fit) return metal && this.clank ? this.loud * (1 - this.clank / 100) : this.loud;
    const w = this.worn, soft = this.fit.quiet + ((cond && cond.fog === 'rain' && w.rain) || 0) + ((metal && w.metal) || 0);
    return (1 - clamp(soft, -50, 60) / 100) * (hand === 'hush' ? TRAITS.hush.k : 1) + this.rattle;   // a heavy pack rattles
  }

  /** The steps that belong to `moved` px of his way. */
  walked(raid, moved, hand) {
    if (this.down) return;                                     // nobody hears him crawl
    this.stepAcc += moved;
    const stride = STRIDE[this.sprinting ? 'sprint' : this.sneaking ? 'sneak' : 'walk'];
    if (this.stepAcc >= stride) {
      this.stepAcc = 0;
      const m = this.sprinting ? 'sprint' : this.sneaking ? 'sneak' : 'walk';
      const surface = raid.map.surfaceAt(this.x, this.y);
      raid.emitNoise(this.x, this.y, NOISE.step[m] * (surface === 'metal' ? 1.3 : 1) * this.footfall(hand, raid.cond, surface === 'metal'), 'step', this);
      emit('step', { a: this, x: this.x, y: this.y, surface, mode: m });
    }
  }

  /**
   * Another page moves him: one of the others, or an enemy while they are thought for elsewhere (js/net/coraid.js, coworld.js). Once a
   * frame, before the raid is updated. s: { x, y, aim, face?, gait: 'stand' | 'sneak' | 'walk' | 'sprint' }, as codec.js reads it. He stands
   * where s says; how fast he is and the steps to be heard are made here from the way he has gone.
   */
  showAt(raid, s, dt) {
    const dx = s.x - this.x, dy = s.y - this.y, way = Math.hypot(dx, dy), k = dt > 0 && way <= LEAP ? 1 / dt : 0, soft = Math.min(1, dt * 15);
    this.x = s.x; this.y = s.y; this.aim = s.aim; this.face = s.face ?? s.aim;
    this.vx += (dx * k - this.vx) * soft; this.vy += (dy * k - this.vy) * soft;      // the line is uneven, a stride is not
    this.speed = Math.hypot(this.vx, this.vy);
    this.moving = s.gait !== 'stand' && this.speed > 8;
    this.sneaking = s.gait === 'sneak'; this.sprinting = s.gait === 'sprint' && this.moving;
    if (this.moving && k) this.walked(raid, way, '');
  }

  /**
   * … and what he does with his hands: a word of ME.act or FOE.act (codec.js). How far he is with it nobody says; it is shown as long as it takes
   * most of them. tick() leaves these three alone where somebody is only shown, so nothing comes of them here. Does not touch `doing`.
   */
  showHands(act, dt) {
    if (act === 'strike' && !this.swingShown) { this.swing = SWING; emit('swing', { a: this }); }
    this.swingShown = act === 'strike';
    for (const [k, word] of [['reload', 'reload'], ['heal', 'heal'], ['toss', 'throw']]) {
      const o = this[k];
      if (act !== word) { this[k] = null; continue; }
      if (o) { o.t = Math.min(o.total * 0.95, o.t + dt); continue; }
      this[k] = { t: 0, total: k === 'reload' ? this.weaponDef()?.reload || 2 : k === 'heal' ? 3 : 0.6, it: null, shown: true };
      if (k !== 'toss') emit(k, { a: this, phase: 'start', it: null });
    }
  }

  faceTowards(angle, dt, rate = PLAYER.turnRate) { this.face = turnToward(this.face, angle, rate * dt); }

  /** A sound of the hands (reload, treatment): quieter from Lv 16 of 忍び on; a master makes none of it while he sneaks. */
  handNoise(raid, r, kind) {
    if (this.sk.quiet.top && this.sneaking) return;
    raid.emitNoise(this.x, this.y, r * (1 + this.sk.quiet.still), kind, this);
  }

  /** Per-frame timers shared by all actors. */
  tick(raid, dt) {
    if (this.dead) { this.deathT += dt; return; }
    this.hurtT += dt;
    if (this.swing > 0) this.swing -= dt;
    if (this.fireCd > 0) this.fireCd -= dt;
    if (this.dryCd > 0) this.dryCd -= dt;
    if (this.stun > 0) this.stun -= dt;
    if (this.slowT > 0) this.slowT -= dt;
    if (this.blindT > 0) this.blindT -= dt;
    if (this.mercy > 0) this.mercy -= dt;
    if (this.safeT > 0) this.safeT -= dt;
    this.stillT = this.speed > 8 ? 0 : this.stillT + dt;
    const wd = this.weaponDef();
    this.restT += dt;
    if (wd && this.bloom > 0) {
      const firing = this.restT < Math.min(COMBAT.gap[0], 60 / (wd.rpm || 300)) + COMBAT.gap[1];
      this.bloom = Math.max(0, this.bloom - (wd.bloomRecover || 10) * (firing ? COMBAT.settle : 1) * dt);
    }
    if (this.down || this.remote || (raid.world === 'shown' && this.kind === 'ai')) return;   // his wounds and what his hands do are decided on another page; and whoever lies on the ground (raid/down.js) gets no worse and does nothing
    // out of the fight they bind their wounds. The runner's hits bleed on for longer, but a few of them do not kill a boss
    // minutes after the runner has left.
    const by = this.bledBy || this.lastAttacker;
    if (this.body) {
      const carry = this.fit.carry;
      const cause = this.god ? null : tickBody(this, dt);
      this.fit = condition(this.body);
      if (this.fit.carry !== carry) this.refreshLoad();
      if (cause) { this.diedOf = cause; raid.kill(this, cause === 'bleed' ? by : null); return; }
    } else if (this.bleed > 0 && this.kind === 'ai' && this.hurtT > (by?.kind === 'player' ? AI_BIND_RUNNER : AI_BIND)) this.bleed = 0;
    if (this.body) { if (!this.bleed) this.bledBy = null; } else if (this.bleed > 0) {
      const loss = this.bleed * COMBAT.bleedDps * (this.bleedMul ?? 1) * dt;
      this.hp -= loss;
      if (by?.kind === 'player') this.dealt[by.seat] += loss;
      if (this.god) this.hp = Math.max(1, this.hp);
      if (this.hp <= 0) { raid.kill(this, by); return; }
    } else this.bledBy = null;
    if (this.reload) {
      this.reload.t += dt;
      if (this.sk.load.top && !this.reload.one && !this.reload.clear) this.half = { w: this.activeWeapon(), share: Math.min(0.95, this.reload.t / this.reload.total), at: raid.t };
      if (this.reload.one) this.feedOne(raid); else if (this.reload.t >= this.reload.total) this.finishReload(raid);
    }
    if (this.swap) {
      this.swap.t += dt;
      if (this.swap.t >= this.swap.total) {
        this.wi = this.swap.to; this.swap = null; this.drawnT = raid.t; this.refreshLook();
        emit('swap', { a: this, phase: 'done' });
      }
    }
    if (this.heal) {
      this.heal.t += dt;
      if (this.heal.t >= this.heal.total) this.finishHeal(raid);
    }
    if (this.toss) {
      this.toss.t += dt;
      if (this.toss.t >= this.toss.total) finishThrow(raid, this);
    }
  }

  /** Player-only feedback toast, throttled per message (gap s of raid time). */
  hint(raid, msg, kind = 'info', gap = 2) {
    if (!this.me) return false;
    const t = raid.t || 0, h = this.hintT || (this.hintT = {});
    if (h[msg] != null && t - h[msg] < gap) return false;
    h[msg] = t;
    emit('toast', { msg, kind });
    return true;
  }

  /** Attempt one shot (respects fire rate). Returns true if a shot was fired. straight: a single round goes exactly where the gun points (showShot). */
  tryFire(raid, straight = false) {
    const w = this.activeWeapon();
    if (!w || this.dead || this.fireCd > 0 || this.busy()) return false;
    const d = gunDef(w);
    if (this.jams.has(w)) {   // click: the next pull of the trigger clears the stoppage
      if (this.dryCd <= 0) { emit('dry', { a: this }); this.dryCd = 0.45; this.startReload(raid); }
      return false;
    }
    if (!w.ld || w.ld.n <= 0 || !w.ld.a) {
      if (this.dryCd <= 0) { emit('dry', { a: this }); this.dryCd = 0.45; }
      this.wantReload = true;
      return false;
    }
    if (this.sprinting) return false;
    const ammo = def(w.ld.a), tr = shotTrait(raid, this, w, d);
    if (!tr.free && !this.remote) w.ld.n--;
    // what the last frame ran over counts: without it every gun fires in whole frames, and 550 a minute is the same as 640
    this.fireCd = 60 / ((d.rpm || 300) * tr.rate) + Math.min(0, this.fireCd);
    this.restT = 0;
    const pellets = ammo.pellets || 1;
    const moveFrac = clamp(this.speed / PLAYER.speed.walk, 0, 1.4);
    // one ball out of a smooth barrel flies much straighter than a handful of shot spreads
    const stand = (d.spread || 3) * tr.spread;
    let spread = stand * (pellets === 1 && d.wclass === 'shotgun' ? 0.55 : 1) + (d.moveSpread || 4) * tr.move * moveFrac + this.bloom;
    if (this.sneaking && !this.moving) spread *= 0.6;
    else if (this.sneaking) spread *= 0.75;
    spread *= this.accMul / (1 + (ammo.acc || 0) / 100);
    if (this.fit) spread *= (tr.calm ? this.fit.calm : this.fit.spread * (this.stamina < 15 && !this.sk.run.top ? 1.2 : 1)) / (1 + this.sense.aim / 100);
    if (this.worn.still && !this.moving) spread *= 1 - this.worn.still / 100;
    if (this.stun > 0) spread *= 2.2;
    const ca = Math.cos(this.aim), sa = Math.sin(this.aim);
    let mx = this.x + ca * (this.r + 8), my = this.y + sa * (this.r + 8);
    if (!raid.map.raySight(this.x, this.y, mx, my) || raid.map.blocksMove(Math.floor(mx / 32), Math.floor(my / 32))) { mx = this.x; my = this.y; }
    const bl = raid.bullets, n0 = bl ? bl.length : 0;
    for (let i = 0; i < pellets; i++) {
      const jitter = pellets > 1 ? (raid.rng() - 0.5) * stand * 1.4 + (raid.rng() - 0.5) * spread * 0.5 : straight ? 0 : (raid.rng() - 0.5) * spread;
      raid.spawnBullet(this, mx, my, this.aim + jitter * DEG, ammo, d);
    }
    _shot++;
    if (bl) for (let i = n0; i < bl.length; i++) bl[i].shot = _shot;                                // the pellets of one shot stay together
    const skill = gunSkill(this, d);
    if (bl && this.me) for (let i = n0; i < bl.length; i++) { arm(bl[i], d.tr, ammo, d.wclass === 'shotgun' && skill.top); bl[i].dmg *= tr.dmg; bl[i].strong = tr.dmg > 1; }
    else if (bl && this.remote && raid.co && ALONG.has(d.tr)) for (let i = n0; i < bl.length; i++) bl[i].tr = d.tr;
    if (ammo.falloff && bl) for (let i = n0; i < bl.length; i++) bl[i].falloff = ammo.falloff;   // applied in combat.js
    else if (bl && bl[n0] && d.wclass === 'shotgun' && pellets === 1) bl[n0].slug = true;       // one heavy ball is worth as much at the end of its way
    const recoil = (1 + (ammo.rec || 0) / 100) * (1 + skill.kick);
    this.bloom = Math.min(d.bloomMax || 8, this.bloom + (d.bloom || 1) * recoil * tr.bloom);
    raid.emitNoise(this.x, this.y, this.reach ? this.reach[this.wi] : shotReach(d, ammo), 'shot', this);
    if (this.me) {
      if (raid.stats) {
        raid.stats.shots++;
        if (!tr.free) raid.carried?.set(w.ld.a, (raid.carried.get(w.ld.a) || 0) - 1);
      }
      if (!this.god) {
        const sure = d.tr === 'sure';
        w.d = Math.max(0, (w.d ?? WEAR_MAX) - shotWear(w) * (sure ? TRAITS.sure.wear : 1));
        if (w.ld.n > 0 && !sure && d.tr !== 'dawn' && raid.rng() < jamChance(w, ammo) * (1 + this.sk.load.jam) * (1 - (this.worn.jam || 0) / 100) * (this === raid.player ? raid.damp : 1)) {
          this.jams.add(w);
          emit('jam', { a: this, w });
        }
      }
    }
    emit('shot', { a: this, x: mx, y: my, ang: this.aim, wclass: d.wclass, kick: (d.kick || 0.2) * recoil * Math.sqrt(tr.bloom), set: d.snd || d.caliber, sup: !!d.sup, flash: !!d.flash, dawn: d.tr === 'dawn' });
    if (w.ld.n <= 0) this.wantReload = true;
    return true;
  }

  /**
   * A shot that has been fired on another page: the same gun, sound and picture, and a round that flies here as well. Where one of the people hits is
   * decided over there (combat.js), so nothing depends on where exactly it goes. That of an enemy may hit me here: straight, aim is where the round went,
   * and nothing is added to it. wi: which of his guns. Not twice in one frame of his.
   */
  showShot(raid, aim, wi = this.wi, straight = false) {
    const w = this.weapons[wi];
    if (this.dead || !w) return false;
    if (wi !== this.wi) { this.wi = wi; this.refreshLook(); }
    this.reload = this.heal = this.toss = this.swap = null; this.jams.delete(w);       // whoever shoots does nothing else with his hands
    const d = gunDef(w), ran = this.sprinting;
    if (!w.ld?.a || !(w.ld.n > 0)) w.ld = { a: w.ld?.a || defaultAmmo(d.caliber), n: d.mag || 1 };      // what it is loaded with nobody has said
    this.aim = aim; this.sprinting = false; this.fireCd = this.bloom = 0;
    const shot = this.tryFire(raid, straight);
    this.sprinting = ran; this.wantReload = false;
    return shot;
  }

  /** Ammo of a caliber available to this actor (player only; AI has infinite reserve). */
  ammoCount(caliber) {
    if (this.infiniteAmmo) return 999;
    let n = 0;
    const walk = (g) => { for (const e of g.items) { const d = def(e.it); if (d.type === 'ammo' && d.caliber === caliber) n += e.it.n || 1; if (e.it.g) walk(e.it.g); } };
    for (const g of this.carriedGrids()) walk(g);
    return n;
  }

  startReload(raid) {
    const w = this.activeWeapon();
    if (!w || this.dead || this.busy()) return false;
    const d = gunDef(w), id = handTrait(this, d), hands = this.fit && id !== 'steady' ? this.fit.hands : 1;
    if (!w.ld) w.ld = { a: null, n: 0 };
    if (this.jams.has(w)) {
      this.reload = { t: 0, total: PLAYER.clearJam * hands * clamp((d.reload || 2) / 2, 0.8, 1.6) * (1 + this.sk.load.unjam), clear: true };
      this.handNoise(raid, NOISE.reload, 'reload');
      emit('reload', { a: this, phase: 'start', clear: true });
      return true;
    }
    if (w.ld.n >= d.mag) { this.hint(raid, '弾倉は満タン', 'info'); return false; }
    if (!this.infiniteAmmo && this.ammoCount(d.caliber) <= 0) { this.hint(raid, '予備弾がない', 'warn'); return false; }
    const next = this.infiniteAmmo ? w.ld.a : this.nextRound(w);
    if (!this.infiniteAmmo && !next) { this.hint(raid, '込め直しても弾は増えない', 'info'); return false; }
    const quick = 1 + this.sk.load.reload, total = (d.reload || 2) * this.reloadMul * hands / this.rigReload / quick;
    if (id === 'shell') {                  // round after round; a pull of the trigger ends it (player.js)
      const open = TRAITS.shell.open * hands / quick, one = total / d.mag;
      this.reload = { t: 0, total: open + one * (d.mag - (next === w.ld.a ? w.ld.n : 0)), one, next: open + one };
    } else this.reload = { t: 0, total: total * (id === 'topup' && w.ld.n > 0 ? TRAITS.topup.k : 1) };
    if (this.half && this.half.w === w && raid.t - this.half.at < HALF_LOADED && !this.reload.one) this.reload.t = this.reload.total * this.half.share;
    this.half = null;
    this.wantReload = false;
    if (id !== 'hush') this.handNoise(raid, NOISE.reload, 'reload');
    emit('reload', { a: this, phase: 'start' });
    return true;
  }

  finishReload(raid) {
    const w = this.activeWeapon(), clear = this.reload && this.reload.clear;
    this.reload = this.half = null;
    if (!w) return;
    if (clear) { this.jams.delete(w); emit('reload', { a: this, phase: 'done', clear: true }); return; }
    if (this.feed(raid, w, Infinity) < 0) return;
    emit('reload', { a: this, phase: 'done' });
  }

  /** A gun that is loaded round by round (trait 'shell'): the next one goes in, until it is full or the bags are empty. */
  feedOne(raid) {
    const r = this.reload, w = this.activeWeapon();
    if (r.t < r.next) return;
    const put = w ? this.feed(raid, w, 1) : 0;
    if (put > 0) { emit('reload', { a: this, phase: 'one' }); r.next += r.one; }
    if (put <= 0 || w.ld.n >= gunDef(w).mag) this.endReload();
  }

  /** Leave off loading; what is in the gun stays in it. */
  endReload() {
    if (!this.reload) return;
    this.reload = null;
    emit('reload', { a: this, phase: 'done' });
  }

  /**
   * The round a reload puts into `w`: more of what is in it. When the gun is empty, or none of that is left in the bags, it is the one
   * the player chose, or else the one there is most of; what is in the gun gives way only to more rounds. null: a reload would gain nothing.
   */
  nextRound(w) {
    const { caliber, mag } = gunDef(w), grids = this.carriedGrids(), had = w.ld?.n || 0;
    if (had && countItem(grids, w.ld.a) > 0) return w.ld.a;
    const counts = new Map(), gains = (id) => Math.min(mag, counts.get(id) || 0) > had;
    for (const it of allItems(grids)) { const d = def(it); if (d.type === 'ammo' && d.caliber === caliber) counts.set(it.id, (counts.get(it.id) || 0) + (it.n || 1)); }
    const chosen = this.roundChoice?.get(w);
    let best = null;
    if (gains(chosen)) return chosen;
    for (const [id, n] of counts) if (n > (counts.get(best) || 0)) best = id;
    return gains(best) ? best : null;
  }

  /** Up to `most` rounds from the bags into the gun. Returns how many went in, -1 when there is nothing to gain. */
  feed(raid, w, most) {
    const d = gunDef(w), ld = w.ld || (w.ld = { a: null, n: 0 });
    if (this.infiniteAmmo) {
      const had = ld.n;
      if (!ld.a) ld.a = defaultAmmo(d.caliber);
      ld.n = Math.min(d.mag, had + most);
      return ld.n - had;
    }
    const grids = this.carriedGrids(), type = this.nextRound(w);
    if (!type) return -1;
    // rounds of another kind go back into the bags (or onto the ground) first
    if (w.ld.a !== type) for (let back; (back = unloadRounds(w));) if (!autoPlaceAny(grids, back)) raid.dropItem(back, this.x, this.y);
    const put = loadRounds(w, grids, type, Math.min(most, d.mag - w.ld.n));   // free-issue rounds stay free issue in the magazine
    this.refreshLoad();
    return put;
  }

  /** Switch to the other weapon slot, or to a certain one: the one in hand stays, nothing happens then. */
  startSwap(raid, to = this.wi === 0 ? 1 : 0) {
    if (this.dead || this.swap || this.heal || this.toss || to === this.wi) return false;
    if (!this.weapons[to]) { if (this.me) emit('toast', { msg: (to === 0 ? 'メイン' : 'サブ') + '武器がない', kind: 'warn' }); return false; }
    if (this.reload) this.reload = null;
    const d = gunDef(this.weapons[to]);
    this.swap = { t: 0, total: (d.equip || 0.6) * (this.fit ? this.fit.hands / this.fit.swap : 1) * (handTrait(this, d) === 'snap' ? TRAITS.snap.k : 1) / (1 + gunSkill(this, d).draw), to };
    emit('swap', { a: this, phase: 'start' });
    return true;
  }

  /** Begin using medicine, food or a drink (must be in carried grids for the player). */
  startHeal(raid, it) {
    if (this.dead || this.heal || this.toss || !it) return false;
    const d = def(it);
    if (d.type !== 'med' && d.type !== 'food') return false;
    if (this.reload) this.reload = null;
    const med = d.type === 'med';   // a trained hand and the infirmary make treatment faster, not eating
    this.heal = { t: 0, total: ((d.use && d.use.time) || 2) * (med ? this.healMul ?? 1 : 1) * (this.fit && med ? this.fit.hands / this.fit.med : 1), it };
    this.handNoise(raid, NOISE.heal, 'heal');
    emit('heal', { a: this, phase: 'start', it });
    return true;
  }

  cancelHeal() { if (this.heal) { emit('heal', { a: this, phase: 'cancel', it: this.heal.it }); this.heal = null; } }

  finishHeal(raid) {
    const it = this.heal.it;
    if (this.kind === 'player' && !allItems(this.carriedGrids()).includes(it)) { this.cancelHeal(); return; }   // put away meanwhile
    this.heal = null;
    const d = def(it);
    const u = d.use || {};
    let did = null;
    if (this.body) { did = applyUse(this, u); this.fit = condition(this.body); } else {
      if (u.heal) this.hp = Math.min(this.maxHp, this.hp + u.heal);
      if (u.stopBleed || u.bl) this.bleed = 0;
      if (u.stamina) this.stamina = PLAYER.stamina.max;
    }
    // consume
    if (d.uses > 1) {
      it.q = (it.q ?? d.uses) - 1;
      if (it.q <= 0) this.removeCarried(it);
    } else this.removeCarried(it);
    this.refreshLoad();
    emit('heal', { a: this, phase: 'done', it, did });
  }

  /** Remove a specific instance from carried grids. */
  removeCarried(it) {
    const f = findItem(this.carriedGrids(), (x) => x === it);
    if (f) removeItem(f.grid, it);
  }

  /** Does the shot h go through the protection `it`? It wears either way. */
  pierce(rng, it, h, wearScale = 1) {
    const d = def(it), wearBy = h.dmg * (h.armorDmg ?? 0.4) * (MAT_WEAR[d.mat] ?? 1);
    const chance = clamp(0.5 + (h.pen - (d.tier || 1) * 10) * 0.05 + (1 - it.d / (d.dur || 1)) * 0.25, 0.03, 0.97);
    let through = rng() < chance;
    // a master of 防具慣れ stands so that the first enemy round of the raid that meets his armour stays in it
    if (this.sk.wear.top && !this.guarded && h.from && h.from !== this && h.cls !== 'throw') { this.guarded = true; through = false; }
    it.d = Math.max(0, it.d - wearBy * wearScale * (1 + this.sk.wear.plate) * (1 - (this.worn.plate || 0) / 100) * (through ? 0.5 : 1));
    return through;
  }

  /** What a hit has done to the plate, as well as another page can tell from what came through it (js/net/coworld.js): the usual round of that gun, and all that it has. */
  dent(zone, dmg, blocked, armorDmg = 0.4) {
    const it = zone === 'head' ? this.helmet : this.armor;
    if (it) it.d = Math.max(0, it.d - dmg / COMBAT.mul[zone] / (blocked ? COMBAT.bluntMul : COMBAT.penDmgMul) * armorDmg * (MAT_WEAR[def(it).mat] ?? 1) * (blocked ? 1 : 0.5));
  }

  /**
   * Apply a bullet hit. h = { dmg, pen, armorDmg, from, ang, x, y, frag?, shot?, lasts? }
   * Returns { zone, dmg, blocked } (and the body part, for the player).
   *   An enemy who is thought for on another page (raid.world 'shown') is hit here all the same, by my rounds only: all of it is worked out here, my page tells
   * it (event 'hit', js/net/coworld.js), and over there it is booked. If it was his last he falls, but nothing is counted before it is said there.
   */
  takeHit(raid, h) {
    if (this.dead) return null;
    if (this.remote) { this.hurtT = 0; return null; }   // it ends at him; what it did to him his own page knows
    if (this.body) return this.takeBodyHit(raid, h);
    const rng = raid.rng;
    const Z = COMBAT.zones;
    const r = rng();
    const zone = r < Z.head ? 'head' : r < Z.head + Z.torso ? 'torso' : 'limbs';
    const scuffle = this.faction === 'boss' && h.from?.kind === 'ai';
    let dmg = h.dmg * COMBAT.mul[zone] * (scuffle ? BOSS_AVA : 1);
    let armorIt = zone === 'head' ? this.helmet : zone === 'torso' ? this.armor : null;
    if (zone === 'limbs' && this.armor) { const cov = def(this.armor).cov; if (cov && cov.includes(rng() < 0.45 ? 'arms' : 'legs')) armorIt = this.armor; }
    let blocked = false, armored = false;
    if (armorIt && (armorIt.d ?? 0) > 0) {
      armored = true;
      if (this.pierce(rng, armorIt, h)) dmg *= COMBAT.penDmgMul;
      else { blocked = true; dmg *= COMBAT.bluntMul; }
    }
    const shown = raid.world === 'shown', had = this.bleed;
    if (!blocked && !scuffle && zone !== 'head' && rng() < COMBAT.bleedChance + (h.frag || 0) / 100 && this.bleed < COMBAT.bleedMax) {
      this.bleed++;
      if (h.from?.kind === 'player') this.bledBy = h.from;   // a wound of the runner's stays his, whoever scratches afterwards
      emit('bleed', { a: this });
    }
    if (shown) dmg = Math.max(0.5, Math.round(dmg * 2) / 2);   // as it travels: here and there he loses the same
    this.hp -= dmg;
    if (this.god) this.hp = Math.max(1, this.hp);
    this.hurtT = 0;
    if (h.from) this.lastAttacker = h.from;
    if (h.from?.kind === 'player') this.dealt[h.from.seat] += dmg;
    if (h.from === raid.player) this.lastHit = { zone, cls: h.cls, m: h.m || 0 };   // mine only: kill log, jobs and 腕前 ask it how I hit him, whoever has hit him since
    emit('hit', { target: this, from: h.from, zone, dmg, blocked, armored, own: !!h.own, x: h.x, y: h.y, ang: h.ang, bled: this.bleed > had, lasts: !!h.lasts, shot: h.shot, blade: h.cls === 'blade' });
    if (this.hp <= 0) { if (shown) raid.fell(this, h.from); else raid.kill(this, h.from); }
    return { zone, dmg, blocked };
  }

  /** What stands between a shot and a part of the body (null: nothing but cloth). */
  coverOf(rng, part) {
    const vest = this.armor && (this.armor.d ?? 0) > 0 ? this.armor : null, cov = (vest && def(vest).cov) || [];
    if (part === 'head') {
      if (cov.includes('neck') && rng() < NECK) return vest;
      const h = this.helmet && (this.helmet.d ?? 0) > 0 ? this.helmet : null;
      return h && (def(h).face || rng() >= FACE) ? h : null;
    }
    if (part === 'chest') return vest;
    return vest && cov.includes(part === 'belly' ? 'belly' : BODY[part].limb === 'arm' ? 'arms' : 'legs') ? vest : null;
  }

  /** A hit on the player: a part of the body takes it, with all that follows (body.js). */
  takeBodyHit(raid, h) {
    const rng = raid.rng, b = this.body;
    if (this.safeT > 0) return null;                            // the light of 暁の羅針 stands between them (raid/charm.js)
    // the first hit after a quiet time never finds the head, nor do the other pellets of that shell or the next rounds of the burst, whoever
    // they were meant for: h.from.mark is of now and of the one he aims at (ai.js sets it to -1 only for shooters after the player himself)
    if (this.hurtT > FIRST_HIT) this.warnT = raid.t;
    const age = raid.t - this.warnT;
    const part = h.part || rollPart(rng, this.lastPart, h.shot, age < WARNING ? -1 : h.from?.mark, age < FIRST_BURST);
    this.lastPart = { part, shot: h.shot };
    const cover = this.coverOf(rng, part), armored = !!cover;
    let dmg = h.dmg * (BODY[part].limb ? WOUND.limb : 1) * (1 - clamp(this.fit.res, -50, 60) / 100), blocked = false;
    if (raid.stations && h.from?.kind === 'ai') dmg *= 1 - ward(this.inv) / 100;
    const once = h.shot ?? 't' + raid.t;                       // (the pellets of one shell are one hit, and so are the splinters of one grenade)
    if (h.from && h.from !== this && (this.eased ??= once) === once) dmg *= 1 - (this.worn.first || 0) / 100;
    if (cover) {
      if (this.pierce(rng, cover, h, h.dmg && h.armorDmg !== 0 ? plateWear(raid, this, cover, h.shot) : 1)) dmg *= COMBAT.penDmgMul;
      else { blocked = true; dmg *= WOUND.blunt * (1 + this.sk.wear.blunt); }
    }
    this.hurtT = 0;
    if (h.from) this.lastAttacker = h.from;
    let got = {};
    if (!this.god) {
      const whole = !destroyed(b, part), had = this.bleed;
      hurt(b, part, dmg);
      if (!blocked) got = wound(rng, b, part, dmg, h.frag || 0, this.fit.clot);
      if (whole && destroyed(b, part) && !BODY[part].vital) got.gone = 1;
      this.bleed = bleeds(b);
      if (this.bleed > had) emit('bleed', { a: this, part, heavy: !!got.heavy });
      if (!bodyDead(b)) tell(this, part, got);
      this.fit = condition(b);
    }
    if (this.heal && dmg > 8) this.cancelHeal();
    const zone = part === 'head' ? 'head' : BODY[part].limb ? 'limbs' : 'torso';
    emit('hit', { target: this, from: h.from, zone, part, dmg, blocked, armored, broke: !!got.frac, x: h.x, y: h.y, ang: h.ang });
    if (bodyDead(b)) { this.diedOf = part; raid.kill(this, h.from); }
    return { zone, part, dmg, blocked };
  }
}

export const defaultAmmo = (caliber) => (CALIBERS[caliber] || CALIBERS['9mm']).fmj;
