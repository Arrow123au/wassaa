// Only used for a live crossing. The page that flies its own rounds sees what they touch. The one
// moving the enemy checks the shot, resolves its armour, deals the damage and sends a receipt.
// No message here gives an item, an exit, a kill or an injury to another player.
import { COMBAT, TILE as T } from '../config.js';
import { emit, on } from '../core/events.js';
import { angleDiff } from '../core/util.js';
import { ITEMS } from '../data/items.js';
import { TRAITS } from '../data/traits.js';
import { partFits } from '../game/gun.js';
import { warning, WATCH } from '../raid/atoll.js';
import { falloffMul, reachMul } from '../raid/combat.js';
import { arm, leave, meet } from '../raid/traits.js';
import { idOf, numberOf } from './catalog.js';
import { TOP } from './link.js';

const ZONES = ['torso', 'limbs', 'head'];
const MAX_AGE = 1.5;   // seconds a round can be in the air, plus a frame and clock error
const parts = Object.values(ITEMS).filter(d => d.type === 'part' && d.mod);
const caps = new Map();
function limits(d) {
  if (caps.has(d.id)) return caps.get(d.id);
  const fit = parts.filter(it => partFits(d, it));
  const bonus = k => {
    const best = {};
    for (const p of fit) if (p.mod[k] > (best[p.slot] || 0)) best[p.slot] = p.mod[k];
    return 1 + Object.values(best).reduce((a, b) => a + b, 0) / 100;
  };
  const rate = Math.round(d.rpm * bonus('rpm')) * (d.tr === 'spin' ? 1 + TRAITS.spin.max : 1);
  const cap = { rpm: rate, range: d.range * bonus('rng'), dmg: d.dmgMul * bonus('dmg') };
  caps.set(d.id, cap);
  return cap;
}
const key = (shot, foe) => (shot << 8) + foe;
const nearby = (p, x, y, r) => Math.hypot(x - p.x, y - p.y) <= r;

export class Squad {
  constructor(raid, link) {
    this.raid = raid; this.link = link;
    this.firedBy = raid.party.map(() => new Map());
    this.batch = new Map(); this.sent = new Map();
    this.off = [
      on('hit', e => this.reply(e)),
      on('atoll_warning', ({ raid: r, site: s }) => {
        if (raid === r && link.seat.leads) link.tell('wave', { n: s.i, rage: s.pulse.rage, x: s.pulse.x, y: s.pulse.y });
      }),
      on('toss', e => { if (e.a === raid.player && e.phase === 'out') this.thrown = raid.t; }),
    ];
  }
  stop() {
    for (const off of this.off) off();
    this.raid.squad = null;
  }

  /** Link.shoot gives the time of this shot. Tag the matching pellets before the first step of flight. */
  fired(no) {
    const { bullets, player } = this.raid, last = bullets.at(-1);
    if (!last || last.owner !== player) return;
    const shell = { shot: no & 65535, gun: player.wi, ammo: numberOf(player.activeWeapon().ld.a) };
    for (let i = bullets.length - 1; i >= 0 && bullets[i].shot === last.shot; i--) bullets[i].shell = shell;
  }

  /** Group pellets of one shell hitting the same figure in one frame. No armour roll or predicted kill here. */
  contact(b, a, h) {
    if (!b.shell || a.kind !== 'ai') return;
    const foe = a.n - 1, id = key(b.shell.shot, foe);
    let e = this.batch.get(id);
    if (!e) {
      e = { ...b.shell, foe, x: b.ox, y: b.oy, tx: h.x, ty: h.y, dmg: 0, count: 0, flags: +!!b.stop | (+!!b.thru << 1) | (+!!b.jumped << 2) };
      this.batch.set(id, e);
    }
    e.dmg += h.dmg; e.count++;
    let own = this.sent.get(id);
    if (!own) {
      own = { t: this.raid.t, cls: b.wclass, m: h.m, ang: h.ang, left: 0 };
      this.sent.set(id, own);
    }
    own.left++;
  }
  flush() {
    for (const e of this.batch.values()) this.link.tell('round', { ...e, dmg: e.dmg / e.count });
    this.batch.clear();
    for (const [id, e] of this.sent) if (this.raid.t - e.t > 6) this.sent.delete(id);
  }

  hear(e, a) {
    const { raid, link } = this;
    if (e.type === 'shot' && a && e.ago < 1) {
      // Even a guest may take over in the next frame. Keep a short record of actual earlier shots.
      const list = this.firedBy[a.seat], d = ITEMS[a.activeWeapon()?.id];
      for (const [k, s] of list) if (e.t - s.t > MAX_AGE) list.delete(k);
      if (d && d.type === 'weapon') {
        let n = 0;
        for (const s of list.values()) if (e.t - s.t < 1 && s.d === d) n++;
        if (n < Math.ceil(limits(d).rpm / 60) + 1)
          list.set(e.no & 65535, { x: a.x, y: a.y, t: e.t, aim: e.aim, gun: a.wi, d, first: 0, next: 0 });
      }
      return false;
    }
    if (e.type === 'round') {
      if (a && raid.world === 'own' && link.seat.leads && e.ago < MAX_AGE) this.settle(e, a);
      return true;
    }
    if (e.type === 'wound') {
      if (e.by === raid.seat && e.seat === link.seat.host) this.receive(e);
      return true;
    }
    if (e.type !== 'wave') return false;
    if (e.seat !== link.seat.host || raid.world !== 'shown') return true;
    const s = raid.stations[e.n];
    if (!s || s.chief.dead || s.pulse || e.ago > WATCH[s.id].delay - .8 || !nearby(s.chief, e.x, e.y, 30 * T)) return true;
    const t = raid.t - e.ago;
    s.pulse = warning(s, e.x, e.y, t, e.rage);
    s.next = t + (e.rage ? 5 : 8);
    return true;
  }

