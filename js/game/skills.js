// 腕前: what the player has learned by doing it. The table, the curve, what the deeds of a raid are worth, the start of an old save.
// No DOM. js/raid/deeds.js counts the deeds, js/game/profile.js settles them, js/ui/skillsui.js shows it all.

export const MAX = 30;
/** What a skill is called from a level on. */
export const MARKS = [[0, '手探り'], [5, '見習い'], [10, '一人前'], [15, '手練れ'], [20, '玄人'], [25, '達人'], [30, '極み']];
export const GROUPS = [['gun', '銃の扱い'], ['body', '体づくり'], ['field', '現場の技'], ['port', '港の仕事']];

/** One factor on everything the skills do in a raid (not on prices and fees): the knob for the balance, docs/SYSTEMS.md. */
export const STRENGTH = 1;

const GUN = [['kick', '反動', -0.3], ['draw', '構える速さ', 0.5], ['move', '移動射撃の散り', -0.6, 15]];
/**
 * id: { n name, g group, by: what trains it, fx: [[key, label, per level (%), from (counts the levels above it), unit]], top: what Lv 30 adds }
 * Keys the body knows (FX_NAMES of js/raid/body.js, and pry) join the lasting bonuses of the collections in actor.perks (withSkills), all
 * others are read as actor.sk.<id>.<key> in the formula they change.
 */
export const SKILLS = {
  pistol: { n: '拳銃', g: 'gun', by: '拳銃で当てる・倒す', fx: GUN, top: '構えてすぐの初弾が散らない' },
  smg: { n: '短機関銃', g: 'gun', by: '短機関銃で当てる・倒す', fx: GUN, top: '歩きながら撃つ散りが半分になる' },
  shot: { n: '散弾銃', g: 'gun', by: '散弾銃で当てる・倒す', fx: GUN, top: '当てた敵がよろめく' },
  rifle: { n: '小銃', g: 'gun', by: '小銃か軽機関銃で当てる・倒す', fx: GUN, top: '敵を倒すと反動がすぐ収まる' },
  far: { n: '狙撃', g: 'gun', by: '精密射手銃か狙撃銃で当てる・倒す', fx: GUN, top: '1秒止まって撃つ初弾の散りが半分になる' },
  load: { n: '弾込め', g: 'gun', by: '撃った銃を装填する・弾詰まりを直す', fx: [['reload', '装填の速さ', 0.4], ['unjam', '弾詰まりを直す時間', -1], ['jam', '弾詰まり', -2, 15]], top: '途中でやめた装填を続きから始める' },

  carry: { n: '荷運び', g: 'body', by: '重い荷を背負って新しい場所を歩く', fx: [['carry', '楽に持てる重さ', 0.1, 0, ' kg'], ['load', '荷の重さで減る息', -1, 15]], top: '限界を5 kg 超えても走れる' },
  run: { n: '走り', g: 'body', by: '走って新しい場所へ出る', fx: [['stam', '息の戻り', 0.6], ['sprint', '走って減る息', -0.4], ['fast', '走る速さ', 0.2, 15]], top: '息が切れても狙いが乱れない' },
  wear: { n: '防具慣れ', g: 'body', by: '敵の弾を防具で受ける', fx: [['plate', '防具の傷み', -0.8], ['blunt', '防いだ弾の衝撃', -0.5], ['gear', '防具で鈍る足', -2, 15]], top: '出撃ごとに、最初の1発は防具を抜けない' },
  food: { n: '腹ごしらえ', g: 'body', by: '霧の中で飲み食いする・腹を空かせずに過ごす', fx: [['hunger', '空腹と渇きの進み', -0.8], ['meal', '飲食で戻る量', 2, 15]], top: '空腹や渇きで体が鈍らない' },

  heal: { n: '手当て', g: 'field', by: '出血を止める・傷を治す・手術する', fx: [['med', '治療の速さ', 0.6], ['hp', 'HPの回復量', 0.4], ['clot', '出血の重さ', -1, 15]], top: '手術した部位の最大HPが9割まで残る' },
  search: { n: '探し物', g: 'field', by: '箱や遺体を初めて調べる', fx: [['search', '漁る速さ', 0.7], ['hush', '漁る音', -1], ['hidden', '隠れた品が見つかる率', 0.6, 15]], top: '箱でいちばん高い品が最初に見つかる' },
  lock: { n: '錠前', g: 'field', by: '鍵・工具・こじ開けで錠を開ける', fx: [['pry', 'こじ開ける時間', -0.8], ['pound', 'こじ開ける音', -0.8], ['keep', '工具が減らない率', 2, 15]], top: 'こじ開ける音がさらに半分になる' },
  quiet: { n: '忍び', g: 'field', by: '気づいていない敵のそばを忍び足で進む・不意をついて倒す', fx: [['quiet', '足音', -0.5], ['sneak', '忍び足の速さ', 0.7], ['still', '装填と治療の音', -2, 15]], top: '忍び足の間は、漁る音も装填の音も響かない' },
  ear: { n: '聞き耳', g: 'field', by: '姿より先に音で敵に気づく・霧中通信の発信源を見つける', fx: [['hear', '音が聞こえる距離', 0.8], ['tune', '受信にかかる時間', -1]], top: '音の印で敵の勢力が分かる' },
  throw: { n: '投げ物', g: 'field', by: '投げ物を敵に当てる・危ない場面で煙幕やおとりを使う', fx: [['toss', '投げる距離', 0.5], ['wind', '投げる構えの速さ', 1]], top: '自分の投げ物の爆風を半分しか受けない' },

  deal: { n: '駆け引き', g: 'port', by: '店で売り買いする・物と交換する', fx: [['sell', '売値', 0.1], ['buy', '買値', -0.1]], top: '掘り出し物がどの店にも必ず並ぶ' },
  craft: { n: '手仕事', g: 'port', by: '作業台で作る・道具で手入れする・施設を強化する', fx: [['fee', '製作の費用', -0.5], ['loss', '手入れで下がる上限', -1]], top: '手入れの道具が3割の確率で減らない' },
};
export const SKILL_IDS = Object.keys(SKILLS);
/** Which skill a class of gun belongs to. */
export const GUN_SKILL = { pistol: 'pistol', smg: 'smg', shotgun: 'shot', rifle: 'rifle', lmg: 'rifle', dmr: 'far', sniper: 'far' };

