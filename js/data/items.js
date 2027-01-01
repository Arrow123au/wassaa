// FOGLINE item definitions: the first 70 items, three of the cape, and all of them together (ITEMS). All others are written as tables in
// js/data/cat/ (docs/CATALOG.md) and merged in at the end of this file. Field contract: docs/SPEC.md §3.1.
// Every name/term here is original to FOGLINE.
//
// Economy anchors (base `value` in CR; the player buys at about ×1.25 and sells at ×0.5 at most: js/data/traders.js):
//   start 25,000 CR · starter pistol 2,500 · rifle 14,000 · plate carrier 11,000
//   ammo `value` is PER ROUND · armor/helmet value scales with durability (itemutil.itemValue)
// Grid footprints: pistols 2×1, SMG 3×2, long guns 4×2 / 5×2, vests 2×3 / 3×3, helmets 2×2,
//   bags 2×2 / 2×3 / 3×3 / 3×4, small valuables 1×1 / 2×1 / 1×2.

import { CALIBERS } from './gunsys.js';
import GUNS from './cat/guns.js';
import PARTS_A from './cat/parts_a.js';
import PARTS_B from './cat/parts_b.js';
import ARMOR from './cat/armor.js';
import BAGS from './cat/bags.js';
import MEDS from './cat/meds.js';
import GOODS_A from './cat/goods_a.js';
import GOODS_B from './cat/goods_b.js';
import RARE from './cat/rare.js';
import { TIDE } from './tide.js';
import { TREK } from './trek.js';
import ATOLL from './cat/atoll.js';
import CAPE_DIVE from './cat/capedive.js';
import { SHORE } from './cat/shore.js';
import QUAY from './cat/quay.js';
import { COAST } from './coast.js';
import SOUNDINGS from './cat/soundings.js';
import { DAYBREAK } from './dawn.js';

/** Icon keys of the hand-written items below (SPEC §6.1). Kept here so data tests can validate without the renderer. */
export const ICON_VOCAB = [
  'pistol', 'smg', 'shotgun', 'rifle', 'dmr', 'ammo_small', 'ammo_rifle', 'ammo_shell', 'vest_soft', 'vest_plate',
  'vest_heavy', 'helmet_cap', 'helmet', 'helmet_heavy', 'rig', 'backpack_small', 'backpack', 'backpack_large',
  'bandage', 'medkit', 'surgkit', 'syringe', 'watch', 'ring', 'lighter', 'drive', 'phone', 'board', 'battery', 'vial',
  'ampoule', 'binoculars', 'camera', 'toolkit', 'goldbar', 'documents', 'luckycat', 'bottle', 'radio', 'can', 'bolts',
  'wires', 'tape', 'fuelcan', 'keycard', 'reel', 'relay', 'chart', 'prism', 'mallet', 'axe', 'hemostat', 'antidote',
  'v_gauge', 'v_manifest', 'v_catalyst', 'v_flarebox', 'j_valve', 'j_filter',
];

/** Display names for item types (UI filters / tooltips). */
export const TYPE_NAMES = {
  weapon: '武器', part: '改造部品', ammo: '弾薬', armor: 'ボディアーマー', helmet: 'ヘルメット', aux: '補助装備', rig: 'リグ',
  backpack: 'バックパック', med: '医薬品', food: '食料', throw: '投げ物', tool: '整備用品', valuable: '貴重品', junk: 'ガラクタ', key: '鍵', charm: 'お守り', slip: '札と地図',
};

/** Kinds of goods (def.cat of valuables and junk): trade filters, loot tables and collections go by them. */
export const CAT_NAMES = {
  elec: '電子部品', tool: '工具', hard: '金物', ind: '産業部品', chem: '薬品・燃料', build: '建材', medsup: '医療器材', sea: '船具・漁具',
  house: '日用品', cloth: '衣類・布', office: '事務用品', jewel: '宝飾', art: '美術・骨董', doc: '文書・情報', coll: '収集品', toy: '玩具・遊戯',
  sport: '運動用品', souv: '土産', book: '手引き書',
};

/** Display names for calibers. */
export const CALIBER_NAMES = Object.fromEntries(Object.entries(CALIBERS).map(([k, c]) => [k, c.name]));

/** Rarity labels 1..8 (index = rarity). 幻, 秘宝級 and 暁級: rare finds, never sold in stores. 暁級 holds three things only (js/data/cat/dawn.js). */
export const RARITY_NAMES = ['', 'ありふれた', 'やや希少', '希少', '貴重', '伝説級', '幻', '秘宝級', '暁級'];

/**
 * All item definitions keyed by id (see SPEC §3.1 for fields).
 * @type {Record<string, object>}
 */
