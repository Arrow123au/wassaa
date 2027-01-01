// Profile, economy, tasks and raid bookkeeping (core). Pure data logic — no DOM.
import { ECON, XP, GRIDS } from '../config.js';
import { newItem, def, goodsOf, itemSize, itemValue, ownValue, issuedRounds, magOf } from './itemutil.js';
import { overfull } from './gun.js';
import { makeGrid, autoPlace, removeItem, allItems, unitCounts, takeItems, countItem, findItem, moveUnits, roomFor, addRounds, loadRounds } from './inventory.js';
import { BROKER, TRADERS, payRate } from '../data/traders.js';
import { ammoFor } from '../data/loot.js';
import { ALL_TASKS, SIGNAL_TASKS, TASK_BY_ID } from '../data/tasks.js';
import { DIVE_BY_ID } from '../data/dives.js';
import { RECORDINGS, archived, recordingsFor } from '../data/signals.js';
import { mapById } from '../data/maps.js';
import { fmt, makeRng } from '../core/util.js';
import { defaultHideout, ensureHideout, netCatch, netEligible } from './hideout.js';
import { DEED, mendRound, mendSkills, seedSkills, settle, skillOf, train } from './skills.js';
import { addTrust, mendShop, noteSold, shopState, traderBase, traderStock, trustLevel } from './shop.js';
import { LOW, bagHome, bodyAfterRaid, bodyReport, claimInsurance, mendCare, payInsurance, returnsArrive, settleBody } from './care.js';
import { newLedger, mendRelay, settleRelay } from './relay.js';
import { activeDive, mendDive, settleDive } from './dive.js';
import { giveBack, mendSlips, newSlips, noteSlip } from './slips.js';
import { dexAdd, dexCount, dexNote, mendDex, rollRumor, setPerk } from './dex.js';
import { CAT_NAMES, ITEMS } from '../data/items.js';
import { PASS } from '../data/cat/atoll.js';
import { kitOnly, releasePouch } from './pouch.js';

export const PROFILE_VERSION = 1;
export const SLOTS = ['primary', 'secondary', 'helmet', 'aux', 'armor', 'rig', 'backpack'];
export const SLOT_NAMES = { primary: 'メイン武器', secondary: 'サブ武器', helmet: 'ヘルメット', aux: '補助装備', armor: 'アーマー', rig: 'リグ', backpack: 'バックパック', pockets: 'ポケット', pouch: 'セーフポーチ' };

export function emptyLoadout(pouch = null) {
  return { primary: null, secondary: null, armor: null, helmet: null, aux: null, rig: null, backpack: null,
    pockets: makeGrid(GRIDS.pockets[0], GRIDS.pockets[1], 'pockets'), pouch: pouch || makeGrid(GRIDS.pouch[0], GRIDS.pouch[1], 'pouch') };
}

export function defaultSettings() {
  return { vol: 0.8, sfx: 1, amb: 0.7, music: 0.6, tune: 'lantern', haptics: true, aimAssist: true, leftHanded: false, quality: 'med', showFps: false, voice: false,
    controlScale: 1, controlOpacity: 1, silentAudio: false, shake: true, fullscreen: true, uiScale: 1,
    padSwap: false, padRumble: true, padAwake: true, padDead: 0.15, padSticks: false, padSigns: 'auto', padMap: null,   // the controller (core/pad.js)
    keyMap: null, keySigns: true };   // the keyboard (core/keys.js)
}

/** Add n units of a (possibly stackable) item id to a grid, splitting into stacks. Returns units not placed. */
export function giveItems(grid, id, n = 1, opts = {}) {
  const d = def(id);
  let left = n;
  let guard = 0;
  while (left > 0 && guard++ < 200) {
    const take = d.stack ? Math.min(d.stack, left) : 1;
    const it = newItem(id, { ...opts, n: take });
    if (d.type === 'weapon' && opts.loaded) it.ld = { a: opts.loaded, n: d.mag };
    if (!autoPlace(grid, it)) return left - take + (it.n || 1);   // a part may have topped up open stacks
    left -= take;
  }
  return left;
}

export function newProfile() {
  const p = {
    v: PROFILE_VERSION, savedAt: Date.now(), credits: ECON.startCredits, xp: 0, level: 1,
    stash: makeGrid(GRIDS.stash[0], GRIDS.stash[1], 'stash'), loadout: emptyLoadout(), tasks: {},
    stats: { raids: 0, survived: 0, kia: 0, mia: 0, kills: { stray: 0, warden: 0, rival: 0, boss: 0 }, bestHaul: 0, totalEarned: 0, streak: 0, bestStreak: 0,
      unlocked: 0, heads: 0, far: 0, time: 0, guns: {},     // locks opened, kills to the head, farthest kill (m), seconds outside, kills by class of the gun
      party: { raids: 0, helped: 0, out: 0 } },             // with others: raids, how often somebody was helped up, how often they came out together
    settings: defaultSettings(), flags: { relay: newLedger(), tutorial: true, freeKitAt: -1, map: 'port', recordings: [], marks: '', trackSignal: false, demand: 0, shop: Math.floor(Math.random() * 0x7fffffff), ins: false, callsign: '' },   // demand: raids counted for hotDemand; callsign: what others see, typed in by the player, last on any of his devices (coopui.js)
    inRaid: null, // freeKitAt: stats.raids at the last free-kit claim (-1 = never)
    fresh: true, // untouched starter profile: a cloud save always wins over it
    hideout: defaultHideout(), // 隠れ家: module levels + drift-net tray (js/game/hideout.js)
    trust: {}, shop: { round: 0, sold: {} },          // traders (shop.js)
    body: null, returns: [],                          // wounds, insured gear on its way back (care.js)
    dex: '', sets: {}, rumor: null,                   // 図鑑, collections, a 幻 item somebody has heard of (dex.js)
    skills: {}, skillRound: [0, 0, 0],                // 腕前: points by id; what this round of the shops has taught (skills.js)
    slips: newSlips(),                                // 霧札, 宝の地図, 封じ箱 and the sheets of the 日誌 he has read (slips.js)
  };
  // starter kit (equipped)
  p.loadout.secondary = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 15 } });
  p.loadout.backpack = newItem('bp_sling');
  fixBagKind('backpack', p.loadout.backpack);
  giveItems(p.loadout.pockets, 'a9_fmj', 45);
  giveItems(p.loadout.pockets, 'bandage', 2);
  if (p.loadout.backpack && p.loadout.backpack.g) for (const id of ['medkit', 'hemostat']) giveItems(p.loadout.backpack.g, id, 1);
  // stash extras
  giveItems(p.stash, 'a9_fmj', 30);
  giveItems(p.stash, 'helm_cap', 1);
  giveItems(p.stash, 'bandage', 1);
  refreshTasks(p);
  dexNote(p, ownedGrids(p));
  return p;
}

/** A profile worth keeping: raids played, XP, credits changed, or a deliberate reset. Settings alone are not. */
export function hasProgress(p) {
  if (!p || typeof p !== 'object') return false;
  if (p.resetAt) return true;
  const raids = (p.stats && p.stats.raids) | 0;
  return raids > 0 || (p.xp | 0) > 0 || (p.credits != null && p.credits !== ECON.startCredits);
}