// ------------------------------------------------------------------ the curve
/** Points needed for a level: the step from l to l+1 costs 8 + 2·l. */
export const pointsAt = (l) => l * l + 7 * l;
export const levelOf = (pt) => Math.min(MAX, Math.floor((Math.sqrt(49 + 4 * Math.max(0, pt || 0)) - 7) / 2 + 1e-9));
export const markOf = (l) => MARKS.reduce((m, [at, name]) => (l >= at ? name : m), '');
/** { lv, now, next, part }: where the points stand (next: points still missing, 0 at the top). */
export function standing(pt) {
  const lv = levelOf(pt), a = pointsAt(lv), b = pointsAt(lv + 1);
  return lv >= MAX ? { lv, next: 0, part: 1 } : { lv, next: Math.max(0.1, b - pt), part: (pt - a) / (b - a) };
}

// ------------------------------------------------------------------ what the deeds are worth
/** Points per deed; which deeds count: js/raid/deeds.js and the shop, the workbench and the clinic of the hub. */
export const DEED = {
  hit: 0.4, kill: 0.8, reload: 4, unjam: 4,                     // hit: the first 3 on an enemy; reload: after a third of the magazine was fired
  haul: 0.06, sprint: 0.15, plate: 1.8, meal: 4, fed: 1.5,      // haul, sprint: a square for the first time; plate: at most 8 a raid; fed: a minute
  light: 2, heavy: 4, frac: 4, surgery: 5, hp: 0.08,            // hp: a point of health
  box: [0.8, 0.8, 1.2, 2], corpse: 0.5, key: 2, tool: 4, force: 5,
  stalk: 0.5, ambush: 3, heard: 2, radio: 4, crate: 3, throw: 2.5, smoke: 2,
  trade: 1 / 5000, barter: 2, craft: 3, mend: 2, build: 8,      // trade: a CR
};
const FULL = 8, HALF = 16, REST = 0.25, LOST = 0.5;             // a raid teaches: up to 8 in full, up to 16 half, the rest a quarter
export const CAP = 15;
/** The points a raid (or a round of the shops) gives for the raw sum of its deeds. */
export const gainOf = (raw) => Math.min(CAP, Math.min(raw, FULL) + Math.max(0, Math.min(raw, HALF) - FULL) / 2 + Math.max(0, raw - HALF) * REST);

/** Books in the deeds of a raid. Returns [{ id, from, to, lv0, lv1 }], the levels first, then the most gained. */
export function settle(p, raw, home = true) {
  const out = [], s = p.skills || (p.skills = {});
  for (const id of SKILL_IDS) {
    const got = Math.round(gainOf(raw?.[id] || 0) * (home ? 1 : LOST) * 10) / 10, from = s[id] || 0, top = pointsAt(MAX);
    if (!(got > 0) || from >= top) continue;
    const to = Math.min(top, Math.round((from + got) * 10) / 10);
    s[id] = to;
    out.push({ id, from, to, lv0: levelOf(from), lv1: levelOf(to) });
  }
  return out.sort((a, b) => (b.lv1 - b.lv0) - (a.lv1 - a.lv0) || (b.to - b.from) - (a.to - a.from));
}