export const ITEMS = {
  // ───────────────────────────── weapons ─────────────────────────────
  pistol_hound: {
    id: 'pistol_hound', name: 'ハウンド E9', short: 'ハウンド', type: 'weapon', w: 2, h: 1, weight: 0.9, value: 2500,
    rarity: 1, icon: 'pistol', desc: '港湾警備隊の払い下げ拳銃。頑丈で、弾はどこでも手に入る。',
    slot: 'secondary', wclass: 'pistol', caliber: '9mm', mag: 15, rpm: 400, auto: false,
    spread: 3.2, moveSpread: 3.5, bloom: 1.6, bloomMax: 7, bloomRecover: 16,
    dmgMul: 1.0, speed: 1150, range: 620, reload: 1.6, equip: 0.35, noise: 700, kick: 0.16,
  },
  smg_wasp: {
    id: 'smg_wasp', name: 'ワスプ SMG', short: 'ワスプ', type: 'weapon', w: 3, h: 2, weight: 2.7, value: 8500,
    rarity: 2, icon: 'smg', desc: '軽く、速く、やかましい。近距離で群れを散らすならこれだ。',
    slot: 'primary', wclass: 'smg', caliber: '9mm', mag: 30, rpm: 800, auto: true,
    spread: 4.2, moveSpread: 2.5, bloom: 0.85, bloomMax: 9, bloomRecover: 15,
    dmgMul: 0.95, speed: 1200, range: 640, reload: 2.2, equip: 0.5, noise: 750, kick: 0.14,
  },
  sg_mule: {
    id: 'sg_mule', name: 'ミュール N12', short: 'ミュール', type: 'weapon', w: 4, h: 2, weight: 3.4, value: 5500,
    rarity: 2, icon: 'shotgun', desc: 'ポンプ式の散弾銃。荷運びのラバのように地味だが、至近距離では裏切らない。',
    slot: 'primary', wclass: 'shotgun', caliber: '12g', mag: 6, rpm: 70, auto: false,
    spread: 6.5, moveSpread: 2.5, bloom: 2.0, bloomMax: 6, bloomRecover: 10,
    dmgMul: 1.0, speed: 1000, range: 430, reload: 3.4, equip: 0.6, noise: 900, kick: 0.5,
  },
  ar_kestrel: {
    id: 'ar_kestrel', name: 'ケストレル AR', short: 'ケストレル', type: 'weapon', w: 4, h: 2, weight: 3.3, value: 14000,
    rarity: 3, icon: 'rifle', tint: '#4a5457', desc: '癖のない5.56mm小銃。素直な反動で、どの距離でも戦える。',
    slot: 'primary', wclass: 'rifle', caliber: '556', mag: 30, rpm: 700, auto: true,
    spread: 2.6, moveSpread: 5, bloom: 0.7, bloomMax: 7.5, bloomRecover: 13,
    dmgMul: 1.0, speed: 1500, range: 860, reload: 2.5, equip: 0.65, noise: 1050, kick: 0.24,
  },
  br_vulture: {
    id: 'br_vulture', name: 'ヴァルチャー BR', short: 'ヴァルチャー', type: 'weapon', w: 5, h: 2, weight: 4.4, value: 22000,
    rarity: 4, icon: 'rifle', tint: '#6b5b45', desc: '7.62mmを吐き出す重いバトルライフル。装甲ごと叩き割る。',
    slot: 'primary', wclass: 'rifle', caliber: '762', mag: 20, rpm: 600, auto: true,
    spread: 2.3, moveSpread: 6, bloom: 1.15, bloomMax: 9, bloomRecover: 11,
    dmgMul: 1.0, speed: 1600, range: 920, reload: 2.8, equip: 0.75, noise: 1050, kick: 0.34,
  },
  dmr_heron: {
    id: 'dmr_heron', name: 'ヘロン DMR', short: 'ヘロン', type: 'weapon', w: 5, h: 2, weight: 4.8, value: 26000,
    rarity: 4, icon: 'dmr', desc: '霧の切れ間を射抜く精密射手銃。連射は利かないが、一発が重い。',
    slot: 'primary', wclass: 'dmr', caliber: '762', mag: 10, rpm: 240, auto: false,
    spread: 0.8, moveSpread: 7, bloom: 2.4, bloomMax: 6, bloomRecover: 9,
    dmgMul: 1.12, speed: 1800, range: 1100, reload: 2.6, equip: 0.8, noise: 1100, kick: 0.38,
  },
  smg_tern: {
    id: 'smg_tern', name: 'ウミツバメ Y9', short: 'ウミツバメ', type: 'weapon', w: 3, h: 2, weight: 2.4, value: 13700,
    rarity: 4, icon: 'smg', tint: '#69938d', desc: '港の巡視艇に積まれていた消音短機関銃。銃声も弾も、遠くまでは届かない。',
    slot: 'primary', wclass: 'smg', caliber: '9mm', mag: 20, rpm: 660, auto: true,
    spread: 3.4, moveSpread: 2.1, bloom: 0.8, bloomMax: 8, bloomRecover: 14,
    dmgMul: 0.9, speed: 1100, range: 525, reload: 1.9, equip: 0.42, noise: 390, kick: 0.12,
  },
  dmr_shear: {
    id: 'dmr_shear', name: 'ミズナギ R56', short: 'ミズナギ', type: 'weapon', w: 4, h: 2, weight: 3.6, value: 29000,
    rarity: 4, icon: 'dmr', tint: '#a96b46', desc: '潮見の高架通路で使われていた精密射手銃。反動が軽く、次の一発が早い。',
    slot: 'primary', wclass: 'dmr', caliber: '556', mag: 16, rpm: 350, auto: false,
    spread: 1.25, moveSpread: 5.8, bloom: 1.5, bloomMax: 5, bloomRecover: 11,
    dmgMul: 1.05, speed: 1610, range: 930, reload: 2.4, equip: 0.65, noise: 980, kick: 0.22,
  },
  sg_cormorant: {
    id: 'sg_cormorant', name: 'ウミウ Y12', short: 'ウミウ', type: 'weapon', w: 4, h: 2, weight: 3.8, value: 21000,
    rarity: 4, icon: 'shotgun', tint: '#4f6a78', desc: '黒崎の艤装工が仕立て直した半自動の散弾銃。狭い船倉でも取り回しに困らない。',
    slot: 'primary', wclass: 'shotgun', caliber: '12g', mag: 7, rpm: 190, auto: false,
    spread: 5.8, moveSpread: 2.6, bloom: 2.4, bloomMax: 8, bloomRecover: 10,
    dmgMul: 0.92, speed: 1000, range: 430, reload: 3.1, equip: 0.58, noise: 930, kick: 0.42,
  },

  // ───────────────────────────── ammo (value per round) ─────────────────────────────
  a9_fmj: {
    id: 'a9_fmj', name: '9mm FMJ弾', short: '9FMJ', type: 'ammo', w: 1, h: 1, weight: 0.008, value: 22,
    rarity: 1, icon: 'ammo_small', tint: '#c9a15b', desc: '最も出回っている9mm弾。装甲には歯が立たない。',
    caliber: '9mm', dmg: 32, pen: 12, armorDmg: 0.35, pellets: 1, stack: 60, tracer: '#ffe2a6',
  },
  a9_ap: {
    id: 'a9_ap', name: '9mm AP弾', short: '9AP', type: 'ammo', w: 1, h: 1, weight: 0.008, value: 55,
    rarity: 2, icon: 'ammo_small', tint: '#4f8a8b', desc: '鋼芯入りの9mm弾。軽装甲なら撃ち抜ける。',
    caliber: '9mm', dmg: 28, pen: 28, armorDmg: 0.5, pellets: 1, stack: 60, tracer: '#ffb27a',
  },
  a556_fmj: {
    id: 'a556_fmj', name: '5.56mm FMJ弾', short: '556FMJ', type: 'ammo', w: 1, h: 1, weight: 0.012, value: 38,
    rarity: 1, icon: 'ammo_rifle', tint: '#c9a15b', desc: '5.56mmの標準弾。軽装の相手には十分すぎる。',
    caliber: '556', dmg: 44, pen: 26, armorDmg: 0.42, pellets: 1, stack: 60, tracer: '#fff0c2',
  },
  a556_ap: {
    id: 'a556_ap', name: '5.56mm AP弾', short: '556AP', type: 'ammo', w: 1, h: 1, weight: 0.012, value: 90,
    rarity: 3, icon: 'ammo_rifle', tint: '#4f8a8b', desc: '硬い芯を仕込んだ5.56mm弾。プレートを抜くための一発。',
    caliber: '556', dmg: 40, pen: 42, armorDmg: 0.58, pellets: 1, stack: 60, tracer: '#ff9a6a',
  },
  a762_fmj: {
    id: 'a762_fmj', name: '7.62mm FMJ弾', short: '762FMJ', type: 'ammo', w: 1, h: 1, weight: 0.02, value: 52,
    rarity: 2, icon: 'ammo_rifle', tint: '#b07a45', desc: '重い7.62mm弾。軽い防具なら、着ていないのと同じだ。',
    caliber: '762', dmg: 56, pen: 34, armorDmg: 0.5, pellets: 1, stack: 40, tracer: '#ffd9a0',
  },
  a762_ap: {
    id: 'a762_ap', name: '7.62mm AP弾', short: '762AP', type: 'ammo', w: 1, h: 1, weight: 0.02, value: 125,
    rarity: 4, icon: 'ammo_rifle', tint: '#9a3d32', desc: '重金属芯の7.62mm弾。重装甲すら貫く。',
    caliber: '762', dmg: 52, pen: 50, armorDmg: 0.66, pellets: 1, stack: 40, tracer: '#ff7a52',
  },
  a12_buck: {
    id: 'a12_buck', name: '12ga バックショット', short: '散弾', type: 'ammo', w: 1, h: 1, weight: 0.04, value: 30,
    rarity: 1, icon: 'ammo_shell', tint: '#b8443a', desc: '八粒の鉛玉。素肌には地獄、装甲には無力。',
    caliber: '12g', dmg: 18, pen: 4, armorDmg: 0.22, pellets: 8, stack: 24, tracer: '#ffd49a',
    // per-pellet damage vs distance from the muzzle (metres): full to `full`, ×0.5 at `half`, never below `min`
    falloff: { full: 3, half: 10, min: 0.3 },
  },
  a12_slug: {
    id: 'a12_slug', name: '12ga スラッグ', short: 'スラッグ', cell: '一粒', type: 'ammo', w: 1, h: 1, weight: 0.04, value: 55,
    rarity: 2, icon: 'ammo_shell', tint: '#3e6d8c', desc: '一粒の大きな鉛弾。散弾銃を短距離の大砲に変える。',
    caliber: '12g', dmg: 85, pen: 22, armorDmg: 0.55, pellets: 1, stack: 24, tracer: '#ffc58a',
  },

  // ───────────────────────────── body armor ─────────────────────────────
  vest_soft: {
    id: 'vest_soft', name: 'ソフトベスト', short: 'ソフト', type: 'armor', w: 2, h: 3, weight: 2.8, value: 5000,
    rarity: 2, icon: 'vest_soft', desc: '布地に防弾繊維を縫い込んだベスト。拳銃弾ならなんとか止まる。',
    tier: 2, dur: 50, speedMul: 0.98,
  },
  vest_plate: {
    id: 'vest_plate', name: 'プレートキャリア', short: 'プレート', type: 'armor', w: 3, h: 3, weight: 6.2, value: 11000,
    rarity: 3, icon: 'vest_plate', desc: 'セラミック板を差したキャリア。小銃弾の最初の数発は受け止める。',
    tier: 3, dur: 70, speedMul: 0.97,
  },
  vest_heavy: {
    id: 'vest_heavy', name: '重装アーマー', short: '重装', type: 'armor', w: 3, h: 3, weight: 11.0, value: 22000,
    rarity: 4, icon: 'vest_heavy', desc: '旧封鎖部隊の重装甲。動きは鈍るが、生きて帰れる。',
    tier: 4, dur: 85, speedMul: 0.9,
  },

  // ───────────────────────────── helmets ─────────────────────────────
  helm_cap: {
    id: 'helm_cap', name: '防護キャップ', short: 'キャップ', type: 'helmet', w: 2, h: 2, weight: 0.5, value: 1400,
    rarity: 1, icon: 'helmet_cap', desc: '樹脂製の作業用キャップ。破片よけ程度にはなる。',
    tier: 1, dur: 25, speedMul: 1,
  },
  helm_combat: {
    id: 'helm_combat', name: '戦闘ヘルメット', short: 'ヘルメ', type: 'helmet', w: 2, h: 2, weight: 1.4, value: 6000,
    rarity: 3, icon: 'helmet', desc: '複合素材の軍用ヘルメット。頭を守るなら最低限これだ。',
    tier: 3, dur: 40, speedMul: 0.99,
  },
  helm_heavy: {
    id: 'helm_heavy', name: '重装ヘルメット', short: '重ヘル', type: 'helmet', w: 2, h: 2, weight: 2.6, value: 13000,
    rarity: 4, icon: 'helmet_heavy', desc: '防弾バイザー付きの重装ヘルメット。足は少し鈍るが、頭も顔も守れる。',
    tier: 4, dur: 55, speedMul: 0.97,
  },

  // ───────────────────────────── rigs ─────────────────────────────
  rig_chest: {
    id: 'rig_chest', name: 'チェストリグ', short: 'チェスト', type: 'rig', w: 2, h: 2, weight: 0.7, value: 2000,
    rarity: 1, icon: 'rig', tint: '#6b6a4a', desc: '胸元に弾倉と包帯をまとめる簡易リグ。',
    grid: [3, 2], speedMul: 1,
  },
  rig_assault: {
    id: 'rig_assault', name: 'アサルトリグ', short: 'アサルト', type: 'rig', w: 2, h: 3, weight: 1.2, value: 5000,
    rarity: 3, icon: 'rig', tint: '#3f4a4c', desc: 'ポーチを増設した突撃リグ。手の届く場所にすべてある。',
    grid: [4, 2], speedMul: 0.99,
  },

  // ───────────────────────────── backpacks ─────────────────────────────
  bp_sling: {
    id: 'bp_sling', name: 'スリングバッグ', short: 'スリング', type: 'backpack', w: 2, h: 2, weight: 0.4, value: 1400,
    rarity: 1, icon: 'backpack_small', desc: '肩掛けの小さなバッグ。最低限の戦利品なら入る。',
    grid: [3, 3], speedMul: 1,
  },
  bp_day: {
    id: 'bp_day', name: 'デイパック', short: 'デイパック', type: 'backpack', w: 2, h: 3, weight: 0.9, value: 4000,
    rarity: 2, icon: 'backpack', desc: '日帰り用のバックパック。軽くて扱いやすい。',
    grid: [4, 4], speedMul: 0.99,
  },
  bp_hiker: {
    id: 'bp_hiker', name: '登山ザック', short: 'ザック', type: 'backpack', w: 3, h: 3, weight: 1.6, value: 8000,
    rarity: 3, icon: 'backpack_large', tint: '#4f6f78', desc: '大型の登山用ザック。欲張りの相棒。',
    grid: [5, 5], speedMul: 0.97,
  },
  bp_raid: {
    id: 'bp_raid', name: 'レイドパック', short: 'レイド', type: 'backpack', w: 3, h: 4, weight: 2.3, value: 14000,
    rarity: 4, icon: 'backpack_large', tint: '#5a5d48', desc: 'フレーム付きの大容量パック。詰め込めば足が鈍る。',
    grid: [6, 5], speedMul: 0.95,
  },

  // ───────────────────────────── meds ─────────────────────────────
  bandage: {
    id: 'bandage', name: 'ガーゼ包帯', short: '包帯', type: 'med', w: 1, h: 1, weight: 0.05, value: 400,
    rarity: 1, icon: 'bandage', desc: '止血用の包帯。出血は止まるが、傷は治らない。',
    use: { time: 2, heal: 0, stopBleed: true, stamina: false }, uses: 1,
  },
  hemostat: {
    id: 'hemostat', name: '圧迫止血帯', short: '止血帯', type: 'med', w: 1, h: 1, weight: 0.08, value: 1200,
    rarity: 2, icon: 'hemostat', desc: '片手で巻ける止血帯。出血を素早く止め、傷も少し塞ぐ。2回使える。',
    use: { time: 1.4, heal: 8, stopBleed: true, stamina: false }, uses: 2,
  },
  medkit: {
    id: 'medkit', name: '救急キット', short: '救急', type: 'med', w: 1, h: 1, weight: 0.35, value: 2400,
    rarity: 2, icon: 'medkit', desc: '消毒液と縫合テープ入りの救急キット。3回使える。',
    use: { time: 3, heal: 35, stopBleed: true, stamina: false }, uses: 3,
  },
  surgkit: {
    id: 'surgkit', name: '外科キット', short: '外科', type: 'med', w: 2, h: 1, weight: 0.9, value: 7800,
    rarity: 3, icon: 'surgkit', desc: '深い傷もその場で縫える野戦用の外科キット。2回使える。',
    use: { time: 6.5, heal: 30, stopBleed: true, stamina: false }, uses: 2,
  },
  adrenaline: {
    id: 'adrenaline', name: 'アドレナリン注射', short: 'アドレナ', type: 'med', w: 1, h: 1, weight: 0.1, value: 4400,
    rarity: 3, icon: 'syringe', desc: '打てば息が戻り、痛みが遠のく。',
    use: { time: 1, heal: 10, stopBleed: false, stamina: true }, uses: 1,
  },
  antidote: {
    id: 'antidote', name: '対霧吸入器', short: '吸入器', type: 'med', w: 1, h: 1, weight: 0.15, value: 5400,
    rarity: 4, icon: 'antidote', desc: '白潮の息苦しさを和らげる携帯吸入器。息が戻り、体も持ち直す。2回使える。',
    use: { time: 1.8, heal: 45, stopBleed: false, stamina: true }, uses: 2,
  },

  // ───────────────────────────── valuables ─────────────────────────────
  v_spool: {
    id: 'v_spool', name: '港務局の録音テープ', short: '録音', type: 'valuable', w: 1, h: 1, weight: 0.2, value: 3100,
    rarity: 3, icon: 'reel', tint: '#7dc6b7', desc: '霧浜の通信箱に残された録音テープ。リールに船の番号がある。ミナトへの納品に使う。',
  },
  v_relay: {
    id: 'v_relay', name: '耐熱中継器', short: '中継器', type: 'valuable', w: 1, h: 1, weight: 0.3, value: 3900,
    rarity: 3, icon: 'relay', tint: '#c67b48', desc: '潮見の通信箱に残された小型の中継器。焦げたケースの中は無傷だ。ミナトへの納品に使う。',
  },
  v_chart: {
    id: 'v_chart', name: '夜間航路図', short: '航路図', type: 'valuable', w: 2, h: 1, weight: 0.2, value: 5300,
    rarity: 3, icon: 'chart', tint: '#84aaa8', desc: '防水紙に刷られた海図。港から製油所まで、赤鉛筆で細い線が引かれている。',
  },
  v_prism: {
    id: 'v_prism', name: '誘導灯のプリズム', short: 'プリズム', type: 'valuable', w: 1, h: 1, weight: 0.4, value: 6800,
    rarity: 4, icon: 'prism', tint: '#e5b065', desc: '製油所の誘導灯から外された光学ガラス。角度を変えると、霧の中でも赤く輝く。',
  },
  v_mallet: {
    id: 'v_mallet', name: '棟梁の木槌', short: '木槌', type: 'valuable', w: 1, h: 1, weight: 0.6, value: 4700,
    rarity: 3, icon: 'mallet', tint: '#a7783f', desc: '黒崎の通信箱に残された船大工の木槌。柄に「三つと二つで漏れなし」と彫ってある。ミナトへの納品に使う。',
  },
  v_axe: {
    id: 'v_axe', name: '進水式の銀斧', short: '銀斧', type: 'valuable', w: 1, h: 2, weight: 0.9, value: 8600,
    rarity: 4, icon: 'axe', tint: '#c3ced0', desc: '進水式で船の綱を切る儀式用の斧。刃に「第十三番船」と刻まれている。船乗りは縁起物として欲しがる。',
  },
  v_watch: {
    id: 'v_watch', name: '古い腕時計', short: '腕時計', type: 'valuable', w: 1, h: 1, weight: 0.1, value: 4500,
    rarity: 2, icon: 'watch', desc: '止まったままの機械式腕時計。針は白潮の夜を指している。',
  },
  v_ring: {
    id: 'v_ring', name: '金の指輪', short: '指輪', type: 'valuable', w: 1, h: 1, weight: 0.02, value: 8000,
    rarity: 3, icon: 'ring', desc: '内側に名前が彫られた指輪。持ち主は戻らなかった。',
  },
  v_lighter: {
    id: 'v_lighter', name: 'オイルライター', short: 'ライター', type: 'valuable', w: 1, h: 1, weight: 0.08, value: 1400,
    rarity: 1, icon: 'lighter', desc: '真鍮のオイルライター。霧の中でも不思議とよく点く。',
  },
  v_drive: {
    id: 'v_drive', name: 'データドライブ', short: 'ドライブ', type: 'valuable', w: 1, h: 1, weight: 0.1, value: 9000,
    rarity: 3, icon: 'drive', desc: '暗号化された外付けドライブ。中身を欲しがる者は多い。',
  },
  v_phone: {
    id: 'v_phone', name: 'ひび割れたスマホ', short: 'スマホ', type: 'valuable', w: 1, h: 1, weight: 0.2, value: 2600,
    rarity: 2, icon: 'phone', desc: '画面の割れた端末。データ復旧屋が買い取ってくれる。',
  },
  v_board: {
    id: 'v_board', name: '制御基板', short: '基板', type: 'valuable', w: 2, h: 1, weight: 0.4, value: 4200,
    rarity: 2, icon: 'board', desc: '港湾クレーンの制御基板。部品取りに高値がつく。',
  },
  v_battery: {
    id: 'v_battery', name: '大容量バッテリー', short: '電池', type: 'valuable', w: 1, h: 2, weight: 1.8, value: 5200,
    rarity: 2, icon: 'battery', desc: '業務用の大容量バッテリー。霧の中では電気が貴重品だ。',
  },
  v_fogvial: {
    id: 'v_fogvial', name: '白潮サンプル', short: '白潮瓶', type: 'valuable', w: 1, h: 1, weight: 0.3, value: 18000,
    rarity: 4, icon: 'vial', desc: '白潮の霧を封じた試料瓶。何があっても栓を抜くな。',
  },
  v_ampoule: {
    id: 'v_ampoule', name: '中和剤アンプル', short: 'アンプル', type: 'valuable', w: 1, h: 1, weight: 0.05, value: 12000,
    rarity: 4, icon: 'ampoule', desc: '白潮の中和剤とされるアンプル。真偽は不明、値段は本物。',
  },
  v_binoc: {
    id: 'v_binoc', name: '防水双眼鏡', short: '双眼鏡', type: 'valuable', w: 2, h: 1, weight: 0.8, value: 6200,
    rarity: 3, icon: 'binoculars', desc: '港湾監視員の双眼鏡。レンズに曇りひとつない。',
  },
  v_camera: {
    id: 'v_camera', name: '報道カメラ', short: 'カメラ', type: 'valuable', w: 2, h: 1, weight: 0.9, value: 9500,
    rarity: 3, icon: 'camera', desc: '記者が残した一眼カメラ。封鎖の日の写真が残っている。',
  },
  v_tools: {
    id: 'v_tools', name: '精密工具セット', short: '工具', type: 'valuable', w: 2, h: 1, weight: 1.2, value: 5000,
    rarity: 2, icon: 'toolkit', desc: '精密ドライバーとレンチの一式。港の整備屋が欲しがる品だ。',
  },
  v_goldbar: {
    id: 'v_goldbar', name: '金の延べ棒', short: '金塊', type: 'valuable', w: 2, h: 1, weight: 1.0, value: 30000,
    rarity: 5, icon: 'goldbar', desc: '港の銀行から消えた延べ棒。重いが、それだけの価値がある。',
  },
  v_docs: {
    id: 'v_docs', name: '封鎖記録', short: '封鎖記録', type: 'valuable', w: 2, h: 1, weight: 0.3, value: 14000,
    rarity: 4, icon: 'documents', desc: '封鎖部隊の内部文書。白潮の真相に触れているらしい。',
  },
  v_cat: {
    id: 'v_cat', name: '招き猫', short: '招き猫', type: 'valuable', w: 2, h: 2, weight: 1.6, value: 24000,
    rarity: 4, icon: 'luckycat', tint: '#d8a93c', desc: '片耳の欠けた金塗りの招き猫。好事家の間で妙な高値がつく。',
  },
  v_whisky: {
    id: 'v_whisky', name: '年代物ウイスキー', short: '洋酒', type: 'valuable', w: 1, h: 2, weight: 1.1, value: 6800,
    rarity: 3, icon: 'bottle', desc: '封の切られていない年代物。ブローカーの好物だ。',
  },
  v_radio: {
    id: 'v_radio', name: '携帯無線機', short: '無線機', type: 'valuable', w: 1, h: 2, weight: 0.9, value: 3600,
    rarity: 2, icon: 'radio', desc: '旧警備隊の無線機。雑音の向こうで、まだ誰かが話している。',
  },
  v_canned: {
    id: 'v_canned', name: 'サバ缶', short: 'サバ缶', type: 'valuable', w: 1, h: 1, weight: 0.35, value: 450,
    rarity: 1, icon: 'can', desc: '霧浜名物のサバ缶。ふくらんでいて食べられないが、集める客がいる。',
  },
  v_gauge: {
    id: 'v_gauge', name: '圧力計', short: '圧力計', type: 'valuable', w: 1, h: 1, weight: 0.45, value: 3800,
    rarity: 2, icon: 'v_gauge', desc: '製油所やドックの配管から外された真鍮の計器。針はまだ正確に動く。',
  },
  v_manifest: {
    id: 'v_manifest', name: '船渠台帳', short: '台帳', type: 'valuable', w: 2, h: 1, weight: 0.35, value: 7600,
    rarity: 3, icon: 'v_manifest', desc: '封鎖直前の入渠船と積荷を記した防水台帳。船の足取りを追う客がいる。',
  },
  v_catalyst: {
    id: 'v_catalyst', name: '精製触媒コア', short: '触媒', type: 'valuable', w: 1, h: 2, weight: 1.4, value: 15500,
    rarity: 4, icon: 'v_catalyst', desc: '潮見の反応塔から抜かれた白金触媒。闇市場で高値がつく。',
  },
  v_flarebox: {
    id: 'v_flarebox', name: '信号発炎筒ケース', short: '発炎筒箱', type: 'valuable', w: 2, h: 1, weight: 0.75, value: 11000,
    rarity: 3, icon: 'v_flarebox', desc: '封鎖部隊が使っていた赤い発炎筒の防水ケース。未使用の筒が並んでいる。',
  },

  // ───────────────────────────── junk ─────────────────────────────
  j_bolts: {
    id: 'j_bolts', name: 'ボルトとナット', short: 'ボルト', type: 'junk', w: 1, h: 1, weight: 0.4, value: 300,
    rarity: 1, icon: 'bolts', desc: '錆びたボルトとナットの詰め合わせ。どこかで役に立つ。',
  },
  j_wires: {
    id: 'j_wires', name: '銅線の束', short: '銅線', type: 'junk', w: 1, h: 1, weight: 0.5, value: 500,
    rarity: 1, icon: 'wires', desc: '剥ぎ取られた銅線の束。重さで買い取られる。',
  },
  j_tape: {
    id: 'j_tape', name: 'ダクトテープ', short: 'テープ', type: 'junk', w: 1, h: 1, weight: 0.2, value: 380,
    rarity: 1, icon: 'tape', desc: 'これで直せないものはない、と誰かが言っていた。',
  },
  j_valve: {
    id: 'j_valve', name: '真鍮バルブ', short: 'バルブ', type: 'junk', w: 1, h: 1, weight: 0.65, value: 580,
    rarity: 1, icon: 'j_valve', desc: '配管から外した重い真鍮バルブ。潰しても部品にしても値がつく。',
  },
  j_filter: {
    id: 'j_filter', name: '防毒フィルター', short: '吸収缶', type: 'junk', w: 1, h: 1, weight: 0.25, value: 680,
    rarity: 2, icon: 'j_filter', desc: 'まだ活性炭が生きている吸収缶。霧の街では、いくつあっても足りない。',
  },
  j_fuel: {
    id: 'j_fuel', name: '燃料缶', short: '燃料', type: 'junk', w: 2, h: 2, weight: 3.5, value: 1600,
    rarity: 2, icon: 'fuelcan', desc: '半分ほど残った燃料缶。発電機持ちがいつも欲しがっている。',
  },

  // ───────────────────────────── keys ─────────────────────────────
  key_vault: {
    id: 'key_vault', name: '保管庫カードキー', short: '保管庫', type: 'key', w: 1, h: 1, weight: 0.02, value: 15000,
    rarity: 5, icon: 'keycard', desc: '陸の保管庫を開く共通カード。鉄面、残火、鯨骨、霧角が持っている。',
    opens: 'vault',
  },

  // ───────────────────────────── BETA 0.9: 鴎崎検疫岬 ─────────────────────────────
  ar_gannet: {
    id: 'ar_gannet', name: 'ウトウ K76', short: 'ウトウ', type: 'weapon', w: 4, h: 2, weight: 3.9, value: 36000,
    rarity: 4, icon: 'rifle', tint: '#5c7c8a', desc: '日が落ちてから巣へ戻る海鳥の名を持つ消音小銃。鴎崎の霧笛番が手入れしていたもので、潮風にも強く、一発が重い。',
    slot: 'primary', wclass: 'rifle', caliber: '762', mag: 20, rpm: 560, auto: true,
    spread: 1.9, moveSpread: 5.4, bloom: 0.95, bloomMax: 8, bloomRecover: 12,
    dmgMul: 1.04, speed: 1580, range: 910, reload: 2.5, equip: 0.68, noise: 540, kick: 0.28,
  },
  v_lens: {
    id: 'v_lens', name: '灯台の分光硝子', short: '分光硝子', type: 'valuable', w: 1, h: 1, weight: 0.35, value: 5200,
    rarity: 3, icon: 'prism', tint: '#7ec8d9', desc: '鴎崎の通信箱に残された、予備灯の替え硝子。霧の中でも光を遠くへ届ける。ミナトへの納品に使う。',
  },
  v_logbook: {
    id: 'v_logbook', name: '検疫停泊日誌', short: '停泊日誌', type: 'valuable', w: 2, h: 1, weight: 0.4, value: 9200,
    rarity: 4, icon: 'documents', tint: '#5b8280', desc: '封鎖の夜に検疫桟橋へ着けた船の記録。時刻の欄が潮水で滲んでいる。',
  },
};

