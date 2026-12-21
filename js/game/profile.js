// Profile, economy, tasks and raid bookkeeping (core). Pure data logic — no DOM.
import { ECON, XP, GRIDS } from '../config.js';
import { newItem, def, itemValue } from './itemutil.js';
import { makeGrid, autoPlace, removeItem, allItems, takeItems, countItem, findItem } from './inventory.js';
import { BROKER } from '../data/traders.js';
import { TASKS } from '../data/tasks.js';

export const PROFILE_VERSION = 1;
export const SLOTS = ['primary', 'secondary', 'helmet', 'armor', 'rig', 'backpack'];
export const SLOT_NAMES = { primary: 'メイン武器', secondary: 'サブ武器', helmet: 'ヘルメット', armor: 'アーマー', rig: 'リグ', backpack: 'バックパック', pockets: 'ポケット', pouch: 'セーフポーチ' };

export function emptyLoadout(pouch = null) {
  return { primary: null, secondary: null, armor: null, helmet: null, rig: null, backpack: null,
    pockets: makeGrid(GRIDS.pockets[0], GRIDS.pockets[1], 'pockets'), pouch: pouch || makeGrid(GRIDS.pouch[0], GRIDS.pouch[1], 'pouch') };
}

export function defaultSettings() {
  return { vol: 0.8, sfx: 1, amb: 0.7, music: 0.6, haptics: true, aimAssist: true, leftHanded: false, quality: 'med', showFps: false, voice: false,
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
    settings: defaultSettings(), flags: { tutorial: true, freeKitAt: 0 }, inRaid: null,
    fresh: true, // untouched starter profile: a cloud save always wins over it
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
  if (!p.loadout || !p.loadout.pockets) p.loadout = emptyLoadout();
  if (!p.loadout.pouch) p.loadout.pouch = makeGrid(GRIDS.pouch[0], GRIDS.pouch[1], 'pouch');
  if (!p.stash || !p.stash.items) p.stash = makeGrid(GRIDS.stash[0], GRIDS.stash[1], 'stash');
  p.stash.k = 'stash'; p.loadout.pockets.k = 'pockets'; p.loadout.pouch.k = 'pouch';
  for (const k of ['rig', 'backpack']) { const it = p.loadout[k]; if (it && it.g) it.g.k = k === 'rig' ? 'rig' : 'bp'; }
  p.level = levelFor(p.xp || 0);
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
export function sellPrice(it) { return Math.round(itemValue(it) * (BROKER.sellMul || ECON.sellMul)); }

/** Trader offers available to the profile (with prices). */
export function offersFor(p) {
  return (BROKER.offers || []).map((o) => {
    const d = def(o.id);
    const n = o.n || (d.stack ? Math.min(d.stack, 30) : 1);
    return { ...o, n, def: d, price: buyPrice(o.id, n), locked: (o.minLevel || 1) > p.level };
  });
}

/** Buy an offer into the stash (all-or-nothing). Returns { ok, msg }. */
export function buy(p, offer, packs = 1) {
  if (!offer || !Number.isFinite(offer.price) || offer.price < 0 || !(offer.n >= 1) || !(packs >= 1)) return { ok: false, msg: 'この品は買えない' };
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
  const price = sellPrice(it);
  if (typeof grid === 'string') { if (p.loadout[grid] !== it) return { ok: false, msg: '' }; p.loadout[grid] = null; }
  else if (!removeItem(grid, it)) return { ok: false, msg: '' };
  p.credits += price;
  p.stats.totalEarned = (p.stats.totalEarned || 0) + price;
  return { ok: true, msg: def(it).name + ' を ' + price.toLocaleString('ja-JP') + ' CR で売却', price };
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
export function canClaimFreeKit(p) { return !hasAnyWeapon(p); }

/** Give the free issue kit (pistol + 30 rounds + bandage). */
export function claimFreeKit(p) {
  if (!canClaimFreeKit(p)) return { ok: false, msg: '武器を持っている間は受け取れない' };
  const gun = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 15 } });
  if (!p.loadout.secondary) p.loadout.secondary = gun; else if (!autoPlace(p.stash, gun)) return { ok: false, msg: '倉庫に空きがない' };
  giveItems(p.stash, 'a9_fmj', 30);
  giveItems(p.stash, 'bandage', 1);
  p.flags.freeKitAt = Date.now();
  return { ok: true, msg: '支給品を受け取った（ハウンド P9・9mm弾・包帯）' };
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
export function taskDef(id) { return TASKS.find((t) => t.id === id); }

/** Unlock tasks whose requirements are met. Returns ids that became active. */
export function refreshTasks(p) {
  const became = [];
  p.tasks = p.tasks || {};
  for (const t of TASKS) {
    const s = p.tasks[t.id] || (p.tasks[t.id] = { state: 'locked', progress: 0 });
    if (s.state !== 'locked') continue;
    const reqOk = (t.requires || []).every((r) => p.tasks[r] && p.tasks[r].state === 'claimed');
    if (reqOk && (t.minLevel || 1) <= p.level) { s.state = 'active'; became.push(t.id); }
  }
  return became;
}

function progressTask(p, t, amount, out) {
  const s = p.tasks[t.id];
  if (!s || s.state !== 'active') return;
  s.progress = Math.min(t.goal.n || 1, (s.progress || 0) + amount);
  if (s.progress >= (t.goal.n || 1)) { s.state = 'done'; out.push(t.id); }
}

/** Hand over items from the stash for a handover task. */
export function handover(p, taskId) {
  const t = taskDef(taskId);
  const s = p.tasks[taskId];
  if (!t || !s || s.state !== 'active' || t.goal.type !== 'handover') return { ok: false, msg: '' };
  const need = (t.goal.n || 1) - (s.progress || 0);
  const have = countItem([p.stash], t.goal.item);
  if (have <= 0) return { ok: false, msg: def(t.goal.item).name + ' が倉庫にない' };
  const got = takeItems([p.stash], t.goal.item, Math.min(need, have));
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
  // items first so a full stash doesn't eat rewards
  for (const [id, n] of r.items || []) {
    const left = giveItems(p.stash, id, n, def(id).type === 'weapon' ? {} : {});
    if (left > 0) return { ok: false, msg: '倉庫に空きを作ってから受け取って' };
  }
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

/** If the page reloaded mid-raid, give the pre-raid loadout back. Returns true if recovered. */
export function recoverInterruptedRaid(p) {
  if (!p.inRaid) return false;
  if (p.inRaid.backup) p.loadout = p.inRaid.backup;
  if (typeof p.inRaid.credits === 'number') p.credits = p.inRaid.credits;
  p.stats.raids = Math.max(0, p.stats.raids - 1);
  p.inRaid = null;
  migrate(p);
  return true;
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
 * Returns { levelUps, tasksDone: [ids], xp }.
 */
export function applyRaidResult(p, result) {
  const done = [];
  const backup = p.inRaid && p.inRaid.backup;
  p.inRaid = null;
  let shielded = false;
  const k = result.kills || {};
  for (const f of Object.keys(k)) p.stats.kills[f] = (p.stats.kills[f] || 0) + k[f];
  if (result.state === 'extracted') {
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
  for (const t of TASKS) {
    const s = p.tasks[t.id];
    if (!s || s.state !== 'active') continue;
    const g = t.goal;
    switch (g.type) {
      case 'kill': if (k[g.faction]) progressTask(p, t, k[g.faction], done); break;
      case 'extract': if (result.state === 'extracted') progressTask(p, t, 1, done); break;
      case 'extract_via': if (result.state === 'extracted' && result.exId === g.extract) progressTask(p, t, 1, done); break;
      case 'switch': if ((result.switches || []).includes(g.switch)) progressTask(p, t, 1, done); break;
      case 'loot_value': if (result.state === 'extracted' && (result.lootValue || 0) >= (g.n || 0)) { s.progress = g.n; s.state = 'done'; done.push(t.id); } break;
    }
  }
  const levelUps = addXp(p, result.xp || 0);
  refreshTasks(p);
  return { levelUps, tasksDone: done, xp: result.xp || 0, protected: shielded };
}

/** Is the loadout ready to deploy? Returns a warning string or ''. */
export function deployWarning(p) {
  const lo = p.loadout;
  if (!lo.primary && !lo.secondary) return '武器を装備していない';
  const ws = [lo.primary, lo.secondary].filter(Boolean);
  const grids = [lo.pockets, lo.pouch, lo.rig && lo.rig.g, lo.backpack && lo.backpack.g].filter(Boolean);
  const anyAmmo = ws.some((w) => (w.ld && w.ld.n > 0) || allItems(grids).some((it) => def(it).type === 'ammo' && def(it).caliber === def(w).caliber));
  if (!anyAmmo) return '弾薬を持っていない';
  return '';
}

export { findItem };
