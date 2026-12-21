// Raid: owns one session in the map — spawning, per-frame simulation, interaction, extraction (core).
import { RAID, VISION, XP, GRIDS, TILE, NOISE, SEARCH } from '../config.js';
import { makeRng, angleDiff, dist2 } from '../core/util.js';
import { emit } from '../core/events.js';
import { GameMap } from '../world/map.js';
import { mapById } from '../data/maps.js';
import { def, itemSize, itemValue } from '../game/itemutil.js';
import { makeGrid, autoPlace, autoPlaceAny, allItems, findItem } from '../game/inventory.js';
import { CONTAINERS, CHAR_TO_KIND, rollContainer, rollGround, rollLoadout, rollSupplyDrop } from '../data/loot.js';
import { Actor } from './actor.js';
import { updateBullets } from './combat.js';
import { updatePlayer } from './player.js';
import { aiInit, aiUpdate } from './ai.js';
import { HOSTILE } from '../config.js';
import { raidPerks } from '../game/hideout.js';
import { searchable } from './container.js';
import { createSignal, updateSignal, signalInteraction, interactSignal } from './signal.js';

const T = TILE;
const EX_KIND_LABEL = { always: '常時', chance: '不定期', paid: '有料', switch: '要操作' };

export class Raid {
  /**
   * @param {object} o { mapDef (saved id or explicit map object), inv (mutated in place), seed, profile, fog?, dev? }
   */
  constructor(o) {
    this.seed = (o.seed ?? Math.floor(Math.random() * 1e9)) >>> 0;
    this.rng = makeRng(this.seed);
    const rng = this.rng;
    this.profile = o.profile || null;
    const mapDef = typeof o.mapDef === 'string' ? mapById(o.mapDef, this.profile?.level ?? 1) : o.mapDef;
    this.map = new GameMap(mapDef);
    this.t = 0;
    this.timeLimit = o.timeLimit || RAID.timeLimit;
    this.timeLeft = this.timeLimit;
    this.paused = false;
    const fog = o.fog || (rng() < 0.62 ? 'light' : 'heavy');
    this.cond = { fog, label: fog === 'heavy' ? '濃霧' : '薄霧', visRange: VISION.range[fog] };
    this.actors = [];
    this.bullets = [];
    this.containers = [];
    this.ground = [];          // loot piles { id, x, y, grid, it }
    this.noises = [];
    this.state = 'play';       // play | dying | dead | extracted | mia
    this.result = null;
    this.extracting = null;
    this.looting = null;       // { type: 'container'|'corpse'|'ground', obj, grid, name }
    this.interactTarget = null;
    this.suppress = 0;
    this.cam = { x: 0, y: 0, zoom: 1, vw: 800, vh: 450 };
    this.stats = { kills: { stray: 0, warden: 0, rival: 0, boss: 0 }, shots: 0, hits: 0, dmgDealt: 0, dmgTaken: 0, switches: [], killer: null };
    this._pileId = 1;

    // --- extracts & switches
    const md = this.map.def;
    this.switches = (md.switches || []).map((s) => ({ ...s, x: s.x * T + T / 2, y: s.y * T + T / 2, on: false }));
    this.extracts = (md.extracts || []).map((e) => {
      const ex = { ...e, x: e.rect[0] * T, y: e.rect[1] * T, w: e.rect[2] * T, h: e.rect[3] * T, open: true, known: true, paid: false, openAt: null };
      if (e.kind === 'chance') { ex.open = rng() < (e.p ?? 0.5); ex.known = false; }
      if (e.kind === 'switch') ex.open = false;
      if (e.kind === 'paid') ex.open = false;
      ex.kindLabel = EX_KIND_LABEL[e.kind] || '';
      return ex;
    });

    // --- containers
    for (const c of this.map.containers) {
      const kind = CHAR_TO_KIND[c.ch] || 'crate';
      const cd = CONTAINERS[kind] || { name: '箱', grid: [4, 3] };
      const grid = makeGrid(cd.grid[0], cd.grid[1], 'loot');
      const tier = this.map.tierAt(c.tx, c.ty);
      let items = [];
      try { items = rollContainer(kind, tier, rng) || []; } catch (e) { console.error(e); }
      for (const it of items) autoPlace(grid, it);
      rng.shuffle(grid.items); // reveal order (search) is array order; packing put the big items first
      this.containers.push(searchable('c' + this.containers.length, kind, cd.name, c.tx, c.ty, grid, tier));
    }

    // --- loose ground loot
    const zones = this.map.zones.length ? this.map.zones : [{ rect: [0, 0, this.map.w, this.map.h], tier: 1 }];
    const nGround = rng.int(RAID.groundLoot[0], RAID.groundLoot[1]);
    for (let i = 0; i < nGround; i++) {
      const z = rng.weighted(zones.map((zz) => [zz, zz.rect[2] * zz.rect[3] * (zz.tier || 1)]));
      const pos = this.map.randomFloor(z.rect, rng, rng() < 0.6) || this.map.randomFloor(z.rect, rng);
      if (!pos) continue;
      let it = null;
      try { it = rollGround(z.tier || 1, rng); } catch (e) { console.error(e); }
      if (it) this.dropItem(it, pos[0] + rng.range(-6, 6), pos[1] + rng.range(-6, 6), true);
    }

    // --- AI
    this.strayPoints = [];
    for (const sp of rng.shuffle((md.aiSpawns || []).slice())) {
      if (sp.faction === 'stray') this.strayPoints.push(sp);
      const n = sp.n || 1;
      for (let i = 0; i < n; i++) {
        if (sp.faction === 'stray' && this.countAlive('stray') >= RAID.strayCap - 3) break;
        this.spawnAI(sp.faction, sp.x * T + T / 2 + rng.range(-40, 40), sp.y * T + T / 2 + rng.range(-40, 40), { role: sp.faction === 'rival' ? 'rival' : 'patrol', zone: sp.zone, spawn: sp });
      }
    }
    if (md.boss) {
      const bx = md.boss.x * T + T / 2, by = md.boss.y * T + T / 2;
      this.spawnAI('boss', bx, by, { role: 'boss' });
      for (let i = 0; i < (md.boss.guards || 0); i++) this.spawnAI('warden', bx + rng.range(-70, 70), by + rng.range(-70, 70), { role: 'guard', leader: this.actors[this.actors.length - 1 - i] });
    }
    this.nextReinforce = rng.range(RAID.reinforceEvery[0], RAID.reinforceEvery[1]);
    this.dropRng = makeRng((this.seed ^ 0x5f3759df) >>> 0);
    this.supplyDrop = null;
    this.supplyDropAt = Math.min(this.timeLimit * 0.42, this.dropRng.range(180, 230));

    // --- player
    const spawns = (md.playerSpawns && md.playerSpawns.length ? md.playerSpawns.map((p) => Array.isArray(p) ? p : [p.x, p.y]) : this.map.spawnTiles);
    let best = null, bestScore = -1;
    const cands = rng.shuffle(spawns.slice()).slice(0, Math.max(1, Math.min(5, spawns.length)));
    for (const [sx, sy] of cands) {
      const wx = sx * T + T / 2, wy = sy * T + T / 2;
      let near = Infinity;
      for (const a of this.actors) near = Math.min(near, dist2(wx, wy, a.x, a.y));
      if (near > bestScore) { bestScore = near; best = [wx, wy]; }
    }
    best = best || [this.map.pxW / 2, this.map.pxH / 2];
    const free = this.map.nearestFree(best[0], best[1], 4) || best;
    const inv = o.inv;
    this.player = new Actor({ kind: 'player', faction: 'runner', x: free[0], y: free[1], inv, name: 'あなた' });
    this.player.infiniteAmmo = false;
    // 隠れ家 医務室 perks (no profile or no med bay → defaults: 100 HP, normal heal time and bleed)
    const perks = raidPerks(this.profile);
    this.player.maxHp += perks.hpBonus;
    this.player.hp = this.player.maxHp;
    this.player.healMul = perks.healMul;
    this.player.bleedMul = perks.bleedMul;
    // face toward the map center
    this.player.face = this.player.aim = Math.atan2(this.map.pxH / 2 - free[1], this.map.pxW / 2 - free[0]);
    this.actors.unshift(this.player);
    // push any AI that ended up too close to the spawn away (they are relocated to their home spread)
    for (const a of this.actors) {
      if (a === this.player) continue;
      if (dist2(a.x, a.y, this.player.x, this.player.y) < 420 * 420) {
        const away = Math.atan2(a.y - this.player.y, a.x - this.player.x);
        const p = this.map.nearestFree(this.player.x + Math.cos(away) * 520, this.player.y + Math.sin(away) * 520, 6);
        if (p) { a.x = p[0]; a.y = p[1]; if (a.brain && a.brain.home) a.brain.home = [p[0], p[1]]; }
      }
    }
    this.startUids = new Set(allItems(this.playerGrids(true)).map((it) => it.u));
    // found loot is counted per item id (units), so splitting or unloading starting ammo is never "found"
    this.startUnits = unitCounts(this.playerGrids(true));
    this.startPouchUnits = unitCounts([this.player.inv.pouch]);
    this.startValue = this.carriedValue({ pouch: false }); // what is at stake (the safe pouch is never lost)
    if (o.dev && o.dev.god) this.player.god = true;
    this.cam.x = this.player.x; this.cam.y = this.player.y;
    this.signal = createSignal(this);
  }

