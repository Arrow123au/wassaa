// The runner's body (core): seven parts with hit points of their own, bleeding, fractures, pain, water and energy, and the
// effects of medicine. Only the player has one; enemies keep a single pool of hit points (actor.js). No DOM access.
// p.hp / p.maxHp of the player are the sums over the parts, so everything that only wants to know "how badly hurt" still works.
import { clamp } from '../core/util.js';
import { emit } from '../core/events.js';
import { NO_SKILLS, skilledUse } from '../game/skills.js';

/** hp: hit points · hit: share of the shots that land there · vital: at 0 the runner dies */
export const BODY = {
  head:  { name: '頭',   hp: 30, hit: 0.075, vital: true },
  chest: { name: '胸',   hp: 68, hit: 0.335, vital: true },
  belly: { name: '腹',   hp: 50, hit: 0.2 },
  armL:  { name: '左腕', hp: 36, hit: 0.085, limb: 'arm' },
  armR:  { name: '右腕', hp: 36, hit: 0.085, limb: 'arm' },
  legL:  { name: '左脚', hp: 40, hit: 0.11, limb: 'leg' },
  legR:  { name: '右脚', hp: 40, hit: 0.11, limb: 'leg' },
};
export const PARTS = Object.keys(BODY);
export const BODY_HP = PARTS.reduce((s, k) => s + BODY[k].hp, 0);

/** What wounds do. Times in seconds, rates per second. */
export const WOUND = {
  light: { dps: 0.3, chance: 0.32, stop: 100 },    // a light bleeding clots after a while
  heavy: { dps: 1.1, per: 400 },                   // a heavy one does not; chance = damage / per
  fracture: { per: 170 },                          // chance = damage / per, arms and legs only
  overflow: 0.7,                                   // of the damage to a destroyed part goes to the others
  drain: 0.6,                                      // ... and of its bleeding
  limb: 0.9, blunt: 0.22, scar: 0.75, scarTop: 0.9, // surgery brings a part back with so much of its maximum (scarTop: by a master of 手当て)
  water: 0.085, energy: 0.07, sprint: 1.7,         // ten minutes cost about 50 water and 40 energy, a raid of fifteen 77 and 63
  starve: 0.5,                                     // damage while water or energy is at 0
  rest: 0.08, restFrom: 65,                        // slow recovery while both are above restFrom and nothing bleeds
};

/** What a drug or a meal changes, worded so that plus is good and minus is bad. */
const FX_NAMES = { stam: '息の戻り', run: '足の速さ', aim: '狙い', carry: '持てる重さ', reg: '回復', res: '防護', hear: '聞こえ', sight: '見通し', nv: '夜の見通し', fog: '霧への備え', search: '手際', quiet: '忍び足', thirst: '水もち', hunger: '腹もち',
  med: '手当ての早さ', blast: '爆風への備え', clot: '血止まり', swap: '持ち替え', toss: '投げる力',
  rain: '雨の忍び足', metal: '鉄板の忍び足', mist: '霧隠れ', first: '初弾の守り', still: '構えの据わり', grit: '土壇場の足', jam: '銃の機嫌', plate: '防具の持ち', pry: '錠前の手', purse: '小銭運', way: '出口の勘', learn: '覚え' };
