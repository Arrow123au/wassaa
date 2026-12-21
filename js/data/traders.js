// Trader data (data agent): Broker Minato's stock, level gates and flavour lines.
// Prices are derived from item base values: buy = value × buyMul × n, sell = value × sellMul (core applies
// durability/uses via itemutil.itemValue).
import { ITEMS } from './items.js';

/**
 * The only trader in the alpha. offers[].n = pack size (ammo is sold in packs; omitted = 1 item).
 * Offers are grouped by category (guns → ammo → armor → helmets → rigs → bags → meds), level-ascending inside.
 */
export const BROKER = {
  id: 'minato',
  name: 'ミナト',
  title: 'ブローカー',
  greeting: [
    '生きて戻ったか。なら、商売の話をしよう。',
    '霧が濃い日は稼ぎ時だ。そのぶん棺桶も近いがな。',
    '品は確かだ。値段も……まあ、確かだ。',
    '白潮のあとじゃ、命より弾のほうが値が張る。',
    '拾ってきた物はすべて見せろ。ガラクタかどうかは俺が決める。',
  ],
  /** Short reaction lines for the trade screen (optional flavour). */
  lines: {
    buy: ['死ぬなよ。あんたは上客なんだからな。', 'いい買い物だ。使い方を間違えるなよ。', '持っていけ。霧の中じゃ道具がすべてだ。'],
    sell: ['悪くない。港の外の連中が喜ぶ。', 'いい目をしてるな。また頼む。', 'こいつは高く売れる。お互いにな。'],
    hot: ['ちょうど客が探してた品だ。色を付けておこう。', 'そいつは今が売り時だ。いいタイミングで持ってきたな。'],
    poor: ['クレジットが足りない。ツケは利かないぞ。', '冷やかしなら霧の中でやってくれ。'],
    locked: ['そいつはまだ早い。もう少し顔を売ってこい。', '信用が足りない。仕事で返してくれ。'],
    levelup: ['噂は聞いてる。棚の奥の品も見せてやろう。'],
  },
  /**
   * Goods the rotating +35% demand (profile.hotDemand) can ask for. minLevel (default 1) = the level from which a runner
   * can really go and find it: without one it turns up all over the port, 2 = mostly the inner zones, 3 and 4 = rare
   * high-tier goods; the radio finds follow their map (v_prism 製油所, v_axe 造船所).
   */
  hotPool: [
    { id: 'v_watch' }, { id: 'v_phone' }, { id: 'v_board' }, { id: 'v_battery' }, { id: 'v_radio' }, { id: 'v_gauge' },
    { id: 'v_tools' }, { id: 'v_whisky' }, { id: 'v_ring' }, { id: 'v_drive' }, { id: 'v_manifest' },
    { id: 'v_camera', minLevel: 2 }, { id: 'v_binoc', minLevel: 2 }, { id: 'v_flarebox', minLevel: 2 },
    { id: 'v_docs', minLevel: 2 }, { id: 'v_chart', minLevel: 2 },
    { id: 'v_ampoule', minLevel: 3 }, { id: 'v_prism', minLevel: 3 },
    { id: 'v_catalyst', minLevel: 4 }, { id: 'v_fogvial', minLevel: 4 },
    { id: 'v_axe', minLevel: 5 },
  ],
  hotMul: 1.35,
  offers: [
    // guns
    { id: 'pistol_hound', minLevel: 1 },
    { id: 'sg_mule', minLevel: 1 },
    { id: 'smg_wasp', minLevel: 3 },
    { id: 'ar_kestrel', minLevel: 3 },
    { id: 'br_vulture', minLevel: 5 },
    { id: 'dmr_heron', minLevel: 5 },
    // ammo (packs)
    { id: 'a9_fmj', minLevel: 1, n: 30 },
    { id: 'a12_buck', minLevel: 1, n: 12 },
    { id: 'a556_fmj', minLevel: 1, n: 30 },
    { id: 'a762_fmj', minLevel: 1, n: 20 },
    { id: 'a9_ap', minLevel: 3, n: 30 },
    { id: 'a12_slug', minLevel: 3, n: 12 },
    { id: 'a556_ap', minLevel: 5, n: 30 },
    { id: 'a762_ap', minLevel: 5, n: 20 },
    // body armor
    { id: 'vest_soft', minLevel: 1 },
    { id: 'vest_plate', minLevel: 3 },
    { id: 'vest_heavy', minLevel: 5 },
    // helmets
    { id: 'helm_cap', minLevel: 1 },
    { id: 'helm_combat', minLevel: 3 },
    { id: 'helm_heavy', minLevel: 5 },
    // rigs
    { id: 'rig_chest', minLevel: 1 },
    { id: 'rig_assault', minLevel: 3 },
    // backpacks
    { id: 'bp_sling', minLevel: 1 },
    { id: 'bp_day', minLevel: 1 },
    { id: 'bp_hiker', minLevel: 3 },
    { id: 'bp_raid', minLevel: 5 },
    // meds
    { id: 'bandage', minLevel: 1 },
    { id: 'medkit', minLevel: 1 },
    { id: 'hemostat', minLevel: 3 },
    { id: 'surgkit', minLevel: 3 },
    { id: 'adrenaline', minLevel: 5 },
    { id: 'antidote', minLevel: 5 },
  ],
  buyMul: 1.25,
  sellMul: 0.55,
};

/** All traders by id (only Minato in the alpha). */
export const TRADERS = { minato: BROKER };

/**
 * Offers unlocked at a player level (level < 1 or NaN → level 1). Returns fresh copies with `n` always set
 * (1 for single items) and `price` (= offerPrice), so they are safe to mutate and to pass to profile.buy().
 * @param {number} level
 * @param {object} [trader]
 * @returns {{id: string, minLevel: number, n: number, price: number}[]}
 */
export function offersFor(level, trader = BROKER) {
  const lv = Number(level) >= 1 ? Number(level) : 1;
  return ((trader && trader.offers) || []).filter((o) => o.minLevel <= lv && ITEMS[o.id])
    .map((o) => ({ ...o, n: o.n || 1, price: offerPrice(o, trader) }));
}

/**
 * Buy price of one offer (whole pack) in CR, rounded. Unknown item → 0.
 * @param {{id: string, n?: number}} offer
 * @param {object} [trader]
 * @returns {number}
 */
export function offerPrice(offer, trader = BROKER) {
  const d = offer && ITEMS[offer.id];
  if (!d) return 0;
  return Math.round((d.value || 0) * (offer.n || 1) * ((trader && trader.buyMul) || 1.25));
}