/** A save in one line, to tell it from another. */
export function saveLine(p) {
  const d = new Date(p.savedAt || 0);
  const when = p.savedAt ? (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') : '—';
  return 'Lv ' + (p.level || 1) + '（' + fmt(p.xp || 0) + ' XP）・' + fmt(p.credits || 0) + ' CR・出撃 ' + ((p.stats && p.stats.raids) | 0) + ' 回' +
    (p.inRaid ? '・レイド中' : '') + '（' + when + ' 保存）';
}

// ------------------------------------------------------------------ old saves
const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const kind = (x) => (x === null || (typeof x === 'number' && !Number.isFinite(x)) ? 'none' : Array.isArray(x) ? 'list' : typeof x);

/** Give `o` every field of `base` that it lacks or holds in another kind (JSON turns NaN into null). Unknown fields stay. */
function fill(o, base) {
  for (const k of Object.keys(base)) if (base[k] === null ? o[k] === undefined : kind(o[k]) !== kind(base[k])) o[k] = base[k];
  return o;
}

/** A stored item with every field its type needs, or null if it is none. Unknown ids stay: a newer version may know them. */
function mendItem(it) {
  if (!isObj(it) || typeof it.id !== 'string') return null;
  const base = newItem(it.id);
  if (it.p !== undefined && !isObj(it.p)) delete it.p;
  for (const k of ['d', 'm', 'q']) if (it[k] !== undefined && !Number.isFinite(it[k])) delete it[k];
  fill(it, base);
  if (base.ld) fill(it.ld, base.ld);
  for (const k of ['d', 'm']) if (base.d && it[k] > base.d) it[k] = base.d;             // the balance of BETA 0.9 lets some gear last less long
  const d = def(it), most = d.missing ? Infinity : d.uses || 1;                         // ... and some things be used less often
  if (it.q > most) { if (most > 1) it.q = most; else delete it.q; }
  if (it.g) {
    it.g = mendGrid(it.g, base.g || makeGrid(1, 1));
    if (base.g && base.g.w >= it.g.w && base.g.h >= it.g.h) { it.g.w = base.g.w; it.g.h = base.g.h; }     // ... and gave some bags more room; none gets smaller
  }
  return it;
}

/**
 * Things without a place, over one another or beyond the edge get a free one: a version that did not know them took them for one cell, and
 * some became larger. Without room they stay as they are; only the stash (grow) gets rows for them.
 */
function mendGrid(g, base, grow = false) {
  if (!isObj(g)) return base;
  fill(g, base);
  for (const k of ['w', 'h']) if (!Number.isInteger(g[k]) || g[k] < 1 || g[k] > 999) g[k] = base[k];
  const astray = [], taken = new Set();
  g.items = g.items.filter((e) => isObj(e) && mendItem(e.it) && (claimCells(g, e, taken) || !astray.push(e)));
  for (const e of astray) {
    let ok = autoPlace(g, e.it);
    const [w, h] = itemSize(e.it);
    if (grow && w <= g.w) for (let i = 0; i < h && !ok; i++) { g.h++; ok = autoPlace(g, e.it); }
    if (!ok) g.items.push({ it: e.it, x: Number.isInteger(e.x) ? e.x : 0, y: Number.isInteger(e.y) ? e.y : 0 });
  }
  return g;
}
/** Take the cells of an entry; false when one of them is not there or taken already. */
function claimCells(g, { it, x, y }, taken) {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
  const [w, h] = itemSize(it), cells = [];
  if (x < 0 || y < 0 || x + w > g.w || y + h > g.h) return false;
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) cells.push(j * g.w + i);
  if (cells.some((c) => taken.has(c))) return false;
  for (const c of cells) taken.add(c);
  return true;
}

function mendLoadout(lo) {
  const base = emptyLoadout();
  fill(lo, base);
  for (const k of SLOTS) lo[k] = mendItem(lo[k]);
  for (const k of ['pockets', 'pouch']) lo[k] = mendGrid(lo[k], base[k]);
}

/**
 * BETA 0.8 does not know the records of the cape and drops them (a second device that was not updated yet). The job that counts
 * them is left alone there, and they are always found in the same order: so many of them come back.
 */
function mendCape(p) {
  const have = p.flags.recordings, job = p.tasks?.cape_watch;
  for (const r of recordingsFor('cape').slice(0, isObj(job) ? Math.max(0, job.progress | 0) : 0)) if (!have.includes(r.id)) have.push(r.id);
}

/** Magazines that hold fewer rounds than they did when they were filled: the rest goes to the stash. */
function trimGuns(p) {
  for (const it of allItems([...Object.values(p.loadout).filter((x) => x && x.items), p.stash, ...['rig', 'backpack'].map((k) => p.loadout[k]?.g).filter(Boolean)]).concat(SLOTS.map((k) => p.loadout[k]))) {
    const over = it && it.ld && it.ld.a && magOf(it) ? overfull(it) : 0;
    if (over > 100) it.ld.n = magOf(it); else if (over > 0) it.ld.n -= over - giveItems(p.stash, it.ld.a, over);
  }
}

/**
 * Bring a save of any older version up to date: new fields get their defaults, everything it holds stays. Damaged parts
 * are repaired or fall back to the default, because an error here would keep the game from starting (never throws).
 */
export function migrate(p) {
  if (!isObj(p)) return newProfile();
  const base = newProfile(), learned = isObj(p.skills) && p.skills;
  p.fresh = p.fresh === true; // only a profile explicitly saved as untouched stays fresh
  fill(p, base);
  for (const k of ['settings', 'stats', 'flags']) fill(p[k], base[k]);
  for (const k of ['kills', 'party']) fill(p.stats[k], base.stats[k]);
  mendCape(p);
  p.flags.recordings = archived(p).map((r) => r.id);
  if (p.flags.freeKitAt > 1e9) p.flags.freeKitAt = -1; // old saves stored a timestamp
  mendLoadout(p.loadout);
  p.stash = mendGrid(p.stash, makeGrid(GRIDS.stash[0], GRIDS.stash[1], 'stash'), true);
  p.stash.k = 'stash'; p.loadout.pockets.k = 'pockets'; p.loadout.pouch.k = 'pouch';
  for (const k of ['rig', 'backpack']) { const it = p.loadout[k]; if (it && it.g) it.g.k = k === 'rig' ? 'rig' : 'bp'; }
  if (!(p.cut > 0)) delete p.cut;                                                      // when the last raid began that was cut off
  if (!isObj(p.inRaid)) p.inRaid = null;
  else if (isObj(p.inRaid.backup)) mendLoadout(p.inRaid.backup); else delete p.inRaid.backup;
  ensureHideout(p); // old saves get an empty hideout; the safe pouch grows to the 金庫 size (never shrinks)
  p.hideout.tray = p.hideout.tray.filter((it) => mendItem(it));
  p.level = levelFor(p.xp);
  mendShop(p); mendCare(p, mendItem); mendDex(p);
  if (!p.inRaid) trimGuns(p);                                                          // the kit of a raid that was cut off comes back first
  dexNote(p, ownedGrids(p));
  mendDive(p);
  mendRelay(p);
  mendSlips(p);
  p.skills = learned ? mendSkills(learned) : seedSkills(p);                             // who played before there were skills has learned something, too
  p.skillRound = mendRound(p.skillRound);
  p.flags.map = mapById(p.flags.map, p.level).id;
  p.v = PROFILE_VERSION;
  for (const t of ALL_TASKS) {
    const s = p.tasks[t.id];
    if (!isObj(s)) delete p.tasks[t.id];
    else if (!['locked', 'active', 'done', 'claimed'].includes(fill(s, { state: 'locked', progress: 0 }).state)) s.state = 'locked';
  }
  refreshTasks(p);
  return p;
}

// ------------------------------------------------------------------ levels
export function levelFor(xp) {
  let lv = 1;
  for (let i = 0; i < XP.levels.length; i++) if (xp >= XP.levels[i]) lv = i + 1;
  return lv;
}
/** XP needed for next level (or null at max). */
export function nextLevelXp(lv) { return XP.levels[lv] ?? null; }

export function addXp(p, n) {
  const before = p.level;
  p.xp = Math.max(0, (p.xp || 0) + Math.round(n));
  p.level = levelFor(p.xp);
  return p.level - before;
}

// ------------------------------------------------------------------ economy
export function buyPrice(id, n = 1, p = null) { return Math.round((def(id).value || 0) * (BROKER.buyMul || ECON.buyMul) * (1 + skillOf(p, 'deal', 'buy')) * n); }

const HOT_ROUND = 3;   // raids a demand list stays up: long enough to go out and look for the goods
const demandCount = (p) => Math.max(0, p?.flags?.demand | 0);
let demand = {};   // the last hotDemand answer and what it was for: sort comparators ask for every pair

/** Raids left until Minato asks for something else (applyRaidResult counts raids of two minutes or more). */
export function hotLeft(p) { return HOT_ROUND - demandCount(p) % HOT_ROUND; }