export { FX_NAMES };
/** Effects that only clothes and お守り have: no medicine, and no share in the sums of every frame. They are read from Actor.worn, which changes with the kit. */
export const WORN_ONLY = ['rain', 'metal', 'mist', 'first', 'still', 'grit', 'jam', 'plate', 'pry', 'purse', 'way', 'learn'];
/** What they mean, for the card. */
export const FX_SAY = {
  rain: '雨の日だけ、足音が小さくなる', metal: '鉄の床だけ、足音が小さくなる', mist: '敵が気づくのが遅れる。濃霧の日は丸ごと、ほかの日は半分だけ効く', first: 'レイドで最初に受ける弾を軽くする',
  still: '足を止めて撃つと、弾が散りにくい', grit: 'HPが4分の1を切ってから、足が速くなる', jam: '弾詰まりが起こりにくい', plate: '着ている防具が傷みにくい', pry: '錠を外すのも、こじ開けるのも早い',
  purse: '箱を調べ終えたとき、隠してあった小銭が見つかることがある', way: '開くか分からない脱出地点の答えが、離れていても分かる', learn: 'レイドで得るXPが増える',
};
/** So much of an effect counts at most, whatever drugs, gear and collections add up to: { effect: [worst, best] } in %. */
export const FX_CAP = { run: [-35, 22], aim: [-60, 40], quiet: [-50, 60], res: [-50, 45], med: [-50, 60], blast: [-50, 75], clot: [-60, 70], swap: [-50, 60], toss: [-40, 50],
  rain: [-50, 50], metal: [0, 60], mist: [0, 45], first: [-50, 60], still: [-30, 30], grit: [-25, 30], jam: [-100, 60], plate: [-50, 45], pry: [-50, 50], purse: [0, 8], way: [0, 120], learn: [-20, 15] };
/** One step of an effect that a player notices (tools/balance.mjs, the arrows in the bag). */
export const FX_STEP = { reg: 2, carry: 4, run: 3, aim: 6, res: 5, hear: 8, sight: 5, stam: 12, quiet: 10, search: 10, fog: 15, thirst: 12, hunger: 12, med: 12, blast: 18, clot: 18, swap: 12, toss: 10, nv: 9,
  rain: 20, metal: 20, mist: 16, first: 24, still: 8, grit: 14, jam: 25, plate: 14, pry: 15, purse: 3, way: 35, learn: 4 };

/** Between two raids a destroyed part stays useless until it has rested to this share of its hit points (game/care.js). */
export const GONE = 0.05;

/**
 * A body at full strength, or as it was left by the last raid.
 * @param {object} [saved] profile.body: { hp: {part: n}, frac: [parts], w, e }
 * @param {number} [bonus] extra hit points in %
 */
export function makeBody(saved, bonus = 0) {
  const b = { hp: {}, max: {}, light: {}, heavy: {}, frac: {}, water: 100, energy: 100, pk: 0, fx: [], painT: 0, sk: NO_SKILLS };   // sk: what its owner has learned (embody)
  for (const k of PARTS) {
    b.max[k] = Math.round(BODY[k].hp * (1 + bonus / 100));
    const v = saved && saved.hp ? saved.hp[k] : null;
    b.hp[k] = Number.isFinite(v) ? clamp(v < GONE ? 0 : v * b.max[k], BODY[k].vital ? 5 : 0, b.max[k]) : b.max[k];
  }
  if (saved) {
    for (const k of saved.frac || []) if (BODY[k] && BODY[k].limb) b.frac[k] = 1;
    if (Number.isFinite(saved.w)) b.water = clamp(saved.w, 0, 100);
    if (Number.isFinite(saved.e)) b.energy = clamp(saved.e, 0, 100);
  }
  return b;
}

/** What the profile keeps of a body: shares of the maximum (0..1), so that a better 医務室 never hurts anybody. Only a destroyed part is below GONE. */
export function saveBody(b) {
  const hp = {};
  for (const k of PARTS) hp[k] = destroyed(b, k) ? 0 : Math.round(clamp(b.hp[k] / BODY[k].hp, GONE, 1) * 1000) / 1000;
  return { hp, frac: PARTS.filter((k) => b.frac[k]), w: Math.round(b.water), e: Math.round(b.energy) };
}

/** Give an actor a body: hp and maxHp become views of the parts (setting them scales all parts alike). */
export function embody(a, saved, bonus) {
  const b = a.body = makeBody(saved, bonus);
  if (a.sk) b.sk = a.sk;
  const sum = (o) => { let s = 0; for (const k of PARTS) s += o[k]; return s; };
  Object.defineProperty(a, 'maxHp', { configurable: true, enumerable: true, get: () => sum(b.max), set: (v) => { const f = v / sum(b.max); for (const k of PARTS) b.max[k] *= f; } });
  Object.defineProperty(a, 'hp', {
    configurable: true, enumerable: true,
    get: () => sum(b.hp),
    set: (v) => {
      const now = sum(b.hp), goal = clamp(v, 0, sum(b.max));
      if (goal <= now) { const f = now > 0 ? goal / now : 0; for (const k of PARTS) b.hp[k] *= f; } else {
        const f = (goal - now) / Math.max(1e-6, sum(b.max) - now);   // up: every part gets the same share of what it lacks
        for (const k of PARTS) b.hp[k] += (b.max[k] - b.hp[k]) * f;
      }
    },
  });
  return b;
}