// ───────────────────────────── what the newer systems need to know about the items above ─────────────────────────────
const MORE = {
  // weapons: platform (parts that fit), reliability, 持ち味, and what sets them apart since BETA 0.9
  pistol_hound: { fam: 'hnd', rel: 1.1, tr: 'sure' }, smg_wasp: { fam: 'wsp', rel: 0.95, tr: 'stride', rpm: 850, moveSpread: 2, spread: 4.5, noise: 820 },
  sg_mule: { fam: 'mul', rel: 1.15, tr: 'shell' }, ar_kestrel: { fam: 'kes', rel: 1, tr: 'groove' }, br_vulture: { fam: 'vul', rel: 0.95, tr: 'shred', rpm: 550, dmgMul: 1.1 },
  dmr_heron: { fam: 'her', rel: 1, tr: 'far', rpm: 200, dmgMul: 1.25 }, smg_tern: { fam: 'trn', rel: 1, sup: 1, tr: 'ambush', range: 470, spread: 3, dmgMul: 1 },
  dmr_shear: { fam: 'she', rel: 1.05, tr: 'rest', rpm: 400, bloom: 1.15, dmgMul: 1 }, sg_cormorant: { fam: 'cor', rel: 1.05, tr: 'snap', rpm: 215, moveSpread: 1.6, equip: 0.42, reload: 2.8, dmgMul: 1 },
  ar_gannet: { fam: 'vul', rel: 1.05, sup: 1, tr: 'sure', no: ['mz'] },
  // protection: material, what is covered besides the chest
  vest_soft: { mat: 'aramid', cov: ['belly'] }, vest_plate: { mat: 'ceramic', cov: [] }, vest_heavy: { mat: 'steel', cov: ['belly', 'neck', 'arms'] },
  // what a bag or a rig is good for besides its room
  rig_chest: { fx: { med: 10 } }, rig_assault: { fx: { swap: 15 } }, bp_day: { fx: { stam: 8 } }, bp_raid: { fx: { carry: 3 } },
  helm_cap: { mat: 'poly' }, helm_combat: { mat: 'comp' }, helm_heavy: { mat: 'steel', face: 1, hear: -15, sight: -5 },
  // goods by kind
  v_spool: { cat: 'doc' }, v_relay: { cat: 'elec' }, v_chart: { cat: 'doc' }, v_prism: { cat: 'sea' }, v_mallet: { cat: 'tool' }, v_axe: { cat: 'art' }, v_lens: { cat: 'sea' }, v_logbook: { cat: 'doc' },
  v_watch: { cat: 'jewel' }, v_ring: { cat: 'jewel' }, v_lighter: { cat: 'house' }, v_drive: { cat: 'elec' }, v_phone: { cat: 'elec' }, v_board: { cat: 'elec' },
  v_battery: { cat: 'elec' }, v_fogvial: { cat: 'chem' }, v_ampoule: { cat: 'medsup' }, v_binoc: { cat: 'sea' }, v_camera: { cat: 'elec' }, v_tools: { cat: 'tool' },
  v_goldbar: { cat: 'jewel' }, v_docs: { cat: 'doc' }, v_cat: { cat: 'art' }, v_whisky: { cat: 'house' }, v_radio: { cat: 'elec' }, v_canned: { cat: 'house' },
  v_gauge: { cat: 'ind' }, v_manifest: { cat: 'doc' }, v_catalyst: { cat: 'ind' }, v_flarebox: { cat: 'sea' }, j_bolts: { cat: 'hard' }, j_wires: { cat: 'elec' },
  j_tape: { cat: 'tool' }, j_valve: { cat: 'ind' }, j_filter: { cat: 'medsup' }, j_fuel: { cat: 'chem' },
};
for (const id in MORE) Object.assign(ITEMS[id], MORE[id]);
// medicine in terms of the body (js/raid/body.js): bl 1 light / 2 heavy bleeding, fr fracture, sg surgery %, pk painkiller s
Object.assign(ITEMS.bandage.use, { bl: 1 });
Object.assign(ITEMS.hemostat.use, { bl: 2 });
Object.assign(ITEMS.medkit.use, { bl: 1 });
Object.assign(ITEMS.surgkit.use, { bl: 2, sg: 42 });
Object.assign(ITEMS.adrenaline.use, { pk: 60, b: [{ id: 'stam', v: 40, s: 60 }, { id: 'run', v: 6, s: 60 }], a: [{ id: 'stam', v: -20, s: 60 }] });
Object.assign(ITEMS.antidote.use, { b: [{ id: 'fog', v: 45, s: 90 }] });

for (const list of [GUNS, PARTS_A, PARTS_B, ARMOR, BAGS, MEDS, GOODS_A, GOODS_B, RARE, TIDE, TREK, ATOLL, CAPE_DIVE, SHORE, QUAY, COAST, SOUNDINGS, DAYBREAK]) {
  for (const d of list) {
    if (Object.hasOwn(ITEMS, d.id)) console.error('[items] defined twice: ' + d.id);
    else ITEMS[d.id] = d;
  }
}
// a sealed box of ammunition says on its drawing what gun it is for
for (const d of COAST) {
  const cal = d.icon === 'cs_carton' && ITEMS[d.parcel[0].id].caliber;
  if (cal && d.parcel.every((a) => ITEMS[a.id].caliber === cal)) d.rounds = cal;
}
