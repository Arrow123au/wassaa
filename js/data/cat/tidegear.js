// FOGLINE — Tide collection, coastal workwear, armour, headgear and packs. See docs/CATALOG.md.
import { table } from './row.js';

export default [
  ...table('armor', `
    vest_t_clerk | 荷札係の綿入れ | 荷札綿 | ar_wvest.5 #607249 #c4b187 *maple | 2050 | 1 | 伝票を入れた胸だけ紙より固い。名札が一つ残る。 | 2x2 kg=1.38 tier=1 dur=34 spd=0 mat=aramid
    vest_t_reed | 葦編みの浮き胴 | 葦の胴 | tw_lash #344854 #a6b4b5 *flower | 2700 | 1 | 浮き具の芯に軽い板を仕込んだ。潮だまりの匂いがする。 | 2x2 kg=1.05 tier=1 dur=32 spd=0 mat=poly
    vest_t_galley | 調理船の耐刃前掛け | 調理掛 | ar_apron #344854 #a6b4b5 *maple | 2650 | 1 | 魚を支えた腹に切り傷が無数にある。裏布までは届いていない。 | 2x3 kg=1.06 tier=1 dur=36 spd=0 mat=aramid cov=belly
    vest_t_tyre | 車輪材の胸板 | 車輪板 | ar_scrap.3 #9d723e #b9bea9 *maple | 2600 | 1 | ぬかるみに落ちた車から拾った。胸を打つ衝撃を受ける。 | 2x2 kg=1.36 tier=1 dur=32 spd=0 mat=poly
    vest_t_rail | 構内札の胴板 | 構内札 | ar_scrap.4 #344854 #a6b4b5 *wave | 2100 | 1 | 構内徐行の文字が読める。腹の所だけ大きく曲げた。 | 2x3 kg=1.5 tier=1 dur=35 spd=0 mat=alu cov=belly
    vest_t_coat | 反射帯の積み荷服 | 積荷服 | ar_jacket.2 #535d6d #a5cfcd *drop | 2900 | 1 | 肩から袖まで二重の布。夜通し荷を積んだ手の跡がある。 | 3x3 kg=1.42 tier=1 dur=35 spd=0 mat=aramid cov=arms
    vest_t_seal | 湾内便の薄胴着 | 湾内着 | ar_soft #49716b #b7d6c8 *flower | 2650 | 1 | 海図をしまう内ポケットが広い。芯はまだ弾力がある。 | 2x3 kg=1.53 tier=1 dur=35 spd=0 mat=poly cov=belly
    vest_t_draw | 狐襟の配達ベスト | 狐襟 | ar_wvest #39636c #e8e4cb *wave | 2100 | 1 | 手紙を濡らさぬよう襟元まで閉じる。役目を終えた切手が付いている。 | 2x3 kg=1.01 tier=1 dur=34 spd=0 mat=aramid cov=neck
    vest_t_weld | 仮溶接の防護掛け | 仮溶接 | ar_apron.1 #b59966 #485856 *wave | 2050 | 1 | 火花の焦げ跡の下に、薄い金属の裏地が見える。 | 2x3 kg=1.16 tier=1 dur=37 spd=0 mat=alu cov=belly
    vest_t_tug | 曳船員の厚袖上着 | 曳船着 | tw_coat #4d5754 #eecc85 *flower | 3000 | 1 | 袖口を締めて胸までくる潮に耐えた。古い帆布が重なる。 | 3x3 kg=1.63 tier=1 dur=37 spd=0 mat=aramid cov=belly,arms
    vest_t_wrap | 舟遊びの胸当て | 舟帯 | ar_band.3 #4d4646 #6ca698 *flower | 2250 | 1 | 子供の舟遊びを見守る係が使った。大人の胸骨ほどの幅。 | 2x2 kg=1.09 tier=1 dur=31 spd=0 mat=poly
    vest_t_kite | 凧布の軽胴 | 凧布胴 | ar_light.2 #7b4d38 #e0c5a7 *maple | 2650 | 1 | 何枚も風を受けた布を重ねた。畳むと驚くほど小さい。 | 2x2 kg=1.17 tier=1 dur=32 spd=0 mat=aramid
    vest_t_oven | 炉前の格子前掛け | 炉前掛 | ar_apron.2 #526f78 #dbb470 *crab | 7250 | 2 | 赤く焼けた炉の前に立つ人の服。鉄の格子が奥に入る。 | 2x3 kg=3.49 tier=2 dur=54 spd=-2 mat=steel cov=belly
    vest_t_quay | 係船用の樹脂ベスト | 係船着 | ar_wvest.1 #62604a #d78652 *crab | 6700 | 2 | 水を吸わない板を縫い込んだ。切れた綱に打たれた跡がある。 | 2x3 kg=2.99 tier=2 dur=53 spd=-2 mat=poly cov=belly
    vest_t_bat | 夜荷の吊り胴 | 夜荷胴 | tw_lash.1 #b59966 #485856 *flame | 6000 | 1 | 肩から首まで締める二本の帯。暗い場所でも手探りで結べる。 | 2x3 kg=3.11 tier=2 dur=51 spd=-2 mat=aramid cov=neck
    vest_t_loft | 倉庫の高所作業服 | 高所服 | ar_jacket.3 #9d723e #b9bea9 *bird | 7600 | 2 | 屋根から落ちても服だけはもつと、親方がよく言っていた。 | 3x3 kg=2.64 tier=2 dur=53 spd=-2 mat=poly cov=belly,arms
    vest_t_lake | 干潟歩きの長胴服 | 干潟服 | ar_suit.3 #4d4646 #6ca698 *12 | 7250 | 2 | 泥から抜くときのため、膝まで組みひもが通る。 | 3x3 kg=2.76 tier=2 dur=51 spd=-2 mat=aramid cov=belly,legs
    vest_t_mesh | 網糸の薄い防護衣 | 網糸衣 | ar_soft.1 #8e8869 #5c6666 *flame | 5650 | 1 | 切れにくい網糸を重ね、服の下に隠せる厚みにした。 | 2x2 kg=2.33 tier=2 dur=51 spd=-1 mat=aramid
    vest_t_ink | 墨染めの詰め襟 | 墨詰襟 | tw_coat.1 #858780 #eee1c2 *flame | 7050 | 2 | 墨の匂いが染みついた。詰め襟と肩を厚く縫ってある。 | 3x3 kg=2.69 tier=2 dur=53 spd=-2 mat=aramid cov=arms,neck
    vest_t_sled | 氷室の衝撃よけ | 氷室甲 | ar_shell.2 #7b4d38 #e0c5a7 *12 | 6550 | 2 | 氷の塊を切り分ける工員の胸当て。表に白い傷が何本も走る。 | 2x2 kg=2.43 tier=2 dur=54 spd=-1 mat=poly
    vest_t_oil | 油槽の巡察胴 | 油槽胴 | ar_pc.1 #8e8869 #5c6666 *paw | 5900 | 1 | 小さな陶板を袋ごと替える。ひびが入ると音で分かる。 | 2x2 kg=2.77 tier=2 dur=42 spd=-2 mat=ceramic
    vest_t_hook | 鉤縄の荷役胴 | 鉤縄胴 | tw_lash.2 #526f78 #dbb470 *fish | 6850 | 2 | 太い縄が重い腹板を引き上げている。船の鉤を掛けられる。 | 2x3 kg=3.16 tier=2 dur=52 spd=-2 mat=steel cov=belly
    vest_t_belly | 輪切りの鋼胴 | 輪鋼胴 | ar_band #376357 #d2b392 *flame | 6100 | 1 | 薄い鉄の輪を腹まで重ねた。歩調に合わせて小さく鳴る。 | 2x3 kg=3.32 tier=2 dur=51 spd=-2 mat=steel cov=belly
    vest_t_radio | 通信塔の見張り着 | 通信着 | ar_light.3 #4d5754 #eecc85 *wave | 7000 | 2 | 狭いはしごを登るため、肩の出っ張りをなくした。 | 2x3 kg=2.54 tier=2 dur=52 spd=-1 mat=poly cov=neck
    vest_t_net | 巻き網船の補強合羽 | 巻網羽 | tw_coat.2 #4c575c #bc8054 *fish | 6850 | 2 | 重い網が滑る袖。胸と腹には防護布の入った隠し縫い。 | 3x3 kg=3.34 tier=2 dur=54 spd=-2 mat=aramid cov=belly,arms
    vest_t_trunk | 水門番の胸板 | 水門板 | ar_wvest.2 #864337 #d4a75a *leaf | 6850 | 2 | 橋の上で拾った。水路の番号を刻んだ板が胸に入る。 | 2x2 kg=2.74 tier=2 dur=53 spd=-2 mat=alu
    vest_t_dock | 乾ドックの監督服 | 船渠服 | ar_jacket.4 #344854 #a6b4b5 *crane | 7450 | 2 | 襟から腕まで塗料が飛んだ。袖の芯は簡単には抜けない。 | 3x3 kg=3.53 tier=2 dur=49 spd=-2 mat=aramid cov=arms,neck
    vest_t_foam | 発泡板の舟艇甲 | 泡舟甲 | ar_light.4 #858780 #eee1c2 *crab | 13000 | 2 | 板の中に細かな空隙がある。岸から泳いで戻った乗員の物。 | 2x3 kg=6.13 tier=3 dur=65 spd=-4 mat=poly
    vest_t_shore | 網元の鎖帯胴 | 鎖帯胴 | tw_lash.3 #6f8087 #3c494f *paw | 14000 | 3 | 細い鎖の間を糸が埋める。宴の日も外さなかった。 | 2x3 kg=5.82 tier=3 dur=67 spd=-4 mat=aramid cov=belly
    vest_t_ditch | 放水路の蓋鎧 | 水路蓋 | ar_scrap.5 #b59966 #485856 *crab | 14600 | 3 | 手で持ち上げるための古い穴が、今は帯を通す穴になった。 | 2x3 kg=6.61 tier=3 dur=67 spd=-5 mat=steel cov=belly
    vest_t_match | 沿岸競技の硬質胸甲 | 競技甲 | ar_shell.3 #4d5754 #eecc85 *15 | 11600 | 2 | 胸の一面だけで受ける。慎重に扱わないと割れる。 | 2x3 kg=6.53 tier=3 dur=63 spd=-5 mat=ceramic
    vest_t_refill | 二重袋の防弾着 | 二重着 | ar_pc.2 #535d6d #a5cfcd *maple | 14800 | 3 | 帆布の内側にもう一枚。予備の板を入れたまま出てきた。 | 2x3 kg=5.8 tier=3 dur=79 spd=-4 mat=comp cov=belly
    vest_t_gate | 検問詰所の守備甲 | 守備甲 | ar_guard.3 #7a6144 #df9b5a *12 | 13300 | 2 | 首と腹まで鋼で囲む。狭い窓を挟んだ見張りに支給された。 | 2x3 kg=6.15 tier=3 dur=79 spd=-4 mat=steel cov=belly,neck
    vest_t_visor | 襟巻き式の防護衣 | 襟巻衣 | ar_soft.2 #535d6d #a5cfcd *fish | 14500 | 3 | 襟を大きく巻いて首筋を覆う。長い当直の枕にもした。 | 2x3 kg=5.22 tier=3 dur=72 spd=-4 mat=aramid cov=neck
    vest_t_clip | 警備艇の防弾上衣 | 警備衣 | tw_coat.3 #49716b #b7d6c8 *paw | 15100 | 3 | 留め金を減らして、乗り降りで引っ掛からないようにした。 | 3x3 kg=6.47 tier=3 dur=65 spd=-4 mat=aramid cov=belly,arms
    vest_t_lock | 古船問屋の腰甲 | 古船甲 | ar_band.1 #503e39 #8caeaf *fish | 15400 | 3 | 商売道具の釘を打ち直した。古い腰板が腿まで下がる。 | 3x3 kg=6.73 tier=3 dur=68 spd=-5 mat=steel cov=belly,legs
    vest_t_core | 分析棟の防護前掛け | 分析掛 | ar_apron.3 #6f8087 #3c494f *leaf | 14900 | 3 | 試験室を出る前に洗った跡がある。内側の管理票が乾いていない。 | 2x3 kg=5.16 tier=3 dur=76 spd=-3 mat=comp cov=belly
    vest_t_shorebird | 浅瀬救助の潜水服 | 浅瀬服 | ar_suit.4 #376357 #d2b392 *15 | 15000 | 3 | 水を切りやすい薄い補強材。脚まで守る代わりに足取りが重い。 | 3x3 kg=6.18 tier=3 dur=70 spd=-4 mat=poly cov=belly,arms,legs
    vest_t_rope | 吊り桁下の簡易甲 | 吊桁甲 | tw_lash.4 #34434b #d26d48 *maple | 14500 | 3 | 橋の下で作業するため頭上の板を高くした。首がよく隠れる。 | 2x3 kg=5.58 tier=3 dur=75 spd=-4 mat=alu cov=neck
    vest_t_post | 西倉庫の交換式甲 | 西倉甲 | ar_pc.3 #9d723e #b9bea9 *wave | 13700 | 3 | 棚の奥に同じ幅の陶板が並んでいた。装着してあるのは二枚だけ。 | 2x3 kg=5.75 tier=3 dur=62 spd=-4 mat=ceramic
    vest_t_sprint | 浜道の速駆け胴 | 浜駆胴 | ar_light #4c575c #bc8054 *leaf | 14700 | 3 | 港内の連絡員が走った。腕を後ろまで大きく振れる。 | 2x3 kg=6.28 tier=3 dur=67 spd=-4 mat=comp
    vest_t_coast | 翼板の沿岸甲 | 翼板甲 | ar_shell.4 #858780 #eee1c2 *18 | 15100 | 3 | 鳥の翼のような肩板が開く。肩を回せるように細く分けた。 | 3x3 kg=6.03 tier=3 dur=78 spd=-4 mat=titan cov=arms
    vest_t_sand | 砂倉の瓦重ね | 胴瓦 | ar_band.2 #795e49 #9ebcbe *paw | 28200 | 3 | 鋼の小片を屋根に見立てた。砂がたまるので掃除を続ける。 | 2x3 kg=10.64 tier=4 dur=88 spd=-8 mat=steel cov=belly
    vest_t_signal | 屋上通信班の装甲 | 通信甲 | ar_pc.4 #344854 #a6b4b5 *crab | 27900 | 3 | 腕が自由になる形。襟には受信機を固定していた跡がある。 | 2x3 kg=7.46 tier=4 dur=96 spd=-6 mat=comp cov=neck
    vest_t_vial | 試料運搬の外装衣 | 運搬衣 | ar_suit.5 #503e39 #8caeaf *18 | 30000 | 4 | 箱ごと大事に抱えた人の防具。胸に薬品の跡が残る。 | 3x3 kg=9.87 tier=4 dur=88 spd=-8 mat=comp cov=belly,arms,neck
    vest_t_mirror | 白磁の分割甲 | 分割甲 | tw_lam #535d6d #a5cfcd *leaf | 26700 | 3 | 白い陶板を小さく分けた。欠けを指先で探すのが日課だった。 | 2x3 kg=8.86 tier=4 dur=72 spd=-7 mat=ceramic cov=belly
    vest_t_rise | 起重機手の守り服 | 起重服 | tw_coat.4 #8e8869 #5c6666 *maple | 29600 | 4 | 機械を降りずに身を守る。左右の袖の厚さが違う。 | 3x3 kg=8.18 tier=4 dur=85 spd=-6 mat=aramid cov=belly,arms
    vest_t_burn | 消防分隊の重防護着 | 分隊着 | ar_guard.4 #8c945e #403f39 *15 | 32300 | 4 | 作業網の所で投げ出されていた。膝当てに深いへこみがある。 | 3x3 kg=10.11 tier=4 dur=96 spd=-8 mat=steel cov=belly,arms,legs
    vest_t_curve | 襟付きの曲面装甲 | 曲面甲 | ar_shell #4c575c #bc8054 *21 | 28500 | 3 | 首に沿うよう丸く削った。うつむくとあごが触れる。 | 2x3 kg=8.97 tier=4 dur=97 spd=-7 mat=comp cov=neck
    vest_t_blue | 造船台の積層甲 | 船台甲 | tw_lam.1 #9d723e #b9bea9 *drop | 26900 | 3 | 積み上げた層は船の底のように曲がる。一枚だけ色が違う。 | 2x3 kg=7.94 tier=4 dur=90 spd=-6 mat=comp cov=belly,neck
    vest_t_valve | 配管塔の点検扉 | 点検扉 | ar_scrap #526f78 #dbb470 *leaf | 31100 | 4 | 閉める金具が肩に残る。扉を背負っているような重さだ。 | 2x3 kg=8.49 tier=4 dur=94 spd=-7 mat=steel
    vest_t_rider | 肩板付きの斥候胴 | 斥候胴 | ar_pc.5 #b59966 #485856 *leaf | 32400 | 4 | 腹を動かせるよう肩だけ追加した。塀を越える班の物。 | 3x3 kg=10.6 tier=4 dur=75 spd=-8 mat=ceramic cov=arms
    vest_t_sleeve | 伝令隊の長袖防弾服 | 伝令服 | tw_coat.5 #535d6d #a5cfcd *wave | 30200 | 4 | 封鎖直後に外と連絡を取った班の服。長い袖まで板が入る。 | 3x3 kg=10.17 tier=4 dur=97 spd=-8 mat=comp cov=arms,neck
    vest_t_coal | 燃料門の突入甲 | 燃料甲 | ar_guard.5 #607249 #c4b187 *18 | 68700 | 5 | 門を抜ける者が先頭で着た。手の届く所はほぼ鋼だ。 | 3x3 kg=12.41 tier=5 dur=101 spd=-9 mat=steel cov=belly,arms,neck
    vest_t_saddle | 鞍形の腰板鎧 | 鞍形鎧 | tw_lam.2 #344854 #a6b4b5 *bird | 70100 | 5 | 舟に腰掛けると腿を隠す。厚い板は衝撃に弱い。 | 3x3 kg=11.51 tier=5 dur=82 spd=-9 mat=ceramic cov=belly,legs
    vest_t_steam | 蒸気路の防護外装 | 蒸気装 | ar_suit #795e49 #9ebcbe *21 | 68800 | 5 | 破損した配管の間で使った。袖とすねを厚くしてある。 | 3x3 kg=11.67 tier=5 dur=115 spd=-9 mat=comp cov=belly,arms,legs
    vest_t_wing | 飛び魚の肩甲 | 飛魚甲 | ar_pc #526f78 #dbb470 *drop | 78100 | 5 | 薄い翼が上腕に重なる。翼の下に射撃班の印がある。 | 3x3 kg=12.5 tier=5 dur=114 spd=-9 mat=titan cov=arms
    vest_t_cut | 切り波の小札胴 | 切波胴 | ar_band.3 #776149 #c6bcad *maple | 65800 | 5 | 腹の札が左右に動き、身を折ると二枚がかみ合う。 | 3x3 kg=12.2 tier=5 dur=116 spd=-9 mat=comp cov=belly,neck
    vest_t_north | 北詰の重ね装甲 | 北詰甲 | tw_lam.3 #b59966 #485856 *crane | 72900 | 5 | 北へ続く橋を守った。肩を覆う板の重なりが深い。 | 3x3 kg=11.34 tier=5 dur=116 spd=-9 mat=comp cov=belly,arms,neck
    vest_t_raft | 救命艇長の心臓甲 | 艇長甲 | ar_light.1 #49716b #b7d6c8 *drop | 64700 | 5 | 艇長が最後まで胸に抱いた軽い板。乗員名簿の字が移った。 | 3x3 kg=9.05 tier=5 dur=108 spd=-7 mat=titan
    vest_t_iron | 外海の隔壁甲 | 隔壁甲 | tw_lam.4 #526f78 #dbb470 *flower | 163200 | 5 | 浸水を止める隔壁と同じ鋼。両腕を通すのにも力が要る。 | 3x3 kg=16.64 tier=6 dur=138 spd=-12 mat=steel cov=belly,arms,neck
    vest_t_arch | 城門の総合装甲 | 城門甲 | ar_guard #39636c #e8e4cb *21 | 146300 | 5 | 港を一歩も動かず守るための一式。膝も首も隠れる。 | 3x3 kg=13.93 tier=6 dur=130 spd=-10 mat=comp cov=belly,arms,neck,legs
    vest_t_reef | 暗礁の分散甲 | 暗礁甲 | tw_lam.5 #6f8087 #3c494f *flame | 171400 | 5 | 波を散らす岩場を写した。細かな板が一度に力を受ける。 | 3x3 kg=10.48 tier=6 dur=127 spd=-8 mat=titan cov=belly,neck
    vest_t_mist | 防潮班の封鎖服 | 防潮服 | ar_suit.1 #776149 #c6bcad *24 | 167100 | 5 | 白潮の水際を調べるための最後の一着。背の名札は切られた。 | 3x3 kg=13.39 tier=6 dur=118 spd=-10 mat=comp cov=belly,arms,legs
  `),
  ...table('helmet', `
    helm_t_cart | 台車係の保護帽 | 台車帽 | ar_hard.1 #62604a #d78652 *flower | 1350 | 1 | 荷札の糊がひさしの内側に残る。浅いが頭頂は固い。 | 2x2 kg=0.38 tier=1 dur=17 spd=0 mat=poly
    helm_t_can | 缶板入りの雨帽 | 缶雨帽 | ar_hat.5 #4c575c #bc8054 *12 | 1050 | 1 | 小雨の音が大きく聞こえる。内側に丸い板を入れた。 | 2x2 kg=0.46 tier=1 dur=22 spd=0 mat=alu sight=-7
    helm_t_race | 岸壁自転車の半帽 | 岸半帽 | ar_sport.4 #344854 #a6b4b5 *12 | 1000 | 1 | 風を受ける穴が多い。海沿いの配達用。 | 2x2 kg=0.33 tier=1 dur=19 spd=0 mat=poly
    helm_t_guide | 車道誘導の芯入り帽 | 誘導帽 | tw_cap #34434b #d26d48 *leaf | 1100 | 1 | 昼と夜で向きを変えた。生地の奥には硬い芯がある。 | 2x2 kg=0.42 tier=1 dur=19 spd=0 mat=aramid
    helm_t_mine | 暗渠清掃の安全帽 | 暗渠帽 | ar_hard.2 #864337 #d4a75a *flame | 1200 | 1 | 溝に黒い泥が詰まる。耳元の汚れが取れない。 | 2x2 kg=0.35 tier=1 dur=19 spd=0 mat=poly hear=-8
    helm_t_willow | 柳編みの広つば帽 | 柳帽 | ar_hat #49716b #b7d6c8 *15 | 1000 | 1 | 柳の枝を幾重にも編んだ。上は少し見えにくい。 | 2x2 kg=0.47 tier=1 dur=19 spd=0 mat=aramid sight=-3
    helm_t_drum | 矢倉番の軽い金属帽 | 矢倉帽 | ar_pot.3 #7a6144 #df9b5a *leaf | 1050 | 1 | 雨粒を受けて太鼓の音がする。息抜きに縁をたたいた。 | 2x2 kg=0.42 tier=1 dur=17 spd=0 mat=alu hear=-11
    helm_t_turn | 運河艇の丸い制帽 | 運河帽 | tw_cap.1 #7a6144 #df9b5a *drop | 1050 | 1 | 内張りの奥に樹脂の皿。急に揺れる船内のためだ。 | 2x2 kg=0.37 tier=1 dur=20 spd=0 mat=poly
    helm_t_raft | いかだ競技の水帽 | いかだ帽 | ar_sport #b59966 #485856 *15 | 1300 | 1 | 水が抜ける小さな穴が複数ある。耳は内側に入れる。 | 2x2 kg=0.36 tier=1 dur=19 spd=0 mat=poly hear=-10
    helm_t_hose | 散水車の作業帽 | 散水帽 | ar_hard.3 #4d4646 #6ca698 *fish | 1000 | 1 | 色の抜けた塗料に水滴の丸い跡。頭頂は二重だ。 | 2x2 kg=0.44 tier=1 dur=17 spd=0 mat=poly
    helm_t_snow | 波止場の防寒鉄芯帽 | 防寒芯 | ar_hat.1 #8e8869 #5c6666 *18 | 1000 | 1 | 厚い耳当てを下ろしてかぶる。中に細い支えがある。 | 2x2 kg=0.42 tier=1 dur=18 spd=0 mat=aramid hear=-11
    helm_t_oak | 櫂こぎの補強半帽 | 櫂半帽 | tw_cap.2 #8c945e #403f39 *bird | 1300 | 1 | 縁の金具が少し冷たい。細い櫂をぶつけても平気だ。 | 2x2 kg=0.35 tier=1 dur=16 spd=0 mat=alu
    helm_t_lamp | 探照灯係の保安帽 | 探照帽 | ar_hard.4 #376357 #d2b392 *paw | 3400 | 2 | 上に破片が降るので厚い板を足した。塗り直しの跡が新しい。 | 2x2 kg=0.91 tier=2 dur=28 spd=0 mat=alu
    helm_t_spin | 小舟競走の風防帽 | 舟風帽 | ar_moto.3 #4d5754 #eecc85 *12 | 2950 | 1 | 風を払う小さな窓に、波を刻んだ古い傷がある。 | 2x2 kg=0.84 tier=2 dur=29 spd=0 mat=poly sight=-4
    helm_t_rope | 綱登りの保護帽 | 綱登帽 | ar_sport.1 #526f78 #dbb470 *18 | 3150 | 1 | 高い柱にかける綱を通す穴。耳が出るので合図を聞ける。 | 2x2 kg=0.97 tier=2 dur=29 spd=-1 mat=comp
    helm_t_pool | 沿岸の浅い潜水面 | 浅水面 | ar_dive #344854 #a6b4b5 *12 | 3700 | 2 | 顔の前で閉まる。息の音だけが近くに残る。 | 2x2 kg=0.84 tier=2 dur=26 spd=0 mat=poly face=1 noaux=1 hear=-19 sight=-7
    helm_t_lift | 荷揚げ場の差し込み帽 | 荷揚帽 | tw_cap.3 #607249 #c4b187 *crane | 2950 | 1 | 防護板を差し込む口が額にある。人から借りた名前が残る。 | 2x2 kg=0.76 tier=2 dur=29 spd=0 mat=aramid
    helm_t_lin | 港警備の皿帽 | 守皿帽 | ar_pot.4 #8c945e #403f39 *drop | 3850 | 2 | 薄い鉄をたたいた初期の支給品。木の床に落とすと響く。 | 2x2 kg=0.89 tier=2 dur=28 spd=0 mat=steel hear=-9
    helm_t_moss | 岩海苔採りの笠 | 海苔笠 | ar_hat.2 #535d6d #a5cfcd *21 | 3150 | 1 | 岩をよける硬い笠。水面ばかり見て上が見えにくい。 | 2x2 kg=0.83 tier=2 dur=30 spd=0 mat=aramid sight=-3
    helm_t_taxi | 水上便の乗務用半帽 | 乗務帽 | ar_moto.4 #858780 #eee1c2 *15 | 3050 | 1 | 耳の部分に切り込みがある。少し離れると声を聞き落とす。 | 2x2 kg=0.81 tier=2 dur=31 spd=0 mat=poly hear=-10
    helm_t_sail | 帆走班の尾根帽 | 帆走帽 | tw_ridge #8e8869 #5c6666 *maple | 3550 | 2 | 頂点に沿う細い板で、落ちてきた滑車を受けた。 | 2x2 kg=0.81 tier=2 dur=26 spd=0 mat=alu
    helm_t_ring | 船鐘係の丸鉄帽 | 鐘鉄帽 | ar_pot.5 #607249 #c4b187 *bird | 3000 | 1 | 鐘をたたく手に合わせて留め具が揺れる。耳は塞がる。 | 2x2 kg=0.88 tier=2 dur=32 spd=0 mat=alu hear=-12
    helm_t_eye | 破片よけの小窓帽 | 破片帽 | ar_riot.2 #864337 #d4a75a *12 | 3650 | 2 | 破片の刺さった小窓が顔を守る。端の見通しは悪い。 | 2x2 kg=0.95 tier=2 dur=26 spd=0 mat=poly face=1 hear=-8 sight=-3
    helm_t_cab | 旧貨物駅の巡回帽 | 貨物帽 | ar_hard.5 #503e39 #8caeaf *maple | 3150 | 1 | 貨車の下にもぐるときの帽子。額の汚れは車輪の油だ。 | 2x2 kg=0.83 tier=2 dur=31 spd=0 mat=poly
    helm_t_dash | 岩場走者の軽量帽 | 岩場帽 | ar_sport.2 #6f8087 #3c494f *21 | 3250 | 1 | 競技の終了証が内側に貼られている。岩を擦った細い溝がある。 | 2x2 kg=0.84 tier=2 dur=31 spd=0 mat=comp
    helm_t_mast | 帆柱整備の革覆い帽 | 帆革帽 | tw_cap.4 #39636c #e8e4cb *flower | 3650 | 2 | 油をよく吸った革が、水を弾く幕になっている。 | 2x2 kg=0.9 tier=2 dur=29 spd=0 mat=aramid
    helm_t_coin | 両替所の重鉄帽 | 両替帽 | ar_pot #39636c #e8e4cb *crane | 7100 | 2 | 戸口の番人が店じまいに質屋へ入れた。ずっしり重い。 | 2x2 kg=1.32 tier=3 dur=44 spd=-1 mat=steel hear=-7
    helm_t_gear | 歯車工の改造半面帽 | 歯車帽 | ar_moto #4c575c #bc8054 *18 | 7600 | 3 | 前の板を下ろすと頬が隠れる。耳の横を歯車が回る。 | 2x2 kg=1.47 tier=3 dur=39 spd=-1 mat=alu face=1 noaux=1 hear=-18 sight=-7
    helm_t_mask | 鉄粉よけの細窓面 | 鉄粉面 | tw_shutter #4d5754 #eecc85 *flame | 8200 | 3 | 時おり鉄粉が剥がれて落ちる。細い窓を通して周りを見る。 | 2x2 kg=1.45 tier=3 dur=39 spd=-1 mat=comp face=1 hear=-12 sight=-3
    helm_t_arch | 旧門の軽防弾帽 | 門防帽 | ar_tac #39636c #e8e4cb *leaf | 6700 | 2 | 首を左右へ振るため襟を切った。古い門番の印が残る。 | 2x2 kg=1.22 tier=3 dur=38 spd=-1 mat=aramid
    helm_t_beam | 連結橋の頭頂甲 | 連橋甲 | tw_ridge.1 #535d6d #a5cfcd *wave | 7400 | 2 | 斜めの支えが上からの破片を受ける。中は柔らかい。 | 2x2 kg=1.2 tier=3 dur=37 spd=-1 mat=poly
    helm_t_parade | 儀礼用のつば鉄帽 | 儀礼帽 | ar_pot.1 #62604a #d78652 *flower | 7800 | 3 | 行進中に日差しを受けないよう前を長くした。視界が狭い。 | 2x2 kg=1.32 tier=3 dur=42 spd=-1 mat=steel sight=-3
    helm_t_surf | 砕波帯の作業兜 | 砕波兜 | ar_dive.1 #b59966 #485856 *15 | 8100 | 3 | 波の割れる場所で使う頭の殻。水の音も遠のく。 | 2x2 kg=1.5 tier=3 dur=46 spd=-1 mat=comp face=1 noaux=1 hear=-16 sight=-6
    helm_t_stone | 石切り場の警戒帽 | 石切帽 | ar_tac.1 #62604a #d78652 *drop | 7500 | 3 | 落石の筋が三本並ぶ。検査ではまだ現役だと言われた。 | 2x2 kg=1.31 tier=3 dur=42 spd=-1 mat=poly
    helm_t_box | 焼却炉の防護頭巾 | 焼却頭 | ar_closed.4 #8c945e #403f39 *drop | 7400 | 2 | 裏の焦げは小さい。前と横のすき間を鉄で縫い合わせた。 | 2x2 kg=1.37 tier=3 dur=42 spd=-1 mat=alu face=1 noaux=1 hear=-13 sight=-9
    helm_t_gate | 関門の軽い盾面 | 関門面 | ar_riot.3 #4d4646 #6ca698 *15 | 9000 | 3 | 顔の前に小さな盾を吊る。目線はわずかに下がる。 | 2x2 kg=1.42 tier=3 dur=39 spd=-1 mat=aramid face=1 hear=-14 sight=-5
    helm_t_leaf | 木の葉隠しの防弾帽 | 葉隠帽 | tw_cap.5 #62604a #d78652 *flame | 7700 | 3 | 布の帯を何周も巻く。山側の偵察で使われていた。 | 2x2 kg=1.18 tier=3 dur=38 spd=-1 mat=aramid
    helm_t_clear | 試合用の複合保護帽 | 試合帽 | ar_sport.3 #34434b #d26d48 *24 | 7700 | 3 | 相手の声を聞くため横が短い。霧浜の大会で初めて使われた。 | 2x2 kg=1.35 tier=3 dur=45 spd=-1 mat=titan
    helm_t_hard | 造船工の重保安帽 | 重安帽 | tw_ridge.2 #9d723e #b9bea9 *crab | 17600 | 4 | 縦の張り出しは船の骨材から。耳の上に厚い板を載せた。 | 2x2 kg=1.88 tier=4 dur=58 spd=-1 mat=comp hear=-12
    helm_t_storm | 防潮水門の全面兜 | 水門兜 | ar_closed.5 #607249 #c4b187 *bird | 21700 | 4 | 窓はのぞき穴程度。水門の上で風に背を向けていた。 | 2x2 kg=2.33 tier=4 dur=59 spd=-2 mat=steel face=1 noaux=1 hear=-14 sight=-8
    helm_t_press | 窯変板の盾帽 | 窯変帽 | ar_riot.4 #376357 #d2b392 *18 | 18100 | 4 | 正面に陶板が揺れる。表面の模様は焼くたびに違う。 | 2x2 kg=2.24 tier=4 dur=45 spd=-2 mat=ceramic face=1 hear=-7 sight=-5
    helm_t_saw | 鋼材班のすだれ兜 | 鋼材兜 | tw_shutter.1 #858780 #eee1c2 *fish | 18700 | 4 | 細長いすき間から作業台を眺めた。周りの音は遠い。 | 2x2 kg=2.54 tier=4 dur=55 spd=-3 mat=steel face=1 noaux=1 hear=-18 sight=-8
    helm_t_sole | 単独巡視の軽量兜 | 巡視兜 | ar_tac.2 #864337 #d4a75a *bird | 21100 | 4 | 一人で回るときは耳が相棒。側面を短く切ってある。 | 2x2 kg=1.71 tier=4 dur=55 spd=-1 mat=titan
    helm_t_sand | 砂倉の増し鉄帽 | 砂増帽 | ar_pot.2 #864337 #d4a75a *flame | 19100 | 4 | 穴の開いた帽子をもう一枚重ねて一つにした。 | 2x2 kg=2.46 tier=4 dur=59 spd=-2 mat=steel hear=-10
    helm_t_tunnel | 隧道の火花よけ面 | 隧道面 | tw_shutter.2 #4c575c #bc8054 *paw | 20400 | 4 | 風の強い日は窓を下げた。頬の奥まで火花を通さない。 | 2x2 kg=2.45 tier=4 dur=53 spd=-2 mat=comp face=1 hear=-12 sight=-7
    helm_t_line | 沈設班の二眼潜水帽 | 沈設帽 | ar_dive.2 #526f78 #dbb470 *18 | 20500 | 4 | 海底の線を調べた。左右の窓の厚さが違う。 | 2x2 kg=2.15 tier=4 dur=53 spd=-2 mat=comp face=1 noaux=1 hear=-14 sight=-9
    helm_t_visit | 護衛艇の乗り込み帽 | 護衛帽 | tw_ridge.3 #344854 #a6b4b5 *leaf | 18800 | 4 | 濡れた舷側に額が当たる。頭の上に稜線を二本走らせた。 | 2x2 kg=1.74 tier=4 dur=55 spd=-1 mat=aramid
    helm_t_scan | 測距班の前出し帽 | 測距帽 | ar_tac.3 #4d4646 #6ca698 *crane | 17000 | 3 | ガラスの反射を防ぐためひさしが大きい。足元はよく見える。 | 2x2 kg=2.06 tier=4 dur=56 spd=-2 mat=poly sight=-3
    helm_t_deck | 上甲板の防護兜 | 上甲兜 | ar_high.2 #7b4d38 #e0c5a7 *flower | 41700 | 5 | 両脇の留め具に潮がこびりつく。ほとんど耳に届かない。 | 2x2 kg=2.7 tier=5 dur=66 spd=-3 mat=comp face=1 noaux=1 hear=-20 sight=-7
    helm_t_dark | 沖待ちの暗窓兜 | 暗窓兜 | tw_shutter.3 #49716b #b7d6c8 *maple | 49700 | 5 | 暗い窓の奥で朝まで沖を待った。こすり傷は目の横にある。 | 2x2 kg=3.08 tier=5 dur=68 spd=-3 mat=comp face=1 hear=-11 sight=-3
    helm_t_fire | 火点突入の強化帽 | 火点帽 | tw_ridge.4 #b59966 #485856 *drop | 48600 | 5 | 高い尾根が火の粉を左右に流す。耳の上まで装甲がある。 | 2x2 kg=2.27 tier=5 dur=68 spd=-2 mat=titan hear=-8
    helm_t_suit | 防壁の陶板兜 | 防壁兜 | ar_closed #39636c #e8e4cb *crane | 44000 | 5 | 顔の前に並ぶ焼き物の板。交換用は出払っている。 | 2x2 kg=2.86 tier=5 dur=53 spd=-3 mat=ceramic face=1 noaux=1 hear=-13 sight=-9
    helm_t_sleet | みぞれの哨戒兜 | 哨戒兜 | ar_high.3 #4d5754 #eecc85 *flame | 45100 | 5 | 内側の布をはがすと、軽い金属の層が何枚も続く。 | 2x2 kg=2.51 tier=5 dur=68 spd=-2 mat=titan
    helm_t_shell | 沖の定点観測兜 | 観測兜 | ar_dive.3 #6f8087 #3c494f *21 | 100000 | 5 | 嵐の夜も位置を変えなかった観測員の物。声を通す穴もない。 | 2x2 kg=3.67 tier=6 dur=78 spd=-4 mat=comp face=1 noaux=1 hear=-14 sight=-8
    helm_t_arrow | 東矢倉の重ね面 | 東矢面 | tw_shutter.4 #8e8869 #5c6666 *wave | 99400 | 5 | 上下に重い扉が閉まる。角に押された印は砲座の番号だ。 | 2x2 kg=3.87 tier=6 dur=79 spd=-4 mat=steel face=1 noaux=1 hear=-15 sight=-7
    helm_t_silk | 絹張りの防弾兜 | 絹張兜 | ar_high.4 #858780 #eee1c2 *fish | 106500 | 5 | 封鎖部隊の上官に渡した一点。格子の裏に細かな絹が透ける。 | 2x2 kg=3.5 tier=6 dur=75 spd=-4 mat=titan face=1 hear=-8 sight=-5
  `),
  ...table('aux', `
    aux_t_ear | 傾いた集音片 | 集音片 | ar_ear #39636c #e8e4cb *leaf | 2800 | 1 | 古い機械のうなりがよく聞こえる。頬に当たるのが難点。 | kg=0.067 hear=7 aim=-2
    aux_t_tube | 船内通話管の耳栓 | 通話栓 | tw_cans #6f8087 #3c494f *flower | 1700 | 1 | 伝声管の口を小さくした。船板を踏む音が近くなる。 | kg=0.11 hear=6
    aux_t_cone | ブリキの片耳筒 | 耳筒 | ar_ear.1 #62604a #d78652 *drop | 2100 | 1 | 外を向く金属の筒。足音は拾うが、横が見えにくい。 | kg=0.12 hear=9 sight=-3
    aux_t_cork | 樹皮巻きの受話具 | 樹皮耳 | ar_muff.4 #858780 #eee1c2 *flower | 3900 | 2 | 岸の無線小屋から持ち出した。遠い声が少しよく届く。 | kg=0.32 hear=12 aim=-3
    aux_t_rest | 頬骨の集音帯 | 集音帯 | tw_cans.1 #34434b #d26d48 *flame | 3600 | 2 | 革の帯を締める。骨の奥に響く低い音がする。 | kg=0.18 hear=13
    aux_t_whale | 水音の片耳受話器 | 水音耳 | ar_ear.2 #864337 #d4a75a *bird | 5400 | 2 | 水面を蹴る音まで拾う。細い線が頬の前を通る。 | kg=0.104 hear=16 sight=-3
    aux_t_drum | 造船所の監聴器 | 監聴器 | ar_muff.5 #4c575c #bc8054 *flame | 11900 | 3 | 船の外板を伝う音を確かめる大きな耳。肩付けの邪魔になる。 | 2x1 kg=0.49 hear=21 aim=-5
    aux_t_bun | 双貝の集音具 | 双貝 | tw_cans.2 #7a6144 #df9b5a *fish | 15600 | 3 | 二枚の貝に音を集める。狙いを合わせる頬も支える。 | kg=0.26 hear=18 aim=3
    aux_t_liquid | 油膜の振動耳栓 | 油膜栓 | ar_ear #4d4646 #6ca698 *crane | 13800 | 3 | 細かな振動が耳の奥に残る。閃光の衝撃を少し抑える。 | kg=0.076 hear=20 flash=12
    aux_t_alarm | 測音士の大型受話器 | 測音耳 | ar_muff #49716b #b7d6c8 *fish | 25700 | 4 | 壁の向こうの歩幅が分かるほどよく聞こえる。前縁が張り出す。 | 2x1 kg=0.53 hear=28 sight=-4
    aux_t_slice | 音階調整の細い耳当て | 音階耳 | tw_cans.3 #8c945e #403f39 *paw | 31000 | 4 | 遠い低音を手前に引く。細い枠は横の視界を空ける。 | kg=0.21 hear=24 sight=3
    aux_t_sea | 波間の水中聴音器 | 波間耳 | tw_cans.4 #607249 #c4b187 *maple | 83300 | 5 | 海鳴りに混じった船の音を探し続けた。岸でも遠くまで聞こえる。 | 2x1 kg=0.45 hear=33 aim=4 sight=-4
    aux_t_flake | ガラス粉よけ眼鏡 | 粉眼鏡 | ar_gog.5 #4c575c #bc8054 *leaf | 1800 | 1 | 小さな粒で曇ったレンズ。急な光には少し強い。 | kg=0.087 flash=14 sight=-2
    aux_t_grass | 草刈りの網よけ面 | 草網面 | ar_shield.3 #9d723e #b9bea9 *drop | 1500 | 1 | 刈った草が引っ掛かっている。まぶしい光を和らげる。 | kg=0.21 flash=18 aim=-3
    aux_t_dock | 荷札読みの拡大鏡 | 荷札鏡 | ar_mono #9d723e #b9bea9 *flower | 1500 | 1 | 荷札の細い字を読む。狙いも合わせやすいが周囲が狭く見える。 | kg=0.066 aim=4 sight=-2
    aux_t_dusk | 夕方の色布眼帯 | 色布 | tw_band #4d4646 #6ca698 *flower | 2400 | 1 | 薄い布を目の前に垂らす。一瞬のまぶしさを防ぐ。 | kg=0.052 flash=20 sight=-5
    aux_t_white | 白波の防眩眼鏡 | 白波眼 | ar_gog #49716b #b7d6c8 *drop | 2900 | 2 | 水面の照り返しに耐える。わずかに暗い。 | kg=0.142 flash=28 sight=-3
    aux_t_signal | 灯火信号の遠見片 | 灯火片 | ar_mono.1 #344854 #a6b4b5 *flame | 4000 | 2 | 明滅を数えた片目の筒。遠くを見るには頼れる。 | kg=0.165 sight=7 aim=-2
    aux_t_wind | 風よけの透明半面 | 風半面 | ar_shield #344854 #a6b4b5 *bird | 3300 | 2 | 目を開けたまま走れる。広い面で横の景色も見える。 | kg=0.25 sight=5 flash=16
    aux_t_paint | 罫線入りの遮光帯 | 罫線帯 | tw_band.1 #376357 #d2b392 *flame | 5300 | 2 | 目の位置に細い線が走る。狙う所を決めるにはよい。 | kg=0.094 aim=7 flash=19 sight=-3
    aux_t_plane | 波乗り艇の風防眼鏡 | 波艇眼 | ar_gog.1 #8e8869 #5c6666 *bird | 8900 | 3 | 視野が広がるよう両端を加工した。日差しもよく切る。 | kg=0.178 sight=9 flash=22
    aux_t_fire | 溶断灯の厚い遮光面 | 溶断面 | ar_shield.1 #b59966 #485856 *crane | 11100 | 3 | 強い火花を見続けた作業員の顔を守った。景色は暗くなる。 | 2x1 kg=0.42 flash=56 sight=-7
    aux_t_glint | 反射光の射撃片 | 反射片 | ar_mono.2 #b59966 #485856 *fish | 15500 | 3 | 目の端にだけ細い帯が光る。遠くの的を狙いやすい。 | kg=0.16 aim=11 sight=4
    aux_t_arch | 偏光帯「水平」 | 水平帯 | tw_band.2 #503e39 #8caeaf *fish | 37100 | 4 | 波の照り返しを消す帯。照星だけがはっきり浮く。 | kg=0.141 flash=58 aim=8 sight=-4
    aux_t_press | 厚層の精密保護眼鏡 | 精密眼 | ar_gog.2 #535d6d #a5cfcd *crane | 30600 | 4 | 圧力を測る目盛りが読める。暗い所でも遠くがぼやけにくい。 | kg=0.24 flash=42 aim=10 sight=5 nv=18
    aux_t_sun | 太陽炉の作業面 | 太陽炉 | ar_shield.2 #526f78 #dbb470 *flower | 75300 | 5 | 白い閃光にも強い。こめかみを押さえる金具が音をふさぐ。 | 2x1 kg=0.49 flash=78 aim=10 hear=-8
    aux_t_rag | 炭粉を挟んだ口布 | 炭口布 | tw_band.3 #795e49 #9ebcbe *paw | 1800 | 1 | 水を一滴落とすと灰色に染まる。白潮の息苦しさを少し減らす。 | kg=0.08 fog=9 hear=-3
    aux_t_oil | 給油場の紙マスク | 給油面 | ar_mask.6 #34434b #d26d48 *flower | 1900 | 1 | 紙のひだが鼻まで覆う。濃い白潮には頼りない。 | kg=0.089 fog=11 sight=-3
    aux_t_bay | 避難船の簡易吸収面 | 避難面 | ar_mask #7a6144 #df9b5a *flame | 5800 | 2 | 緊急時は船の椅子の下から出す。白潮の中で少し長く動ける。 | kg=0.235 fog=18 hear=-5
    aux_t_net | 網袋の活性炭面 | 炭袋面 | tw_valve #864337 #d4a75a *maple | 6100 | 2 | ほおの袋に炭を詰める。白い霧の痛みを軽くする。 | kg=0.28 fog=21 aim=-4
    aux_t_dust | 炉前の二重防じん帯 | 二重帯 | tw_band.4 #776149 #c6bcad *maple | 3100 | 2 | 厚い布が口と鼻を囲む。粉煙と強い光に少し強くなる。 | kg=0.157 fog=15 flash=13
    aux_t_salt | 塩水槽の交換式マスク | 水槽面 | tw_valve.1 #4d4646 #6ca698 *wave | 8200 | 3 | 塩水の飛ぶ暗い槽内で使った。白潮にも効く厚い吸収缶。 | 2x1 kg=0.48 fog=29 hear=-7
    aux_t_foam | 泡消火班の半面 | 泡消面 | ar_mask.1 #8c945e #403f39 *fish | 10000 | 3 | 消火の泡で前が見えないとき、息だけは通った。 | 2x1 kg=0.36 fog=26 flash=24 aim=-3
    aux_t_barge | 台船の送気マスク | 送気面 | tw_valve.2 #376357 #d2b392 *crab | 12100 | 3 | 蛇腹の管が新しい空気を送る。白い霧を吸い込みにくい。 | 2x1 kg=0.52 fog=32 sight=-6
    aux_t_still | 蒸留棟の防霧頭巾 | 蒸留面 | ar_mask.2 #607249 #c4b187 *paw | 31600 | 4 | 刺激の強い霧を防ぐ代わりに、声は口元でこもる。 | 2x1 kg=0.59 fog=41 flash=27 hear=-10
    aux_t_dew | 結露止めの耐霧面 | 結露面 | tw_valve.3 #503e39 #8caeaf *leaf | 34000 | 4 | 冷たい朝でも窓が曇らない。混じった白潮を薄める。 | 2x1 kg=0.54 fog=38 sight=6 aim=-4
    aux_t_north | 北方観測の循環面 | 循環面 | tw_valve.4 #795e49 #9ebcbe *drop | 54000 | 5 | 凍った海の上で何度も試した。白潮に長く耐える大きな面。 | 2x1 kg=0.77 fog=53 hear=-12 sight=-5
    aux_t_mist | 白潮対策の試作半面 | 白潮面 | ar_mask.3 #39636c #e8e4cb *maple | 66900 | 5 | 避難所へ回る前の試作品。光を和らげ、霧の痛みを減らす。 | 2x1 kg=0.46 fog=46 flash=38 hear=-8
    aux_t_cave | 洞穴の暗所用双眼鏡 | 洞穴鏡 | ar_nv #49716b #b7d6c8 *paw | 6700 | 3 | 洞窟を測る装備。薄暗い所でも視界を広く保つ。 | 2x1 kg=0.357 sight=11 hear=-5 nv=18
    aux_t_dockeye | 船番の距離片 | 船距片 | ar_mono #526f78 #dbb470 *paw | 13000 | 3 | 片目で二本の線を合わせると、向こう岸までのおよそが分かる。 | kg=0.196 sight=8 aim=6
    aux_t_slope | 坂道の単眼熱源計 | 坂熱計 | tw_heat #8c945e #403f39 *flower | 37700 | 4 | 坂の上に立つ人の熱が映る。見える範囲は狭い。 | 2x1 kg=0.386 heat=6 aim=5 sight=-4
    aux_t_pipe | 配管の温度検査鏡 | 配管鏡 | ar_nv.1 #8e8869 #5c6666 *maple | 31200 | 4 | 漏れた熱の筋を検査する器具。霧の中の人も温かく見える。 | 2x1 kg=0.423 heat=7 flash=18 hear=-6
    aux_t_tunnel | 暗渠作業の熱線面 | 暗渠面 | tw_heat.1 #607249 #c4b187 *flame | 34800 | 4 | 管の奥にいる仲間を熱で見つける。霧よけの薄膜も残る。 | 2x1 kg=0.512 heat=8 fog=16 sight=-5
    aux_t_field | 遭難船の捜索眼 | 遭難眼 | tw_heat.2 #39636c #e8e4cb *fish | 53400 | 5 | 暗い海から小さな体温を探した。左右の耳に重さがかかる。 | 2x1 kg=0.653 heat=11 sight=6 hear=-11
    aux_t_dockscan | 船殻の二眼熱線筒 | 船熱筒 | ar_nv.2 #535d6d #a5cfcd *wave | 81300 | 5 | 人ひとりの熱を見分ける。船殻の溶接に使った合わせ線が残る。 | 2x1 kg=0.56 heat=10 aim=9 sight=-4
    aux_t_bank | 川岸の覗き眼鏡 | 川眼鏡 | ar_mono.1 #6f8087 #3c494f *maple | 2100 | 1 | 棒を目印に岸の深さを測る。少し遠くまで見渡せる。 | kg=0.118 sight=4 aim=-1
    aux_t_mask | 防災箱の簡易ろ過器 | 防災器 | tw_valve.5 #776149 #c6bcad *bird | 5700 | 2 | 廃校の防災箱に入っていた。白い霧に触れた紙が変色している。 | kg=0.22 fog=18 sight=-2
    aux_t_bell | 見張り台の集音環 | 集音環 | tw_cans.5 #39636c #e8e4cb *wave | 11600 | 3 | 鐘から遠い見張り台のために作った。遠くの景色を邪魔しない。 | kg=0.29 hear=17 sight=4 aim=-2
  `),
  ...table('rig', `
    rig_t_coin | 渡し銭の腹帯 | 渡し帯 | bg_belt.4 #4c575c #bc8054 *flower | 800 | 1 | 硬貨を四つに分けた袋。小さな弾倉ならすぐ手が届く。 | 2x1 kg=0.21 grid=4x1 spd=0 rld=2
    rig_t_sheet | 船大工の腰箱 | 大工箱 | tw_tray #344854 #a6b4b5 *flower | 700 | 1 | 木釘の代わりに小物を入れる。底の角だけ削れている。 | 2x1 kg=0.28 grid=2x2 spd=0 rld=4
    rig_t_rail | 改札の切符帯 | 切符帯 | bg_belt #49716b #b7d6c8 *flame | 850 | 1 | 一列に細い口が並ぶ。手探りで取り出しやすい。 | 2x1 kg=0.31 grid=4x1 spd=0 rld=6
    rig_t_koya | 番小屋の胸袋ベスト | 番小屋 | bg_vest.2 #7b4d38 #e0c5a7 *flower | 2000 | 1 | 布をほどくと前の持ち主の名が縫い込んであった。 | 2x2 kg=0.51 grid=3x2 spd=-1 rld=2
    rig_t_wire | 電工の小袋吊り | 電工帯 | tw_cable #b59966 #485856 *maple | 2200 | 1 | 銅線の擦れで角が赤い。小袋の位置を左右に動かせる。 | 2x2 kg=0.42 grid=3x2 spd=0 rld=3
    rig_t_salt | 塩田の道具差し | 塩田帯 | bg_belt.1 #8e8869 #5c6666 *fish | 2400 | 1 | 塩をならす人の腰に、乾いた布袋が六つ並んだ。 | 2x2 kg=0.32 grid=6x1 spd=0 rld=8
    rig_t_tea | 船茶屋の給仕前掛け | 茶屋掛 | bg_vest.3 #4d5754 #eecc85 *flame | 1950 | 1 | お茶と釣り銭を分けて歩く。下を結べば荷が跳ねない。 | 2x2 kg=0.57 grid=3x2 spd=0
    rig_t_gear | 交代班の吊り袋 | 交代袋 | bg_chest.1 #4d4646 #6ca698 *maple | 5800 | 1 | 部品を入れ替えながら同じ袋を使った。底には油が染み込んでいる。 | 2x2 kg=0.77 grid=4x2 spd=-1 rld=3
    rig_t_lift | 荷役の角箱リグ | 角箱帯 | tw_tray.1 #b59966 #485856 *flame | 5500 | 1 | 頑丈な角箱。走ると留め具同士が当たる。 | 2x2 kg=0.92 grid=4x2 spd=-2 rld=5
    rig_t_duck | 鴨撃ちの弾差し | 鴨弾帯 | bg_belt.2 #535d6d #a5cfcd *paw | 2050 | 2 | 糸で作った輪から一発ずつ抜く。腰を曲げても落とさない。 | 2x2 kg=0.39 grid=6x1 spd=0 rld=11
    rig_t_roll | 巻き上げ手の肩帯 | 巻上帯 | tw_cable.1 #526f78 #dbb470 *wave | 2100 | 2 | 肩から斜めに渡す。左右どちらの手でも袋に触れる。 | 2x2 kg=0.42 grid=3x2 spd=0 rld=9
    rig_t_ice | 氷運びの厚手リグ | 氷運び | bg_vest.4 #858780 #eee1c2 *fish | 5000 | 2 | 内張りが冷たい。胸に入れた道具はいつも乾いていた。 | 2x2 kg=0.65 grid=4x2 spd=0 rld=5
    rig_t_drill | 訓練場の早出し胸当て | 早出胸 | bg_chest.2 #376357 #d2b392 *wave | 5500 | 2 | 記録を競う日にだけ貸し出された。引き輪が四つある。 | 2x2 kg=0.71 grid=4x2 spd=-1 rld=9
    rig_t_saw | のこぎり場の箱帯 | 製材帯 | tw_tray.2 #526f78 #dbb470 *fish | 9200 | 2 | 長い道具を横にして腹に収める。座ると板が当たる。 | 3x2 kg=1.06 grid=5x2 spd=-2 rld=6
    rig_t_watch | 小艇監視の吊り帯 | 小艇帯 | bg_lbv #535d6d #a5cfcd *leaf | 8600 | 2 | 双眼鏡をくるむ布が垂れる。下の袋にはまだ余裕がある。 | 3x2 kg=0.86 grid=5x2 spd=-1 rld=3
    rig_t_saltcoat | 防塩ポケットの上着 | 防塩着 | bg_vest.5 #4c575c #bc8054 *paw | 8700 | 2 | 二重のふたの間に塩がたまる。中の布は破れていない。 | 3x2 kg=0.79 grid=5x2 spd=-1 rld=4
    rig_t_range | 距離計の胸吊り | 距離吊 | tw_cable.2 #6f8087 #3c494f *crab | 6400 | 2 | 小窓の真下に袋を持ってくる。歩いても体から浮かない。 | 2x2 kg=0.55 grid=4x2 spd=0 rld=7
    rig_t_bat | 水門の夜番リグ | 夜番帯 | bg_plate #34434b #d26d48 *maple | 4000 | 2 | 少し厚い織物の下に胸の盾まで収めてある。 | 2x2 kg=2.01 grid=3x2 spd=-2 rld=4 tier=1 mat=aramid dur=29
    rig_t_plate | 船倉の腹板リグ | 腹板帯 | bg_plate.1 #7a6144 #df9b5a *wave | 7900 | 2 | 荷崩れに備えて腹まで固めた。軽装の日ならこの一枚で済む。 | 2x2 kg=2.51 grid=4x2 spd=-2 tier=1 mat=poly cov=belly dur=32
    rig_t_tank | 油槽の点検装具 | 油槽具 | bg_chest.3 #503e39 #8caeaf *crab | 13000 | 2 | 工具が三段に分かれる。上から順に触ると手順を忘れない。 | 3x2 kg=1.23 grid=4x3 spd=-2 rld=2
    rig_t_key | 倉庫街の鍵番胴着 | 鍵番着 | bg_vest #49716b #b7d6c8 *maple | 12100 | 2 | 鍵穴の札が擦り切れるまで、背中の紐を直して使った。 | 3x2 kg=1.09 grid=4x3 spd=-1 rld=5
    rig_t_stray | 跳ね橋の速射帯 | 跳橋帯 | tw_cable.3 #34434b #d26d48 *leaf | 10200 | 3 | 垂れ下がらず、橋が上がる間に次の弾倉をつかめる。 | 3x2 kg=0.66 grid=5x2 spd=0 rld=12
    rig_t_deck | 上甲板の吊りリグ | 甲板帯 | bg_lbv.1 #9d723e #b9bea9 *drop | 12800 | 3 | 水抜き穴が底に四つある。手すり越しに手を伸ばしやすい。 | 3x2 kg=1.14 grid=4x3 spd=-1 rld=8
    rig_t_flare | 発炎筒の斜め差し | 発炎差 | bg_chest.4 #795e49 #9ebcbe *leaf | 11400 | 3 | 赤い筒を倒して運んだ幅広の装具。引く向きがそろっている。 | 3x2 kg=1.25 grid=6x2 spd=-2 rld=9
    rig_t_pipe | 管検査の前箱 | 検査箱 | tw_tray.3 #6f8087 #3c494f *paw | 11400 | 3 | 手元に開くふたが戻りにくい。長い点検で手を離しても平気だ。 | 3x2 kg=1.36 grid=4x3 spd=-2 rld=10
    rig_t_skiff | 沿岸航路の細帯 | 航路帯 | tw_cable.4 #7a6144 #df9b5a *drop | 18200 | 3 | 細い帯が重みを脇に分ける。三つの仕切りは縫い直せる。 | 3x3 kg=1.09 grid=5x3 spd=-1 rld=5
    rig_t_full | 物資回収班の吊り袋 | 回収帯 | bg_lbv.2 #344854 #a6b4b5 *bird | 19700 | 3 | 空の袋を何重にも畳んで持ち出す。帰りは肩が重い。 | 3x3 kg=1.4 grid=5x3 spd=-2 rld=7
    rig_t_bay | 湾口の見張り胴着 | 湾口着 | bg_vest.1 #8e8869 #5c6666 *wave | 21200 | 3 | 裏表に深い袋がある。朝までの弁当も包んでいた。 | 3x3 kg=1.25 grid=5x3 spd=-2 rld=6
    rig_t_clasp | 三つ留めの巡視リグ | 三留甲 | bg_plate.2 #8c945e #403f39 *crab | 11700 | 3 | 板が腹の前で止まる。体をひねってもポケットがずれない。 | 2x2 kg=3.58 grid=4x2 spd=-3 rld=6 tier=2 mat=poly cov=belly dur=50
    rig_t_tar | 作業長の防護胸帯 | 作業長 | tw_shield #9d723e #b9bea9 *drop | 14400 | 3 | 首に当たる布にタールが付いた。二重の胸板は荷物の裏にある。 | 3x2 kg=4.13 grid=5x2 spd=-4 rld=5 tier=2 mat=aramid cov=neck dur=50
    rig_t_tide | 防潮服の板入りリグ | 防潮甲 | bg_plate.3 #607249 #c4b187 *leaf | 16700 | 3 | 胸の鉄に波が刻んである。外の袋は水を通さない。 | 3x2 kg=4.66 grid=4x3 spd=-4 rld=4 tier=2 mat=steel dur=50
    rig_t_path | 魚道監視の早抜き帯 | 魚道帯 | bg_chest #776149 #c6bcad *drop | 14700 | 3 | 左右の手をひとつずつ横へずらすと次の袋に当たる。 | 3x2 kg=0.92 grid=6x2 spd=-1 rld=11
    rig_t_bolt | かしめ班の大型胸箱 | 鋲胸箱 | tw_tray.4 #34434b #d26d48 *maple | 28600 | 3 | 一日分の金具を入れて歩いた。重いが仕切りに無駄がない。 | 3x3 kg=1.94 grid=6x3 spd=-3 rld=4
    rig_t_aft | 船尾守備の大袋装具 | 船尾具 | bg_lbv.3 #b59966 #485856 *crane | 28300 | 4 | 両脇に大きな予備袋。しばらく船に戻れない日に。 | 3x3 kg=1.49 grid=6x3 spd=-2 rld=10
    rig_t_flank | 横腹を使う索具リグ | 索具帯 | tw_cable.5 #8c945e #403f39 *bird | 44700 | 4 | 細い綱が背中で交差する。前の荷物が増えても息をつける。 | 3x3 kg=1.56 grid=5x4 spd=-2 rld=8
    rig_t_wash | 洗浄班の速応リグ | 洗浄帯 | bg_chest.1 #7b4d38 #e0c5a7 *bird | 34100 | 4 | 片手で中身を引ける。薬液に当たっても変形しにくい。 | 3x3 kg=1.45 grid=6x3 spd=-2 rld=12
    rig_t_bud | 開き扉の弾倉箱 | 扉弾箱 | tw_tray.5 #7a6144 #df9b5a *wave | 20000 | 4 | 親指で扉を押すと次の弾倉が見える。開いたまま走れる。 | 3x3 kg=1.22 grid=5x3 spd=-1 rld=14
    rig_t_beam | 頭上警戒の防弾装具 | 頭上甲 | bg_plate.4 #39636c #e8e4cb *drop | 24800 | 4 | 襟に近い板まで厚い。両手は弾倉を扱えるよう空けてある。 | 3x2 kg=6.38 grid=4x3 spd=-5 rld=8 tier=3 mat=ceramic cov=neck dur=68
    rig_t_reef | 岩礁の突入リグ | 岩礁甲 | tw_shield.1 #344854 #a6b4b5 *bird | 35400 | 4 | 岩を越すたび削れた腹の板に、浅い筋が走る。 | 3x3 kg=6.74 grid=5x3 spd=-6 rld=7 tier=3 mat=comp cov=belly dur=65
    rig_t_watcher | 陶板の待ち伏せ帯 | 待伏甲 | bg_plate #62604a #d78652 *bird | 30200 | 4 | 厚い胸板が一枚入る。袋は伏せたまま開く。 | 3x2 kg=7.35 grid=5x2 spd=-6 rld=10 tier=4 mat=ceramic dur=81
    rig_t_scarf | 浜番の肩板リグ | 肩板甲 | tw_shield.2 #b59966 #485856 *crane | 24800 | 4 | 袋の上に小さな装甲が浮く。両腕を守って弾を替える。 | 3x2 kg=6.9 grid=4x3 spd=-5 rld=6 tier=3 mat=titan cov=arms dur=61
    rig_t_relay | 中継局の全周装具 | 中継具 | bg_lbv.4 #526f78 #dbb470 *flower | 45300 | 4 | 袋が体を一周する。蓄電池や予備線の札を外して使う。 | 3x3 kg=1.81 grid=5x4 spd=-3 rld=11
    rig_t_gate | 湾岸封鎖の総合帯 | 封鎖帯 | tw_cable.6 #607249 #c4b187 *crane | 64600 | 5 | 腰と胸に広く分配した。検問所の門を閉じる最後の班の物。 | 3x4 kg=1.96 grid=6x4 spd=-3 rld=12
    rig_t_float | 連絡船の八連胸袋 | 八連胸 | bg_chest.2 #4d5754 #eecc85 *crane | 76800 | 5 | 八つの袋を横に渡せる。一列に長い物も収められる。 | 3x4 kg=1.83 grid=8x3 spd=-2 rld=10
    rig_t_port | 港湾隊の重装帯 | 港湾甲 | tw_shield.3 #526f78 #dbb470 *flower | 53200 | 5 | 密な複合板が腹から襟を覆う。袋も一晩分ある。 | 3x3 kg=9.15 grid=6x3 spd=-8 rld=9 tier=4 mat=comp cov=belly,neck dur=83
    rig_t_moon | 三日月の防護リグ | 三日月 | bg_plate.1 #864337 #d4a75a *crane | 45900 | 5 | 胸と腹に沿って板が曲がる。空の袋を捨てずに素早く引ける。 | 3x3 kg=8.57 grid=5x3 spd=-7 rld=13 tier=4 mat=titan cov=belly dur=78
    rig_t_high | 高射台の指揮装具 | 指揮甲 | tw_shield.4 #6f8087 #3c494f *flame | 64800 | 5 | 計器の破片を受ける襟。予備弾倉だけは指揮官も多く持った。 | 3x2 kg=10.14 grid=4x3 spd=-9 rld=10 tier=5 mat=ceramic cov=neck dur=91
    rig_t_foam | うねりの大容量弾帯 | うねり | bg_lbv #6f8087 #3c494f *flame | 76900 | 5 | 身体の揺れを吸う肩ひもが二重に走る。手元には広い口が並ぶ。 | 3x4 kg=2.34 grid=6x4 spd=-4 rld=14
  `),
  ...table('backpack', `
    bp_t_milk | 朝の配達袋 | 配達袋 | bg_sling.1 #7a6144 #df9b5a *maple | 650 | 1 | かつて毎朝、瓶と小さな手紙を運んだ。よく洗ってある。 | 2x2 kg=0.23 grid=3x2 spd=0
    bp_t_bag | 青果の網袋 | 青果網 | bg_sack.2 #39636c #e8e4cb *flower | 600 | 1 | 丸い果物が転がった跡。布切れを敷いて小物も運べる。 | 2x2 kg=0.18 grid=3x2 spd=0
    bp_t_creel | ハゼ釣りの腰かご | ハゼ籠 | tw_basket #8c945e #403f39 *drop | 700 | 1 | 細く長い籠。岸を歩くときに腰へ重みを逃がす。 | 2x2 kg=0.36 grid=2x3 spd=0 load=-3
    bp_t_wool | 羊毛の平かばん | 羊毛袋 | bg_sling.2 #8c945e #403f39 *wave | 1100 | 1 | 羊毛を詰めた手触りが残る。薄く横に長い。 | 2x2 kg=0.32 grid=4x2 spd=0
    bp_t_note | 水路図の巻き袋 | 水路袋 | tw_roll #9d723e #b9bea9 *flower | 900 | 1 | 筒が二つ並ぶ。地図を外して弾薬を入れた。 | 2x2 kg=0.45 grid=4x2 spd=0 load=-3
    bp_t_baguette | 船員食堂のパン袋 | パン袋 | bg_sack.3 #62604a #d78652 *flame | 1600 | 1 | 口を広げると粉が舞う。まだ焼きたての匂いがする。 | 3x2 kg=0.27 grid=3x3 spd=0
    bp_t_parcel | 灯標巡りの小袋 | 灯標袋 | bg_day.4 #34434b #d26d48 *leaf | 1650 | 1 | 灯りを直す工具の形に内布がへこんでいる。 | 3x2 kg=0.51 grid=3x3 spd=0 load=-4
    bp_t_loaf | 採水瓶の仕切り箱 | 採水箱 | bg_case #795e49 #9ebcbe *flower | 1200 | 1 | 瓶の並んだ跡が九つ。薄い仕切りを簡単に動かせる。 | 3x2 kg=0.84 grid=3x3 spd=-1
    bp_t_hat | 貝拾いの背負いざる | 貝ざる | tw_basket.1 #607249 #c4b187 *bird | 2150 | 1 | 浜に広げると乾くのが早い。横長の道具を入れられる。 | 3x2 kg=0.49 grid=5x2 spd=0 load=-3
    bp_t_mail | 山越え郵便の革袋 | 郵便革 | bg_sling.3 #607249 #c4b187 *crab | 1600 | 1 | 山を越えれば、朝一番の便が待っていた。封筒が一つ残る。 | 3x2 kg=0.4 grid=5x2 spd=0 load=-2
    bp_t_salt | 塩問屋の小さな麻袋 | 塩麻袋 | bg_sack #864337 #d4a75a *fish | 2550 | 1 | 底を固めた塩がぽろぽろ落ちる。口は二つのひもで締める。 | 3x2 kg=0.57 grid=4x3 spd=-1
    bp_t_vest | 車掌の予備かばん | 車掌袋 | bg_day #7a6144 #df9b5a *drop | 2600 | 1 | 終着駅の名前を小さく書いた札がある。脇の金具だけ新しい。 | 3x2 kg=0.69 grid=4x3 spd=-1 load=-2
    bp_t_rope | 帆縫いの長袋 | 帆長袋 | tw_roll.1 #344854 #a6b4b5 *flame | 2850 | 2 | 帆の針と型紙を一本に丸める。長物をそのまま背負える。 | 3x2 kg=0.51 grid=6x2 spd=0 load=-6
    bp_t_mustard | 菜の花の背負いかご | 菜の花 | tw_basket.2 #39636c #e8e4cb *crane | 2400 | 2 | すき間を布で覆った。荷が背中にぴたりとつく。 | 3x2 kg=0.54 grid=3x4 spd=0 load=-7
    bp_t_gate | 駅員の行李かばん | 駅行李 | bg_day.1 #8c945e #403f39 *bird | 2600 | 2 | 角をつぶさずに古い切符を運んだ。背中の当て布が柔らかい。 | 3x2 kg=0.58 grid=4x3 spd=0 load=-8
    bp_t_skiff | 船外機の工具箱 | 船工具 | bg_case.1 #776149 #c6bcad *flame | 4000 | 2 | 小舟を直すために運んだ工具箱。二本の革帯が後から付いた。 | 3x3 kg=0.99 grid=5x3 spd=-1 load=-3
    bp_t_dye | 藍染め工房の背袋 | 藍背袋 | bg_sack.1 #4d4646 #6ca698 *paw | 4300 | 2 | 水を吸うと色が移る。中身を早く移したほうがよい。 | 3x3 kg=0.66 grid=5x3 spd=0 load=-2
    bp_t_barge | 荷船の短い円筒袋 | 荷船筒 | bg_duffel.2 #34434b #d26d48 *drop | 3750 | 2 | 甲板で転がらぬよう片側だけを縫い縮めた。 | 3x3 kg=0.91 grid=5x3 spd=-1 load=-5
    bp_t_hill | 岬道の遠足ザック | 岬道 | bg_ruck.3 #8e8869 #5c6666 *flower | 4300 | 2 | 遠足は灯台までだった。折り畳んだ絵地図が出てきた。 | 3x3 kg=0.81 grid=4x4 spd=-1 load=-6
    bp_t_pocket | 背板付きの巡回袋 | 巡回袋 | tw_frame #8e8869 #5c6666 *maple | 4700 | 2 | 板の下からひもを引くと、腰で重さを受けられる。 | 3x3 kg=0.96 grid=4x4 spd=-1 load=-9
    bp_t_cold | 保冷材の検体箱 | 検体箱 | bg_case.2 #7b4d38 #e0c5a7 *fish | 4300 | 2 | 番号の抜けた採集台帳が一冊入っていた。水漏れの跡はない。 | 3x3 kg=1.28 grid=4x4 spd=-2 load=-4
    bp_t_line | 操船索の円筒かばん | 操索袋 | tw_roll.2 #b59966 #485856 *fish | 5700 | 2 | 太い綱を一列ずつ重ねた癖で、底まで長く使える。 | 3x3 kg=0.77 grid=6x3 spd=-1 load=-5
    bp_t_food | 競り場の魚かご | 競魚籠 | tw_basket.3 #62604a #d78652 *flower | 6400 | 2 | 水の抜ける網目を誰かが布でふさいだ。肩から下げる輪が太い。 | 3x3 kg=0.86 grid=6x3 spd=-1 load=-7
    bp_t_lamp | 巡察班の持出袋 | 巡察袋 | bg_tac.2 #864337 #d4a75a *leaf | 6400 | 2 | 地図の折り目に合う仕切り。急な呼び出しに備えていた。 | 3x3 kg=1.18 grid=6x3 spd=-2 load=-5
    bp_t_round | 渡船客の綱かばん | 渡船袋 | bg_duffel #7a6144 #df9b5a *bird | 6200 | 2 | 置き忘れの札に、戻る船の番号が書かれている。 | 3x3 kg=1.12 grid=5x4 spd=-1 load=-3
    bp_t_bird | 野鳥観察の背袋 | 野鳥袋 | bg_ruck.4 #535d6d #a5cfcd *flame | 8000 | 2 | 地面に置いた跡が少ない。背負ったまま横を開けられる。 | 3x3 kg=1.05 grid=5x4 spd=-1 load=-6
    bp_t_drum | 砂倉の軽い背負い枠 | 砂倉枠 | tw_frame.1 #535d6d #a5cfcd *wave | 7600 | 3 | 柱が細くてもびくともしない。街道の行商人が使い込んだ。 | 3x3 kg=0.87 grid=5x4 spd=0 load=-11
    bp_t_rider | 騎乗用の縦長かばん | 騎乗袋 | bg_day.2 #607249 #c4b187 *crane | 6900 | 3 | 鞍にくくると揺れなくなる。底の小物は手前から取る。 | 3x3 kg=0.76 grid=4x5 spd=-1 load=-9
    bp_t_box | 出荷待ちの竹行李 | 竹行李 | tw_basket.4 #864337 #d4a75a *flame | 10500 | 3 | 段積みの跡が細かく残る。横に広く腰を囲う。 | 3x4 kg=1.28 grid=6x4 spd=-2 load=-8
    bp_t_wheel | 車輪工の長物入れ | 車輪袋 | tw_roll.3 #526f78 #dbb470 *paw | 8800 | 3 | 細い車軸を何本も束ねた幅がある。両端に革を重ねた。 | 3x4 kg=1.34 grid=8x3 spd=-2 load=-7
    bp_t_storm | 強風用の密着背嚢 | 強風袋 | bg_tac #4d4646 #6ca698 *drop | 9600 | 3 | 腹の帯を締めると、強い横風でも背から離れない。 | 3x4 kg=1.43 grid=6x4 spd=-2 load=-11
    bp_t_lake | 湖岸の釣行パック | 湖岸袋 | bg_ruck #9d723e #b9bea9 *fish | 10700 | 3 | 針を掛ける布を外すと、大きな仕掛けが一つ収まる。 | 3x4 kg=1.31 grid=5x5 spd=-2 load=-10
    bp_t_boat | 機関長の予備品箱 | 機関箱 | bg_case #4d5754 #eecc85 *paw | 11200 | 3 | 船が傾いても荷を崩さない。四隅までしっかり使える。 | 4x3 kg=1.92 grid=5x5 spd=-3 load=-6
    bp_t_rice | 浜の米問屋の帆布袋 | 米帆布 | bg_sack.2 #376357 #d2b392 *maple | 12900 | 3 | 量りに載せてから口をほどく。元は米一俵の一部だった。 | 4x4 kg=1.06 grid=7x4 spd=-2 load=-5
    bp_t_seal | 潜水支援の背負い台 | 潜水台 | tw_frame.2 #9d723e #b9bea9 *crab | 13300 | 3 | 背と腰に厚い当て物を挟んだ。酸素瓶の代わりに物資が載る。 | 4x4 kg=1.65 grid=7x4 spd=-2 load=-12
    bp_t_tool | 造船班の移動袋 | 造船袋 | bg_duffel.1 #8c945e #403f39 *crane | 18000 | 3 | 船の完成まで宿を替える職人の物。くたびれた毛布を巻ける。 | 4x4 kg=1.76 grid=6x5 spd=-3 load=-6
    bp_t_field | 定点調査の野営袋 | 調査袋 | bg_ruck.1 #344854 #a6b4b5 *paw | 18000 | 3 | 同じ場所に何泊もするための荷物をひとまとめにした。 | 4x4 kg=1.62 grid=6x5 spd=-2 load=-9
    bp_t_sled | 氷上輸送の背枠 | 氷上枠 | tw_frame.3 #344854 #a6b4b5 *leaf | 21200 | 4 | そりに載せる枠をそのまま背負う。高い荷を横に広げられる。 | 4x4 kg=1.52 grid=8x4 spd=-2 load=-14
    bp_t_fog | 白潮観測の防水背嚢 | 白潮袋 | bg_tac.1 #376357 #d2b392 *bird | 22700 | 4 | 霧の中で一晩明かす機材を詰めた。二本のひもで腰に重みを移す。 | 4x4 kg=1.93 grid=8x4 spd=-3 load=-16
    bp_t_hook | 市場組合の大きな行李 | 組合籠 | tw_basket.5 #4d4646 #6ca698 *fish | 28600 | 4 | 竹を重ねて編んだ。かごごと下ろすと店の台になる。 | 4x4 kg=2 grid=7x5 spd=-3 load=-11
    bp_t_watch | 外れ島の当直ザック | 島当直 | bg_ruck.2 #b59966 #485856 *maple | 32100 | 4 | 交代の船が来ない日を考えて、内側に布を何枚も足した。 | 4x4 kg=1.95 grid=7x5 spd=-3 load=-13
    bp_t_flood | 排水班の布ホース袋 | 排水袋 | bg_duffel.2 #607249 #c4b187 *flower | 32700 | 4 | 丸めた管を下ろすと、補修用の箱が二段出てきた。 | 4x4 kg=2.04 grid=6x6 spd=-3 load=-12
    bp_t_safe | 港務局の公文書箱 | 公文箱 | bg_case.1 #858780 #eee1c2 *maple | 33700 | 4 | 移動できる書庫。誰かが綴じひもを長く伸ばし肩に通した。 | 4x4 kg=2.58 grid=6x6 spd=-4 load=-14
    bp_t_mine | 海底調査の大背板 | 海底板 | tw_frame.4 #b59966 #485856 *drop | 52000 | 4 | 沈める重りを運んだ頑丈な背板。荷を横に長く積める。 | 4x5 kg=2.31 grid=8x5 spd=-4 load=-16
    bp_t_stage | 遠征主任の装備袋 | 遠征袋 | bg_tac.2 #503e39 #8caeaf *crane | 57900 | 5 | テントの内側を思わせる広さ。腰の帯に主任の名が残る。 | 4x5 kg=2.25 grid=7x6 spd=-3 load=-18
    bp_t_tide | 干満差の伸縮背枠 | 干満枠 | tw_frame.5 #526f78 #dbb470 *bird | 56000 | 5 | 海辺の段差を越えるため、踏み込むと緩む仕掛けがある。 | 4x5 kg=2.05 grid=7x6 spd=-3 load=-21
    bp_t_mount | 展望台の遠征ザック | 展望袋 | bg_ruck.3 #526f78 #dbb470 *wave | 88800 | 5 | 廃止された展望台に物を届けた。大人の肩幅をゆうに越える。 | 4x5 kg=2.68 grid=8x6 spd=-4 load=-17
    bp_t_wave | 救難隊の主索バッグ | 救難袋 | tw_roll.4 #6f8087 #3c494f *maple | 102000 | 5 | 本船を引く綱を外すと、大きな箱まで収まる余裕がある。 | 4x5 kg=2.91 grid=8x6 spd=-5 load=-19
  `),
];
