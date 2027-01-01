// FOGLINE — the main story 霧が晴れる日: who put out the lighthouse of 鴎崎, why, and how it burns again.
// Six chapters in two lanes (the glass / people and fuel), so that there is always something to choose; they meet in the last request.
// Nobody in town tells all he knows: every trader holds one piece of that night, like the five pieces of the lens.
//
// A request is written like those in js/data/tasks.js. New here:
//   tale          what has come out by it; told when the reward is collected, kept in the list of finished requests
//   reward.perk   id of PERKS: stays for good (js/game/campaign.js)
//   goal.place    zone id: the thing asked for lies in a box of that district while the request is open (js/raid/errand.js)
//   goal.type     visit (districts, all in one raid), wanted (a person with a name), notices (from the board)
//   goal.when / hush / peace / whole / under / home / stay: conditions, see goalText() in js/data/tasks.js

/** Where a card for the crossing waits while the story leads to the atoll and he has none: every try costs one (spareCard() in js/game/atoll.js). */
export const SPARE_CARD = { map: 'cape', place: 'pilots' };

/** What stays for good. kind: what it does (one place each), v: how much. */
export const PERKS = {
  aid:    { kind: 'aid', v: 70, name: '出発前の手当て', text: '出撃のたびに、傷んだ部位を7割まで治し、水分と空腹も7割まで満たす' },
  rows1:  { kind: 'rows', v: 10, name: '棚板の継ぎ足し', text: '倉庫が10段ふえる' },
  ins:    { kind: 'ins', v: 20, name: '保険屋の判', text: '保険料が20%安くなる' },
  sell:   { kind: 'sell', v: 3, name: '目利きの札', text: 'どの商人にも3%高く売れる' },
  pouch1: { kind: 'pouch', v: 1, name: '縫い足したポーチ', text: 'セーフポーチが一回り大きくなる' },
  care:   { kind: 'care', v: 20, name: '診療所の顔なじみ', text: '診療所の治療費が20%安くなる' },
  buy:    { kind: 'buy', v: 3, name: '武器庫の鍵仲間', text: '仕入れ値が3%安くなる' },
  rows2:  { kind: 'rows', v: 10, name: '滑車つきの棚', text: '倉庫がさらに10段ふえる' },
  fast:   { kind: 'fast', v: 1, name: '早い船', text: '保険で戻る荷が、次の出撃を待たずに届く' },
  board:  { kind: 'board', v: 1, name: '掲示板の顔', text: '張り紙が4枚まで貼り出される' },
  fee:    { kind: 'fee', v: 20, name: '職人の手間賃', text: '作業台の費用と修理代が20%安くなる' },
  rumor:  { kind: 'rumor', v: 30, name: '噂の集まる耳', text: '幻の品の噂が、3割ほど届きやすくなる' },   // a share, not points: rumorChance in js/game/dex.js (each rumour is a 幻 for certain)
  keep:   { kind: 'keep', v: 2, name: '二重底', text: '霧浜の外でも、拾った2マスまでの品を1点だけセーフポーチに入れられる' },
  pouch2: { kind: 'pouch', v: 1, name: '灯の縫い取り', text: 'セーフポーチがもう一回り大きくなる' },
};

export const CHAPTERS = [
  { id: 1, name: '消えた灯', level: 1, lead: '封鎖の夜、鴎崎灯台の灯が消えた。白い霧はその夜に湧いて、今も晴れない。誰が、なぜ消したのか。' },
  { id: 2, name: '火の番', level: 3, lead: 'レンズは砕けたのではなく、五つに外されていた。次の一片は、潮見の消防隊が預かったという。' },
  { id: 3, name: '船大工の約束', level: 5, lead: '外した硝子は、はめる枠がなければ灯にならない。枠の図を引いたのは、黒崎の棟梁だ。' },
  { id: 4, name: '岬の夜', level: 7, lead: '残る岸は鴎崎。灯を消した者も、消したわけも、岬に残っている。' },
  { id: 5, name: '灯を待つ人', level: 9, lead: '最後の一片は、十三番船を追って沖へ渡った。灯台に火が入るまでに、人と油もそろえなければならない。' },
  { id: 6, name: '霧が晴れる日', level: 11, lead: '遠凪環礁に、十三番船の鐘がある。最後の一片を持ち帰り、鴎崎に灯をともす。' },
];

const GLASS = 'dawn_shard';