/**
 * Minato's 3 hot-demand item ids (+35% sell price). The number of the list shuffles the whole pool; the list is the first
 * three the player's level allows, so a level-up only slips new goods in and never reshuffles the rest.
 * @param {object} p profile
 * @returns {readonly string[]}
 */
export function hotDemand(p) {
  const pool = BROKER.hotPool || [];
  const round = Math.floor(demandCount(p) / HOT_ROUND), lv = (p && p.level) || 1;
  if (demand.pool !== pool || demand.round !== round || demand.lv !== lv) {
    const order = pool.filter((o) => !def(o.id).missing);
    makeRng((0x4d494e41 ^ Math.imul(round + 1, 0x9e3779b1)) >>> 0).shuffle(order);
    demand = { pool, round, lv, ids: Object.freeze(order.filter((o) => (o.minLevel || 1) <= lv).slice(0, 3).map((o) => o.id)) };
  }
  return demand.ids;
}

/** The kind of goods (CAT_NAMES of js/data/items.js) Minato pays +35% for, beside the three single items: changes with the same list. */
export function hotCat(p) {
  const round = Math.floor(demandCount(p) / HOT_ROUND), cats = BROKER.hotCats;
  return cats[(makeRng((0x43415453 ^ Math.imul(Math.floor(round / cats.length) + 1, 0x9e3779b1)) >>> 0).shuffle([...cats.keys()]))[round % cats.length]];
}

/** Does Minato pay +35% for this item at the moment: one of hotDemand, or of the kind hotCat? */
export function isHotItem(p, id) {
  return !!(p && typeof id === 'string' && (hotDemand(p).includes(id) || goodsOf(def(id)) === hotCat(p)));
}

/** Who buys `it`: the trader of its trade, for wanted goods Minato. Returns a trader id. */
export function buyerOf(it, p = null) { return p && isHotItem(p, def(it).id) ? 'minato' : payRate(def(it))[0]; }

/**
 * What the traders pay for `it`, each thing at whoever pays most (buyerOf): one number for the item card, the dialogs, the trade
 * tab and sell(). Everything goes by its own rule: free-issue goods and rounds earn nothing, a wanted item (with `p`) goes to
 * Minato for the best rate +35%, and a bag adds up its contents.
 */
export function sellPrice(it, p = null) {
  if (!it) return 0;
  let v = 0;
  if (!it.issued) {
    const free = issuedRounds(it);
    v = Math.round((ownValue(it) - (free && free * def(it.ld.a).value)) * payRate(def(it))[1]);
    if (isHotItem(p, it.id)) v = Math.round(v * (BROKER.hotMul || 1.35));
    if (p && p.sets) v = Math.round(v * (1 + setPerk(p, 'sell') / 100) * (1 + skillOf(p, 'deal', 'sell')));
  }
  if (it.g) for (const e of it.g.items) v += sellPrice(e.it, p);
  return v;
}

/** Does `it` come from the free issue kit, or does it hold anything (contents, loaded rounds) that does? */
export function hasIssued(it) {
  return !!it && (!!it.issued || issuedRounds(it) > 0 || !!(it.g && it.g.items.some((e) => hasIssued(e.it))));
}

/** Does a delivery take the item: the one it asks for, or any of its kind of goods but the finest (rarity 5 and 6). */
const takes = (g, it) => (g.cat ? goodsOf(def(it)) === g.cat && def(it).rarity < 5 : it.id === g.item);

/** A delivery can unlock as soon as the player collects an outstanding reward. Warn in both sale screens. */
export function handoverWarning(p, it) {
  const contents = it.g ? allItems([it.g]) : null;
  const waiting = ALL_TASKS.reduce((xp, t) => xp + (p.tasks?.[t.id]?.state === 'done' ? t.reward?.xp || 0 : 0), 0);
  const level = Math.max(p.level, levelFor((p.xp || 0) + waiting));   // the rewards may bring the level the job asks for
  for (const t of ALL_TASKS) {
    if (t.goal.type !== 'handover') continue;
    const state = p.tasks?.[t.id]?.state;
    const next = state === 'locked' && level >= (t.minLevel || 1) && t.requires?.length &&
      t.requires.every((id) => ['done', 'claimed'].includes(p.tasks[id]?.state));
    if (!next && state !== 'active') continue;
    const job = (next ? '次の' : '') + '依頼「' + t.name + '」', inside = contents?.find((item) => takes(t.goal, item));
    if (takes(t.goal, it)) return job + 'に必要な品です。';
    if (inside) return job + 'に' + def(inside).name + 'が必要です。';
  }
  return '';
}

/** Everything a trader sells to the profile now (see shop.js traderStock); Minato's own list comes first. */
export function shopOffers(p, id) {
  const own = id === 'minato' ? offersFor(p) : [];
  const have = new Set(own.map((o) => o.id));
  return [...own, ...traderStock(p, id).filter((o) => !have.has(o.id))];
}

/** Minato's standing offers available to the profile (with prices). */
export function offersFor(p) {
  const specials = SIGNAL_TASKS.filter((t) => t.unlock && p.tasks?.[t.id]?.state === 'claimed')
    .map((t) => ({ id: t.unlock, minLevel: t.minLevel }));
  return [...BROKER.offers, ...specials].map((o) => {
    const d = def(o.id);
    const n = o.n || (d.stack ? Math.min(d.stack, 30) : 1);
    return { ...o, trader: 'minato', key: 'm:' + o.id, left: Infinity, n, def: d, price: buyPrice(o.id, n, p), locked: (o.minLevel || 1) > p.level };
  });
}

/** Buy an offer into the stash (all-or-nothing). Returns { ok, msg }. */
export function buy(p, offer, packs = 1) {
  if (!offer || !Number.isFinite(offer.price) || offer.price < 0 || !(offer.n >= 1) || !(packs >= 1)) return { ok: false, msg: 'この品は買えない' };
  const job = SIGNAL_TASKS.find((t) => t.unlock && t.unlock === offer.id);
  if (job && p.tasks?.[job.id]?.state !== 'claimed') return { ok: false, msg: '「' + job.name + '」の完了で解放' };
  if ((offer.minLevel || 1) > p.level) return { ok: false, msg: 'レベル ' + offer.minLevel + ' で解放' };
  if (offer.locked && offer.lv) return { ok: false, msg: TRADERS[offer.trader].name + 'の信頼 ' + offer.lv + ' で解放' };
  const seller = offer.trader || 'minato';
  if (offer.left !== undefined && offer.left < packs) return { ok: false, msg: '売り切れ。2分以上の出撃のあとに品ぞろえが替わる' };
  const price = offer.price * packs;
  if (p.credits < price) return { ok: false, msg: 'クレジットが足りない' };
  const d = def(offer.id);
  // simulate on a copy so a full stash never half-applies
  const sim = JSON.parse(JSON.stringify(p.stash));
  for (let k = 0; k < packs; k++) {
    let left = offer.n;
    while (left > 0) {
      const take = d.stack ? Math.min(d.stack, left) : 1;
      const it = newItem(offer.id, { n: take });
      if (!autoPlace(sim, it)) return { ok: false, msg: '倉庫に空きがない' };
      left -= take;
    }
  }
  p.stash.items = sim.items;
  p.credits -= price;
  train(p, 'deal', price * DEED.trade);
  noteSold(p, { ...offer, trader: seller }, packs);
  dexNote(p, [p.stash]);   // a gun brings its parts and rounds
  return { ok: true, trust: addTrust(p, seller, price), trader: seller, msg: d.name + ' を購入して倉庫に入れた' };
}

/** Sell an item that lives in `grid` (or an equipped slot when grid is a slot name). */
export function sell(p, it, grid, price = sellPrice(it, p)) {
  const hot = !!(it && !it.issued && isHotItem(p, it.id));
  if (typeof grid === 'string') { if (p.loadout[grid] !== it) return { ok: false, msg: '' }; p.loadout[grid] = null; }
  else if (!removeItem(grid, it)) return { ok: false, msg: '' };
  p.credits += price;
  p.stats.totalEarned = (p.stats.totalEarned || 0) + price;
  train(p, 'deal', price * DEED.trade);
  const trader = buyerOf(it, p), trust = addTrust(p, trader, price);
  const cr = fmt(price) + ' CR';
  if (it.issued) return { ok: true, msg: 'ミナトは支給品を買い取らない。' + def(it).name + ' は引き取ってもらった' + (price ? '（中身は ' + cr + '）' : ''), price };
  return { ok: true, hot, trader, trust, msg: def(it).name + ' を' + TRADERS[trader].name + 'に ' + cr + ' で売却' + (hot ? '（特需 +35%）' : ''), price };
}

