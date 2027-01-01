// What a raid leaves behind (core): the body between two raids, the clinic, repairs and insurance. Pure data logic, no DOM.
//   p.body     null (well) or { hp: { part: 0..1 }, frac: [parts], w, e, at (ms) } as raid/body.js saveBody writes it
//   p.flags.ins  true: insure the equipped gear at every start; p.inRaid.ins: uids insured in the running raid
//   p.returns  [{ round, items }]  insured gear on its way back; it can be collected once `round` is reached or the next raid is over
import { fmt } from '../core/util.js';
import { def, itemValue, newItem, wear, WEAR_MAX } from './itemutil.js';
import { allItems, autoPlace, removeItem } from './inventory.js';
import { raidPerks, moduleLevel } from './hideout.js';
import { shopRound, addTrust } from './shop.js';
import { dexNote, setPerk } from './dex.js';
import { FIELD_SLOTS } from './gun.js';
import { NO_SKILLS, SKILLS, skillOf, skillSet, study } from './skills.js';
import { storyPerk } from './campaign.js';
import { applyUse, BODY, BODY_HP, embody, GONE, PARTS, saveBody } from '../raid/body.js';

// ------------------------------------------------------------------ the body between raids
/** Less water or energy than this does not last for ten minutes outside: the hub says so, and whoever has no money gets a meal. */
export const LOW = 50;
/** per minute: hp share of every part (a destroyed one: `broken` times that until it moves again at GONE); water and energy up to `meal`; frac: minutes until a bone holds */
export const REST = { hp: 0.03, broken: 0.5, food: 3, meal: 70, frac: 25, perLevel: 0.5 };

const restRate = (p) => (1 + REST.perLevel * moduleLevel(p, 'med')) * (1 + setPerk(p, 'rest') / 100);
/** Minutes of rest until a part moves again, its share after `min` minutes, minutes until it is whole. */
const numb = (v) => Math.max(0, GONE - v) / (REST.hp * REST.broken);
const rested = (v, min) => Math.min(1, min < numb(v) ? v + REST.hp * REST.broken * min : Math.max(v, GONE) + REST.hp * (min - numb(v)));
const whole = (v) => numb(v) + (1 - Math.max(v, GONE)) / REST.hp;
const well = (b) => !b.frac.length && PARTS.every((k) => b.hp[k] >= 0.995) && b.w >= REST.meal && b.e >= REST.meal;

/** The body at this moment: rested since it was saved. null = nothing wrong. Does not change the profile. */
export function bodyNow(p, now = Date.now()) {
  const s = p.body;
  if (!s || !s.hp) return null;
  const min = Math.max(0, Math.min(1e5, (now - (s.at || now)) / 60000)) * restRate(p);
  const b = { hp: {}, frac: min >= REST.frac - (s.fr || 0) ? [] : (s.frac || []).slice(), w: Math.max(s.w, Math.min(REST.meal, s.w + REST.food * min)), e: Math.max(s.e, Math.min(REST.meal, s.e + REST.food * min)), fr: (s.fr || 0) + min, at: now };
  for (const k of PARTS) b.hp[k] = rested(s.hp[k] ?? 1, min);
  return well(b) ? null : b;
}
/** Write the rested body into the profile (before anything else changes it, and when a raid starts). */
export function settleBody(p, now = Date.now()) { p.body = bodyNow(p, now); return p.body; }
/** Before the door closes Nagi looks him over, for whom she does that (story): no part below her share, neither thirst nor hunger. Bones stay as they are. */
export function firstAid(p) {
  const least = storyPerk(p, 'aid'), b = p.body;
  if (!least || !b || !b.hp) return;
  for (const k of PARTS) b.hp[k] = Math.max(b.hp[k] ?? 1, least / 100);
  b.w = Math.max(b.w, least); b.e = Math.max(b.e, least);
}

