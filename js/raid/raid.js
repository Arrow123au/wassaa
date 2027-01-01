// Raid: owns one session in the map — spawning, per-frame simulation, interaction, extraction (core).
import { COOP, LAMP, RAID, VISION, WEATHER, XP, GRIDS, TILE, NOISE, SEARCH } from '../config.js';
import { makeRng, rowOf, angleDiff, dist2, fmt } from '../core/util.js';
import { emit } from '../core/events.js';
import { GameMap } from '../world/map.js';
import { onFoot, renewWay } from '../world/ways.js';
import { mapById } from '../data/maps.js';
import { def, itemSize, itemValue } from '../game/itemutil.js';
import { makeGrid, autoPlace, autoPlaceAny, allItems, issuedUnits, unitCounts } from '../game/inventory.js';
import { fieldPouch, guardPouch, insuredParts, kitOnly } from '../game/pouch.js';
import { storyPerk } from '../game/campaign.js';
import { CONTAINERS, CHAR_TO_KIND, rollContainer, rollGoods, rollGround, rollLoadout } from '../data/loot.js';
import { Actor } from './actor.js';
import { dead as bodyDead, hurtAll, saveBody } from './body.js';
import { updateBullets } from './combat.js';
import { regain } from './traits.js';
import { updatePlayer } from './player.js';
import { aiInit, aiUpdate } from './ai.js';
import { HOSTILE } from '../config.js';
import { raidPerks, moduleLevel } from '../game/hideout.js';
import { perksOf } from '../game/dex.js';
import { GUN_SKILL, skillSet, withSkills } from '../game/skills.js';
import { noteSupplies, remains } from './remains.js';
import { bestFirst as bestOnHim, bodyOf, frisk, hide, knownOf } from './frisk.js';
import { searchable } from './container.js';
import { strikeTarget, strike } from './melee.js';
import { leaveShipment } from './coast.js';
import { looseFind, stockDistrict } from './fieldstock.js';
import { isLocked, keyFor, lockAt, lockLabel, startUnlock, stopUnlock, updateUnlock, wearOut } from './lock.js';
import { createSignal, updateSignal, signalInteraction, interactSignal } from './signal.js';
import { afterHandoff, createRelay, handleRelay, relayTarget } from './relay.js';
import { checkDive, createDive, diveReport, placeFind } from './dive.js';
import { scheduleSupply, updateSupply } from './supply.js';
import { smoked, updateThrown } from './throw.js';
import { Deeds } from './deeds.js';
import { goDown, helpTarget, startHelp, updateDown } from './down.js';
import { findPurse, rise } from './charm.js';
import { busy, counts, entryPlaces, partOf, stillIn } from './party.js';
import { leaveTreasure } from './shore.js';
import { leaveDawn, setChest } from './dawn.js';
import { cardFor, layBoxes, layRest, laySky, updateCard, withCard } from './fogcard.js';
import { createDigs, digTarget, startDig, stopDig, updateDig } from './chart.js';
import { leaveSlips } from './slipfind.js';
import { createErrands, errandReport, walkErrands } from './errand.js';
import { stockQuay } from './vault.js';
import { vaultLabel } from '../data/vaults.js';
import { armChief, leaveCards, moreWatch, remaining, spoils, standWatch, updateStations } from './atoll.js';

const T = TILE;
const QUIET_LEAVE = 6 * T;   // px from the start that end the peace at the start of a raid
const CALM_R = 860;          // px: nobody begins the raid in sight of the entry within this distance (more than the clearest fog lets see)
const MARKED = 40 * T;       // px: as far as somebody who was hit by a tracer can be seen glowing
const FAR = 30 * T;          // px from the entry to every exit that stands open: the way home leads through the map
const DYING = 2.4;           // s from the death of my own player to the end of the raid
const EX_KIND_LABEL = { always: '常時', chance: '不定期', paid: '有料', switch: '要起動', seals: '要撃破' };

/** A ride that was called is on its way here, or stands here already and only waits for its power (`stands` of the exit). */
const wait = (ex) => (ex.stands ? 'が動くまで ' : 'の到着まで ');