  // ---------------------------------------------------------------- helpers
  countAlive(faction) { let n = 0; for (const a of this.actors) if (!a.dead && a.faction === faction) n++; return n; }
  hostile(a, b) { return a !== b && !!(HOSTILE[a.faction] && HOSTILE[a.faction][b.faction]); }
  los(x0, y0, x1, y1) { return this.map.raySight(x0, y0, x1, y1); }
  actorsNear(x, y, r, out = []) { const r2 = r * r; for (const a of this.actors) if (!a.dead && dist2(x, y, a.x, a.y) <= r2) out.push(a); return out; }
  emitNoise(x, y, r, kind, src) { this.noises.push({ x, y, r, t: 0, kind, src: src || null }); }
  screenToWorld(sx, sy) { const c = this.cam; return [c.x + (sx - c.vw / 2) / c.zoom, c.y + (sy - c.vh / 2) / c.zoom]; }

  /**
   * Player grids. Without equipment: carried grids (pockets, pouch, rig, backpack).
   * withEquip: [pockets, pouch, equipped-items pseudo grid] (bags reached by recursion via it.g).
   */
  playerGrids(withEquip = false) {
    const inv = this.player ? this.player.inv : null;
    if (!inv) return [];
    if (!withEquip) return [inv.pockets, inv.pouch, inv.rig && inv.rig.g, inv.backpack && inv.backpack.g].filter(Boolean);
    const eq = { items: ['primary', 'secondary', 'armor', 'helmet', 'rig', 'backpack'].filter((k) => inv[k]).map((k) => ({ it: inv[k] })) };
    return [inv.pockets, inv.pouch, eq].filter(Boolean);
  }