/** Sell many things out of one grid, each for what it is worth before the first one goes: the sum on the button holds, although 駆け引き may rise on the way. */
export function sellEach(p, items, grid) {
  return items.map((it) => [it, sellPrice(it, p)]).map(([it, price]) => sell(p, it, grid, price)).filter((r) => r.ok);
}

/** Stash and loadout as grids (worn things in a pseudo grid; bags are reached by recursion). */
function ownedGrids(p) {
  const lo = p.loadout;
  return [p.stash, lo.pockets, lo.pouch, { items: SLOTS.filter((k) => lo[k]).map((k) => ({ it: lo[k] })) }].filter(Boolean);
}
/** Every item the profile owns (stash + loadout, recursing into bags). */
export function ownedItems(p) { return allItems(ownedGrids(p)); }
/** Put everything the profile owns into the 図鑑. Returns the ids that are new there. */
export function noteOwned(p) { return dexNote(p, ownedGrids(p)); }

export function netWorth(p) {
  const lo = p.loadout;
  let v = p.credits;
  for (const e of p.stash.items) v += itemValue(e.it);
  for (const k of SLOTS) if (lo[k]) v += itemValue(lo[k]);
  for (const g of [lo.pockets, lo.pouch]) for (const e of g.items) v += itemValue(e.it);
  return v;
}

export function hasAnyWeapon(p) { return ownedItems(p).some((it) => def(it).type === 'weapon'); }

/** Cheapest unlocked weapon offer plus its cheapest unlocked matching ammo pack (CR). Infinity if none. */
export function cheapestKitPrice(p) {
  const offers = offersFor(p).filter((o) => !o.locked);
  let best = Infinity;
  for (const w of offers) {
    if (w.def.type !== 'weapon') continue;
    for (const a of offers) if (a.def.type === 'ammo' && a.def.caliber === w.def.caliber) best = Math.min(best, w.price + a.price);
  }
  return best;
}

/**
 * Free issue kit state: 'ok' (can claim) | 'armed' (owns a weapon) | 'rich' (can buy a gun and ammo)
 * | 'cooldown' (already claimed since the last raid).
 */
export function freeKitState(p) {
  if (hasAnyWeapon(p)) return 'armed';
  if (p.credits >= cheapestKitPrice(p)) return 'rich';
  const at = p.flags && p.flags.freeKitAt;
  if (typeof at === 'number' && at >= 0 && !(((p.stats && p.stats.raids) || 0) > at)) return 'cooldown';
  return 'ok';
}
export function canClaimFreeKit(p) { return freeKitState(p) === 'ok'; }

const FREE_KIT_NO = { armed: '武器を持っている間は受け取れない', rich: '銃と弾を買えるうちは受け取れない', cooldown: '支給品は出撃1回につき1度だけ' };

/** Give the free issue kit (pistol + 30 rounds + bandage). The pistol is marked issued (the broker pays 0 for it). */
export function claimFreeKit(p) {
  const st = freeKitState(p);
  if (st !== 'ok') return { ok: false, msg: FREE_KIT_NO[st] || '' };
  const gun = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 15 }, issued: true });
  if (!p.loadout.secondary) p.loadout.secondary = gun; else if (!autoPlace(p.stash, gun)) return { ok: false, msg: '倉庫に空きがない' };
  // spare rounds and the bandage go where they are usable in the raid: pockets first, then the stash
  for (const [id, n] of [['a9_fmj', 30], ['bandage', 1]]) {
    const left = giveItems(p.loadout.pockets, id, n);
    if (left > 0) giveItems(p.stash, id, left);
  }
  p.flags.freeKitAt = (p.stats && p.stats.raids) || 0;
  noteOwned(p);
  return { ok: true, msg: '支給品を受け取った（ハウンド E9・9mm弾・包帯）' };
}

/** Offers whose minLevel lies in (before, after]: what a level-up unlocked at the broker. */
export function stockUnlocks(before, after) {
  return (BROKER.offers || []).filter((o) => (o.minLevel || 1) > before && (o.minLevel || 1) <= after);
}
/** Lowest broker unlock level above lv, or null. */
export function nextStockLevel(lv) {
  let n = null;
  for (const o of BROKER.offers || []) if ((o.minLevel || 1) > lv && (n === null || o.minLevel < n)) n = o.minLevel;
  return n;
}
/** Short line for a level-up: what the broker now stocks, else the next unlock level, else ''. */
export function levelUpNote(before, after) {
  const u = stockUnlocks(before, after);
  if (u.length) {
    const names = u.slice(0, 2).map((o) => def(o.id).name);
    return 'ミナトの品揃えが増えた：' + names.join('・') + (u.length > 2 ? ' ほか' + (u.length - 2) + '点' : '');
  }
  const nx = nextStockLevel(after);
  return nx ? '次の品揃えは Lv ' + nx : '';
}

/** Which items a slot accepts. */
export function slotAccepts(slot, it) {
  if (!it) return false;
  const d = def(it);
  switch (slot) {
    case 'primary': return d.type === 'weapon' && d.slot === 'primary';
    case 'secondary': return d.type === 'weapon';
    case 'armor': return d.type === 'armor';
    case 'helmet': return d.type === 'helmet';
    case 'aux': return d.type === 'aux';
    case 'rig': return d.type === 'rig';
    case 'backpack': return d.type === 'backpack';
    default: return false;
  }
}

/** Normalise grid kinds of bag items after they move into an equipment slot. */
export function fixBagKind(slot, it) {
  if (it && it.g) it.g.k = slot === 'rig' ? 'rig' : 'bp';
}

// ------------------------------------------------------------------ tasks
export function taskDef(id) { return Object.hasOwn(TASK_BY_ID, id) ? TASK_BY_ID[id] : undefined; }

/** Unlock tasks whose requirements are met. Returns ids that became active; `done` gets the ids of jobs that ask how the player stands and are finished now. */
export function refreshTasks(p, done = null) {
  const became = [];
  p.tasks = p.tasks || {};
  for (const t of ALL_TASKS) {
    const s = p.tasks[t.id] || (p.tasks[t.id] = { state: 'locked', progress: 0 });
    if (t.goal.signal && s.state !== 'claimed') {
      // The archive is the single source of truth, including recordings found before a handover.
      s.progress = Math.min(t.goal.n, archived(p, t.goal.map).length);
      if (s.state !== 'locked') s.state = s.progress === t.goal.n ? 'done' : 'active';
    }
    const at = s.state === 'locked' || s.state === 'active' ? standing(p, t.goal) : null;
    if (at !== null && at > (s.progress || 0)) s.progress = Math.min(t.goal.n || 1, at);
    if (at !== null && s.state === 'active' && s.progress >= (t.goal.n || 1)) { s.state = 'done'; if (done) done.push(t.id); }
    if (s.state !== 'locked') continue;
    const reqOk = (t.requires || []).every((r) => p.tasks[r] && p.tasks[r].state === 'claimed');
    if (reqOk && (t.minLevel || 1) <= p.level) {
      // progress credited before the unlock (see applyRaidResult) can finish the task right away
      s.state = (s.progress || 0) >= (t.goal.n || 1) ? 'done' : 'active';
      became.push(t.id);
    }
  }
  return became;
}

/**
 * Kills of a raid that count for a goal: by faction, or from the log ([faction, class of the gun, head, metres]) when it asks how. assists: { faction: n } that
 * somebody else has finished after I had hit them. They count where only the enemy matters; how he was killed is up to whoever has done it.
 */
