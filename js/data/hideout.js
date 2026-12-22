// Hideout (隠れ家) data: module levels and costs, bench recipes, drift-net catch tables.
// Logic lives in js/game/hideout.js. Every cost item is paid from the stash only (never the loadout).
// Balance (base values): level 1 of every module costs 10–40k CR (2–3 ordinary raids), the full set 1.14M CR.

/** Highest level of every module (level 0 = not built). */
export const HIDEOUT_MAX = 3;

/** Module ids in display order. */
export const MODULE_IDS = ['bench', 'store', 'med', 'net', 'safe'];

/**
 * MODULES[id].levels[i] describes level i + 1:
 *   cr        CR cost
 *   items     [[itemId, count]] paid from the stash (issued items and partly used meds never count)
 *   minLevel  required player level
 *   effect    short Japanese effect line (UI)
 * plus module-specific effect fields:
 *   net:  rolls (catches per applied raid), cap (tray size), table (NET_TABLES key)
 *   med:  hpBonus (% more HP in every part of the body), healMul (med use time ×), bleedMul (bleed damage ×); every level also
 *         lets wounds heal faster between raids (REST in js/game/care.js)
 *   safe: pouch [w, h] (safe pouch size)
 *   store: rows (height of the stash)
 */
export const MODULES = {
  bench: {
    id: 'bench', name: '作業台', icon: 'bench',
    desc: '拾ったガラクタを弾薬や医薬品に加工する。',
    levels: [
      { cr: 15000, items: [['j_bolts', 2]], minLevel: 1, effect: '9mm弾と包帯を作れる' },
      { cr: 45000, items: [['v_tools', 1], ['j_wires', 3]], minLevel: 3, effect: '5.56mm弾・散弾・止血帯・救急キットも作れる' },
      { cr: 120000, items: [['v_board', 2], ['j_fuel', 2]], minLevel: 5, effect: '7.62mm弾・AP弾・外科キット・吸入器も作れる' },
    ],
  },
  net: {
    id: 'net', name: '漂着網', icon: 'net',
    desc: '岸に網を張っておく。2分以上出撃していれば、戻るたびに何かが流れ着く。',
    levels: [
      { cr: 10000, items: [['j_wires', 2]], minLevel: 1, rolls: 1, cap: 3, table: 'shore', effect: '2分以上の出撃で漂着物を1点（トレイ3枠）' },
      { cr: 40000, items: [['j_fuel', 1], ['j_tape', 2]], minLevel: 3, rolls: 1, cap: 4, table: 'tide', effect: '良い品が混ざる（トレイ4枠）' },
      { cr: 100000, items: [['v_battery', 1], ['v_radio', 1]], minLevel: 5, rolls: 2, cap: 6, table: 'tide', effect: '2分以上の出撃で漂着物を2点（トレイ6枠）' },
    ],
  },
  med: {
    id: 'med', name: '医務室', icon: 'med',
    desc: '体を鍛え、傷を休ませる部屋。出撃と出撃の間の回復も早くなる。',
    levels: [
      { cr: 20000, items: [['bandage', 3]], minLevel: 2, hpBonus: 10, healMul: 1, bleedMul: 1, effect: '最大HP +10%・回復 1.5倍' },
      { cr: 60000, items: [['medkit', 2], ['j_tape', 2]], minLevel: 4, hpBonus: 10, healMul: 0.75, bleedMul: 1, effect: '最大HP +10%・治療時間 -25%・回復 2倍' },
      { cr: 150000, items: [['surgkit', 1], ['v_ampoule', 1]], minLevel: 6, hpBonus: 20, healMul: 0.75, bleedMul: 0.75, effect: '最大HP +20%・治療時間 -25%・出血 -25%・回復 2.5倍' },
    ],
  },
  store: {
    id: 'store', name: '倉庫の棚', icon: 'box',
    desc: '棚を組んで、倉庫に積める量を増やす。',
    levels: [
      { cr: 25000, items: [['j_bolts', 3], ['j_wires', 2]], minLevel: 2, rows: 50, effect: '倉庫 50段（+10段）' },
      { cr: 90000, items: [['v_tools', 2], ['j_valve', 3]], minLevel: 4, rows: 62, effect: '倉庫 62段（+22段）' },
      { cr: 240000, items: [['v_board', 2], ['v_manifest', 2]], minLevel: 7, rows: 80, effect: '倉庫 80段（+40段）' },
    ],
  },
  safe: {
    id: 'safe', name: '金庫', icon: 'safe',
    desc: '倒れても中身が残るセーフポーチを広げる。メイン武器とアーマーは入らない。', // inventory.js pouchRefuses
    levels: [
      { cr: 40000, items: [['v_docs', 1], ['v_board', 1]], minLevel: 3, pouch: [3, 2], effect: 'セーフポーチ 3×2' },
      { cr: 180000, items: [['v_ring', 2], ['v_drive', 1]], minLevel: 5, pouch: [3, 3], effect: 'セーフポーチ 3×3' },
      { cr: 360000, items: [['v_goldbar', 1], ['v_fogvial', 1]], minLevel: 7, pouch: [4, 3], effect: 'セーフポーチ 4×3' },
    ],
  },
};

