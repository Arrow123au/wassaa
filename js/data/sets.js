// FOGLINE — collections. A set asks for one piece of each item; the last one brings the reward, and some a lasting bonus.
// { id, name, by: trader, desc, items: [ids], reward: { cr, items: [[id, n]], trust, perk: { id: value } } }

/**
 * Lasting bonuses. `n` in the text is the value. Where they work: carry, stam, search, quiet, aim, hear, sight, fog, thirst,
 * hunger in a raid (raid/body.js fx, over body.base); pry raid/lock.js; the others in js/game (care, dex, profile).
 */
export const PERKS = {
  carry: '楽に持てる重さ +n kg', stam: 'スタミナ +n%', search: '探す速さ +n%', quiet: '足音 -n%', aim: '射撃の安定 +n%', hear: '聞こえる距離 +n%',
  sight: '霧の中の視界 +n%', fog: '白潮への耐性 +n%', thirst: '水分の減り -n%', hunger: '満腹度の減り -n%', pry: '錠を外す時間 -n%',
  sell: '売値 +n%', xp: '経験値 +n%', fix: '修理代 -n%', care: '治療費 -n%', rest: '出撃の合間の回復 +n%', ins: '保険で戻る見込み +n%', rumor: '噂が立つ見込み +n%',
};
export const perkText = (perk) => Object.entries(perk || {}).map(([k, v]) => (PERKS[k] || '').replace('n', v)).filter(Boolean).join('・');