export const dead = (b) => b.hp.head <= 0.01 || b.hp.chest <= 0.01;
export const destroyed = (b, k) => b.hp[k] <= 0.01;
export const bleeds = (b) => { let n = 0; for (const k of PARTS) n += (b.light[k] ? 1 : 0) + (b.heavy[k] ? 1 : 0); return n; };
export const heavyBleeds = (b) => { let n = 0; for (const k of PARTS) n += b.heavy[k] ? 1 : 0; return n; };
/** Sum of an effect: b=, a= of medicine and food, the gear that is worn (b.gear) and the lasting bonuses of collections (b.base, both set by Actor). */
export function fx(b, id) {
  let v = ((b.base && b.base[id]) || 0) + ((b.gear && b.gear[id]) || 0);
  for (const f of b.fx) if (f.id === id && f.wait <= 0) v += f.v;
  return capped(id, v);
}
/** The sum of an effect, as far as it counts. */
export function capped(id, v) { const c = FX_CAP[id]; return c ? clamp(v, c[0], c[1]) : v; }

/** Take n hit points from a part; what a destroyed part cannot take goes on to the others (never to the head). */
export function hurt(b, k, n, share = WOUND.overflow) {
  const take = Math.min(b.hp[k], n);
  b.hp[k] -= take;
  let rest = (n - take) * share;
  if (b.hp[k] <= 0.01) { b.hp[k] = 0; delete b.light[k]; }
  if (rest <= 0 || BODY[k].vital) return take;
  const others = PARTS.filter((o) => o !== k && o !== 'head' && b.hp[o] > 0.01);
  const all = others.reduce((s, o) => s + b.hp[o], 0);
  if (all > 0) for (const o of others) { const v = Math.min(b.hp[o], rest * b.hp[o] / all); b.hp[o] -= v; if (b.hp[o] < 0.01) b.hp[o] = 0; }
  return take + rest;
}

/** Damage to the whole body (white tide, gas, hunger): every living part by its share. */
export function hurtAll(b, n) {
  let all = 0;
  for (const k of PARTS) all += b.hp[k];
  if (all > 0) for (const k of PARTS) b.hp[k] = Math.max(0, b.hp[k] - n * b.hp[k] / all);
}

/**
 * Which part does a shot hit? Pellets of one shot mostly stay together (last: { part, shot }). mark: how well the shooter aims, 1: head
 * twice and chest a third more often than their size, below 0: rather arms and legs (a.mark, set by ai.js).
 */
export function rollPart(rng, last, shot, mark = 0, opening = false) {
  if (last && shot != null && last.shot === shot && rng() < 0.55) return last.part;
  // The first burst can still wound and break bones. A high-calibre round finding the chest
  // before the player can reach cover would end the fight on the first hit.
  const head = opening ? 0 : BODY.head.hit * (1 + mark);
  const chest = opening ? 0 : BODY.chest.hit * (1 + (mark < 0 ? 0.7 : 0.35) * mark);
  const rest = (1 - head - chest) / (1 - BODY.head.hit - BODY.chest.hit);
  let r = rng();
  for (const k of PARTS) { r -= k === 'head' ? head : k === 'chest' ? chest : BODY[k].hit * rest; if (r < 0) return k; }
  return 'chest';
}

/** Open wounds after n points of damage went into part k. clot: how much less it bleeds, in %. */
export function wound(rng, b, k, n, frag = 0, clot = 0) {
  const out = {}, open = 1 - clot / 100;
  if (rng() < (n / WOUND.heavy.per + frag / 200) * open) { if (!b.heavy[k]) out.heavy = 1; b.heavy[k] = 1; } else if (rng() < (WOUND.light.chance + frag / 100) * open) { if (!b.light[k]) out.light = 1; b.light[k] = WOUND.light.stop; }
  if (BODY[k].limb && !b.frac[k] && rng() < n / WOUND.fracture.per) { b.frac[k] = 1; out.frac = 1; }
  return out;
}