/** In the order they are told. `ch`: chapter. `part`: this one brings a piece of the lens home (1–5). */
export const STORY_TASKS = [
  // ------------------------------------------------------------------ 一 消えた灯 (霧浜)
  {
    id: 'dw_sea', ch: 1, name: '灯のない沖', giver: 'minato',
    desc: '臨海公園まで行って、沖を見てこい。昔はあそこから鴎崎の灯が見えた。今もまだ消えてるか、自分の目で確かめてくれ。',
    goal: { map: 'port', type: 'visit', zones: ['park'], n: 1 },
    reward: { cr: 2500, xp: 250, items: [['hemostat', 1]] }, requires: ['first_run'], minLevel: 1,
    tale: '沖は白いだけで、灯はなかった。灯台が消えたのは、封鎖と同じ夜だという。',
  },
  {
    id: 'dw_warm', ch: 1, name: '湯と明かり', giver: 'nagi',
    desc: '灯が消えてから、夜の往診は手探りなの。やかんでも、ろうそくでもいい。日用品を四つ、持ってきてくれる？',
    goal: { type: 'handover', cat: 'house', n: 4 },
    reward: { cr: 2500, xp: 250, items: [['bandage', 2]] }, requires: ['first_run'], minLevel: 1,
    tale: 'ナギは灯台の話になると、手を止めて窓の外を見る。',
  },
  {
    id: 'dw_hush', ch: 1, name: '口止めの腕章', giver: 'yoichi',
    desc: '灯台のことを聞いて回ると、白い腕章が来る。ウォーデンを二人、黙らせろ。隠す奴がいるなら、隠し事があるってことだ。',
    goal: { map: 'port', type: 'kill', faction: 'warden', n: 2 },
    reward: { cr: 4500, xp: 450, items: [['a9_ap', 20]] }, requires: ['dw_sea'], minLevel: 2,
    tale: '腕章の一人が古い命令書を持っていた。「鴎崎の灯を、二度とともすな」。',
  },
  {
    id: 'dw_doors', ch: 1, name: '往診の道', giver: 'nagi',
    desc: '夜の往診を、もう一度始めたいの。船員宿舎と網干し場を一度に回って、帰ってきて。窓に布が掛かってる家を教えて。',
    goal: { map: 'port', type: 'visit', zones: ['crewhouse', 'nets'], home: true, n: 1 },
    reward: { cr: 4000, xp: 450, items: [['medkit', 1]], perk: 'aid' }, requires: ['dw_warm'], minLevel: 1,
    tale: '窓に布のある家が七軒。灯が消えた夜、沖で鐘を聞いたという人が三人いた。',
  },
  {
    id: 'dw_glass1', ch: 1, name: '煤けた硝子', giver: 'yura', part: 1,
    desc: '煉瓦倉庫街の箱に、手のひらより厚い硝子が紛れてるって。……拾ってきて。なぜだか、胸が鳴るの。',
    goal: { map: 'port', type: 'handover', item: GLASS, place: 'brick', n: 1 },
    reward: { cr: 9000, xp: 700, items: [] }, requires: ['dw_hush'], minLevel: 2,
    tale: '青い布にくるまれた、湾曲した硝子だった。灯にかざして、ユラは言った。「灯台のね」。',
  },
  {
    id: 'dw_cloth', ch: 1, name: '五枚の布', giver: 'kanna',
    desc: '灯台の人に、同じ柄の布を五枚、急ぎで頼まれたことがあるんだ。青海波の手ぬぐいを二枚、探してきておくれ。柄を見比べたい。',
    goal: { type: 'handover', item: 'g_cl_tenugui', n: 2 },
    reward: { cr: 3500, xp: 400, items: [['hemostat', 2]] }, requires: ['dw_doors'], minLevel: 2,
    tale: '頼まれたのは、封鎖の前の日。カンナは五枚縫って、わけは聞かなかった。',
  },
  {
    id: 'dw_five', ch: 1, name: '割れたんじゃねえ', giver: 'toji',
    desc: 'あのレンズは砕けたことになってるが、違う。五つに外れるよう、俺が細工した。……枠を留めるボルトが要る。八つ頼む。続きはそれからだ。',
    goal: { type: 'handover', item: 'j_bolts', n: 8 },
    reward: { cr: 6000, xp: 700, items: [['a556_ap', 20]] }, requires: ['dw_glass1'], minLevel: 2,
    tale: 'トウジに頼んだのは、灯台守の若い弟子だった。弟子は五片を布にくるみ、別々の岸の五人に預けて回ったという。いつか、また灯すために。',
  },

  // ------------------------------------------------------------------ 二 火の番 (潮見)
  {
    id: 'dw_home', ch: 2, name: '隊長の表札', giver: 'minato',
    desc: '潮見の消防隊長が、一片を預かったらしい。隊長の家は社宅跡だ。表札でも書き置きでもいい。何か残ってないか見てきてくれ。',
    goal: { map: 'refinery', type: 'visit', zones: ['oldhomes'], n: 1 },
    reward: { cr: 6000, xp: 600, items: [['medkit', 1]] }, requires: ['dw_five'], minLevel: 3,
    tale: '戸口に書き置きがあった。「硝子は、火に強い所へ。分署の棚」。',
  },
  {
    id: 'dw_oil', ch: 2, name: '灯の飯', giver: 'toji',
    desc: '灯台の発電機は油を食う。飯を食わせなきゃ、灯はつかねえ。燃料缶を四つだ。一晩ぶんにもならねえが、始めなきゃ始まらねえ。',
    goal: { type: 'handover', item: 'j_fuel', n: 4 },
    reward: { cr: 8000, xp: 700, items: [['a12_slug', 12]] }, requires: ['dw_cloth'], minLevel: 3,
    tale: '缶の底に、トウジは小さく日付を書いた。灯台へ運ぶぶんだ。',
  },
  {
    id: 'dw_glass2', ch: 2, name: '火に強い棚', giver: 'toji', part: 2,
    desc: '消防分署の棚なら、製油所が丸ごと燃えても残る。隊長らしい隠し場所だ。取ってこい。熱で歪んでねえか、俺が見る。',
    goal: { map: 'refinery', type: 'handover', item: GLASS, place: 'foam', n: 1 },
    reward: { cr: 12000, xp: 1000, items: [['surgkit', 1]] }, requires: ['dw_home'], minLevel: 3,
    tale: '歪みひとつない。布の端に、煤けた指で「たのむ」と書いてあった。',
  },
  {
    id: 'dw_insure', ch: 2, name: '海の保険屋', giver: 'minato',
    desc: '潮見の西放水路を船で抜けられるなら、保険屋が掛け金をまけるそうだ。あそこから二度帰って、道が生きてると見せてやれ。',
    goal: { map: 'refinery', type: 'extract_via', extract: 'outfall', n: 2 },
    reward: { cr: 9000, xp: 900, items: [], perk: 'ins' }, requires: ['dw_oil'], minLevel: 3,
    tale: '保険屋は渋い顔で判を押した。「灯台が戻れば、もっと安くなるんですがね」。',
  },
  {
    id: 'dw_buyers', ch: 2, name: '硝子に群がる', giver: 'yoichi',
    desc: '硝子に値がついたと聞いて、同業者が潮見に集まった。三人減らせ。灯台の目玉を、金持ちの文鎮にはさせん。',
    goal: { map: 'refinery', type: 'kill', faction: 'rival', n: 3 },
    reward: { cr: 11000, xp: 1100, items: [['a762_fmj', 40]] }, requires: ['dw_glass2'], minLevel: 4,
    tale: '懐に、買い手の書きつけがあった。灯台を直されたくない誰かが、金を出している。',
  },
  {
    id: 'dw_rain', ch: 2, name: '雨の夜の灯', giver: 'nagi',
    desc: '雨か夜の潮見で、岸に灯を見たって患者さんがいるの。熱のせいじゃないと思う。確かめて、ちゃんと帰ってきて。',
    goal: { map: 'refinery', type: 'extract', when: ['rain', 'night'], n: 1 },
    reward: { cr: 12000, xp: 1000, items: [['antidote', 1]] }, requires: ['dw_glass2'], minLevel: 4,
    tale: '誰かが毎晩、沖に向けて小さな火をたいている。帰りを待つ人が、まだいるのだ。',
  },
  {
    id: 'dw_planks', ch: 2, name: '棚板の寸法', giver: 'kanna',
    desc: '枠だの油だの、あんたの倉庫はもう満杯だろ。建材を五つ持っておいで。棚を足してやるよ。寸法はもう測ってある。',
    goal: { type: 'handover', cat: 'build', n: 5 },
    reward: { cr: 6000, xp: 800, items: [], perk: 'rows1' }, requires: ['dw_insure'], minLevel: 4,
    tale: 'いちばん奥の一段だけ、布張りになっている。硝子を寝かせておくためだ。',
  },

  // ------------------------------------------------------------------ 三 船大工の約束 (黒崎)
  {
    id: 'dw_draft', ch: 3, name: '床に引いた図', giver: 'toji',
    desc: '現図場の床には、船の図に混じって灯台の枠の図が引いてある。棟梁の線だ。消えてねえか見て、生きて帰って、俺に教えろ。',
    goal: { map: 'shipyard', type: 'visit', zones: ['mould'], home: true, n: 1 },
    reward: { cr: 10000, xp: 1000, items: [['a556_ap', 30]] }, requires: ['dw_buyers'], minLevel: 5,
    tale: '図の隅に、鎖の絵と小さな丸。次の一片は、製鎖工場にある。',
  },
  {
    id: 'dw_frame', ch: 3, name: '枠の金物', giver: 'toji',
    desc: '枠を一から起こす。真鍮でも鋼でもいい、金物を六つだ。足りねえ分は俺が打つ。棟梁にゃ、かなわねえがな。',
    goal: { type: 'handover', cat: 'hard', n: 6 },
    reward: { cr: 9000, xp: 1000, items: [['v_tools', 1]] }, requires: ['dw_planks'], minLevel: 5,
    tale: '打ち上がった枠を木槌で叩く。三つ、間を置いて二つ。「漏れなし」と、トウジは棟梁の口ぶりで言った。',
  },
  {
    id: 'dw_glass3', ch: 3, name: '鎖の間の硝子', giver: 'toji', part: 3,
    desc: '丸の印は製鎖工場だ。鎖をしまった箱なら、重くて誰も動かさねえ。棟梁らしいや。手をはさむなよ。',
    goal: { map: 'shipyard', type: 'handover', item: GLASS, place: 'chainworks', n: 1 },
    reward: { cr: 15000, xp: 1400, items: [['hemostat', 2]] }, requires: ['dw_draft'], minLevel: 5,
    tale: '布に棟梁の字があった。「門は俺が見る。硝子は、おまえが見ろ」。',
  },
  {
    id: 'dw_eye', ch: 3, name: '目利きの札', giver: 'yura',
    desc: '灯台を直すには、お金もいるでしょう。高く買う人たちに、あなたの名前を伝えたいの。だから先に、目利きを見せて。いい品が出たら、私のところへ。',
    goal: { type: 'trust', trader: 'yura', n: 2 },
    reward: { cr: 8000, xp: 1000, items: [], perk: 'sell' }, requires: ['dw_frame'], minLevel: 5,
    tale: '札の裏に、ユラは細い字で書き足した。「この人の品は、傷も値打ちのうち」。',
  },
  {
    id: 'dw_drip', ch: 3, name: '開かない両手', giver: 'nagi',
    desc: 'あの朝、水門から運ばれてきた人は両手が開かなかった。手当ての途中で、黒崎へ戻ってしまったの。……点滴セットを三つ、お願い。',
    goal: { type: 'handover', item: 'g_ivset', n: 3 },
    reward: { cr: 11000, xp: 1100, items: [], perk: 'care' }, requires: ['dw_frame'], minLevel: 5,
    tale: 'その人が、今は「鯨骨」と呼ばれている。ナギは点滴をひとつ、棚の奥に取り分けた。',
  },
  {
    id: 'dw_silent', ch: 3, name: '撃たない夜', giver: 'yoichi',
    desc: '黒崎から、一発も撃たずに帰ってこい。……昔、撃たずに済んだ夜がある。あの静けさを、おまえにも知ってほしい。',
    goal: { map: 'shipyard', type: 'extract', hush: true, n: 1 },
    reward: { cr: 16000, xp: 1500, items: [['a762_ap', 20]] }, requires: ['dw_glass3'], minLevel: 6,
    tale: '「どうだった」とだけ、ヨイチは聞いた。返事を待たずに、また銃を磨き始めた。',
  },
  {
    id: 'dw_pouch', ch: 3, name: '破れない縫い目', giver: 'kanna',
    desc: 'セーフポーチを広げてやるよ。その前に、どこが傷むか見ておきたい。深手を負わずに二度、帰っておいで。どこの岸でもいい。',
    goal: { map: 'any', type: 'extract', whole: 90, n: 2 },
    reward: { cr: 12000, xp: 1500, items: [], perk: 'pouch1' }, requires: ['dw_eye'], minLevel: 6,
    tale: '縫い足した布は、あの五枚と同じ青海波。「余り布さ」と、カンナは目をそらした。',
  },

  // ------------------------------------------------------------------ 四 岬の夜 (鴎崎)
  {
    id: 'dw_pilots', ch: 4, name: '海図に書いた字', giver: 'yura',
    desc: '古い海図の「ここから船を呼べる」って字、私が書いたの。水先人の孫だから。……集落がまだあるか、見てきてくれる？',
    goal: { map: 'cape', type: 'visit', zones: ['pilots'], home: true, n: 1 },
    reward: { cr: 14000, xp: 1400, items: [['surgkit', 1]] }, requires: ['dw_silent'], minLevel: 7,
    tale: '柱に背くらべの傷と、「十三番へ」の走り書き。ユラの祖父は、あの船に乗ったのだ。',
  },
  {
    id: 'dw_stores', ch: 4, name: '灯台の備品庫', giver: 'toji',
    desc: '灯台の替えの部品は、岬のあちこちの錠の中だ。三つ開けてこい。持ち主は……まあ、怒りゃしねえよ。',
    goal: { map: 'cape', type: 'unlock', n: 3 },
    reward: { cr: 16000, xp: 1500, items: [['a762_ap', 20]] }, requires: ['dw_pouch'], minLevel: 7,
    tale: '替えの芯と、古い弁当箱が出てきた。「灯台守の昼飯だな」と笑って、トウジは急に黙った。',
  },
  {
    id: 'dw_glass4', ch: 4, name: '湯と布の部屋', giver: 'nagi', part: 4,
    desc: '黙っていて、ごめんなさい。あの夜、旧検疫病棟で赤ん坊を取り上げたのは私。灯台の人が置いていった包みが、まだ棚にあるはず。',
    goal: { map: 'cape', type: 'handover', item: GLASS, place: 'pavilion', n: 1 },
    reward: { cr: 20000, xp: 1900, items: [['antidote', 1]] }, requires: ['dw_pilots'], minLevel: 7,
    tale: '硝子と一緒に、小さな靴下が片方。「あの子は夜明けに、十三番船で沖へ出たわ」。',
  },
  {
    id: 'dw_ropes', ch: 4, name: '吊り上げる支度', giver: 'kanna',
    desc: 'レンズってのは重いんだよ。船具を五つおくれ。索と滑車で、灯台のてっぺんまで吊り上げる。余った滑車は、あんたの棚に付けてやる。',
    goal: { type: 'handover', cat: 'sea', n: 5 },
    reward: { cr: 12000, xp: 1400, items: [], perk: 'rows2' }, requires: ['dw_stores'], minLevel: 7,
    tale: 'カンナは結び目を一つずつ引いて確かめた。「落としたら、五人に顔向けできないからね」。',
  },
  {
    id: 'dw_gunner', ch: 4, name: '砲座にいた男', giver: 'yoichi',
    desc: '俺は封鎖艇の砲座にいた。灯が照らした船を撃て、という命令だ。……灯は消え、撃たずに済んだ。岬の腕章を六人減らせ。あいつらはまだ命令を守ってる。',
    goal: { map: 'cape', type: 'kill', faction: 'warden', n: 6 },
    reward: { cr: 22000, xp: 2200, items: [], perk: 'buy' }, requires: ['dw_glass4'], minLevel: 8,
    tale: '灯は自分が消したと、灯台守は無線で言った。裏切りでも、しくじりでもない。一隻を逃がすために消したのだ、と。',
  },
  {
    id: 'dw_graves', ch: 4, name: '丘の名前', giver: 'nagi',
    desc: '丘の無縁墓地で、名前を、ちゃんと読んであげたかったの。代わりに行ってくれる？　お願い、その日は誰も倒さないで。',
    goal: { map: 'cape', type: 'visit', zones: ['graves'], home: true, peace: true, n: 1 },
    reward: { cr: 20000, xp: 2000, items: [['surgkit', 1]] }, requires: ['dw_glass4'], minLevel: 8,
    tale: '灯台守の名は、どこにもなかった。墓に入ったと思われていた人が、まだ岬にいる。',
  },
  {
    id: 'dw_boat', ch: 4, name: '早い船', giver: 'minato',
    desc: '水先船がまた走るなら、保険の荷を次まで待たせなくて済む。鴎崎からあれに乗って帰ってこい。来ない日は、別の道で帰れ。',
    goal: { map: 'cape', type: 'extract_via', extract: 'pilot_boat', n: 1 },
    reward: { cr: 18000, xp: 1800, items: [], perk: 'fast' }, requires: ['dw_ropes'], minLevel: 8,
    tale: '船頭は若い女だった。「じいさんの船だよ。十三番の水先をやった、あの人の」。',
  },
  {
    id: 'dw_clerk', ch: 4, name: '十二隻と言った男', giver: 'minato',
    desc: '「避難船、十二隻」。あの点呼の声は俺だ。十三番は数に入れなかった。入れれば、追われるからな。……検疫停泊日誌を一冊くれ。今度こそ、ちゃんと書く。',
    goal: { type: 'handover', item: 'v_logbook', n: 1 },
    reward: { cr: 22000, xp: 2200, items: [['a762_ap', 30]] }, requires: ['dw_gunner'], minLevel: 8,
    tale: '余白に、ミナトの字で一行。「十三番船。乗員二名、避難者十七名、水先人一名、赤子一名。出港」。',
  },

  // ------------------------------------------------------------------ 五 灯を待つ人 (四つの岸)
  {
    id: 'dw_bell', ch: 5, name: '沖の鐘', giver: 'yura',
    desc: '濃い霧の日や夜には、沖で鐘が鳴るの。浮標置場で聞いて、帰ってきて。祖父の鐘なら、三つ鳴って、間を置いて二つ。',
    goal: { map: 'port', type: 'visit', zones: ['buoys'], when: ['heavy', 'night'], home: true, n: 1 },
    reward: { cr: 18000, xp: 2000, items: [['adrenaline', 2]] }, requires: ['dw_clerk'], minLevel: 9,
    tale: '三つ、間を置いて二つ。鐘は、遠凪環礁の方角から聞こえた。',
  },
  {
    id: 'dw_notes', ch: 5, name: '約束を守る奴', giver: 'minato',
    desc: '町の連中は、灯台の話を信じちゃいない。まず張り紙を五件、片付けてみせろ。約束を守る奴がいると分かれば、あいつらも手を貸す。',
    goal: { type: 'notices', n: 5 },
    reward: { cr: 12000, xp: 1600, items: [], perk: 'board' }, requires: ['dw_boat'], minLevel: 9,
    tale: '掲示板の端に、知らない字で一枚。「油の缶、三つ出せます。夜は窓をあけておきます」。',
  },
  {
    id: 'dw_oil2', ch: 5, name: '三晩ぶんの油', giver: 'toji',
    desc: '一晩じゃ足りねえ。霧が晴れるまで、何晩でも焚く。だが油屋は、帰ってこねえ客には売らねえとさ。続けて帰って、顔を覚えさせてこい。',
    goal: { type: 'streak', n: 3 },
    reward: { cr: 15000, xp: 1600, items: [['v_tools', 1]] }, requires: ['dw_notes'], minLevel: 9,
    tale: '町の人が持ち寄った缶も並んだ。数えたら、三晩どころか七晩ぶんある。',
  },
  {
    id: 'dw_names', ch: 5, name: '三百の名前', giver: 'yura',
    desc: '拾ったものの名前を、三百。たくさん覚えている人のところには、噂のほうから寄ってくるの。灯台のことも、きっと。',
    goal: { type: 'dex', n: 300 },
    reward: { cr: 12000, xp: 1600, items: [], perk: 'rumor' }, requires: ['dw_boat'], minLevel: 9,
    tale: '寄ってきた噂がひとつ。灯を直すと聞いて、白い帽子の男が旧砲台へ入ったという。',
  },
  {
    id: 'dw_captain', ch: 5, name: '命令を守る男', giver: 'yoichi',
    desc: '硝子に金を出していたのは、俺の昔の艦長だ。旧砲台に籠もって、まだ灯を消せと言ってる。……終わらせてくれ。俺の代わりに。',
    goal: { map: 'cape', type: 'wanted', zone: 'battery', faction: 'warden', name: '白帽の艦長', hp: 1.6, n: 1 },
    reward: { cr: 30000, xp: 3000, items: [['a762_ap', 40]] }, requires: ['dw_bell'], minLevel: 10,
    tale: '白い帽子の裏に、あの夜の時刻が縫いつけてあった。撃てと言えなかったのは、艦長も同じだったのかもしれない。',
  },
  {
    id: 'dw_motor', ch: 5, name: '回る仕掛け', giver: 'toji',
    desc: '灯はな、回らなきゃただの明かりだ。棟梁の仕掛けは、ドックの水門と同じ、水の力で回る。黒崎の制御盤を起動して、回る音を聞いてこい。',
    goal: { map: 'shipyard', type: 'switch', switch: 'sw_flood', n: 1 },
    reward: { cr: 18000, xp: 2000, items: [], perk: 'fee' }, requires: ['dw_oil2'], minLevel: 10,
    tale: '台の上で、空の枠がゆっくり一回りした。八秒。昔の鴎崎と同じ速さだ。',
  },
  {
    id: 'dw_lining', ch: 5, name: '二重底', giver: 'kanna',
    desc: 'ポーチに二重底を縫ってやる。よその岸で拾った小さなものを、一つだけ隠せるやつさ。鴎崎から二度帰って、揺れ方を教えておくれ。',
    goal: { map: 'cape', type: 'extract', n: 2 },
    reward: { cr: 20000, xp: 2400, items: [], perk: 'keep' }, requires: ['dw_motor'], minLevel: 10,
    tale: '「硝子を隠すのに、ちょうどいい大きさだろ」。カンナは、もう最後の一片のことを考えていた。',
  },

  // ------------------------------------------------------------------ 六 霧が晴れる日 (遠凪環礁)
  {
    id: 'dw_ticket', ch: 6, name: '沖へ渡る切符', giver: 'minato',
    desc: '遠凪環礁へ渡るには、カードキーがいる。一枚だけ押さえた。代わりに、船長が報道カメラを二台ほしがってる。あの夜を撮った奴を探すんだと。',
    goal: { type: 'handover', item: 'v_camera', n: 2 },
    reward: { cr: 20000, xp: 2600, items: [['key_atoll', 1]] }, requires: ['dw_captain'], minLevel: 11,
    tale: '一台に、あの夜の写真が残っていた。真っ暗な海と、船べりを叩く小さな影。',
  },
  {
    id: 'dw_supper', ch: 6, name: '待つ人の夕飯', giver: 'nagi',
    desc: '灯がともる晩は、みんな外で待つと思うの。サバ缶を八つ、お願い。あたたかいものがあれば、霧の中でも立っていられるわ。',
    goal: { type: 'handover', item: 'v_canned', n: 8 },
    reward: { cr: 12000, xp: 1800, items: [['surgkit', 1]] }, requires: ['dw_lining', 'dw_names'], minLevel: 11,
    tale: '大鍋は三つ。ナギは椀をひとつ多く並べた。灯台守のぶんだ。',
  },
  {
    id: 'dw_moor', ch: 6, name: '十三番の係船柱', giver: 'yura',
    desc: '環礁の係船小屋に、十三番船の着いた跡があるはず。一目でいいの、見てきて。そこから無線で教えてくれたら、それで十分。',
    goal: { map: 'atoll', type: 'visit', zones: ['moor'], n: 1 },
    reward: { cr: 40000, xp: 4000, items: [['key_atoll', 1]] }, requires: ['dw_ticket'], minLevel: 11,
    tale: '係船柱に十三番の札。そばの板に、背くらべの傷が何本も。あの子は、ここで大きくなった。',
  },
  {
    id: 'dw_road', ch: 6, name: '灯台への道', giver: 'yoichi',
    desc: '灯台までの道を空ける。鴎崎で十人。相手は選ばん。……当日は俺も岬に行く。砲座じゃない、おまえの後ろだ。',
    goal: { map: 'cape', type: 'kill', n: 10 },
    reward: { cr: 30000, xp: 3200, items: [['a762_ap', 40]] }, requires: ['dw_supper'], minLevel: 11,
    tale: '岬の道に、誰かが白い石を並べ始めた。灯台まで、まっすぐに。',
  },
  {
    id: 'dw_glass5', ch: 6, name: '最後の一片', giver: 'yura', part: 5,
    desc: '祖父は、最後の一片を環礁の分光室に預けたの。海を渡って、もう一度だけ。二重底のポーチがあれば、きっと持って帰れる。',
    goal: { map: 'atoll', type: 'handover', item: GLASS, place: 'prism', n: 1 },
    reward: { cr: 50000, xp: 5000, items: [['antidote', 2]] }, requires: ['dw_moor', 'dw_lining'], minLevel: 11,
    tale: '布の中に、祖父の手紙があった。「灯がともったら、帰る」。',
  },
  {
    id: 'dw_join', ch: 6, name: '五つを一つに', giver: 'toji',
    desc: 'これで五つだ。組む。精密工具セットを二つくれ。震えちゃ困るからな。……俺の手が、だ。',
    goal: { type: 'handover', item: 'v_tools', n: 2 },
    reward: { cr: 25000, xp: 3000, items: [] }, requires: ['dw_glass5'], minLevel: 12,
    tale: '継ぎ目は髪の毛一本ぶんもない。ろうそくを入れると、仕事場の壁を光が一回りした。',
  },
  {
    id: 'dw_dawn', ch: 6, name: '霧が晴れる日', giver: 'minato', final: true,
    desc: 'レンズを鴎崎の灯台へ運べ。灯がともるまで六十秒、灯室を守って、帰ってこい。……今度の点呼は、十三隻だ。',
    goal: { map: 'cape', type: 'visit', zones: ['lighthouse'], stay: 60, home: true, n: 1 },
    reward: { cr: 80000, xp: 10000, items: [['dawn_lamp', 1]], perk: 'pouch2' }, requires: ['dw_join', 'dw_road', 'dw_graves', 'dw_drip', 'dw_rain'], minLevel: 12,
    tale: '鴎崎に灯がともった。八秒に一度、光が町を撫でていく。',
  },
];