export function killsFor(g, kills, log, assists = {}) {
  if (!g.wclass && !g.head && !g.from) return [kills, assists].reduce((s, o) => s + (g.faction ? o[g.faction] || 0 : Object.values(o).reduce((a, n) => a + n, 0)), 0);
  return (log || []).filter(([f, cls, head, m]) => (!g.faction || f === g.faction) && (!g.wclass || cls === g.wclass) && (!g.head || head) && m >= (g.from || 0)).length;
}

/** Goals that ask how the player stands, not for something done in a raid: null for all others. */
function standing(p, g) {
  switch (g.type) {
    case 'streak': return p.stats.streak || 0;
    case 'trust': return trustLevel(p, g.trader);
    case 'dex': return dexCount(p).have;
    case 'sets': return Object.values(p.sets || {}).filter((v) => v === true).length;
    default: return null;
  }
}

function progressTask(p, t, amount, out) {
  const s = p.tasks[t.id];
  if (!s || s.state !== 'active') return;
  s.progress = Math.min(t.goal.n || 1, (s.progress || 0) + amount);
  if (s.progress >= (t.goal.n || 1)) { s.state = 'done'; out.push(t.id); }
}

/** Grids a handover may take from: the stash and the loadout grids (pockets, rig, bag, safe pouch), never equipped slots. */
export function handoverGrids(p) {
  const lo = p.loadout || {};
  return [p.stash, lo.pockets, lo.rig && lo.rig.g, lo.backpack && lo.backpack.g, lo.pouch].filter(Boolean);
}

/** Ids a handover would take, the cheapest first: the one it asks for, or everything of its kind of goods (takes). */
export function handoverList(p, t) {
  const g = t.goal, grids = handoverGrids(p);
  if (!g.cat) return countItem(grids, g.item) > 0 ? [g.item] : [];
  return [...new Set(allItems(grids).filter((it) => takes(g, it)).map((it) => it.id))].sort((a, b) => def(a).value - def(b).value);
}
/** Units the player could hand over now. */
export function handoverHave(p, t) { const grids = handoverGrids(p); return handoverList(p, t).reduce((n, id) => n + countItem(grids, id), 0); }

/**
 * Hand over items (stash first, then the loadout grids) for a handover task. only: { id: how many at most }, what the player
 * chose of a kind of goods; without it the cheapest go.
 */
export function handover(p, taskId, only = null) {
  const t = taskDef(taskId);
  const s = p.tasks[taskId];
  if (!t || !s || s.state !== 'active' || t.goal.type !== 'handover') return { ok: false, msg: '' };
  const need = (t.goal.n || 1) - (s.progress || 0);
  const grids = handoverGrids(p), what = t.goal.cat ? CAT_NAMES[t.goal.cat] : def(t.goal.item).name;
  const list = handoverList(p, t);
  if (!list.length) return { ok: false, msg: what + 'を持っていない' };
  let got = 0;
  for (const id of list) { if (got >= need) break; got += takeItems(grids, id, Math.min(need - got, only ? only[id] || 0 : Infinity)); }
  if (!got) return { ok: false, msg: '' };
  const done = [];
  progressTask(p, t, got, done);
  return { ok: true, msg: what + ' ×' + got + ' を納品', done: done.length > 0 };
}

/** Claim rewards for a finished task. */
export function claimTask(p, taskId) {
  const t = taskDef(taskId);
  const s = p.tasks[taskId];
  if (!t || !s || s.state !== 'done') return { ok: false, msg: '' };
  const r = t.reward || {};
  // all-or-nothing like buy(): place every reward item into a copy of the stash, commit only if all fit
  const sim = JSON.parse(JSON.stringify(p.stash));
  for (const [id, n] of r.items || []) {
    if (giveItems(sim, id, n) > 0) return { ok: false, msg: '倉庫に空きがないため受け取れない' };
  }
  p.stash.items = sim.items;
  p.credits += r.cr || 0;
  const lv = addXp(p, r.xp || 0);
  s.state = 'claimed';
  const trust = addTrust(p, t.giver || 'minato', r.trust || r.cr || 0);
  noteOwned(p);
  const unlocked = refreshTasks(p);
  return { ok: true, msg: '報酬を受け取った', levelUps: lv, unlocked, trust, trader: t.giver || 'minato' };
}

// ------------------------------------------------------------------ raids
/**
 * Prepare the loadout for a raid; keeps a backup in case the page dies mid-raid. flags.outs counts the raids handed out: unlike
 * stats.raids it is not taken back when a raid is broken off, so that the next one is a new one (nextRaidSeed in intel.js); only a
 * crossing that has never begun is handed out once more (recoverInterruptedRaid again). Old saves begin at 0.
 */
export function beginRaid(p) {
  p.fresh = false;
  settleBody(p);
  p.inRaid = { at: Date.now(), backup: JSON.parse(JSON.stringify(p.loadout)), credits: p.credits };
  const { ins, cr } = payInsurance(p);
  if (ins.length) { p.inRaid.ins = ins; p.inRaid.fee = cr; }
  p.stats.raids++;
  p.flags.outs = (p.flags.outs | 0) + 1;
  return p.loadout;
}

/**
 * Another copy of the same save (another device or tab) may have handed out raids this one knows nothing of: none of them is
 * handed out again here. Returns whether `p` changed.
 */
export function joinOuts(p, other) {
  const n = other?.flags?.outs | 0;
  if (!p?.flags || other?.flags?.shop !== p.flags.shop || n <= (p.flags.outs | 0)) return false;
  p.flags.outs = n;
  return true;
}

/**
 * The page died mid-raid (reload, app closed, crash). In a quiet moment the pre-raid kit comes back and the raid does
 * not count: 'restored'. With o.danger (the device noted Raid.inDanger() while the raid ran) it is an MIA like
 * abandoning the raid: 'mia', or 'protected' when first-raid protection gave the kit back. '' when no raid was running.
 * The card of a crossing that did not stand yet (spendPass in intel.js) comes back always; with o.card the one that has been used up, too:
 * the game was updated, that is none of his doing.
 */
export function recoverInterruptedRaid(p, o = {}) {
  if (!p.inRaid) return '';
  p.cut = Math.max(p.cut || 0, p.inRaid.at || 0);          // the page that may still play it (another tab) ends it there, too (main.js otherSaved)
  if (o.card) p.inRaid.card ||= p.inRaid.spent;
  if (o.danger) {
    const r = applyRaidResult(p, { state: 'mia', kills: {}, xp: 0, switches: [], interrupted: true });
    trimGuns(p);
    if (p.flags) p.flags.tutorial = false;
    o.bag = r && r.homeBag;                               // (for what is said about it: main.js)
    return r && r.protected ? 'protected' : 'mia';
  }
  releasePouch(p.loadout?.pouch);
  if (p.inRaid.backup) p.loadout = p.inRaid.backup;
  if (typeof p.inRaid.credits === 'number') p.credits = p.inRaid.credits;
  if (p.inRaid.fee > 0 && p.trust) p.trust.minato = Math.max(0, (p.trust.minato || 0) - p.inRaid.fee);   // the fee came back as well
  p.stats.raids = Math.max(0, p.stats.raids - 1);
  if (o.again) p.flags.outs = Math.max(0, (p.flags.outs | 0) - 1);      // the same one next time: or he could turn back at no cost until weather and landing suit him
  cardBack(p);
  for (const it of [p.inRaid.slip, ...(p.inRaid.dug || [])]) if (it && mendItem(it)) giveBack(p, it);   // the card that lay on the table, the charts that were dug out of the stash
  p.inRaid = null;
  migrate(p);
  return 'restored';
}
/** The card of a crossing that has never begun is his again: in the stash, or if that is full in what he wears, the pouch first, for there it came from. Not lost for want of room: then the stash gets a row for it. */
function cardBack(p, it = p.inRaid?.card) {
  const { pouch, pockets, rig, backpack } = p.loadout;
  if (mendItem(it)?.id !== PASS || [p.stash, pouch, pockets, rig?.g, backpack?.g].some((g) => g && autoPlace(g, it))) return;
  p.stash.h++;
  autoPlace(p.stash, it);
}

