// Actor: shared body/weapon/health logic for the player and AI (core). No DOM access.
import { PLAYER, COMBAT, NOISE, FACTION } from '../config.js';
import { def, itemWeight } from '../game/itemutil.js';
import { findItem, removeItem, countItem, autoPlaceAny, loadRounds, unloadRounds } from '../game/inventory.js';
import { clamp, DEG, turnToward } from '../core/util.js';
import { emit } from '../core/events.js';

// s after the last hit until an enemy has stopped its bleeding: hit by another enemy / by the runner
const AI_BIND = 10, AI_BIND_RUNNER = 30;
const BOSS_AVA = 0.35;                   // of the damage other enemies do to a boss: he is still there when the runner comes
const STRIDE = { sneak: 44, walk: 56, sprint: 70 };
let _nextId = 1;

export class Actor {
  /**
   * @param {object} o { kind, faction, x, y, inv, name?, hp?, r?, face? }
   * inv = { primary, secondary, armor, helmet, rig, backpack, pockets, pouch, carry? }
   */
  constructor(o) {
    const f = FACTION[o.faction] || FACTION.runner;
    this.id = _nextId++;
    this.kind = o.kind || 'ai';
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
    this.wi = 0;
    this.armor = null; this.helmet = null;
    this.reload = null; this.heal = null; this.swap = null;
    this.fireCd = 0; this.dryCd = 0; this.bloom = 0;
    this.dead = false; this.deathT = 0; this.loot = null;
    this.seenByPlayer = false;
    this.hurtT = 99; this.lastAttacker = null; this.bledBy = null; this.byRunner = 0; this.alert = 0; this.brain = null;
    this.stepAcc = 0;
    this.speedMul = 1;      // AI may lower
    this.accMul = 1;        // spread multiplier (AI skill)
    this.reloadMul = 1;
    this.infiniteAmmo = this.kind !== 'player';
    this.god = false;
    this.loadMul = 1;
    this.wclass = null; this.armorTier = 0; this.helmetTier = 0; this.packSize = 0;
    this.syncFromInv();
  }

  /** Re-read equipment from inv (call after inventory changes). */
  syncFromInv() {
    const inv = this.inv;
    this.weapons[0] = inv.primary || null;
    this.weapons[1] = inv.secondary || null;
    if (!this.weapons[this.wi]) this.wi = this.weapons[0] ? 0 : 1;
    this.armor = inv.armor || null;
    this.helmet = inv.helmet || null;
    if (this.reload && !this.activeWeapon()) this.reload = null;
    this.refreshLook();
    this.refreshLoad();
  }

  refreshLook() {
    const w = this.activeWeapon();
    this.wclass = w ? def(w).wclass : null;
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
    for (const k of ['primary', 'secondary', 'armor', 'helmet', 'rig', 'backpack']) w += itemWeight(inv[k]);
    for (const k of ['pockets', 'pouch']) if (inv[k]) for (const e of inv[k].items) w += itemWeight(e.it);
    return w;
  }

  refreshLoad() {
    if (this.kind !== 'player') { this.loadMul = 1; return; }
    const kg = this.totalWeight();
    this.weight = kg;
    let mul = PLAYER.heavyMul[0];
    if (kg > PLAYER.weight.hard) mul = PLAYER.heavyMul[2];
    else if (kg > PLAYER.weight.soft) mul = PLAYER.heavyMul[1];
    let gearMul = 1;
    for (const k of ['armor', 'helmet', 'rig', 'backpack']) { const it = this.inv[k]; if (it) gearMul *= def(it).speedMul || 1; }
    this.loadMul = mul * gearMul;
  }

  activeWeapon() { return this.weapons[this.wi] || null; }
  weaponDef() { const w = this.activeWeapon(); return w ? def(w) : null; }
  ammoInMag() { const w = this.activeWeapon(); return w && w.ld ? w.ld.n : 0; }
  busy() { return !!(this.reload || this.heal || this.swap); }

  /** Grids the actor can pull ammo/meds from, in priority order. */
  carriedGrids() {
    const inv = this.inv;
    return [inv.rig && inv.rig.g, inv.pockets, inv.backpack && inv.backpack.g, inv.pouch].filter(Boolean);
  }

