// The six people who trade with the player: what they stock, what they pay for, and how they talk.
// Prices are derived from item base values: buy = value × buyMul × n, sell = value × payRate (core applies
// durability/uses via itemutil.itemValue). The logic (trust, rotating stock, barter) is in js/game/shop.js.
import { ITEMS } from './items.js';
import { CALIBERS } from './gunsys.js';

/**
 * Minato, the broker: he always has the basics, and takes everything. offers[].n = pack size (ammo is sold in packs; omitted = 1 item).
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
    '雨の日は足音がまぎれる。油断した側から先に倒れるぞ。',
    '鴎崎の主灯が消えてから、湾の夜は一段と暗くなった。',
  ],
  /** Short reaction lines for the trade screen (optional flavour). */
  lines: {
    buy: ['死ぬなよ。あんたは上客なんだからな。', 'いい買い物だ。使い方を間違えるなよ。', '持っていけ。霧の中じゃ道具がすべてだ。', '保険は掛けたか？　後悔は帰ってからにしろ。'],
    sell: ['悪くない。港の外の連中が喜ぶ。', 'いい目をしてるな。また頼む。', 'こいつは高く売れる。お互いにな。', '潮の匂いが染みてるな。いい稼ぎだ。'],
    hot: ['ちょうど客が探してた品だ。色を付けておこう。', 'そいつは今が売り時だ。いいタイミングで持ってきたな。', '特需の品じゃないか。上乗せして払おう。'],
    poor: ['クレジットが足りない。ツケは利かないぞ。', '冷やかしなら霧の中でやってくれ。'],
    locked: ['そいつはまだ早い。もう少し顔を売ってこい。', '信用が足りない。仕事で返してくれ。'],
    levelup: ['噂は聞いてる。棚の奥の品も見せてやろう。', 'あんたなら信用できる。特別な在庫を出そう。'],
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
  /** Kinds of goods that are wanted in turn (profile.hotCat). */
  hotCats: ['elec', 'jewel', 'tool', 'doc', 'medsup', 'art', 'ind', 'coll', 'sea', 'office', 'chem', 'hard', 'toy', 'house'],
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
    { id: 'hemostat', minLevel: 1 },     // the only thing against heavy bleeding, which comes from the first raid on
    { id: 'surgkit', minLevel: 3 },
    { id: 'adrenaline', minLevel: 5 },
    { id: 'antidote', minLevel: 5 },
  ],
  buyMul: 1.25,
  sellMul: 0.4,
  /** Rotating stock (see TRADERS): a few things for the way, and one 掘り出し物 that is better than what he should have. */
  rota: [['@food', 2, 1], ['@throw:smoke', 1, 1], ['@rig', 1, 1], ['@backpack', 1, 1]],
  find: ['@weapon', '@armor', '@helmet', '@part', '@aux', '@key', '@jewel', '@coll'],
};

/**
 * Trust: turnover in CR with a trader and the player's level that each step asks for. rar: rarities of his rotating stock,
 * mul: his price (× value).
 */
export const TRUST = [
  { cr: 0, lv: 1, rar: [1, 2], mul: 1.3 },
  { cr: 45000, lv: 4, rar: [1, 3], mul: 1.27 },
  { cr: 200000, lv: 8, rar: [2, 4], mul: 1.24 },
  { cr: 650000, lv: 13, rar: [2, 5], mul: 1.2 },
];
/** Rare goods cost more than their value says: [rarity 1 .. 6]. */
export const RARE_MARKUP = [1, 1, 1.05, 1.25, 1.7, 2.5];

/** Plain rounds of every caliber; the heavy ones only for people he knows. */
const roundOffers = () => Object.keys(CALIBERS).filter((c) => ITEMS[CALIBERS[c].fmj])
  .map((c) => ({ id: CALIBERS[c].fmj, n: Math.max(5, Math.round(CALIBERS[c].stack / 2 / 5) * 5), lv: { 86: 3, 127: 3, 68: 2, 762: 2 }[c] || 1 }));

/**
 * Everybody the player can trade with. buys: tags of js/data/pools.js they pay `rate` for; base: always in stock (lv = trust);
 * rota: [tag, how many, trust from] drawn anew after every raid; service: what else they do.
 */