export class Raid {
  /**
   * card?: the 霧札 on the table, { id, lv } (fogcard.js)
   * @param {object} o { mapDef (saved id or explicit map object), inv (mutated in place), seed, profile, fog?, dev?, quiet? (s, see updateQuiet), supply? (false: no supply crate), near? (true: he may come in beside an exit), party? (how many people, 1 to 4), seat? (which of them I am, from 0), trial? }
   */
  constructor(o) {
    this.seed = (o.seed ?? Math.floor(Math.random() * 1e9)) >>> 0;
    this.rng = makeRng(this.seed);
    const rng = this.rng;
    this.profile = o.profile || null;
    const mapDef = typeof o.mapDef === 'string' ? mapById(o.mapDef, this.profile?.level ?? 1) : o.mapDef;
    this.map = new GameMap(mapDef);
    this.t = 0;
    this.overheard = null;     // (kind, r) => …: told of every noise I make, for the others have to hear it as well (js/net/coraid.js)
    this.pace = 1;             // a guest's clock runs a little faster or slower than time does, until it goes with the host's (js/net/coraid.js)
    this.trial = !!o.trial;    // 試し歩き: nothing is at stake. Nobody attacks the people, they hurt nobody, nothing hurts them, and the end of the time is the end
    this.shared = o.party > 1;                 // same equipment on each page, even in a practice raid
    this.co = !this.trial && this.shared;      // several people, and it is for real. Whatever hangs on it does not exist in the raid of one
    this.more = Object.fromEntries(['strays', 'rivals', 'wave', 'boss', 'chief', 'guard', 'watch', 'posts'].map((k) => [k, COOP[k][this.co ? o.party : 1]]));
    this.timeLimit = o.timeLimit || this.map.def.timeLimit || RAID.timeLimit;
    this.timeLeft = this.timeLimit;
    this.paused = false;
    const rollW = () => { const u = rng(); return u < 0.38 ? 'light' : u < 0.62 ? 'heavy' : u < 0.82 ? 'rain' : 'night'; };
    const fog = (o.fog && WEATHER[o.fog]) ? o.fog : rollW();
    const wcfg = WEATHER[fog] || WEATHER.light;
    this.cond = { fog: wcfg.id, label: wcfg.label, visRange: wcfg.visRange, noiseMul: wcfg.noiseMul, lampMul: wcfg.lampMul, heatMul: wcfg.heatMul };
    this.card = cardFor(this, o.card);       // everything it changes hangs on these five numbers and on raid.card itself
    this.loud = null; this.damp = this.waves = 1; this.extractTime = RAID.extractTime;
    if (this.card) laySky(this);
    this.world = 'own';        // 'shown': another page thinks for the enemies, their state here is set from outside (update)
    this.actors = [];
    this.px = new Float64Array(96); this.py = new Float64Array(96);   // where they stand, see readPlaces
    this.spawned = 0;          // how many enemies have come so far (spawnAI)
    this.enemies = [];         // all of them by number (n - 1), also the dead and those who have left: js/net/coworld.js
    this.bullets = [];
    this.thrown = []; this.clouds = []; this.blind = null;   // throw.js
    this.containers = [];
    this.ground = [];          // loot piles { id, x, y, grid, it }
    this.noises = [];
    this.state = 'play';       // play | dying | dead | extracted | mia
    this.result = null;
    this.extracting = null;
    this.looting = null;       // { type: 'container'|'corpse'|'ground', obj, grid, name }
    this.unlocking = null;     // lock.js
    this.blow = null;          // melee.js: the last strike { t, rest }
    this.lying = null; this.helping = null;      // down.js: I lie on the ground; I am helping somebody up
    this.interactTarget = null;
    this.suppress = 0;
    this.cam = { x: 0, y: 0, zoom: 1, vw: 800, vh: 450 };
    this.deeds = new Deeds(this.profile?.skills);   // what the runner of this screen learns (deeds.js)
    this.stats = { kills: { stray: 0, warden: 0, rival: 0, boss: 0 }, assists: {}, near: {}, helps: 0, downs: 0, left: false, shots: 0, hits: 0, dmgDealt: 0, dmgTaken: 0, switches: [], killer: null, unlocked: 0, keyed: 0, log: [] };   // log: the player's kills, [faction, class of the gun, head, metres]
    this.counted = [];                           // by the number of an enemy: how many men under it have counted for the player (once)
    this._pileId = 1;

    // --- extracts & switches
    const md = this.map.def;
    this.switches = (md.switches || []).map((s) => ({ ...s, x: s.x * T + T / 2, y: s.y * T + T / 2, on: false }));
    this.extracts = (md.extracts || []).map((e) => {
      const ex = { ...e, x: e.rect[0] * T, y: e.rect[1] * T, w: e.rect[2] * T, h: e.rect[3] * T, open: true, known: true, paid: false, openAt: null };
      if (e.kind === 'chance') { ex.open = rng() < (e.p ?? 0.5); ex.known = moduleLevel(this.profile, 'comms') >= 3; }
      if (e.kind === 'switch') ex.open = false;
      if (e.kind === 'paid' || e.kind === 'seals') ex.open = false;
      ex.kindLabel = EX_KIND_LABEL[e.kind] || '';
      return ex;
    });

    // --- containers
    for (const c of this.map.containers) {
      if (c.vault) continue;   // separate draw after the rest of the map
      const kind = CHAR_TO_KIND[c.ch] || 'crate';
      const cd = CONTAINERS[kind] || { name: '箱', grid: [4, 3] };
      const tier = this.map.tierAt(c.tx, c.ty);
      const lock = lockAt(this.map.id, c.tx, c.ty);
      const fill = (batch) => {
        const grid = makeGrid(cd.grid[0], cd.grid[1], 'loot');
        let items = [];
        try { items = rollContainer(kind, tier, rng, { map: this.map.id, locked: !!lock, batch }) || []; } catch (e) { console.error(e); }
        for (const it of items) autoPlace(grid, it);
        // What is locked up is worth the trouble. On the ground a map has grown by nothing is locked: there every box holds def.goods finds
        // on the average (1.4: one, and in four of ten boxes another), or the way out there would not pay.
        const fresh = md.goods && md.core && (c.tx >= md.core[2] || c.ty >= md.core[3]);
        if (fresh) for (let g = md.goods; g > 0; g--) autoPlace(grid, rollGoods(this.map.id, kind, rng, g));
        else for (let i = lock ? 3 : 1; i > 0; i--) autoPlace(grid, rollGoods(this.map.id, kind, rng));
        rng.shuffle(grid.items); // reveal order (search) is array order; packing put the big items first
        return grid;
      };
      // A new article can change the number of rolls for fittings, cartridges
      // and the final shuffle. Keep its actual crate, but let the next crate,
      // patrols and landing use exactly the stream from before the shipment.
      const restore = rng.checkpoint(), batch = {}, grid = fill(batch);
      if (batch.changed) {
        restore();
        fill({ original: true });
      }
      const box = searchable('c' + this.containers.length, kind, cd.name, c.tx, c.ty, grid, tier);
      if (lock) box.lock = { id: lock, open: false, share: 0 };
      this.containers.push(box);
    }
    this.locks = this.containers.filter((c) => c.lock);   // like doors, switches and exits in the same order on every page: js/net/coworld.js

    // --- loose ground loot
    const zones = this.map.zones.length ? this.map.zones : [{ rect: [0, 0, this.map.w, this.map.h], tier: 1 }];
    const nGround = rng.int(...(md.groundLoot || RAID.groundLoot));
    for (let i = 0; i < nGround; i++) {
      const z = rng.weighted(zones.map((zz) => [zz, zz.rect[2] * zz.rect[3] * (zz.tier || 1)]));
      const pos = this.map.randomFloor(z.rect, rng, rng() < 0.6) || this.map.randomFloor(z.rect, rng);
      if (!pos) continue;
      let it = null;
      try { it = rollGround(z.tier || 1, rng, this.map.id); } catch (e) { console.error(e); }
      if (it) this.dropItem(it, pos[0] + rng.range(-6, 6), pos[1] + rng.range(-6, 6), true);
    }

    // --- AI
    this.strayPoints = [];
    this.strayCap = md.strayCap ?? RAID.strayCap;   // a small map holds fewer
    for (const sp of rng.shuffle((md.aiSpawns || []).slice())) {
      if (sp.faction === 'stray') this.strayPoints.push(sp);
      const n = sp.n || 1;
      for (let i = 0; i < n; i++) {
        if (sp.faction === 'stray' && this.countAlive('stray') >= this.strayCap - 3) break;
        this.spawnAI(sp.faction, sp.x * T + T / 2 + rng.range(-40, 40), sp.y * T + T / 2 + rng.range(-40, 40), { role: sp.faction === 'rival' ? 'rival' : 'patrol', zone: sp.zone, spawn: sp });
      }
    }
    if (md.boss) {
      const bx = md.boss.x * T + T / 2, by = md.boss.y * T + T / 2;
      this.spawnAI('boss', bx, by, { role: 'boss' });
      for (let i = 0; i < (md.boss.guards || 0); i++) this.spawnAI('warden', bx + rng.range(-70, 70), by + rng.range(-70, 70), { role: 'guard', leader: this.actors[this.actors.length - 1 - i] });
    }
    this.stations = md.sectors ? standWatch(this) : null;
    this.settled = this.spawned;   // these are here from the start on; whoever comes after them the other pages have to be told of
    this.nextReinforce = rng.range(RAID.reinforceFirst[0], RAID.reinforceFirst[1]);

    // --- the people
    const entries = (md.playerSpawns && md.playerSpawns.length ? md.playerSpawns.map((p) => Array.isArray(p) ? p : [p.x, p.y]) : this.map.spawnTiles);
    const far = o.near ? entries : entries.filter(([x, y]) => this.extracts.every((e) => !e.open || dist2((x + 0.5) * T, (y + 0.5) * T, e.x + e.w / 2, e.y + e.h / 2) > FAR * FAR));
    const spawns = far.length ? far : entries;
    // (the boat to the atoll lands anywhere: the furthest from everybody would always be the same five of its eight places)
    const best = drawEntry(this.stations ? [rng.pick(spawns)] : spawns, this.actors, rng) || [this.map.pxW / 2, this.map.pxH / 2];
    // One entry for everybody. What is placed by it (the enemies below, the receiver) is measured from the entry itself and never
    // from somebody's own place: every page has to build the same world.
    this.start = this.map.nearestFree(best[0], best[1], 4) || best;
    setChest(this);
    stockDistrict(this);
    if (this.card) layBoxes(this);
    placeFind(this, this.profile?.rumor);
    const sk = skillSet(this.profile);                        // 腕前 and finished collections hang on the runner, not on the raid
    this.seat = o.seat || 0;
    this.party = entryPlaces(this.map, this.start, o.party || 1).map(([x, y], seat) => new Actor({ kind: 'player', faction: 'runner', x, y, seat,
      ...(seat === this.seat ? { inv: o.inv, name: 'あなた', sk, perks: withCard(withSkills(this.profile ? perksOf(this.profile) : null, sk), this.card) } : { remote: true }) }));
    this.player = this.party[this.seat];
    this.luck = makeRng(this.seed ^ 0x5b17c3);                // the chances of 腕前: a stream of its own, so that they shift nothing else
    this.player.infiniteAmmo = false;
    // 隠れ家 医務室 perks (no profile or no med bay → defaults: normal hit points, heal time and bleeding)
    const perks = raidPerks(this.profile);
    this.player.giveBody(this.profile?.body, perks.hpBonus);
    this.player.healMul = perks.healMul;
    this.player.bleedMul = perks.bleedMul;
    // face toward the map center
    for (const a of this.party) a.face = a.aim = Math.atan2(this.map.pxH / 2 - a.y, this.map.pxW / 2 - a.x);
    this.actors.unshift(...this.party);
    if (this.co) this.addMore(entries);
    // nobody stands close to the entry or in sight of it: whoever does begins farther off, on the same side if possible
    const [px, py] = this.start, bad = (x, y) => { const d = dist2(x, y, px, py); return d < 704 * 704 || (d < CALM_R * CALM_R && this.map.raySight(px, py, x, y)); };
    for (const a of this.actors) {
      if (a.kind === 'player' || !bad(a.x, a.y)) continue;
      const away = Math.atan2(a.y - py, a.x - px);
      for (let i = 0; i < 24; i++) {
        const w = away + (i % 8 + 1 >> 1) * (i & 1 ? -0.5 : 0.5), r = 750 + (i >> 3) * 120, p = this.map.nearestFree(px + Math.cos(w) * r, py + Math.sin(w) * r, 5);
        if (!p || bad(p[0], p[1]) || !this.map.reachable(Math.floor(p[0] / T), Math.floor(p[1] / T))) continue;
        a.x = p[0]; a.y = p[1]; if (a.brain && a.brain.home) a.brain.home = [p[0], p[1]];
        break;
      }
    }
    const kit = allItems(this.playerGrids(true));
    this.startUids = new Set(kit.map((it) => it.u));
    if (this.profile?.inRaid && !this.trial && kitOnly(this.map.id)) {
      guardPouch(this.player.inv.pouch, kit, storyPerk(this.profile, 'keep'));
      this.profile.inRaid.map = this.map.id;   // also settle interrupted insurance by the actual destination
    }
    this.startGuns = [this.player.inv.primary, this.player.inv.secondary].filter(Boolean);
    // found loot is counted per item id (units), so splitting or unloading starting ammo is never "found"
    this.startUnits = unitCounts(this.playerGrids(true));
    this.startIssued = issuedUnits(this.playerGrids(true));
    // what was picked up, per item id: first-raid protection keeps so many found rounds (restoreKit in profile.js). It is part of
    // the profile, so that a save in the middle of the raid holds it together with the loadout.
    this.carried = new Map(this.startUnits);
    this.picked = {};
    if (this.profile?.inRaid) {
      // The first-raid shield already restores the entire kit. A split stack in a
      // kit-only pouch never earns extra rounds, even if matching loot was picked up.
      const shielded = this.profile.flags?.tutorial && fieldPouch(this.player.inv.pouch);
      this.profile.inRaid.picked = shielded ? {} : this.picked;
    }
    this.startPouchUnits = unitCounts([this.player.inv.pouch]);
    this.startPouchIssued = issuedUnits([this.player.inv.pouch]);
    this.startValue = this.carriedValue({ pouch: false }); // what is at stake (the safe pouch is never lost)
    if ((o.dev && o.dev.god) || this.trial) this.player.god = true;
    this.cam.x = this.player.x; this.cam.y = this.player.y;
    this.begun = [this.player.x, this.player.y];
    this.rares = new Set();
    this.quiet = o.quiet || 0;   // s; see updateQuiet
    this.signal = createSignal(this);
    this.dive = createDive(this);
    this.relay = createRelay(this);
    scheduleSupply(this, !this.stations && o.supply !== false);
    leaveCards(this, o.cardSeed ?? this.seed);
    leaveTreasure(this, o.cardSeed ?? this.seed);
    leaveDawn(this, this.seed);
    stockQuay(this, this.seed);
    leaveShipment(this);
    leaveSlips(this, this.seed);
    createDigs(this);
    if (this.card) layRest(this);
    this.errands = createErrands(this);
  }

