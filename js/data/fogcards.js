// 霧札: what a card laid before the raid does to it (data). Every card has a good and a bad side, and both grow with its level I–IV: a rarer
// card is not simply better, it is a bolder bet. js/raid/fogcard.js turns these numbers into the raid, js/ui/fateui.js writes them on the screen.
//
//   id, n (name on the item), s (two letters for the cell)
//   up / down   the two sides in words; {k} is the number of that key at this level
//   m           { key: value or [I, II, III, IV] }, see KEYS
//   say         one line for each level, the description of the item
export const LEVELS = ['一', '二', '三', '四'];

/**
 * What a key does. Times and distances are factors, chances and effects are in %.
 * fog weather · sees how far everybody sees (the enemies too) · step, shot, search, force how far that noise of mine carries · time length of the raid ·
 * jam stoppages · hear fast(search) carry stam run res med aim clot pry xp thirst hunger: effects on me, plus is good · strays wardens so many more ·
 * alone no rivals at all · waves s between reinforcements · heads a second leader · spoils more things on each leader · tough hit points of the wardens ·
 * packs chance that a warden carries one more thing · vault s until the vault door stands open · crate 0: none, else its time · parts more things in it ·
 * guests so many more come to look for it · exits 1: known, 2: open · toll what paid exits cost · wait s in the exit · red, locked chance of one more thing in the
 * boxes of red ground, in locked boxes · poor chance that an ordinary box of green ground is empty · pay % on top of what the finds sell for · buried rank of a chest under the ground
 */
export const KEYS = ['fog', 'sees', 'step', 'shot', 'search', 'force', 'time', 'jam', 'hear', 'fast', 'carry', 'stam', 'run', 'res', 'med', 'aim', 'clot', 'pry', 'xp', 'thirst', 'hunger',
  'strays', 'wardens', 'alone', 'waves', 'heads', 'spoils', 'tough', 'packs', 'vault', 'crate', 'parts', 'guests', 'exits', 'toll', 'wait', 'red', 'locked', 'poor', 'pay', 'buried'];

/** What a card is good for in a word or two: the line under its name in a list */
export const GIST = { wall: '足音と銃声が静か', dusk: '鍵の箱に1点多い', rain: '雨が足音を隠す', calm: '脱出地点が分かる', twin: '頭目の品が増える', latch: '保管庫がひとりでに開く', ebb: '売値に上乗せ', slack: '制限時間が長い',
  crows: '経験が増える', lee: '物音がよく聞こえる', iron: '受ける傷が軽い', bare: '足が速い', sack: '重い荷が楽', hands: '箱を早く調べる', smith: '錠を早く外す', hush: '同業者が来ない', fire: '脱出地点が開く', mute: '増援が来にくい',
  flare: '物資箱が早く来る', ember: '宝箱がひとつ埋まる', worm: '手当てが速い', frost: '血が止まりやすい', fort: '警備の品が増える', clay: '赤い地区で1点多い' };

