// Jobs of the five traders beside Minato (data), and what Minato asks of an old hand. Same shape as js/data/tasks.js; every
// desc is written in the voice of `giver`. A finished job also counts for the trust of its giver (reward.trust, else reward.cr).
const any = 'any';

export const TRADER_TASKS = [
  // ---- ヨイチ: how the shooting is done
  {
    id: 'yo_pistol', name: 'まずは片手で', giver: 'yoichi',
    desc: '長物は誰が撃っても当たる。拳銃で六人。話はそれからだ。',
    goal: { type: 'kill', map: any, wclass: 'pistol', n: 6 },
    reward: { cr: 6000, xp: 500, items: [['tool_gun_brush', 1], ['a9_ap', 30]] }, requires: [], minLevel: 2,
  },
  {
    id: 'yo_head', name: '息を止める', giver: 'yoichi',
    desc: '胴には板が入ってる。頭には、たいてい何もない。五人、息を止めて撃て。',
    goal: { type: 'kill', map: any, head: true, n: 5 },
    reward: { cr: 13000, xp: 1100, items: [['st_pr_akari', 1]] }, requires: ['yo_pistol'], minLevel: 5,
  },
  {
    id: 'yo_shot', name: '散弾の間合い', giver: 'yoichi',
    desc: 'ウォーデンは板を着てる。散弾で倒すなら、息のかかる近さまで寄れ。',
    goal: { type: 'kill', map: any, faction: 'warden', wclass: 'shotgun', n: 4 },
    reward: { cr: 18000, xp: 1500, items: [['sg_umigara', 1], ['a12_mag', 24]] }, requires: ['yo_pistol'], minLevel: 7,
  },
  {
    id: 'yo_long', name: '霧の向こうを撃つ', giver: 'yoichi',
    desc: '近づかれる前に終わらせるのが、いちばん静かだ。霧の薄い日に、遠くから四人。',
    goal: { type: 'kill', map: any, from: 15, n: 4 },
    reward: { cr: 26000, xp: 2200, items: [['st_sc_yagura', 1]] }, requires: ['yo_head'], minLevel: 8,
  },
  {
    id: 'yo_regular', name: '棚の奥の客', giver: 'yoichi',
    desc: '棚の奥は、顔なじみにしか見せない。顔なじみになれ。それだけだ。',
    goal: { type: 'trust', trader: 'yoichi', n: 3 },
    reward: { cr: 30000, xp: 2600, items: [['ar_akaashi', 1], ['a556_mt', 60]] }, requires: ['yo_head'], minLevel: 8,
  },
  // ---- ナギ: the clinic
  {
    id: 'na_shelf', name: '空いた薬棚', giver: 'nagi',
    desc: '棚が空のまま患者を迎えたくないの。医療器材なら何でも助かる。薬と包帯は足りてる。',
    goal: { type: 'handover', cat: 'medsup', n: 5 },
    reward: { cr: 6500, xp: 500, items: [['med_boatbox', 1]] }, requires: [], minLevel: 2,
  },
  {
    id: 'na_water', name: '湯を沸かす', giver: 'nagi',
    desc: '煮沸するにも火がいる。燃料缶を三つ。重いのは分かってる。',
    goal: { type: 'handover', item: 'j_fuel', n: 3 },
    reward: { cr: 9000, xp: 700, items: [['food_jubako', 1], ['drink_thermos', 2]] }, requires: ['na_shelf'], minLevel: 3,
  },
  {
    id: 'na_return', name: '帰ってくる練習', giver: 'nagi',
    desc: '三回続けて、自分の足で帰ってきて。私の仕事を増やさないこと。',
    goal: { type: 'streak', n: 3 },
    reward: { cr: 12000, xp: 1200, items: [['med_rollkit', 1], ['med_in_hm1', 1]] }, requires: ['na_shelf'], minLevel: 4,
  },
  {
    id: 'na_book', name: '観測員の走り書き', giver: 'nagi',
    desc: '白潮の前に倒れた観測員がいた。手帳に、何か書き残してあるはず。',
    goal: { type: 'handover', item: 'g_dc_notebook', n: 1 },
    reward: { cr: 27000, xp: 1900, items: [['med_doctorbag', 1]] }, requires: ['na_return'], minLevel: 6,
  },
  {
    id: 'na_white', name: '白い水の中身', giver: 'nagi',
    desc: '手帳の通りなら、中和できる。試すのに白潮サンプルが二本いる。割らないで。',
    goal: { type: 'handover', item: 'v_fogvial', n: 2 },
    reward: { cr: 52000, xp: 3200, items: [['med_in_fn2', 2], ['aux_panorama', 1]] }, requires: ['na_book'], minLevel: 9,
  },
  // ---- カンナ: the workshop
  {
    id: 'ka_cloth', name: '糸と布と', giver: 'kanna',
    desc: '継ぎ当てにする布が足りないんだ。古着でもなんでも、五点。',
    goal: { type: 'handover', cat: 'cloth', n: 5 },
    reward: { cr: 6500, xp: 500, items: [['bp_canvas', 1]] }, requires: [], minLevel: 2,
  },
  {
    id: 'ka_wear', name: '着こなしの確かめ', giver: 'kanna',
    desc: '縫い目は動いてみなきゃ分からない。三回出て、三回帰っておいで。',
    goal: { type: 'extract', map: any, n: 3 },
    reward: { cr: 9000, xp: 900, items: [['vest_hoop', 1]] }, requires: ['ka_cloth'], minLevel: 4,
  },
  {
    id: 'ka_plate', name: '板の割れる音', giver: 'kanna',
    desc: 'ウォーデンの板がどう割れるか知りたい。八人分、見てきてよ。',
    goal: { type: 'kill', map: any, faction: 'warden', n: 8 },
    reward: { cr: 24000, xp: 2000, items: [['vest_cross', 1]] }, requires: ['ka_wear'], minLevel: 7,
  },
  {
    id: 'ka_racks', name: '三つの衣装箱', giver: 'kanna',
    desc: '集めたものは、そろって初めて値打ちが出る。三組、そろえてごらん。',
    goal: { type: 'sets', n: 3 },
    reward: { cr: 42000, xp: 2800, items: [['helm_offshore', 1]] }, requires: ['ka_wear'], minLevel: 8,
  },
  // ---- トウジ: tools and loud things
  {
    id: 'to_open', name: '開けて、閉めない', giver: 'toji',
    desc: '錠ってのは、開けた数だけうまくなる。六つ開けてこい。やり方は聞かねえ。',
    goal: { type: 'unlock', map: any, n: 6 },
    reward: { cr: 8000, xp: 800, items: [['tool_lock_picks', 1]] }, requires: [], minLevel: 3,
  },
  {
    id: 'to_bang', name: '缶の使い方', giver: 'toji',
    desc: '缶は投げて三つ数える。物陰にいる奴ほど、よく効くぞ。四人だ。',
    goal: { type: 'kill', map: any, wclass: 'throw', n: 4 },
    reward: { cr: 12000, xp: 1100, items: [['th_frag_stick', 3], ['th_flash_std', 2]] }, requires: ['to_open'], minLevel: 4,
  },
  {
    id: 'to_parts', name: '機械は待ってる', giver: 'toji',
    desc: '工場の機械を一台ずつ起こしてる。産業部品を六つ、頼む。',
    goal: { type: 'handover', cat: 'ind', n: 6 },
    reward: { cr: 15000, xp: 1300, items: [['tool_arm_torch', 1]] }, requires: ['to_open'], minLevel: 5,
  },
  {
    id: 'to_keyholes', name: '鍵穴四十', giver: 'toji',
    desc: '四十も開けりゃ、錠のほうから声をかけてくる。本当だ。',
    goal: { type: 'unlock', map: any, n: 40 },
    reward: { cr: 56000, xp: 3600, items: [['tool_lock_elec', 1], ['key_vault', 1]] }, requires: ['to_parts'], minLevel: 9,
  },
  // ---- ユラ: names and stories
  {
    id: 'yu_names', name: '名前のあるもの', giver: 'yura',
    desc: '拾ったものには名前があるの。まずは百二十、覚えてきて。',
    goal: { type: 'dex', n: 120 },
    reward: { cr: 5000, xp: 500, items: [['key_port_25', 1]] }, requires: [], minLevel: 2,
  },
  {
    id: 'yu_paper', name: '紙の声', giver: 'yura',
    desc: '紙はしゃべらないけど、並べると話が通じるの。文書を五点、見せて。',
    goal: { type: 'handover', cat: 'doc', n: 5 },
    reward: { cr: 12000, xp: 900, items: [['key_port_19', 1]] }, requires: ['yu_names'], minLevel: 3,
  },
  {
    id: 'yu_pages', name: '図鑑の四分の一', giver: 'yura',
    desc: '四百五十。やっと四分の一だけど、ここまで来た人は少ないよ。',
    goal: { type: 'dex', n: 450 },
    reward: { cr: 34000, xp: 2600, items: [['key_refinery_17', 1], ['key_shipyard_16', 1]] }, requires: ['yu_names'], minLevel: 6,
  },
  {
    id: 'yu_shelf', name: '並べてこそ', giver: 'yura',
    desc: '八組そろったら、うちの二階を見せてあげる。ずっと鍵をかけてるの。',
    goal: { type: 'sets', n: 8 },
    reward: { cr: 120000, xp: 7000, items: [['key_shipyard_12', 1], ['key_port_09', 1]] }, requires: ['yu_pages'], minLevel: 11,
  },
  {
    id: 'yu_close', name: '目録を閉じるまで', giver: 'yura',
    desc: '千を超えたら、もう私の知らないものばかり。そこから先は、教えて。',
    goal: { type: 'dex', n: 1000 },
    reward: { cr: 180000, xp: 12000, items: [['x_key_master', 1]] }, requires: ['yu_pages'], minLevel: 13,
  },
  // ---- ミナト: for an old hand
  {
    id: 'mi_night', name: '今夜の目玉', giver: 'minato',
    desc: '黒崎の奥には、まだ誰も手を付けてない棚がある。一晩で十五万。やれるか。',
    goal: { type: 'loot_value', map: 'shipyard', n: 150000 },
    reward: { cr: 60000, xp: 4200, items: [['bp_alloyframe', 1]] }, requires: ['keel_breaker'], minLevel: 9,
  },
  {
    id: 'mi_heads', name: '三つの縄張り', giver: 'minato',
    desc: '親玉を片付けても、すぐ次が座る。それでも三度やれば、しばらくは静かになる。',
    goal: { type: 'kill', map: any, faction: 'boss', n: 3 },
    reward: { cr: 160000, xp: 9000, items: [['ar_shirohaya', 1], ['a68_ap', 60]] }, requires: ['keel_breaker'], minLevel: 11,
  },
  {
    id: 'mi_steps', name: '霧に慣れた足', giver: 'minato',
    desc: '七回続けて帰ってきた奴を、俺は一人しか知らない。二人目になってみせろ。',
    goal: { type: 'streak', n: 7 },
    reward: { cr: 150000, xp: 9000, items: [['bp_overwinter', 1]] }, requires: ['mi_night'], minLevel: 12,
  },
  {
    id: 'mi_morning', name: '白い朝', giver: 'minato',
    desc: '沖で鐘が鳴ってる。あの夜と同じだ。朝までに三十万、担いで帰ってこい。それで、この町を買い戻す。',
    goal: { type: 'loot_value', map: 'shipyard', n: 300000 },
    reward: { cr: 600000, xp: 25000, items: [['vest_frame', 1], ['helm_quad', 1]] }, requires: ['mi_heads', 'mi_steps'], minLevel: 15,
  },
];