  /**
   * More people meet more enemies. They come after everything that is there for one, and from a row of numbers of their own: the world of a seed, its
   * boxes, its weather and whoever is in it stay as they are alone. So does the entry; and they too keep away from it (constructor).
   */
  addMore(entries) {
    const { strays, rivals } = this.stations ? { strays: 0, rivals: 0 } : this.more, own = makeRng(this.seed ^ 0x2c1b3c6d), at = own.shuffle(this.strayPoints.slice()), [px, py] = this.start;
    this.strayCap += strays;
    for (let i = 0; i < strays && at.length; i++) {
      const sp = at[i % at.length];
      this.spawnAI('stray', sp.x * T + T / 2 + own.range(-40, 40), sp.y * T + T / 2 + own.range(-40, 40), { role: 'patrol', zone: sp.zone, spawn: sp });
    }
    const far = own.shuffle(entries.map(([x, y]) => [(x + 0.5) * T, (y + 0.5) * T])).filter(([x, y]) => dist2(x, y, px, py) > 900 * 900);
    for (let i = 0; i < rivals && i < far.length; i++) this.spawnAI('rival', ...far[i], { role: 'rival' });
    if (this.stations) moreWatch(this, own);
    this.settled = this.spawned;
    this.posted = this.countAlive('warden');                     // so many wardens stand at their posts
  }

  // ---------------------------------------------------------------- helpers
  countAlive(faction) { let n = 0; for (const a of this.actors) if (!a.dead && a.faction === faction) n++; return n; }
  /** Would a attack b? Nobody attacks one of the people in a trial or while the raid opens in peace, nor whoever is down, away or out (of the dead the callers know). */
  hostile(a, b) { return a !== b && !!(HOSTILE[a.faction] && HOSTILE[a.faction][b.faction]) && !(b.kind === 'player' && (this.trial || this.quiet > 0 || b.down || b.away || b.left || b.mercy > 0)); }
  /** Is a the one on this screen? What `kind` tells is only that he is one of the people. */
  isMe(a) { return a === this.player; }
  /** How practised I am (js/main.js: below 1 in the first raids); everybody has such a number of his own. */
  get aiSkill() { return this.player.aiSkill; }
  set aiSkill(v) { this.player.aiSkill = v; }
  /** Have I moved more than r px away from where I began? */
  movedFromStart(r) { return dist2(this.player.x, this.player.y, this.begun[0], this.begun[1]) > r * r; }
  /** Can (x1, y1) be seen from (x0, y0)? Walls and smoke are in the way. */
  los(x0, y0, x1, y1) { return this.map.raySight(x0, y0, x1, y1) && !(this.clouds.length && smoked(this, x0, y0, x1, y1)); }
  emitNoise(x, y, r, kind, src) {
    if (this.loud && src === this.player) r *= this.loud[kind] || 1;
    const atten = (kind === 'step' || kind === 'shot' || kind === 'impact' || kind === 'loot') ? (this.cond?.noiseMul ?? 1) : 1;
    this.noises.push({ x, y, r: r * atten, t: 0, kind, src: src || null });
    if (this.overheard && src === this.player && kind !== 'signal') this.overheard(kind, r);   // (the receiver calls on every page by itself: signal.js)
  }
  screenToWorld(sx, sy) { const c = this.cam; return [c.x + (sx - c.vw / 2) / c.zoom, c.y + (sy - c.vh / 2) / c.zoom]; }