  /** A report has to come from the shooter, in time, with the right cartridge and a clear flight to a live enemy. */
  settle(e, a) {
    const { raid } = this, shot = this.firedBy[a.seat].get(e.shot), target = raid.enemies[e.foe], ammo = ITEMS[idOf(e.ammo)];
    if (!shot || shot.gun !== e.gun || !target || target.dead || target.left || !e.count || !e.dmg || e.t < shot.t - .04 || e.t - shot.t > MAX_AGE) return;
    const { d } = shot, cap = limits(d);
    if (!ammo || ammo.type !== 'ammo' || ammo.caliber !== d.caliber || (shot.ammo && shot.ammo !== ammo)) return;
    const over = d.tr === 'bore', thru = e.flags & 2, bounce = e.flags & 4;
    if ((thru && (!over || shot.first < e.count)) || (bounce && d.tr !== 'rico')) return;
    if (e.count + (thru ? shot.next : shot.first) > (ammo.pellets || 1)) return;
    const legs = Math.hypot(e.tx - e.x, e.ty - e.y), far = legs + (bounce ? Math.hypot(e.x - shot.x, e.y - shot.y) : 0);
    const dt = .24 + Math.min(.55, e.ago);
    if (far > cap.range + 2 * T || !nearby(target, e.tx, e.ty, target.r + TOP * dt)) return;
    if (bounce) {
      if (raid.map.rayBullet(shot.x, shot.y, e.x, e.y, shot.x, shot.y).hit) return;
      const tile = T * Math.round(e.x / T), row = T * Math.round(e.y / T);
      if (Math.abs(tile - e.x) > 2 && Math.abs(row - e.y) > 2) return;
    } else if (!nearby(shot, e.x, e.y, 2 * T) || raid.map.blocksMove(Math.floor(e.x / T), Math.floor(e.y / T))) return;
    const ang = Math.atan2(e.ty - e.y, e.tx - e.x);
    if (!bounce && legs > 2 * T && Math.abs(angleDiff(shot.aim, ang)) > .7) return;
    if (raid.map.rayBullet(e.x, e.y, e.tx, e.ty, e.x, e.y, over).hit) return;

    const fall = ammo.falloff ? falloffMul(ammo.falloff, legs, cap.range / COMBAT.reach.shot) : d.wclass === 'shotgun' ? 1 : reachMul(cap.range, legs);
    const max = cap.dmg * (ammo.dmg || 30) * fall * (thru ? TRAITS.bore.k : bounce ? TRAITS.rico.k : 1);
    const last = d.tr === 'last' && e.dmg > max + .5;
    if (e.dmg > max * (last ? TRAITS.last.k : 1) + 1) return;
    shot.ammo = ammo;
    if (thru) shot.next += e.count; else shot.first += e.count;
    const b = { shot };
    arm(b, d.tr, ammo, d.wclass === 'shotgun' && !!(e.flags & 1));
    this.active = e;
    try {
      for (let n = 0; n < e.count && !target.dead; n++) {
        const h = { from: a, dmg: e.dmg, pen: ammo.pen ?? 10, armorDmg: ammo.armorDmg ?? .4, frag: ammo.frag || 0,
          shot, cls: d.wclass, m: legs / T, x: e.tx, y: e.ty, ang, own: last };
        if (b.tr) meet(b, target, h);
        target.takeHit(raid, h);
        if (!target.dead) leave(raid, b, target);
      }
    } finally { this.active = null; }
  }

  /** The receipt precedes 'died'. Only the shooter of a pending round can claim credit. */
  reply({ target, from, zone, dmg, own, blocked, armored }) {
    const { raid, link, active } = this;
    if (!from?.remote || raid.party[from.seat] !== from || raid.enemies[target.n - 1] !== target || !link.seat.leads) return;
    link.tell('wound', { foe: target.n - 1, by: from.seat, shot: active?.shot || 0, count: active ? 1 : 0, dmg,
      flags: +!!blocked | (+!!armored << 1) | (+!!own << 2), zone: ZONES.indexOf(zone) });
  }
  receive(e) {
    const { raid } = this, a = raid.enemies[e.foe], zone = ZONES[e.zone];
    if (!a || !zone || e.ago > 5 || e.count > 1) return;
    const id = key(e.shot, e.foe), own = e.count ? this.sent.get(id) : { cls: 'throw', ang: 0, m: 0 };
    if (!own || (!e.count && !(raid.t - this.thrown < 20))) return;
    if (e.count && --own.left <= 0) this.sent.delete(id);
    const dmg = e.dmg;
    raid.stats.hits += e.count; raid.stats.dmgDealt += dmg;
    a.lastHit = { zone, cls: own.cls, m: own.m };
    a.dealt[raid.seat] += dmg;
    emit('hit', { target: a, from: raid.player, zone, dmg, blocked: !!(e.flags & 1), armored: !!(e.flags & 2), own: !!(e.flags & 4),
      ang: own.ang, x: a.x, y: a.y });
  }
}