export const CARDS = [
  { id: 'wall', n: '白壁', s: '白壁', up: '自分の足音と銃声が届く距離 {step}', down: '濃霧。だれの視界も {sees}', m: { fog: 'heavy', sees: [.95, .9, .84, .78], step: [.88, .8, .7, .6], shot: [.88, .8, .7, .6] }, say: [
    '紙をすかすと向こうが白い。沖の漁師が、追っ手をまく夜に一枚置いた。',
    '厚手の和紙を三枚重ねてある。湿らせて置くと、霧が寄ってくるという。',
    '壁のような霧が来る。自分の手も見えないが、それは向こうも同じこと。',
    '白潮の夜に拾われた札。置いた者は、足音ひとつ聞かれずに帰ってきた。'] },
  { id: 'dusk', n: '宵闇', s: '宵闇', up: '鍵のかかった箱に、もう1点ある見込み {locked}%', down: '夜になる。だれの視界も {sees}', m: { fog: 'night', sees: [.97, .94, .9, .84], locked: [14, 22, 32, 45] }, say: [
    '墨で塗りつぶした角に星がひとつ。錠前破りは、日暮れに仕事を始める。',
    '夜番の目を盗んだ荷は、錠の奥へ押しこまれる。暗いほど、錠は重い。',
    '裏に「灯を消せ」とある。闇に紛れた者たちが、箱の中身を増やしていく。',
    '月も星も描かれていない真っ黒な札。蔵の奥だけが、その夜を覚えている。'] },
  { id: 'rain', n: '雨脚', s: '雨脚', up: '雨。足音が届く距離 さらに {step}', down: '火薬が湿り、弾詰まりが {jam}倍', m: { fog: 'rain', step: [.85, .74, .62, .5], jam: [1.3, 1.6, 2, 2.6] }, say: [
    '雨粒の形に穴が空いている。濡れた弾は、ときどき言うことを聞かない。',
    '軒を打つ音に足音が溶ける。銃の手入れを怠った者から順に泣く。',
    '土砂降りを呼ぶ札。足跡も足音も流れるが、薬室の中まで水が来る。',
    '港の古株は、これを置く日は刃物を持つ。銃は半分、飾りになるからだ。'] },
  { id: 'calm', n: '凪晴', s: '凪晴', up: '脱出地点の開閉が最初から分かり、視界が {sees}', down: '薄霧。敵にも同じだけ遠くから見つかる', m: { fog: 'light', sees: [1.06, 1.12, 1.18, 1.25], exits: 1 }, say: [
    '青い染料で波ひとつない海が刷られている。見晴らしがよければ、見つかる。',
    '凪の朝の札。水先案内は沖の舟まで数えられるが、岸の銃口もこちらを数える。',
    '霧が腰の高さまで下がる。狙撃手の多い地区では、だれも置きたがらない。',
    '一日だけの晴れ間。灯台のあったころの海を、ほんの少しだけ思い出す。'] },
  { id: 'twin', n: '二つ影', s: '双影', up: '頭目ひとりの持ち物が {spoils}点増える', down: '頭目がもうひとり。連れの警備が {wardens}人', m: { heads: 1, spoils: [1, 2, 3, 4], wardens: [1, 2, 3, 4] }, say: [
    '同じ男が二度刷られている。刷り損じと笑った客は、二人に囲まれた。',
    '影武者の札。どちらが本物かは、懐を探ってみるまで分からない。',
    '頭目どうしが縄張りを分けた夜の札。二人とも、いちばんいい物を身につけている。',
    '左右で目の色が違う双子の絵。置いた客の半分は帰り、半分は帰らない。'] },
  { id: 'latch', n: '錆びた閂', s: '錆閂', up: '保管庫の扉が、{vault}ひとりでに開く', down: '封鎖物資箱が来ない', m: { vault: [300, 180, 80, 0], crate: 0 }, say: [
    '朽ちた閂の拓本。待っていれば、いつか扉のほうが根負けする。',
    '蝶番の油が抜けるまでの時間を計った札。空からの箱は、この日は来ない。',
    '閂の半分がもう折れている。急げば、だれよりも先に中へ入れる。',
    '開いた扉の絵だけが刷られている。番人が鍵をかけ忘れた、たった一夜。'] },
  { id: 'ebb', n: '早潮', s: '早潮', up: '持ち帰った戦利品の売値に {pay}% 上乗せ', down: '制限時間が {time}', m: { time: [.9, .82, .74, .66], pay: [6, 11, 17, 24] }, say: [
    '潮見表の一番短い日を切り抜いた札。急ぐ荷には、割増しがつく。',
    '船頭の判が押してある。「早く戻れば、船賃はまけてやる」と小さく。',
    '引き波の早さに、桟橋の杭が鳴る。買い手は時計を見ながら待っている。',
    '潮が走る。荷をかついで走れる者だけが、いちばん高い値で売り抜ける。'] },
  { id: 'slack', n: '遅潮', s: '遅潮', up: '制限時間が {time}', down: '敵の増援がひんぱんに来る。間隔 {waves}', m: { time: [1.08, 1.15, 1.22, 1.3], waves: [.85, .74, .64, .54] }, say: [
    '潮がなかなか満ちない日の札。長居をすれば、客も増える。',
    '時計の針が一本足りない。ゆっくり探せるが、足音は途切れない。',
    '干潟で夜を明かした男の札。朝まで、だれかしらが訪ねてきたそうだ。',
    '止まった潮を描いた札。時間だけはたっぷりある。相手にも。'] },
  { id: 'crows', n: '群れ鴉', s: '群鴉', up: '得られる経験 +{xp}%', down: '物あさりの敵が {strays}人増える', m: { strays: [3, 5, 7, 9], xp: [12, 20, 30, 42] }, say: [
    '鴉が三羽。だれかが落とした物には、かならず先客がいる。',
    '鴉が五羽。騒がしい日ほど、腕は上がると古株は言う。',
    '空が黒くなるほどの鴉。一羽ずつ追い払ううちに、撃ち方を覚える。',
    '羽根を漉きこんだ黒い札。群れの真ん中から帰った者を、港は忘れない。'] },
  { id: 'lee', n: '風下', s: '風下', up: '物音の聞こえる距離 +{hear}%', down: '自分の足音が届く距離 {step}', m: { hear: [14, 22, 32, 42], step: [1.08, 1.14, 1.2, 1.28] }, say: [
    '風向きを示す矢が一本。向こうの声が届く日は、こちらの声も届く。',
    '耳の形に切り抜かれた札。潮騒の奥の、靴底の砂まで聞き分ける。',
    '聴音壁の番人が持っていた。よく聞こえる耳は、よく響く床の上にある。',
    '置いた途端に風が回る。遠くの内緒話が、すぐ隣のことのように聞こえる。'] },
  { id: 'iron', n: '鉄衣', s: '鉄衣', up: '受ける傷が {res}% 軽くなる', down: '足が {run}% 遅い', m: { res: [5, 8, 12, 16], run: [-4, -6, -8, -11] }, say: [
    '鋲の跡が四隅に残る。着こんだ鉄の分だけ、足は遅くなる。',
    '古い船の外板から型を取った札。重さが弾を受け止めてくれる。',
    '沈まない船の守り札だった。走れない代わりに、倒れにくい。',
    '艤装工場の親方の札。「逃げるな、受けろ」と、鏨で彫ってある。'] },
  { id: 'bare', n: '素足', s: '素足', up: '足が {run}% 速い', down: '受ける傷が {res}% 重くなる', m: { run: [4, 6, 8, 11], res: [-6, -9, -13, -18] }, say: [
    '足の裏の墨跡。靴を捨てた者の足は速いが、石は痛い。',
    '浜を走る子どもの足跡が続いている。転べば、膝はすりむく。',
    '飛脚の札。荷を下ろし、上着を脱ぎ、命をひとつだけ持って走る。',
    '何も着ずに海へ飛びこんだ男の札。追いつけた者は、ひとりもいない。'] },
  { id: 'sack', n: '底抜け袋', s: '底抜', up: '楽に持てる重さ +{carry}kg', down: '息の戻りが {stam}% 遅い', m: { carry: [4, 6, 8, 11], stam: [-10, -16, -22, -30] }, say: [
    '袋の絵の底に、細い切れ目がある。入れても入れても、いっぱいにならない。',
    '荷揚げ人足の札。肩は強いが、坂の上ではいつも膝に手をついている。',
    '「欲張るな」と書いて、欲張れと笑う。息の続くかぎり詰めていけ。',
    '大きな袋をかついだ後ろ姿の札。顔が描かれていないのは、もう倒れているからだ。'] },
  { id: 'hands', n: '探り手', s: '探手', up: '箱を調べる速さ +{fast}%', down: '探る音が届く距離 {search}', m: { fast: [18, 28, 42, 60], search: [1.5, 1.9, 2.4, 3] }, say: [
    '五本の指が六本に刷れている。箱をひっくり返せば、早く済む。',
    '税関の荷改めで使われた札。手早い仕事は、たいてい騒がしい。',
    '引き出しごと床へぶちまける流儀。静かに探す者には向かない。',
    '千本の手が描かれた札。ふたが開く音と、中身が出そろう音が重なる。'] },
  { id: 'smith', n: '鍵師', s: '鍵師', up: '錠を外す時間が {pry}% 短い', down: 'こじ開ける音が届く距離 {force}', m: { pry: [20, 30, 42, 55], force: [1.15, 1.3, 1.45, 1.6] }, say: [
    '鍵穴の向こうに目がひとつ。槌の重さで、錠は半分の手間で落ちる。',
    '鍵師の弟子が置いていった札。腕がないぶん、力で早く片づける。',
    '鑿と槌の絵。急ぎの仕事の音は、二区画先まで届くという。',
    '「鍵など要らぬ」の一筆。黒崎の蔵破りが、最後の仕事に使った札の写し。'] },
  { id: 'hush', n: '口封じ', s: '口封', up: '同業者がひとりも現れず、自分の足音が届く距離 {step}', down: '警備の敵が {wardens}人増える', m: { alone: 1, step: [.95, .88, .8, .7], wardens: [2, 3, 4, 6] }, say: [
    '糸で縫われた口の絵。同業の耳には入らないが、警備は増員された。',
    '酒場で黙っていた者へ渡る札。その夜、沖から来る舟はほかにない。',
    '噂の根を断つ札。岸にいるのは、古い命令を守る者たちだけ。',
    '名前を呼ばれない夜。警備の交代まで、岸にはあなたしかいない。'] },
  { id: 'fire', n: '篝火', s: '篝火', up: '不定期の脱出地点がすべて開き、通過料が {toll}', down: '脱出に {wait}秒かかる', m: { exits: 2, toll: [.9, .7, .4, 0], wait: [9, 10, 11, 12] }, say: [
    '浜に並ぶ火の札。どの舟も迎えに来るが、火が弱くて岸を探すのに手間取る。',
    '見張り小屋の番人に渡すと、通りやすくなる。もやい綱は、いつもより固い。',
    '火の番をする者が増えた夜。出口は多いが、乗りこむまでの列も長い。',
    '岸という岸に火がともる。門番まで出払って、通るのに一文もいらない。'] },
  { id: 'mute', n: '沈黙の海', s: '沈黙', up: '敵の増援がなかなか来ない。間隔 {waves}', down: '封鎖物資箱が来ない', m: { waves: [1.2, 1.4, 1.7, 2.2], crate: 0 }, say: [
    '何の音もしない海の札。沖を通る船も、空からの箱もない一日。',
    '無線の針が動かない日。呼ばれる者がいなければ、駆けつける者もいない。',
    '鐘の舌に布が巻いてある。だれも呼ばれず、だれも来ない。',
    '海が息を止めている。最初にいた者たちさえ片づければ、あとは静かだ。'] },
  { id: 'flare', n: '落とし灯', s: '落灯', up: '封鎖物資箱が来るまでの時間 {crate}。中身が {parts}点多い', down: '灯を見に来る敵が {guests}人増える', m: { crate: [.8, .65, .5, .35], parts: [1, 2, 3, 4], guests: [1, 2, 3, 4] }, say: [
    '空から落ちる火の札。明るければ明るいほど、人は集まる。',
    '投下の時刻を早めるよう、だれかが命令書を書きかえた跡がある。',
    '赤い灯がふたつ並んで刷られている。欲しがる者も、ふた組来る。',
    '封鎖隊の倉庫係が横流しした札。重い箱が、とんでもなく早く落ちてくる。'] },
  { id: 'ember', n: '埋み火', s: '埋火', up: '格{buried}の宝箱がひとつ、地図に×で現れる', down: '物あさりの敵が {strays}人増える', m: { buried: [1, 2, 3, 4], strays: [1, 2, 4, 5] }, say: [
    '灰の下に赤い点がひとつ。だれかが埋めた物は、だれかが掘る。',
    '掘り跡を隠した男の札。土のやわらかい所に、墨で×を打っておいた。',
    '消えたと見せて、まだ熱い。噂を聞いた者が、もう何人かうろついている。',
    '灰をかきわけると、古い箱の角が出た。におうのか、鴉も人も寄ってくる。'] },
  { id: 'worm', n: '腹の虫', s: '腹虫', up: '手当ての速さ +{med}%', down: '喉も腹も {thirst}% 早く減る', m: { med: [14, 22, 32, 45], thirst: [-25, -40, -60, -80], hunger: [-25, -40, -60, -80] }, say: [
    '腹を押さえた小鬼の絵。よく効く薬は、よく腹が減る。',
    '診療所の待合に落ちていた札。傷のふさがりが早い者は、よく食べる。',
    '二人前の飯を食う虫の札。針の運びは早くなるが、水筒はすぐ軽くなる。',
    '虫が笑っている。包帯を巻く手は止まらない。腹の音も止まらない。'] },
  { id: 'frost', n: '凍み手', s: '凍手', up: '血の止まりやすさ +{clot}%', down: '狙いが {aim}% 乱れる', m: { clot: [22, 34, 48, 64], aim: [-4, -6, -9, -12] }, say: [
    '霜のついた手形。血も止まるが、指もかじかむ。',
    '冷凍倉庫の番人の札。切り傷は痛まないが、釘が持てないとこぼす。',
    '指先から白くなっていく絵。撃つより先に、息で手を温めるといい。',
    '凍った海に落ちて助かった男の手形。血は流れず、引き金はひどく重かった。'] },
  { id: 'fort', n: '砦守', s: '砦守', up: '警備の敵が、品をもう1点持つ見込み {packs}%', down: '警備の敵のHPが {tough}', m: { tough: [1.12, 1.22, 1.34, 1.48], packs: [30, 45, 65, 90] }, say: [
    '石積みの絵。守りが固いのは、守る物があるからだ。',
    '非番の者まで呼び集めた日の札。支給の荷も、いつもより多い。',
    '古い砲台の営倉に貼られていた。顔ぶれが古参ばかりの夜は、背嚢も重い。',
    '「一歩も退くな」の朱印。最後まで残った者たちは、いちばんよい物を背負う。'] },
  { id: 'clay', n: '赤土', s: '赤土', up: '赤い地区の箱に、もう1点ある見込み {red}%', down: '緑の地区のふつうの箱が空の見込み {poor}%', m: { red: [10, 16, 24, 34], poor: [18, 30, 44, 60] }, say: [
    '赤い土のついた指の跡。よい物は、危ない所へ集まっていく。',
    '港の入り口はもう荒らされている。奥へ行けと、矢印が一本だけ。',
    '足もとを探す者は手ぶらで帰る。赤い土を踏む者だけが、袋を重くする。',
    '赤土に埋まった札。岸辺の箱はどれも空で、奥の箱はふたが閉まらない。'] },
];
export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