  /**
   * Is the player in trouble right now: hit in the last 20 s, bleeding, badly hurt, fought by an enemy, or in the
   * white tide? main.js keeps this on the device while the raid runs; a raid the page dies in (reload, app closed)
   * while in danger counts as MIA, so closing the app is no way out of a lost fight.
   */
  inDanger() {
    const p = this.player;
    if (!p || this.state !== 'play') return false;
    if (p.dead || p.hurtT < 20 || (p.bleed | 0) > 0 || p.hp < p.maxHp * 0.35 || this.timeLeft <= 0) return true;
    for (const a of this.actors) {
      const b = a.brain;
      if (a !== p && !a.dead && b && b.state === 'combat' && b.tgt === p) return true;
    }
    return false;
  }

  /** Market value of everything the player carries (bags include their contents). { pouch: false } leaves the safe pouch out. */
  carriedValue(o = {}) {
    const pouch = this.player && this.player.inv ? this.player.inv.pouch : null;
    let v = 0;
    for (const g of this.playerGrids(true)) if (o.pouch !== false || g !== pouch) for (const e of g.items) v += itemValue(e.it);
    return v;
  }

  /**
   * Loot found in this raid: per item id, units now carried minus units carried at the start (never negative).
   * Returns { list: [{ id, n }], value, lostValue } — lostValue is the found loot that is not kept in the safe pouch.
   */
  foundLoot() {
    const grids = this.playerGrids(true);
    const pouch = this.player && this.player.inv ? this.player.inv.pouch : null;
    const now = unitCounts(grids), inPouch = unitCounts([pouch]);
    const all = allItems(grids);
    const list = [];
    let value = 0, lostValue = 0;
    for (const [id, n] of now) {
      const f = n - (this.startUnits.get(id) || 0);
      if (f <= 0) continue;
      const d = def(id);
      let unit;
      if (d.stack || d.type === 'ammo') unit = () => d.value || 0;
      else {
        // non-stack items differ (durability, uses): value the new instances first
        const its = all.filter((it) => it.id === id).sort((a, b) => (this.startUids.has(a.u) ? 1 : 0) - (this.startUids.has(b.u) ? 1 : 0));
        const vals = its.slice(0, f).map(bareValue);
        unit = (i) => vals[i] ?? (d.value || 0);
      }
      let v = 0;
      for (let i = 0; i < f; i++) v += unit(i);
      // found units sitting in the pouch beyond what the pouch held at the start are kept even on death
      const kept = Math.min(f, Math.max(0, (inPouch.get(id) || 0) - (this.startPouchUnits.get(id) || 0)));
      list.push({ id, n: f });
      value += v;
      lostValue += f ? v * (f - kept) / f : 0;
    }
    return { list, value: Math.round(value), lostValue: Math.round(lostValue) };
  }