export const TRADERS = {
  minato: { ...BROKER, base: [], buys: [], rate: BROKER.sellMul, service: 'insurance', color: '#c9a35b' },
  yoichi: {
    id: 'yoichi', name: 'ヨイチ', title: '銃砲屋', color: '#b8683f', service: 'guns', rate: 0.5, buys: ['weapon', 'part', 'ammo'],
    about: '元は射撃場の主。銃と部品と弾を扱い、傷んだ銃を直す。',
    greeting: ['引き金は軽く、口は重く。それでいい。', '撃ったら磨け。磨かない奴の銃から先に黙る。', '霧の中じゃ、最初の一発で決まる。選んでいけ。', 'その音……遊底が泣いてるな。見せてみろ。', '夜の岬へ行くなら灯りを付けろ。闇撃ちは外す。', '油を切らすな。錆びた銃は命取りだ。'],
    lines: { buy: ['手入れは忘れるな。', '癖のある子だが、当たる。', 'いい鉄だ。無駄撃ちはするなよ。', '弾倉のばねは確かめておいた。'], sell: ['部品取りにはなる。', 'まだ撃てるな。引き取ろう。', '悪くない銃身だ。磨けば生き返る。'], poor: ['弾より軽い財布だな。', '銭が足りん。まずは生きて稼いでこい。'], locked: ['そいつは、もう少し腕を見てからだ。'], levelup: ['いい目になった。奥の棚を開けよう。', 'あんたの腕なら、こいつを預けても惜しくない。'] },
    base: roundOffers(),
    rota: [['@pistol', 3, 1], ['@smg', 3, 1], ['@shotgun', 2, 1], ['@rifle', 3, 1], ['@dmr', 2, 2], ['@sniper', 2, 2], ['@lmg', 1, 3],
      ['@ammo', 7, 1], ['@part:mag', 4, 1], ['@part:st', 3, 1], ['@part:mz', 3, 1], ['@part:grp', 2, 1], ['@part:tac', 2, 1], ['@part:stk', 2, 1], ['@part:brl', 2, 2], ['@part:inr', 2, 2], ['@lmg', 1, 2]],
  },
  nagi: {
    id: 'nagi', name: 'ナギ', title: '診療所の医者', color: '#4f9c92', service: 'clinic', rate: 0.5, buys: ['med', 'food', 'medsup', 'chem'],
    about: '封鎖のあとも町に残った医者。薬と食べ物を扱い、けがを診る。',
    greeting: ['座って。まず傷を見せて。話はそれから。', '水は飲んだ？ 霧の中では、のどの渇きに気づきにくいの。', '薬は足りてる。足りないのは、言うことを聞く患者。', 'また来たのね。歩いて来られたなら上出来。', '雨に濡れたら、まず着替えて。風邪まで診る余裕はないの。', '鴎崎の旧病棟には、まだ使える医療器材が眠ってるはずよ。'],
    lines: { buy: ['使い方は瓶に書いてある。読んでね。', '無理をする前に使うこと。', '止血帯は手の届くポケットに入れておきなさい。'], sell: ['助かるわ。待っている人がいるの。', '期限は……まあ、大丈夫そう。', '清潔なまま残ってたのね。大事に使うわ。'], poor: ['お代は次でもいい、と言いたいけれど。'], locked: ['強い薬は、知らない人には渡せない。'], levelup: ['あなたになら、強い薬も任せられそう。', 'いつも助かってるわ。診療所の予備も分けてあげる。'] },
    base: [],
    rota: [['@med', 18, 1], ['@food', 16, 1], ['@medsup', 1, 1], ['@med', 3, 3]],
  },
  kanna: {
    id: 'kanna', name: 'カンナ', title: '仕立て屋', color: '#8a7bb0', service: 'armor', rate: 0.5, buys: ['armor', 'helmet', 'aux', 'rig', 'backpack', 'cloth', 'sport'],
    about: '帆布工場の跡で防具とかばんを縫う。傷んだ防具も直す。',
    greeting: ['寸法は見れば分かる。立ってて。', '穴の空いた上着で来るの、あんたくらいだよ。', '重い鎧と速い足、どっちを取る？ 両方は高くつくよ。', '糸はある。針もある。無いのは時間だけ。', '潮風で革が硬くなってるね。貸しな、油を塗ってやる。', '夜の岬は冷えるよ。裏地の厚いのを選んでいきな。'],
    lines: { buy: ['似合う似合わないは、帰ってきてから言いな。', '縫い目は二重にしといた。', '肩の帯は締めておきな。走るときに揺れないからね。'], sell: ['ほどいて使うよ。', '血は落ちる。穴はふさぐ。', 'いい生地じゃないか。いい鞄に仕立て直せるよ。'], poor: ['布代にもならないね。'], locked: ['いい板は、いい客に出す。'], levelup: ['顔なじみ価格にしとくよ。', 'あんたは長生きしそうだね。とっておきの防具を見な。'] },
    base: [],
    rota: [['@armor', 4, 1], ['@helmet', 5, 1], ['@aux', 3, 1], ['@rig', 4, 1], ['@backpack', 4, 1]],
  },
  toji: {
    id: 'toji', name: 'トウジ', title: '修理屋', color: '#7b8f5a', service: 'tools', rate: 0.5, buys: ['kit', 'tool', 'hard', 'ind', 'build', 'sea', 'throw'],
    about: '造船所の元工員。工具と部品、それに物騒な筒を扱う。',
    greeting: ['壊れてんのは物か、人か。人なら隣だ。', 'ねじ一本で動くもんもある。捨てる前に持ってこい。', '缶の中身は聞くな。投げれば分かる。', '船は出ねえが、手は動かしとかねえとな。', '鴎崎の索道は俺らが組んだ。油さえ差せばまだ動くさ。', '夜道じゃ発炎筒が一本あるだけで命拾いするぞ。'],
    lines: { buy: ['手をはさむなよ。', '安全な道具なんてねえ。使い手しだいだ。', 'ピンを抜いたら迷わず投げろよ。'], sell: ['こりゃいい鋼だ。', 'ばらせば三つは作れる。', 'いい工具だ。手になじむまで使い込んであるな。'], poor: ['ただで持ってく気か。'], locked: ['素人にゃ渡せねえ。'], levelup: ['もう素人じゃねえな。好きに見ていけ。', 'あんたなら使いこなせるだろ。特製の筒も並べておくぜ。'] },
    base: [],
    rota: [['@throw:frag', 2, 1], ['@throw:smoke', 1, 1], ['@throw:flash', 1, 1], ['@throw:fire', 1, 1], ['@throw:decoy', 1, 1], ['@throw:gas', 1, 2], ['@throw:flare', 1, 1], ['@kit', 8, 1], ['@hard', 2, 1], ['@tool', 1, 1], ['@ind', 1, 2]],
  },
  yura: {
    id: 'yura', name: 'ユラ', title: '古物と噂', color: '#b06a86', service: 'rumor', rate: 0.5, buys: ['key', 'doc', 'book', 'elec', 'jewel', 'art', 'coll', 'souv', 'toy', 'charm', 'slip'],
    about: '質屋の娘。鍵と書類と古物を扱い、幻の品の噂をどこからか聞いてくる。',
    greeting: ['しっ。……いま、鍵の音がした。', '持ち主のいない物には、だいたい物語がついてる。', '噂は商品。でも、最初の一つはおまけ。', '本物？ 本物だと思う人がいれば、本物だよ。', '鴎崎の地下潮位渠、番号札のついた木箱が眠ってるんだって。', '通信室で耳をすませてみて。受信機の場所くらいは聞こえるから。'],
    lines: { buy: ['なくさないで。二本目はないから。', '開けたら、何があったか教えて。', 'その鍵、冷たいでしょう。ずっと海のそばにあったから。'], sell: ['ふふ、これは待ってる人がいる。', '傷も値打ちのうち。', 'いい古物ね。封鎖の前の匂いが残ってる。'], poor: ['物語だけなら、ただで聞かせてあげる。'], locked: ['それを知るには、まだ早い。'], levelup: ['あなたには、ほんとうの噂を話すね。', 'ここまで集めてくれたお礼。秘密の引き出しも開けてあげる。'] },
    base: [],
    rota: [['@key', 6, 1], ['@charm', 2, 1], ['@elec', 2, 1], ['@doc', 1, 1], ['@coll', 2, 2], ['@jewel', 1, 2], ['@art', 1, 3]],
  },
};
export const TRADER_IDS = Object.keys(TRADERS);

const buyer = new Map();
for (const id of TRADER_IDS) for (const tag of TRADERS[id].buys) buyer.set(tag, id);
/** Who pays most for a kind of item: [trader id, share of the value]. Minato takes whatever nobody else wants. */
export function payRate(d) {
  const id = (d.cat && buyer.get(d.cat)) || buyer.get(d.type === 'tool' ? 'kit' : d.type) || 'minato';
  return [id, TRADERS[id].rate];
}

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