// ------------------------------------------------------------------ what a level does
export const valueAt = ([, , per, from = 0], lv) => per * Math.max(0, lv - from);
/** 「+3.6%」, 「+1.2 kg」 */
export const sayValue = (f, lv) => { const v = Math.round(valueAt(f, lv) * 10) / 10; return (v < 0 ? '−' : '+') + String(Math.abs(v)) + (f[4] || '%'); };
const share = (id, f, lv) => valueAt(f, lv) / (f[4] ? 1 : 100) * (SKILLS[id].g === 'port' ? 1 : STRENGTH);
/** Numbers for the formulas of the raid: { pistol: { kick: -0.036, …, top: false }, … }; carry in kg, all others as a share. */
export function skillSet(p) {
  const o = {};
  for (const id of SKILL_IDS) {
    const lv = levelOf(p?.skills?.[id]), x = o[id] = { lv, top: lv >= MAX };
    for (const f of SKILLS[id].fx) x[f[0]] = share(id, f, lv);
  }
  return o;
}
/** What everybody else in the fog can do, and a runner without a profile: nothing special. */
export const NO_SKILLS = Object.freeze(skillSet(null));
for (const id of SKILL_IDS) Object.freeze(NO_SKILLS[id]);
/** One number of one skill, for prices and fees (the shops ask for thousands of them). */
export const skillOf = (p, id, key) => { const lv = levelOf(p?.skills?.[id]); return lv ? share(id, SKILLS[id].fx.find((f) => f[0] === key), lv) : 0; };
export const topOf = (p, id) => levelOf(p?.skills?.[id]) >= MAX;
/** The skill that belongs to the gun d in the hands of the actor a: { kick, draw, move, top }. */
export const gunSkill = (a, d) => (a.sk || NO_SKILLS)[(d && GUN_SKILL[d.wclass]) || 'pistol'];

/** Effects of the body that the skills add to: [effect, skill, its key, sign]. In %, carry in kg; plus is good (js/raid/body.js). */
const BODY_FX = [['carry', 'carry', 'carry', 1], ['stam', 'run', 'stam', 100], ['thirst', 'food', 'hunger', -100], ['hunger', 'food', 'hunger', -100], ['med', 'heal', 'med', 100], ['clot', 'heal', 'clot', -100],
  ['search', 'search', 'search', 100], ['pry', 'lock', 'pry', -100], ['quiet', 'quiet', 'quiet', -100], ['hear', 'ear', 'hear', 100], ['toss', 'throw', 'toss', 100]];
/** The lasting bonuses of a runner: those of his collections (dex.js perksOf) and those of his skills together. */
export function withSkills(perks, sk) {
  const o = { ...perks };
  for (const [k, id, key, x] of BODY_FX) { const v = Math.round(sk[id][key] * x * 1000) / 1000; if (v) o[k] = (o[k] || 0) + v; }
  return o;
}
/** What a medicine or a meal gives somebody with these skills: its `use` with the changed amounts of HP, water and energy. */
export function skilledUse(use, sk) {
  const hp = 1 + sk.heal.hp, meal = 1 + sk.food.meal;
  if (hp === 1 && meal === 1) return use;
  const o = { ...use };
  if (o.heal) o.heal *= hp;
  for (const k of ['w', 'e']) if (o[k] > 0) o[k] *= meal;
  return o;
}

// ------------------------------------------------------------------ saves
/** For migrate(): only numbers from 0 on; ids of a newer version stay. */
export function mendSkills(v) {
  const o = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, n] of Object.entries(v)) if (Number.isFinite(n) && n > 0) o[k] = Math.min(9999, Math.round(n * 10) / 10);
  return o;
}
/** What somebody who played before the skills existed starts with: half of what the counted deeds would have given, at most Lv 15. */
export function seedSkills(p) {
  const s = p.stats || {}, g = s.guns || {}, n = s.raids || 0, o = {}, top = pointsAt(15);
  if (!n) return o;
  const out = (s.time || 0) / 60, build = Object.values(p.hideout || {}).reduce((a, l) => a + (Number(l) || 0), 0);
  const kills = (...k) => k.reduce((a, c) => a + (g[c] || 0), 0);
  const raw = {
    pistol: kills('pistol') * 1.6, smg: kills('smg') * 1.6, shot: kills('shotgun') * 1.6, rifle: kills('rifle', 'lmg') * 1.6, far: kills('dmr', 'sniper') * 1.6,
    load: n * 3, carry: out * 1.1, run: n * 2, wear: n * 3, food: out * 0.8, heal: n * 2.5, search: n * 4, lock: (s.unlocked || 0) * 2.5, quiet: n, ear: n * 1.5,
    throw: kills('throw') * 2.5, deal: (s.totalEarned || 0) / 10000, craft: build * 6,
  };
  for (const id in raw) if (raw[id] >= 1) o[id] = Math.min(top, Math.round(raw[id]));
  return o;
}