/** After the ending: what the splinters that still lie about can become. */
export const AFTER_TASKS = [
  {
    id: 'dw_gun', ch: 7, name: '黎明を鍛える', giver: 'yoichi',
    desc: 'レンズの細かな欠片が、まだ霧の奥に散ってる。危ない地区ほど残ってるはずだ。十集めてこい。生涯に一丁だけ、作りたい銃がある。',
    goal: { type: 'handover', item: GLASS, n: 10 },
    reward: { cr: 0, xp: 8000, trust: 60000, items: [['dawn_gun', 1]] }, requires: ['dw_dawn'], minLevel: 12,
    tale: '「撃つためじゃない。灯を守るための銃だ」。ヨイチが自分の銃に名前をつけたのは、初めてだった。',
  },
  {
    id: 'dw_bag', ch: 7, name: '夜明けを縫う', giver: 'kanna',
    desc: '灯台の欠片を十、持っておいで。糸に混ぜて縫えば、霧の中でも荷がほんのり明るい。十三番の連中が帰ってくる日までに、一つ仕上げたいんだ。',
    goal: { type: 'handover', item: GLASS, n: 10 },
    reward: { cr: 0, xp: 8000, trust: 60000, items: [['dawn_bag', 1]] }, requires: ['dw_dawn'], minLevel: 12,
    tale: '縫い上がった鞄の底に、青海波がひとつ。「これで、余り布もおしまいさ」。',
  },
];

