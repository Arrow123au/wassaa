// Profile, economy, tasks and raid bookkeeping (core). Pure data logic — no DOM.
import { ECON, XP, GRIDS } from '../config.js';
import { newItem, def, itemValue } from './itemutil.js';
import { makeGrid, autoPlace, removeItem, allItems, takeItems, countItem, findItem } from './inventory.js';
import { BROKER } from '../data/traders.js';
import { ammoFor } from '../data/loot.js';
import { ALL_TASKS, SIGNAL_TASKS, TASK_BY_ID } from '../data/tasks.js';
import { RECORDINGS, archived } from '../data/signals.js';
import { mapById } from '../data/maps.js';
import { makeRng } from '../core/util.js';
import { defaultHideout, ensureHideout, netCatch, netEligible } from './hideout.js';

export const PROFILE_VERSION = 1;
export const SLOTS = ['primary', 'secondary', 'helmet', 'armor', 'rig', 'backpack'];
export const SLOT_NAMES = { primary: 'メイン武器', secondary: 'サブ武器', helmet: 'ヘルメット', armor: 'アーマー', rig: 'リグ', backpack: 'バックパック', pockets: 'ポケット', pouch: 'セーフポーチ' };

export function emptyLoadout(pouch = null) {
  return { primary: null, secondary: null, armor: null, helmet: null, rig: null, backpack: null,
    pockets: makeGrid(GRIDS.pockets[0], GRIDS.pockets[1], 'pockets'), pouch: pouch || makeGrid(GRIDS.pouch[0], GRIDS.pouch[1], 'pouch') };
}

export function defaultSettings() {
  return { vol: 0.8, sfx: 1, amb: 0.7, music: 0.6, tune: 'lantern', haptics: true, aimAssist: true, leftHanded: false, quality: 'med', showFps: false, voice: false,
    controlScale: 1, controlOpacity: 1, silentAudio: false, shake: true, fullscreen: true };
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
    if (!autoPlace(grid, it)) break;
    left -= take;
  }
  return left;
}

export function newProfile() {
  const p = {
    v: PROFILE_VERSION, savedAt: Date.now(), credits: ECON.startCredits, xp: 0, level: 1,
    stash: makeGrid(GRIDS.stash[0], GRIDS.stash[1], 'stash'), loadout: emptyLoadout(), tasks: {},
    stats: { raids: 0, survived: 0, kia: 0, mia: 0, kills: { stray: 0, warden: 0, rival: 0, boss: 0 }, bestHaul: 0, totalEarned: 0, streak: 0, bestStreak: 0 },
    settings: defaultSettings(), flags: { tutorial: true, freeKitAt: -1, map: 'port', recordings: [], trackSignal: false },
    inRaid: null, // freeKitAt: stats.raids at the last free-kit claim (-1 = never)
    fresh: true, // untouched starter profile: a cloud save always wins over it
    hideout: defaultHideout(), // 隠れ家: module levels + drift-net tray (js/game/hideout.js)
  };
  // starter kit (equipped)
  p.loadout.secondary = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 15 } });
  p.loadout.backpack = newItem('bp_sling');
  giveItems(p.loadout.pockets, 'a9_fmj', 45);
  giveItems(p.loadout.pockets, 'bandage', 2);
  if (p.loadout.backpack && p.loadout.backpack.g) giveItems(p.loadout.backpack.g, 'medkit', 1);
  // stash extras
  giveItems(p.stash, 'a9_fmj', 30);
  giveItems(p.stash, 'helm_cap', 1);
  giveItems(p.stash, 'bandage', 1);
  refreshTasks(p);
  return p;
}

