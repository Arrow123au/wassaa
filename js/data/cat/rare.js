// FOGLINE — the catalogue: the 36 phantom items (rarity 6), one drawing each in js/render/ico_rare.js.
import { table } from './row.js';

export default [
  ...table('valuable', `
    // relics of the sealed town and of the sea
    x_bell       | 第十三番船の船鐘     | 船鐘       | rx_bell      | 380000  | 6 | 霧の夜、沖で十三回鳴ると言われた鐘。引き揚げてからは一度も鳴らない。           | 2x2 kg=14 cat=sea
    x_fresnel    | 霧浜灯台の一等レンズ | 灯台レンズ | rx_fresnel   | 920000  | 6 | 白潮の夜に消えた灯台の心臓。火を入れれば、光は今も沖まで届くはずだ。           | 3x3 kg=24 cat=sea
    x_chrono     | 巻かずに動く航海時計 | 航海時計   | rx_chrono    | 230000  | 6 | 誰もねじを巻いていないのに動く船の時計。どの時計屋も、裏蓋を閉じて首を振った。 | kg=1.8 cat=sea
    x_compass    | 北を指さない羅針盤   | 羅針盤     | rx_compass   | 175000  | 6 | 針が指すのは北ではなく、沖の一点。そこへ船を出した者は、まだ戻っていない。     | kg=0.7 cat=sea
    x_gougai     | 明日の日付の号外     | 号外       | rx_gougai    | 150000  | 6 | 白潮の翌日付で刷られた一枚。見出しは「霧晴れる」。配った者は見つからない。     | 2x1 kg=0.05 cat=doc
    x_stamp      | 逆さ灯台の切手       | 逆さ切手   | rx_stamp     | 110000  | 6 | 灯台を上下逆に刷った切手。刷り損じは焼かれたが、局長が一枚だけ手帳に挟んだ。   | kg=0.01 cat=coll
    // evidence about the white tide
    x_core       | 白潮の核             | 白潮の核   | rx_core      | 1200000 | 6 | 沖の海底から引き揚げたという、霧を吐き続ける結晶。檻を開けた者の記録はない。   | 2x2 kg=9 cat=chem
    x_order      | 封鎖命令書の原本     | 命令書     | rx_order     | 540000  | 6 | 「港を閉じよ」とだけある封鎖命令の原本。日付は、白潮が来る前の日だ。           | 2x1 kg=0.6 cat=doc
    x_plate      | 白潮三分前の乾板     | 乾板       | rx_plate     | 310000  | 6 | 港を写した硝子の写真乾板。沖に立つ壁に、桟橋の人々はまだ気づいていない。       | kg=0.3 cat=doc
    // art
    x_screen     | 荒磯図の金屏風       | 金屏風     | rx_screen    | 860000  | 6 | 廻船問屋が嵐のたびに波を描き足させた屏風。最後の一面だけは白いまま残る。       | 3x2 kg=11 cat=art
    x_mask       | 泣き笑いの能面       | 能面       | rx_mask      | 260000  | 6 | 右から見れば笑い、左から見れば泣く。霧の中で見た者は、声も聞いたと言う。       | kg=0.4 cat=art
    x_teabowl    | 天目茶碗「沖の灯」   | 天目       | rx_teabowl   | 480000  | 6 | 黒い釉薬に青い光の輪が浮く茶碗。窯は海に沈み、二つ目を焼いた者はいない。       | kg=0.4 cat=art
    x_violin     | 難破船のヴァイオリン | 提琴       | rx_violin    | 560000  | 6 | 座礁した帆船の肋材から作られた一丁。湿った夜ほど、低い弦がよく鳴る。           | 3x1 kg=0.6 cat=art
    x_rosewin    | 礼拝堂の魚の円窓     | 魚の円窓   | rx_rosewin   | 290000  | 6 | 船乗りの礼拝堂にあった色硝子の窓。朝の光が通ると、床の上を魚が泳いだ。         | 2x2 kg=6.5 cat=art
    // jewels and curiosities
    x_pearl      | 霧を抱いた真珠       | 霧真珠     | rx_pearl     | 640000  | 6 | 中で白いものがゆっくり動く大粒の真珠。宝石商は三人とも値を言わなかった。       | kg=0.2 cat=jewel
    x_tiara      | 潮見の波冠           | 波冠       | rx_tiara     | 720000  | 6 | 潮見の網元に伝わる銀の冠。時化の続く年にだけ、娘が海へ向かってかぶった。       | 2x1 kg=0.5 cat=jewel
    x_amber      | 竜の落とし子の琥珀   | 琥珀       | rx_amber     | 125000  | 6 | 海の生き物が樹脂に眠るはずはない。学者は偽物と断じ、買い値を三度上げた。       | kg=0.2 cat=jewel
    x_pallas     | 沖に落ちた星の薄片   | 星の薄片   | rx_pallas    | 160000  | 6 | 底引き網にかかった隕石の切り口。鉄のすき間に、若草色の石が窓のように並ぶ。     | kg=0.9 cat=coll
    x_shipbottle | 瓶の中の灯る船       | 瓶の船     | rx_shipbottle | 210000 | 6 | 瓶の中の帆船に、夜になると灯がともる。数えるたびに、ひとつ多い。               | 2x1 kg=1.1 cat=coll
    x_musicbox   | 自鳴琴「港の子守唄」 | 自鳴琴     | rx_musicbox  | 190000  | 6 | 無線の雑音に混じるのと同じ旋律を奏でる箱。作られたのは白潮より百年早い。       | 2x1 kg=2.4 cat=toy
    x_karakuri   | 茶運び人形「お汐」   | お汐       | rx_karakuri  | 340000  | 6 | 茶碗を載せると客の前まで歩くからくり人形。封鎖の夜からは、海へ向かって歩く。   | 1x2 kg=2.1 cat=toy
  `),
  ...table('weapon', `
    x_minogame   | ミノガメ V8          | ミノガメ   | rx_minogame  | 260000  | 6 | 海に沈んでいた鋼を鍛え直した八連発。銃把の緑の房は、藻をまとう亀にちなむ。     | cls=pistol cal=357 fam=rvl mag=8 rpm=300 acc=1.28 ctl=1.15 han=0.86 dmg=1.25 rng=1.15 noi=1.05 rel=1.1 kg=1.9
    x_kagero     | カゲロウ C57         | カゲロウ   | rx_kagero    | 330000  | 6 | 削れる所をすべて削った短機関銃。羽のように軽いが、撃ち続けると先に銃が参る。   | cls=smg cal=57 fam=wsp mag=40 rpm=1050 auto=1 acc=1.15 ctl=1.28 han=1.3 dmg=1.04 rng=1.05 noi=0.85 rel=0.82 kg=1.4
    x_toki       | トキ T12             | トキ       | rx_toki      | 310000  | 6 | 婚礼の引き出物に作られた、とき色の散弾銃。祝砲のほかに撃った記録はない。       | cls=shotgun cal=12g fam=cor mag=9 rpm=240 acc=1.2 ctl=1.25 han=1.12 dmg=1.12 rng=1.2 noi=1.12 rel=0.92 kg=3.3
    x_ojiro      | オジロワシ G68       | オジロ     | rx_ojiro     | 450000  | 6 | 流氷を渡る鳥の名を継ぐ小銃。白い銃床は、砕氷船の甲板を削り出したものだ。       | cls=rifle cal=68 fam=kum mag=30 rpm=720 auto=1 acc=1.22 ctl=1.2 han=0.9 dmg=1.12 rng=1.2 noi=1 rel=1.12 kg=4.3
    x_ikkaku     | イッカク N127        | イッカク   | rx_ikkaku    | 520000  | 6 | ねじれた銃身が一角の牙に似る狙撃銃。黒崎の旋盤工が、一本に二年をかけた。       | cls=sniper cal=127 fam=orc mag=5 rpm=42 acc=1.35 ctl=1.15 han=0.8 dmg=1.2 rng=1.25 noi=1.15 rel=1.05 kg=13.5
  `),
  ...table('ammo', `
    x_762_nagi   | 7.62mm 精密弾「凪」  | 7.62凪     | rx_nagi      | 4000    | 6 | 一発ずつ削り、量り、波紋を刻んだ弾。風のない朝の海のように、まっすぐ行く。     | cal=762 dmg=59 pen=61 ad=62 acc=35 rec=-8 spd=10 kg=0.024 tr=#bfe6ff
  `),
  ...table('armor', `
    x_vest_baleen | 鯨ひげの重ね胴      | 鯨ひげ胴   | rx_baleen    | 460000  | 6 | 鯨のひげを漆で固め、重ねて編んだ胴。鉄より軽く、弾はしなりながら止まる。       | 3x3 tier=6 dur=126 spd=-3 mat=comp cov=belly,neck kg=6.2
    x_vest_kintsugi | 金継ぎの陶胴      | 陶胴       | rx_kintsugi  | 380000  | 6 | 一度割れた青磁の装甲を、陶工が金で継いだ胴。継いだ筋は二度と割れない。         | 2x3 tier=6 dur=152 spd=-8 mat=ceramic cov=belly kg=11.5
  `),
  ...table('helmet', `
    x_helm_meteor | 隕鉄の星兜          | 隕鉄兜     | rx_starhelm  | 340000  | 6 | 沖に落ちた星の鉄を打ち出した兜。酸で洗うと、霜柱のような結晶の模様が浮いた。   | 2x2 tier=6 dur=90 spd=-2 mat=steel hear=-6 kg=3
  `),
  ...table('aux', `
    x_aux_abyss  | 深海の大目玉         | 大目玉     | rx_abysseye  | 360000  | 6 | 深海魚の目をまねた単眼の暖視装置。霧の奥の体温まで見えるが、強い光に弱い。     | 2x1 heat=15 sight=10 aim=6 hear=-8 flash=-30 kg=0.8
  `),
  ...table('backpack', `
    x_bp_sail    | 最後の主帆の背負い袋 | 主帆の袋   | rx_sailpack  | 540000  | 6 | 沈んだ練習帆船の主帆を、生き残った船員が縫い直した袋。担ぐと不思議に荷が軽い。 | 4x4 grid=6x8 spd=0 load=-30 kg=1.3
  `),
  ...table('rig', `
    x_rig_seasilk | 海絹の胴着          | 海絹胴着   | rx_seasilk   | 430000  | 6 | 貝の足糸で織った、伝説の絹の胴着。隠しの口が、弾倉を探す指に吸いつく。         | 3x2 grid=6x4 spd=0 rld=20 kg=0.4
  `),
  ...table('med', `
    x_med_shell  | 人魚の貝膏           | 貝膏       | rx_shellsalve | 240000 | 6 | 二枚貝に詰めた真珠色の軟膏。つぶれた手足まで元に戻すと語り継がれる。5回使える。 | t=5 n=5 hp=60 bl=2 fr=1 sg=90 kg=0.15
    x_med_serum  | 帰還者の血清         | 血清       | rx_serum     | 160000  | 6 | 白潮の中心から歩いて戻った、ただ一人の血で作られた。霧が道を空ける。2回使える。 | t=2 n=2 hp=40 pk=300 st=1 b=fog:80:600,reg:45:300,stam:60:600,res:15:300 a=stam:-25:120 kg=0.05
  `),
  ...table('key', `
    x_key_master | 港務長の親鍵         | 親鍵       | rx_masterkey | 750000  | 6 | 扉も金庫も、港の錠は初めからこの鍵に合わせて作られた。古い歯は、あと5回もつ。   | lock=any n=5 kg=0.2
  `),
];