/** The numbers of a card at level 1–4: { key: value }, in the order of its table. */
export function numbers(c, lv) {
  const o = {}, i = Math.min(4, Math.max(1, lv)) - 1;
  for (const k in c.m) o[k] = Array.isArray(c.m[k]) ? c.m[k][i] : c.m[k];
  return o;
}

// How a number is said: factors as a change in %, effects without their sign (the sentence says the direction).
const FACTOR = new Set(['sees', 'step', 'shot', 'search', 'force', 'time', 'waves', 'toll', 'tough', 'crate']);
const word = (k, v) => (k === 'vault' ? (v ? '出撃の' + v + '秒後に' : '出撃と同時に') : !FACTOR.has(k) ? String(Math.abs(v)) : v === 0 ? '無料' : (v > 1 ? '+' : '−') + Math.round(Math.abs(v - 1) * 100) + '%');
/** The two sides in words: { up, down } */
export function sides(c, lv) {
  const n = numbers(c, lv), say = (t) => t.replace(/\{(\w+)\}/g, (_, k) => word(k, n[k]));
  return { up: say(c.up), down: say(c.down) };
}
/** The card of an item definition → { c (its entry here), lv }, or null */
export const cardOf = (d) => (d && d.card && CARD_BY_ID[d.card.id] ? { c: CARD_BY_ID[d.card.id], lv: d.card.lv } : null);