/** How the runner is: { hp, max (points without bonus), share, worst: 'ok'|'light'|'bad', label, parts: [{ id, name, share, frac, gone }], w, e, minutes until the wounds are healed } */
export function bodyReport(p, now = Date.now()) {
  const b = bodyNow(p, now);
  const parts = PARTS.map((id) => ({ id, name: BODY[id].name, share: b ? b.hp[id] : 1, frac: !!b && b.frac.includes(id), gone: !!b && b.hp[id] < GONE }));
  let hp = 0, low = 1;
  for (const q of parts) { hp += q.share * BODY[q.id].hp; low = Math.min(low, q.share); }
  const share = hp / BODY_HP, bones = parts.some((q) => q.frac), gone = parts.some((q) => q.gone);
  const worst = gone || bones || share < 0.5 || low < 0.25 ? 'bad' : share < 0.93 ? 'light' : 'ok';
  const rate = restRate(p);
  const minutes = Math.ceil(Math.max(whole(low), bones ? REST.frac - (b.fr || 0) : 0) / rate - 1e-6);
  return { hp: Math.round(hp), max: BODY_HP, share, worst, label: { ok: '良好', light: '軽傷', bad: '重傷' }[worst], parts, w: Math.round(b ? b.w : 100), e: Math.round(b ? b.e : 100), minutes: worst === 'ok' ? 0 : minutes };
}

/** Take a medicine or eat something in the hub, from wherever it lies (`grid`). Returns { ok, msg, did }. */
export function useAtHome(p, it, grid) {
  const d = def(it);
  if (!d.use) return { ok: false, msg: '' };
  const b = settleBody(p);
  const a = { stamina: 100, bleed: 0, sk: skillSet(p) };
  embody(a, b, raidPerks(p).hpBonus);
  const before = JSON.stringify(saveBody(a.body));
  applyUse(a, { ...d.use, b: [], a: [] });
  const after = saveBody(a.body);
  if (JSON.stringify(after) === before) return { ok: false, msg: 'いまは必要ない' };
  if (b) for (const k of PARTS) after.hp[k] = after.hp[k] || b.hp[k];      // a part that does not move yet keeps the rest it had
  p.body = { ...after, fr: b ? b.fr : 0, at: Date.now() };
  if (well(p.body)) p.body = null;
  if (d.uses > 1 && (it.q ?? d.uses) > 1) it.q = (it.q ?? d.uses) - 1;
  else if (it.n > 1) it.n--;
  else removeItem(grid, it);
  return { ok: true, msg: d.name + 'を使った' };
}

/** Read a handbook in the hub, from wherever it lies (`grid`): it teaches its skill and is used up. Returns { ok, msg }. */
export function readBook(p, it, grid) {
  const t = def(it).teach, r = t && study(p, t);
  if (!r) return { ok: false, msg: t ? 'この本から教わることは、もうない' : '' };
  if (it.n > 1) it.n--;
  else removeItem(grid, it);
  const n = SKILLS[r.id].n;
  return { ok: true, msg: '読み終えた。' + (r.lv1 > r.lv0 ? n + 'が Lv ' + r.lv1 + ' になった' : n + 'の伸び +' + r.gain) };
}

// ------------------------------------------------------------------ clinic (ナギ)
const CLINIC = { hp: 14, frac: 1000, gone: 1500, meal: 6, poor: 6000 };

/** Price list of a full treatment: { rows: [{ label, cr }], cr, free (she treats people without money, up to a point) } or null (nothing to do). */
export function clinicOffer(p, now = Date.now()) {
  const b = bodyNow(p, now);
  if (!b) return null;
  const rows = [];
  let lack = 0, gone = 0;
  for (const k of PARTS) { lack += (1 - b.hp[k]) * BODY[k].hp; if (b.hp[k] < GONE) gone++; }
  if (lack >= 1) rows.push({ label: '手当て（HP +' + Math.round(lack) + '）', cr: Math.round(lack * CLINIC.hp / 10) * 10 });
  if (gone) rows.push({ label: '手術（' + gone + 'か所）', cr: gone * CLINIC.gone });
  if (b.frac.length) rows.push({ label: '骨折の固定（' + b.frac.length + 'か所）', cr: b.frac.length * CLINIC.frac });
  const meal = Math.max(0, 100 - b.w) + Math.max(0, 100 - b.e);
  if (meal >= 1) rows.push({ label: '水と食事', cr: Math.round(meal * CLINIC.meal / 10) * 10 });
  const less = setPerk(p, 'care') + storyPerk(p, 'care');
  if (less) for (const r of rows) r.cr = Math.round(r.cr * (1 - less / 100) / 10) * 10;
  const cr = rows.reduce((s, r) => s + r.cr, 0);
  const rep = bodyReport(p, now);
  return cr ? { rows, cr, free: p.credits < Math.max(CLINIC.poor, cr) && p.credits < CLINIC.poor * 2 && (rep.worst === 'bad' || rep.w < LOW || rep.e < LOW) } : null;
}
/** How he will be when the door closes behind him: with the first aid of the story, if he has it. */
export function setOutReport(p, now = Date.now()) {
  const q = { ...p, body: bodyNow(p, now) };
  firstAid(q);
  return bodyReport(q, now);
}
/** Pay for the full treatment, or take the free one (bones set, every part at least 55 %, a meal). */
export function treat(p, free = false) {
  const o = clinicOffer(p);
  if (!o) return { ok: false, msg: 'どこも悪くない' };
  if (free) {
    if (!o.free) return { ok: false, msg: '' };
    const b = settleBody(p);
    p.body = { hp: Object.fromEntries(PARTS.map((k) => [k, Math.max(0.55, b.hp[k])])), frac: [], w: Math.max(60, b.w), e: Math.max(60, b.e), fr: 0, at: Date.now() };
    return { ok: true, msg: 'ナギは代金を取らずに手当てしてくれた' };
  }
  if (p.credits < o.cr) return { ok: false, msg: 'クレジットが足りない' };
  p.credits -= o.cr;
  p.body = null;
  return { ok: true, cr: o.cr, trust: addTrust(p, 'nagi', o.cr), msg: '治療を受けた（−' + fmt(o.cr) + ' CR）' };
}