  /**
   * Player grids. Without equipment: carried grids (pockets, pouch, rig, backpack).
   * withEquip: [pockets, pouch, equipped-items pseudo grid] (bags reached by recursion via it.g).
   */
  playerGrids(withEquip = false) {
    const inv = this.player ? this.player.inv : null;
    if (!inv) return [];
    if (!withEquip) return [inv.pockets, inv.pouch, inv.rig && inv.rig.g, inv.backpack && inv.backpack.g].filter(Boolean);
    const eq = { items: ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'].filter((k) => inv[k]).map((k) => ({ it: inv[k] })) };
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
    if (p.dead || p.down || p.hurtT < 20 || (p.bleed | 0) > 0 || p.hp < p.maxHp * 0.35 || this.timeLeft <= 0) return true;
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
    for (const g of this.playerGrids(true)) if (o.pouch !== false || g !== pouch) for (const e of g.items) if (!(o.own && e.it.issued)) v += itemValue(e.it);
    return v;
  }

  /**
   * Loot found in this raid: per item id, units now carried minus units carried at the start (never negative).
   * Returns { list: [{ id, n }], value, lostValue } — lostValue is the found loot that is not kept in the safe pouch.
   * Issued goods, such as the rounds of a fallen enemy, are in the list and worth nothing: nobody buys them.
   */
  foundLoot() {
    const grids = this.playerGrids(true);
    const pouch = this.player && this.player.inv ? this.player.inv.pouch : null;
    const now = unitCounts(grids), inPouch = fieldPouch(pouch) ? new Map() : unitCounts([pouch]);
    const all = allItems(grids), issued = issuedUnits(grids), pouchIssued = inPouch.size ? issuedUnits([pouch]) : inPouch;
    const rise = (m, was, id) => (m.get(id) || 0) - (was.get(id) || 0);
    const list = [];
    let value = 0, lostValue = 0;
    for (const [id] of now) {
      const f = rise(now, this.startUnits, id);
      if (f <= 0) continue;
      const d = def(id);
      list.push({ id, n: f });
      // Only at the port can an increase in the pouch include found units. Moving one's own key is not securing a new one.
      const kept = rise(inPouch, this.startPouchUnits, id);
      if (d.stack || d.type === 'ammo') {   // units for sale and issued ones are told apart, in the bags and in the pouch
        const paid = Math.max(0, f - Math.max(0, rise(issued, this.startIssued, id)));
        const safe = Math.min(paid, Math.max(0, kept - rise(pouchIssued, this.startPouchIssued, id)));
        value += paid * (d.value || 0);
        lostValue += (paid - safe) * (d.value || 0);
        continue;
      }
      // non-stack items differ (durability, uses): value the new instances first
      const its = all.filter((it) => it.id === id).sort((a, b) => (this.startUids.has(a.u) ? 1 : 0) - (this.startUids.has(b.u) ? 1 : 0));
      const vals = its.slice(0, f).map((it) => (it.issued ? 0 : bareValue(it)));
      let v = 0;
      for (let i = 0; i < f; i++) v += vals[i] ?? (d.value || 0);
      value += v;
      lostValue += v * (f - Math.min(f, Math.max(0, kept))) / f;
    }
    return { list, value: Math.round(value), lostValue: Math.round(lostValue) };
  }

  spawnBullet(owner, x, y, ang, ammo, wd) {
    if (owner.remote) this.quiet = 0;   // a shot of somebody else ends the peace of the start as mine does (updateQuiet)
    const sp = (wd.speed || 2000) * (1 + (ammo.spd || 0) / 100);
    this.bullets.push({ x, y, px: x, py: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, ox: owner.x, oy: owner.y,
      dmg: (ammo.dmg || 30) * (wd.dmgMul || 1), pen: ammo.pen ?? 10, armorDmg: ammo.armorDmg ?? 0.4, frag: ammo.frag || 0, shot: null,
      owner, life: 1.2, range: wd.range || 900, travel: 0, color: ammo.tracer || '#ffe9b0', wclass: wd.wclass, whizzed: false });
  }

  /** The next enemy. Everybody has a number, n, in the order they come, and what he carries is rolled from the row of that number: whoever comes fifth is the same man, however the raid has gone until then. */
  spawnAI(faction, x, y, info = {}) {
    const p = this.map.nearestFree(x, y, 5);
    if (!p) return null;
    const n = ++this.spawned, own = rowOf(this.seed, n);
    let lo = null;
    try { lo = rollLoadout(info.role === 'guard' ? 'guard' : faction, own, { map: this.map.id }); } catch (e) { console.error(e); }
    lo = lo || {};
    if (info.post && faction === 'boss') armChief(lo, info.post);
    const inv = { primary: lo.primary || null, secondary: lo.secondary || null, armor: lo.armor || null, helmet: lo.helmet || null, aux: lo.aux || null,
      rig: lo.rig || null, backpack: lo.backpack || null, pockets: makeGrid(4, 1, 'pockets'), pouch: null, carry: [] };
    for (const it of lo.carry || []) {
      if (def(it.id).type === 'key') { inv.carry.push(it); continue; } // keys stay on the corpse's top level
      if (!autoPlaceAny([inv.rig && inv.rig.g, inv.backpack && inv.backpack.g, inv.pockets].filter(Boolean), it)) inv.carry.push(it);
    }
    const boss = faction === 'boss' && (info.post || this.map.def.boss);
    const a = new Actor({ kind: 'ai', faction, name: boss?.boss || boss?.name, hp: info.hp, x: p[0], y: p[1], inv, face: own() * Math.PI * 2 });
    a.n = n; a.info = info; a.cameAt = this.t;
    if (this.shared && !info.remains) noteSupplies(inv);
    this.enemies[n - 1] = a;
    if (boss) a.bossMap = this.map.id;
    a.infiniteAmmo = true;
    this.actors.push(a);
    try { aiInit(this, a, { ...info, home: [p[0], p[1]] }); } catch (e) { console.error(e); }
    if (this.co) a.hp = a.maxHp = Math.round(a.maxHp * (faction === 'boss' ? this.more[info.post ? 'chief' : 'boss'] : info.role === 'guard' ? this.more.guard : 1));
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
  /**
   * One step. Three kinds of things happen in it: my own (what I do and what is done to me: every page for its own player), the shared
   * ones (bullets, grenades, noises, doors on their way: every page for itself, with the same result) and the world (enemies, who comes
   * and when, the receiver, the crate), which only the page with world === 'own' decides. Alone, all of it is mine.
   */
  update(dt, input) {
    if (this.state === 'dead' || this.state === 'extracted' || this.state === 'mia') return;
    const world = this.world === 'own';
    this.t += dt * this.pace;
    this.timeLeft = Math.max(0, this.timeLimit - this.t);
    const p = this.player;

    if (this.state === 'play') updatePlayer(this, p, dt, input);
    if (this.co) updateDown(this, dt);
    if (this.quiet > 0) this.updateQuiet(dt);
    walkErrands(this, dt);
    if (world) for (const a of this.actors) {
      if (a.kind === 'ai' && !a.dead) { try { aiUpdate(this, a, dt); } catch (e) { console.error(e); a.brainError = (a.brainError || 0) + 1; } }
    }
    if (this.actors.some((a) => a.left)) this.actors = this.actors.filter((a) => !a.left);   // whoever went home through an exit leaves no body there
    for (const a of this.actors) a.tick(this, dt);
    this.separate();
    updateBullets(this, dt);
    if (this.thrown.length || this.clouds.length || this.blind) updateThrown(this, dt);

    // noises age out
    for (let i = this.noises.length - 1; i >= 0; i--) { const n = this.noises[i]; n.t += dt; if (n.t > 0.6) this.noises.splice(i, 1); }
    this.suppress = Math.max(0, this.suppress - dt * 0.6);

    if (this.state === 'dying') { if (this.co ? p.deathT >= DYING : this.t >= this.endAt) this.end(this.deathState || 'dead'); return; }      // (the clock of a guest may jump)

    this.updateVisibility();
    if (!this.trial) this.deeds.step(this, dt);
    if (world) updateSignal(this, dt);
    if (this.stations) { updateStations(this, dt); if (p.dead) return; }
    this.updateInteract();
    if (this.unlocking) updateUnlock(this, dt);
    if (this.digging) updateDig(this, dt);
    if (this.card) updateCard(this);
    this.updateLooting(dt);
    this.updateExtract(dt);
    this.updateSwitchExtracts();
    this.updateReinforcements();
    updateSupply(this, dt);
    if (this.timeLeft <= 0 && this.state === 'play') { if (this.trial) this.end('mia'); else this.updateTide(dt); }
  }

  /**
   * A raid opens in peace while the intro (and in the first one the tips) can be read: no enemy turns on the people until the time is up,
   * one of them has shot (the others: spawnBullet) or has walked off from the entry.
   */
  updateQuiet(dt) {
    const [x, y] = this.start, off = this.party.some((a) => dist2(a.x, a.y, x, y) > QUIET_LEAVE * QUIET_LEAVE);
    this.quiet = this.stats.shots > 0 || off ? 0 : Math.max(0, this.quiet - dt);
  }

  /** After the timer runs out the white tide (白潮) rolls in: ramping damage until the player extracts or dies. */
  updateTide(dt) {
    const p = this.player;
    if (!this.tide) {
      this.tide = { t: 0, acc: 0 };
      emit('tide', { phase: 'start' });
      emit('toast', { msg: this.stations && remaining(this) ? '白潮が来た。頭目を倒さないと脱出できない' : '白潮が来た。急いで脱出しろ', kind: 'bad' });
    }
    const td = this.tide;
    td.t += dt;
    const dps = RAID.tide.base + Math.floor(td.t / RAID.tide.every) * RAID.tide.ramp;
    td.dps = dps;
    if (p.down) return;                                        // it does not touch whoever lies on the ground; but he had to be there before it came (down.js)
    td.acc += dps * dt;
    if (td.acc < 1 || p.dead) return;
    const n = Math.floor(td.acc);
    td.acc -= n;
    const kept = Math.min(75, Math.max(-40, p.feels('fog')));   // masks and inhalers take the worst off; below 0 it bites harder
    const loss = n * (1 - kept / 100);
    if (!p.god) hurtAll(p.body, loss);
    p.hurtT = 0;
    this.stats.dmgTaken += loss;
    emit('tide', { phase: 'tick', dmg: loss });
    if (bodyDead(p.body)) { this.tideKilled = true; this.kill(p, null); }
  }

  /**
   * Where everybody stands, in two rows of numbers in the order of `actors`; the dead are far away. "Who is near me?" is asked for
   * every pair in every frame, and nearly always the answer is nobody: from these rows it comes without touching the other one at
   * all. The rows are up to one step old when the enemies ask, so they only rule out who is too far by more than that (ai.js).
   */
  readPlaces() {
    const acts = this.actors, n = acts.length;
    if (n > this.px.length) { this.px = new Float64Array(n * 2); this.py = new Float64Array(n * 2); }
    for (let i = 0; i < n; i++) { const a = acts[i]; this.px[i] = a.dead ? 1e9 : a.x; this.py[i] = a.y; }
  }

  /** Nobody stands inside another. Only whoever this page moves gives way; people walk through each other. */
  separate() {
    this.readPlaces();
    const acts = this.actors, n = acts.length, X = this.px, Y = this.py, moves = (a) => !a.remote && (this.world === 'own' || a === this.player);
    for (let i = 0; i < n; i++) {
      const a = acts[i];
      if (a.dead || a.down) continue;
      for (let j = i + 1; j < n; j++) {
        const nx = X[j] - X[i], ny = Y[j] - Y[i];
        if (nx > T || nx < -T || ny > T || ny < -T) continue;   // (two bodies are 28 px at most)
        const b = acts[j];
        if (b.dead || b.down) continue;
        const dx = b.x - a.x, dy = b.y - a.y, rr = a.r + b.r;
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr || d2 < 1e-6 || (a.kind === 'player' && b.kind === 'player')) continue;
        const d = Math.sqrt(d2), push = (rr - d) * 0.5;
        const ux = dx / d, uy = dy / d;
        if (moves(a)) { const q = this.map.moveCircle(a.x, a.y, a.r, -ux * push, -uy * push); X[i] = a.x = q.x; Y[i] = a.y = q.y; }
        if (moves(b)) { const q = this.map.moveCircle(b.x, b.y, b.r, ux * push, uy * push); X[j] = b.x = q.x; Y[j] = b.y = q.y; }
      }
    }
  }

  /**
   * How far the player sees now. The renderer cuts the fog with it, the AI goes by cond.visRange. One object, in px and radians:
   *   R         all round the cone: the weather, helmet, auxiliary gear and medicine (sight), at night also the best of night
   *             vision (nv) and lamp; the two do not add up, but only the lamp is seen by others
   *   R2, half  within `half` of his line of sight while he aims: a scope reaches farther, one that sees at night (nv) farther still
   *   heat      a thermal device: warm bodies show through smoke, and where the weather favours it (heatMul above 1: thick fog and
   *             night) they show beyond R, so that the best eye and the cheapest device both gain by it
   */
  updateView() {
    const p = this.player, w = p.weaponDef(), v = this.view || (this.view = { R: 0, R2: 0, half: 0, heat: 0, zoom: 1, amp: 0 });
    const c = this.cond, vis = c.visRange, dark = c.fog === 'night' && !p.dead, aims = p.aiming && w;
    const nv = dark ? Math.max(p.sense.nv, (p.fit && p.fit.nv) || 0, p.swap ? 0 : LAMP.nv[p.lamp] || 0) + Math.min(0, (p.fit && p.fit.nv) || 0) : 0;
    v.R = vis * (1 + (Math.max(-45, Math.min(45, p.feels('sight'))) + nv) / 100);
    const ready = aims && !p.busy(), zoom = ready && w.zoom > 1.05 ? w.zoom : 1, amp = ready && dark ? Math.max(0, (w.nv || 0) - nv) : 0;
    v.zoom += (zoom - v.zoom) * 0.12;                                          // the eye needs a moment to settle behind the glass
    if (Math.abs(zoom - v.zoom) < 0.01) v.zoom = zoom;
    v.amp += (amp - v.amp) * 0.12;
    if (Math.abs(amp - v.amp) < 0.3) v.amp = amp;
    v.R2 = v.R * (1 + (v.zoom - 1) * 0.62) + vis * v.amp / 100;
    v.half = VISION.scopeDeg / 2 / v.zoom * Math.PI / 180;
    const heat = Math.max(p.sense.heat, aims ? w.heat || 0 : 0) * T * (c.heatMul || 1);
    v.heat = heat && c.heatMul > 1 ? Math.max(heat, v.R + heat * 0.4) : heat;
    return v;
  }

  updateVisibility() {
    const p = this.player, v = this.updateView();
    const R2 = v.R * v.R, F2 = v.R2 * v.R2, H2 = v.heat * v.heat;
    const half = (VISION.coneDeg / 2) * Math.PI / 180;
    const P2 = VISION.peripheral * VISION.peripheral;
    for (const a of this.actors) {
      if (a === p) { a.seenByPlayer = true; continue; }
      const dx = a.x - p.x, dy = a.y - p.y, d2 = dx * dx + dy * dy;
      let vis = false, warm = false;
      if (d2 <= Math.max(R2, F2, H2) && !(this.blind && this.blind.t < this.blind.dur * 0.7)) {
        const off = Math.abs(angleDiff(p.face, Math.atan2(dy, dx)));
        if (d2 <= P2 || (d2 <= R2 && off <= half) || (d2 <= F2 && off <= v.half)) vis = this.los(p.x, p.y, a.x, a.y);
        if (!vis && !a.dead && d2 <= H2 && off <= half) warm = vis = this.map.raySight(p.x, p.y, a.x, a.y);   // warmth shows through fog and smoke
      }
      if (!vis && !a.dead && a.markT > this.t && d2 <= MARKED * MARKED) warm = vis = this.map.raySight(p.x, p.y, a.x, a.y);   // hit by a tracer: he glows, wherever the runner looks
      a.seenByPlayer = vis; a.warm = warm;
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
      if (c.door && !c.door.open) continue;
      if (d < R - 8) consider('container', c, d, isLocked(c) ? lockLabel(this, c) : c.searched && c.grid.items.length === 0 ? c.name + '（空）' : c.name + 'を調べる');
    }
    for (const a of this.actors) {
      if (!a.dead || !a.loot) continue;
      const d = Math.sqrt(dist2(p.x, p.y, a.x, a.y)) - a.r;
      if (d < R - 10) consider('corpse', a, d, a.name + (a.loot.items.length ? 'の遺体を漁る' : 'の遺体（空）'));
    }
    for (const g of this.ground) {
      const d = Math.sqrt(dist2(p.x, p.y, g.x, g.y)) - 8;
      if (d < R - 14) consider('ground', g, d, g.grid.items.length === 1 ? def(g.grid.items[0].it).name + 'を拾う' : '落ちている物を見る');
    }
    for (const s of this.switches) {
      const d = Math.sqrt(dist2(p.x, p.y, s.x, s.y)) - 10;
      if (d < R && !s.on) consider('switch', s, d, s.name + 'を起動');
    }
    for (const dr of this.map.doors) {
      if (dr.open) continue;
      const d = rectDist(p.x, p.y, dr.tx * T, dr.ty * T, T, T);
      if (d < R - 6) consider('door', dr, d, dr.vault ? vaultLabel(dr.vault) + 'を開ける' : '保管庫の扉を開ける');
    }
    for (const ex of this.extracts) {
      if (ex.kind !== 'paid' || ex.paid) continue;
      if (p.x >= ex.x && p.x <= ex.x + ex.w && p.y >= ex.y && p.y <= ex.y + ex.h) consider('pay', ex, 0, fmt(ex.cost) + ' CR 払って通過');
    }
    const spot = this.digs.length ? digTarget(this) : null;               // a box within reach goes first: he can take a step
    if (spot && !best) best = spot;
    const signal = signalInteraction(this);
    if (signal && (signal.d < bestD || (signal.d <= 0 && !signal.obj.opened))) best = signal;
    // A loose item can land at the exact end of the route. Only while following it,
    // let the marked lid win the prompt at arm's length and in plain sight.
    if (this.dive?.tracking) {
      const c = this.dive.box, d = rectDist(p.x, p.y, c.tx * T, c.ty * T, T, T);
      if (d <= 0.7 * T && d < R - 8 && this.los(p.x, p.y, c.x, c.y)) {
        best = { type: 'container', obj: c, d, label: isLocked(c) ? lockLabel(this, c) : c.name + 'を調べる' };
      }
    }
    if (this.relay) best = relayTarget(this) || afterHandoff(this) || best;
    best = strikeTarget(this) || best;                                    // an enemy at arm's length goes before the lid of a parcel: whoever turns away from him has that back
    if (this.co) best = p.down ? null : helpTarget(this) || best;         // somebody who lies on the ground goes before everything else
    this.interactTarget = best;
  }

  /** Perform the current interaction (interact button). */
  interact() {
    const it = this.interactTarget;
    if (!it || this.state !== 'play') return false;
    const p = this.player;
    switch (it.type) {
      case 'strike':
        return strike(this, it);
      case 'collect':
      case 'deliver':
        return handleRelay(this, it);
      case 'help':
        return startHelp(this, it.obj);
      case 'receive':
      case 'cache':
        return interactSignal(this, it);
      case 'container': {
        if (it.obj.door && !it.obj.door.open) return false;
        if (isLocked(it.obj)) return startUnlock(this, it.obj);
        this.openContainer(it.obj);
        return true;
      }
      case 'dig':
        return startDig(this, it.obj);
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
      case 'switch':
        return this.flip(it.obj, p);
      case 'door': {
        const dr = it.obj;
        if (dr.open) return false;
        const key = keyFor(this, dr.vault?.id || 'vault');
        if (!key) {
          const name = dr.vault ? def(dr.vault.key).name : '保管庫カードキー';
          emit('toast', { msg: name + 'が必要だ', kind: 'warn' });
          emit('dry', { a: p, door: dr });
          return false;
        }
        const worn = (dr.vault || def(key).lock) && wearOut(this, key);   // the common card stays
        return this.openVault(dr, p, worn ? key : null);
      }
      case 'pay': {
        const ex = it.obj;
        const prof = this.profile;
        const cost = ex.cost || 0;
        if (ex.paid) return false;
        if (prof && prof.credits < cost) { emit('toast', { msg: 'クレジットが足りない（' + fmt(cost) + ' CR）', kind: 'warn' }); return false; }
        if (prof) prof.credits -= cost;
        return this.payFor(ex, p);
      }
    }
    return false;
  }

  // What one of the people opens is open for everybody. by: who has done it, me or one of the others, or null where nobody knows any more. The
  // noise of it is made on every page, for the enemies are thought for on one of them; the record and the line are mine only if I did it.

  /** A control panel is on, for `ago` s already. */
  flip(s, by, ago = 0) {
    if (s.on) return false;
    s.on = true;
    for (const ex of this.extracts) if (ex.kind === 'switch' && ex.switchId === s.id && !ex.open) ex.openAt = this.t - ago + (ex.delay ?? 60);
    if (this.isMe(by) || this.co) this.stats.switches.push(s.id);      // with others the job counts whoever pulls it: it can be pulled only once
    if (by) this.emitNoise(s.x, s.y, NOISE.switch, 'switch', by);
    emit('switch', { s, a: by });
    const route = this.extracts.find((e) => e.switchId === s.id);
    if (route && this.isMe(by)) emit('toast', { msg: s.name + 'を起動。' + route.name + wait(route) + Math.round(route.delay ?? 60) + ' 秒', kind: 'info' });
    return true;
  }

  /** key: mine, which has lost a use on it. */
  openVault(dr, by, key = null) {
    if (dr.open) return false;
    this.map.setDoorOpen(dr.tx, dr.ty);
    if (by) this.emitNoise(dr.tx * T, dr.ty * T, NOISE.door, 'door', by);
    emit('door', { a: by, tx: dr.tx, ty: dr.ty, key });
    if (this.isMe(by)) emit('toast', { msg: (dr.vault ? vaultLabel(dr.vault) : '保管庫の扉') + 'が開いた', kind: 'good' });
    return true;
  }

  /** The toll of an exit is paid, and nobody has to pay it again. */
  payFor(ex, by) {
    if (ex.paid) return false;
    ex.paid = true; ex.open = true;
    if (this.isMe(by)) { emit('toast', { msg: fmt(ex.cost || 0) + ' CR を支払った。脱出待機…', kind: 'info' }); emit('ui_buy', { ex }); }
    return true;
  }

  openContainer(c) {
    if (c.door && !c.door.open) return false;
    if (this.relay) this.relay.lid = null;
    if (!c.opened) { c.opened = true; emit('open', { c }); }
    const investigating = c === this.dive?.box && !this.dive.copied && !this.dive.held;
    this.openLoot({ type: 'container', obj: c, grid: c.grid, name: investigating ? (this.dive.final ? '幻の品' : '調査') + '・' + c.name : c.name });
    if (investigating && c.searched) checkDive(this);
  }

  openLoot(l) {
    if (l.type === 'container' && l.obj.door && !l.obj.door.open) return false;
    stopUnlock(this); stopDig(this);
    if (this.player.sk.search.top) { if (l.type === 'container') this.bestFirst(l.obj); else if (bodyOf(l.grid)) bestOnHim(bodyOf(l.grid)); }
    this.looting = l;
    emit('loot_open', { target: l });
  }

  /** Lv 30 of 探し物: the most valuable thing of a container nobody has searched yet comes to light first. */
  bestFirst(c) {
    const l = c.grid.items;
    if (c.searched || !c.seen || c.seen.size || l.length < 2 || this.revealedCount(c)) return;
    let best = 0;
    for (let i = 1; i < l.length; i++) if (itemValue(l[i].it) > itemValue(l[best].it)) best = i;
    l.unshift(l.splice(best, 1)[0]);
  }

  /** From Lv 16 of 探し物 on: whoever searches one of the map's containers to the end sometimes finds one more thing in it. */
  findMore(c) {
    const p = this.player.sk.search.hidden;
    if (!(p > 0) || c.again || !CONTAINERS[c.kind]) return;
    c.again = true;
    if (!this.luck.chance(p)) return;
    let more = [];
    try { more = this.luck.shuffle(rollContainer(c.kind, c.tier, this.luck, { map: this.map.id, locked: !!c.lock }) || []); } catch (e) { console.error(e); }
    const rng = rowOf(this.seed ^ 0x60875c11, c.tx + c.ty * this.map.w);
    const items = more.map(it => looseFind(this, c, it, rng));
    const it = items.find((x) => autoPlace(c.grid, x));
    if (!it) return;
    c.seen.add(it.u); c.orig.add(it.u);
    c.total = c.revealed = c.grid.items.length;
    this.meet(it.id);
    emit('toast', { msg: '隠れた品を見つけた：' + def(it).name, kind: 'good' });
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
    const now = unitCounts(this.playerGrids(true));
    for (const [id, n] of now) {
      const more = n - (this.carried.get(id) || 0);   // shots are already taken off (tryFire)
      if (more > 0) { this.picked[id] = (this.picked[id] || 0) + more; this.meet(id); }
    }
    this.carried = now;
    if (this.dive) checkDive(this);
  }

  /** A 幻 or 秘宝級 item came to light: once per raid and kind. */
  meet(id) {
    if (def(id).rarity < 6 || this.rares.has(id) || this.startUnits.has(id)) return;
    this.rares.add(id);
    emit('rare', { id });
    emit('toast', { msg: (def(id).rarity === 8 ? '暁級：' : def(id).rarity === 7 ? '秘宝級：' : '幻の品：') + def(id).name, kind: 'rare' });
  }

  /**
   * Items of a container that are visible (revealed) to the player. Visible = revealed by searching, or put there by
   * the player. Keeps grid.items ordered visible-first (stable) so the UI can show the first N entries even after the
   * player takes, moves or adds items mid-search.
   */
  revealedCount(c) {
    if (c.searched) return c.grid.items.length;
    if (c.kind === 'fallen') return knownOf(c);
    const items = c.grid.items;
    if (!c.seen) return c.revealed;
    const isVis = (e) => c.seen.has(e.it.u) || !c.orig.has(e.it.u);
    let vis = 0, hiddenSeen = false, sorted = true;
    for (const e of items) { if (isVis(e)) { vis++; if (hiddenSeen) sorted = false; } else hiddenSeen = true; }
    if (!sorted) { const a = items.filter(isVis), b = items.filter((e) => !isVis(e)); items.length = 0; items.push(...a, ...b); }
    c.revealed = vis;
    if (vis >= items.length) {
      c.searched = true;
      if (c === this.dive?.box) checkDive(this);
    }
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
      const need = ((first ? SEARCH.open : 0) + SEARCH.base + SEARCH.perCell * w * h) / (1 + Math.max(-60, p.feels('search')) / 100);
      if (c.searchT >= need) {
        c.searchT = 0;
        if (c.seen) c.seen.add(next.it.u); else c.revealed++;
        this.meet(next.it.id);
        this.revealedCount(c);
        if (c.revealed >= c.grid.items.length) c.searched = true;
        if (!(p.sk.quiet.top && p.sneaking)) this.emitNoise(c.x, c.y, NOISE.search * (1 + p.sk.search.hush), 'loot', p);
        emit('search', { c, done: c.searched, it: next.it });
        if (c.searched) { this.findMore(c); findPurse(this, c); }
      }
    } else if (l.type === 'corpse') { const b = bodyOf(l.grid); if (b) frisk(this, b, l.obj, dt); }
  }