/** Fill missing fields of an older/partial profile (never throws). */
export function migrate(p) {
  if (!p || typeof p !== 'object') return newProfile();
  const base = newProfile();
  p.fresh = p.fresh === true; // only a profile explicitly saved as untouched stays fresh
  for (const k of Object.keys(base)) if (p[k] === undefined) p[k] = base[k];
  p.settings = { ...defaultSettings(), ...(p.settings || {}) };
  p.stats = { ...base.stats, ...(p.stats || {}), kills: { ...base.stats.kills, ...((p.stats && p.stats.kills) || {}) } };
  p.flags = { ...base.flags, ...(p.flags || {}) };
  p.flags.recordings = archived(p).map((r) => r.id);
  p.flags.trackSignal = p.flags.trackSignal === true;
  if (typeof p.flags.freeKitAt !== 'number' || p.flags.freeKitAt > 1e9) p.flags.freeKitAt = -1; // old saves stored a timestamp
  if (!p.loadout || !p.loadout.pockets) p.loadout = emptyLoadout();
  if (!p.loadout.pouch) p.loadout.pouch = makeGrid(GRIDS.pouch[0], GRIDS.pouch[1], 'pouch');
  if (!p.stash || !p.stash.items) p.stash = makeGrid(GRIDS.stash[0], GRIDS.stash[1], 'stash');
  p.stash.k = 'stash'; p.loadout.pockets.k = 'pockets'; p.loadout.pouch.k = 'pouch';
  for (const k of ['rig', 'backpack']) { const it = p.loadout[k]; if (it && it.g) it.g.k = k === 'rig' ? 'rig' : 'bp'; }
  ensureHideout(p); // old saves get an empty hideout; the safe pouch grows to the 金庫 size (never shrinks)
  p.level = levelFor(p.xp || 0);
  p.flags.map = mapById(p.flags.map, p.level).id;
  p.v = PROFILE_VERSION;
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
export function buyPrice(id, n = 1) { return Math.round((def(id).value || 0) * (BROKER.buyMul || ECON.buyMul) * n); }

/**
 * Minato's 3 rotating hot-demand item ids (+35% sell price), deterministic per raid count.
 * @param {object} p profile
 * @returns {string[]}
 */
export function hotDemand(p) {
  const pool = (BROKER.hotPool || []).filter((id) => !def(id).missing);
  if (pool.length <= 3) return pool.slice();
  const raids = ((p && p.stats && p.stats.raids) | 0);
  const rng = makeRng((0x4d494e41 ^ Math.imul(raids + 1, 0x9e3779b1)) >>> 0);
  const copy = pool.slice();
  rng.shuffle(copy);
  return copy.slice(0, 3);
}

/** True when item id is currently in Minato's +35% hot-demand list for profile `p`. */
export function isHotItem(p, id) {
  return !!(p && typeof id === 'string' && hotDemand(p).includes(id));
}

export function sellPrice(it, p = null) {
  const base = Math.round(Math.max(0, itemValue(it) - issuedValue(it)) * (BROKER.sellMul || ECON.sellMul));
  if (p && it && !it.issued && isHotItem(p, it.id)) return Math.round(base * (BROKER.hotMul || 1.35));
  return base;
}

/** Value of free-issue items (it.issued) inside `it`, itself included: the broker does not buy them. */
export function issuedValue(it) {
  if (!it) return 0;
  if (it.issued) return itemValue(it);
  let v = 0;
  if (it.g) for (const e of it.g.items) v += issuedValue(e.it);
  return v;
}
/** Does `it` (or anything inside it) come from the free issue kit? */
export function hasIssued(it) { return issuedValue(it) > 0 || !!(it && it.issued); }

/** A delivery can unlock as soon as the player collects an outstanding reward. Warn in both sale screens. */
export function handoverWarning(p, it) {
  const contents = it.g ? allItems([it.g]) : null;
  for (const t of ALL_TASKS) {
    if (t.goal.type !== 'handover') continue;
    const state = p.tasks?.[t.id]?.state;
    const next = state === 'locked' && p.level >= (t.minLevel || 1) && t.requires?.length &&
      t.requires.every((id) => ['done', 'claimed'].includes(p.tasks[id]?.state));
    if (!next && state !== 'active') continue;
    const id = t.goal.item;
    if (it.id !== id && !contents?.some((item) => item.id === id)) continue;
    const job = (next ? '次の' : '') + '依頼「' + t.name + '」';
    return it.id === id ? job + 'に必要な品です。' : job + 'に' + def(id).name + 'が必要です。';
  }
  return '';
}

/** Trader offers available to the profile (with prices). */
export function offersFor(p) {
  const specials = SIGNAL_TASKS.filter((t) => t.unlock && p.tasks?.[t.id]?.state === 'claimed')
    .map((t) => ({ id: t.unlock, minLevel: t.minLevel }));
  return [...BROKER.offers, ...specials].map((o) => {
    const d = def(o.id);
    const n = o.n || (d.stack ? Math.min(d.stack, 30) : 1);
    return { ...o, n, def: d, price: buyPrice(o.id, n), locked: (o.minLevel || 1) > p.level };
  });
}

/** Buy an offer into the stash (all-or-nothing). Returns { ok, msg }. */
export function buy(p, offer, packs = 1) {
  if (!offer || !Number.isFinite(offer.price) || offer.price < 0 || !(offer.n >= 1) || !(packs >= 1)) return { ok: false, msg: 'この品は買えない' };
  const job = SIGNAL_TASKS.find((t) => t.unlock && t.unlock === offer.id);
  if (job && p.tasks?.[job.id]?.state !== 'claimed') return { ok: false, msg: '「' + job.name + '」の完了で解放' };
  if ((offer.minLevel || 1) > p.level) return { ok: false, msg: 'レベル ' + offer.minLevel + ' で解放' };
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
  return { ok: true, msg: d.name + ' を購入した' };
}

/** Sell an item that lives in `grid` (or an equipped slot when grid is a slot name). */
export function sell(p, it, grid) {
  const hot = !!(it && !it.issued && isHotItem(p, it.id));
  const price = sellPrice(it, p);
  if (typeof grid === 'string') { if (p.loadout[grid] !== it) return { ok: false, msg: '' }; p.loadout[grid] = null; }
  else if (!removeItem(grid, it)) return { ok: false, msg: '' };
  p.credits += price;
  p.stats.totalEarned = (p.stats.totalEarned || 0) + price;
  if (it.issued) return { ok: true, msg: 'ミナトは支給品を買い取らない。' + def(it).name + ' は引き取ってもらった', price };
  return { ok: true, hot, msg: def(it).name + ' を ' + price.toLocaleString('ja-JP') + ' CR で売却' + (hot ? '（特需 +35%）' : ''), price };
}

/** Every item the profile owns (stash + loadout, recursing into bags). */
export function ownedItems(p) {
  const lo = p.loadout;
  const eq = { items: SLOTS.filter((k) => lo[k]).map((k) => ({ it: lo[k] })) };
  return allItems([p.stash, lo.pockets, lo.pouch, eq]);
}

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
  return { ok: true, msg: '支給品を受け取った（ハウンド P9・9mm弾・包帯）' };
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

/** Unlock tasks whose requirements are met. Returns ids that became active. */
export function refreshTasks(p) {
  const became = [];
  p.tasks = p.tasks || {};
  for (const t of ALL_TASKS) {
    const s = p.tasks[t.id] || (p.tasks[t.id] = { state: 'locked', progress: 0 });
    if (t.goal.signal && s.state !== 'claimed') {
      // The archive is the single source of truth, including recordings found before a handover.
      s.progress = Math.min(t.goal.n, archived(p, t.goal.map).length);
      if (s.state !== 'locked') s.state = s.progress === t.goal.n ? 'done' : 'active';
    }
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

/** Hand over items (stash first, then the loadout grids) for a handover task. */
export function handover(p, taskId) {
  const t = taskDef(taskId);
  const s = p.tasks[taskId];
  if (!t || !s || s.state !== 'active' || t.goal.type !== 'handover') return { ok: false, msg: '' };
  const need = (t.goal.n || 1) - (s.progress || 0);
  const grids = handoverGrids(p);
  const have = countItem(grids, t.goal.item);
  if (have <= 0) return { ok: false, msg: def(t.goal.item).name + ' を持っていない' };
  const got = takeItems(grids, t.goal.item, Math.min(need, have));
  const done = [];
  progressTask(p, t, got, done);
  return { ok: true, msg: def(t.goal.item).name + ' ×' + got + ' を納品', done: done.length > 0 };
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
    if (giveItems(sim, id, n) > 0) return { ok: false, msg: '倉庫に空きを作ってから受け取って' };
  }
  p.stash.items = sim.items;
  p.credits += r.cr || 0;
  const lv = addXp(p, r.xp || 0);
  s.state = 'claimed';
  const unlocked = refreshTasks(p);
  return { ok: true, msg: '報酬を受け取った', levelUps: lv, unlocked };
}

// ------------------------------------------------------------------ raids
/** Prepare the loadout for a raid; keeps a backup in case the page dies mid-raid. */
export function beginRaid(p) {
  p.fresh = false;
  p.inRaid = { at: Date.now(), backup: JSON.parse(JSON.stringify(p.loadout)), credits: p.credits };
  p.stats.raids++;
  return p.loadout;
}

/**
 * The page died mid-raid (reload, app closed, crash). In a quiet moment the pre-raid kit comes back and the raid does
 * not count: 'restored'. With o.danger (the device noted Raid.inDanger() while the raid ran) it is an MIA like
 * abandoning the raid: 'mia', or 'protected' when first-raid protection gave the kit back. '' when no raid was running.
 */
export function recoverInterruptedRaid(p, o = {}) {
  if (!p.inRaid) return '';
  if (o.danger) {
    const r = applyRaidResult(p, { state: 'mia', kills: {}, xp: 0, switches: [], interrupted: true });
    if (p.flags) p.flags.tutorial = false;
    return r && r.protected ? 'protected' : 'mia';
  }
  if (p.inRaid.backup) p.loadout = p.inRaid.backup;
  if (typeof p.inRaid.credits === 'number') p.credits = p.inRaid.credits;
  p.stats.raids = Math.max(0, p.stats.raids - 1);
  p.inRaid = null;
  migrate(p);
  return 'restored';
}

/** Put the pre-raid kit back but keep the current pouch (and drop kit copies of anything now in the pouch). */
function restoreKit(p, backup) {
  const pouch = p.loadout && p.loadout.pouch;
  const inPouch = new Set(allItems([pouch]).map((it) => it.u));
  const strip = (g) => { if (g && g.items) { g.items = g.items.filter((e) => !inPouch.has(e.it.u)); for (const e of g.items) if (e.it.g) strip(e.it.g); } };
  for (const k of ['primary', 'secondary', 'armor', 'helmet', 'rig', 'backpack']) if (backup[k] && inPouch.has(backup[k].u)) backup[k] = null;
  strip(backup.pockets); strip(backup.rig && backup.rig.g); strip(backup.backpack && backup.backpack.g);
  if (pouch) backup.pouch = pouch;
  p.loadout = backup;
  migrate(p);
}

/**
 * Apply a finished raid's result to the profile (the raid mutated p.loadout in place).
 * opts.rng: injectable rng for the drift net; opts.net === false skips the net.
 * Returns { levelUps, tasksDone: [ids], xp, protected, caught: [tray items the drift net added], recording }.
 */
export function applyRaidResult(p, result, opts = {}) {
  const done = [];
  const backup = p.inRaid && p.inRaid.backup;
  p.inRaid = null;
  let shielded = false;
  let recording = null;
  const k = result.kills || {};
  for (const f of Object.keys(k)) p.stats.kills[f] = (p.stats.kills[f] || 0) + k[f];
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
    if (p.flags && p.flags.tutorial && backup) { restoreKit(p, backup); shielded = true; }
    else p.loadout = emptyLoadout(p.loadout.pouch);
  }
  // task progress
  for (const t of ALL_TASKS) {
    // Older results without a map came from the port. Use the actual raid, never the current hub selection.
    if ((t.goal.map ?? 'port') !== (result.map ?? 'port')) continue;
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
      case 'kill': if (k[g.faction]) progressTask(p, t, k[g.faction], done); break;
      case 'extract': if (result.state === 'extracted' && (!g.signal || recording)) progressTask(p, t, 1, done); break;
      case 'extract_via': if (result.state === 'extracted' && result.exId === g.extract) progressTask(p, t, 1, done); break;
      case 'switch': if ((result.switches || []).includes(g.switch)) progressTask(p, t, 1, done); break;
      case 'loot_value': if (result.state === 'extracted' && (result.lootValue || 0) >= (g.n || 0)) { s.progress = g.n; s.state = 'done'; done.push(t.id); } break;
    }
  }
  const levelUps = addXp(p, result.xp || 0);
  refreshTasks(p);
  // 漂着網: passive finds for every applied result (extracted / dead / MIA) of a raid that lasted 2+ minutes;
  // a restored interrupted raid never gets here
  const seed = (((result.seed >>> 0) || 0) ^ Math.imul(((p.stats && p.stats.raids) || 0) + 1, 0x9e3779b1)) >>> 0;
  const caught = opts.net === false || !netEligible(result) ? [] : netCatch(p, opts.rng || makeRng(seed));
  return { levelUps, tasksDone: done, xp: result.xp || 0, protected: shielded, caught, recording };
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

/** Soft, non-blocking deploy notes (shown on the deploy tab only): no spare ammo, no meds. */
export function deployNotes(p) {
  const lo = p.loadout;
  const ws = [lo.primary, lo.secondary].filter(Boolean);
  if (!ws.length) return [];
  const grids = [lo.pockets, lo.pouch, lo.rig && lo.rig.g, lo.backpack && lo.backpack.g].filter(Boolean);
  const carried = allItems(grids);
  const out = [];
  const spare = ws.some((w) => carried.some((it) => def(it).type === 'ammo' && def(it).caliber === def(w).caliber));
  if (!spare && ws.some((w) => w.ld && w.ld.n > 0)) out.push('予備弾がない');
  if (!carried.some((it) => def(it).type === 'med')) out.push('医薬品を持っていない');
  return out;
}

/**
 * Quick-resupply plan & one-tap execution for the Deploy tab:
 * tops up equipped weapons' magazines, ensures 2 spare magazines of matching ammo, at least 1 bleed-stopper
 * and 1 healing medkit in carried grids (rig -> pockets -> backpack). Pulls from the stash first (0 CR), then
 * buys standard unlocked offers from Minato if credits allow.
 */
export function quickResupply(p, dryRun = false) {
  if (!p || !p.loadout) return { ok: false, needed: false, cost: 0, moved: 0, bought: 0, msg: '' };
  const sim = dryRun ? JSON.parse(JSON.stringify({ credits: p.credits, level: p.level, stash: p.stash, loadout: p.loadout })) : p;
  const lo = sim.loadout;
  const carry = [lo.rig && lo.rig.g, lo.pockets, lo.backpack && lo.backpack.g].filter(Boolean);
  if (!carry.length) return { ok: false, needed: false, cost: 0, moved: 0, bought: 0, msg: 'ポケットがない' };
  const offers = offersFor(sim).filter((o) => !o.locked);
  let cost = 0, moved = 0, bought = 0, needed = false;

  const putCarry = (id, n) => {
    let left = n;
    for (const g of carry) { if (left <= 0) break; left = giveItems(g, id, left); }
    return n - left;
  };
  const pullOrBuy = (id, want) => {
    if (want <= 0) return 0;
    needed = true;
    let got = 0;
    const inStash = countItem([sim.stash], id);
    if (inStash > 0) {
      const pull = Math.min(want, inStash);
      const taken = takeItems([sim.stash], id, pull);
      const placed = putCarry(id, taken);
      if (placed < taken) giveItems(sim.stash, id, taken - placed);
      got += placed;
      if (placed > 0) moved += placed;
    }
    let rem = want - got;
    if (rem > 0) {
      const off = offers.find((o) => o.id === id);
      while (rem > 0 && off && sim.credits >= off.price) {
        const pack = off.n || 1;
        const put = putCarry(id, Math.min(rem, pack));
        if (put <= 0) break;
        const extra = pack - put;
        if (extra > 0) giveItems(sim.stash, id, extra);
        sim.credits -= off.price;
        cost += off.price;
        bought += put;
        got += put;
        rem -= put;
      }
    }
    return got;
  };

  const ws = [lo.primary, lo.secondary].filter(Boolean);
  const calTarget = new Map();
  for (const w of ws) {
    const wd = def(w);
    const ammoId = (w.ld && w.ld.a && !def(w.ld.a).missing) ? w.ld.a : (ammoFor(wd.caliber, 'fmj') || 'a9_fmj');
    if (!w.ld) w.ld = { a: ammoId, n: 0 };
    if (!w.ld.a) w.ld.a = ammoId;
    if (w.ld.n < wd.mag) {
      needed = true;
      const miss = wd.mag - w.ld.n;
      let fill = takeItems(carry, w.ld.a, miss);
      if (fill < miss) fill += takeItems([sim.stash], w.ld.a, miss - fill);
      if (fill > 0) moved += fill;
      if (fill < miss) {
        const stdId = w.ld.n === 0 ? (ammoFor(wd.caliber, 'fmj') || w.ld.a) : w.ld.a;
        const off = offers.find((o) => o.id === stdId);
        if (off && sim.credits >= off.price) {
          if (w.ld.n === 0) w.ld.a = stdId;
          const pack = off.n || 1;
          const use = Math.min(miss - fill, pack);
          sim.credits -= off.price;
          cost += off.price;
          bought += use;
          fill += use;
          if (pack - use > 0) {
            const remPack = pack - use;
            const pc = putCarry(stdId, remPack);
            if (pc < remPack) giveItems(sim.stash, stdId, remPack - pc);
          }
        }
      }
      w.ld.n += fill;
    }
    const spareWant = wd.mag * 2;
    calTarget.set(wd.caliber, Math.max(calTarget.get(wd.caliber) || 0, spareWant));
  }

  for (const [cal, target] of calTarget) {
    const carriedNow = allItems(carry).reduce((s, it) => { const d = def(it); return d.type === 'ammo' && d.caliber === cal ? s + (it.n || 1) : s; }, 0);
    if (carriedNow < target) {
      const fmj = ammoFor(cal, 'fmj');
      const ap = ammoFor(cal, 'ap');
      let rem = target - carriedNow;
      if (ap && countItem([sim.stash], ap) > 0) rem -= pullOrBuy(ap, rem);
      if (rem > 0 && fmj) pullOrBuy(fmj, rem);
    }
  }

  const carriedAll = () => allItems(carry);
  const hasBleed = carriedAll().some((it) => { const d = def(it); return d.type === 'med' && d.use && d.use.stopBleed; });
  if (!hasBleed) {
    if (countItem([sim.stash], 'hemostat') > 0) pullOrBuy('hemostat', 1);
    else pullOrBuy('bandage', 2);
  }
  const hasHeal = carriedAll().some((it) => { const d = def(it); return d.type === 'med' && d.use && d.use.heal >= 30; });
  if (!hasHeal) {
    if (countItem([sim.stash], 'surgkit') > 0) pullOrBuy('surgkit', 1);
    else pullOrBuy('medkit', 1);
  }

  const ok = moved > 0 || bought > 0;
  const msg = !needed ? '弾薬と医薬品はすでに十分だ'
    : !ok ? '補充できる弾薬・医薬品がない（倉庫とクレジットを確認）'
    : '弾薬・医薬品を補充した' + (cost > 0 ? '（−' + cost.toLocaleString('ja-JP') + ' CR）' : '（倉庫から補充）');
  return { ok, needed, cost, moved, bought, msg };
}

export { findItem };