/** After a raid. state: 'extracted' keeps the wounds, 'dead' and 'mia' bring the runner home battered. */
export function bodyAfterRaid(p, state, body, now = Date.now()) {
  if (state === 'extracted') p.body = body && body.hp ? { ...body, fr: 0, at: now } : null;
  else {
    const v = state === 'dead' ? 0.35 : 0.5;
    p.body = { hp: Object.fromEntries(PARTS.map((k) => [k, v])), frac: [], w: 45, e: 45, fr: 0, at: now };
  }
  if (p.body && well(p.body)) p.body = null;
  return p.body;
}

// ------------------------------------------------------------------ repairs
/** What mending does to the material: loss (share of the mended points that never come back) and price factor. */
export const MAT_CARE = {
  aramid: { name: '繊維・革', loss: 0.1, cr: 0.9 }, poly: { name: '樹脂・ゴム', loss: 0.08, cr: 0.9 }, steel: { name: '鋼', loss: 0.04, cr: 0.8 }, alu: { name: '非鉄金属', loss: 0.07, cr: 0.9 },
  ceramic: { name: 'セラミック', loss: 0.2, cr: 1.15 }, titan: { name: 'チタン', loss: 0.06, cr: 1.2 }, comp: { name: '複合材', loss: 0.09, cr: 1.1 }, gun: { name: '銃', loss: 0.05, cr: 1 },
};
const matOf = (it) => MAT_CARE[def(it).type === 'weapon' ? 'gun' : def(it).mat] || MAT_CARE.aramid;
/** Who mends it: ヨイチ guns, カンナ armour. null: it does not wear. */
export function mender(it) { return !wear(it)[2] ? null : def(it).type === 'weapon' ? 'yoichi' : 'kanna'; }

/** A full repair at the trader for the profile: { by, cr, d, m (condition and maximum afterwards), loss } or null (nothing to mend). */
export function repairOffer(it, p = null) {
  const [now, top, max] = wear(it), by = mender(it);
  if (!by || it.issued || top - now < 1) return null;
  const mat = matOf(it), miss = top - now;
  const m = Math.max(now, Math.round((top - miss * mat.loss * (1 + skillOf(p, 'craft', 'loss'))) * 10) / 10);
  if (m - now < 0.5) return null;
  return { by, cr: Math.max(80, Math.round((def(it).value || 0) * miss / max * 0.42 * mat.cr * (1 - (p ? setPerk(p, 'fix') + storyPerk(p, 'fee') : 0) / 100) / 10) * 10), d: m, m, loss: Math.round((top - m) * 10) / 10, max };
}
export function repair(p, it) {
  const o = repairOffer(it, p);
  if (!o) return { ok: false, msg: '直すところはない' };
  if (p.credits < o.cr) return { ok: false, msg: 'クレジットが足りない' };
  p.credits -= o.cr;
  setWear(it, o.d, o.m);
  return { ok: true, cr: o.cr, trust: addTrust(p, o.by, o.cr), msg: def(it).name + 'を直した（−' + fmt(o.cr) + ' CR）' };
}
function setWear(it, d, m) {
  const max = wear(it)[2], gun = def(it).type === 'weapon';
  it.d = Math.min(d, m); it.m = m;
  if (m >= max) { delete it.m; if (gun && it.d >= WEAR_MAX) delete it.d; }
}
/** Can this tool mend that thing? */
export function toolFits(tool, it) {
  const t = def(tool), kind = def(it).type === 'weapon' ? 'gun' : 'armor';
  return t.fix === kind && mender(it) !== null && wear(it)[1] - wear(it)[0] >= 1;
}
const SPARE = 0.3;   // how often a master of 手仕事 gets by without using up his tool
/**
 * One use of a tool on a gun or a piece of armour: `amt` points back, the maximum sinks by `loss` % of them. sk: the skills of whoever
 * does it (skillSet), luck: where his luck comes from. Returns { ok, msg, kept (the tool was not used up) }.
 */
