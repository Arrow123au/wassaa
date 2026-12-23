// FOGLINE — Tide collection, coastal workwear, armour, headgear and packs. See docs/CATALOG.md.
import { table } from './row.js';

export default [
  ...table('armor', `
    vest_t_clerk | 荷札係の綿入れ | 荷札綿 | ar_wvest.5 #607249 #c4b187 *maple | 2050 | 1 | 伝票でふくらんだ胸だけが板のように硬い。着ると、荷をさばく手つきまで移る。 | 2x2 kg=1.4 tier=1 dur=27 spd=0 mat=aramid fx=search:12
    vest_t_reed | 葦編みの浮き胴 | 葦の胴 | tw_lash #344854 #a6b4b5 *flower | 2700 | 1 | 葦の目を風が抜け、汗がたまらない。浮き具の芯に軽い板を仕込んである。 | 2x2 kg=1.0 tier=1 dur=27 spd=0 mat=poly fx=thirst:15
    vest_t_galley | 調理船の耐刃前掛け | 調理掛 | ar_apron #344854 #a6b4b5 *maple | 2650 | 1 | 魚を支えた腹に切り傷が無数にある。裏布までは届いていない。 | 2x3 kg=1.5 tier=1 dur=27 spd=0 mat=aramid cov=belly fx=clot:25
    vest_t_tyre | 車輪材の胸板 | 車輪板 | ar_scrap.3 #9d723e #b9bea9 *maple | 2600 | 1 | ぬかるみに捨てられた車から外した。胸に来る衝撃を、ゴムが鈍くする。 | 2x2 kg=1.7 tier=1 dur=30 spd=0 mat=poly fx=blast:25
    vest_t_rail | 構内札の胴板 | 構内札 | ar_scrap.4 #344854 #a6b4b5 *wave | 2100 | 1 | 「構内徐行」の字がまだ読める。腹に沿わせて曲げた板は、言われなくても足を遅くする。 | 2x3 kg=2.2 tier=1 dur=43 spd=-2 mat=alu cov=belly
    vest_t_coat | 反射帯の積み荷服 | 積荷服 | ar_jacket.2 #535d6d #a5cfcd *drop | 2900 | 1 | 肩から袖まで二重の布。夜通し荷を積んだ手の跡がある。 | 3x3 kg=1.9 tier=1 dur=38 spd=-1 mat=aramid cov=arms fx=carry:5,quiet:-8
    vest_t_seal | 湾内便の薄胴着 | 湾内着 | ar_soft #49716b #b7d6c8 *flower | 2650 | 1 | 海図用の広い内ポケットに、今は包帯が入っている。芯はまだ弾力がある。 | 2x3 kg=1.2 tier=1 dur=26 spd=0 mat=poly cov=belly fx=med:14
    vest_t_draw | 狐襟の配達ベスト | 狐襟 | ar_wvest #39636c #e8e4cb *wave | 2100 | 1 | 手紙を濡らさぬよう襟元まで閉じる。役目を終えた切手が付いている。 | 2x3 kg=1.0 tier=1 dur=25 spd=0 mat=aramid cov=neck fx=fog:10,stam:8
    vest_t_weld | 仮溶接の防護掛け | 仮溶接 | ar_apron.1 #b59966 #485856 *wave | 2050 | 1 | 火花の焦げ跡の下に、薄い金属の裏地が見える。 | 2x3 kg=1.8 tier=1 dur=29 spd=-1 mat=alu cov=belly fx=blast:18
    vest_t_tug | 曳船員の厚袖上着 | 曳船着 | tw_coat #4d5754 #eecc85 *flower | 3000 | 1 | 袖口を締めて、胸までくる潮に耐えた。古い帆布が何枚も重なっている。 | 3x3 kg=2.5 tier=1 dur=36 spd=-2 mat=aramid cov=belly,arms fx=fog:20
    vest_t_wrap | 舟遊びの胸当て | 舟帯 | ar_band.3 #4d4646 #6ca698 *flower | 2250 | 1 | 子供の舟遊びを見守る係が使った。幅は大人の胸骨ほどしかない。 | 2x2 kg=0.8 tier=1 dur=22 spd=0 mat=poly fx=sight:5
    vest_t_kite | 凧布の軽胴 | 凧布胴 | ar_light.2 #7b4d38 #e0c5a7 *maple | 2650 | 1 | 風を受けてきた凧の布を何枚も重ねた。畳むと驚くほど小さい。 | 2x2 kg=0.5 tier=1 dur=24 spd=0 mat=aramid fx=stam:12
    vest_t_oven | 炉前の格子前掛け | 炉前掛 | ar_apron.2 #526f78 #dbb470 *crab | 7250 | 2 | 赤く焼けた炉の前に立つ人の服。奥に鉄の格子が入り、ひどく汗をかく。 | 2x3 kg=4.2 tier=2 dur=50 spd=-3 mat=steel cov=belly fx=blast:22,thirst:-12
    vest_t_quay | 係船用の樹脂ベスト | 係船着 | ar_wvest.1 #62604a #d78652 *crab | 6700 | 2 | 水を吸わない板を縫い込んだ。切れた綱に打たれた跡がある。 | 2x3 kg=3.4 tier=2 dur=48 spd=-3 mat=poly cov=belly fx=fog:20
    vest_t_bat | 夜荷の吊り胴 | 夜荷胴 | tw_lash.1 #b59966 #485856 *flame | 6000 | 1 | 肩から首まで締める二本の帯。暗い場所でも手探りで結べる。 | 2x3 kg=3.3 tier=2 dur=47 spd=-2 mat=aramid cov=neck fx=carry:4
    vest_t_loft | 倉庫の高所作業服 | 高所服 | ar_jacket.3 #9d723e #b9bea9 *bird | 7600 | 2 | 屋根から落ちても服だけはもつと、親方がよく言っていた。 | 3x3 kg=3.4 tier=2 dur=65 spd=-3 mat=poly cov=belly,arms
    vest_t_lake | 干潟歩きの長胴服 | 干潟服 | ar_suit.3 #4d4646 #6ca698 *12 | 7250 | 2 | 泥に取られた足を引き抜けるよう、膝まで組みひもが通っている。 | 3x3 kg=2.9 tier=2 dur=46 spd=-2 mat=aramid cov=belly,legs fx=stam:12
    vest_t_mesh | 網糸の薄い防護衣 | 網糸衣 | ar_soft.1 #8e8869 #5c6666 *flame | 5650 | 1 | 切れにくい網糸を重ねた。服の下に隠せる薄さで、走っても蒸れない。 | 2x2 kg=1.7 tier=2 dur=38 spd=0 mat=aramid fx=stam:10
    vest_t_ink | 墨染めの詰め襟 | 墨詰襟 | tw_coat.1 #858780 #eee1c2 *flame | 7050 | 2 | 墨で染めた黒は夜に沈む。詰め襟と肩を厚く縫ってある。 | 3x3 kg=2.9 tier=2 dur=44 spd=-2 mat=aramid cov=arms,neck fx=quiet:12
    vest_t_sled | 氷室の衝撃よけ | 氷室甲 | ar_shell.2 #7b4d38 #e0c5a7 *12 | 6550 | 2 | 氷の塊を切り分ける工員の胸当て。表に白い傷が何本も走る。 | 2x2 kg=2.7 tier=2 dur=46 spd=-2 mat=poly fx=blast:28
    vest_t_oil | 油槽の巡察胴 | 油槽胴 | ar_pc.1 #8e8869 #5c6666 *paw | 5900 | 1 | 夜の油槽を耳で見回る係の品。小さな陶板は、ひびが入ると音で分かる。 | 2x2 kg=2.3 tier=2 dur=55 spd=-1 mat=ceramic fx=hear:8
    vest_t_hook | 鉤縄の荷役胴 | 鉤縄胴 | tw_lash.2 #526f78 #dbb470 *fish | 6850 | 2 | 太い縄が重い腹板を吊り上げる。前に残る船の鉤へ、荷をもう一つ掛けられる。 | 2x3 kg=4.6 tier=2 dur=46 spd=-4 mat=steel cov=belly fx=carry:6
    vest_t_belly | 輪切りの鋼胴 | 輪鋼胴 | ar_band #376357 #d2b392 *flame | 6100 | 1 | 薄い鉄の輪を腹まで重ねた。歩調に合わせて小さく鳴る。 | 2x3 kg=3.1 tier=2 dur=45 spd=-2 mat=steel cov=belly fx=quiet:-8
    vest_t_radio | 通信塔の見張り着 | 通信着 | ar_light.3 #4d5754 #eecc85 *wave | 7000 | 2 | 狭いはしごを登れるよう、肩の出っ張りを削った。塔の上で霧の切れ目を探した服。 | 2x3 kg=2.6 tier=2 dur=42 spd=-1 mat=poly cov=neck fx=sight:6
    vest_t_net | 巻き網船の補強合羽 | 巻網羽 | tw_coat.2 #4c575c #bc8054 *fish | 6850 | 2 | 網を打つ腕が引っ掛からないよう、袖がよく滑る。胸と腹には防護布の隠し縫い。 | 3x3 kg=3.6 tier=2 dur=45 spd=-3 mat=aramid cov=belly,arms fx=toss:15
    vest_t_trunk | 水門番の胸板 | 水門板 | ar_wvest.2 #864337 #d4a75a *leaf | 6850 | 2 | 水路の番号を刻んだ丈夫な板が胸に入る。橋の上に、そろえて置いてあった。 | 2x2 kg=3.4 tier=2 dur=74 spd=-2 mat=alu
    vest_t_dock | 乾ドックの監督服 | 船渠服 | ar_jacket.4 #344854 #a6b4b5 *crane | 7450 | 2 | 襟から腕まで塗料が飛んでいる。袖に入った硬い芯が、腕のぶれを抑える。 | 3x3 kg=3.8 tier=2 dur=58 spd=-3 mat=aramid cov=arms,neck fx=aim:5
    vest_t_foam | 発泡板の舟艇甲 | 泡舟甲 | ar_light.4 #858780 #eee1c2 *crab | 13000 | 2 | 板の中に細かな空隙があり、水に浮く。沖から泳いで戻った乗員の物。 | 2x3 kg=3.9 tier=3 dur=56 spd=-3 mat=poly fx=stam:12
    vest_t_shore | 網元の鎖帯胴 | 鎖帯胴 | tw_lash.3 #6f8087 #3c494f *paw | 14000 | 3 | 細い鎖の間を糸で埋めてあり、鳴らない。網元は宴の日も外さなかった。 | 2x3 kg=6.0 tier=3 dur=65 spd=-4 mat=aramid cov=belly fx=quiet:12
    vest_t_ditch | 放水路の蓋鎧 | 水路蓋 | ar_scrap.5 #b59966 #485856 *crab | 14600 | 3 | 蓋を持ち上げるための古い穴に、今は帯を通す。荷物もそこへくくれる。 | 2x3 kg=8.6 tier=3 dur=67 spd=-7 mat=steel cov=belly fx=carry:5
    vest_t_match | 沿岸競技の硬質胸甲 | 競技甲 | ar_shell.3 #4d5754 #eecc85 *15 | 11600 | 2 | 胸の一面だけで受ける競技用。走り抜けるための軽さで、雑に扱うと割れる。 | 2x3 kg=4.0 tier=3 dur=64 spd=-1 mat=ceramic fx=stam:10
    vest_t_refill | 二重袋の防弾着 | 二重着 | ar_pc.2 #535d6d #a5cfcd *maple | 14800 | 3 | 帆布の内側に予備の板がもう一枚。表を抜けた弾も、そこで勢いを失う。 | 2x3 kg=8.0 tier=3 dur=75 spd=-5 mat=comp cov=belly fx=clot:20
    vest_t_gate | 検問詰所の守備甲 | 守備甲 | ar_guard.3 #7a6144 #df9b5a *12 | 13300 | 2 | 首と腹まで鋼で囲む。狭い窓に銃を据える見張りに支給された。 | 2x3 kg=8.8 tier=3 dur=68 spd=-8 mat=steel cov=belly,neck fx=aim:5
    vest_t_visor | 襟巻き式の防護衣 | 襟巻衣 | ar_soft.2 #535d6d #a5cfcd *fish | 14500 | 3 | 襟を大きく巻いて首筋を冷やさない。長い当直では枕にもした。 | 2x3 kg=5.0 tier=3 dur=60 spd=-3 mat=aramid cov=neck fx=hunger:15
    vest_t_clip | 警備艇の防弾上衣 | 警備衣 | tw_coat.3 #49716b #b7d6c8 *paw | 15100 | 3 | 留め金を減らし、どこへ手を入れても引っ掛からない。船の乗り降りのための工夫。 | 3x3 kg=5.8 tier=3 dur=56 spd=-3 mat=aramid cov=belly,arms fx=search:15
    vest_t_lock | 古船問屋の腰甲 | 古船甲 | ar_band.1 #503e39 #8caeaf *fish | 15400 | 3 | 釘も鋼も売り物の打ち直し。太ももまで下がる腰板の裏に、品定めの道具が挟んである。 | 3x3 kg=7.8 tier=3 dur=54 spd=-7 mat=steel cov=belly,legs fx=search:12
    vest_t_core | 分析棟の防護前掛け | 分析掛 | ar_apron.3 #6f8087 #3c494f *leaf | 14900 | 3 | 試験室を出る前に洗った跡がある。内側の管理票が乾いていない。 | 2x3 kg=5.6 tier=3 dur=54 spd=-4 mat=comp cov=belly fx=fog:25
    vest_t_shorebird | 浅瀬救助の潜水服 | 浅瀬服 | ar_suit.4 #376357 #d2b392 *15 | 15000 | 3 | 脚まで守る代わりに足取りが重い。肩の袋に、濡れていない包帯が残っていた。 | 3x3 kg=6.6 tier=3 dur=59 spd=-6 mat=poly cov=belly,arms,legs fx=med:15
    vest_t_rope | 吊り桁下の簡易甲 | 吊桁甲 | tw_lash.4 #34434b #d26d48 *maple | 14500 | 3 | 桁の下は物がよく落ちる。肩の板を高くして、首と胸に来る衝撃を逃がした。 | 2x3 kg=5.8 tier=3 dur=62 spd=-4 mat=alu cov=neck fx=blast:28
    vest_t_post | 西倉庫の交換式甲 | 西倉甲 | ar_pc.3 #9d723e #b9bea9 *wave | 13700 | 3 | 棚の奥に同じ幅の陶板が並んでいた。入れるのは二枚だけ、残りの袋は荷物に使う。 | 2x3 kg=4.9 tier=3 dur=76 spd=-2 mat=ceramic cov=belly fx=carry:4
    vest_t_sprint | 浜道の速駆け胴 | 浜駆胴 | ar_light #4c575c #bc8054 *leaf | 14700 | 3 | 港内の連絡員が着て走った。腕を後ろまで大きく振れる。 | 2x3 kg=4.2 tier=3 dur=50 spd=-1 mat=comp fx=run:3
    vest_t_coast | 翼板の沿岸甲 | 翼板甲 | ar_shell.4 #858780 #eee1c2 *18 | 15100 | 3 | 鳥の翼のような肩板が開く。肩を回せるように細く分けた。 | 3x3 kg=5.6 tier=3 dur=50 spd=-4 mat=titan cov=arms fx=toss:15
    vest_t_sand | 砂倉の瓦重ね | 胴瓦 | ar_band.2 #795e49 #9ebcbe *paw | 28200 | 3 | 鋼の小片を瓦のように重ねた。爆風は上を流れるが、砂がたまるので掃除は欠かせない。 | 2x3 kg=10.8 tier=4 dur=73 spd=-10 mat=steel cov=belly fx=blast:30
    vest_t_signal | 屋上通信班の装甲 | 通信甲 | ar_pc.4 #344854 #a6b4b5 *crab | 27900 | 3 | 腕が自由になる形。襟には受信機を固定していた跡がある。 | 2x3 kg=7.6 tier=4 dur=66 spd=-6 mat=comp cov=neck fx=toss:16
    vest_t_vial | 試料運搬の外装衣 | 運搬衣 | ar_suit.5 #503e39 #8caeaf *18 | 30000 | 4 | 試料の箱を大事に抱えた人の防具。胸に薬品の跡が残る。 | 3x3 kg=10.2 tier=4 dur=67 spd=-9 mat=comp cov=belly,arms,neck fx=fog:25
    vest_t_mirror | 白磁の分割甲 | 分割甲 | tw_lam #535d6d #a5cfcd *leaf | 26700 | 3 | 白い陶板を小さく分け、継ぎ目に綿を詰めた。欠けは指先で探すのが日課だった。 | 2x3 kg=7.4 tier=4 dur=90 spd=-5 mat=ceramic cov=belly fx=quiet:12
    vest_t_rise | 起重機手の守り服 | 起重服 | tw_coat.4 #8e8869 #5c6666 *maple | 29600 | 4 | 機械を降りずに身を守る。レバーを握る腕がぶれないよう、右の袖だけ厚い。 | 3x3 kg=8.2 tier=4 dur=75 spd=-7 mat=aramid cov=belly,arms fx=aim:7
    vest_t_burn | 消防分隊の重防護着 | 分隊着 | ar_guard.4 #8c945e #403f39 *15 | 32300 | 4 | 煙の中から人を担ぎ出した服。膝当てに深いへこみがあり、胸に止血布が残る。 | 3x3 kg=11.5 tier=4 dur=70 spd=-11 mat=steel cov=belly,arms,legs fx=med:18
    vest_t_curve | 丸襟の胸甲    | 丸襟甲 | ar_shell #4c575c #bc8054 *21 | 28500 | 3 | 首に沿うよう丸く削り、弾を滑らせる。うつむくとあごが触れ、手元が見えない。 | 2x3 kg=9.0 tier=4 dur=108 spd=-7 mat=comp cov=neck fx=res:3,search:-12
    vest_t_blue | 造船台の積層甲 | 船台甲 | tw_lam.1 #9d723e #b9bea9 *drop | 26900 | 3 | 積み上げた層は船の底のように曲がる。一枚だけ色が違う。 | 2x3 kg=8.6 tier=4 dur=100 spd=-7 mat=comp cov=belly
    vest_t_valve | 配管塔の点検扉 | 点検扉 | ar_scrap #526f78 #dbb470 *leaf | 31100 | 4 | 閉める金具が肩に残る。扉を背負っているような重さだ。 | 2x3 kg=15 tier=4 dur=125 spd=-8 mat=steel
    vest_t_rider | 肩板付きの斥候胴 | 斥候胴 | ar_pc.5 #b59966 #485856 *leaf | 32400 | 4 | 腹を動かせるよう、肩にだけ板を足した。塀の上から向こうをのぞく班の物。 | 3x3 kg=6.6 tier=4 dur=86 spd=-4 mat=ceramic cov=arms fx=sight:6
    vest_t_sleeve | 伝令隊の長袖防弾服 | 伝令服 | tw_coat.5 #535d6d #a5cfcd *wave | 30200 | 4 | 封鎖直後に外と連絡を取った班の服。長い袖まで板が入る。 | 3x3 kg=9.6 tier=4 dur=80 spd=-8 mat=comp cov=arms,neck fx=stam:12
    vest_t_coal | 燃料門の突入甲 | 燃料甲 | ar_guard.5 #607249 #c4b187 *18 | 68700 | 5 | 門を破る班の先頭が着た。爆風を浴びる側は、ほとんど鋼でできている。 | 3x3 kg=13.2 tier=5 dur=92 spd=-12 mat=steel cov=belly,arms,neck fx=blast:25
    vest_t_saddle | 鞍形の腰板鎧 | 鞍形鎧 | tw_lam.2 #344854 #a6b4b5 *bird | 70100 | 5 | 馬具のように腰で重さを受け、太ももまで隠す。厚い陶板は爆風には弱い。 | 3x3 kg=9.6 tier=5 dur=140 spd=-7 mat=ceramic cov=belly,legs fx=carry:6,blast:-20
    vest_t_steam | 蒸気路の防護外装 | 蒸気装 | ar_suit #795e49 #9ebcbe *21 | 68800 | 5 | 破損した配管の間で使った。袖とすねを厚くしてある。 | 3x3 kg=11.4 tier=5 dur=82 spd=-10 mat=comp cov=belly,arms,legs fx=fog:30
    vest_t_wing | 飛び魚の肩甲 | 飛魚甲 | ar_pc #526f78 #dbb470 *drop | 78100 | 5 | 薄い翼が上腕に重なる。翼の下に射撃班の印がある。 | 3x3 kg=9.0 tier=5 dur=92 spd=-8 mat=titan cov=arms fx=aim:8
    vest_t_cut | 切り波の小札胴 | 切波胴 | ar_band.3 #776149 #c6bcad *maple | 65800 | 5 | 腹の札が左右に動き、身を折ると音もなくかみ合う。 | 3x3 kg=10.4 tier=5 dur=90 spd=-8 mat=comp cov=belly,neck fx=quiet:12
    vest_t_north | 北詰の重ね装甲 | 北詰甲 | tw_lam.3 #b59966 #485856 *crane | 72900 | 5 | 北へ続く橋を守った。肩を覆う板の重なりが深い。 | 3x3 kg=12.4 tier=5 dur=135 spd=-10 mat=comp cov=belly,arms,neck
    vest_t_raft | 救命艇長の心臓甲 | 艇長甲 | ar_light.1 #49716b #b7d6c8 *drop | 64700 | 5 | 艇長が最後まで胸に抱いた軽い板。裏に乗員名簿の字が移り、包帯の袋が付いている。 | 3x3 kg=6.2 tier=5 dur=62 spd=-5 mat=titan fx=med:20
    vest_t_iron | 外海の隔壁甲 | 隔壁甲 | tw_lam.4 #526f78 #dbb470 *flower | 163200 | 5 | 浸水を止める隔壁と同じ鋼。両腕を通すのにも力が要る。 | 3x3 kg=18.5 tier=6 dur=156 spd=-14 mat=steel cov=belly,arms,neck fx=fog:20,swap:-15
    vest_t_arch | 城門の総合装甲 | 城門甲 | ar_guard #39636c #e8e4cb *21 | 146300 | 5 | 港を一歩も動かず守るための一式。膝も首も隠れる。 | 3x3 kg=15.4 tier=6 dur=134 spd=-14 mat=comp cov=belly,arms,neck,legs fx=aim:5
    vest_t_reef | 暗礁の分散甲 | 暗礁甲 | tw_lam.5 #6f8087 #3c494f *flame | 171400 | 5 | 波を散らす岩場を写した。細かな板が一度に力を受ける。 | 3x3 kg=11.0 tier=6 dur=94 spd=-10 mat=titan cov=belly,neck fx=blast:30
    vest_t_mist | 防潮班の封鎖服 | 防潮服 | ar_suit.1 #776149 #c6bcad *24 | 167100 | 5 | 白潮の水際を調べるための最後の一着。背の名札は切られた。 | 3x3 kg=13.0 tier=6 dur=88 spd=-12 mat=comp cov=belly,arms,legs fx=fog:40
  `),
  ...table('helmet', `
    helm_t_cart | 台車係の保護帽 | 台車帽 | ar_hard.1 #62604a #d78652 *flower | 1350 | 1 | ひさしの裏に荷札が貼られたまま。頭で荷を支えられるほど、てっぺんが硬い。 | 2x2 kg=0.5 tier=1 dur=22 spd=0 mat=poly sight=-3 fx=carry:4
    helm_t_can | 缶板入りの雨帽 | 缶雨帽 | ar_hat.5 #4c575c #bc8054 *12 | 1050 | 1 | 缶の底を一枚、内側に縫い込んだ雨帽子。小雨でも頭の上がにぎやかだ。 | 2x2 kg=0.6 tier=1 dur=25 spd=0 mat=alu sight=-4 hear=-10
    helm_t_race | 岸壁自転車の半帽 | 岸半帽 | ar_sport.4 #344854 #a6b4b5 *12 | 1000 | 1 | 風の抜ける穴が多い。海沿いの配達では、耳元で風が鳴りどおしだった。 | 2x2 kg=0.3 tier=1 dur=14 spd=0 mat=poly hear=-8 fx=run:3
    helm_t_guide | 車道誘導の芯入り帽 | 誘導帽 | tw_cap #34434b #d26d48 *leaf | 1100 | 1 | 昼は旗、夜は灯りを振った係の帽子。布の奥に硬い芯が入っている。 | 2x2 kg=0.42 tier=1 dur=15 spd=0 mat=aramid fx=swap:15
    helm_t_mine | 暗渠清掃の安全帽 | 暗渠帽 | ar_hard.2 #864337 #d4a75a *flame | 1200 | 1 | 耳元の溝に黒い泥が詰まったまま。手探りで落とし物を拾う仕事だった。 | 2x2 kg=0.38 tier=1 dur=19 spd=0 mat=poly hear=-8 fx=search:18
    helm_t_willow | 柳編みの広つば帽 | 柳帽 | ar_hat #49716b #b7d6c8 *15 | 1000 | 1 | 柳の枝を幾重にも編んだ。つばの下は涼しいが、上のほうが少し見えにくい。 | 2x2 kg=0.3 tier=1 dur=14 spd=0 mat=aramid sight=-4 fx=thirst:18
    helm_t_drum | 矢倉番の軽い金属帽 | 矢倉帽 | ar_pot.3 #7a6144 #df9b5a *leaf | 1050 | 1 | つばが浅く、沖まで見渡せる。雨の日は太鼓のように鳴って居所が知れる。 | 2x2 kg=0.35 tier=1 dur=16 spd=0 mat=alu sight=5 fx=quiet:-10
    helm_t_turn | 運河艇の丸い制帽 | 運河帽 | tw_cap.1 #7a6144 #df9b5a *drop | 1050 | 1 | 内張りの奥に樹脂の皿。揺れる船内でも目がぶれないよう、深くかぶる。 | 2x2 kg=0.38 tier=1 dur=17 spd=0 mat=poly hear=-6 fx=aim:5
    helm_t_raft | いかだ競技の水帽 | いかだ帽 | ar_sport #b59966 #485856 *15 | 1300 | 1 | 水の抜ける小さな穴が並ぶ。耳は内側にしまうので、岸の声援は届かない。 | 2x2 kg=0.36 tier=1 dur=18 spd=0 mat=poly hear=-10 fx=stam:18
    helm_t_hose | 散水車の作業帽 | 散水帽 | ar_hard.3 #4d4646 #6ca698 *fish | 1000 | 1 | 色の抜けた塗料に水滴の丸い跡。頭頂は二重で、落ちてくる物に強い。 | 2x2 kg=0.65 tier=1 dur=18 spd=0 mat=poly fx=blast:20
    helm_t_snow | 波止場の防寒鉄芯帽 | 防寒芯 | ar_hat.1 #8e8869 #5c6666 *18 | 1000 | 1 | 人の足音も自分の足音も、新雪を踏むほどにしか響かない。芯の鉄は指より細い。 | 2x2 kg=0.45 tier=1 dur=16 spd=0 mat=aramid hear=-14 fx=quiet:12,hunger:10
    helm_t_oak | 櫂こぎの補強半帽 | 櫂半帽 | tw_cap.2 #8c945e #403f39 *bird | 1300 | 1 | 縁の金具がいつも冷たい。浅い作りで、腕を大きく振っても当たらない。 | 2x2 kg=0.35 tier=1 dur=17 spd=0 mat=alu fx=toss:15,hunger:-8
    helm_t_lamp | 探照灯係の保安帽 | 探照帽 | ar_hard.4 #376357 #d2b392 *paw | 3400 | 2 | 上から破片が降るので厚い板を足した。光の先を追う目は遮らない。 | 2x2 kg=1.2 tier=2 dur=34 spd=0 mat=alu sight=6
    helm_t_spin | 小舟競走の風防帽 | 舟風帽 | ar_moto.3 #4d5754 #eecc85 *12 | 2950 | 1 | しぶきを払う小さな窓付き。細かな傷のせいで、沖が少しかすんで見える。 | 2x2 kg=0.8 tier=2 dur=26 spd=0 mat=poly sight=-5 fx=stam:12,fog:12
    helm_t_rope | 綱登りの保護帽 | 綱登帽 | ar_sport.1 #526f78 #dbb470 *18 | 3150 | 1 | 高い柱へ綱を投げかける職人の帽子。耳が出ていて、下の合図が聞こえる。 | 2x2 kg=0.8 tier=2 dur=22 spd=0 mat=comp fx=toss:18
    helm_t_pool | 沿岸の浅い潜水面 | 浅水面 | ar_dive #344854 #a6b4b5 *12 | 3700 | 2 | 浅瀬の作業で使った潜水の面。閉めると、自分の息の音だけが近くに残る。 | 2x2 kg=0.95 tier=2 dur=30 spd=0 mat=poly face=1 noaux=1 hear=-12 sight=-5 fx=fog:30
    helm_t_lift | 荷揚げ場の差し込み帽 | 荷揚帽 | tw_cap.3 #607249 #c4b187 *crane | 2950 | 1 | 額の差し込み口には、防護板が入ったまま。内側に、貸してくれた人の名前が残る。 | 2x2 kg=1.2 tier=2 dur=33 spd=0 mat=aramid fx=carry:4
    helm_t_lin | 港警備の皿帽 | 守皿帽 | ar_pot.4 #8c945e #403f39 *drop | 3850 | 2 | 薄い鉄をたたいた初期の支給品。木の床に落とすと、詰め所じゅうに響いた。 | 2x2 kg=0.75 tier=2 dur=33 spd=0 mat=steel fx=quiet:-8
    helm_t_moss | 岩海苔採りの笠 | 海苔笠 | ar_hat.2 #535d6d #a5cfcd *21 | 3150 | 1 | 岩場で腰をかがめて使う硬い笠。広い影の下で、足元だけを見て摘む。 | 2x2 kg=0.7 tier=2 dur=27 spd=0 mat=aramid sight=-6 fx=thirst:20
    helm_t_taxi | 水上便の乗務用半帽 | 乗務帽 | ar_moto.4 #858780 #eee1c2 *15 | 3050 | 1 | 船酔いの客を世話した乗務員の帽子。耳の所が切ってあり、声が届く。 | 2x2 kg=0.8 tier=2 dur=25 spd=0 mat=poly fx=med:15
    helm_t_sail | 帆走班の尾根帽 | 帆走帽 | tw_ridge #8e8869 #5c6666 *maple | 3550 | 2 | 頭頂の細い板で、落ちてきた滑車を受けた。綱をさばく手は止まらなかった。 | 2x2 kg=0.75 tier=2 dur=26 spd=0 mat=alu fx=swap:18
    helm_t_ring | 船鐘係の丸鉄帽 | 鐘鉄帽 | ar_pot.5 #607249 #c4b187 *bird | 3000 | 1 | 鐘の真下に立つ係の帽子。耳まで厚く塞ぎ、響きを骨で数えた。 | 2x2 kg=1.05 tier=2 dur=32 spd=0 mat=steel hear=-14
    helm_t_eye | 破片よけの小窓帽 | 破片帽 | ar_riot.2 #864337 #d4a75a *12 | 3650 | 2 | 小窓に刺さった破片がそのまま残る。顔は無事だが、端のほうは見えない。 | 2x2 kg=0.95 tier=2 dur=29 spd=0 mat=poly face=1 hear=-8 sight=-8 fx=blast:35
    helm_t_cab | 旧貨物駅の巡回帽 | 貨物帽 | ar_hard.5 #503e39 #8caeaf *maple | 3150 | 1 | 貨車の下へもぐるときの帽子。つばが目の上まで下り、額に車輪の油が残る。 | 2x2 kg=0.85 tier=2 dur=29 spd=0 mat=poly sight=-4 fx=quiet:15
    helm_t_dash | 岩場走者の軽量帽 | 岩場帽 | ar_sport.2 #6f8087 #3c494f *21 | 3250 | 1 | 競技の完走証が内側に貼られている。岩で擦った細い溝がある。 | 2x2 kg=0.55 tier=2 dur=20 spd=0 mat=comp fx=run:3,stam:10
    helm_t_mast | 帆柱整備の革覆い帽 | 帆革帽 | tw_cap.4 #39636c #e8e4cb *flower | 3650 | 2 | 油をよく吸った革が、水をはじく膜になっている。 | 2x2 kg=0.95 tier=2 dur=28 spd=0 mat=aramid hear=-5 fx=fog:25
    helm_t_coin | 両替所の重鉄帽 | 両替帽 | ar_pot #39636c #e8e4cb *crane | 7100 | 2 | 戸口の番人が、両替所を閉めた日に質屋へ入れた。ずっしりと重い。 | 2x2 kg=2.4 tier=3 dur=50 spd=-3 mat=steel hear=-7
    helm_t_gear | 歯車工の改造半面帽 | 歯車帽 | ar_moto #4c575c #bc8054 *18 | 7600 | 3 | 耳元の歯車を回すと、頬まで隠す板が下りる。片手で済むのが自慢だった。 | 2x2 kg=1.5 tier=3 dur=41 spd=-1 mat=alu face=1 noaux=1 hear=-12 sight=-6 fx=swap:20
    helm_t_mask | 鉄粉よけの細窓面 | 鉄粉面 | tw_shutter #4d5754 #eecc85 *flame | 8200 | 3 | 継ぎ目から今も鉄粉が落ちる。細い窓の向こうだけが、はっきり見える。 | 2x2 kg=1.45 tier=3 dur=43 spd=-1 mat=comp face=1 hear=-10 sight=-9 fx=aim:8,fog:15
    helm_t_arch | 旧門の軽防弾帽 | 門防帽 | ar_tac #39636c #e8e4cb *leaf | 6700 | 2 | 首を左右に振れるよう襟を落とした。門の前後を見続けた番人の品。 | 2x2 kg=1.1 tier=3 dur=39 spd=-1 mat=aramid sight=5
    helm_t_beam | 連結橋の頭頂甲 | 連橋甲 | tw_ridge.1 #535d6d #a5cfcd *wave | 7400 | 2 | 斜めの支えが上からの破片を受け止める。中の詰め物は柔らかい。 | 2x2 kg=1.3 tier=3 dur=38 spd=-1 mat=poly hear=-5 fx=blast:35
    helm_t_parade | 儀礼用のつば鉄帽 | 儀礼帽 | ar_pot.1 #62604a #d78652 *flower | 7800 | 3 | 炎天の行進でも喉が渇きにくい。つばが長く、手を振る沿道の顔は見えない。 | 2x2 kg=1.6 tier=3 dur=36 spd=-1 mat=steel sight=-6 fx=thirst:20
    helm_t_surf | 砕波帯の作業兜 | 砕波兜 | ar_dive.1 #b59966 #485856 *15 | 8100 | 3 | 波の砕ける場所で使う殻。頭から水をかぶっても冷えず、音だけが遠い。 | 2x2 kg=1.5 tier=3 dur=48 spd=-1 mat=comp face=1 noaux=1 hear=-14 sight=-6 fx=fog:20,hunger:20
    helm_t_stone | 石切り場の警戒帽 | 石切帽 | ar_tac.1 #62604a #d78652 *drop | 7500 | 3 | 落石の跡が三本並ぶ。つるはしを振れるよう、後ろを浅く切ってある。 | 2x2 kg=1.5 tier=3 dur=41 spd=-1 mat=poly fx=toss:18
    helm_t_box | 焼却炉の防護頭巾 | 焼却頭 | ar_closed.4 #8c945e #403f39 *drop | 7400 | 2 | すき間を鉄線で縫い、灰も煙も通さない。裏に小さな焦げ跡がある。 | 2x2 kg=1.6 tier=3 dur=42 spd=-1 mat=alu face=1 noaux=1 hear=-13 sight=-8 fx=fog:28,blast:15
    helm_t_gate | 関門の軽い盾面 | 関門面 | ar_riot.3 #4d4646 #6ca698 *15 | 9000 | 3 | 顔の前に小さな盾をつるした。薄いのに、関門での切り傷は減ったという。 | 2x2 kg=1.15 tier=3 dur=42 spd=0 mat=aramid face=1 hear=-6 sight=-4 fx=clot:25
    helm_t_leaf | 木の葉隠しの防弾帽 | 葉隠帽 | tw_cap.5 #62604a #d78652 *flame | 7700 | 3 | 布の帯を何周も巻いてある。山側の偵察が、枝を差して使っていた。 | 2x2 kg=1.15 tier=3 dur=36 spd=0 mat=aramid fx=quiet:18
    helm_t_clear | 試合用の複合保護帽 | 試合帽 | ar_sport.3 #34434b #d26d48 *24 | 7700 | 3 | 霧浜の大会で使われた。横が浅く、走りながらでも相手の声が聞こえる。 | 2x2 kg=1.2 tier=3 dur=34 spd=-1 mat=comp hear=6 fx=run:3
    helm_t_hard | 造船工の重保安帽 | 重安帽 | tw_ridge.2 #9d723e #b9bea9 *crab | 17600 | 4 | 船の骨材で縦に筋を通した。鉄板を頭に載せて運ぶので、耳の上まで厚い。 | 2x2 kg=2.3 tier=4 dur=60 spd=-2 mat=comp hear=-12 fx=carry:5
    helm_t_storm | 防潮水門の全面兜 | 水門兜 | ar_closed.5 #607249 #c4b187 *bird | 21700 | 4 | のぞき穴ほどの窓。水門の上で、背中から冷える夜をこれで越した。 | 2x2 kg=2.7 tier=4 dur=64 spd=-3 mat=steel face=1 noaux=1 hear=-12 sight=-13 fx=hunger:20,fog:20
    helm_t_press | 窯変板の盾帽 | 窯変帽 | ar_riot.4 #376357 #d2b392 *18 | 18100 | 4 | 正面に厚い陶板。模様は焼くたびに違い、割れるのは一度きりだ。 | 2x2 kg=1.7 tier=4 dur=54 spd=-1 mat=ceramic face=1 hear=-7 sight=-5 fx=res:4
    helm_t_saw | 鋼材班のすだれ兜 | 鋼材兜 | tw_shutter.1 #858780 #eee1c2 *fish | 18700 | 4 | 細長いすき間から手元だけを見る面。音は遠いが、品物を選ぶ目は確かだ。 | 2x2 kg=2.6 tier=4 dur=57 spd=-3 mat=steel face=1 noaux=1 hear=-16 sight=-9 fx=search:20
    helm_t_sole | 単独巡視の軽量兜 | 巡視兜 | ar_tac.2 #864337 #d4a75a *bird | 21100 | 4 | 一人で回るときは耳が相棒。側面を短く切ってある。 | 2x2 kg=1.4 tier=4 dur=50 spd=-1 mat=titan hear=10
    helm_t_sand | 砂倉の増し鉄帽 | 砂増帽 | ar_pot.2 #864337 #d4a75a *flame | 19100 | 4 | 穴の開いた鉄帽を二枚重ね、間に砂を詰めた。重いが、少しも響かない。 | 2x2 kg=2.8 tier=4 dur=54 spd=-3 mat=steel hear=-11 fx=quiet:18,blast:20
    helm_t_tunnel | 隧道の火花よけ面 | 隧道面 | tw_shutter.2 #4c575c #bc8054 *paw | 20400 | 4 | 風の強い坑道では窓を下ろした。火花も煙も、頬までは届かない。 | 2x2 kg=2.3 tier=4 dur=54 spd=-2 mat=comp face=1 hear=-10 sight=-7 fx=blast:25,fog:20
    helm_t_line | 沈設班の二眼潜水帽 | 沈設帽 | ar_dive.2 #526f78 #dbb470 *18 | 20500 | 4 | 海底の線をたどり、一日じゅう歩いた人の潜水帽。左右の窓で、物の大きさが違って見える。 | 2x2 kg=2.2 tier=4 dur=53 spd=-2 mat=comp face=1 noaux=1 hear=-14 sight=-9 fx=fog:30,stam:12
    helm_t_visit | 護衛艇の乗り込み帽 | 護衛帽 | tw_ridge.3 #344854 #a6b4b5 *leaf | 18800 | 4 | 揺れる船へ飛び移る班の品。額の傷は、どれも舷側にぶつけた跡だ。 | 2x2 kg=1.6 tier=4 dur=52 spd=-1 mat=aramid fx=run:3,swap:12
    helm_t_scan | 測距班の前出し帽 | 測距帽 | ar_tac.3 #4d4646 #6ca698 *crane | 17000 | 3 | 計器に日が差さないよう、ひさしが長い。空を見るのはあきらめた形だ。 | 2x2 kg=2.0 tier=4 dur=56 spd=-2 mat=poly sight=-5 fx=aim:6,thirst:15
    helm_t_deck | 上甲板の防護兜 | 上甲兜 | ar_high.2 #7b4d38 #e0c5a7 *flower | 41700 | 5 | 両脇の留め具に潮がこびりつく。波をかぶって荷を運ぶ係に、号令は届かない。 | 2x2 kg=2.7 tier=5 dur=72 spd=-3 mat=comp face=1 noaux=1 hear=-24 sight=-7 fx=carry:6,fog:20
    helm_t_dark | 沖待ちの暗窓兜 | 暗窓兜 | tw_shutter.3 #49716b #b7d6c8 *maple | 49700 | 5 | 沖で朝を待つための兜。暗い窓の奥にいると、喉もあまり渇かない。 | 2x2 kg=3.0 tier=5 dur=70 spd=-3 mat=comp face=1 hear=-11 sight=-6 fx=thirst:20,quiet:15
    helm_t_fire | 火点突入の強化帽 | 火点帽 | tw_ridge.4 #b59966 #485856 *drop | 48600 | 5 | 高い尾根が火の粉を左右に流す。耳の上まで装甲がある。 | 2x2 kg=2.2 tier=5 dur=66 spd=-2 mat=titan hear=-8 fx=blast:35,swap:15
    helm_t_suit | 防壁の陶板兜 | 防壁兜 | ar_closed #39636c #e8e4cb *crane | 44000 | 5 | 顔の前に焼き物の板が並ぶ。防壁のいちばん上に立つ者から順に渡された。 | 2x2 kg=2.6 tier=5 dur=66 spd=-3 mat=ceramic face=1 noaux=1 hear=-11 sight=-8 fx=res:4,blast:30
    helm_t_sleet | みぞれの哨戒兜 | 哨戒兜 | ar_high.3 #4d5754 #eecc85 *flame | 45100 | 5 | 内側の布をはがすと、軽い金属の層が何枚も続く。 | 2x2 kg=2.2 tier=5 dur=76 spd=-1 mat=titan
    helm_t_shell | 沖の定点観測兜 | 観測兜 | ar_dive.3 #6f8087 #3c494f *21 | 100000 | 5 | 嵐の夜も位置を変えなかった観測員の物。声を通す穴もない。 | 2x2 kg=3.6 tier=6 dur=78 spd=-4 mat=comp face=1 noaux=1 hear=-14 sight=-7 fx=fog:35,thirst:20
    helm_t_arrow | 東矢倉の重ね面 | 東矢面 | tw_shutter.4 #8e8869 #5c6666 *wave | 99400 | 5 | 上下の重い扉が、顔の前で閉まる。角に押された印は砲座の番号だ。 | 2x2 kg=3.9 tier=6 dur=80 spd=-4 mat=steel face=1 noaux=1 hear=-15 sight=-8 fx=blast:40,clot:30
    helm_t_silk | 絹張りの防弾兜 | 絹張兜 | ar_high.4 #858780 #eee1c2 *fish | 106500 | 5 | 封鎖部隊の上官に贈られた一点。格子の裏の絹は、いざとなれば傷を縛れる。 | 2x2 kg=3.1 tier=6 dur=74 spd=-3 mat=titan face=1 hear=-8 sight=-5 fx=clot:40,med:20
  `),
  ...table('aux', `
    aux_t_ear | 傾いた集音片 | 集音片 | ar_ear #39636c #e8e4cb *leaf | 2800 | 1 | 片耳に掛け、古い機械のうなりを聞き分けた。頬に当たるのが難点。 | kg=0.067 hear=17 aim=-4
    aux_t_tube | 船内通話管の耳栓 | 通話栓 | tw_cans #6f8087 #3c494f *flower | 1700 | 1 | 伝声管の口を耳に合わせて削った物。自分の足音が気になり、首は回しにくい。 | kg=0.11 hear=7 sight=-3 fx=quiet:8
    aux_t_cone | ブリキの片耳筒 | 耳筒 | ar_ear.1 #62604a #d78652 *drop | 2100 | 1 | 外を向く金属の筒。足音は拾うが、横が見えにくい。 | kg=0.12 hear=14 sight=-5
    aux_t_cork | 樹皮巻きの受話具 | 樹皮耳 | ar_muff.4 #858780 #eee1c2 *flower | 3900 | 2 | 岸の無線小屋にあった受話器。厚い樹皮が爆音をやわらげるが、頬には邪魔だ。 | kg=0.32 hear=14 aim=-3 fx=blast:20
    aux_t_rest | 頬骨の集音帯 | 集音帯 | tw_cans.1 #34434b #d26d48 *flame | 3600 | 2 | 革の帯で頬骨に当てる。静かな所では、隣にいる人の脈まで骨に響く。 | kg=0.18 hear=13 aim=-3 fx=med:15
    aux_t_whale | 水音の片耳受話器 | 水音耳 | ar_ear.2 #864337 #d4a75a *bird | 5400 | 2 | 水面をたたく尾の音まで拾う。細い線が目の前を横切るのが惜しい。 | kg=0.104 hear=26 sight=-6
    aux_t_drum | 造船所の監聴器 | 監聴器 | ar_muff.5 #4c575c #bc8054 *flame | 11900 | 3 | 船の外板をたたき、返る音を確かめる大きな耳。肩付けの邪魔になる。 | 2x1 kg=0.49 hear=30 aim=-5 fx=search:12
    aux_t_bun | 双貝の集音具 | 双貝 | tw_cans.2 #7a6144 #df9b5a *fish | 15600 | 3 | 二枚の貝殻で音を集める。縁が頬の支えにもなり、構えた銃が動かない。 | kg=0.26 hear=24 aim=6 sight=-3
    aux_t_liquid | 油膜の振動耳栓 | 油膜栓 | ar_ear #4d4646 #6ca698 *crane | 13800 | 3 | 油の膜が大きな音だけを受け止める。外したあとも、細かな震えが耳の奥に残る。 | kg=0.076 hear=22 fx=blast:28
    aux_t_alarm | 測音士の大型受話器 | 測音耳 | ar_muff #49716b #b7d6c8 *fish | 25700 | 4 | 壁の向こうの歩幅まで分かる。測音士は、自分の足音をいちばん嫌ったという。 | 2x1 kg=0.53 hear=42 sight=-6 fx=quiet:12
    aux_t_slice | 音階調整の細い耳当て | 音階耳 | tw_cans.3 #8c945e #403f39 *paw | 31000 | 4 | 遠くの低い音だけを手前に引き寄せる。枠が細く、横の景色を邪魔しない。 | kg=0.21 hear=32 sight=6
    aux_t_sea | 波間の水中聴音器 | 波間耳 | tw_cans.4 #607249 #c4b187 *maple | 83300 | 5 | 海鳴りに混じる船の音を、何年も探し続けた。岸に上げても、耳は沖を向く。 | 2x1 kg=0.45 hear=46 aim=4 sight=-4 fx=quiet:10
    aux_t_flake | ガラス粉よけ眼鏡 | 粉眼鏡 | ar_gog.5 #4c575c #bc8054 *leaf | 1800 | 1 | 細かな粒で曇ったレンズ。縁に布が張ってあり、粉も霧も入りにくい。 | kg=0.087 flash=14 sight=-3 fog=12
    aux_t_grass | 草刈りの網よけ面 | 草網面 | ar_shield.3 #9d723e #b9bea9 *drop | 1500 | 1 | 刈った草が網に残っている。日陰のない土手で、一夏をこれで通した。 | kg=0.21 flash=18 aim=-3 fx=thirst:10
    aux_t_dock | 荷札読みの拡大鏡 | 荷札鏡 | ar_mono #9d723e #b9bea9 *flower | 1500 | 1 | 荷札の細い字を読む係の片眼鏡。手元は大きく見えるが、遠くはぼやける。 | kg=0.066 sight=-4 fx=search:12
    aux_t_dusk | 夕方の色布眼帯 | 色布 | tw_band #4d4646 #6ca698 *flower | 2400 | 1 | 片目に薄い色布を垂らす。低い日差しでも的は見えるが、影の濃い所は苦手だ。 | kg=0.052 flash=30 sight=-6 aim=5
    aux_t_white | 白波の防眩眼鏡 | 白波眼 | ar_gog #49716b #b7d6c8 *drop | 2900 | 2 | 水面の照り返しを消す眼鏡。一日海を見ていても目が疲れないが、わずかに暗い。 | kg=0.142 flash=50 sight=-3
    aux_t_signal | 灯火信号の遠見片 | 灯火片 | ar_mono.1 #344854 #a6b4b5 *flame | 4000 | 2 | 灯火の明滅を数えた片目の筒。光に合わせて息を整えるのが、当直の癖だった。 | kg=0.165 sight=7 aim=-2 fx=stam:12
    aux_t_wind | 風よけの透明半面 | 風半面 | ar_shield #344854 #a6b4b5 *bird | 3300 | 2 | 向かい風でも目を開けたまま走れる。広い面で、横の景色もよく見える。 | kg=0.25 sight=5 flash=-10 fx=run:3
    aux_t_paint | 罫線入りの遮光帯 | 罫線帯 | tw_band.1 #376357 #d2b392 *flame | 5300 | 2 | 目の高さに細い線が走る帯。的を線に載せるだけで済むが、視界は暗い。 | kg=0.094 aim=8 flash=20 sight=-4
    aux_t_plane | 波乗り艇の風防眼鏡 | 波艇眼 | ar_gog.1 #8e8869 #5c6666 *bird | 8900 | 3 | 視野が広がるよう、両端まで曲げた一枚硝子。波の上の日差しもよく切る。 | kg=0.178 sight=9 flash=40
    aux_t_fire | 溶断灯の厚い遮光面 | 溶断面 | ar_shield.1 #b59966 #485856 *crane | 11100 | 3 | 火花を一日浴びた作業員の顔を守った面。景色は、いつも夕方のように暗い。 | 2x1 kg=0.42 flash=75 sight=-6 fx=blast:30
    aux_t_glint | 反射光の射撃片 | 反射片 | ar_mono.2 #b59966 #485856 *fish | 15500 | 3 | 目の端に細い光の帯が浮き、的までの高低差を教える。強い光の前では役に立たない。 | kg=0.16 aim=13 sight=6 flash=-15
    aux_t_arch | 偏光帯「水平」 | 水平帯 | tw_band.2 #503e39 #8caeaf *fish | 37100 | 4 | 波のぎらつきを抜き取る帯。ほかの物は沈み、照星だけがはっきり浮く。 | kg=0.141 flash=65 aim=14 sight=-4
    aux_t_press | 厚層の精密保護眼鏡 | 精密眼 | ar_gog.2 #535d6d #a5cfcd *crane | 30600 | 4 | 圧力を測る目盛りが読める。暗い所でも遠くがぼやけにくい。 | kg=0.24 flash=42 aim=10 sight=5 nv=18
    aux_t_sun | 太陽炉の作業面 | 太陽炉 | ar_shield.2 #526f78 #dbb470 *flower | 75300 | 5 | 白く焼けた炉口を、まばたきせずに見る面。こめかみの金具が音を遠くする。 | 2x1 kg=0.49 flash=80 aim=12 hear=-8 fx=thirst:20
    aux_t_rag | 炭粉を挟んだ口布 | 炭口布 | tw_band.3 #795e49 #9ebcbe *paw | 1800 | 1 | 水を落とすと灰色に染まる。吐く息の音まで吸い、白潮も少しは防ぐ。 | kg=0.08 fog=10 fx=quiet:10
    aux_t_oil | 給油場の紙マスク | 給油面 | ar_mask.6 #34434b #d26d48 *flower | 1900 | 1 | 紙のひだが鼻まで覆う。白潮には頼りないが、傷を洗うときには重宝する。 | kg=0.089 fog=10 sight=-3 fx=med:12
    aux_t_bay | 避難船の簡易吸収面 | 避難面 | ar_mask #7a6144 #df9b5a *flame | 5800 | 2 | 非常時は座席の下から引き出す決まりだった。白潮の中でも息が続く。 | kg=0.235 fog=26 hear=-4 fx=stam:15
    aux_t_net | 網袋の活性炭面 | 炭袋面 | tw_valve #864337 #d4a75a *maple | 6100 | 2 | 両頬の網袋に炭を詰める。こぼさぬよう歩くと足音は減るが、膨らんだ頬が銃に当たる。 | kg=0.28 fog=38 aim=-4 fx=quiet:12
    aux_t_dust | 炉前の二重防じん帯 | 二重帯 | tw_band.4 #776149 #c6bcad *maple | 3100 | 2 | 厚い布が口と鼻を囲む。炉の前でも、喉の渇きを少し遅らせてくれる。 | kg=0.157 fog=14 fx=thirst:15
    aux_t_salt | 塩水槽の交換式マスク | 水槽面 | tw_valve.1 #4d4646 #6ca698 *wave | 8200 | 3 | 塩水の飛ぶ水槽の中で使った。厚い吸収缶は白潮にも効き、喉に塩が残らない。 | 2x1 kg=0.48 fog=48 hear=-7 fx=thirst:15
    aux_t_foam | 泡消火班の半面 | 泡消面 | ar_mask.1 #8c945e #403f39 *fish | 10000 | 3 | 消火の泡で前が見えないときも、息だけは通った。焦げた革帯に番号が残る。 | 2x1 kg=0.36 fog=36 aim=-4 fx=stam:10,blast:30
    aux_t_barge | 台船の送気マスク | 送気面 | tw_valve.2 #376357 #d2b392 *crab | 12100 | 3 | 蛇腹の管が新しい空気を送る。船底の作業でも、息が上がりにくかったという。 | 2x1 kg=0.52 fog=52 sight=-6 fx=stam:20
    aux_t_still | 蒸留棟の防霧頭巾 | 蒸留面 | ar_mask.2 #607249 #c4b187 *paw | 31600 | 4 | 刺激の強い霧を防ぐ厚い頭巾。声も足音も、布の内側にこもってしまう。 | 2x1 kg=0.59 fog=62 flash=30 hear=-9 fx=quiet:15
    aux_t_dew | 結露止めの耐霧面 | 結露面 | tw_valve.3 #503e39 #8caeaf *leaf | 34000 | 4 | 冷たい朝でも窓が曇らず、沖まで見える。管の先が、少しだけ頬に当たる。 | 2x1 kg=0.54 fog=60 sight=8 aim=-3 fx=stam:12
    aux_t_north | 北方観測の循環面 | 循環面 | tw_valve.4 #795e49 #9ebcbe *drop | 54000 | 5 | 凍った海の上で何度も試した面。吐いた息の熱を、顔のまわりに回して残す。 | 2x1 kg=0.77 fog=70 hear=-6 sight=-4 fx=hunger:20,stam:20
    aux_t_mist | 白潮対策の試作半面 | 白潮面 | ar_mask.3 #39636c #e8e4cb *maple | 66900 | 5 | 避難所へ回るはずだった試作品。肌に触れる白潮の痛みまで、薄い膜が引き受ける。 | 2x1 kg=0.46 fog=60 flash=40 hear=-5 fx=stam:15,res:3
    aux_t_cave | 洞穴の暗所用双眼鏡 | 洞穴鏡 | ar_nv #49716b #b7d6c8 *paw | 6700 | 3 | 洞窟を測る装備。薄暗い所でも視界を広く保つ。 | 2x1 kg=0.357 sight=11 hear=-5 nv=18 fx=search:10
    aux_t_dockeye | 船番の距離片 | 船距片 | ar_mono #526f78 #dbb470 *paw | 13000 | 3 | 片目で二本の線を合わせると、向こう岸までの距離がおおよそ分かる。 | kg=0.196 sight=6 aim=7 flash=-10 fx=toss:12
    aux_t_slope | 坂道の単眼熱源計 | 坂熱計 | tw_heat #8c945e #403f39 *flower | 37700 | 4 | 坂の上に立つ人の熱が映る。見える範囲は狭い。 | 2x1 kg=0.386 heat=6 aim=5 sight=-4 fx=stam:15
    aux_t_pipe | 配管の温度検査鏡 | 配管鏡 | ar_nv.1 #8e8869 #5c6666 *maple | 31200 | 4 | 漏れた熱の筋を検査する器具。霧の中の人も温かく見える。 | 2x1 kg=0.423 heat=7 flash=18 hear=-6 fx=search:15
    aux_t_tunnel | 暗渠作業の熱線面 | 暗渠面 | tw_heat.1 #607249 #c4b187 *flame | 34800 | 4 | 管の奥にいる仲間を熱で見つける。霧よけの薄膜も残る。 | 2x1 kg=0.512 heat=8 fog=16 sight=-5
    aux_t_field | 遭難船の捜索眼 | 遭難眼 | tw_heat.2 #39636c #e8e4cb *fish | 53400 | 5 | 暗い海から小さな体温を探した。左右の耳に重さがかかる。 | 2x1 kg=0.653 heat=11 sight=6 hear=-11 fx=search:10,stam:-8
    aux_t_dockscan | 船殻の二眼熱線筒 | 船熱筒 | ar_nv.2 #535d6d #a5cfcd *wave | 81300 | 5 | 人ひとりの熱を見分ける。船殻の溶接に使った合わせ線が残る。 | 2x1 kg=0.56 heat=10 aim=9 sight=-4
    aux_t_bank | 川岸の覗き眼鏡 | 川眼鏡 | ar_mono.1 #6f8087 #3c494f *maple | 2100 | 1 | 川岸から水の底をのぞく筒。沈んだ物を見つけるのに向いている。 | kg=0.118 sight=4 aim=-3 fx=search:10
    aux_t_mask | 防災箱の簡易ろ過器 | 防災器 | tw_valve.5 #776149 #c6bcad *bird | 5700 | 2 | 廃校の防災箱に入っていた。ろ紙は変色したが、包帯とはさみは新品のままだ。 | kg=0.22 fog=28 fx=med:15
    aux_t_bell | 見張り台の集音環 | 集音環 | tw_cans.5 #39636c #e8e4cb *wave | 11600 | 3 | 鐘の届かない見張り台のために作った輪。耳に当てたまま、沖を見渡せる。 | kg=0.29 hear=21 sight=7 aim=-3
  `),
  ...table('rig', `
    rig_t_coin | 渡し銭の腹帯 | 渡し帯 | bg_belt.4 #4c575c #bc8054 *flower | 800 | 1 | 渡し賃の硬貨を四つに分けて入れた帯。小さな弾倉ならすぐ手が届く。 | 2x1 kg=0.4 grid=4x1 spd=0 rld=5 fx=search:12,quiet:-8
    rig_t_sheet | 船大工の腰箱 | 大工箱 | tw_tray #344854 #a6b4b5 *flower | 700 | 1 | 木釘の代わりに小物を入れる。底の角だけ削れている。 | 2x1 kg=0.8 grid=2x2 spd=-2 rld=0 fx=carry:3
    rig_t_rail | 改札の切符帯 | 切符帯 | bg_belt #49716b #b7d6c8 *flame | 850 | 1 | 一列に細い口が並ぶ。手探りでも取り出しやすい。 | 2x1 kg=0.5 grid=4x1 spd=0 rld=10
    rig_t_koya | 番小屋の胸袋ベスト | 番小屋 | bg_vest.2 #7b4d38 #e0c5a7 *flower | 2000 | 1 | 見張りの窓辺に掛かっていた。着ていると、戸の外の物音にすぐ気がつく。 | 2x2 kg=0.6 grid=3x2 spd=0 rld=-5 fx=hear:10
    rig_t_wire | 電工の小袋吊り | 電工帯 | tw_cable #b59966 #485856 *maple | 2200 | 1 | 銅線の擦れで角が赤い。小袋の位置を左右に動かせる。 | 2x2 kg=0.9 grid=3x2 spd=0 rld=5 fx=search:18,aim:-4
    rig_t_salt | 塩田の道具差し | 塩田帯 | bg_belt.1 #8e8869 #5c6666 *fish | 2400 | 1 | 塩をならす人の腰に、乾いた布袋が六つ並んでいた。 | 2x2 kg=0.3 grid=6x1 spd=0 rld=6 fx=stam:12,thirst:-10
    rig_t_tea | 船茶屋の給仕前掛け | 茶屋掛 | bg_vest.3 #4d5754 #eecc85 *flame | 1950 | 1 | お茶と釣り銭を分けて持ち歩く。下を結べば荷が跳ねない。 | 2x2 kg=0.9 grid=3x2 spd=-2 fx=thirst:18
    rig_t_gear | 交代班の吊り袋 | 交代袋 | bg_chest.1 #4d4646 #6ca698 *maple | 5800 | 1 | 部品を入れ替えながら同じ袋を使った。底には油が染み込んでいる。 | 2x2 kg=1.6 grid=4x2 spd=-3 rld=5 fx=swap:20
    rig_t_lift | 荷役の角箱リグ | 角箱帯 | tw_tray.1 #b59966 #485856 *flame | 5500 | 1 | 頑丈な角箱。走ると留め具同士が当たって鳴る。 | 2x2 kg=1.4 grid=4x2 spd=-2 rld=10 fx=search:16,quiet:-15
    rig_t_duck | 鴨撃ちの弾差し | 鴨弾帯 | bg_belt.2 #535d6d #a5cfcd *paw | 2050 | 2 | 糸で作った輪から一発ずつ抜く。腰を曲げても落とさない。 | 2x2 kg=0.4 grid=6x1 spd=0 rld=14
    rig_t_roll | 巻き上げ手の肩帯 | 巻上帯 | tw_cable.1 #526f78 #dbb470 *wave | 2100 | 2 | 肩から斜めに渡す帯。左右どちらの手でも袋に届く。 | 2x2 kg=0.4 grid=3x2 spd=0 rld=6 fx=swap:15,carry:-3
    rig_t_ice | 氷運びの厚手リグ | 氷運び | bg_vest.4 #858780 #eee1c2 *fish | 5000 | 2 | 内張りが冷たい。胸に入れた道具はいつも乾いていた。 | 2x2 kg=1.4 grid=4x2 spd=-3 rld=0 fx=thirst:20,fog:12
    rig_t_drill | 訓練場の早出し胸当て | 早出胸 | bg_chest.2 #376357 #d2b392 *wave | 5500 | 2 | 記録を競う日にだけ貸し出された。引き輪が四つある。 | 2x2 kg=1.1 grid=4x2 spd=-3 rld=18
    rig_t_saw | のこぎり場の箱帯 | 製材帯 | tw_tray.2 #526f78 #dbb470 *fish | 9200 | 2 | 長い道具を横にして腹に収める。座ると板が当たる。 | 3x2 kg=1.9 grid=5x2 spd=-3 rld=8 fx=clot:22
    rig_t_watch | 小艇監視の吊り帯 | 小艇帯 | bg_lbv #535d6d #a5cfcd *leaf | 8600 | 2 | 双眼鏡をくるむ布が垂れる。下の袋にはまだ余裕がある。 | 3x2 kg=1.0 grid=5x2 spd=-1 rld=0 fx=sight:10,swap:-12
    rig_t_saltcoat | 防塩ポケットの上着 | 防塩着 | bg_vest.5 #4c575c #bc8054 *paw | 8700 | 2 | 二重のふたの間に塩がたまる。中の布は破れていない。 | 3x2 kg=1.1 grid=5x2 spd=0 rld=-8 fx=fog:22
    rig_t_range | 距離計の胸吊り | 距離吊 | tw_cable.2 #6f8087 #3c494f *crab | 6400 | 2 | のぞき窓の真下に袋が来る。歩いても体から浮かない。 | 2x2 kg=1.9 grid=4x2 spd=-3 rld=5 fx=aim:8
    rig_t_bat | 水門の夜番リグ | 夜番帯 | bg_plate #34434b #d26d48 *maple | 4000 | 2 | 少し厚い織物の下に、胸を守る当て物まで収めてある。 | 2x2 kg=2 grid=3x2 spd=-2 rld=0 tier=1 mat=aramid dur=29 fx=quiet:10
    rig_t_plate | 船倉の腹板リグ | 腹板帯 | bg_plate.1 #7a6144 #df9b5a *wave | 7900 | 2 | 荷崩れに備えて腹まで固めた。軽装の日ならこの一枚で済む。 | 2x2 kg=2.5 grid=4x2 spd=-3 tier=1 mat=poly cov=belly dur=45 fx=blast:22
    rig_t_tank | 油槽の点検装具 | 油槽具 | bg_chest.3 #503e39 #8caeaf *crab | 13000 | 2 | 工具が三段に分かれる。上から順に触ると手順を忘れない。 | 3x2 kg=2.2 grid=4x3 spd=-3 rld=6 fx=med:16
    rig_t_key | 倉庫街の鍵番胴着 | 鍵番着 | bg_vest #49716b #b7d6c8 *maple | 12100 | 2 | 鍵の札が擦り切れるまで、背中のひもを直しながら使った。 | 3x2 kg=1.4 grid=4x3 spd=0 rld=0 fx=search:22,quiet:-10
    rig_t_stray | 跳ね橋の速射帯 | 跳橋帯 | tw_cable.3 #34434b #d26d48 *leaf | 10200 | 3 | 帯が垂れず、橋が上がりきる前に次の弾倉をつかめる。 | 3x2 kg=0.7 grid=5x2 spd=0 rld=18 fx=stam:-10
    rig_t_deck | 上甲板の吊りリグ | 甲板帯 | bg_lbv.1 #9d723e #b9bea9 *drop | 12800 | 3 | 水抜き穴が底に四つある。手すり越しに手を伸ばしやすい。 | 3x2 kg=1.0 grid=4x3 spd=-2 rld=0 fx=fog:18,swap:15,aim:-4
    rig_t_flare | 発炎筒の斜め差し | 発炎差 | bg_chest.4 #795e49 #9ebcbe *leaf | 11400 | 3 | 赤い筒を斜めに寝かせて運んだ幅広の装具。引く向きがそろっている。 | 3x2 kg=1.3 grid=6x2 spd=-3 rld=6 fx=toss:20
    rig_t_pipe | 管検査の前箱 | 検査箱 | tw_tray.3 #6f8087 #3c494f *paw | 11400 | 3 | 手前に開くふたが戻りにくい。長い点検で手を離しても平気だ。 | 3x2 kg=2.2 grid=4x3 spd=-3 rld=10 fx=blast:20,search:12
    rig_t_skiff | 沿岸航路の細帯 | 航路帯 | tw_cable.4 #7a6144 #df9b5a *drop | 18200 | 3 | 細い帯が重みを両脇に分ける。三つの仕切りは縫い直せる。 | 3x3 kg=0.7 grid=5x3 spd=0 rld=-6 fx=carry:5
    rig_t_full | 物資回収班の吊り袋 | 回収帯 | bg_lbv.2 #344854 #a6b4b5 *bird | 19700 | 3 | 空の袋を何重にも畳んで持ち出す。帰りは肩が重い。 | 2x3 kg=1.4 grid=5x3 spd=-2 rld=0 fx=search:20,stam:-12
    rig_t_bay | 湾口の見張り胴着 | 湾口着 | bg_vest.1 #8e8869 #5c6666 *wave | 21200 | 3 | 裏にも表にも深い袋がある。朝までの弁当も包んでいた。 | 3x3 kg=1.5 grid=5x3 spd=-2 rld=-6 fx=hear:10,hunger:18
    rig_t_clasp | 三つ留めの巡視リグ | 三留甲 | bg_plate.2 #8c945e #403f39 *crab | 11700 | 3 | 板が腹の前で止まる。体をひねってもポケットがずれない。 | 2x2 kg=3.6 grid=4x2 spd=-3 rld=10 tier=2 mat=poly cov=belly dur=50 fx=swap:15
    rig_t_tar | 作業長の防護胸帯 | 作業長 | tw_shield #9d723e #b9bea9 *drop | 14400 | 3 | 首に当たる布にタールが付いた。二重の胸板は荷物の裏にある。 | 3x2 kg=5.0 grid=5x2 spd=-4 rld=0 tier=2 mat=aramid cov=neck dur=70 fx=blast:28
    rig_t_tide | 防潮服の板入りリグ | 防潮甲 | bg_plate.3 #607249 #c4b187 *leaf | 16700 | 3 | 胸の鉄に波が刻んである。外の袋は水を通さない。 | 3x2 kg=6.5 grid=4x3 spd=-6 rld=-5 tier=2 mat=steel dur=50 fx=fog:25,stam:-10
    rig_t_path | 魚道監視の早抜き帯 | 魚道帯 | bg_chest #776149 #c6bcad *drop | 14700 | 3 | 手を横へひとつずらせば、もう次の袋に当たる。 | 3x2 kg=1.2 grid=6x2 spd=-2 rld=17 fx=quiet:10,swap:-12
    rig_t_bolt | かしめ班の大型胸箱 | 鋲胸箱 | tw_tray.4 #34434b #d26d48 *maple | 28600 | 3 | 一日分の金具を入れて歩いた。重いが仕切りに無駄がない。 | 3x3 kg=3.4 grid=6x3 spd=-4 rld=5 fx=blast:28
    rig_t_aft | 船尾守備の大袋装具 | 船尾具 | bg_lbv.3 #b59966 #485856 *crane | 28300 | 4 | 両脇に大きな予備袋。しばらく船に戻れない日に。 | 3x3 kg=1.9 grid=6x3 spd=-2 rld=6 fx=carry:6,swap:-12
    rig_t_flank | 横腹を使う索具リグ | 索具帯 | tw_cable.5 #8c945e #403f39 *bird | 44700 | 4 | 細い綱が背中で交差する。前の荷物が増えても息をつける。 | 3x3 kg=1.3 grid=5x4 spd=0 rld=-5 fx=stam:20
    rig_t_wash | 洗浄班の速応リグ | 洗浄帯 | bg_chest.1 #7b4d38 #e0c5a7 *bird | 34100 | 4 | 片手で中身を引き出せる。薬液に当たっても変形しにくい。 | 3x3 kg=1.4 grid=6x3 spd=-2 rld=15 fx=fog:22,stam:-8
    rig_t_bud | 開き扉の弾倉箱 | 扉弾箱 | tw_tray.5 #7a6144 #df9b5a *wave | 20000 | 4 | 親指で扉を押すと次の弾倉が見える。開いたまま走れる。 | 3x3 kg=2.0 grid=5x3 spd=0 rld=19 fx=quiet:-10
    rig_t_beam | 頭上警戒の防弾装具 | 頭上甲 | bg_plate.4 #39636c #e8e4cb *drop | 24800 | 4 | 襟に近い板まで厚い。両手は弾倉を扱えるよう空けてある。 | 3x2 kg=6.4 grid=4x3 spd=-5 rld=14 tier=3 mat=ceramic cov=neck dur=55
    rig_t_reef | 岩礁の突入リグ | 岩礁甲 | tw_shield.1 #344854 #a6b4b5 *bird | 35400 | 4 | 岩を越すたび削れた腹の板に、浅い筋が走る。 | 3x3 kg=8.5 grid=5x3 spd=-6 rld=0 tier=3 mat=comp cov=belly dur=45 fx=stam:12
    rig_t_watcher | 陶板の待ち伏せ帯 | 待伏甲 | bg_plate #62604a #d78652 *bird | 30200 | 4 | 厚い胸板が一枚入る。袋は伏せたまま開く。 | 3x2 kg=7.4 grid=5x2 spd=-6 rld=6 tier=4 mat=ceramic dur=72 fx=quiet:15
    rig_t_scarf | 浜番の肩板リグ | 肩板甲 | tw_shield.2 #b59966 #485856 *crane | 24800 | 4 | 小さな肩板が袋の上にかぶさる。両腕を守ったまま弾を替えられる。 | 3x2 kg=8.2 grid=4x3 spd=-7 rld=8 tier=3 mat=titan cov=arms dur=61
    rig_t_relay | 中継局の全周装具 | 中継具 | bg_lbv.4 #526f78 #dbb470 *flower | 45300 | 4 | 袋が体を一周する。蓄電池や予備線の札を外して使う。 | 3x3 kg=4.0 grid=5x4 spd=-5 rld=10 fx=hear:15
    rig_t_gate | 湾岸封鎖の総合帯 | 封鎖帯 | tw_cable.6 #607249 #c4b187 *crane | 64600 | 5 | 重みを腰と胸に広く分けてある。検問所の門を閉じる最後の班の物。 | 3x4 kg=2.6 grid=6x4 spd=-1 rld=-5 fx=swap:22
    rig_t_float | 連絡船の八連胸袋 | 八連胸 | bg_chest.2 #4d5754 #eecc85 *crane | 76800 | 5 | 八つの袋が横一列に渡してある。長い物も寝かせて収められる。 | 3x4 kg=1.8 grid=8x3 spd=0 rld=5 fx=search:22,swap:-10
    rig_t_port | 港湾隊の重装帯 | 港湾甲 | tw_shield.3 #526f78 #dbb470 *flower | 53200 | 5 | 密な複合板が腹から襟まで覆う。袋も一晩分ある。 | 3x3 kg=11 grid=6x3 spd=-10 rld=-8 tier=4 mat=comp cov=belly,neck dur=75
    rig_t_moon | 三日月の防護リグ | 三日月 | bg_plate.1 #864337 #d4a75a *crane | 45900 | 5 | 胸と腹に沿って板が曲がる。空の弾倉を落とさず、次を素早く引ける。 | 3x3 kg=10.5 grid=5x3 spd=-9 rld=14 tier=4 mat=titan cov=belly dur=58 fx=stam:-10
    rig_t_high | 高射台の指揮装具 | 指揮甲 | tw_shield.4 #6f8087 #3c494f *flame | 64800 | 5 | 計器の破片を受ける襟。予備弾倉だけは指揮官も多く持った。 | 3x2 kg=10 grid=4x3 spd=-9 rld=12 tier=5 mat=ceramic cov=neck dur=80 fx=blast:35
    rig_t_foam | うねりの大容量弾帯 | うねり | bg_lbv #6f8087 #3c494f *flame | 76900 | 5 | 体の揺れを吸う肩ひもが二重に走る。手元には広い口が並ぶ。 | 3x4 kg=3.4 grid=6x4 spd=-6 rld=12 fx=aim:8
  `),
  ...table('backpack', `
    bp_t_milk | 朝の配達袋 | 配達袋 | bg_sling.1 #7a6144 #df9b5a *maple | 650 | 1 | かつて毎朝、瓶と小さな手紙を運んだ。よく洗ってある。 | 2x2 kg=0.6 grid=3x2 spd=0 fx=thirst:15,quiet:-8
    bp_t_bag | 青果の網袋 | 青果網 | bg_sack.2 #39636c #e8e4cb *flower | 600 | 1 | 丸い果物が転がった跡。布切れを敷けば小物も運べる。 | 2x2 kg=0.2 grid=3x2 spd=-2 fx=hunger:12
    bp_t_creel | ハゼ釣りの腰かご | ハゼ籠 | tw_basket #8c945e #403f39 *drop | 700 | 1 | 細長い籠。岸を歩くとき、腰へ重みを逃がす。 | 2x2 kg=0.5 grid=2x3 spd=0 load=-12
    bp_t_wool | 羊毛の平かばん | 羊毛袋 | bg_sling.2 #8c945e #403f39 *wave | 1100 | 1 | 羊毛を詰めた手触りが残る。薄く横に長い。 | 2x2 kg=0.6 grid=4x2 spd=0 fx=quiet:12,thirst:-10
    bp_t_note | 水路図の巻き袋 | 水路袋 | tw_roll #9d723e #b9bea9 *flower | 900 | 1 | 筒が二つ並ぶ。地図を外して弾薬を入れた。 | 2x2 kg=0.6 grid=4x2 spd=-2 load=0 fx=search:12
    bp_t_baguette | 船員食堂のパン袋 | パン袋 | bg_sack.3 #62604a #d78652 *flame | 1600 | 1 | 口を広げると粉が舞う。まだ焼きたての匂いがする。 | 3x2 kg=0.3 grid=3x3 spd=0 fx=hunger:15
    bp_t_parcel | 灯標巡りの小袋 | 灯標袋 | bg_day.4 #34434b #d26d48 *leaf | 1650 | 1 | 灯りを直す工具の形に内布がへこんでいる。 | 3x2 kg=0.5 grid=3x3 spd=0 load=-8 fx=sight:5
    bp_t_loaf | 採水瓶の仕切り箱 | 採水箱 | bg_case #795e49 #9ebcbe *flower | 1200 | 1 | 瓶の並んだ跡が九つ。薄い仕切りを簡単に動かせる。 | 3x2 kg=1.2 grid=3x3 spd=-2 fx=med:12
    bp_t_hat | 貝拾いの背負いざる | 貝ざる | tw_basket.1 #607249 #c4b187 *bird | 2150 | 1 | 浜に広げると乾くのが早い。横長の道具を入れられる。 | 3x2 kg=0.9 grid=5x2 spd=-2 load=0 fx=search:15
    bp_t_mail | 山越え郵便の革袋 | 郵便革 | bg_sling.3 #607249 #c4b187 *crab | 1600 | 1 | 山を越えれば、朝一番の便が待っていた。封筒が一通だけ残る。 | 3x2 kg=0.7 grid=5x2 spd=0 load=0 fx=stam:12
    bp_t_salt | 塩問屋の小さな麻袋 | 塩麻袋 | bg_sack #864337 #d4a75a *fish | 2550 | 1 | 底で固まった塩がぽろぽろ落ちる。口は二本のひもで締める。 | 3x2 kg=0.8 grid=4x3 spd=-2 fx=hunger:15
    bp_t_vest | 車掌の予備かばん | 車掌袋 | bg_day #7a6144 #df9b5a *drop | 2600 | 1 | 終着駅の名前を小さく書いた札がある。脇の金具だけ新しい。 | 3x2 kg=1.3 grid=4x3 spd=-2 load=0 fx=swap:15
    bp_t_rope | 帆縫いの長袋 | 帆長袋 | tw_roll.1 #344854 #a6b4b5 *flame | 2850 | 2 | 帆の型紙と針を一本に巻いて運んだ。長物もそのまま背負える。 | 3x2 kg=0.6 grid=6x2 spd=-2 load=0 fx=clot:20
    bp_t_mustard | 菜の花の背負いかご | 菜の花 | tw_basket.2 #39636c #e8e4cb *crane | 2400 | 2 | すき間を布で覆った。荷が背中にぴたりとつく。 | 3x2 kg=0.9 grid=3x4 spd=-2 load=-12 fx=quiet:10
    bp_t_gate | 駅員の行李かばん | 駅行李 | bg_day.1 #8c945e #403f39 *bird | 2600 | 2 | 角をつぶさずに古い切符を運んだ。背中の当て布が柔らかい。 | 3x2 kg=1.1 grid=4x3 spd=-2 load=-8 fx=stam:14
    bp_t_skiff | 船外機の工具箱 | 船工具 | bg_case.1 #776149 #c6bcad *flame | 4000 | 2 | 小舟を直すために運んだ工具箱。二本の革帯が後から付いた。 | 3x3 kg=2.4 grid=5x3 spd=-3 load=0 fx=blast:25
    bp_t_dye | 藍染め工房の背袋 | 藍背袋 | bg_sack.1 #4d4646 #6ca698 *paw | 4300 | 2 | 水を吸うと藍がにじむ。中身は早めに出したほうがいい。 | 3x3 kg=0.4 grid=5x3 spd=0 load=0 fx=quiet:10,fog:-15
    bp_t_barge | 荷船の短い円筒袋 | 荷船筒 | bg_duffel.2 #34434b #d26d48 *drop | 3750 | 2 | 甲板で転がらぬよう片側だけを縫い縮めた。 | 3x2 kg=1.3 grid=5x3 spd=-2 load=0 fx=aim:5
    bp_t_hill | 岬道の遠足ザック | 岬道 | bg_ruck.3 #8e8869 #5c6666 *flower | 4300 | 2 | 遠足は灯台までだった。折り畳んだ絵地図が出てきた。 | 3x3 kg=1.4 grid=4x4 spd=-2 load=0 fx=stam:14,sight:5
    bp_t_pocket | 背板付きの巡回袋 | 巡回袋 | tw_frame #8e8869 #5c6666 *maple | 4700 | 2 | 板の下からひもを引くと、腰で重さを受けられる。 | 3x3 kg=1.4 grid=4x4 spd=-2 load=-20
    bp_t_cold | 保冷材の検体箱 | 検体箱 | bg_case.2 #7b4d38 #e0c5a7 *fish | 4300 | 2 | 番号の抜けた採集台帳が一冊入っていた。水漏れの跡はない。 | 3x3 kg=1.8 grid=4x4 spd=-3 load=0 fx=thirst:18,med:12
    bp_t_line | 操船索の円筒かばん | 操索袋 | tw_roll.2 #b59966 #485856 *fish | 5700 | 2 | 太い綱を一列ずつ重ねた癖がつき、長い物も底へまっすぐ収まる。 | 3x3 kg=1.6 grid=6x3 spd=-3 load=0 fx=toss:20
    bp_t_food | 競り場の魚かご | 競魚籠 | tw_basket.3 #62604a #d78652 *flower | 6400 | 2 | 水の抜ける網目を誰かが布でふさいだ。肩から下げる輪が太い。 | 3x3 kg=1.2 grid=6x3 spd=-2 load=-16 fx=hunger:12
    bp_t_lamp | 巡察班の持出袋 | 巡察袋 | bg_tac.2 #864337 #d4a75a *leaf | 6400 | 2 | 地図の折り目に合う仕切り。急な呼び出しに備えていた。 | 3x3 kg=1.3 grid=6x3 spd=-2 load=0 fx=swap:12,sight:5
    bp_t_round | 渡船客の綱かばん | 渡船袋 | bg_duffel #7a6144 #df9b5a *bird | 6200 | 2 | 置き忘れの札に、戻る船の番号が書かれている。 | 3x3 kg=0.8 grid=5x4 spd=0 load=0 fx=stam:-10
    bp_t_bird | 野鳥観察の背袋 | 野鳥袋 | bg_ruck.4 #535d6d #a5cfcd *flame | 8000 | 2 | 地面に置いた跡が少ない。背負ったまま横を開けられる。 | 3x3 kg=1.2 grid=5x4 spd=-3 load=0 fx=hear:12,quiet:10
    bp_t_drum | 砂倉の軽い背負い枠 | 砂倉枠 | tw_frame.1 #535d6d #a5cfcd *wave | 7600 | 3 | 柱が細くてもびくともしない。街道の行商人が使い込んだ。 | 3x3 kg=0.6 grid=5x4 spd=0 load=-20 fx=fog:-15
    bp_t_rider | 騎乗用の縦長かばん | 騎乗袋 | bg_day.2 #607249 #c4b187 *crane | 6900 | 3 | 馬の背にくくれば揺れなくなる。底の小物は手前から取る。 | 2x4 kg=0.9 grid=4x5 spd=-4 load=-8 fx=stam:15
    bp_t_box | 出荷待ちの竹行李 | 竹行李 | tw_basket.4 #864337 #d4a75a *flame | 10500 | 3 | 段積みの跡が細かく残る。横に広く腰を囲う。 | 3x3 kg=0.8 grid=6x4 spd=-4 load=-14
    bp_t_wheel | 車輪工の長物入れ | 車輪袋 | tw_roll.3 #526f78 #dbb470 *paw | 8800 | 3 | 細い車軸を何本も束ねた幅がある。両端に革を重ねた。 | 3x4 kg=3.0 grid=8x3 spd=-4 load=0 fx=carry:5
    bp_t_storm | 強風用の密着背嚢 | 強風袋 | bg_tac #4d4646 #6ca698 *drop | 9600 | 3 | 腹の帯を締めると、強い横風でも背から離れない。 | 3x4 kg=1.5 grid=6x4 spd=-2 load=-10 fx=aim:6,stam:-8
    bp_t_lake | 湖岸の釣行パック | 湖岸袋 | bg_ruck #9d723e #b9bea9 *fish | 10700 | 3 | 針を掛ける布を外すと、大きな仕掛けが一つ収まる。 | 3x4 kg=1.4 grid=5x5 spd=-2 load=0 fx=toss:15
    bp_t_boat | 機関長の予備品箱 | 機関箱 | bg_case #4d5754 #eecc85 *paw | 11200 | 3 | 船が傾いても中の物が動かない。四隅までしっかり使える。 | 4x3 kg=3.0 grid=5x5 spd=-4 load=0 fx=search:18
    bp_t_rice | 浜の米問屋の帆布袋 | 米帆布 | bg_sack.2 #376357 #d2b392 *maple | 12900 | 3 | 量りに載せてから口をほどく。縫い目に米粒がまだ残っている。 | 3x3 kg=1.8 grid=7x4 spd=-6 load=0 fx=hunger:20
    bp_t_seal | 潜水支援の背負い台 | 潜水台 | tw_frame.2 #9d723e #b9bea9 *crab | 13300 | 3 | 背と腰に厚い当て物を挟んだ。酸素瓶の代わりに物資が載る。 | 4x4 kg=2.4 grid=7x4 spd=-3 load=-20
    bp_t_tool | 造船班の移動袋 | 造船袋 | bg_duffel.1 #8c945e #403f39 *crane | 18000 | 3 | 船の完成まで宿を替える職人の物。くたびれた毛布を巻ける。 | 4x4 kg=1.8 grid=6x5 spd=-3 load=0 fx=quiet:14
    bp_t_field | 定点調査の野営袋 | 調査袋 | bg_ruck.1 #344854 #a6b4b5 *paw | 18000 | 3 | 同じ場所に何泊もするための荷物をひとまとめにした。 | 4x4 kg=1.9 grid=6x5 spd=-3 load=-6 fx=thirst:18,hunger:12
    bp_t_sled | 氷上輸送の背枠 | 氷上枠 | tw_frame.3 #344854 #a6b4b5 *leaf | 21200 | 4 | そりに載せる枠をそのまま背負う。かさばる荷も、横に広げて積める。 | 4x4 kg=3.0 grid=8x4 spd=-5 load=-14 fx=stam:15
    bp_t_fog | 白潮観測の防水背嚢 | 白潮袋 | bg_tac.1 #376357 #d2b392 *bird | 22700 | 4 | 霧の中で一晩を明かすための機材を詰めた。二本のひもで腰に重みを移す。 | 4x4 kg=2.8 grid=8x4 spd=-5 load=-14 fx=fog:28
    bp_t_hook | 市場組合の大きな行李 | 組合籠 | tw_basket.5 #4d4646 #6ca698 *fish | 28600 | 4 | 竹を重ねて編んだ。かごごと下ろすと店の台になる。 | 4x4 kg=1.6 grid=7x5 spd=-3 load=-8 fx=search:20,quiet:-10
    bp_t_watch | 外れ島の当直ザック | 島当直 | bg_ruck.2 #b59966 #485856 *maple | 32100 | 4 | 交代の船が来ない日を考えて、内側に布を何枚も足した。 | 4x4 kg=2.6 grid=7x5 spd=-4 load=-6 fx=quiet:16,hunger:15
    bp_t_flood | 排水班の布ホース袋 | 排水袋 | bg_duffel.2 #607249 #c4b187 *flower | 32700 | 4 | 丸めた管を下ろすと、補修用の箱が二段出てきた。 | 4x4 kg=2.6 grid=6x6 spd=-5 load=-8 fx=clot:30
    bp_t_safe | 港務局の公文書箱 | 公文箱 | bg_case.1 #858780 #eee1c2 *maple | 33700 | 4 | 移動できる書庫。誰かが書類のひもを長く伸ばし、肩に通した。 | 4x4 kg=4.6 grid=6x6 spd=-5 load=-8 fx=blast:35
    bp_t_mine | 海底調査の大背板 | 海底板 | tw_frame.4 #b59966 #485856 *drop | 52000 | 4 | 沈める重りを運んだ頑丈な背板。荷を横に長く積める。 | 4x5 kg=4.2 grid=8x5 spd=-5 load=-14 fx=res:2,carry:6
    bp_t_stage | 遠征主任の装備袋 | 遠征袋 | bg_tac.2 #503e39 #8caeaf *crane | 57900 | 5 | テントの内側を思わせる広さ。腰の帯に主任の名が残る。 | 4x5 kg=2.8 grid=7x6 spd=-6 load=-12 fx=search:24
    bp_t_tide | 干満差の伸縮背枠 | 干満枠 | tw_frame.5 #526f78 #dbb470 *bird | 56000 | 5 | 海辺の段差を越えるため、踏み込むと緩む仕掛けがある。 | 4x5 kg=2.6 grid=7x6 spd=-3 load=-24 fx=stam:20,aim:-5
    bp_t_mount | 展望台の遠征ザック | 展望袋 | bg_ruck.3 #526f78 #dbb470 *wave | 88800 | 5 | 閉じた展望台へ物を届けた。大人の肩幅をゆうに超える。 | 4x5 kg=2.7 grid=8x6 spd=-4 load=-18 fx=sight:10,swap:-12
    bp_t_wave | 救難隊の主索バッグ | 救難袋 | tw_roll.4 #6f8087 #3c494f *maple | 102000 | 5 | 本船を引く綱が入っていた。浮き輪も包帯も、投げて届けた隊の物だ。 | 4x5 kg=3.0 grid=8x6 spd=-5 load=-26 fx=med:20,toss:20
  `),
];