/** Arms and legs that do not do their job: fractured or destroyed. */
const lame = (b, limb) => { let n = 0; for (const k of PARTS) if (BODY[k].limb === limb && (b.frac[k] || destroyed(b, k))) n++; return n; };

/**
 * How the state of the body shows: { speed, noSprint, spread, hands (reload, treatment and drawing take so much longer),
 * stam (recovery ×), pain 0..1, carry kg, hear, sight, quiet, search, res, fog, blast, clot, toss (in %); calm: spread without the wounds;
 * med, swap: how fast treatment and drawing go (×) }.
 */
export function condition(b) {
  const legs = lame(b, 'leg'), arms = lame(b, 'arm'), pk = b.pk > 0;
  const low = (b.water < 15 || b.energy < 15) && !b.sk.food.top;
  let pain = 0.45 * Math.min(2, legs + arms);
  if (destroyed(b, 'belly') || b.hp.chest < b.max.chest * 0.35 || b.hp.head < b.max.head * 0.5) pain += 0.35;
  pain = pk ? 0 : Math.min(1, pain);
  const calm = 1 - fx(b, 'aim') / 100;
  return {
    speed: (legs ? (pk ? 0.9 : 0.72) * (legs > 1 ? 0.85 : 1) : 1) * (1 + fx(b, 'run') / 100) * (low ? 0.93 : 1),
    noSprint: legs > 0 && !pk,
    spread: (arms ? (pk ? 1.1 : 1.32) * (arms > 1 ? 1.15 : 1) : 1) * (1 + pain * 0.18) * calm,
    hands: arms ? (pk ? 1.08 : 1.25) * (arms > 1 ? 1.15 : 1) : 1,
    stam: Math.max(0.2, (low ? 0.6 : 1) * (1 + fx(b, 'stam') / 100)),
    pain, legs, arms, carry: fx(b, 'carry'), hear: fx(b, 'hear'), sight: fx(b, 'sight'), nv: fx(b, 'nv'), quiet: fx(b, 'quiet'), search: fx(b, 'search'), res: fx(b, 'res'), fog: fx(b, 'fog'),
    calm, med: 1 + fx(b, 'med') / 100, swap: 1 + fx(b, 'swap') / 100, blast: fx(b, 'blast'), clot: fx(b, 'clot'), toss: fx(b, 'toss'),
  };
}

/** One step of time. Returns 'bleed' | 'starve' when the runner dies of it, else null. */
export function tickBody(a, dt) {
  const b = a.body, mul = (a.bleedMul ?? 1) * (1 - fx(b, 'clot') / 100);
  let cause = null;
  for (const k of PARTS) {
    if (b.light[k]) { hurt(b, k, WOUND.light.dps * mul * dt, WOUND.drain); b.light[k] -= dt; if (b.light[k] <= 0) delete b.light[k]; cause = 'bleed'; }
    if (b.heavy[k]) { hurt(b, k, WOUND.heavy.dps * mul * dt, WOUND.drain); cause = 'bleed'; }
  }
  const work = a.sprinting ? WOUND.sprint : 1, belly = destroyed(b, 'belly') ? 4 : 1;
  b.water = Math.max(0, b.water - WOUND.water * work * belly * (1 - clamp(fx(b, 'thirst'), -80, 80) / 100) * dt);
  b.energy = Math.max(0, b.energy - WOUND.energy * work * belly * (1 - clamp(fx(b, 'hunger'), -80, 80) / 100) * dt);
  if (b.water <= 0 || b.energy <= 0) { hurtAll(b, WOUND.starve * (b.water <= 0 && b.energy <= 0 ? 2 : 1) * dt); cause = cause || 'starve'; }
  if (b.pk > 0) b.pk = Math.max(0, b.pk - dt);
  for (let i = b.fx.length - 1; i >= 0; i--) { const f = b.fx[i]; if (f.wait > 0) f.wait -= dt; else if ((f.s -= dt) <= 0) b.fx.splice(i, 1); }
  let reg = fx(b, 'reg') / 60;
  if (!cause && b.water > WOUND.restFrom && b.energy > WOUND.restFrom) reg += WOUND.rest;
  if (reg > 0) mend(b, reg * dt); else if (reg < 0) hurtAll(b, -reg * dt);
  a.bleed = bleeds(b);
  return dead(b) ? cause || 'bleed' : null;
}