/**
 * First-raid protection: the kit comes back exactly as it went out, the pouch included. What was found and put into the pouch
 * stays in the pouch (or goes to the stash when there is no room beside the kit). Rounds of the kit that were split off, unloaded,
 * joined or loaded into a found gun look new: of each kind no more stays than was picked up (Raid.picked).
 */
function restoreKit(p, backup, picked) {
  const pouch = p.loadout?.pouch;
  backup.pouch ||= pouch;
  const kit = new Map(allItems([{ items: SLOTS.filter((k) => backup[k]).map((k) => ({ it: backup[k] })) }, backup.pockets, backup.pouch]).map((it) => [it.u, it]));
  const found = [], most = {};
  for (const { it } of pouch?.items || []) {
    const was = kit.get(it.u);
    if (!was) found.push(it);
    else if (it.n > was.n) found.push(newItem(it.id, { n: it.n - was.n, issued: it.issued }));   // found rounds had joined a stack of the kit
  }
  const keep = (id, n) => {
    most[id] ??= picked ? Math.max(0, picked[id] | 0) : Infinity;
    n = Math.min(n, most[id]);
    most[id] -= n;
    return n;
  };
  for (const it of found) {
    if (def(it).stack) it.n = keep(it.id, it.n);
    else if (def(it).type === 'part') { if (!keep(it.id, 1)) it.n = 0; }     // came off a gun of the kit, which has it again
    else {
      if (it.ld?.a) it.ld.n = keep(it.ld.a, it.ld.n);
      for (const k in it.p || {}) if (!keep(it.p[k], 1)) delete it.p[k];      // put on the way onto a gun that was found
      if (it.ld?.n > magOf(it)) it.ld.n = magOf(it);
    }
  }
  p.loadout = backup;
  migrate(p);
  for (const it of found) if (it.n !== 0 && !autoPlace(p.loadout.pouch, it)) autoPlace(p.stash, it);
}

/** { uid: { slot: part } } of every gun that is carried, for a raid that left no result of its own. */
function partsOnGuns(lo, kit) {
  const all = lo ? ownedItems({ loadout: lo }) : [];
  const guns = Object.fromEntries(all.filter(it => def(it).type === 'weapon').map(it => [it.u, { ...it.p }]));
  if (!kit) return guns;
  // A reload erased the socket markers. In a kit-only pouch all parts, loose or
  // fitted, came from the kit. Never insure more copies than are missing from it.
  const out = unitCounts(ownedGrids({ loadout: kit })), kept = unitCounts([lo?.pouch]);
  for (const w of [kit.primary, kit.secondary]) {
    const on = w && guns[w.u];
    if (!on || lo.pouch?.items.some(e => e.it.u === w.u)) continue;
    for (const slot in w.p) {
      const id = w.p[slot];
      if (on[slot] !== id) continue;
      if ((out.get(id) || 0) <= (kept.get(id) || 0)) delete on[slot];
      else out.set(id, out.get(id) - 1);
    }
  }
  return guns;
}

/**
 * Apply a finished raid's result to the profile (the raid mutated p.loadout in place).
 * opts.rng: injectable rng for the drift net; opts.net === false skips the net.
 * Returns { levelUps, tasksDone: [ids], xp, protected, homeBag: { id, desk } the bag that came home by itself or null, skills: [{ id, from, to, lv0, lv1 }] what was learned, caught: [tray items the drift net added], recording, fee: what the insurance of this raid cost, … }.
 */
/** 早潮: so many % on top of what the finds of the raid sell for, paid at the pier. 0 without that card */
function bonusPay(p, { state, found, lootValue, payUp }) {
  if (state !== 'extracted' || !(payUp > 0) || !(lootValue > 0)) return 0;
  let market = 0, paid = 0;
  for (const { id, n } of found || []) { const d = def(id); market += (d.value || 0) * n; paid += (d.value || 0) * n * payRate(d)[1]; }
  const cr = market > 0 ? Math.round(lootValue * (paid / market) * payUp / 100) : 0;
  p.credits += cr;
  p.stats.totalEarned = (p.stats.totalEarned || 0) + cr;
  return cr;
}

export function applyRaidResult(p, result, opts = {}) {
  releasePouch(p.loadout?.pouch);
  const before = activeDive(p);
  const relay = p.inRaid ? settleRelay(p, result) : null;
  const done = [];
  const { backup, picked, ins, fee = 0, card, map, slip } = p.inRaid || {};
  p.inRaid = null;
  if (slip) noteSlip(p, 'used');
  for (let i = result.dug | 0; i > 0; i--) noteSlip(p, 'dug');
  const cardPay = bonusPay(p, result);
  const guns = result.guns || partsOnGuns(p.loadout, ins?.length && kitOnly(map) && backup);     // before the loadout is emptied
  let shielded = false;
  let recording = null, gone = [], homeBag = null;   // ids of the gear that stayed out there, for the result screen; the bag that came home by itself (care.js)
  const k = result.kills || {};
  for (const f of Object.keys(k)) p.stats.kills[f] = (p.stats.kills[f] || 0) + k[f];
  const st = p.stats;
  st.unlocked = (st.unlocked || 0) + (result.unlocked || 0);
  st.time = Math.round((st.time || 0) + (result.time || 0));
  if (!st.guns || typeof st.guns !== 'object') st.guns = {};
  for (const [, cls, head, m] of result.log || []) {
    if (cls) st.guns[cls] = (st.guns[cls] || 0) + 1;
    if (head) st.heads = (st.heads || 0) + 1;
    if (m > (st.far || 0)) st.far = m;
  }
  if (result.party > 1) { st.party.raids++; st.party.helped += result.helps; if (result.home) st.party.out++; }      // (home: only who gets out himself comes home with others)
  if (result.state === 'extracted') {
    const entry = RECORDINGS.find((r) => r.map === result.map && r.id === result.recordingId);
    if (entry && !archived(p).includes(entry)) {
      p.flags.recordings = [...archived(p).map((r) => r.id), entry.id];
      recording = entry;
    }
    p.stats.survived++;
    p.stats.streak = (p.stats.streak || 0) + 1;
    p.stats.bestStreak = Math.max(p.stats.bestStreak || 0, p.stats.streak);
    p.stats.bestHaul = Math.max(p.stats.bestHaul || 0, result.lootValue || 0);
  } else {
    if (result.state === 'dead') p.stats.kia++; else p.stats.mia++;
    p.stats.streak = 0;
    // first-raid protection (tutorial): the pre-raid kit comes back; loot found in the raid is still lost
    if (p.flags && p.flags.tutorial && backup) { restoreKit(p, backup, picked); shielded = true; }
    else {
      homeBag = bagHome(p, backup, p.loadout.backpack);
      gone = SLOTS.filter((s) => backup && backup[s] && !(homeBag && s === 'backpack')).map((s) => backup[s].id);
      p.loadout = emptyLoadout(p.loadout.pouch);
    }
  }
  cardBack(p, card);
  // task progress
  for (const t of ALL_TASKS) {
    // Older results without a map came from the port. Use the actual raid, never the current hub selection.
    if (t.goal.map !== 'any' && (t.goal.map ?? 'port') !== (result.map ?? 'port')) continue;
    const s = p.tasks[t.id];
    if (!s) continue;
    const g = t.goal;
    // A train or tug extraction can follow its switch in the same raid, before the first reward is claimed.
    if (s.state === 'locked' && g.type === 'extract_via' && result.state === 'extracted' && result.exId === g.extract &&
      (t.requires || []).every((r) => p.tasks[r] && (p.tasks[r].state === 'done' || p.tasks[r].state === 'claimed'))) {
      s.progress = Math.min(g.n || 1, (s.progress || 0) + 1);
      continue;
    }
    if (s.state !== 'active') continue;
    switch (g.type) {
      case 'kill': { const n = killsFor(g, k, result.log, result.assists); if (n) progressTask(p, t, n, done); break; }
      case 'unlock': if (result.unlocked > 0) progressTask(p, t, result.unlocked, done); break;
      case 'extract': if (result.state === 'extracted' && (!g.signal || recording)) progressTask(p, t, 1, done); break;
      case 'extract_via': if (result.state === 'extracted' && result.exId === g.extract) progressTask(p, t, 1, done); break;
      case 'switch': if ((result.switches || []).includes(g.switch)) progressTask(p, t, 1, done); break;
      case 'loot_value': if (result.state === 'extracted' && (result.lootValue || 0) >= (g.n || 0)) { s.progress = g.n; s.state = 'done'; done.push(t.id); } break;
    }
  }
  const levelUps = addXp(p, result.xp || 0);
  // dead or overtaken by the tide: half of it. Giving up can be done at any second and without risk, so it teaches nothing
  const skills = result.state === 'mia' && result.killer !== 'tide' ? [] : settle(p, result.skills, result.state === 'extracted');
  refreshTasks(p, done);
  bodyAfterRaid(p, shielded ? 'extracted' : result.state, shielded ? null : result.body);
  const chance = opts.rng || makeRng((((result.seed >>> 0) || 0) ^ Math.imul(((p.stats && p.stats.raids) || 0) + 7, 0x85ebca6b)) >>> 0);
  // 漂着網: passive finds for every applied result (extracted / dead / MIA) of a raid that lasted 2+ minutes;
  // a restored interrupted raid never gets here
  const seed = (((result.seed >>> 0) || 0) ^ Math.imul(((p.stats && p.stats.raids) || 0) + 1, 0x9e3779b1)) >>> 0;
  if (netEligible(result)) p.flags.demand = demandCount(p) + 1;   // a minute at the gate does not reroll the list
  returnsArrive(p);
  const insured = shielded ? [] : claimInsurance(p, ins, backup, p.loadout, chance, guns);   // comes back after the next one
  const caught = opts.net === false || !netEligible(result) ? [] : netCatch(p, opts.rng || makeRng(seed));
  // A regional discovery closes its file for good. Merely trying on the item and
  // leaving it behind must not burn the only guaranteed recovery. Older raid reports
  // without a cargo manifest still count their picked ids, as before.
  const returned = result.state === 'extracted' ? (result.picked || []).filter((id) =>
    !DIVE_BY_ID[id] || !result.found || result.found.some((it) => it.id === id && it.n > 0)) : [];
  const fresh = [...dexAdd(p, returned), ...noteOwned(p)];
  const dive = settleDive(p, result, before);
  // A quick extraction (or the safe pouch) still fulfils the rumour. Only an eligible raid
  // advances the market and rolls the next one, after counting today's discoveries.
  if (p.rumor && (fresh.includes(p.rumor.id) || returned.includes(p.rumor.id))) p.rumor = null;
  if (netEligible(result)) { shopState(p); rollRumor(p, chance); }
  if (fresh.length) refreshTasks(p, done);          // the 図鑑 may have grown enough for a job
  return { levelUps, tasksDone: done, xp: result.xp || 0, protected: shielded, caught, recording, dive, relay, cardPay, insured, fresh, covered: !!(ins && ins.length), fee, gone, homeBag, skills };
}

