// FOGLINE — the catalogue: body armour, helmets, auxiliary headgear. Format: docs/CATALOG.md
import { table } from './row.js';

export default [
  ...table('armor', `
    // tier 1: work wear, aprons, things hung on straps
    @ 2x3 tier=1 kg=1.2 dur=30 spd=0 mat=aramid
    vest_quilt    | 中綿の作業ベスト     | 作業ベスト | ar_wvest.0            | 1900 | 1 | 倉庫番の冬の支給品。胸の裏に、誰かが鉄の小片を一枚足している。 | kg=1.9 dur=33 spd=-1 fx=quiet:10
    vest_hivis    | 反射帯の誘導ベスト   | 反射ベスト | ar_wvest.1 *arrow     | 1200 | 1 | 岸壁で車を誘導していた頃の一着。目立つことだけは覚悟して着る。 | kg=0.7 dur=22 fx=run:3,quiet:-12
    vest_angler   | 磯釣りのベスト       | 磯ベスト   | ar_wvest.2            | 1500 | 1 | 防波堤の常連の持ち物。鉛の重りを抜いたあとに厚布が縫ってある。 | kg=1.3 dur=23 fx=toss:12
    vest_denim    | 荷役のデニムベスト   | デニム     | ar_wvest.3            | 1700 | 1 | 肩の当て革は、俵を担ぐためのもの。刃物の先くらいは滑らせる。 | kg=1.5 dur=27 fx=carry:4
    vest_life     | 渡船の救命胴衣       | 救命胴衣   | ar_wvest.4 *anchor    | 2200 | 1 | 廃業した渡し船の備品。発泡材がかさばる分、腹の下まで守ってくれる。 | kg=1.6 dur=36 mat=poly cov=belly,legs spd=-1 fx=swap:-12
    vest_forge    | 鍛冶場の革前掛け     | 革前掛け   | ar_apron.0 *flame     | 2400 | 1 | 火の粉の跡が残る牛革。腹から腿まで一枚で隠れるが、背中はがら空き。 | kg=3.0 dur=50 cov=belly,legs spd=-3
    vest_oilcloth | 魚市場の防水前掛け   | 防水前掛け | ar_apron.4 *fish      | 1300 | 1 | せり場の男たちが締めていた厚手の前掛け。まだ少し潮の匂いがする。 | kg=1.6 dur=21 mat=poly cov=belly,legs spd=-2 fx=fog:12
    vest_sign     | 標識板の胸当て       | 標識板     | ar_scrap.0            | 2600 | 1 | 道路標識を二本の帯で吊っただけの代物。薄い鉄でも、無いよりはいい。 | kg=2.6 dur=38 mat=steel spd=-2
    vest_tyre     | 古タイヤの胴当て     | タイヤ胴   | ar_scrap.2            | 2800 | 1 | 踏み面を帯に切って縄で編んだ。重くて臭いが、破片はよく止まる。 | kg=3.2 dur=40 mat=poly cov=belly spd=-3 fx=blast:35
    vest_planks   | 船板の胴当て         | 船板       | ar_scrap.5            | 3200 | 1 | 解体した木造船の外板を鉄の帯で締めたもの。節のところは信用するな。 | kg=3.6 dur=48 mat=steel cov=belly spd=-3
    // tier 2: jackets, first soft vests, rough steel
    @ 2x3 tier=2 kg=3 dur=50 spd=-2 mat=aramid
    vest_foreman  | 荷役監督の上着       | 監督上着   | ar_jacket.0 *star     | 6200 | 2 | 反射帯の下に防刃布が一枚。胸の名札は、もう誰にも読めない。 | 3x3 kg=3.0 dur=49 cov=arms spd=-2 fx=search:15,quiet:-8
    vest_rider    | 単車乗りの革ジャン   | 革ジャン   | ar_jacket.1           | 5200 | 2 | 転んでも肉を守る厚い馬革。肘と肩に硬い当て物が残っている。 | 3x3 kg=3.6 dur=50 cov=arms spd=-3 fx=clot:18
    vest_welder   | 溶接工の革上着       | 溶接上着   | ar_jacket.2           | 5600 | 2 | 襟を立てれば首筋まで覆える。前を留めるのは真ちゅうの鋲だけ。 | 3x3 kg=3.6 dur=46 cov=arms,neck spd=-3 fx=blast:18
    vest_deck     | 甲板員の防寒着       | 甲板着     | ar_jacket.3           | 4800 | 1 | 北の航路で着られた厚い外套。詰め物の間に防弾繊維を挟み込んである。 | 3x3 kg=4.4 dur=45 cov=arms,belly,legs spd=-4 fx=hunger:15
    vest_collar   | 高襟の板入りベスト   | 高襟板     | ar_wvest.5 *mount     | 5000 | 1 | 襟に針金の芯、胸に樹脂の板。港の仕立屋が、客の利き手に合わせて弾倉の袋を縫った。 | kg=2.6 dur=40 mat=poly cov=neck fx=swap:12
    vest_drum     | ドラム缶の胴当て     | ドラム胴   | ar_scrap.1            | 4300 | 1 | 切り開いた缶を叩いて丸めた。歩けば鳴り、撃たれると鐘のように響く。 | kg=4.6 dur=60 mat=steel cov=belly spd=-4 fx=quiet:-16
    vest_lid      | 点検蓋の胸当て       | 点検蓋     | ar_scrap.4 *K2        | 4100 | 1 | 岸壁の点検口から外した鋳鉄の蓋。胸の真ん中だけは驚くほど堅い。 | 2x2 kg=6.0 dur=66 mat=steel spd=-5 fx=stam:-10
    vest_under    | 肌着型の防弾着       | 防弾肌着   | ar_soft.1             | 7800 | 2 | 上着の下に着込める薄さ。税関の役人が人知れず身につけていた。 | 2x2 kg=1.3 dur=36 spd=0 fx=quiet:14
    vest_stab     | 夜警の防刃ベスト     | 防刃       | ar_soft.2 #2f353a #566068| 5800 | 2 | 倉庫街の警備会社の制服。前のファスナーで素早く脱ぎ着できる。 | kg=2.6 dur=41 spd=-1 fx=clot:15,med:12
    vest_rivet    | 鋲打ちの前掛け       | 鋲前掛け   | ar_apron.1            | 6400 | 2 | 革に鉄片を五枚、鋲で留めた造船所の手仕事。座るときは気をつけろ。 | kg=5.0 dur=56 mat=steel cov=belly,legs spd=-5 map=shipyard
    vest_mud      | 泥道競技の胸甲       | 競技胸甲   | ar_shell.1 *bolt      | 6900 | 2 | 飛んでくる石を受けるための樹脂の殻。風が通るので夏でも着ていられる。 | 2x2 kg=2.1 dur=38 mat=poly spd=-1 fx=thirst:15,stam:8
    vest_baleen   | 捕鯨町の胴着         | 捕鯨町     | ar_band.3             | 8300 | 2 | しなる骨材を縦に並べて革ひもで締める。捕鯨の町に残った古い仕立て。 | kg=2.8 dur=45 mat=poly cov=belly spd=-2 fx=aim:6,carry:3
    vest_padded   | 綾縫いの防弾胴着     | 綾胴着     | ar_soft.5 #3f5a4c     | 6000 | 2 | 潮見の織り場が最後に納めた品。目の詰んだ綾織りは、歩いても音を立てない。 | kg=3.4 dur=54 cov=belly spd=-3 fx=quiet:12
    // tier 3: full soft armour, first plate carriers, steel by the hand of a smith
    @ 2x3 tier=3 kg=6 dur=65 spd=-4 mat=aramid
    vest_harbor   | 港湾警備の防弾ベスト | 港湾警備   | ar_soft.0 *shield     | 9600 | 2 | 正面ゲートの詰所に吊られていた標準品。帯が四本、脇までしっかり締まる。 | kg=4.3 dur=44 spd=-2 cov=belly
    vest_long     | 長胴の防弾ベスト     | 長胴       | ar_soft.3             | 13500 | 3 | 喉当てと前垂れで急所を余さず隠す。階段を降りるときだけ邪魔になる。 | kg=6.4 dur=69 cov=belly,neck,legs spd=-5
    vest_sleeve   | 半袖の防弾着         | 半袖防弾   | ar_soft.4             | 12000 | 2 | 二の腕まで繊維を重ねた巡視艇の装備。板はないが、動きは軽い。 | 3x3 kg=4.4 dur=47 spd=-2 cov=arms,belly fx=swap:10
    vest_slick    | 薄型キャリア「凪」   | 凪         | ar_pc.0 *wave         | 15500 | 3 | 飾りをすべてそぎ落とした樹脂板のキャリア。外套の下でも目立たない。 | 2x2 kg=3.6 dur=50 spd=-2 mat=poly fx=quiet:16
    vest_triple   | 三連弾倉キャリア     | 三連       | ar_pc.1               | 14200 | 3 | 前に弾倉を三本差したままの、哨戒班の一着。板は割れやすい陶製だ。 | 3x3 kg=5.6 dur=69 mat=ceramic spd=-2 fx=swap:20
    vest_flare    | 発炎筒キャリア       | 発炎筒胴   | ar_pc.5               | 11000 | 2 | 前列に使用済みの発炎筒が五本。中の鋼板は、錆びても仕事をする。 | 3x3 kg=8.4 dur=60 mat=steel spd=-7 fx=toss:15
    vest_sewn     | 鉄板縫いの作業着     | 鉄板着     | ar_jacket.4           | 9800 | 2 | 腕にも胸にも鉄片を縫い付けた、溶接組合の自衛の品。洗濯はできない。 | 3x3 kg=8.4 dur=72 mat=steel cov=arms,belly spd=-7 fx=stam:-12
    vest_hatch    | ハッチ板の胴当て     | ハッチ板   | ar_scrap.3 *07        | 9000 | 2 | 沈んだ艀の蓋を上下に割って鋲で組んだ。二人がかりで着るのが作法。 | 3x3 kg=10.5 dur=90 mat=steel cov=belly spd=-8 fx=swap:-12
    vest_lead     | 鉛の前掛け           | 鉛前掛け   | ar_apron.2            | 10500 | 2 | 溶接部の透過検査で使う遮蔽着。柔らかい鉛が、爆風の勢いまで飲み込む。 | kg=10 dur=63 mat=alu cov=belly,neck spd=-7 map=refinery fx=blast:28
    vest_mail     | 鎖編みの前掛け       | 鎖前掛け   | ar_apron.3            | 11500 | 2 | 冷凍倉庫の解体係が使った鋼の輪の前掛け。傷は浅く済むが、歩くたびに騒がしく鳴る。 | kg=8.2 dur=64 mat=steel cov=belly,legs spd=-6 fx=clot:25,quiet:-15
    vest_brigand  | 鋲留めの布甲         | 布甲       | ar_band.2             | 12600 | 2 | 赤い布の裏に鋼の小札が並ぶ。祭りの衣装に見えて、作りは本気だ。 | kg=7.4 dur=78 mat=steel cov=belly spd=-6
    vest_crowd    | 機動隊の樹脂胸甲     | 機動胸甲   | ar_shell.2 *72        | 11800 | 2 | 埠頭の騒ぎを抑えた部隊の置き土産。殴打には強く、小銃弾には弱気。 | 2x3 kg=5.4 dur=42 mat=poly cov=belly spd=-4 fx=blast:36
    vest_hoop     | 帯鉄の胴鎧           | 帯鉄       | ar_band.0             | 16500 | 3 | 樽の帯鉄を六段に重ね、革で吊った。かがんでも板の間が開かない。 | kg=9.0 dur=100 mat=steel cov=belly spd=-7
    vest_drysuit  | 沿岸潜水の乾式服     | 乾式服     | ar_suit.1             | 17500 | 3 | 厚いゴムの全身服に胴だけ硬板を足した。鉛の帯を外せば走れる。 | 3x3 kg=7.4 dur=69 mat=poly cov=arms,legs,belly spd=-6 fx=fog:30,stam:-10
    // tier 4: guard sets, heavy carriers, first suits
    @ 3x3 tier=4 kg=9 dur=80 spd=-7 mat=ceramic
    vest_signal   | 通信手のキャリア     | 通信手     | ar_pc.2               | 24000 | 3 | 肩の無線機は沈黙したまま。大きな前袋が下腹まで垂れて弾を受ける。 | kg=8.0 dur=84 cov=belly spd=-6 fx=search:15
    vest_cross    | 襷掛けの厚板キャリア | 襷厚板     | ar_pc.3 *X            | 22500 | 3 | 厚い鋼板の重さを二本の帯で肩へ逃がす。脇にも板が一枚ずつ入る。 | kg=12.0 dur=86 mat=steel spd=-9 fx=carry:5
    vest_skeleton | 骨組みキャリア「葦」 | 葦         | ar_pc.4 *leaf         | 31000 | 4 | 腰帯まで抜いて軽くした遠征用。守るのは胸だけと割り切っている。 | 2x3 kg=4.9 dur=60 mat=alu spd=-3 fx=thirst:15
    vest_guard    | 封鎖部隊の標準甲     | 標準甲     | ar_guard.0 *07        | 26000 | 3 | 肩当て、襟、前垂れの揃い。胸の番号は、台帳の上でまだ生きている。 | kg=9.0 dur=108 cov=belly,arms,neck spd=-7
    vest_pier     | 桟橋守備隊の段甲     | 段甲       | ar_guard.1 *anchor    | 28500 | 3 | 肩から腹まで鋼の段を重ねた守りの甲。波しぶきで継ぎ目が鳴く。 | kg=13.2 dur=115 mat=steel cov=belly,arms,neck spd=-11 fx=quiet:-8
    vest_winter   | 冬季封鎖の外套甲     | 外套甲     | ar_guard.2            | 23500 | 3 | 綿入れの長衣に胸板と革帯。吹きさらしの検問所で三度の冬を越した。 | kg=10.8 dur=78 mat=aramid cov=belly,arms,legs spd=-10 fx=hunger:20
    vest_cuirass  | 磨き鋼の胸甲         | 鋼胸甲     | ar_shell.0            | 25500 | 3 | 顔が映るまで磨いた厚い鋼。稜線に当たった弾は横へ逸れていく。 | 2x3 kg=10.8 dur=100 mat=steel cov=belly spd=-9 fx=res:3,quiet:-12
    vest_boiler   | ボイラー板の胴甲     | ボイラー胴 | ar_shell.4            | 21000 | 3 | 製油所の釜から切り出した鋼。のぞき窓まで残っていて、鋲は十三本。 | kg=13.5 dur=106 mat=steel cov=belly spd=-11 map=refinery
    vest_canvas   | 帆布の潜水服         | 潜水服     | ar_suit.0             | 27000 | 3 | 銅の襟金に兜を継ぐ旧式の服。鉛のおもりが、今は胸板の代わりになる。 | kg=12.5 dur=85 mat=aramid cov=belly,arms,legs,neck spd=-12 map=shipyard fx=fog:35,stam:-10
    vest_furnace  | 炉前の耐熱服         | 耐熱服     | ar_suit.4 *flame      | 29500 | 3 | 銀の布が火も破片もはね返す。加熱炉の当番だけに渡された全身服。 | kg=9.8 dur=72 mat=alu cov=belly,arms,legs,neck spd=-9 fx=blast:35,thirst:-15
    vest_xharness | 十字帯の小型装甲     | 十字帯     | ar_light.2 #a3aba4 *star4| 37000 | 4 | 心臓の前だけを守るチタンの小板。密輸の早駆けたちが好んで選ぶ。 | 2x2 kg=4.4 dur=52 mat=titan spd=-2 fx=run:3
    vest_scale    | 青鱗の鎧             | 青鱗       | ar_band.1             | 34500 | 4 | 軽合金の鱗を一枚ずつ糸で留めてある。裏に張った柔らかな革は、傷口を広げないため。 | 2x3 kg=7.4 dur=80 mat=alu cov=belly spd=-5 fx=clot:24
    // tier 5
    @ 3x3 tier=5 kg=12 dur=95 spd=-9 mat=comp
    vest_gate     | 正門衛士の重甲       | 重甲       | ar_guard.3 *tower     | 47000 | 4 | 壁のような襟と、腿を隠す鉄の垂れ。最後まで門を動かなかった者の甲。 | kg=17.0 dur=132 mat=steel cov=belly,arms,legs,neck spd=-14 fx=stam:-12
    vest_tile     | 陶板組みの胴甲       | 陶板甲     | ar_guard.4            | 44000 | 4 | 小さな陶板を十二枚。割れた一枚だけ替えればいいが、替えはもう来ない。 | kg=10.8 dur=120 mat=ceramic cov=belly,arms spd=-8
    vest_captain  | 封鎖隊長の礼装甲     | 礼装甲     | ar_guard.5 *helm      | 72000 | 5 | 真ちゅうの舵輪章と革の襷。飾りに見える肩当てはチタンで、式の間ずっと立っていても疲れない。 | kg=11.0 dur=90 mat=titan cov=belly,arms,legs spd=-9 fx=stam:12
    vest_bomb     | 爆発物処理の防護服   | 処理服     | ar_suit.2 *EOD        | 52000 | 4 | 不発弾係の全身服。顎まで届く襟の中では、自分の息しか聞こえない。 | kg=15.0 dur=120 mat=aramid cov=belly,arms,legs,neck spd=-13 fx=blast:40,hear:-12
    vest_facet    | 面取りの複合甲       | 複合甲     | ar_shell.3 *bird      | 63000 | 4 | 弾を斜めに受け流す折り面。設計図の隅に、海鳥の印が押してあった。 | 2x3 kg=9.6 dur=112 cov=belly spd=-8 fx=res:4
    vest_curve    | 一枚板の曲面甲       | 曲面甲     | ar_light.0 *drop      | 78000 | 5 | 継ぎ目のないチタンの殻。磁石の留め具ひとつで、片手で脱ぎ捨てられる。 | 2x3 kg=6.4 dur=66 mat=titan cov=belly spd=-4 fx=swap:14
    vest_wrap     | 重ね合わせの着甲     | 着甲       | ar_light.1 *crane     | 58000 | 4 | 着物のように右前で合わせる複合板。体をひねっても脇腹が空かない。 | 2x3 kg=8.4 dur=65 cov=belly,neck spd=-7 fx=toss:18
    // tier 6
    @ 3x3 tier=6 kg=14 dur=115 spd=-10 mat=comp
    vest_abyss    | 重処理服「海溝」     | 海溝       | ar_suit.3 *wave       | 98000 | 5 | 機雷の信管を抜くための最も厚い服。着た者は歩くのではなく、沈む。 | kg=20 dur=150 mat=ceramic cov=belly,arms,legs,neck spd=-16 fx=blast:40
    vest_frame    | 鋼骨の外装甲         | 外装甲     | ar_suit.5 *gear       | 138000 | 5 | 船渠の荷役補助具に装甲を載せた試作。重さは骨組みが床へ逃がす。 | kg=17.5 dur=106 mat=titan cov=belly,arms,legs spd=-12 map=shipyard fx=carry:8,swap:-12
    vest_mesh     | 網目装甲「夜光」     | 夜光       | ar_light.3            | 165000 | 5 | 息をする網地に薄い板が浮く。胸の光は、板が生きているという合図。 | 2x3 kg=7.5 dur=92 cov=belly spd=-5 fx=stam:15,quiet:-8
    vest_weave    | 黒織りの金縁甲       | 金縁甲     | ar_light.4            | 188000 | 5 | 炭素布を四十層。金の縁取りは、頼んだ男の見栄か、作り手の誇りか。 | 2x3 kg=9.0 dur=86 cov=belly,neck spd=-8 fx=quiet:16
  `),
  ...table('helmet', `
    // tier 1
    @ 2x2 tier=1 kg=0.4 dur=16 mat=poly
    helm_hat      | 黄色い保安帽         | 保安帽     | ar_hard.0 *wave       | 700 | 1 | どの現場にも転がっていた樹脂の帽子。内側に前の持ち主の名字がある。 | kg=0.45 dur=17
    helm_curtain  | 垂れ付きの作業帽     | 垂れ帽     | ar_hard.5 *leaf       | 850 | 1 | 首筋を日差しから守る布付き。今は霧の滴をよけるのに役立っている。 | kg=0.45 dur=15 hear=-5 fx=fog:14,thirst:10
    helm_souwest  | 鉄芯の防水帽         | 防水帽     | ar_hat.0              | 1100 | 1 | 油引きの帆布に鉄の輪を仕込んだ。後ろのつばが雨を背中へ落とす。 | kg=0.55 dur=17 mat=aramid hear=-6 fx=fog:20
    helm_knit     | 鉄輪入りの編み帽     | 編み帽     | ar_hat.1 *anchor      | 900 | 1 | 母親が編み、息子が鉄を縫い込んだ。暖かさのほうは今も一級品。 | kg=0.5 dur=11 mat=steel hear=-5 fx=hunger:18
    helm_engineer | 機関士の制帽         | 制帽       | ar_hat.2              | 650 | 1 | 黒いつばに真ちゅうの記章。手順を書いた紙が、内張りの薄い板に挟んである。 | kg=0.35 dur=12 mat=alu fx=search:12
    helm_zukin    | 銀の防災頭巾         | 防災頭巾   | ar_hat.5              | 500 | 1 | 小学校の椅子の背に掛かっていたもの。綿が厚く、周りの音は遠くなる。 | kg=0.3 dur=10 mat=aramid hear=-12 fx=blast:20
    helm_cycle    | 自転車のヘルメット   | 自転車帽   | ar_sport.0            | 550 | 1 | 穴だらけで軽い通勤用。一度割れたら、もう頼りにしてはいけない。 | kg=0.25 dur=12 fx=stam:10
    helm_bowl     | スケボーの丸ヘルメット       | 丸ヘル     | ar_sport.4 *skull     | 1300 | 1 | 埠頭の空き地で若者がかぶっていた殻。擦り傷はどれも武勇伝だ。 | kg=0.55 dur=22 hear=-4 fx=clot:20
    helm_batter   | 打者の耳付きヘルメット | 打者ヘル | ar_sport.3 *K         | 1600 | 1 | 港湾リーグの備品。片耳だけ覆うので、投手の側の音が少し鈍い。 | kg=0.6 dur=26 hear=-6 fx=aim:6
    // tier 2
    @ 2x2 tier=2 kg=0.9 dur=26 mat=poly spd=0
    helm_brim     | つば広の保安帽       | つば広帽   | ar_hard.1             | 2100 | 1 | 塗装工が好んだ全周つばの帽子。革の鉢巻きが汗をよく吸う。 | kg=0.8 dur=22 sight=-4 fx=aim:5,thirst:12
    helm_earcup   | 耳当て付き保安帽     | 耳当て帽   | ar_hard.2 *gear       | 2700 | 2 | 機関室の騒音から耳を守る一体型。手元は落ち着くが、足音まで遠のく。 | kg=1.0 dur=31 hear=-15 noaux=1 fx=aim:8
    helm_lamp     | 坑内灯のヘルメット   | 灯火ヘル   | ar_hard.3             | 3100 | 2 | 地下水路の点検に使われた。灯りは弱いが、額の金具は頑丈そのもの。 | kg=1.1 dur=28 lamp=1 fx=search:18
    helm_strip    | 鉄帯の保安帽         | 鉄帯帽     | ar_hard.4             | 2300 | 1 | 樹脂の帽子に鉄の帯を鋲で足した。造船所の見張りが始めた工夫。 | kg=1.3 dur=24 mat=steel spd=-1 map=shipyard
    helm_leather  | 革の操縦帽           | 操縦帽     | ar_hat.3              | 2500 | 2 | 畝のある牛革が衝撃を散らす。耳の金具には昔、受話器が付いていた。 | kg=0.55 dur=23 mat=aramid hear=-5 fx=blast:25
    helm_fur      | 毛皮の鉄板帽         | 毛皮帽     | ar_hat.4 *snow        | 2800 | 2 | 額の鉄板を毛皮で包んだ北回りの船員帽。耳を下ろすと世界が黙る。 | kg=0.95 dur=22 mat=steel hear=-15 fx=hunger:20
    helm_halfcap  | 眼鏡付きの半帽       | 半帽       | ar_moto.0 *wave       | 3300 | 2 | 渡し場の郵便配達が愛用した一品。上げた眼鏡は飾りになって久しい。 | kg=0.9 dur=28 noaux=1 fx=stam:16
    helm_jet      | 風防付きの丸帽       | 風防丸帽   | ar_moto.1             | 3600 | 2 | 丸い風防が顔の半分を覆う。古い樹脂のせいで、景色が少し黄色い。 | kg=1.2 dur=31 face=1 sight=-5 hear=-6 noaux=1 fx=aim:6,fog:12
    helm_climb    | 登攀者のヘルメット   | 登攀ヘル   | ar_sport.1 *mount     | 4200 | 2 | 灯台の補修班が使った軽い殻。落石に強く、かぶったことを忘れる。 | kg=0.4 dur=24 mat=comp fx=blast:20,stam:12
    helm_cage     | 氷上球技のヘルメット     | 氷上ヘル   | ar_sport.2 *12        | 3000 | 2 | 鉄の格子が頬と鼻を守る。視界が縦横に区切られるのは、慣れるしかない。 | kg=1.1 dur=35 face=1 sight=-6 noaux=1
    helm_dish     | 皿形の鉄帽           | 皿鉄帽     | ar_pot.1              | 2000 | 1 | 祖父の代の兜。鍋の代わりにもなったらしく、底が焦げている。 | kg=1.4 dur=21 mat=steel spd=-1 sight=-3 fx=hunger:10
    helm_brigade  | 消防団の兜           | 消防兜     | ar_pot.4              | 4500 | 2 | 真ちゅうの前立てに炎の印。火の粉をかぶって人を運び出した年もあったという。 | kg=1.3 dur=35 mat=alu spd=-1 fx=blast:30,med:15
    // tier 3
    @ 2x2 tier=3 kg=1.4 dur=38 mat=aramid spd=-1
    helm_fullface | 顔まで覆う単車ヘルメット   | 全面ヘル   | ar_moto.2 *9          | 5600 | 2 | 継ぎ目のない殻と暗い風防。安全な代わりに、脇道の気配に気づけない。 | kg=1.6 dur=48 mat=poly face=1 hear=-15 sight=-7 noaux=1 fx=clot:25
    helm_dirt     | 荒れ地用の長つばヘルメット     | 長つば     | ar_moto.3 *21         | 5200 | 2 | 泥よけの長いつばと張り出した顎。顎の三つ穴から白い息が漏れる。 | kg=1.4 dur=38 mat=poly face=1 hear=-9 sight=-4 noaux=1 fx=stam:15
    helm_flip     | 顎上げ式の巡回ヘルメット   | 顎上げ     | ar_moto.4             | 6100 | 2 | 高速道の巡回員の支給品。風防は額まで上がるので、視界は悪くない。 | kg=1.7 dur=42 mat=poly hear=-8 noaux=1 face=1
    helm_steel    | 守備隊の鉄帽         | 鉄帽       | ar_pot.0 *star        | 4900 | 2 | 倉庫に山と積まれていた古い制式。重くて単純で、めったに裏切らない。 | kg=2.1 dur=41 mat=steel spd=-3
    helm_net      | 網掛けの鉄帽         | 網鉄帽     | ar_pot.2              | 5400 | 2 | 漁網を切って掛け、布切れを結んだ。浜の茂みに伏せるとよくなじむ。 | kg=1.7 dur=32 mat=steel spd=-2 fx=quiet:15
    helm_flared   | 裾広がりの合金帽     | 裾広帽     | ar_pot.3              | 7200 | 2 | 耳と首筋まで裾が伸びる。軽合金なので、半日かぶっても首が痛まない。 | kg=0.95 dur=36 mat=alu hear=-5 fx=stam:12,clot:20
    helm_cover    | 布覆いの野戦帽       | 野戦帽     | ar_pot.5 *drop        | 6300 | 2 | 帯の隙間に包帯の包みと煙草の空箱。布が殻の光を消してくれる。 | kg=1.2 dur=37 spd=0 fx=med:15,quiet:8
    helm_highcut  | 高切りの軽量ヘルメット     | 高切り     | ar_tac.0 *bird        | 8800 | 3 | 耳の上で切り落とした殻。耳当てや双眼装置を付けたい者に向く。 | kg=0.85 dur=34 mat=comp spd=0 hear=8 sight=4
    helm_fullcut  | 斑塗りの歩兵ヘルメット       | 歩兵ヘル     | ar_tac.1              | 7000 | 2 | 側頭部まで覆う殻。重い荷を背負う歩兵の物で、まだらは指で塗ってある。 | kg=1.5 dur=47 hear=-7 fx=carry:4
    helm_earset   | 通話器一体型ヘルメット     | 通話ヘル   | ar_tac.5 *bolt        | 9600 | 3 | 耳当てと送話器を組み込んだ上陸班の品。遠い足音をよく拾う。 | kg=1.4 dur=39 hear=18 noaux=1 fx=quiet:10
    helm_riot     | 機動隊の風防ヘルメット     | 機動ヘル   | ar_riot.0 *72         | 5800 | 2 | 透明な風防に投石の跡が三つ。顔は守れるが、息で白く曇る。 | kg=1.7 dur=44 mat=poly face=1 hear=-8 sight=-6 noaux=1 fx=blast:30
    helm_raised   | 金色風防の式典ヘルメット   | 式典ヘル   | ar_riot.2 *crown      | 9200 | 3 | 港湾警備の観閲式で使われた。上げたまま固まった風防が、日よけになる。 | kg=1.8 dur=46 mat=poly spd=-2 sight=5 fx=thirst:12
    helm_grille   | 格子面の警備ヘルメット     | 格子ヘル   | ar_riot.3 *31         | 6600 | 2 | 風防の代わりに鉄格子を下げた。曇らないと夜勤の者に好かれていた。 | kg=1.9 dur=42 mat=steel face=1 hear=-6 sight=-7 noaux=1
    helm_weld     | 溶接面の改造ヘルメット     | 溶接面     | ar_closed.2           | 8200 | 3 | 遮光窓を透明板に替え、裏に鋼を当てた。窓の小ささだけは、火花の夜のまま。 | kg=1.8 dur=42 mat=steel face=1 hear=-12 sight=-11 noaux=1 fx=search:15,blast:20
    // tier 4
    @ 2x2 tier=4 kg=2.1 dur=50 mat=aramid spd=-2
    helm_mount    | 夜間班のヘルメット     | 夜間ヘル   | ar_tac.2 *moon        | 19500 | 3 | 額に取付金具、後ろに電池箱。肝心の装置のほうは、とうに売り払われた。 | kg=1.7 dur=44 mat=comp spd=-1 fx=quiet:15,aim:5
    helm_jaw      | 顎当て付き突入ヘルメット     | 突入ヘル   | ar_tac.3 *arrow       | 17000 | 3 | 下顎まで覆う板を足した突入班用。頬付けのとき、少しだけ邪魔をする。 | kg=2.2 dur=56 face=1 hear=-6 fx=swap:18,aim:-5
    helm_bolton   | 増し板の戦闘ヘルメット     | 増し板     | ar_tac.4 *hex         | 15500 | 3 | 鋲で鋼板を二枚足した歩哨用。板の下の殻は、意外なほどきれいだ。 | kg=2.9 dur=60 mat=steel spd=-4
    helm_neck     | 襟付きの鎮圧ヘルメット     | 鎮圧ヘル   | ar_riot.1 *08         | 12500 | 3 | 後ろの垂れが首筋を守る。風防は二重で、至近の拳銃弾にも耐える。 | kg=2.1 dur=46 face=1 hear=-8 sight=-6 noaux=1 fx=clot:25
    helm_ballvis  | 厚窓の防弾ヘルメット       | 厚窓       | ar_riot.4 *K9         | 18500 | 3 | 指二本ぶんの厚さの窓。向こう側の景色は、水の底のように揺れる。 | kg=2.8 dur=62 face=1 hear=-9 sight=-11 noaux=1 spd=-3 fx=blast:40
    helm_slit     | 細目の鉄仮面         | 細目面     | ar_closed.0           | 14000 | 3 | 横一筋の隙間から外を見る。検問の車はこの顔だけで止まったという。 | kg=2.1 dur=47 mat=steel face=1 hear=-12 sight=-17 noaux=1 spd=-2 fx=aim:8
    helm_twin     | 二つ窓の防護面       | 二つ窓     | ar_closed.1           | 16000 | 3 | 丸窓の内側に薄く油が引いてあり、曇りにくい。呼吸の音は自分に響く。 | kg=2.0 dur=50 face=1 hear=-12 sight=-5 noaux=1 fx=fog:30,stam:-8
    helm_ridge    | 鳥面の兜             | 鳥面       | ar_closed.3           | 22500 | 4 | くちばしのようにとがった面が弾を左右へ流す。古い武具の写しを港の鍛冶が打った。 | kg=2.3 dur=57 mat=steel face=1 hear=-9 sight=-10 noaux=1 fx=res:4
    helm_scrapbox | 鋲だらけの箱兜       | 箱兜       | ar_closed.5           | 11000 | 3 | ありあわせの鉄を鋲で寄せ集めた兜。錆の色まで含めて一人前の凄み。 | kg=3.0 dur=54 mat=steel face=1 hear=-18 sight=-16 noaux=1 spd=-4 fx=quiet:-10
    helm_copper   | 銅の潜水兜           | 銅兜       | ar_dive.0             | 24000 | 4 | 三つの丸窓を持つ旧式の兜。買い手の半分は、かぶらずに棚へ飾る。 | kg=2.8 dur=56 mat=alu face=1 hear=-15 sight=-10 noaux=1 spd=-3 map=shipyard fx=fog:30,blast:35
    helm_caged    | 格子窓の沈船兜       | 沈船兜     | ar_dive.2 *fish       | 13500 | 3 | 難破船の片付けに使われた鋼の球。窓の格子に海藻が一本からんでいる。 | kg=2.8 dur=48 mat=steel face=1 hear=-17 sight=-12 noaux=1 spd=-4 fx=fog:20,search:15
    // tier 5
    @ 2x2 tier=5 kg=2.8 dur=58 mat=comp spd=-3 face=1 noaux=1
    helm_tslot    | 十字窓の複合兜       | 十字窓     | ar_closed.4 *shield   | 33000 | 4 | 十文字の細い溝だけを開けた突入班長の兜。横を見るには体ごと向くしかない。 | kg=2.5 dur=62 hear=-11 sight=-13 spd=-2 fx=swap:22,aim:6
    helm_offshore | 沖合潜水の作業兜     | 沖合兜     | ar_dive.1 *helm       | 29000 | 4 | 送気弁の付いた広窓の兜。油田の男たちは三十日これで暮らしたという。 | kg=3.4 dur=60 mat=poly hear=-16 sight=-3 spd=-4 fx=fog:30,stam:15
    helm_bomb     | 爆発物処理の大兜     | 処理兜     | ar_dive.3 *EOD        | 38000 | 4 | 顔より大きな一枚窓と肩まで届く裾。重さで自然とうつむいてしまう。 | kg=3.8 dur=74 mat=aramid hear=-18 sight=-4 spd=-5 fx=blast:40,clot:30
    helm_sphere   | 四つ窓の深海球       | 深海球     | ar_dive.4             | 35000 | 4 | 水深三百を想定した合金の球。四つの窓がそれぞれ違う海を映してきた。 | kg=3.6 dur=70 mat=alu hear=-20 sight=-7 spd=-5 fx=fog:30,blast:40
    helm_blackout | 黒窓の全面兜         | 黒窓       | ar_high.0             | 44000 | 4 | 外からは表情の読めない黒い窓。中からは夕暮れのように世界が見える。 | kg=2.1 dur=55 hear=-7 sight=-8 spd=-1 fx=quiet:18,aim:5
    helm_crest    | 骨色の飾り兜         | 骨色兜     | ar_high.3 *anchor     | 54000 | 5 | チタンの殻を骨の色に塗り、細いとさかを立てた。誰の注文かは語られない。 | kg=2.0 dur=64 mat=titan hear=-5 sight=-4 spd=-1 fx=run:3,reg:1
    // tier 6
    @ 2x2 tier=6 kg=3.6 dur=72 mat=comp spd=-4 face=1 noaux=1
    helm_ember    | 細灯の角面兜         | 角面兜     | ar_high.1             | 82000 | 5 | 面取りの殻にあめ色の灯が二筋。暗がりで出会えば、先に足がすくむ。 | kg=3.9 dur=78 mat=titan hear=-9 sight=-8 fx=blast:30,res:3
    helm_quad     | 四つ目の観測兜       | 四つ目兜   | ar_high.2 *eye        | 98000 | 5 | 四つの受光筒が霧の奥の輪郭を拾う。電池の切れた夜は、ただ重い兜だ。 | kg=3.4 dur=64 hear=-8 sight=6 nv=40 fx=aim:6,search:20
    helm_admiral  | 金線の提督兜         | 提督兜     | ar_high.4             | 118000 | 5 | 封鎖艦隊の司令のために作られた二点のうちの一つ。もう片方は海の中。 | kg=4.2 dur=85 mat=titan hear=-6 sight=-5 spd=-5 fx=res:4,reg:2
  `),
  ...table('aux', `
    // on the ears
    @ 1x1 kg=0.3
    aux_earmuff   | 工場の耳当て         | 耳当て | ar_muff.0             | 1200 | 1 | 騒音も人の声も、分け隔てなく抑える作り。銃声にすくまず引き金を引ける。 | kg=0.3 hear=-10 aim=4
    aux_hunter    | 猟師の集音耳当て     | 集音耳 | ar_muff.1             | 9800 | 3 | 小さな足音を持ち上げる。山の猟師が海辺に流した品で、忍び足もうまくなる。 | 2x2 kg=0.4 hear=22 fx=quiet:12
    aux_neckband  | 首掛けの受話器       | 首受話 | ar_muff.2 *bolt       | 3400 | 2 | 帽子と一緒に使える後ろ掛け。荷役係が合図を聞き分けていた。 | kg=0.25 hear=11 fx=carry:3
    aux_commset   | 指揮車の大型受話器   | 大受話 | ar_muff.3             | 23000 | 4 | 厚い耳当てと伸びる空中線。足音ひとつで、床の材質まで聞き分けられる。 | 2x2 kg=0.7 hear=36 sight=-5 fx=blast:25
    aux_boom      | 片耳の送受話器       | 片耳   | ar_muff.4             | 5200 | 2 | 起重機の運転台にあった片耳用。空いた側の頬が、銃床にぴたりと付く。 | kg=0.2 hear=12 aim=4
    aux_bone      | 骨伝導の通話具       | 骨伝導 | ar_muff.5             | 14500 | 3 | 頬骨を震わせて音を伝える。耳をふさがないので、自分の足音にも気がつく。 | kg=0.15 hear=18 aim=4 fx=quiet:10
    aux_plugs     | 電子耳栓の一対       | 耳栓   | ar_ear.0              | 7600 | 3 | 米粒ほどの電池で動く。爆音の瞬間だけ、耳の奥で世界が閉じる。 | kg=0.03 hear=8 flash=20 fx=blast:25
    aux_earpiece  | 護衛の耳掛け受信機   | 耳掛け | ar_ear.1              | 2900 | 2 | 巻き線が襟の中へ消える。交信相手はいないが、増幅器は生きている。 | kg=0.05 hear=7 fx=swap:12
    aux_hearbox   | 箱形の補聴器         | 補聴器 | ar_ear.2              | 1600 | 1 | 胸に下げる古い補聴器。何でも大きく聞こえるので、風の日は疲れる。 | kg=0.2 hear=10 fx=stam:-8
    // in front of the eyes
    @ 2x1 kg=0.2
    aux_ski       | 橙色の広角ゴーグル   | 広角眼 | ar_gog.0 *mount       | 4600 | 2 | 雪山用の色板。霧の中でも、物の縁だけはわずかに濃く見える。 | kg=0.2 sight=7 flash=10 fx=hunger:12
    aux_torch     | 溶断工の丸眼鏡       | 丸眼鏡 | ar_gog.1              | 1800 | 1 | 深い緑の丸硝子。閃光には滅法強いが、日陰はほとんど見えない。 | kg=0.25 flash=55 sight=-14
    aux_shooting  | 黄硝子の射撃眼鏡     | 射撃眼 | ar_gog.2              | 6800 | 2 | 標的の縁がくっきり浮く黄色い板。射撃場の親父が最後まで手放さなかった。 | kg=0.05 aim=9 flash=-10 sight=3
    aux_divemask  | 素潜りの水中眼鏡     | 水中眼 | ar_gog.3              | 1500 | 1 | 海女小屋に干してあった。白潮は目から染みるので、これだけでも違う。 | kg=0.3 fog=12 sight=-7 fx=stam:10
    aux_meshgog   | 金網の防塵眼鏡       | 金網眼 | ar_gog.4 *star        | 1300 | 1 | 硝子がないので曇りようがない。網の目より大きな破片なら止まる。 | kg=0.15 sight=-3 fx=blast:15
    aux_aviator   | 革縁の飛行眼鏡       | 飛行眼 | ar_gog.5              | 8400 | 3 | 水上機の操縦士が残した一品。青みの硝子は、遠くの帆柱までよく通す。 | kg=0.2 sight=11 fog=15
    // screens
    @ 2x2 kg=0.5
    aux_faceclear | 透明な防滴面         | 防滴面 | ar_shield.0 *drop     | 2200 | 1 | 薬品庫の備品。霧のしぶきを顔に浴びずに済むが、縁が少し光る。 | kg=0.3 fog=18 flash=-15 fx=blast:12
    aux_facemesh  | 枝払いの網面         | 網面   | ar_shield.1           | 1900 | 1 | 山仕事の金網の面。軽くて風が抜け、まぶしさも少しやわらぐ。 | kg=0.35 flash=15 sight=-6 fx=stam:12
    aux_weldmask  | 跳ね上げの遮光面     | 遮光面 | ar_shield.2 *bolt     | 4200 | 2 | 黒硝子の小窓が閃光をほぼ飲み込む。下ろしたら足元は勘で歩け。 | kg=0.6 flash=80 sight=-16 fx=blast:25
    aux_halfvisor | 煙色の半面風防       | 半面   | ar_shield.3           | 11500 | 3 | 巡視艇の舵手用。照り返しを消す被膜のおかげで、揺れる船でも目標を見失わない。 | kg=0.4 flash=45 aim=6 sight=-3 fog=12
    // breathing
    @ 1x1 kg=0.3
    aux_dustcup   | 椀形の防じん面       | 防じん | ar_mask.0             | 1250 | 1 | 塗装場の使い捨て。白潮の粒を少しは止めるが、息苦しさも本物だ。 | kg=0.05 fog=15 fx=stam:-8
    aux_halfresp  | 両筒の半面マスク     | 半面筒 | ar_mask.1             | 5600 | 2 | 左右の吸収缶で口と鼻を守る。目は無防備なので、涙は覚悟すること。 | kg=0.4 fog=44 flash=-12
    aux_gasmask   | 民防の防毒面         | 防毒面 | ar_mask.2             | 8900 | 3 | 白潮の朝、町に配られた丸窓の面。数は、最初から足りていなかった。 | 2x2 kg=0.8 fog=55 sight=-7 hear=-5 flash=15
    aux_panorama  | 広窓の全面マスク     | 広窓面 | ar_mask.3          | 19000 | 4 | 製油所の保全班用。一枚窓で視野が広く、横の缶は構える腕と反対の側に付いている。 | 2x2 kg=0.7 fog=55 flash=15 sight=3 map=refinery
    aux_scarf     | 炭入りの襟巻き       | 炭襟巻 | ar_mask.4 *wave       | 2600 | 2 | 活性炭を縫い込んだ赤い三角布。洗うたびに効き目が薄れるのが惜しい。 | kg=0.2 fog=18 fx=clot:20
    aux_hose      | 蛇腹管の旧式防毒面   | 蛇腹面 | ar_mask.5             | 6500 | 2 | 胸の缶まで管が伸びる古い型。首を振ると、管が頬をなでてくる。 | 2x2 kg=1.2 fog=50 sight=-9 aim=-3 fx=blast:20
    aux_rebreath  | 循環式の呼吸具       | 循環器 | ar_mask.6             | 46000 | 5 | 吐いた息を洗って戻す救難隊の装置。白潮の中でも、空気は自分のものだ。 | 2x2 kg=1.9 fog=75 hear=-8 sight=-4 fx=stam:20,med:20
    // night and heat
    @ 2x1 kg=0.4
    aux_monotube  | 単眼の暗視筒         | 暗視筒 | ar_nv.0 #5a6562       | 16500 | 3 | 片目に緑の世界、片目に闇。慣れるまでは階段で必ず一度つまずく。 | kg=0.35 sight=14 flash=-15 aim=-1 nv=26
    aux_bino      | 双眼の暗視装置       | 双暗視 | ar_nv.1 *moon         | 31000 | 4 | 夜間班の額にあった双筒。距離感は戻るが、閃光を浴びると目が焼ける。 | 2x2 kg=0.6 sight=22 flash=-30 nv=31
    aux_thermclip | 着脱式の熱感眼       | 熱感眼 | ar_nv.2               | 42000 | 4 | 霧越しに体温の影だけが赤く立つ。輪郭がにじむので、細かい所は当て推量になる。 | kg=0.5 heat=9 sight=-6 aim=-2 fx=swap:25
    aux_thermcam  | 船火事用の熱画像機   | 熱画像 | ar_nv.4               | 36000 | 4 | 煙の中の人を探すための手持ち機。画面をのぞく間、周りは見えない。 | 2x2 kg=0.9 heat=9 sight=-15 map=shipyard fx=search:25,med:15
    aux_quad      | 四眼の熱融合装置     | 四眼   | ar_nv.3 *eye          | 94000 | 5 | 光と熱を一枚の絵に重ねる最後期の試作。首にかかる重さは値段の重さ。 | 2x2 kg=0.9 heat=12 sight=12 flash=-20 nv=42 fx=stam:-12
    aux_lampscope | 灯台守の夜光鏡       | 夜光鏡 | ar_nv.5 *tower        | 12500 | 3 | 弁当箱ほどの初期の暗視鏡。映りは粗いが、灯台の夜はこれで足りた。 | 2x2 kg=1.3 sight=11 hear=-3 nv=22 fx=hunger:12
    // one eye
    @ 2x1 kg=0.3
    aux_spyglass  | 真ちゅうの遠眼鏡   | 遠眼鏡 | ar_mono.0 *anchor     | 7200 | 3 | 船長室の引き出しで眠っていた三段の筒。伸ばすと沖の浮標が手前に来る。 | kg=0.45 sight=16 aim=-3
    aux_monocular | ゴム巻きの単眼鏡     | 単眼鏡 | ar_mono.1 *crane      | 3900 | 2 | 野鳥の観察会で配られた。落としても割れず、雨の日もよく見える。 | kg=0.25 sight=7 aim=-2 fx=quiet:10
    aux_reticle   | 目盛り付きの照準片   | 照準片 | ar_mono.2             | 27000 | 4 | 片目の前に下ろす測距の硝子。十字の細線が、手の震えまで教えてくれる。 | kg=0.15 aim=17 sight=-4 fx=swap:15
  `),
];