/** Healing goes to the part that is worst off (head and chest first when they are close). Destroyed parts need surgery. */
export function mend(b, n) {
  let left = n;
  for (let i = 0; i < 40 && left > 0.001; i++) {
    let worst = null, w = 1;
    for (const k of PARTS) {
      if (destroyed(b, k) || b.hp[k] >= b.max[k] - 0.01) continue;
      const r = (b.hp[k] / b.max[k]) * (BODY[k].vital ? 0.75 : 1);
      if (r < w) { w = r; worst = k; }
    }
    if (!worst) break;
    const v = Math.min(left, Math.max(0.01, n / 8), b.max[worst] - b.hp[worst]);
    b.hp[worst] += v; left -= v;
  }
  return n - left;
}

/** Hit points that medicine can bring back: a destroyed part is a matter for surgery. */
export const mendable = (b) => { let n = 0; for (const k of PARTS) if (!destroyed(b, k)) n += b.max[k] - b.hp[k]; return n; };

const worstOf = (b, set) => { let best = null, v = 2; for (const k of PARTS) if (set(k)) { const r = b.hp[k] / b.max[k] - (BODY[k].vital ? 0.3 : 0); if (r < v) { v = r; best = k; } } return best; };

/** Medicine and food take effect. `item`: the `use` of an item (see docs/CATALOG.md), here with what the runner's skills make of it. Returns what it did, for the log line. */
export function applyUse(a, item) {
  const b = a.body, did = [], use = skilledUse(item, b.sk);
  const stop = use.bl || (use.stopBleed ? 1 : 0);
  if (stop >= 2) { const k = worstOf(b, (p) => b.heavy[p]); if (k) { delete b.heavy[k]; did.push('heavy'); } }
  if (stop && !did.length) { const k = worstOf(b, (p) => b.light[p]); if (k) { delete b.light[k]; did.push('light'); } }
  if (use.sg) { const k = worstOf(b, (p) => destroyed(b, p)); if (k) { b.max[k] = Math.max(1, Math.round(b.max[k] * (b.sk.heal.top ? WOUND.scarTop : WOUND.scar))); b.hp[k] = b.max[k] * use.sg / 100; did.push('surgery'); } }
  if (use.fr) { const k = worstOf(b, (p) => b.frac[p]); if (k) { delete b.frac[k]; did.push('frac'); } }
  if (use.heal) { if (mend(b, use.heal) > 0) did.push('heal'); }
  if (use.pk) { b.pk = Math.max(b.pk, use.pk); did.push('pain'); }
  if (use.stamina) a.stamina = 100;
  if (use.w) b.water = clamp(b.water + use.w, 0, 100);
  if (use.e) b.energy = clamp(b.energy + use.e, 0, 100);
  let end = 0;
  for (const f of use.b || []) { addFx(b, f, 0); end = Math.max(end, f.s); }
  for (const f of use.a || []) addFx(b, f, end);
  a.bleed = bleeds(b);
  return did;
}
/** The same effect twice does not add up: the stronger one counts, the longer time stays. */
function addFx(b, f, wait) {
  const same = b.fx.find((x) => x.id === f.id && Math.sign(x.v) === Math.sign(f.v) && (x.wait > 0) === (wait > 0));
  if (same) { same.v = Math.abs(f.v) > Math.abs(same.v) ? f.v : same.v; same.s = Math.max(same.s, f.s); same.wait = Math.min(same.wait, wait); } else b.fx.push({ id: f.id, v: f.v, s: f.s, wait });
}