export const SETS = [
  // ---- ユラ
  { id: 'letters', name: '届かなかった手紙', by: 'yura', desc: '封鎖の夜から、行き先のない手紙や写真ばかり集まるの。せめて一か所に。',
    items: ['g_dc_unsent', 'g_dc_bundle', 'g_dc_bottle', 'g_dc_sealed', 'g_dc_torn', 'g_dc_station'], reward: { cr: 16000, items: [['key_port_26', 1]], trust: 6000, perk: { rumor: 6 } } },
  { id: 'souvenir', name: '三港めぐり', by: 'yura', desc: '三つの港がまだ観光地だったころの、おみやげ。すべて並べてみたい。',
    items: ['g_sv_globe', 'g_sv_flare', 'g_sv_kurosaki', 'g_sv_shiomi', 'g_sv_pennant', 'g_sv_crane', 'g_sv_postcard'], reward: { cr: 9000, items: [['food_bento', 2]], trust: 4000, perk: { xp: 3 } } },
  { id: 'games', name: '畳の上の勝負', by: 'yura', desc: 'うちの二階で、昔は毎晩だれかが負けてたんだって。',
    items: ['g_ty_hanafuda', 'g_ty_goban', 'g_ty_koma2', 'g_ty_dice', 'g_ty_bei', 'g_ty_koma'], reward: { cr: 15000, items: [['tool_lock_picks', 1]], trust: 6000, perk: { pry: 8 } } },
  { id: 'stamps', name: '灯台の切手帳', by: 'yura', desc: '切手に収集帳、乗船券に日付印。六つそろうまで、気になって眠れないの。',
    items: ['g_co_ferry', 'g_co_beacon', 'g_co_block', 'g_co_album', 'g_co_ticket', 'g_of_dater'], reward: { cr: 22000, items: [['key_refinery_25', 1]], trust: 9000, perk: { sell: 1 } } },
  { id: 'moon', name: '月と波の道具', by: 'yura', desc: '作り手はちがうのに、月があれば、どこかに波が隠れてる。',
    items: ['g_ar_suzuri', 'g_ar_natsume', 'g_ar_wavechar', 'g_ar_tsuba', 'g_ar_sake', 'g_jw_obidome'], reward: { cr: 86000, items: [['aux_reticle', 1]], trust: 30000, perk: { aim: 3 } } },
  // ---- ミナト
  { id: 'watches', name: '電気のいらない時計', by: 'minato', desc: '霧の中じゃ電波時計は当てにならない。電気のいらないやつを集めてくれ。',
    items: ['v_watch', 'g_jw_pocket', 'g_jw_nurse', 'g_jw_diver', 'g_hs_alarm', 'g_hs_sand', 'g_sp_stopwatch'], reward: { cr: 24000, items: [['bp_threeday', 1]], trust: 9000, perk: { ins: 5 } } },
  { id: 'ledger', name: '三つの港の帳簿', by: 'minato', desc: '数字だけは嘘をつかない。港、製油所、造船所、三つ合わせて見てみたい。',
    items: ['g_dc_arrival', 'v_manifest', 'g_dc_tank', 'g_dc_ration', 'g_dc_rise', 'g_dc_shift', 'g_dc_footage'], reward: { cr: 32000, items: [['rig_crane', 1]], trust: 12000, perk: { sell: 2 } } },
  { id: 'bridge', name: '船橋の道具一式', by: 'minato', desc: '船はないが、船橋なら組める。見通しの立つ道具をそろえてくれ。',
    items: ['g_compass', 'g_sextant', 'g_charts', 'v_binoc', 'g_handcomp', 'g_siglamp', 'g_lantern'], reward: { cr: 92000, items: [['aux_spyglass', 1], ['bp_transport', 1]], trust: 32000, perk: { sight: 4 } } },
  // ---- ナギ
  { id: 'kitchen', name: '岸壁食堂の朝', by: 'nagi', desc: '薬より先に、温かい汁もの。食堂をもう一度開けたいの。',
    items: ['g_hs_donabe', 'g_hs_cooker', 'g_hs_deba', 'g_hs_yunomi', 'g_hs_plates', 'g_hs_ladle', 'g_hs_kyusu'], reward: { cr: 14000, items: [['food_jubako', 1], ['drink_misosoup', 2]], trust: 6000, perk: { hunger: 8, thirst: 8 } } },
  { id: 'ward', name: '診療所を開ける', by: 'nagi', desc: '診る道具がそろえば、代金はもう少し安くできる。',
    items: ['g_steth', 'g_bpcuff', 'g_oxim', 'g_thermg', 'g_otosc', 'g_needleh', 'g_msciss'], reward: { cr: 17000, items: [['med_shipbox', 1]], trust: 8000, perk: { care: 12 } } },
  { id: 'theatre', name: '手術室の灯', by: 'nagi', desc: 'ここで手術ができれば、向こう岸まで運ばずに済む人がいる。',
    items: ['g_vital', 'g_infpump', 'g_defib', 'g_centri', 'g_microsc', 'g_oxycyl', 'g_ivset'], reward: { cr: 84000, items: [['med_surgcase', 1], ['med_in_se8', 1]], trust: 34000, perk: { rest: 25 } } },
  { id: 'fogwork', name: '霧を調べる', by: 'nagi', desc: '白潮が体に何をするのか、だれも調べていない。だから私が調べる。',
    items: ['v_fogvial', 'g_dc_notebook', 'g_neutral', 'g_phind', 'g_stdsol', 'g_dc_survey', 'g_petri'], reward: { cr: 88000, items: [['med_in_fn2', 2]], trust: 32000, perk: { fog: 12 } } },
  // ---- カンナ
  { id: 'wardrobe', name: '町の人の服', by: 'kanna', desc: '持ち主が戻ったら返す。それまであたしが繕っておく。',
    items: ['g_cl_work', 'g_cl_knit', 'g_cl_coat', 'g_cl_captain', 'g_cl_cap', 'g_cl_leather', 'g_cl_boots'], reward: { cr: 16000, items: [['bp_quiet', 1]], trust: 7000, perk: { quiet: 4 } } },
  { id: 'sports', name: '港内運動会', by: 'kanna', desc: '最後の運動会は雨で流れたんだ。道具だけでもそろえたい。',
    items: ['g_sp_baseball', 'g_sp_mitt', 'g_sp_bat', 'g_sp_stopwatch', 'g_sp_trophy', 'g_sp_whistle', 'g_sp_rope'], reward: { cr: 13000, items: [['med_in_hm1', 2]], trust: 5000, perk: { stam: 5 } } },
  { id: 'loom', name: 'カンナの裁ち台', by: 'kanna', desc: '手回しのミシンがあれば、停電でも縫える。',
    items: ['g_cl_sewing', 'g_cl_tanmono', 'g_of_shears', 'g_cl_yarn', 'g_cl_tenugui', 'g_ebony'], reward: { cr: 58000, items: [['vest_skeleton', 1]], trust: 22000, perk: { fix: 10 } } },
  { id: 'pearls', name: '波から上がった宝飾', by: 'kanna', desc: '衣装は着る人がいてこそ。飾りも同じ。一度でいいからそろえて見せてよ。',
    items: ['g_jw_pearl', 'g_jw_shell', 'g_jw_strand', 'g_jw_drop', 'g_jw_comb', 'g_jw_leaf', 'g_jw_scallop'], reward: { cr: 82000, items: [['helm_tslot', 1]], trust: 30000, perk: { sell: 2 } } },
  // ---- トウジ
  { id: 'locks', name: '錠前の見本棚', by: 'toji', desc: '開け方を知るには、閉じ方からだ。ばらして見せてやる。',
    items: ['g_padlock', 'g_combil', 'g_cylinder', 'g_shroudl', 'g_kuralock', 'g_safelock', 'g_hasp'], reward: { cr: 62000, items: [['tool_lock_elec', 1]], trust: 24000, perk: { pry: 20 } } },
  { id: 'engine', name: '止まった発電機', by: 'toji', desc: '裏の発電機が三年黙ったままだ。部品さえありゃ起こせる。',
    items: ['g_piston', 'g_injector', 'g_splug', 'g_vbelt', 'g_engoil', 'g_gasket', 'v_battery'], reward: { cr: 22000, items: [['v_tools', 1], ['th_frag_cast', 3]], trust: 9000, perk: { fix: 6 } } },
  { id: 'toolbox', name: '親方の道具箱', by: 'toji', desc: '親方の箱は空のまま預かってる。そろえて返すのが筋ってもんだ。',
    items: ['v_mallet', 'g_dozuki', 'g_sumitsubo', 'g_kanna', 'g_caliper', 'g_torch', 'g_hammer'], reward: { cr: 56000, items: [['tool_gun_bag', 1]], trust: 22000, perk: { search: 8 } } },
  { id: 'yard', name: 'もう一度、船を', by: 'toji', desc: '小さくていい。浮かぶもんを一隻、造りてえんだ。',
    items: ['g_prop', 'g_dc_hull', 'g_dc_launch', 'g_rivets', 'g_shackle', 'g_tarline', 'g_moorrope', 'g_ply'], reward: { cr: 48000, items: [['rig_harpoon', 1]], trust: 20000, perk: { carry: 2 } } },
  // ---- ヨイチ
  { id: 'range', name: '射撃場の飾り棚', by: 'yoichi', desc: '焼けた射撃場の棚を思い出してる。賞杯の横にはこいつらが並んでた。',
    items: ['g_co_warden', 'g_co_safety', 'g_sp_trophy', 'g_of_fountain', 'g_co_case', 'g_ar_bear', 'v_whisky'], reward: { cr: 26000, items: [['smg_koshijiro', 1]], trust: 10000, perk: { aim: 2 } } },
  { id: 'waves', name: '途切れた電波', by: 'yoichi', desc: '夜中に無線が鳴る。だれの声か、まともな受信機で確かめたい。',
    items: ['g_vtube', 'g_txtube', 'g_yagi', 'g_rfmod', 'v_radio', 'g_spectro', 'v_spool'], reward: { cr: 74000, items: [['aux_commset', 1]], trust: 30000, perk: { hear: 8 } } },
  { id: 'orders', name: '封鎖の決まるまで', by: 'yoichi', desc: 'だれが、いつ、決めたのか。紙の順番に並べりゃ分かる。',
    items: ['g_dc_secret', 'g_dc_order', 'v_docs', 'g_dc_wall', 'g_dc_magtape', 'g_of_hotline', 'g_of_seal'], reward: { cr: 105000, items: [['ar_owashi', 1]], trust: 40000, perk: { xp: 5 } } },
  // ---- 幻
  { id: 'ship13', name: '第十三番船の遺品', by: 'minato', desc: '名簿にない船の、名簿にない荷だ。そろったら、もう何も聞かない。',
    items: ['x_bell', 'x_chrono', 'x_compass', 'x_shipbottle', 'x_gougai'], reward: { cr: 900000, items: [['bp_whaleback', 1]], trust: 200000, perk: { carry: 4, ins: 10 } } },
  { id: 'whitetide', name: '白潮を照らすもの', by: 'yura', desc: 'どれも、ひとつの夜を指してる。そろえた人には、本当のことを話すね。',
    items: ['x_fresnel', 'x_core', 'x_pearl', 'x_plate', 'x_amber'], reward: { cr: 2200000, items: [['aux_quad', 1]], trust: 300000, perk: { sight: 8, fog: 15 } } },
  { id: 'masks', name: '霧浜の蔵の奥', by: 'yura', desc: '蔵の目録には五つ書いてあるの。蔵はもう無いのにね。',
    items: ['x_screen', 'x_mask', 'x_teabowl', 'x_violin', 'x_rosewin'], reward: { cr: 1500000, items: [['helm_admiral', 1]], trust: 260000, perk: { sell: 4 } } },
  // ---- 潮の記憶. Each trader has two more requests. No regular set ever asks for a 幻.
  { id: 'tide_morning', name: '朝市の一番客', by: 'minato', desc: '一番に来るのはパン屋だ。店先で温かい茶を一杯飲んでから、売り物の数を決める。',
    items: ['g_t_house_teacup', 'g_t_house_basket', 'g_t_house_tea', 'g_t_office_tally', 'g_t_doc_bill', 'g_t_doc_photo'], reward: { cr: 4200, items: [['bp_t_baguette', 1]], trust: 2300, perk: { hunger: 3 } } },
  { id: 'tide_fare', name: '名簿の欄外', by: 'minato', desc: 'あの子の運賃は俺が払う。誰か、名前を書き入れる物を持ってきてくれ。',
    items: ['x_t_rollcall', 'x_t_whale', 'x_t_platform', 'x_t_book'], reward: { cr: 570000, items: [['bp_t_wave', 1]], trust: 140000, perk: { ins: 3, carry: 1 } } },
  { id: 'tide_rainband', name: '雨天の時刻表', by: 'yura', desc: '最終便の放送を雨音と重ねるとね、次の船を知らせる声が入ってるの。',
    items: ['g_t_house_radio', 'g_t_doc_bell', 'g_t_coll_coupon', 'g_t_coll_disc', 'g_t_doc_cassette'], reward: { cr: 15300, items: [['aux_t_whale', 1]], trust: 6400, perk: { hear: 3 } } },
  { id: 'tide_two17', name: '午前二時十七分', by: 'yura', desc: '港で星が増え、潮見で白潮が湧き、黒崎で船が動いた。同じ時刻に赤い光を見た人を、ずっと探しているの。',
    items: ['x_t_comet', 'x_t_droplet', 'x_t_heart', 'x_t_crimson'], reward: { cr: 2350000, items: [['aux_t_sea', 1]], trust: 350000, perk: { rumor: 3, xp: 4 } } },
  { id: 'tide_waiting', name: '待合室の船長', by: 'nagi', desc: '診察のとき、あの子は必ず誰かを船長にする。今日は誰を乗せていくのかな。',
    items: ['g_t_toy_bag', 'g_t_toy_disc', 'g_t_toy_cards', 'g_t_toy_block', 'g_t_doc_medical', 'g_t_medsup_heart'], reward: { cr: 9900, items: [['md_t_dock', 1]], trust: 4100, perk: { care: 3 } } },
  { id: 'tide_visits', name: '診療所の小舟', by: 'nagi', desc: '橋が落ちた向こうにも患者はいる。検査の道具を一式、舟に積んでおきたい。',
    items: ['g_t_medsup_lungs', 'g_t_medsup_tubes', 'g_t_medsup_scan', 'g_t_medsup_shroud', 'g_t_sea_rudder'], reward: { cr: 28700, items: [['md_t_raft', 1]], trust: 13000, perk: { rest: 4 } } },
  { id: 'tide_relay', name: 'たすきの行き先', by: 'kanna', desc: '最後の走者が戻っていない。記録係が預けたたすきは、私が縫ったものよ。',
    items: ['g_t_sport_armband', 'g_t_sport_hurdle', 'g_t_sport_watch', 'g_t_sport_flag', 'g_t_sport_medal'], reward: { cr: 37100, items: [['rig_t_range', 1]], trust: 14800, perk: { stam: 4 } } },
  { id: 'tide_trousseau', name: '船旗の余り布', by: 'kanna', desc: '婚礼の衣装は船旗と同じ布で作るの。沖からでも家族に見つけてもらえるように。',
    items: ['g_t_cloth_tailor', 'g_t_cloth_loom', 'g_t_cloth_bolt', 'g_t_cloth_hat', 'g_t_cloth_bride', 'g_t_cloth_buckle'], reward: { cr: 30100, items: [['rig_t_tide', 1]], trust: 12300, perk: { quiet: 3 } } },
  { id: 'tide_breathing', name: '息を止める前に', by: 'yoichi', desc: '的を外すたびに銃のせいにするな。足を鍛えて、笛が鳴ったら息を整えろ。',
    items: ['g_t_sport_pin', 'g_t_sport_target', 'g_t_sport_bag', 'g_t_sport_skip', 'g_t_sport_bat'], reward: { cr: 3500, items: [['st_t_swallow', 1]], trust: 1700, perk: { aim: 2 } } },
  { id: 'tide_interval', name: '返事の間合い', by: 'yoichi', desc: '鳴り終わりの音に耳を貸せ。水を伝ってきた、もう一つの音を拾えるはずだ。',
    items: ['x_t_waltz', 'x_t_fork', 'x_t_wave', 'x_t_depth'], reward: { cr: 730000, items: [['lmg_gomafu', 1]], trust: 195000, perk: { hear: 4, search: 5 } } },
  { id: 'tide_geartrain', name: '水門を手で回す', by: 'toji', desc: '電気は来週も来ない。水門を手回しに替えよう。まず動いていた頃の部品を見たい。',
    items: ['g_t_ind_bearing', 'g_t_ind_gearhead', 'g_t_ind_ballvalve', 'g_t_ind_cam', 'g_t_ind_pilot'], reward: { cr: 17600, items: [['kit_t_sled', 1]], trust: 8400, perk: { fix: 4 } } },
  { id: 'tide_firstline', name: '竜骨を引く日', by: 'toji', desc: '見習いに初めて線を引かせる。明日あいつの帳面に、俺の船が一隻生まれる。',
    items: ['g_t_doc_work', 'g_t_tool_cord', 'g_t_tool_sq', 'g_t_tool_spirit', 'g_t_office_measure'], reward: { cr: 7800, items: [['kit_t_reedkey', 1]], trust: 3400, perk: { pry: 2 } } },
];