export function mendWith(tool, it, grid, sk = NO_SKILLS, luck = Math.random) {
  if (!toolFits(tool, it)) return { ok: false, msg: '直すところはない' };
  const t = def(tool), [now, top, max] = wear(it), mat = matOf(it);
  const gain = Math.min(t.amt * max / 100, top - now), m = Math.max(now + 0.5, top - gain * ((t.loss || 0) / 100 + mat.loss * 0.6) * (1 + sk.craft.loss));
  setWear(it, Math.min(m, now + gain), Math.round(m * 10) / 10);
  if (sk.craft.top && luck() < SPARE) return { ok: true, kept: true, msg: def(it).name + 'の手入れをした。道具は減らなかった' };
  if (t.uses > 1 && (tool.q ?? t.uses) > 1) tool.q = (tool.q ?? t.uses) - 1; else removeItem(grid, tool);
  return { ok: true, msg: def(it).name + 'の手入れをした' };
}

// ------------------------------------------------------------------ insurance (ミナト)
const GEAR = ['primary', 'secondary', 'armor', 'helmet', 'aux', 'rig', 'backpack'];
/** Chance that insured gear comes back, by rarity: what is worth much finds another owner. */
export const RETURN_CHANCE = [0.85, 0.8, 0.75, 0.6, 0.4, 0, 0];
const comesBack = (p, it) => { const c = RETURN_CHANCE[(def(it).rarity || 1) - 1]; return c ? Math.min(0.95, c + setPerk(p, 'ins') / 100) : 0; };
const bare = (it) => itemValue({ ...it, g: undefined, ld: undefined });
/** Gear that can be insured: [{ slot, it, cr, chance }] */
export function insurable(p) {
  return GEAR.map((slot) => ({ slot, it: p.loadout[slot] })).filter((e) => e.it && !e.it.issued && comesBack(p, e.it) > 0)
    .map((e) => ({ ...e, cr: Math.max(40, Math.round(bare(e.it) * 0.09 * (1 - storyPerk(p, 'ins') / 100) / 10) * 10), chance: comesBack(p, e.it) }));
}
export const insuranceCost = (p) => insurable(p).reduce((s, e) => s + e.cr, 0);
/** At the start of a raid, when the player wants it (p.flags.ins) and can pay: the uids that are insured. */
export function payInsurance(p) {
  const cr = insuranceCost(p);
  if (!p.flags.ins || !cr || p.credits < cr) return { cr: 0, ins: [] };
  p.credits -= cr;
  addTrust(p, 'minato', cr);
  return { cr, ins: insurable(p).map((e) => e.it.u) };
}
/**
 * After a raid: insured gear the player no longer has is looked for. Returns what will come back.
 * guns: { uid: parts } what sat on the guns in the end (Raid.result.guns). A part that was taken off on the way, or changed for another
 * one, does not come back with the gun: it may lie in the pouch. Where nothing is known, that goes for all that can be taken off in a raid.
 */
