// The 24 workshops and crews whose clothes carry their sign (js/data/cat/dawngear.js, crew=<id>), and what it does to wear three or five pieces
// of the same one. Pure data. The effects are those of fx= (js/raid/body.js FX_NAMES); no bonus is larger than one good piece of auxiliary gear
// (tests/worn.test.mjs), and whoever wears five of one crew has given up five other choices for it.
//   look    main and second colour, sign · who: one line for the card · three, five: what comes on at so many pieces; five adds to three
const crew = (id, name, mark, tint, tint2, who, three, five) => ({ id, name, mark, tint, tint2, who, three, five });

export const CREWS = [
  crew('minasoko', '水底組', 'helm', '#3f6a74', '#c69a55', '沈んだ桟橋の下で働く潜り手たち', { stam: 12 }, { fog: 20 }),
  crew('takaento', '高煙突組', 'tower', '#6f4b40', '#d8a860', '煙突の内と外を素手で登る', { metal: 20 }, { run: 3 }),
  crew('isaribi', '漁り火の衆', 'flame', '#2f3f5c', '#e0a04c', '月のない夜だけ網を入れる', { hunger: 15 }, { mist: 20 }),
  crew('tebata', '手旗通信所', 'quarter', '#b6553d', '#e3d9bb', '声の届かない所へ旗で知らせる', { sight: 5 }, { way: 45 }),
  crew('kujira', '鯨見台', 'fish', '#4c6670', '#d9cfb2', '沖の背を半日でも待てる人たち', { toss: 12 }, { hear: 10 }),
  crew('shiraiwa', '白岩石工組', 'mount', '#8c8a7c', '#5e4f42', '崖を割り、岸壁を積む', { blast: 20 }, { carry: 4 }),
  crew('tokei', '時計塔工房', 'gear', '#8a6a3c', '#3c4a4c', '港でただ一つ狂わない時計を守る', { swap: 13 }, { jam: 30 }),
  crew('watashi', '渡船警護団', 'ship', '#3d5a52', '#cdbb84', '最後の便を必ず岸に着ける', { aim: 5 }, { first: 30 }),
  crew('bidoro', 'びいどろ工房', 'drop', '#5f8f8c', '#e2c8a6', '炉の前で息を止める硝子職人', { clot: 18 }, { still: 9 }),
  crew('todai', '灯台守の会', 'sun', '#c9b88e', '#a24f3a', '消えた灯の下にまだ通う', { fog: 15 }, { sight: 6 }),
  crew('yubin', '浜づたい郵便', 'bird', '#a8452f', '#dfd0a4', '宛先が残るかぎり歩いて届ける', { stam: 13 }, { carry: 4 }),
  crew('hachi', '蜂飼いの丘', 'hex', '#c79a3a', '#4b4335', '煙で蜂を眠らせ、音を立てない', { quiet: 10 }, { reg: 2 }),
  crew('himuro', '氷室組', 'snow', '#6f93a6', '#e6e1cf', '氷を切り出し、夏まで眠らせる', { thirst: 15 }, { plate: 16 }),
  crew('shioya', '塩焼き小屋', 'wave', '#9a8f86', '#b5653f', '潮を煮つめて白い山を作る', { hunger: 14 }, { clot: 24 }),
  crew('amimoto', '大網元', 'tri', '#50684c', '#d2b36e', '破れ目を一つも見のがさない', { search: 13 }, { purse: 4 }),
  crew('hikibune', '曳船組合', 'anchor', '#7a3f35', '#9fb0ab', '大きな船を小さな船で曳く', { carry: 3 }, { metal: 28 }),
  crew('kuraban', '倉番組合', 'cat', '#5a5148', '#c9a14f', '猫と一緒に夜の倉庫を回る', { quiet: 9 }, { pry: 18 }),
  crew('shiosai', '潮騒座', 'moon', '#6a4668', '#d9b46a', '幕の裏を足音なしで駆ける一座', { swap: 12 }, { mist: 22 }),
  crew('kazami', '風見塾', 'arrow', '#5c7f93', '#e4d6a8', '雲と凧で明日の天気を当てる', { rain: 22 }, { hear: 9 }),
  crew('tatara', 'たたら鋳物所', 'shield', '#4a4643', '#d3713c', '火の粉の中で鉄を流す', { blast: 18 }, { res: 4 }),
  crew('ohashi', '大橋鋲打ち組', 'bars', '#5f6b63', '#c98b4a', '橋げたの上で昼飯を食べる', { metal: 22 }, { plate: 18 }),
  crew('yomawari', '夜回り救護班', 'heart', '#4f8a80', '#e5dcc6', '明かりの消えた家を一軒ずつ回る', { med: 14 }, { grit: 20 }),
  crew('hatogoya', '鳩小屋連絡隊', 'star4', '#8b93a3', '#b98f6a', '鳩が飛ばない日は自分で走る', { hear: 7 }, { learn: 5 }),
  crew('kurotan', '黒炭坑の灯', 'bolt', '#2f3233', '#e3b04b', '埋まった坑道から道を掘り直す', { search: 12 }, { first: 32 }),
];
export const CREW = Object.fromEntries(CREWS.map((c) => [c.id, c]));
/** So many pieces bring on the first and the second bonus; more than five cannot be worn. */
export const THREE = 3, FIVE = 5;