/** Is the loadout ready to deploy? Returns a hard warning string (asked for on deploy) or ''. */
export function deployWarning(p) {
  const lo = p.loadout;
  if (!lo.primary && !lo.secondary) return '武器を装備していない';
  const ws = [lo.primary, lo.secondary].filter(Boolean);
  const grids = [lo.pockets, lo.pouch, lo.rig && lo.rig.g, lo.backpack && lo.backpack.g].filter(Boolean);
  const anyAmmo = ws.some((w) => (w.ld && w.ld.n > 0) || allItems(grids).some((it) => def(it).type === 'ammo' && def(it).caliber === def(w).caliber));
  if (!anyAmmo) return '弾薬を持っていない';
  return '';
}

/** Soft, non-blocking deploy notes (shown on the deploy tab only): a gun without rounds or spares, no meds, open wounds, gear left at home, loot still on you. */
export function deployNotes(p) {
  const lo = p.loadout;
  const ws = [lo.primary, lo.secondary].filter(Boolean);
  if (!ws.length) return [];
  const grids = [lo.pockets, lo.pouch, lo.rig && lo.rig.g, lo.backpack && lo.backpack.g].filter(Boolean);
  const carried = allItems(grids);
  const out = [], name = (w) => def(w).short || def(w).name;
  const bare = ws.filter((w) => !carried.some((it) => def(it).type === 'ammo' && def(it).caliber === def(w).caliber));   // no spare rounds
  const dry = bare.filter((w) => !(w.ld?.n > 0)), last = bare.filter((w) => w.ld?.n > 0);
  for (const w of dry) out.push(name(w) + 'の弾がない');
  if (last.length) out.push(last.length === ws.length ? '予備弾がない' : name(last[0]) + 'の予備弾がない');
  if (!carried.some((it) => def(it).type === 'med')) out.push('医薬品を持っていない');
  else if (!carried.some((it) => def(it).use && def(it).use.bl === 2)) out.push('大出血を止める物がない');
  const body = bodyReport(p);
  if (body.worst === 'bad') out.push(body.parts.some((q) => q.frac) ? '骨折したまま' : '重傷のまま');
  if (body.w < LOW) out.push('喉が渇いている');
  if (body.e < LOW) out.push('腹が減っている');
  // not a vest in shreds, nor one that protects no better than the rig he wears (the better of the two takes the hits)
  const rigTier = (lo.rig && def(lo.rig).tier) || 0;
  const home = ['armor', 'backpack'].filter((k) => !lo[k] && p.stash.items.some(({ it }) => def(it).type === k && !(it.d < (def(it).dur || 0) * 0.2) && (k !== 'armor' || (def(it).tier || 0) > rigTier)));
  if (home.length) out.push(home.map((k) => SLOT_NAMES[k]).join('と') + 'が倉庫にある');
  if (packedLoot(p).some((e) => e.grid !== lo.pouch)) out.push('戦利品を持ったまま');
  return out;
}

/**
 * Loot that came home on the player: everything in the pockets, rig, bag and pouch except rounds for an equipped gun and
 * what is taken along on purpose: medicine, food, keys, tools, things to throw, charts and survey tools.
 * @returns {{ grid: object, it: object }[]}
 */
const KIT = new Set(['med', 'food', 'key', 'tool', 'throw']);
export function packedLoot(p) {
  const lo = p.loadout, out = [];
  const cal = [lo.primary, lo.secondary].filter(Boolean).map((w) => def(w).caliber);
  for (const grid of [lo.pockets, lo.rig?.g, lo.backpack?.g, lo.pouch]) {
    for (const { it } of grid?.items || []) {
      const d = def(it);
      if (d.entry || (!KIT.has(d.type) && !d.points && !d.survey && !(d.type === 'ammo' && cal.includes(d.caliber)))) out.push({ grid, it });
    }
  }
  return out;
}

/** 「戦利品を倉庫へ」: moves packedLoot into the stash. What finds no room stays where it is. Returns { ok, msg, n, left }. */
export function stowLoot(p) {
  let n = 0, left = 0;
  for (const { grid, it } of packedLoot(p)) {
    const e = removeItem(grid, it);
    if (autoPlace(p.stash, it)) n++; else { grid.items.push(e); left++; }
  }
  if (!n) return { ok: false, n, left, msg: left ? '倉庫に空きがない' : '' };
  return { ok: true, n, left, msg: '戦利品 ' + n + '点を倉庫へ' + (left ? '（' + left + '点は入らなかった）' : '') };
}

/** Where item `id` lies in a stored grid: [{ grid, it }], loose ones before the contents of bags. */
function stockOf(grid, id) {
  const out = grid.items.filter((e) => e.it.id === id).map((e) => ({ grid, it: e.it }));
  for (const e of grid.items) if (e.it.g) out.push(...stockOf(e.it.g, id));
  return out;
}

const kinds = new Map();
/** Every kind of round of a caliber: the standard one, AP, then the others from cheap to dear. */
function kindsOf(cal) {
  if (!kinds.has(cal)) {
    const first = [ammoFor(cal), ammoFor(cal, 'ap')].filter(Boolean);
    kinds.set(cal, [...first, ...Object.values(ITEMS).filter((d) => d.type === 'ammo' && d.caliber === cal && !first.includes(d.id)).sort((a, b) => a.value - b.value).map((d) => d.id)]);
  }
  return kinds.get(cal);
}