export const CAMPAIGN_TASKS = [...STORY_TASKS, ...AFTER_TASKS];
export const FINAL_TASK = 'dw_dawn';

/** Shown with the numbers of a career once the lighthouse burns. */
export const STORY_TITLE = '灯をともした人';

/**
 * The ending: pictures and lines for cinema(). The first two are one way of the camera: in to the dark lamp, and out again when it burns.
 * The names of those who were there, and what he has done himself, run through before the last one (js/ui/storyui.js).
 */
const FOG = 'assets/title/scene-fog.webp', DAWN = 'assets/title/scene-dawn.webp', LAMP = [0.5895, 0.187];
export const ENDING = [
  { img: FOG, pos: [0.52, 0.36, 1.1], to: [0.587, 0.2, 1.72], tall: { pos: [0.56, 0.36, 1.04], to: [0.587, 0.26, 1.6] }, sound: 'amb_creak', text: ['六十秒。', '灯室の床が、|かすかに震えた。'] },
  { img: FOG, pos: [0.587, 0.2, 1.72], to: [0.55, 0.42, 1.04], tall: { pos: [0.587, 0.26, 1.6], to: [0.57, 0.42, 1.02] }, lamp: LAMP, sound: 'dawn.find', ms: 7600, text: ['鴎崎の灯が、|白い夜をまっすぐに割った。'] },
  { img: DAWN, pos: [0.5, 0.3, 1.3], to: [0.72, 0.36, 1.14], tall: { pos: [0.5, 0.4, 1.12], to: [0.74, 0.42, 1.02] }, ms: 8600, text: ['三つ、|間を置いて二つ。', '沖から、|鐘が返ってくる。'],
    sound: [['amb_bell', 500], ['amb_bell', 1500], ['amb_bell', 2500], ['amb_bell', 4700], ['amb_bell', 5700]] },
  { img: DAWN, pos: [0.28, 0.66, 1.5], to: [0.36, 0.58, 1.26], tall: { pos: [0.16, 0.66, 1.3], to: [0.4, 0.58, 1.14] }, sound: 'radio', text: ['「点呼。|避難船、十三隻を確認」', 'ミナトの声は、|少しだけ震えていた。'] },
  { img: DAWN, pos: [0.44, 0.16, 1.75], to: [0.44, 0.2, 1.36], tall: { pos: [0.39, 0.22, 1.45], to: [0.42, 0.34, 1.16] }, text: ['霧はまだ、|すべて晴れたわけじゃない。', 'それでも、|帰る方角はもう分かる。'] },
  { img: DAWN, pos: [0.5, 0.42, 1.16], to: [0.5, 0.34, 1.01], tall: { pos: [0.48, 0.5, 1.14], to: [0.4, 0.5, 1.01] }, sound: 'logo', logo: true, ms: 11000, text: ['ここまで歩いてくれて、|ありがとう。', 'この灯は、|あなたがともした。'] },
];
