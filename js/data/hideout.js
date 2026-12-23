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
    desc: '拾った素材で弾薬や医薬品、投げ物、銃の部品、工具を作る。',
    levels: [
      { cr: 15000, items: [['j_bolts', 2]], minLevel: 1, effect: '9mm弾、包帯、発炎筒などを作れる' },
      { cr: 45000, items: [['v_tools', 1], ['j_wires', 3]], minLevel: 3, effect: '5.56mm弾、救急キット、解錠具なども作れる' },
      { cr: 120000, items: [['v_board', 2], ['j_fuel', 2]], minLevel: 5, effect: '7.62mm弾、AP弾、手術具、補修剤なども作れる' },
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
  // 潮の記憶. All these materials can be found outside locked boxes and are also wanted in barter.
  { id: 'r_t_md_knot', bench: 1, in: [['g_t_cloth_salt', 1]], fee: 150, out: ['md_t_knot', 1] },
  { id: 'r_t_md_clamp', bench: 1, in: [['g_t_cloth_liner', 1], ['g_t_hard_cliplock', 1]], fee: 150, out: ['md_t_clamp', 1] },
  { id: 'r_t_md_reed', bench: 1, in: [['g_t_build_gap', 1], ['g_t_cloth_wrist', 1]], fee: 100, out: ['md_t_reed', 1] },
  { id: 'r_t_th_pier', bench: 1, in: [['g_t_ind_button', 1]], fee: 150, out: ['th_t_pier', 1] },
  { id: 'r_t_th_spark', bench: 1, in: [['g_t_elec_lighttip', 1]], fee: 250, out: ['th_t_spark', 1] },
  { id: 'r_t_th_pearl', bench: 1, in: [['g_t_chem_sheet', 1]], fee: 200, out: ['th_t_pearl', 1] },
  { id: 'r_t_tac_loop', bench: 1, in: [['g_t_elec_braid', 1], ['g_t_elec_bellbat', 1]], fee: 650, out: ['tac_t_loop', 1] },
  { id: 'r_t_grp_feather', bench: 1, in: [['g_t_cloth_wool', 1], ['g_t_build_mesh', 1]], fee: 400, out: ['grp_t_feather', 1] },
  { id: 'r_t_kit_wax', bench: 1, in: [['g_t_chem_wax', 1], ['g_t_chem_rag', 1]], fee: 350, out: ['kit_t_wax', 1] },
  { id: 'r_t_md_lantern', bench: 2, in: [['g_t_medsup_tray', 1], ['g_t_cloth_hood', 1]], fee: 500, out: ['md_t_lantern', 1] },
  { id: 'r_t_md_air', bench: 2, in: [['g_t_build_tape', 1], ['g_t_cloth_belt', 1]], fee: 1000, out: ['md_t_air', 1] },
  { id: 'r_t_md_foam', bench: 2, in: [['g_t_medsup_cotton', 1], ['g_t_cloth_night', 1]], fee: 1050, out: ['md_t_foam', 1] },
  { id: 'r_t_th_buoy', bench: 2, in: [['g_t_ind_inlet', 1], ['g_t_hard_shim', 1]], fee: 500, out: ['th_t_buoy', 1] },
  { id: 'r_t_th_blink', bench: 2, in: [['g_t_elec_trace', 1], ['g_t_elec_bellbat', 1]], fee: 550, out: ['th_t_blink', 1] },
  { id: 'r_t_th_door', bench: 2, in: [['g_t_ind_gear', 1], ['g_t_build_mat', 1]], fee: 750, out: ['th_t_door', 1] },
  { id: 'r_t_st_lens', bench: 2, in: [['g_t_ind_meter', 1], ['g_t_medsup_glasses', 1]], fee: 1600, out: ['st_t_lens', 1] },
  { id: 'r_t_mag_kes_bay', bench: 2, in: [['g_t_hard_spring', 1], ['g_t_ind_sieve', 1]], fee: 500, out: ['mag_t_kes_bay', 1] },
  { id: 'r_t_stk_hide', bench: 2, in: [['g_t_cloth_belt', 1], ['g_t_hard_bead', 1]], fee: 1050, out: ['stk_t_hide', 1] },
  { id: 'r_t_kit_reedkey', bench: 2, in: [['g_t_tool_awl', 1], ['g_t_hard_spring', 1]], fee: 800, out: ['kit_t_reedkey', 1] },
  { id: 'r_t_md_field', bench: 3, in: [['g_t_medsup_clamp', 1], ['g_t_medsup_box', 1]], fee: 2750, out: ['md_t_field', 1] },
  { id: 'r_t_md_mistgel', bench: 3, in: [['g_t_medsup_coldcase', 1], ['g_t_chem_dryer', 1]], fee: 1650, out: ['md_t_mistgel', 1] },
  { id: 'r_t_th_nook', bench: 3, in: [['g_t_ind_gearhead', 1], ['g_t_ind_belt', 1]], fee: 1000, out: ['th_t_nook', 1] },
  { id: 'r_t_mz_comb', bench: 3, in: [['g_t_tool_bar', 1], ['g_t_ind_pinrun', 1]], fee: 850, out: ['mz_t_comb', 1] },
  { id: 'r_t_inr_tooth', bench: 3, in: [['g_t_ind_gear', 1], ['g_t_hard_washer', 1]], fee: 1700, out: ['inr_t_tooth', 1] },
  { id: 'r_t_brl_trn_bay', bench: 3, in: [['g_t_tool_spanner', 1], ['g_t_hard_hasp', 1]], fee: 800, out: ['brl_t_trn_bay', 1] },
  { id: 'r_t_kit_enamel', bench: 3, in: [['g_t_chem_resin', 1], ['g_t_tool_torch', 1]], fee: 2150, out: ['kit_t_enamel', 1] },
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