/**
 * Bench recipes. bench = bench level that unlocks it; in = [[itemId, count]] taken from the stash;
 * fee = CR; out = [itemId, count] placed into the stash.
 * Invariant (tests/hideout.test.mjs): sell value of the output < sell value of the inputs + fee, and below the
 * broker's price for any input he sells, so crafting is never a money loop; it saves CR against buying instead.
 */
export const RECIPES = [
  { id: 'r_a9', bench: 1, in: [['j_bolts', 1], ['j_wires', 1]], fee: 200, out: ['a9_fmj', 30] },
  { id: 'r_bandage', bench: 1, in: [['j_tape', 1]], fee: 300, out: ['bandage', 2] },
  { id: 'r_a556', bench: 2, in: [['j_bolts', 2], ['j_wires', 1]], fee: 300, out: ['a556_fmj', 30] },
  { id: 'r_buck', bench: 2, in: [['j_bolts', 1], ['j_tape', 1]], fee: 100, out: ['a12_buck', 20] },
  { id: 'r_hemostat', bench: 2, in: [['bandage', 1], ['j_tape', 1]], fee: 300, out: ['hemostat', 1] },
  { id: 'r_medkit', bench: 2, in: [['bandage', 2], ['j_tape', 1]], fee: 1000, out: ['medkit', 1] },
  { id: 'r_a762', bench: 3, in: [['j_bolts', 2], ['j_fuel', 1]], fee: 200, out: ['a762_fmj', 30] },
  { id: 'r_a556ap', bench: 3, in: [['j_wires', 2], ['j_bolts', 1]], fee: 600, out: ['a556_ap', 20] },
  { id: 'r_a762ap', bench: 3, in: [['j_valve', 2], ['j_wires', 2]], fee: 850, out: ['a762_ap', 15] },
  { id: 'r_surgkit', bench: 3, in: [['medkit', 1], ['j_tape', 2]], fee: 2400, out: ['surgkit', 1] },
  { id: 'r_antidote', bench: 3, in: [['medkit', 1], ['j_filter', 2]], fee: 1400, out: ['antidote', 1] },
];

/** The net only catches after raids that lasted at least this long (s): quick deploy-and-abandon runs bring nothing. */
export const NET_MIN_RAID_TIME = 120;

/**
 * Drift-net catch tables: [itemId, weight, count?]. 'shore' (Lv1) is mostly junk; 'tide' (Lv2+) mixes in cheap
 * valuables. Average base value per catch: shore ≈ 555 CR, tide ≈ 1,140 CR.
 */
export const NET_TABLES = {
  shore: [
    ['j_bolts', 24], ['j_wires', 21], ['j_tape', 21], ['j_valve', 10], ['j_filter', 4], ['j_fuel', 6], ['v_canned', 10], ['v_lighter', 4],
  ],
  tide: [
    ['j_bolts', 15], ['j_wires', 15], ['j_tape', 13], ['j_valve', 8], ['j_filter', 5], ['j_fuel', 8], ['v_canned', 7], ['v_lighter', 7],
    ['v_phone', 6], ['v_radio', 4], ['v_gauge', 4], ['v_board', 2], ['v_battery', 2],
  ],
};