  spawnBullet(owner, x, y, ang, ammo, wd) {
    const sp = wd.speed || 2000;
    this.bullets.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ox: owner.x, oy: owner.y,
      dmg: (ammo.dmg || 30) * (wd.dmgMul || 1), pen: ammo.pen || 10, armorDmg: ammo.armorDmg ?? 0.4,
      owner, life: 1.2, range: wd.range || 900, travel: 0, color: ammo.tracer || '#ffe9b0', wclass: wd.wclass, whizzed: false });
  }

  spawnAI(faction, x, y, info = {}) {
    const p = this.map.nearestFree(x, y, 5);
    if (!p) return null;
    let lo = null;
    try { lo = rollLoadout(faction, this.rng); } catch (e) { console.error(e); }
    lo = lo || {};
    const inv = { primary: lo.primary || null, secondary: lo.secondary || null, armor: lo.armor || null, helmet: lo.helmet || null,
      rig: lo.rig || null, backpack: lo.backpack || null, pockets: makeGrid(4, 1, 'pockets'), pouch: null, carry: [] };
    for (const it of lo.carry || []) {
      if (def(it.id).type === 'key') { inv.carry.push(it); continue; } // keys stay on the corpse's top level
      if (!autoPlaceAny([inv.rig && inv.rig.g, inv.backpack && inv.backpack.g, inv.pockets].filter(Boolean), it)) inv.carry.push(it);
    }
    const boss = faction === 'boss' && this.map.def.boss;
    const a = new Actor({ kind: 'ai', faction, name: boss?.name, x: p[0], y: p[1], inv, face: this.rng() * Math.PI * 2 });
    if (boss) a.bossMap = this.map.id;
    a.infiniteAmmo = true;
    this.actors.push(a);
    try { aiInit(this, a, { ...info, home: [p[0], p[1]] }); } catch (e) { console.error(e); }
    return a;
  }

  /** Drop an item at a position: merges into a nearby pile or creates a new one. */
  dropItem(it, x, y, silent = false) {
    let pile = null;
    for (const g of this.ground) if (dist2(g.x, g.y, x, y) < 36 * 36) { pile = g; break; }
    if (pile && autoPlace(pile.grid, it)) { pile.it = pile.grid.items[0] ? pile.grid.items[0].it : null; if (!silent) emit('drop', { it }); return pile; }
    const [w, h] = GRIDS.ground;
    const [iw, ih] = itemSize(it);
    const grid = makeGrid(Math.max(w, iw), Math.max(h, ih), 'ground');
    autoPlace(grid, it);
    const p = this.map.nearestFree(x, y, 3) || [x, y];
    pile = { id: 'g' + this._pileId++, x: p[0] + (x - Math.round(x)), y: p[1], grid, it };
    this.ground.push(pile);
    if (!silent) emit('drop', { it });
    return pile;
  }

  // ------------------------------------------------------------ main update
  update(dt, input) {
    if (this.state === 'dead' || this.state === 'extracted' || this.state === 'mia') return;
    this.t += dt;
    this.timeLeft = Math.max(0, this.timeLimit - this.t);
    const p = this.player;

    if (this.state === 'play') updatePlayer(this, p, dt, input);
    for (const a of this.actors) {
      if (a.kind === 'ai' && !a.dead) { try { aiUpdate(this, a, dt); } catch (e) { console.error(e); a.brainError = (a.brainError || 0) + 1; } }
    }
    for (const a of this.actors) a.tick(this, dt);
    this.separate();
    updateBullets(this, dt);

    // noises age out
    for (let i = this.noises.length - 1; i >= 0; i--) { const n = this.noises[i]; n.t += dt; if (n.t > 0.6) this.noises.splice(i, 1); }
    this.suppress = Math.max(0, this.suppress - dt * 0.6);

    if (this.state === 'dying') { if (this.t >= this.endAt) this.end(this.deathState || 'dead'); return; }

    this.updateVisibility();
    updateSignal(this, dt);
    this.updateInteract();
    this.updateLooting(dt);
    this.updateExtract(dt);
    this.updateSwitchExtracts();
    this.updateReinforcements();
    this.updateSupplyDrop(dt);
    if (this.timeLeft <= 0 && this.state === 'play') this.updateTide(dt);
  }

  /** After the timer runs out the white tide (白潮) rolls in: ramping damage until the player extracts or dies. */
  updateTide(dt) {
    const p = this.player;
    if (!this.tide) {
      this.tide = { t: 0, acc: 0 };
      emit('tide', { phase: 'start' });
      emit('toast', { msg: '白潮が来た。急いで脱出しろ', kind: 'bad' });
    }
    const td = this.tide;
    td.t += dt;
    const dps = RAID.tide.base + Math.floor(td.t / RAID.tide.every) * RAID.tide.ramp;
    td.dps = dps;
    td.acc += dps * dt;
    if (td.acc < 1 || p.dead) return;
    const n = Math.floor(td.acc);
    td.acc -= n;
    p.hp -= n;
    p.hurtT = 0;
    if (p.god) p.hp = Math.max(1, p.hp);
    this.stats.dmgTaken += n;
    emit('tide', { phase: 'tick', dmg: n });
    if (p.hp <= 0) { this.tideKilled = true; this.kill(p, null); }
  }

  separate() {
    const acts = this.actors;
    for (let i = 0; i < acts.length; i++) {
      const a = acts[i];
      if (a.dead) continue;
      for (let j = i + 1; j < acts.length; j++) {
        const b = acts[j];
        if (b.dead) continue;
        const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr || d2 < 1e-6) continue;
        const d = Math.sqrt(d2), push = (rr - d) * 0.5;
        const ux = dx / d, uy = dy / d;
        let q = this.map.moveCircle(a.x, a.y, a.r, -ux * push, -uy * push); a.x = q.x; a.y = q.y;
        q = this.map.moveCircle(b.x, b.y, b.r, ux * push, uy * push); b.x = q.x; b.y = q.y;
      }
    }
  }

  updateVisibility() {
    const p = this.player;
    const R = this.cond.visRange, R2 = R * R;
    const half = (VISION.coneDeg / 2) * Math.PI / 180;
    const P2 = VISION.peripheral * VISION.peripheral;
    for (const a of this.actors) {
      if (a === p) { a.seenByPlayer = true; continue; }
      const dx = a.x - p.x, dy = a.y - p.y, d2 = dx * dx + dy * dy;
      let vis = false;
      if (d2 <= R2) {
        const inCone = Math.abs(angleDiff(p.face, Math.atan2(dy, dx))) <= half;
        if (inCone || d2 <= P2) vis = this.map.raySight(p.x, p.y, a.x, a.y);
      }
      a.seenByPlayer = vis;
    }
  }

  /** Find the best interactable near the player (cached in this.interactTarget). */
  updateInteract() {
    const p = this.player;
    const R = RAID.interactRange;
    let best = null, bestD = Infinity;
    const consider = (type, obj, d, label) => { if (d < bestD) { bestD = d; best = { type, obj, label, d }; } };
    for (const c of this.containers) {
      const d = rectDist(p.x, p.y, c.tx * T, c.ty * T, T, T);
      if (d < R - 8) consider('container', c, d, c.searched && c.grid.items.length === 0 ? c.name + '(空)' : c.name + 'を調べる');
    }
    for (const a of this.actors) {
      if (!a.dead || !a.loot) continue;
      const d = Math.sqrt(dist2(p.x, p.y, a.x, a.y)) - a.r;
      if (d < R - 10) consider('corpse', a, d, a.name + 'の遺体を漁る');
    }
    for (const g of this.ground) {
      const d = Math.sqrt(dist2(p.x, p.y, g.x, g.y)) - 8;
      if (d < R - 14) consider('ground', g, d, g.grid.items.length === 1 ? def(g.grid.items[0].it).name + 'を拾う' : '落ちている物を見る');
    }
    for (const s of this.switches) {
      const d = Math.sqrt(dist2(p.x, p.y, s.x, s.y)) - 10;
      if (d < R && !s.on) consider('switch', s, d, s.name + 'を操作');
    }
    for (const dr of this.map.doors) {
      if (dr.open) continue;
      const d = rectDist(p.x, p.y, dr.tx * T, dr.ty * T, T, T);
      if (d < R - 6) consider('door', dr, d, '金庫室の扉を開ける');
    }
    for (const ex of this.extracts) {
      if (ex.kind !== 'paid' || ex.paid) continue;
      if (p.x >= ex.x && p.x <= ex.x + ex.w && p.y >= ex.y && p.y <= ex.y + ex.h) consider('pay', ex, 0, (ex.cost || 0).toLocaleString('ja-JP') + ' CR 払って通過');
    }
    const signal = signalInteraction(this);
    if (signal && (signal.d < bestD || (signal.d <= 0 && !signal.obj.opened))) best = signal;
    this.interactTarget = best;
  }

  /** Perform the current interaction (interact button). */
  interact() {
    const it = this.interactTarget;
    if (!it || this.state !== 'play') return false;
    const p = this.player;
    switch (it.type) {
      case 'receive':
      case 'cache':
        return interactSignal(this, it);
      case 'container': {
        const c = it.obj;
        if (!c.opened) { c.opened = true; emit('open', { c }); }
        this.openLoot({ type: 'container', obj: c, grid: c.grid, name: c.name });
        return true;
      }
      case 'corpse':
        this.openLoot({ type: 'corpse', obj: it.obj, grid: it.obj.loot, name: it.label.replace('を漁る', '') });
        return true;
      case 'ground': {
        const g = it.obj;
        if (g.grid.items.length === 1) {
          const item = g.grid.items[0].it;
          if (autoPlaceAny([p.inv.rig && p.inv.rig.g, p.inv.pockets, p.inv.backpack && p.inv.backpack.g].filter(Boolean), item)) {
            g.grid.items.length = 0;
            this.removePileIfEmpty(g);
            emit('pickup', { it: item });
            emit('toast', { msg: def(item).name + ' を拾った', kind: 'good' });
            this.onInventoryChanged();
            return true;
          }
        }
        this.openLoot({ type: 'ground', obj: g, grid: g.grid, name: '地面' });
        return true;
      }
      case 'switch': {
        const s = it.obj;
        s.on = true;
        this.stats.switches.push(s.id);
        for (const ex of this.extracts) if (ex.kind === 'switch' && ex.switchId === s.id) ex.openAt = this.t + (ex.delay ?? 60);
        this.emitNoise(s.x, s.y, NOISE.switch, 'switch', p);
        emit('switch', { s });
        const route = this.extracts.find((e) => e.switchId === s.id);
        if (route) emit('toast', { msg: s.name + 'を起動。' + route.name + 'の到着まで ' + Math.round(route.delay ?? 60) + ' 秒', kind: 'info' });
        return true;
      }
      case 'door': {
        const dr = it.obj;
        const key = findItem(this.playerGrids(), (x) => def(x).type === 'key');
        if (!key) { emit('toast', { msg: 'キーカードが必要だ', kind: 'warn' }); emit('dry', { a: p }); return false; }
        this.map.setDoorOpen(dr.tx, dr.ty);
        this.emitNoise(dr.tx * T, dr.ty * T, NOISE.door, 'door', p);
        emit('door', { tx: dr.tx, ty: dr.ty });
        emit('toast', { msg: '金庫室の扉が開いた', kind: 'good' });
        return true;
      }
      case 'pay': {
        const ex = it.obj;
        const prof = this.profile;
        const cost = ex.cost || 0;
        if (prof && prof.credits < cost) { emit('toast', { msg: 'クレジットが足りない（' + cost.toLocaleString('ja-JP') + ' CR）', kind: 'warn' }); return false; }
        if (prof) prof.credits -= cost;
        ex.paid = true; ex.open = true;
        emit('toast', { msg: cost.toLocaleString('ja-JP') + ' CR を支払った。脱出待機…', kind: 'info' });
        emit('ui_buy', {});
        return true;
      }
    }
    return false;
  }

  openLoot(l) {
    this.looting = l;
    emit('loot_open', { target: l });
  }

  closeLoot() {
    if (!this.looting) return;
    const l = this.looting;
    this.looting = null;
    if (l.type === 'ground') this.removePileIfEmpty(l.obj);
    emit('loot_close', {});
  }

  removePileIfEmpty(g) {
    if (g.grid.items.length === 0) { const i = this.ground.indexOf(g); if (i >= 0) this.ground.splice(i, 1); }
    else g.it = g.grid.items[0].it;
  }

  /** Call after any UI change to the player's inventory. */
  onInventoryChanged() {
    this.player.syncFromInv();
    for (const g of this.ground) if (g.grid.items.length) g.it = g.grid.items[0].it;
  }

  /**
   * Items of a container that are visible (revealed) to the player. Visible = revealed by searching, or put there by
   * the player. Keeps grid.items ordered visible-first (stable) so the UI can show the first N entries even after the
   * player takes, moves or adds items mid-search.
   */
  revealedCount(c) {
    if (c.searched) return c.grid.items.length;
    const items = c.grid.items;
    if (!c.seen) return c.revealed;
    const isVis = (e) => c.seen.has(e.it.u) || !c.orig.has(e.it.u);
    let vis = 0, hiddenSeen = false, sorted = true;
    for (const e of items) { if (isVis(e)) { vis++; if (hiddenSeen) sorted = false; } else hiddenSeen = true; }
    if (!sorted) { const a = items.filter(isVis), b = items.filter((e) => !isVis(e)); items.length = 0; items.push(...a, ...b); }
    c.revealed = vis;
    if (vis >= items.length) c.searched = true;
    return vis;
  }

  updateLooting(dt) {
    const l = this.looting;
    if (!l) return;
    const p = this.player;
    let d = 0;
    if (l.type === 'container') d = rectDist(p.x, p.y, l.obj.tx * T, l.obj.ty * T, T, T);
    else d = Math.sqrt(dist2(p.x, p.y, l.obj.x, l.obj.y));
    if (d > RAID.interactRange * 1.7 || p.dead) { this.closeLoot(); return; }
    if (l.type === 'container') {
      const c = l.obj;
      if (c.searched) return;
      const vis = this.revealedCount(c);
      if (c.searched) { emit('search', { c, done: true }); return; }
      c.searchT += dt;
      // time needed for the next reveal
      const next = c.grid.items[vis];
      if (!next) { c.searched = true; return; }
      const [w, h] = itemSize(next.it);
      const first = c.seen ? c.seen.size === 0 : vis === 0;
      const need = (first ? SEARCH.open : 0) + SEARCH.base + SEARCH.perCell * w * h;
      if (c.searchT >= need) {
        c.searchT = 0;
        if (c.seen) c.seen.add(next.it.u); else c.revealed++;
        this.revealedCount(c);
        if (c.revealed >= c.grid.items.length) c.searched = true;
        this.emitNoise(c.x, c.y, NOISE.search, 'loot', p);
        emit('search', { c, done: c.searched });
      }
    }
  }

  updateExtract(dt) {
    const p = this.player;
    let inEx = null;
    for (const ex of this.extracts) {
      if (p.x >= ex.x && p.x <= ex.x + ex.w && p.y >= ex.y && p.y <= ex.y + ex.h) { inEx = ex; break; }
    }
    // chance extracts reveal themselves when you get close
    for (const ex of this.extracts) {
      if (ex.known) continue;
      const cx = ex.x + ex.w / 2, cy = ex.y + ex.h / 2;
      if (dist2(p.x, p.y, cx, cy) < 200 * 200) { ex.known = true; emit('toast', { msg: ex.name + (ex.open ? '：脱出可能だ' : '：今回は使えない'), kind: ex.open ? 'good' : 'warn' }); }
    }
    if (inEx && this.usable(inEx)) {
      if (!this.extracting || this.extracting.ex !== inEx) { this.extracting = { ex: inEx, t: 0, last: RAID.extractTime }; emit('extract_open', { ex: inEx }); }
      this.extracting.t += dt;
      const left = RAID.extractTime - this.extracting.t;
      if (Math.ceil(left) < Math.ceil(this.extracting.last)) emit('extract_tick', { ex: inEx, left: Math.ceil(left) });
      this.extracting.last = left;
      if (left <= 0) this.end('extracted', inEx);
    } else if (this.extracting) {
      emit('extract_cancel', { ex: this.extracting.ex });
      this.extracting = null;
    }
    if (inEx && !this.usable(inEx) && this._closedWarned !== inEx) {
      this._closedWarned = inEx;
      let msg = 'この脱出口は使えない';
      if (inEx.kind === 'paid') msg = '通過料 ' + (inEx.cost || 0).toLocaleString('ja-JP') + ' CR が必要';
      if (inEx.kind === 'switch') {
        const sw = this.switches.find((s) => s.id === inEx.switchId);
        msg = inEx.openAt == null ? (sw?.name || '制御盤') + 'の操作が必要' : inEx.name + 'の到着まで ' + Math.ceil(inEx.openAt - this.t) + ' 秒';
      }
      emit('toast', { msg, kind: 'warn' });
    }
    if (!inEx) this._closedWarned = null;
  }

  usable(ex) {
    if (ex.kind === 'always') return true;
    if (ex.kind === 'chance') return ex.open;
    if (ex.kind === 'paid') return ex.paid;
    if (ex.kind === 'switch') return ex.openAt != null && this.t >= ex.openAt;
    return false;
  }

  updateSwitchExtracts() {
    for (const ex of this.extracts) {
      if (ex.kind === 'switch' && ex.openAt != null && !ex.open && this.t >= ex.openAt) {
        ex.open = true;
        emit('toast', { msg: ex.name + ' が到着した', kind: 'good' });
        emit('siren', { ex });
        this.emitNoise(ex.x + ex.w / 2, ex.y + ex.h / 2, 1400, 'switch', null);
      }
    }
  }

  /** Extract list for the HUD/map: [{ex, name, status, label, dist, ang}] */
  extractInfo() {
    const p = this.player;
    return this.extracts.map((ex) => {
      let status = 'open', label = '脱出可能';
      if (ex.kind === 'chance') { if (!ex.known) { status = 'unknown'; label = '不明'; } else if (!ex.open) { status = 'closed'; label = '使用不可'; } }
      else if (ex.kind === 'paid' && !ex.paid) { status = 'paid'; label = (ex.cost || 0).toLocaleString('ja-JP') + ' CR'; }
      else if (ex.kind === 'switch') {
        if (ex.openAt == null) { status = 'locked'; label = '要操作'; }
        else if (this.t < ex.openAt) { status = 'pending'; label = '到着まで ' + Math.ceil(ex.openAt - this.t) + '秒'; }
      }
      const cx = ex.x + ex.w / 2, cy = ex.y + ex.h / 2;
      return { ex, id: ex.id, name: ex.name, kind: ex.kind, status, label, dist: Math.sqrt(dist2(p.x, p.y, cx, cy)), ang: Math.atan2(cy - p.y, cx - p.x) };
    });
  }

  /** Spawn the mid-raid blockade supply crate with a burning red signal flare (deterministic). */
  spawnSupplyDrop() {
    if (this.supplyDrop) return this.supplyDrop;
    const rng = this.dropRng || this.rng, m = this.map, p = this.player;
    const used = new Set(this.containers.map((c) => c.ty * m.w + c.tx));
    const cands = [];
    for (let ty = 3; ty < m.h - 3; ty++) {
      for (let tx = 3; tx < m.w - 3; tx++) {
        const ch = m.charAt(tx, ty);
        if (!'",.:'.includes(ch) || used.has(ty * m.w + tx) || !m.reachable(tx, ty)) continue;
        const wx = tx * T + T / 2, wy = ty * T + T / 2;
        if (p && dist2(wx, wy, p.x, p.y) < 480 * 480) continue;
        const tier = m.tierAt(tx, ty);
        cands.push([tx, ty, tier >= 2 ? 3 : 1]);
      }
    }
    if (!cands.length) return null;
    const pick = rng.weighted(cands.map((c) => [c, c[2]])) || cands[0];
    const [tx, ty] = pick;
    const cd = CONTAINERS.crate;
    const grid = makeGrid(cd.grid[0], cd.grid[1], 'loot');
    let items = [];
    try { items = rollSupplyDrop(rng) || []; } catch (e) { console.error(e); }
    for (const it of items) autoPlace(grid, it);
    rng.shuffle(grid.items);
    const wx = tx * T + T / 2, wy = ty * T + T / 2;
    const cont = {
      id: 'c' + this.containers.length, kind: 'crate', flareDrop: true, name: '封鎖物資箱',
      x: wx, y: wy, tx, ty, grid, tier: 3, searched: grid.items.length === 0, revealed: 0,
      total: grid.items.length, opened: false, searchT: 0,
      orig: new Set(grid.items.map((e) => e.it.u)), seen: new Set(),
    };
    this.containers.push(cont);
    this.supplyDrop = { x: wx, y: wy, tx, ty, container: cont, t: 0, pulseT: 0, active: true };
    this.emitNoise(wx, wy, 1300, 'switch', null);
    emit('supply_drop', { drop: this.supplyDrop });
    emit('toast', { msg: '赤い発煙筒が上がった。封鎖物資箱の位置を地図に記録', kind: 'info' });
    return this.supplyDrop;
  }

  updateSupplyDrop(dt) {
    if (this.state !== 'play' || !this.extracts.length) return;
    if (!this.supplyDrop) {
      if (this.t >= this.supplyDropAt && this.timeLeft > 120) this.spawnSupplyDrop();
      return;
    }
    const sd = this.supplyDrop;
    sd.t += dt;
    if (sd.container.searched && sd.container.grid.items.length === 0) { sd.active = false; return; }
    if (sd.t > 210) { sd.active = false; return; }
    sd.pulseT += dt;
    if (sd.pulseT >= 14) {
      sd.pulseT = 0;
      this.emitNoise(sd.x, sd.y, 440, 'loot', null);
    }
  }

  updateReinforcements() {
    if (this.t < this.nextReinforce || !this.strayPoints.length) return;
    this.nextReinforce = this.t + this.rng.range(RAID.reinforceEvery[0], RAID.reinforceEvery[1]);
    if (this.timeLeft < 90) return;
    const alive = this.countAlive('stray');
    if (alive >= RAID.strayCap) return;
    const p = this.player;
    const far = this.strayPoints.filter((sp) => dist2(sp.x * T, sp.y * T, p.x, p.y) > 900 * 900);
    if (!far.length) return;
    const sp = this.rng.pick(far);
    const n = Math.min(RAID.strayCap - alive, this.rng.int(1, 2));
    for (let i = 0; i < n; i++) this.spawnAI('stray', sp.x * T + T / 2 + this.rng.range(-30, 30), sp.y * T + T / 2 + this.rng.range(-30, 30), { role: 'patrol', zone: sp.zone, spawn: sp, reinforcement: true });
  }

  /** Called by Actor when hp drops to 0. */
  kill(a, killer) {
    if (a.dead) return;
    a.dead = true; a.hp = 0; a.deathT = 0; a.bleed = 0;
    a.reload = null; a.heal = null; a.swap = null; a.vx = a.vy = 0;
    if (a.kind === 'ai') a.loot = this.buildCorpseLoot(a);
    if (killer === this.player && a !== this.player) {
      this.stats.kills[a.faction] = (this.stats.kills[a.faction] || 0) + 1;
    }
    emit('death', { a, killer });
    if (a === this.player) {
      this.stats.killer = killer ? killer.faction : this.tideKilled ? 'tide' : null;
      this.deathState = this.tideKilled ? 'mia' : 'dead';
      this.closeLoot();
      this.state = 'dying';
      this.endAt = this.t + 2.4;
    }
  }

  buildCorpseLoot(a) {
    const inv = a.inv;
    const grid = makeGrid(GRIDS.corpse[0], GRIDS.corpse[1], 'loot');
    const items = [inv.primary, inv.secondary, inv.armor, inv.helmet, inv.backpack, inv.rig, ...(inv.pockets ? inv.pockets.items.map((e) => e.it) : []), ...(inv.carry || [])].filter(Boolean);
    for (const it of items) {
      if (!autoPlace(grid, it)) { grid.h += 2; if (!autoPlace(grid, it)) { grid.h += 4; autoPlace(grid, it); } }
    }
    return grid;
  }

  /** End the raid and build the result summary. state: 'dead' | 'extracted' | 'mia' */
  end(state, ex = null) {
    if (this.state === 'dead' || this.state === 'extracted' || this.state === 'mia') return;
    this.closeLoot();
    this.state = state;
    const found = this.foundLoot();
    const lootValue = found.value;
    const k = this.stats.kills;
    let xp = (k.stray || 0) * XP.kill.stray + (k.warden || 0) * XP.kill.warden + (k.rival || 0) * XP.kill.rival + (k.boss || 0) * XP.kill.boss;
    if (state === 'extracted') xp += Math.round(XP.extract * Math.min(1, Math.max(0.1, this.t / 120))) + Math.round(lootValue * XP.perCR);
    this.result = {
      state, map: this.map.id, mapName: this.map.name, exId: ex ? ex.id : null, exName: ex ? ex.name : null,
      time: this.t, kills: { ...k }, xp, lootValue: state === 'extracted' ? lootValue : 0,
      lostValue: state === 'extracted' ? 0 : this.carriedValue({ pouch: false }), // the safe pouch is kept
      foundLost: state === 'extracted' ? 0 : found.lostValue,                      // picked-up loot that was lost
      found: state === 'extracted' ? found.list : [],
      cond: this.cond.label, shots: this.stats.shots, hits: this.stats.hits, dmgDealt: Math.round(this.stats.dmgDealt), dmgTaken: Math.round(this.stats.dmgTaken),
      switches: this.stats.switches.slice(), killer: this.stats.killer, seed: this.seed,
      recordingId: this.signal?.phase === 'secured' ? this.signal.recording?.id ?? null : null,
    };
    emit('raid_end', { state, result: this.result });
  }
}

/** Units per item id across grids (recursing into bags): stack counts, 1 per other item, loaded rounds under their ammo id. */
function unitCounts(grids) {
  const m = new Map();
  const add = (id, n) => m.set(id, (m.get(id) || 0) + n);
  for (const it of allItems(grids.filter(Boolean))) {
    add(it.id, def(it).stack ? (it.n || 1) : 1);
    if (it.ld && it.ld.a && it.ld.n > 0) add(it.ld.a, it.ld.n);
  }
  return m;
}

/** Value of one item on its own: no bag contents, no loaded rounds (those are counted under their own ids). */
function bareValue(it) { return itemValue({ ...it, g: undefined, ld: undefined }); }

function rectDist(px, py, rx, ry, rw, rh) {
  const cx = Math.max(rx, Math.min(px, rx + rw)), cy = Math.max(ry, Math.min(py, ry + rh));
  return Math.hypot(px - cx, py - cy);
}