export function claimInsurance(p, ins, before, after, rng, guns = {}) {
  if (!ins || !ins.length || !before) return [];
  const left = new Set(after ? GEAR.map((k) => after[k]).filter(Boolean).map((it) => it.u) : []);
  if (after) for (const it of allItems([after.pockets, after.pouch, after.rig && after.rig.g, after.backpack && after.backpack.g].filter(Boolean))) left.add(it.u);
  for (const it of allItems([p.stash])) left.add(it.u);
  for (const r of p.returns || []) for (const it of r.items) left.add(it.u);
  const items = [];
  for (const k of GEAR) {
    const it = before[k];
    if (!it || !ins.includes(it.u) || left.has(it.u) || !rng.chance(comesBack(p, it))) continue;
    const on = guns[it.u], parts = {};
    for (const s in it.p || {}) if (on ? on[s] === it.p[s] : !FIELD_SLOTS.includes(s)) parts[s] = it.p[s];
    const back = newItem(it.id, { d: it.d, m: it.m, p: parts });
    const [now, , max] = wear(back);
    if (max) back.d = Math.max(1, Math.round(now * rng.range(0.7, 1)));       // it has been lying in the fog
    items.push(back);
  }
  if (items.length) (p.returns || (p.returns = [])).push({ round: shopRound(p) + (storyPerk(p, 'fast') ? 0 : 1), items });
  return items;
}
/**
 * 夜明けの方舟 (home=1 in js/data/cat/dawn.js): the raid is lost, and the bag he still wore comes home by itself, with nothing in it. Only the
 * very bag that went out with him (`before`: the kit as it was), and only if it is not there already: so there is never a second one, whatever
 * ended the raid. Into the stash; where that has no room, to Minato's desk. Returns { id, desk } or null.
 */
export function bagHome(p, before, worn) {
  const it = before && before.backpack;
  if (!it || !def(it).home || worn?.u !== it.u || [p.stash, ...(p.returns || [])].some((g) => g.items.some((e) => (e.it || e).u === it.u))) return null;
  const bag = { ...it, g: { ...it.g, items: [] } }, desk = !autoPlace(p.stash, bag);
  if (desk) (p.returns || (p.returns = [])).push({ round: shopRound(p), items: [bag] });
  return { id: it.id, desk };
}
/** What waits with Minato was insured, or has come by itself: a line that is true for these. */
export const backTitle = (items) => (items.some((it) => def(it).home) ? 'ミナトに届いた装備' : '保険で戻った装備');
/** A raid is over, however short it was: what was on its way before it is with Minato now. */
export function returnsArrive(p) { const now = shopRound(p); for (const r of p.returns || []) r.round = Math.min(r.round, now); }
/** Insured gear that has arrived: [items]; waiting: how many are still on the way. */
export function returnsReady(p) {
  const now = shopRound(p), all = p.returns || [];
  return { items: all.filter((r) => r.round <= now).flatMap((r) => r.items), waiting: all.filter((r) => r.round > now).reduce((n, r) => n + r.items.length, 0) };
}
/** Move what has arrived into the stash; what finds no room stays with Minato. */
export function collectReturns(p) {
  const now = shopRound(p), own = returnsReady(p).items.some((it) => def(it).home);
  let n = 0, left = 0;
  for (const r of p.returns || []) {
    if (r.round > now) continue;
    r.items = r.items.filter((it) => { if (autoPlace(p.stash, it)) { n++; return false; } left++; return true; });
  }
  p.returns = (p.returns || []).filter((r) => r.items.length);
  dexNote(p, [p.stash]);
  return { ok: n > 0, n, left, msg: n ? (own ? '届いていた' : '保険で戻った') + n + '点を倉庫へ入れた' + (left ? '（' + left + '点は空き待ち）' : '') : left ? '倉庫に空きがない' : '' };
}

export function mendCare(p, mendItem) {
  const b = p.body;
  if (b && typeof b === 'object' && b.hp && typeof b.hp === 'object') {
    const num = (v, d) => (Number.isFinite(v) ? v : d);
    p.body = { hp: Object.fromEntries(PARTS.map((k) => [k, Math.max(0, Math.min(1, num(b.hp[k], 1)))])), frac: Array.isArray(b.frac) ? b.frac.filter((k) => BODY[k]) : [], w: num(b.w, 100), e: num(b.e, 100), fr: num(b.fr, 0),
      at: Math.min(num(b.at, Date.now()), Date.now()) };   // written by a clock that was ahead: the rest counts from now on, not in hours or years
  } else p.body = null;
  p.returns = (Array.isArray(p.returns) ? p.returns : []).filter((r) => r && Array.isArray(r.items) && Number.isFinite(r.round)).map((r) => ({ round: r.round, items: r.items.filter(mendItem) }));
}