  updateExtract(dt) {
    const p = this.player;
    let inEx = null;
    if (!p.down) for (const ex of this.extracts) {
      if (p.x >= ex.x && p.x <= ex.x + ex.w && p.y >= ex.y && p.y <= ex.y + ex.h) { inEx = ex; break; }
    }
    // chance extracts reveal themselves when you get close, or from farther off to whoever has the feeling for it (way, in metres)
    const near = Math.max(200, (p.worn.way || 0) * T);
    for (const ex of this.extracts) {
      if (ex.known) continue;
      const cx = ex.x + ex.w / 2, cy = ex.y + ex.h / 2;
      if (dist2(p.x, p.y, cx, cy) < near * near) { ex.known = true; ex.knownAt = this.t; emit('toast', { msg: ex.name + (ex.open ? '：脱出可能だ' : '：今回は使えない'), kind: ex.open ? 'good' : 'warn' }); }
    }
    if (inEx && this.usable(inEx)) {
      if (!this.extracting || this.extracting.ex !== inEx) { this.extracting = { ex: inEx, t: 0, last: this.extractTime }; emit('extract_open', { ex: inEx }); }
      if (!this.helping) this.extracting.t += dt;                // whoever helps somebody up does not go home in the middle of it
      const left = this.extractTime - this.extracting.t;
      if (Math.ceil(left) < Math.ceil(this.extracting.last)) emit('extract_tick', { ex: inEx, left: Math.ceil(left) });
      this.extracting.last = left;
      if (left <= 0) this.end('extracted', inEx);
    } else if (this.extracting) {
      emit('extract_cancel', { ex: this.extracting.ex });
      this.extracting = null;
    }
    if (inEx && !this.usable(inEx) && this._closedWarned !== inEx) {
      this._closedWarned = inEx;
      let msg = inEx.name + '：今回は使えない';
      if (inEx.kind === 'seals') msg = '潜水艇は封鎖中・頭目があと' + remaining(this) + '人';
      if (inEx.kind === 'paid') msg = '通過料 ' + fmt(inEx.cost) + ' CR が必要';
      if (inEx.kind === 'switch') {
        const sw = this.switches.find((s) => s.id === inEx.switchId);
        msg = inEx.openAt == null ? (sw?.name || '制御盤') + 'の起動が必要' : inEx.name + wait(inEx) + Math.ceil(inEx.openAt - this.t) + ' 秒';
      }
      if (inEx.kind !== 'chance' || this.t - inEx.knownAt > 8) emit('toast', { msg, kind: 'warn' });   // it said so on the way in
    }
    if (!inEx) this._closedWarned = null;
  }