  /** Movement with acceleration and tile collision. ix,iy = desired direction (|v| <= 1). */
  moveInput(raid, ix, iy, dt, mode = 'walk') {
    const mag = Math.min(1, Math.hypot(ix, iy));
    let target = 0;
    if (mag > 0.05) {
      target = (PLAYER.speed[mode] || PLAYER.speed.walk) * this.speedMul * this.loadMul;
      if (this.heal) target = Math.min(target, PLAYER.speed.sneak);
      if (this.reload) target *= 0.85;
      if (this.hp < this.maxHp * 0.25) target *= 0.9;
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
    this.sneaking = mode === 'sneak';
    // stamina
    const S = PLAYER.stamina;
    if (this.sprinting) { this.stamina = Math.max(0, this.stamina - S.sprintDrain * dt); this.staminaT = 0; }
    else { this.staminaT += dt; if (this.staminaT > S.regenDelay) this.stamina = Math.min(S.max, this.stamina + S.regen * dt); }
    // footsteps
    if (this.moving) {
      this.stepAcc += moved;
      const stride = STRIDE[this.sprinting ? 'sprint' : this.sneaking ? 'sneak' : 'walk'];
      if (this.stepAcc >= stride) {
        this.stepAcc = 0;
        const m = this.sprinting ? 'sprint' : this.sneaking ? 'sneak' : 'walk';
        const surface = raid.map.surfaceAt(this.x, this.y);
        raid.emitNoise(this.x, this.y, NOISE.step[m] * (surface === 'metal' ? 1.3 : 1), 'step', this);
        emit('step', { a: this, x: this.x, y: this.y, surface, mode: m });
      }
    }
  }

  faceTowards(angle, dt, rate = PLAYER.turnRate) { this.face = turnToward(this.face, angle, rate * dt); }

  /** Per-frame timers shared by all actors. */
  tick(raid, dt) {
    if (this.dead) { this.deathT += dt; return; }
    this.hurtT += dt;
    if (this.fireCd > 0) this.fireCd -= dt;
    if (this.dryCd > 0) this.dryCd -= dt;
    const wd = this.weaponDef();
    if (wd) this.bloom = Math.max(0, this.bloom - (wd.bloomRecover || 10) * dt);
    // out of the fight they bind their wounds. The runner's hits bleed on for longer, but a few of them do not kill a boss
    // minutes after the runner has left.
    const by = this.bledBy || this.lastAttacker;
    if (this.bleed > 0 && this.kind === 'ai' && this.hurtT > (by?.kind === 'player' ? AI_BIND_RUNNER : AI_BIND)) this.bleed = 0;
    if (this.bleed > 0) {
      const loss = this.bleed * COMBAT.bleedDps * (this.bleedMul ?? 1) * dt;
      this.hp -= loss;
      if (by?.kind === 'player') this.byRunner += loss;
      if (this.god) this.hp = Math.max(1, this.hp);
      if (this.hp <= 0) { raid.kill(this, by); return; }
    } else this.bledBy = null;
    if (this.reload) {
      this.reload.t += dt;
      if (this.reload.t >= this.reload.total) this.finishReload(raid);
    }
    if (this.swap) {
      this.swap.t += dt;
      if (this.swap.t >= this.swap.total) {
        this.wi = this.swap.to; this.swap = null; this.refreshLook();
        emit('swap', { a: this, phase: 'done' });
      }
    }
    if (this.heal) {
      this.heal.t += dt;
      if (this.heal.t >= this.heal.total) this.finishHeal(raid);
    }
  }

  /** Player-only feedback toast, throttled per message (gap s of raid time). */
  hint(raid, msg, kind = 'info', gap = 2) {
    if (this.kind !== 'player') return false;
    const t = raid.t || 0, h = this.hintT || (this.hintT = {});
    if (h[msg] != null && t - h[msg] < gap) return false;
    h[msg] = t;
    emit('toast', { msg, kind });
    return true;
  }

  /** Attempt one shot (respects fire rate). Returns true if a shot was fired. */
  tryFire(raid) {
    const w = this.activeWeapon();
    if (!w || this.dead || this.fireCd > 0 || this.busy()) return false;
    const d = def(w);
    if (!w.ld || w.ld.n <= 0 || !w.ld.a) {
      if (this.dryCd <= 0) { emit('dry', { a: this }); this.dryCd = 0.45; }
      this.wantReload = true;
      return false;
    }
    if (this.sprinting) return false;
    const ammo = def(w.ld.a);
    w.ld.n--;
    this.fireCd = 60 / (d.rpm || 300);
    const pellets = ammo.pellets || 1;
    const moveFrac = clamp(this.speed / PLAYER.speed.walk, 0, 1.4);
    let spread = (d.spread || 3) + (d.moveSpread || 4) * moveFrac + this.bloom;
    if (this.sneaking && !this.moving) spread *= 0.6;
    else if (this.sneaking) spread *= 0.75;
    spread *= this.accMul;
    const ca = Math.cos(this.aim), sa = Math.sin(this.aim);
    let mx = this.x + ca * (this.r + 8), my = this.y + sa * (this.r + 8);
    if (!raid.map.raySight(this.x, this.y, mx, my) || raid.map.blocksMove(Math.floor(mx / 32), Math.floor(my / 32))) { mx = this.x; my = this.y; }
    const bl = raid.bullets, n0 = bl ? bl.length : 0;
    for (let i = 0; i < pellets; i++) {
      const jitter = pellets > 1 ? (raid.rng() - 0.5) * (d.spread || 6) * 1.4 + (raid.rng() - 0.5) * spread * 0.5 : (raid.rng() - 0.5) * spread;
      raid.spawnBullet(this, mx, my, this.aim + jitter * DEG, ammo, d);
    }
    if (ammo.falloff && bl) for (let i = n0; i < bl.length; i++) bl[i].falloff = ammo.falloff;   // applied in combat.js
    this.bloom = Math.min(d.bloomMax || 8, this.bloom + (d.bloom || 1));
    raid.emitNoise(this.x, this.y, d.noise || NOISE.shot[d.wclass] || 900, 'shot', this);
    if (this.kind === 'player' && raid.stats) {
      raid.stats.shots++;
      raid.carried?.set(w.ld.a, (raid.carried.get(w.ld.a) || 0) - 1);
    }
    emit('shot', { a: this, x: mx, y: my, ang: this.aim, wclass: d.wclass, kick: d.kick || 0.2 });
    if (w.ld.n <= 0) this.wantReload = true;
    return true;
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
    const d = def(w);
    if (!w.ld) w.ld = { a: null, n: 0 };
    if (w.ld.n >= d.mag) { this.hint(raid, '弾倉は満タン', 'info'); return false; }
    if (!this.infiniteAmmo && this.ammoCount(d.caliber) <= 0) { this.hint(raid, '予備弾がない', 'warn'); return false; }
    this.reload = { t: 0, total: (d.reload || 2) * this.reloadMul };
    this.wantReload = false;
    raid.emitNoise(this.x, this.y, NOISE.reload, 'reload', this);
    emit('reload', { a: this, phase: 'start' });
    return true;
  }

  finishReload(raid) {
    const w = this.activeWeapon();
    this.reload = null;
    if (!w) return;
    const d = def(w);
    if (this.infiniteAmmo) {
      if (!w.ld.a) w.ld.a = defaultAmmo(d.caliber);
      w.ld.n = d.mag;
    } else {
      const grids = this.carriedGrids();
      let type = w.ld.a;
      if (!type || w.ld.n === 0 || countItem(grids, type) === 0) {
        // pick the most plentiful ammo of this caliber
        let best = null, bestN = 0;
        const counts = {};
        const walk = (g) => { for (const e of g.items) { const ed = def(e.it); if (ed.type === 'ammo' && ed.caliber === d.caliber) counts[e.it.id] = (counts[e.it.id] || 0) + (e.it.n || 1); if (e.it.g) walk(e.it.g); } };
        for (const g of grids) walk(g);
        for (const k in counts) if (counts[k] > bestN) { bestN = counts[k]; best = k; }
        if (!best) return;
        if (w.ld.n > 0 && w.ld.a && best !== w.ld.a) {
          // unload old type back into the bags (or the ground)
          for (let back; (back = unloadRounds(w));) if (!autoPlaceAny(grids, back)) raid.dropItem(back, this.x, this.y);
        }
        type = best;
      }
      loadRounds(w, grids, type, d.mag - w.ld.n);   // free-issue rounds stay free issue in the magazine
      this.refreshLoad();
    }
    emit('reload', { a: this, phase: 'done' });
  }

  /** Switch to the other weapon slot. */
  startSwap(raid) {
    if (this.dead || this.swap || this.heal) return false;
    const to = this.wi === 0 ? 1 : 0;
    if (!this.weapons[to]) { if (this.kind === 'player') emit('toast', { msg: (to === 0 ? 'メイン' : 'サブ') + '武器がない', kind: 'warn' }); return false; }
    if (this.reload) this.reload = null;
    this.swap = { t: 0, total: def(this.weapons[to]).equip || 0.6, to };
    emit('swap', { a: this, phase: 'start' });
    return true;
  }

  /** Begin using a med item instance (must be in carried grids for the player). */
  startHeal(raid, it) {
    if (this.dead || this.heal || !it) return false;
    const d = def(it);
    if (d.type !== 'med') return false;
    if (this.reload) this.reload = null;
    this.heal = { t: 0, total: ((d.use && d.use.time) || 2) * (this.healMul ?? 1), it };
    raid.emitNoise(this.x, this.y, NOISE.heal, 'heal', this);
    emit('heal', { a: this, phase: 'start', it });
    return true;
  }

  cancelHeal() { if (this.heal) { emit('heal', { a: this, phase: 'cancel', it: this.heal.it }); this.heal = null; } }

  finishHeal(raid) {
    const it = this.heal.it;
    this.heal = null;
    const d = def(it);
    const u = d.use || {};
    if (u.heal) this.hp = Math.min(this.maxHp, this.hp + u.heal);
    if (u.stopBleed) this.bleed = 0;
    if (u.stamina) this.stamina = PLAYER.stamina.max;
    // consume
    if (d.uses > 1) {
      it.q = (it.q ?? d.uses) - 1;
      if (it.q <= 0) this.removeCarried(it);
    } else this.removeCarried(it);
    this.refreshLoad();
    emit('heal', { a: this, phase: 'done', it });
  }

  /** Remove a specific instance from carried grids. */
  removeCarried(it) {
    const f = findItem(this.carriedGrids(), (x) => x === it);
    if (f) removeItem(f.grid, it);
  }

  /**
   * Apply a bullet hit. h = { dmg, pen, armorDmg, from, ang, x, y }
   * Returns { zone, dmg, blocked }.
   */
  takeHit(raid, h) {
    if (this.dead) return null;
    const rng = raid.rng;
    const Z = COMBAT.zones;
    const r = rng();
    const zone = r < Z.head ? 'head' : r < Z.head + Z.torso ? 'torso' : 'limbs';
    const scuffle = this.faction === 'boss' && h.from?.kind === 'ai';
    let dmg = h.dmg * COMBAT.mul[zone] * (scuffle ? BOSS_AVA : 1);
    const armorIt = zone === 'head' ? this.helmet : zone === 'torso' ? this.armor : null;
    let blocked = false, armored = false;
    if (armorIt && (armorIt.d ?? 0) > 0) {
      armored = true;
      const ad = def(armorIt);
      const chance = clamp(0.5 + (h.pen - (ad.tier || 1) * 10) * 0.05 + (1 - armorIt.d / (ad.dur || 1)) * 0.25, 0.03, 0.97);
      if (rng() < chance) {
        dmg *= COMBAT.penDmgMul;
        armorIt.d = Math.max(0, armorIt.d - h.dmg * (h.armorDmg ?? 0.4) * 0.5);
      } else {
        blocked = true;
        dmg *= COMBAT.bluntMul;
        armorIt.d = Math.max(0, armorIt.d - h.dmg * (h.armorDmg ?? 0.4));
      }
    }
    if (!blocked && !scuffle && zone !== 'head' && rng() < COMBAT.bleedChance && this.bleed < COMBAT.bleedMax) {
      this.bleed++;
      if (h.from?.kind === 'player') this.bledBy = h.from;   // a wound of the runner's stays his, whoever scratches afterwards
      emit('bleed', { a: this });
    }
    this.hp -= dmg;
    if (this.god) this.hp = Math.max(1, this.hp);
    this.hurtT = 0;
    if (h.from) this.lastAttacker = h.from;
    if (h.from?.kind === 'player') this.byRunner += dmg;
    if (this.heal && this.kind === 'player' && dmg > 8) this.cancelHeal();
    emit('hit', { target: this, from: h.from, zone, dmg, blocked, armored, x: h.x, y: h.y, ang: h.ang });
    if (this.hp <= 0) raid.kill(this, h.from);
    return { zone, dmg, blocked };
  }
}

const AMMO_DEFAULT = { '9mm': 'a9_fmj', '556': 'a556_fmj', '762': 'a762_fmj', '12g': 'a12_buck' };
export const defaultAmmo = (caliber) => AMMO_DEFAULT[caliber] || 'a9_fmj';