/**
 * What the runner needs, most urgent first: [{ id, w, label }]. ids: heavy light surgery frac heal pain water energy stamina.
 * The quick button and its picture go by it (bestUse).
 */
export function needs(a) {
  const b = a.body, out = [];
  const add = (id, w, label) => out.push({ id, w, label });
  const lack = mendable(b), vital = Math.min(b.hp.head / b.max.head, b.hp.chest / b.max.chest);
  if (heavyBleeds(b)) add('heavy', 120, '大出血');
  if (vital < 0.45) add('heal', 110 * (1 - vital), '重傷');
  const light = bleeds(b) - heavyBleeds(b);
  if (light) add('light', 60 + light * 6, '出血');
  const c = condition(b);
  if (c.legs && !(b.pk > 0)) add('leg', 58, '脚を負傷');
  if (PARTS.some((k) => destroyed(b, k))) add('surgery', 46, '要手術');
  if (PARTS.some((k) => b.frac[k])) add('frac', 48, '骨折');
  if (vital >= 0.45 && lack > 12) add('heal', Math.min(44, 14 + lack * 0.16), '負傷');
  if (c.pain > 0.3) add('pain', 30, '痛み');
  if (b.water < 35) add('water', 26 + (35 - b.water), '渇き');
  if (b.energy < 35) add('energy', 24 + (35 - b.energy), '空腹');
  if (a.stamina < 25) add('stamina', 8, '息切れ');
  return out.sort((x, y) => y.w - x.w);
}

/** How much does a medicine (use) help with these needs? 0 = not at all. */
export function useScore(a, item, need, cost = 0) {
  const b = a.body, lack = mendable(b), use = skilledUse(item, b.sk);
  let s = 0;
  for (const n of need) {
    const helps = n.id === 'heavy' ? use.bl === 2
      : n.id === 'light' ? (use.bl === 1 || (use.bl === 2 && !heavyBleeds(b)) || (!use.bl && use.stopBleed))
        : n.id === 'surgery' ? !!use.sg
          : n.id === 'frac' ? !!use.fr
            : n.id === 'leg' ? !!use.pk || (!!use.fr && ['legL', 'legR'].some((k) => b.frac[k] && !destroyed(b, k)))
              : n.id === 'pain' ? !!use.pk
                : n.id === 'heal' ? use.heal > 0
                  : n.id === 'water' ? use.w > 0
                    : n.id === 'energy' ? use.e > 0
                      : n.id === 'stamina' ? !!use.stamina : false;
    if (helps) s += n.w * (n.id === 'heal' ? 0.35 + 0.65 * Math.min(1, use.heal / Math.max(20, Math.min(lack, 60))) : n.id === 'water' ? Math.min(1, use.w / 40) : n.id === 'energy' ? Math.min(1, use.e / 40) : 1);
  }
  if (s <= 0) return 0;
  if (use.heal > lack + 10) s -= Math.min(20, (use.heal - lack) * 0.12);      // do not waste a big one
  if (use.bl === 2 && !heavyBleeds(b)) s -= 4;                               // ... nor what stops the worst bleeding
  if ((use.w || 0) < 0 && b.water < 40) s += use.w * 0.4;
  return Math.max(0.1, s - use.time * 1.6 - Math.min(14, cost / 1500));
}

/** A shortcut is valid only when the selected dose treats the most urgent need. */
export function firstAid(a, it, d, want) {
  return a.aidChoice === it && d.type === 'med' && want.length > 0 && useScore(a, d.use, [want[0]]) > 0;
}

/** Say on the HUD that something happened to the body. */
export function tell(a, k, got) {
  if (!got || a.kind !== 'player') return;
  const n = BODY[k].name;
  if (got.gone) emit('toast', { msg: k === 'belly' ? '腹に深手。水と食べ物が早く減る' : `${n}が動かない`, kind: 'bad' });
  else if (got.frac) emit('toast', { msg: `${n}を骨折した`, kind: 'bad' });
  if (got.heavy) emit('toast', { msg: `${n}から大出血`, kind: 'bad' });
}