  usable(ex) {
    if (this.stations) return ex === this.extracts[0] && remaining(this) === 0;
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
        emit('toast', { msg: ex.name + (ex.stands ? 'に電気が来た' : 'が到着した'), kind: 'good' });
        emit('siren', { ex });
        this.emitNoise(ex.x + ex.w / 2, ex.y + ex.h / 2, 1400, 'switch', null);
      }
    }
  }

  /**
   * Extract list for the HUD/map: [{ex, name, status, label, dist, ang}]. dist: px to go on foot, for a ferry across the water is not near;
   * ang: the direction in which it lies.
   */
  extractInfo() {
    const p = this.player;
    renewWay(this.map, this.extracts);
    return this.extracts.map((ex) => {
      let status = 'open', label = '脱出可能';
      if (ex.kind === 'seals' && !this.usable(ex)) { status = 'locked'; label = '頭目あと' + remaining(this) + '人'; }
      else if (ex.kind === 'chance') { if (!ex.known) { status = 'unknown'; label = '不明'; } else if (!ex.open) { status = 'closed'; label = '使用不可'; } }
      else if (ex.kind === 'paid' && !ex.paid) { status = 'paid'; label = fmt(ex.cost) + ' CR'; }
      else if (ex.kind === 'switch') {
        if (ex.openAt == null) { status = 'locked'; label = '要起動'; }
        else if (this.t < ex.openAt) { status = 'pending'; label = (ex.stands ? '動くまで ' : '到着まで ') + Math.ceil(ex.openAt - this.t) + '秒'; }
      }
      const dx = ex.x + ex.w / 2 - p.x, dy = ex.y + ex.h / 2 - p.y, foot = onFoot(this.map, ex, p.x, p.y);
      return { ex, id: ex.id, name: ex.name, kind: ex.kind, status, label, dist: foot >= 0 ? foot : Math.hypot(dx, dy), ang: Math.atan2(dy, dx) };
    });
  }

  /** The clock runs on every page: whoever takes the world over must not send in his first step what was due long ago. */
  updateReinforcements() {
    if (this.t < this.nextReinforce || !this.strayPoints.length) return;
    // How many come goes by how many are still here: whoever is left does not have to fight for those who are gone.
    const people = stillIn(this), n = this.co ? Math.max(1, people.length) : 1, cap = this.strayCap - this.more.strays + COOP.strays[n];
    this.nextReinforce = this.t + this.rng.range(RAID.reinforceEvery[0], RAID.reinforceEvery[1]) * COOP.wave[n] * this.waves;
    if (this.world !== 'own' || this.timeLeft < 90) return;
    const md = this.map.def, away = (sp) => people.every((p) => dist2(sp.x * T, sp.y * T, p.x, p.y) > 900 * 900);
    // The rivals of the first minutes rarely live long. Another one comes in at an entry of his own. A wide map says how many it keeps up.
    const entries = this.card?.n.alone || this.countAlive('rival') >= (md.rivals || 1) + COOP.rivals[n] ? [] : this.map.spawnTiles.map(([x, y]) => ({ x, y })).filter(away);
    if (entries.length) {
      const at = this.rng.pick(entries);
      this.spawnAI('rival', at.x * T + T / 2, at.y * T + T / 2, { role: 'rival' });
    }
    let far = this.strayPoints.filter(away);
    if (md.core) {   // a wide map: from the next districts, not from the other end, or they would never arrive
      const near = far.filter((s) => people.some((p) => dist2(s.x * T, s.y * T, p.x, p.y) < 2200 * 2200));
      if (near.length) far = near;
    }
    const patrol = this.co ? COOP.patrol[this.map.id][n] : 0;
    if (patrol && far.length && this.countAlive('warden') < this.posted + 3 * patrol) this.sendPatrol(this.rng.pick(people), far, patrol);
    const alive = this.countAlive('stray');
    if (alive >= cap || !far.length) return;
    const sp = this.rng.pick(far);
    const come = Math.min(cap - alive, this.rng.int(...(md.wave || [1, 2])));
    for (let i = 0; i < come; i++) this.spawnAI('stray', sp.x * T + T / 2 + this.rng.range(-30, 30), sp.y * T + T / 2 + this.rng.range(-30, 30), { role: 'patrol', zone: sp.zone, spawn: sp, reinforcement: true });
  }

  /** Several people are looked for: with every wave comes a patrol of n wardens, from the next of these places, and makes its round where one of them has been. 2.5: two or three. */
  sendPatrol({ x, y }, far, n) {
    const from = (s) => dist2(s.x * T, s.y * T, x, y), sp = far.reduce((p, q) => (from(q) < from(p) ? q : p)), zone = this.map.zoneAt(Math.floor(x / T), Math.floor(y / T))?.id ?? sp.zone;
    for (let i = Math.floor(n + this.rng()); i > 0; i--) this.spawnAI('warden', sp.x * T + T / 2 + this.rng.range(-30, 30), sp.y * T + T / 2 + this.rng.range(-30, 30), { role: 'patrol', zone, spawn: sp });
  }

  /**
   * An enemy whom another page thinks for (world 'shown') has no hit points left after a hit of mine. He falls at once, as he would alone; but whether he is dead
   * is for that page to say. Until it does nothing is counted and there is nothing to be had from him: then comes kill(), or, if he lives after all, rise().
   */
  fell(a, killer) {
    if (a.dead) return;
    a.dead = a.fallen = true; a.hp = 0; a.deathT = 0; a.bleed = 0;
    a.reload = a.heal = a.swap = a.toss = null; a.vx = a.vy = 0;
    emit('fall', { a, killer });
  }
  rise(a, hp) {
    if (!a.fallen) return;
    a.dead = a.fallen = false; a.deathT = 0; a.hp = Math.min(a.maxHp, Math.max(1, hp));
    emit('rise', { a });
  }

  /**
   * He is dead: called by Actor when hp drops to 0. killer: an actor (one of the people: killer.seat tells which) or null. quiet: he has been lying there for a while
   * (js/net/coworld.js). helped: have I done a good part of it (party.js partOf)? null: what is known here decides. My own player goes down first, if somebody can
   * still help him (down.js).
   */
  kill(a, killer, quiet = false, helped = null) {
    if (a.dead && !a.fallen) {                                                // (whose work it was may be heard later than that he is dead: js/net/coworld.js)
      if (this.co && a.kind === 'ai' && killer?.kind === 'player') {
        if (!a.slayer) this.credit(a, killer, helped, true);
        // On a handoff we may have settled the hit before the old host's report of our part.
        else if (helped && killer === a.slayer && !this.isMe(killer)) this.share(a, true, true);
      }
      return;
    }
    if (this.isMe(a) && rise(this)) return;                                   // 暁の羅針: he does not fall at all (charm.js)
    if (this.co && this.isMe(a) && goDown(this, killer)) return;
    const fell = a.fallen;                                                    // the picture and the sound of it have been there already
    a.fallen = false;
    const vital = a.body && a.body.hp.head <= 0 ? 'head' : 'chest';   // which of the two gave out: hp = 0 empties them all
    a.dead = true; a.down = false; a.hp = 0; a.deathT = 0; a.diedAt = this.t; a.bleed = 0;
    a.reload = null; a.heal = null; a.swap = null; a.vx = a.vy = 0;
    if (a.kind === 'ai') a.loot = a.info?.remains || this.buildCorpseLoot(a);   // (remains: he has died here before, but not where the enemies think: js/net/coworld.js)
    // his guards or a rival may fire the last bullet: he belongs to whoever of the people did most, if half of the work was theirs
    if (a.faction === 'boss' && killer?.kind !== 'player' && this.world === 'own' && a.dealt.reduce((s, n) => s + n) >= a.maxHp / 2) killer = this.party[a.dealt.indexOf(Math.max(...a.dealt))];
    this.credit(a, killer, helped, quiet);
    if (!quiet) emit('death', { a, killer, fell });
    if (this.isMe(a)) {
      this.stats.killer = killer ? killer.faction : this.tideKilled ? 'tide' : null;
      const c = a.diedOf;
      this.stats.how = c === 'starve' ? (a.body.water <= 0 ? 'thirst' : 'hunger') : ['bleed', 'gas', 'fire'].includes(c) ? c : vital;
      this.deathState = this.tideKilled ? 'mia' : 'dead';
      this.closeLoot(); stopUnlock(this); stopDig(this);
      this.state = 'dying';
      this.endAt = this.t + DYING;
    }
  }

  /** Whose work was it: mine, or somebody else's, and I have done my part or was near by? */
  credit(a, killer, helped, quiet) {
    a.slayer = killer;                                        // (said once more where a mate may not have heard it: js/net/coworld.js bodies)
    if (this.isMe(killer) && a.kind !== 'player') {
      const mine = this.score(a);
      if (mine && quiet) emit('kill', { a, killer });
      if (mine) regain(this, killer, a);
      if (killer.sk.rifle.top && GUN_SKILL[a.lastHit?.cls] === 'rifle') killer.bloom = 0;
    } else if (this.co && a.kind !== 'player' && killer?.kind === 'player') this.share(a, helped ?? partOf(a, this.seat), quiet);
  }

  /** He is mine: written down once, and with what it was done. Says whether it was new. */
  score(a) {
    const { stats } = this, h = a.lastHit || {};
    if (!this.once(a)) return false;
    stats.kills[a.faction] = (stats.kills[a.faction] || 0) + 1;
    stats.log.push([a.faction, h.cls || '', h.zone === 'head' ? 1 : 0, Math.round(h.m || 0), ...(a.wanted ? [a.wanted] : [])]);      // wanted: somebody with a name (errand.js)
    return true;
  }
  /** One of the others has finished him. I have done my part if he has a wound of mine (a.lastHit) and it was enough of the work; or I was at least near by. */
  share(a, helped, quiet) {
    const p = this.player, { stats } = this, f = a.faction;
    if (this.state !== 'play') return;
    if (helped && a.lastHit) {
      if (a.nearCredit) {                   // change this enemy's credit in place, leaving once() spent
        a.nearCredit = false;
        if (--stats.near[f] === 0) delete stats.near[f];
      } else if (!this.once(a)) return;
      stats.assists[f] = (stats.assists[f] || 0) + 1;
    } else if (!quiet && counts(p) && dist2(p.x, p.y, a.x, a.y) < (COOP.metres * T) ** 2 && this.once(a, 1)) {
      a.nearCredit = true;
      stats.near[f] = (stats.near[f] || 0) + 1;
    }
  }
  /**
   * Nobody counts twice for me. After a break of the line he may stand up again, because he still lives where the host is (js/net/coworld.js), and die once more.
   * Or another man stands under his number, for each of us had let somebody in; he counts as well. But a page that lies could send a new one all the time: so no
   * more than two of a number, and for somebody who was only near by the first of them.
   */
  once({ info, n }, most = 2) {
    const had = this.counted[n] || 0;
    if (info?.had || had >= most) return false;
    if (info) { info.had = true; this.counted[n] = had + 1; }
    return true;
  }

  buildCorpseLoot(a) {
    const grid = remains(a.inv);
    if (this.stations) { const his = new Set(grid.items.map((e) => e.it)); spoils(this, a, grid); for (const { it } of [...grid.items]) if (!his.has(it)) hide(grid, it); }
    return grid;
  }

  /** End the raid and build the result summary. state: 'dead' | 'extracted' | 'mia' */
  end(state, ex = null) {
    if (state === 'extracted' && this.stations && !this.usable(ex)) return;
    if (this.state === 'dead' || this.state === 'extracted' || this.state === 'mia') return;
    this.closeLoot();
    for (const a of this.enemies) if (a?.fallen && this.score(a)) emit('kill', { a, killer: this.player });      // shot down in the last moment: the word that he is dead would come too late (fell)
    this.deeds.stop();
    this.state = state;
    const found = this.foundLoot();
    const lootValue = found.value;
    const kept = state === 'extracted' ? null : unitCounts([this.player.inv.pouch]);
    const rareKept = [...this.rares].filter((id) => kept ? kept.has(id) : found.list.some((i) => i.id === id));
    const k = this.stats.kills, worth = (o) => (o.stray || 0) * XP.kill.stray + (o.warden || 0) * XP.kill.warden + (o.rival || 0) * XP.kill.rival + (o.boss || 0) * XP.kill.boss;
    let xp = worth(k);
    const { assists, near, helps, downs } = this.stats, home = !this.co || state !== 'extracted' ? 0 : this.party.filter((a) => a.gone === 'out' || busy(a, 'exit')).length;
    if (this.co) xp += Math.round(worth(assists) * COOP.help + worth(near) * COOP.near);
    if (state === 'extracted') xp += Math.round(XP.extract * Math.min(1, Math.max(0.1, this.t / 120))) + Math.round(lootValue * XP.perCR);
    xp = Math.round(xp * (1 + ((this.player.perks.xp || 0) + (this.player.worn.learn || 0)) / 100) * (1 + home * COOP.home));
    this.result = {
      state, map: this.map.id, mapName: this.map.name, exId: ex ? ex.id : null, exName: ex ? ex.name : null,
      time: this.t, kills: { ...k }, xp, lootValue: state === 'extracted' ? lootValue : 0,
      lostValue: state === 'extracted' ? 0 : this.carriedValue({ pouch: false, own: true }), // the safe pouch is kept, the issued kit cost nothing
      foundLost: state === 'extracted' ? 0 : found.lostValue,                      // picked-up loot that was lost
      found: state === 'extracted' ? found.list : [],
      cond: this.cond.label, weather: this.cond.fog, ...errandReport(this), shots: this.stats.shots, hits: this.stats.hits, dmgDealt: Math.round(this.stats.dmgDealt), dmgTaken: Math.round(this.stats.dmgTaken),
      switches: this.stats.switches.slice(), killer: this.stats.killer, how: this.stats.how || null, seed: this.seed,
      dive: diveReport(this),
      ...(this.card && { card: { id: this.card.id, lv: this.card.lv }, ...(this.card.n.pay && { payUp: this.card.n.pay }) }),
      ...(this.stats.dug && { dug: this.stats.dug }),
      ...(this.relay && { relay: { id: this.relay.item.id, step: this.relay.step } }),
      ...(this.stations && { chiefs: this.stations.filter(s => s.chief.dead).map(s => s.boss) }),
      recordingId: this.signal?.phase === 'secured' ? this.signal.recording?.id ?? null : null,
      supplyOpened: (this.supplyDrop?.container.seen.size || 0) > 0,
      body: saveBody(this.player.body), unlocked: this.stats.unlocked || 0, keyed: this.stats.keyed || 0, rares: [...this.rares], rareKept,
      picked: Object.keys(this.picked), log: this.stats.log, skills: this.deeds.result(),
      guns: Object.fromEntries(this.startGuns.map((it) => [it.u, insuredParts(it)])),   // still insured on the guns of the kit, wherever they lie
      ...(this.co && { party: this.party.length, assists: { ...assists }, near: { ...near }, helps, downs, home, left: this.stats.left }),      // home: how many of the others are out as well; left: dead because nobody was there who could have helped (down.js)
    };
    emit('raid_end', { state, result: this.result });
  }
}

/** Value of one item on its own: no bag contents, no loaded rounds, no fitted parts (those are counted under their own ids). */
function bareValue(it) { return itemValue({ ...it, g: undefined, ld: undefined, p: undefined }); }

function rectDist(px, py, rx, ry, rw, rh) {
  const cx = Math.max(rx, Math.min(px, rx + rw)), cy = Math.max(ry, Math.min(py, ry + rh));
  return Math.hypot(px - cx, py - cy);
}

/** The lot of the entries: of up to five drawn from the list the one where the enemies are farthest, so that it is not always the same one. */
export function drawEntry(spawns, actors, rng) {
  let best = null, bestScore = -1;
  for (const [sx, sy] of rng.shuffle(spawns.slice()).slice(0, Math.min(5, Math.ceil(spawns.length * 0.5)))) {
    const wx = sx * TILE + TILE / 2, wy = sy * TILE + TILE / 2;
    let near = Infinity;
    for (const a of actors) near = Math.min(near, dist2(wx, wy, a.x, a.y));
    if (near > bestScore) { bestScore = near; best = [wx, wy]; }
  }
  return best;
}