const RESUPPLY_NO = { space: '手持ちに空きがない', credits: 'クレジットが足りない' };

/**
 * 「補充」 on the deploy tab: one tap fills the equipped guns' magazines, two spare magazines per caliber, a bleed stopper (one
 * that is good for heavy bleeding, else bandages) and a healing kit. What the player owns goes first, then Minato's standard packs. What keeps it free of regrets:
 * - Premium rounds (AP, slugs, soft points …) are used when the player owns them and never bought. A magazine started with them that
 *   nothing owned can finish stays as it is and is not "needed".
 * - The instances themselves move, so free-issue goods stay free issue. A pack is bought only when every round of it has
 *   a place: the magazine, the bags or the stash.
 * - The safe pouch counts as carried and is the last source for a magazine (as in a raid); nothing is put into it.
 * A dry run is the same code on a copy, so its numbers are the ones the real run returns.
 * @returns {{ ok: boolean, needed: boolean, cost: number, moved: number, bought: number, msg: string }}
 *   ok: something was supplied. needed: something was or still is missing (never premium rounds nobody has).
 *   moved, bought: units.
 */
export function quickResupply(p, dryRun = false) {
  const r = { ok: false, needed: false, cost: 0, moved: 0, bought: 0, msg: '' };
  if (!p || !p.loadout) return r;
  const s = dryRun ? JSON.parse(JSON.stringify({ credits: p.credits, stash: p.stash, loadout: p.loadout })) : p;
  const lo = s.loadout;
  const bags = [lo.rig && lo.rig.g, lo.pockets, lo.backpack && lo.backpack.g].filter(Boolean);
  const carried = [...bags, lo.pouch].filter(Boolean);
  const guns = [lo.primary, lo.secondary].filter((w) => w && magOf(w) > 0 && ammoFor(def(w).caliber));
  const cals = [...new Set(guns.map((w) => def(w).caliber))];
  const offers = [...offersFor(p), ...traderBase(p, 'yoichi')].filter((o) => !o.locked);
  const offer = (id) => offers.find((o) => o.id === id);
  const got = {};               // ammo / med: what was supplied; stash: some of it from there
  let blocked = '', none = false;
  const miss = (why) => { if (RESUPPLY_NO[why]) blocked = blocked || why; else none = true; };

  /** Stash → bags: up to n units, the fullest med and free-issue goods first. Returns the units moved. */
  const pull = (id, n) => {
    const uses = (it) => it.q ?? def(it).uses ?? 1;
    const from = stockOf(s.stash, id).sort((a, b) => uses(b.it) - uses(a.it) || !!b.it.issued - !!a.it.issued);
    let left = n;
    for (const { grid, it } of from) {
      const k = left > 0 ? moveUnits(grid, it, left, bags) : 0;
      if (left > 0 && !k) miss('space');       // another stack may still top up one in the bags
      left -= k;
    }
    if (left < n) { r.moved += n - left; got[def(id).type] = got.stash = true; }
    return n - left;
  };

  /** Buy one pack: `load` rounds into gun w, `carry` units into the bags, the rest into the stash. '' or what it lacks. */
  const buyPack = (id, carry, w = null, load = 0) => {
    const o = offer(id);
    if (!o) return 'none';
    if (!(s.credits >= o.price)) return 'credits';
    const fill = Math.min(load, o.n), inBags = roomFor(bags, id);
    carry = Math.min(carry, o.n - fill, inBags);
    if (fill + carry <= 0 || o.n - fill > inBags + roomFor([s.stash], id)) return 'space';
    s.credits -= o.price;
    r.cost += o.price;
    r.bought += o.n;
    got[o.def.type] = true;
    if (fill) addRounds(w, id, fill);
    let left = carry + giveItems(s.stash, id, o.n - fill - carry);
    for (const g of bags) left = giveItems(g, id, left);
    return '';
  };

  const spares = (cal) => allItems(carried).reduce((n, it) => n + (def(it).type === 'ammo' && def(it).caliber === cal ? it.n || 1 : 0), 0);
  const sparesMissing = (cal) => 2 * Math.max(...guns.map((w) => (def(w).caliber === cal ? magOf(w) : 0))) - spares(cal);

  const fillMagazine = (w, buying) => {
    const d = def(w), std = ammoFor(d.caliber), loaded = w.ld && w.ld.a && w.ld.n > 0 ? w.ld.n : 0;
    const mag = magOf(w);
    let id = w.ld && w.ld.a, left = mag - loaded;
    if (!loaded) {
      // empty: the type it held or the other one, whichever fills it; else standard rounds, which a pack can finish, now
      // or after the next sale. Premium rounds that do not fill it only when there is nothing else.
      const own = (t) => countItem([...carried, s.stash], t), o = offer(std), all = kindsOf(d.caliber), have = all.filter(own);
      id = [...new Set([all.includes(id) ? id : std, ...all])].find((t) => own(t) >= mag) || (own(std) || !have.length || (o && s.credits >= o.price) ? std : have[0]);
    }
    if (left <= 0 || def(id).caliber !== d.caliber) return;
    for (const from of [bags, [s.stash], [lo.pouch]]) {
      const k = left > 0 ? loadRounds(w, from, id, left) : 0;
      if (!k) continue;
      left -= k;
      r.moved += k;
      got.ammo = true;
      if (from[0] === s.stash) got.stash = true;
    }
    if (left > 0 && id !== std) miss('none');
    while (buying && left > 0 && id === std) {
      const why = buyPack(std, Math.max(0, sparesMissing(d.caliber)), w, left);
      if (why) { miss(why); break; }
      left = mag - w.ld.n;
    }
  };

  const fillSpares = (cal, buying) => {
    let left = sparesMissing(cal);
    if (!buying) {
      for (const id of new Set([...guns.map((w) => w.ld && w.ld.a), ...kindsOf(cal)])) if (left > 0 && def(id).caliber === cal) left -= pull(id, left);
      return;
    }
    for (; left > 0; left = sparesMissing(cal)) {
      const why = buyPack(ammoFor(cal), left);
      if (why) { miss(why); break; }
    }
  };

  const fillMed = (does, basic, n, buying) => {
    const helps = (it) => def(it).type === 'med' && !!def(it).use && does(def(it).use);
    if (allItems(carried).some(helps)) return;
    if (!buying) {
      // the cheapest kind he owns: what is dear is for him to take along
      [...new Set(allItems([s.stash]).filter(helps).map((it) => it.id))].sort((a, b) => def(a).value - def(b).value).some((id) => pull(id, def(id).uses > 1 ? 1 : n));
      return;
    }
    for (let i = 0; i < n; i++) {
      const why = buyPack(basic, 1);
      if (why) { miss(why); break; }
    }
  };

  // Owned goods first, then packs. Run until nothing changes: what still blocks then is the real obstacle.
  for (let last = -1; r.moved + r.bought > last;) {
    last = r.moved + r.bought;
    blocked = ''; none = !guns.length;
    for (const buying of [false, true]) {
      for (const w of guns) fillMagazine(w, buying);
      for (const cal of cals) fillSpares(cal, buying);
      fillMed((u) => u.bl === 2, 'hemostat', 1, buying);      // heavy bleeding
      fillMed((u) => u.stopBleed, 'bandage', 2, buying);      // when that was not to be had
      fillMed((u) => u.heal >= 30, 'medkit', 1, buying);
    }
  }

  r.ok = r.moved + r.bought > 0;
  r.needed = r.ok || !!blocked;
  if (r.bought && !dryRun) noteOwned(p);
  if (r.ok) {
    const what = (blocked ? '一部' : [got.ammo && '弾薬', got.med && '医薬品'].filter(Boolean).join('・')) + 'を補充した';
    r.msg = (r.cost ? what + '（−' + fmt(r.cost) + ' CR）' : got.stash ? '倉庫から' + what : '手持ちの弾を込めた') +
      (blocked ? '。' + RESUPPLY_NO[blocked] : '');
  } else r.msg = RESUPPLY_NO[blocked] || (none ? '補充できる物がない' : '弾薬と医薬品はすでに十分だ');
  return r;
}

export { findItem };
