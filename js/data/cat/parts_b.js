// FOGLINE — the catalogue: stocks, grips, barrels and internals, throwables, repair and lock tools.
// The format is in docs/CATALOG.md; the drawings are in js/render/ico_parts_b.js.
import { table } from './row.js';

export default [
  ...table('part', `
    // ---- stocks: A tube at the back
    @ slot=stk fits=A 2x1 kg=0.4
    stk_a_foam    | 緩衝筒の発泡カバー   | 発泡筒   | pb_stk_slide.3 #6b7060 | 380 | 1 | 銃床をなくした小銃の筒に、配管用の断熱材を巻いただけのもの。軽いことは軽い。 | rec=-2 han=+6 stl=-3 kg=0.12
    stk_a_slide   | 四段伸縮銃床         | 伸縮     | pb_stk_slide.0 #58646a | 900 | 1 | 四段に縮む樹脂の銃床。がたつきは布テープをひと巻きすれば止まる。 | rec=-5 han=+4 acc=-2 kg=0.28
    stk_a_fixed   | 霧浜工廠の固定銃床   | 固定     | pb_stk_fixed.0 #5e6545 | 750 | 1 | 封鎖前の守備隊が使っていた官給品。長くてかさばるが、当てた肩は動かない。 | rec=-7 stl=+4 han=-5 kg=0.52
    stk_a_tri     | 三角肉抜き銃床       | 肉抜き   | pb_stk_slide.1 #8c7655 | 1900 | 2 | 余分な樹脂を三角に抜いて軽くしてある。抜いた穴に負い紐がよく絡む。 | rec=-6 han=+6 stl=-3 kg=0.2
    stk_a_stub    | 寸詰まりのゴム銃床   | 寸詰まり | pb_stk_fixed.2 #5a6b73 #2f3535 | 2300 | 2 | 防弾衣の上から構えるために短く切った銃床。厚いゴムが鎖骨をかばう。 | rec=-9 mov=+4 acc=-3 kg=0.36
    stk_a_spine   | 軽合金の一本骨銃床   | 一本骨   | pb_stk_skel.1 #8d979a #7a4a33 | 3900 | 2 | 削り出しの骨が一本と、革を巻いた頬当て。自転車屋の仕事だという。 | han=+9 mov=+5 rec=-3 stl=-4 kg=0.22
    stk_a_cheek   | 幅広頬当ての伸縮銃床 | 幅広     | pb_stk_slide.2 #a4936c | 5600 | 3 | 両側のふくらみに頬がぴたりと乗る。中には予備の電池が六本入る。 | rec=-10 acc=+6 stl=+4 han=-4 kg=0.42
    stk_a_race    | 穴あき競技銃床       | 競技     | pb_stk_fixed.1 #9a4438 #2f3535 *7 | 7200 | 3 | 射撃大会の会場に残っていた七番の選手の銃床。狙い直しの速さは折り紙付き。 | stl=+13 rec=-8 han=-3 kg=0.38
    stk_a_prec    | 潮見精機の射手銃床   | 射手     | pb_stk_prec.0 #6d7a68 #4a3a30 | 17500 | 4 | 頬当ても肩当ても、つまみひとつで寸法が出る。目盛りは〇・五ミリ刻み。 | acc=+15 rec=-14 stl=+8 han=-8 kg=0.78

    // ---- stocks: B folding hinge
    @ slot=stk fits=B 2x1 kg=0.45
    stk_b_tube    | 三角管の折り銃床     | 三角管   | pb_stk_fold.0 #6b7577 | 800 | 1 | 曲げた鋼管を溶接した折り銃床。冬の朝は頬に当てるのをためらう冷たさ。 | han=+5 rec=-3 acc=-2 kg=0.4
    stk_b_under   | 下折れの鉄銃床       | 下折れ   | pb_stk_fold.2 #57605c | 1100 | 1 | 銃の下にたたみ込む打ち抜きの銃床。造船所の警備室に何本も余っていた。 | han=+7 stl=-3 rec=-3 kg=0.46
    stk_b_poly    | 側方折り樹脂銃床     | 側方折り | pb_stk_fold.1 #5e6545 | 2600 | 2 | 赤いボタンを押すと右へ折れる。蝶番の遊びが少なく、開けば固定銃床と変わらない。 | rec=-7 han=+5 rng=-2 kg=0.36
    stk_b_gel     | ゲル枕の折り銃床     | ゲル枕   | pb_stk_fold.1 #4f6474 #7b5f4a | 3500 | 2 | 肩当てに介護用品のゲルを仕込んだ改造品。長い撃ち合いの翌朝に差が出る。 | rec=-11 han=-3 kg=0.48
    stk_b_wood    | 山番の合板銃床       | 合板     | pb_stk_wood.0 #9a5f34 #4d5557 | 1500 | 2 | 折れない代わりに狂わない積層合板。山の見回りが三十年使った艶がある。 | rec=-7 stl=+5 han=-5 kg=0.7
    stk_b_belt    | 肩当て板付き軽機銃床 | 肩当て板 | pb_stk_fold.3 #59664f | 6400 | 3 | 跳ね上げ式の鉄板を肩に載せて撃つ。弾帯一本ぶん、銃口が落ち着いている。 | rec=-14 stl=+8 han=-8 mov=-3 kg=1.1
    stk_b_ribs    | 削り出し骨組み銃床   | 骨組み   | pb_stk_skel.0 #7d8a92 #343a3a | 8200 | 3 | アルミの塊から骨だけを残した銃床。削りくずのほうが重かったと工員は言う。 | han=+10 rec=-8 stl=-3 kg=0.3
    stk_b_heron   | 調整式の鳥打ち銃床   | 調整式   | pb_stk_prec.1 #8a7a55 #30383a | 18500 | 4 | 渡り鳥の観測所から出た長距離用。折りたためて、開くたび同じ高さに頬が戻る。 | acc=+14 stl=+12 rec=-10 han=-6 kg=0.72
    stk_b_titan   | チタン折り銃床「海鳥」 | 海鳥       | pb_stk_skel.2 #9b9488 #35302c *bird | 36000 | 5 | 黒崎の溶接工が最後に手がけた二本骨。紙のように軽く、蹴りだけを吸う。 | rec=-22 han=+14 stl=+7 kg=0.26 acc=-3

    // ---- stocks: C bolt-action chassis, partly full length
    @ slot=stk fits=C 3x1 kg=1.1
    stk_c_drill   | 教練銃のおさがり銃床 | おさがり | pb_stk_wood.0 #6e4028 #7c8789 *17 | 520 | 1 | 学校の教練に使われた銃床。名札の跡と、十七番の焼き印が残る。 | rec=-5 stl=+3 han=-3 2x1 kg=0.9
    stk_c_hunter  | 猟師の胡桃銃床       | 胡桃     | pb_stk_chas.0 #8a5833 | 1300 | 1 | 先端に黒檀をあしらった昔ながらの猟銃床。雨の日は木がふくらんで狙いがずれる。 | rec=-7 han=+3 acc=-2 kg=1.0
    stk_c_leather | 革巻き頬当て銃床     | 革巻き   | pb_stk_wood.3 #7d4c2e | 2300 | 2 | 頬の当たる所に革を編み上げてある。前の持ち主の頬の形がもう付いている。 | acc=+6 stl=+4 han=-3 2x1 kg=0.95
    stk_c_poly    | 樹脂の全長銃床       | 全長     | pb_stk_chas.3 #6d7a5c #4d5848 | 3100 | 2 | 塩にも雨にも狂わない海辺向けの銃床。頬当ては帯で締めて高さを決める。 | acc=+7 rel=+4 han=-4 kg=1.05
    stk_c_lamin   | 積層材の親指穴銃床   | 親指穴   | pb_stk_chas.2 #a6713f #4f6a5c | 8400 | 3 | 色違いの薄板を五十枚重ねて削ったもの。穴に親指を通すと手首が自然に決まる。 | acc=+11 rec=-9 han=-6 kg=1.2
    stk_c_inlay   | 真鍮象眼の鶴銃床     | 鶴       | pb_stk_chas.0 #5a3324 #c79a4a *crane | 9800 | 3 | 網元の家に掛かっていた一丁から外した銃床。鶴の象眼は指で触れると少し温かい。 | rec=-12 stl=+8 han=-4 kg=1.15
    stk_c_brake   | 折り曲げ式の機関床   | 機関床   | pb_stk_prec.2 #7e8a7a #30383a | 10500 | 3 | 狙撃銃を半分にたためる金属床。鞄に入る長さになるので検問で重宝された。 | han=+13 acc=+5 rec=-4 2x1 kg=0.98 stl=-5
    stk_c_alloy   | 軽合金の一体銃座     | 一体銃座 | pb_stk_chas.1 #a4936c #343a3a | 24500 | 4 | 銃身がどこにも触れないよう、機関部をねじ二本で抱える。整備士の自信作。 | acc=+18 rec=-12 stl=+8 han=-10 kg=1.5
    stk_c_tower   | 灯台守の長距離銃座   | 灯台守   | pb_stk_chas.1 #5b7382 #6b4a34 *tower | 58000 | 5 | 沖の灯台から一発も外さなかった男の銃座。頬当ての革だけが擦り切れている。 | acc=+26 stl=+18 rec=-15 han=-12 kg=1.6

    // ---- stocks: D shotguns
    @ slot=stk fits=D 2x1 kg=0.6
    stk_d_hollow  | 中空の樹脂銃床       | 中空     | pb_stk_shot.0 #5b6468 | 420 | 1 | 振ると中で何かが鳴る。前の持ち主が乾電池を隠していたらしい。 | rec=-3 han=+4 stl=-2 kg=0.42
    stk_d_club    | 猟友会の木製銃床     | 猟友会   | pb_stk_wood.0 #a67a48 *paw | 980 | 1 | 犬の足跡の印が入った会員用。重さがそのまま反動の逃げ場になる。 | rec=-7 stl=+3 han=-5 kg=0.8
    stk_d_grip    | 握り付き散弾銃床     | 握り付き | pb_stk_shot.1 #4d5848 | 1900 | 2 | 小銃と同じ握り方ができる銃床。片手で扉を開ける者はみなこれを選ぶ。 | rec=-6 mov=+6 han=-3 kg=0.66
    stk_d_shells  | 弾差し付き銃床       | 弾差し   | pb_stk_shot.2 #7b6a4c #a6402f | 2900 | 2 | 頬の横に四発を差しておける布巻き。次の弾がいつも手の届く所にある。 | rld=+11 rec=-3 han=-4 kg=0.72
    stk_d_bird    | 鳥頭の短握り         | 鳥頭     | pb_stk_bird #7d4c2e | 1400 | 2 | 銃床を落として、曲がった握りだけを残したもの。鞄には入るが、手首が泣く。 | han=+16 mov=+5 rec=+12 acc=-4 1x1 kg=0.3
    stk_d_folder  | 上折れの板金銃床     | 上折れ   | pb_stk_fold.2 #54687a #2f3535 | 1700 | 2 | 港の巡視艇に備えてあった折り銃床。青い塗装の下から赤さびが顔を出す。 | han=+9 rec=-3 stl=-3 kg=0.62
    stk_d_walnut  | 高頬の胡桃銃床       | 高頬     | pb_stk_wood.2 #7a4a2b #b8923e | 5400 | 3 | 頬の線を一段高く削った皿撃ち用。落ちる皿も逃げる影も、銃が勝手に追う。 | mov=+12 stl=+7 han=-4 kg=0.9
    stk_d_damper  | 二段ばねの緩衝銃床   | 緩衝     | pb_stk_shot.3 #5f6d72 *bolt | 9200 | 3 | 肩当ての手前で太いばねが縮む。十発続けて撃った後でも箸が持てる。 | rec=-18 han=-5 kg=0.95
    stk_d_trap    | 無冠の選手の骨銃床   | 無冠     | pb_stk_skel.0 #41697f #b8923e *star | 16800 | 4 | 三年続けて二位だった選手の特注品。青い骨組みに金の頬当て、星は自分で彫った。 | stl=+17 mov=+12 rec=-9 han=-4 kg=0.7

    // ---- stocks: E submachine guns
    @ slot=stk fits=E 2x1 kg=0.3
    stk_e_wire    | 針金銃床             | 針金     | pb_stk_wire.0 #87928f | 340 | 1 | 太い針金を曲げただけの肩当て。袖に引っかかるが、ないよりは当たる。 | rec=-4 stl=+2 han=-2 kg=0.18
    stk_e_plate   | 打ち抜き板の肩当て   | 打ち抜き | pb_stk_wire.3 #6a7466 | 620 | 1 | 製缶工場の型で抜いた鉄板の銃床。五つの穴は軽くするためで、飾りではない。 | rec=-6 han=-3 kg=0.32
    stk_e_foam    | 発泡管巻きの折り銃床 | 管巻き   | pb_stk_wire.2 #7c8789 #3f4a4c | 850 | 1 | 冷たい鉄の棒に水道管の保温材を巻いてある。見栄えは悪いが、冬の頬には優しい。 | rec=-5 acc=+3 han=-3 kg=0.24
    stk_e_rods    | 引き出し式の二本棒   | 二本棒   | pb_stk_wire.1 #8a9494 | 1500 | 2 | 引けば伸び、押せば銃の中に隠れる。狭い船内を行く者の定番。 | han=+8 rec=-3 kg=0.26 stl=-2
    stk_e_short   | 差し込み式の短銃床   | 差し込み | pb_stk_slide.1 #4b6a73 | 2200 | 2 | ねじ一本で付け替えられる樹脂の短い銃床。工具を持たない者にはありがたい。 | rec=-8 mov=+3 han=-3 kg=0.24
    stk_e_ship    | 船倉番の木銃床       | 船倉番   | pb_stk_wood.1 #6e4a30 #7c8789 | 2700 | 2 | 貨物船の船倉番が自分で削った握り付きの銃床。底に航海の数だけ刻みがある。 | rec=-9 stl=+6 han=-6 kg=0.55
    stk_e_gum     | ゴム枕の引き出し銃床 | ゴム枕   | pb_stk_wire.1 #a08a5c #8a4a38 | 4800 | 3 | 霧浜ゴムが防舷材の余りで作った厚い枕付き。連射しても頬から離れない。 | rec=-13 stl=+7 han=-3 kg=0.38
    stk_e_wedge   | くさび形の樹脂銃床   | くさび形 | pb_stk_fixed.2 #767f6a #5f4a38 | 4300 | 3 | 走りながら肩に入れやすいよう斜めに落としてある。角を曲がるたび差が付く。 | mov=+13 han=+4 acc=-3 kg=0.28
    stk_e_carbon  | 炭素繊維の一本肩当て | 炭素     | pb_stk_skel.1 #4a5254 #9a4438 *wave | 13800 | 4 | 競技艇の櫂と同じ工場で焼いた芯が通る。持っているのを忘れる軽さ。 | han=+16 mov=+10 rec=-7 stl=-4 kg=0.12

    // ---- grips for pistols
    @ slot=grp fits=hand kg=0.06
    grp_h_check   | 網目彫りの樹脂板     | 網目板   | pb_grp_panel.0 #59646a | 300 | 1 | 割れた純正品の代わりに出回る握り板。網目に入った泥は歯ブラシで落とす。 | stl=+4 han=-1
    grp_h_rubber  | 指溝のゴムカバー     | 指溝     | pb_grp_sleeve.0 #4c5557 | 350 | 1 | 握りにかぶせる筒状のゴム。指の太さが合えば当たりで、合わなければはずれ。 | rec=-4 han=-2
    grp_h_tape    | 滑り止めの綿布巻き   | 布巻き   | pb_grp_sleeve.2 #b3a481 | 320 | 1 | 野球のバットと同じ巻き方で締めた綿の布。汗も血もよく吸うから、替えどきは匂いでわかる。 | rec=-3 stl=+3 han=-1 kg=0.03
    grp_h_walnut  | 胡桃材の握り板       | 胡桃板   | pb_grp_panel.1 #8a5833 #b8923e | 700 | 1 | 家具職人が端材で作っていた一組。菱形の真鍮がそっと手のひらに触れる。 | rec=-3 stl=+3 han=-1 kg=0.07
    grp_h_alloy   | 軽合金の細身板       | 細身板   | pb_grp_panel.0 #93a0a6 #343a3a | 1700 | 2 | 薄く削って握りを一回り細くする板。小さな手の客によく出る。 | han=+7 rec=+2 kg=0.05
    grp_h_hex     | 六角目のゴムカバー   | 六角目   | pb_grp_sleeve.1 #6b7560 | 1500 | 2 | ぬれた手でも滑らない六角の凹凸。漁協の売店で包丁用に売っていた柄がもと。 | rec=-6 stl=+3 han=-2
    grp_h_round   | 丸底の一体握り       | 丸底     | pb_grp_mono.0 #8a4f2e | 1600 | 2 | 回転式に似合う丸い木の握り。上着の裏地に引っかからない形をしている。 | han=+8 stl=-2 kg=0.1
    grp_h_glass   | 積層ガラスの波目板   | 波目     | pb_grp_panel.3 #41697f #b9b7a4 | 2800 | 2 | ガラス布を樹脂で固め、斜めに削って地層を出した板。海水につけても膨らまない。 | rec=-7 stl=+4 kg=0.06 han=-2
    grp_h_flare   | 裾広がりの握り筒     | 裾広がり | pb_grp_sleeve.3 #59646a #9a7a3c | 4400 | 3 | 底が漏斗のように開いていて、暗がりでも弾倉が迷わず入る。 | rld=+13 rec=-3 han=-3 kg=0.12
    grp_h_range   | 射的場の棚付き握り   | 棚付き   | pb_grp_mono.1 #a6713f | 7600 | 3 | 手首を載せる棚が付いた標的用。据わりはよいが、普通の革袋には収まらない。 | acc=+10 rec=-9 han=-8 kg=0.18
    grp_h_crane   | 鶴紋の握り板         | 鶴紋     | pb_grp_panel.2 #3a4a52 #c79a4a *crane | 5200 | 3 | 港の旧家が船長に贈った拳銃の板。鶴の輪郭に親指を置くと、不思議と震えが止まる。 | stl=+12 acc=+4 rec=-3 kg=0.08 han=-2
    grp_h_ray     | エイ革の締め巻き     | エイ革   | pb_grp_sleeve.2 #7e8f93 #384245 *wave | 11800 | 4 | 刀の柄に使う本物のエイ革を細く裂いて巻いたもの。ぬれるほど手に吸い付く。 | rec=-15 stl=+12 han=-3 kg=0.05
    grp_h_pearl   | 白蝶貝の握り板       | 白蝶貝   | pb_grp_panel.2 #d3cdbb #8a9a94 *moon | 14500 | 4 | 月の紋を抜いた白蝶貝。見た目ばかりと思うなかれ、指が迷わず同じ所に収まる。 | han=+17 stl=+9 rec=+4 kg=0.07
    grp_h_cast    | 型取り握り「手形」   | 手形     | pb_grp_mono.1 #4a5a55 #c79a4a *paw | 29000 | 5 | 義肢職人が手のひらの型を取って仕上げた握り。他人の手なのに、なぜか合う。 | rec=-22 acc=+14 stl=+10 han=-5 kg=0.16

    // ---- foregrips for long guns
    @ slot=grp fits=long kg=0.12
    grp_v_plain   | 樹脂の縦握り         | 縦握り   | pb_grp_vert.0 #59646a | 420 | 1 | どの銃にも付く筒形の前握り。ふたを開けると湿気たマッチが三本入っていた。 | rec=-5 han=-3
    grp_v_broom   | 段付きの丸棒握り     | 丸棒     | pb_grp_vert.2 #6d7a5c | 560 | 1 | 手すりの部品を切って作った握り。段に指を掛ければ手袋でも滑らない。 | rec=-4 stl=+3 han=-3 kg=0.16
    grp_v_oar     | 櫂の柄の前握り       | 櫂の柄   | pb_grp_vert.5 #8a5833 #c7a76a | 680 | 1 | 折れた櫂を詰めて麻ひもを巻いたもの。渡し船の爺さんの店で売っている。 | rec=-6 han=-4 kg=0.18
    grp_a_magnolia | 朴の木の斜め握り    | 朴の木   | pb_grp_angle.0 #b0935f #4d5557 | 720 | 1 | まな板職人の作った斜めの前握り。軽い木だが、ぬれると少し匂う。 | han=+4 rec=-2 acc=-1 kg=0.09
    grp_s_fin     | 背びれ形の指止め     | 背びれ   | pb_grp_stop.0 #59646a | 340 | 1 | 銃を引き付けるための小さな突起。手探りで握る場所がわかれば十分という者へ。 | han=+4 stl=-1 kg=0.04
    grp_p_issue   | 官給の小銃握把       | 官給     | pb_grp_pist.0 #5e6545 | 420 | 1 | 倉庫に箱ごと積まれていた純正の握把。取扱説明の小さな紙がまだ付いている。 | rec=-3 han=+2 kg=0.09
    grp_b_light   | 組み立て二脚         | 組み立て | pb_grp_bipod.0 #7c8789 | 1300 | 1 | 三脚から足を一本外したような軽い二脚。伏せれば当たる、立てば邪魔。 | stl=+8 acc=+3 han=-6 2x1 kg=0.32
    grp_w_rubber  | 溝ふさぎのゴム板     | ゴム板   | pb_grp_wrap.0 #69746c | 300 | 1 | 使わない溝を埋める二枚組のゴム。指の皮がむけなくなる、それだけで買う価値はある。 | stl=+3 kg=0.08
    grp_w_cord    | 組みひもの一巻き     | 組みひも | pb_grp_wrap.2 #8a5a3a #a4936c | 520 | 1 | 銃の前を巻いて滑りを止める組みひも。困ったときは四メートルの綱にもなる。 | rec=-3 stl=+3 han=-1 kg=0.06
    grp_v_waist   | くびれた縦握り       | くびれ   | pb_grp_vert.1 #8c7655 #4d4536 | 1700 | 2 | 真ん中のくびれに指が落ち着く。背の高い客より、手の小さな客に受ける。 | rec=-8 han=-3
    grp_v_stub    | 短い樹脂の前握り     | 短握り   | pb_grp_vert.4 #6b7560 | 1400 | 2 | 縦握りを半分に切った長さ。伏せ撃ちで地面につかえないのがいい。 | rec=-5 han=+4 stl=-2 kg=0.08
    grp_a_wedge   | くさび形の斜め握り   | くさび   | pb_grp_angle.0 #5a6b73 | 1500 | 2 | 腕を伸ばした先に自然な角度で手が収まる。銃口が左右に振れにくい。 | stl=+8 rec=-3 han=-2 kg=0.11
    grp_a_low     | 低背の斜め握り       | 低背     | pb_grp_angle.2 #8a7a55 | 2100 | 2 | 高さ二センチの薄い前握り。背負い袋から出すときに何にも引っかからない。 | han=+7 mov=+3 rec=+1 kg=0.07
    grp_s_teeth   | 牙付きの当て止め     | 牙付き   | pb_grp_stop.1 #7c8789 #3b4344 | 2400 | 2 | 窓枠や手すりに牙を掛けて銃を押し付ける。塗装の傷は気にしないこと。 | stl=+9 rec=-4 han=-4 kg=0.14
    grp_s_pair    | 二駒の指止め         | 二駒     | pb_grp_stop.2 #59646a #8c7655 | 1600 | 2 | 前後の駒の間に手を挟む仕組み。間隔は好みで、正解は誰も教えてくれない。 | mov=+6 han=+2 stl=-2 kg=0.07
    grp_p_steep   | 立ち気味の小銃握把   | 立ち気味 | pb_grp_pist.1 #8c7655 #5b4d38 | 1900 | 2 | 角度を起こした握把。短い銃床と合わせると手首が楽になる。 | mov=+6 rec=-3 acc=-1 kg=0.09
    grp_p_sand    | 砂目ゴムの小銃握把   | 砂目     | pb_grp_pist.0 #41616b | 2200 | 2 | 本物の砂を混ぜて焼いたゴム。手袋の手のひらが先にすり減る。 | rec=-7 stl=+3 han=-1 kg=0.1
    grp_b_notch   | 五段切り欠きの二脚   | 五段     | pb_grp_bipod.1 #6d7a5c | 3300 | 2 | 脚の穴で高さが五段に決まる。海沿いの砂地では一段沈むのを見込んでおく。 | stl=+13 acc=+5 han=-8 2x1 kg=0.42
    grp_b_fold    | 前たたみの二脚       | 前たたみ | pb_grp_bipodf #7c8789 | 3900 | 2 | 使わないときは銃身に沿って前へ倒れる。歩いてもかちゃかちゃ鳴らない。 | stl=+10 acc=+4 han=-4 2x1 kg=0.38
    grp_b_birch   | 脚入りの樺の前握り   | 樺       | pb_grp_pod.1 #a67a48 | 2900 | 2 | 樺の握りの底から短い脚が二本出る。釣り具屋が竿掛けの金具を流用した品。 | stl=+8 rec=-3 han=-5 kg=0.24
    grp_f_hinge   | 折りたたみ前握り     | 折り前   | pb_grp_fold.0 #59646a | 2700 | 2 | 赤い爪を引くと前へ倒れる。伏せるとき、狭い所を抜けるときに効く。 | rec=-6 han=+3 rel=-2 kg=0.15
    grp_w_lace    | 革の編み上げ巻き     | 編み上げ | pb_grp_wrap.1 #7a4a33 | 1300 | 2 | 靴の修理屋が作る前手用の革巻き。熱い銃身から左手を守ってくれる。 | stl=+7 han=-2 kg=0.1
    grp_v_bone    | 骨抜きの縦握り       | 骨抜き   | pb_grp_vert.3 #93a0a6 #9a4438 | 4600 | 3 | 肉をすっかり落とした軽合金の握り。向こう側が見えるのに、体重をかけても平気だ。 | rec=-9 han=+6 stl=-2 kg=0.07
    grp_v_damp    | 防振ゴム芯の縦握り   | 防振     | pb_grp_vert.1 #4b6a73 #9a7a3c | 6100 | 3 | 芯に船の機関台と同じ防振ゴムが入っている。連射の唸りが腕に来ない。 | rec=-15 han=-5 kg=0.2
    grp_a_loop    | 環付きの斜め握り     | 環付き   | pb_grp_angle.1 #6d7a5c | 4300 | 3 | 指を通せる環の付いた斜めの握り。走る間も銃が手から離れない。 | mov=+12 rec=-4 han=-3 kg=0.12
    grp_s_alloy   | 軽合金のサバの背びれ | サバひれ   | pb_grp_stop.0 #93a0a6 #41697f *fish | 5600 | 3 | 魚の刻印が入った削り出しの指止め。爪ほどの部品が、構えの速さを変える。 | han=+13 stl=+3 kg=0.03 rec=+2
    grp_p_bone    | 骨組みの小銃握把     | 骨握把   | pb_grp_pist.2 #93a0a6 | 4800 | 3 | 穴だらけの軽合金の握把。風が通るので手のひらに汗をかかない。 | han=+9 mov=+4 rec=+2 kg=0.06
    grp_b_heavy   | 軽機用の太脚二脚     | 太脚     | pb_grp_bipod.2 #59664f | 7800 | 3 | 伸縮する太い脚とゴムの足。弾帯を撃ち切っても、狙いは同じ窓にある。 | stl=+18 rec=-10 han=-12 2x1 kg=0.8
    grp_b_pod     | 脚入りの縦握り       | 脚入り   | pb_grp_pod.0 #8c7655 #343a3a | 7400 | 3 | 底のボタンで脚が飛び出す前握り。静かな部屋ではばねの音が意外に響く。 | rec=-7 stl=+10 han=-4 kg=0.26
    grp_w_heat    | 耐火布の前手当て     | 耐火     | pb_grp_wrap.0 #a08a5c #7a3a30 *flame | 3800 | 3 | 製油所の断熱板を切り出した当て板。連射で焼けた銃身の横でも指を置ける。 | stl=+9 rel=+6 han=-3 kg=0.12
    grp_v_shaved  | 削り出しの短握り     | 削り出し | pb_grp_vert.4 #a79a78 #41525a *gear | 12800 | 4 | 潮見精機の昼休みに一本ずつ削られた短い握り。刃物の跡がそのまま滑り止めになる。 | rec=-13 han=+9 stl=+3 kg=0.09 acc=-2
    grp_p_marks   | 射手の胡桃握把       | 射手把   | pb_grp_pist.3 #7a4a2b | 13500 | 4 | 手首の棚まで一木で彫った長距離用の握把。引き金まで指が勝手にまっすぐ進む。 | acc=+14 rec=-8 stl=+5 han=-6 kg=0.17
    grp_b_titan   | チタンの切り欠き二脚 | チタン脚 | pb_grp_bipod.1 #a89c84 #7a3a30 | 22500 | 4 | 鋼の半分の重さで同じだけ踏ん張る脚。折れた船の計器台から作られた。 | stl=+20 acc=+9 han=-5 2x1 kg=0.24
    grp_f_tee     | 倒れ止め付きの折り握り | 倒れ止め | pb_grp_fold.1 #6d7a5c #b8923e | 14500 | 4 | 三つの角度で止まる前握り。立てて撃ち、寝かせて走り、途中で壁に掛ける。 | rec=-13 mov=+8 han=+5 rel=-3 kg=0.18
    grp_a_carbon  | 炭素繊維の環握り     | 炭素環   | pb_grp_angle.1 #3f484a #9a4438 *wave | 31000 | 5 | 競技艇の船体を焼いた窯の最後の仕事。手を添えるだけで銃口が水平に戻る。 | mov=+22 rec=-16 stl=+10 rel=-3 kg=0.05
    grp_p_seiki   | 潮見精機の可動握把   | 可動     | pb_grp_pist.1 #45606b #b8923e *gear | 34000 | 5 | 角度、長さ、幅を隠しねじで変えられる握把。試作の三個のうち、残った一つ。 | acc=+17 rec=-18 stl=+11 han=-3 kg=0.13

    // ---- barrels: pistols
    @ slot=brl fits=hnd 1x1 kg=0.12
    brl_hnd_spare | ハウンドの交換銃身   | 交換     | pb_brl_pis.0 #6d7a7e | 420 | 1 | 未使用の予備銃身。油紙の日付は封鎖のちょうど一週間前になっている。 | acc=+4 rel=+3 rng=-1
    brl_hnd_long  | ハウンド用の長銃身   | 長身     | pb_brl_pis.1 #8c9698 #b8923e | 2200 | 2 | 遊底から指二本ぶん飛び出す長さ。弾は伸びるが、革袋の底に当たる。 | rng=+10 acc=+4 han=-5 2x1 kg=0.17
    brl_hnd_port  | ハウンドの逃がし穴銃身 | 逃がし穴 | pb_brl_pis.2 #94805a | 5900 | 3 | 上に向いた三つの穴が跳ね上がりを抑える。暗い所では自分の目もくらむ。 | rec=-15 acc=+3 noi=+6 rng=-3 kg=0.11
    @ slot=brl fits=gul 1x1 kg=0.11
    brl_gul_screw | カモメのねじ切り銃身 | ねじ切り | pb_brl_pis.1 #44687e #c79a4a | 1700 | 2 | 先端に細かなねじが切ってある。筒を付けない日でも、その分だけ弾が落ち着く。 | acc=+6 rng=+3 han=-3
    brl_gul_octa  | カモメの八角銃身     | 八角     | pb_brl_pis.3 #a88652 #d1c49a | 11500 | 4 | 時計職人が手やすりで面を出した八角形。窒化の金色が海辺の光によく映える。 | acc=+16 rng=+9 han=-4 2x1 kg=0.2

    // ---- barrels: submachine guns
    @ slot=brl fits=wsp 2x1 kg=0.4
    brl_wsp_cut   | ワスプの寸切り銃身   | 寸切り   | pb_brl_smg.0 #6b7577 | 700 | 1 | 金のこで切って先を丸めただけの短い銃身。壁の角をかわすには都合がいい。 | han=+7 rng=-6 noi=+4 kg=0.28
    brl_wsp_shroud | ワスプの穴あき被筒  | 穴あき   | pb_brl_smg.1 #5e6545 | 2500 | 2 | 放熱穴の開いた筒が銃身を覆う。素手でつかんでもやけどをしない。 | rel=+7 stl=+5 han=-3 kg=0.52
    brl_wsp_fins  | ワスプの放熱ひだ銃身 | 放熱ひだ | pb_brl_smg.3 #7c888b | 5700 | 3 | 二輪車のエンジンのようなひだを切った銃身。長い連射でも弾が散りにくい。 | stl=+12 acc=+7 han=-6 kg=0.7
    @ slot=brl fits=trn 2x1 kg=0.6
    brl_trn_fresh | 詰め直しの消音銃身   | 詰め直し | pb_brl_smg.2 #59646a #8c7655 | 2800 | 2 | 筒の中の詰め物を新しくしたもの。古い銃身と並べて撃つと、抜けた音がよくわかる。 | noi=-10 rel=+3 rng=-3
    brl_trn_deep  | 深夜便の消音銃身     | 深夜便   | pb_brl_smg.2 #3e5966 #8fa9a4 *moon | 15500 | 4 | 夜の荷だけを運んだ運び屋の特注品。遊底の音のほうが大きく聞こえる。 | noi=-26 acc=+6 han=-7 kg=0.82
    @ slot=brl fits=tob 2x1 kg=0.38
    brl_tob_std   | トビウオの替え銃身   | 替え     | pb_brl_smg.0 #5b6a74 #b8923e | 850 | 1 | 青く焼き入れた標準の長さ。銃身が鳴くようになったら替えどきだ。 | acc=+5 rel=+2 han=-1
    brl_tob_long  | トビウオの長被筒銃身 | 長被筒   | pb_brl_smg.1 #54687a | 2300 | 2 | 被筒の先から遠くの甲板まで届くよう伸ばした銃身。はしごの上では長さを持て余す。 | rng=+11 acc=+3 han=-6 kg=0.55
    brl_tob_wing  | トビウオの胸びれ銃身 | 胸びれ   | pb_brl_smg.3 #a08a5c #41697f *fish | 5200 | 3 | 薄いひだを胸びれに見立てた軽合金の銃身。よく冷え、よく回り、銃口が軽い。 | mov=+12 stl=+5 rng=-4 kg=0.34

    // ---- barrels: shotguns
    @ slot=brl fits=mul 2x1 kg=0.8
    brl_mul_sawn  | ミュールの切り詰め銃身 | 切り詰め | pb_brl_sg.0 #6b7577 | 620 | 1 | やすりの跡が残る短い散弾銃身。隣の部屋までなら、これで困ることはない。 | han=+9 rng=-9 noi=+4 kg=0.6
    brl_mul_rib   | ミュールの鳥撃ち銃身 | 鳥撃ち   | pb_brl_sg.1 #59646a | 2700 | 2 | 上に照準の橋を渡した長銃身。渡り鳥の季節が来ても、今は空を撃つ者がいない。 | rng=+12 mov=+5 han=-8 3x1 kg=1.1
    brl_mul_guard | ミュールの遮熱板銃身 | 遮熱板   | pb_brl_sg.2 #59646a #6d7360 | 4900 | 3 | 火傷よけの板をかぶせた短銃身。撃って、戻して、また撃つ者のためにある。 | stl=+12 rpm=+5 rng=-5 kg=0.95
    @ slot=brl fits=cor 3x1 kg=1.0
    brl_cor_plain | ウミウの標準銃身     | 標準     | pb_brl_sg.0 #54687a #4d5848 | 1100 | 1 | 巡視艇の武器庫にあった青黒い長銃身。照星の真鍮だけが磨かれている。 | rng=+6 acc=+2 han=-4
    brl_cor_choke | ウミウの絞り付き銃身 | 絞り     | pb_brl_sg.3 #6b7577 #9a7a3c | 3900 | 2 | 先端の輪を回すと散り方が変わる。遠くの一人か、近くの三人か。 | acc=+13 rng=+4 han=-6
    brl_cor_match | ウミウの皿撃ち銃身   | 皿撃ち   | pb_brl_sg.1 #8c7a5a #4d5848 *star | 16500 | 4 | 皿撃ちの名手が潮風から二十年守った銃身。照準の橋に髪の毛ほどのゆがみもない。 | acc=+14 rng=+15 mov=+6 han=-9 kg=1.15

    // ---- barrels: rifles
    @ slot=brl fits=kes 2x1 kg=0.65
    brl_kes_issue | ケストレルの官給銃身 | 官給     | pb_brl_rif.4 #59646a | 720 | 1 | 照星の塔が付いた支給品。削れた刻印は、数字の八か三かもう読めない。 | acc=+3 rel=+4 han=-2
    brl_kes_short | ケストレルの短銃身   | 短い     | pb_brl_rif.0 #6b7577 | 1300 | 1 | 車から降りて撃つ者のために詰めた銃身。火と音は人一倍大きい。 | han=+9 rng=-8 noi=+5 kg=0.48
    brl_kes_heavy | ケストレルの重銃身   | 重い     | pb_brl_rif.1 #7c888b | 5400 | 3 | 肉厚の棒のような銃身。長く撃っても狙いが逃げず、長く歩くと腕が逃げる。 | acc=+11 stl=+8 han=-9 3x1 kg=1.25
    brl_kes_carbon | 炭素巻き銃身「羽」  | 羽       | pb_brl_rif.3 #41494b #a89c84 | 43000 | 5 | 薄い鋼に炭素の糸を巻いた銃身。羽の名のとおり、持ち上げた腕がつい上がりすぎる。 | acc=+18 rng=+14 han=+9 rel=-4 3x1 kg=0.5
    @ slot=brl fits=kum 2x1 kg=0.7
    brl_kum_old   | クマタカの払い下げ銃身 | 払い下げ | pb_brl_rif.4 #6b6f54 #4d5557 | 640 | 1 | 山岳隊の倉庫から出た銃身。溝は浅くなったが、さびひとつない手入れだ。 | rel=+5 acc=+2 rng=-2
    brl_kum_short | クマタカの猟師銃身   | 猟師     | pb_brl_rif.0 #6e5f4c #8c7655 | 2400 | 2 | やぶの中で振り回せる長さにそろえた銃身。褐色の仕上げは手製の薬液による。 | han=+8 mov=+4 rng=-5 kg=0.52
    brl_kum_flute | クマタカの溝彫り銃身 | 溝彫り   | pb_brl_rif.2 #7c888b #8c7655 | 7100 | 3 | 縦の溝が重さを削り、熱を逃がす。雨だれが溝を伝って落ちるのも悪くない。 | acc=+10 rng=+7 han=-4 kg=0.8
    @ slot=brl fits=vul 2x1 kg=0.85
    brl_vul_block | ヴァルチャーの太銃身 | 太い     | pb_brl_rif.1 #59664f #7c8789 | 2700 | 2 | 7.62mm弾の熱に耐える厚肉の短銃身。床に落とすと床のほうが欠ける。 | stl=+8 rel=+4 han=-5 kg=1.05
    brl_vul_long  | ヴァルチャーの長溝銃身 | 長溝   | pb_brl_rif.2 #54687a #4d5557 | 8300 | 3 | 八百メートルの防波堤を端から端まで届かせるために作られた長い銃身。 | rng=+15 acc=+7 han=-8 3x1 kg=1.3
    brl_vul_shot  | ヴァルチャーの打ち目銃身 | 打ち目 | pb_brl_rif.5 #8d8672 #59646a | 19500 | 4 | 小さな丸いくぼみを打って震えを殺した銃身。黒崎の鍛造工は理屈を語らない。 | acc=+17 stl=+11 rng=+4 han=-6 kg=0.95
    @ slot=brl fits=yad 2x1 kg=0.7
    brl_yad_std   | ヤドカリの直し銃身   | 直し     | pb_brl_rif.0 #8a7a55 #59646a *crab | 1900 | 2 | 曲がりを木づちで直して蟹の印を打った再生品。印がある限り、まっすぐだと信じられる。 | acc=+5 rng=+4 han=-2
    brl_yad_heavy | ヤドカリの厚殻銃身   | 厚殻     | pb_brl_rif.1 #8a5a48 #59646a | 5600 | 3 | 銃の中にすっぽり隠れる厚い銃身。重さが後ろに寄るので意外と振りやすい。 | stl=+13 acc=+6 rng=-3 kg=0.98

    // ---- barrels: marksman rifles
    @ slot=brl fits=she 3x1 kg=1.1
    brl_she_match | ミズナギの選別銃身   | 選別     | pb_brl_rif.1 #54687a #a89c84 | 3500 | 2 | 百本から選んだ一本、と札にはある。残りの九十九本がどこへ行ったかは書いていない。 | acc=+9 rng=+3 han=-5
    brl_she_stipple | ミズナギの星打ち銃身 | 星打ち | pb_brl_rif.5 #6b7f84 #4d5557 | 9200 | 3 | 一面のくぼみが熱と震えを散らす。夜、手でなぞると星図のようだ。 | acc=+12 stl=+8 han=-5 kg=1.0
    brl_she_carbon | ミズナギの炭素巻き銃身 | 炭素巻き | pb_brl_rif.3 #4f4a3c #4d5557 | 24500 | 4 | 海鳥の調査員が山道を登るために巻かせた軽い長銃身。風の日は少し銃口が泳ぐ。 | rng=+17 han=+8 acc=+7 stl=-5 kg=0.7
    @ slot=brl fits=her 3x1 kg=1.2
    brl_her_spare | ヘロンの予備長銃身   | 予備     | pb_brl_rif.0 #8a7f64 #59646a | 3700 | 2 | 専用の筒に入ったままの予備。筒のふたに、撃った数が鉛筆で「ゼロ」とある。 | rng=+9 acc=+4 han=-5
    brl_her_flute | ヘロンの水切り銃身   | 水切り   | pb_brl_rif.2 #a08a5c #59664f | 8900 | 3 | 溝の彫られた細長い銃身。霧の粒が溝を走って、銃口から滴になって落ちる。 | acc=+11 rng=+9 han=-6

    // ---- barrels: bolt-action rifles
    @ slot=brl fits=owl 3x1 kg=1.2
    brl_owl_hunt  | フクロウの猟用銃身   | 猟用     | pb_brl_sni.0 #59646a | 1600 | 1 | 先細りの昔ながらの銃身。一発目だけは、どんな高級品にも負けない。 | acc=+4 han=+3 stl=-2 kg=0.95
    brl_owl_twist | フクロウの渦溝銃身   | 渦溝     | pb_brl_sni.1 #8c9698 | 8600 | 3 | 貝殻のように巻く溝を彫った重銃身。飾りかと笑った男が、三日後に買いに来た。 | acc=+13 stl=+7 han=-7 kg=1.6
    brl_owl_octa  | 黒崎鍛造の八角銃身   | 黒崎     | pb_brl_sni.2 #6f6a72 #b8923e *hex | 48000 | 5 | 進水式の銀斧を打つ鍛冶が、一年かけて鍛えた八角。撃つと鐘のように長く鳴る。 | acc=+27 rng=+16 dmg=+4 han=-12 kg=1.9
    @ slot=brl fits=orc 3x1 kg=2.2
    brl_orc_std   | シャチの標準大銃身   | 大銃身   | pb_brl_sni.0 #54687a #9a7a3c | 4200 | 2 | 一人で担ぐにはためらう長さ。中をのぞくと、向こうの空が十円玉ほどに見える。 | rng=+8 acc=+5 han=-6
    brl_orc_ring  | シャチの鉄輪銃身     | 鉄輪     | pb_brl_sni.3 #4f5a5e #8d979a | 25500 | 4 | 鉄の輪で何重にも締め上げた肉厚の銃身。船の軸受けと同じ鋼が使われている。 | rng=+18 dmg=+5 acc=+8 han=-12 kg=3.2

    // ---- barrels: machine guns
    @ slot=brl fits=wal 3x1 kg=1.8
    brl_wal_swap  | セイウチの交換銃身   | 交換用   | pb_brl_lmg.0 #59646a | 1500 | 1 | 木の取っ手をつかんで数秒で入れ替える。取っ手の焦げ跡は、間に合わなかった証拠。 | rel=+6 stl=+2 han=-3
    brl_wal_fins  | セイウチのひだ付き銃身 | ひだ付き | pb_brl_lmg.1 #7c8b84 #4d5557 | 8600 | 3 | 暖房の放熱器を思わせるひだの列。冬は撃ち終えた銃を囲んで手をあぶる。 | stl=+14 rel=+8 han=-8 kg=2.3
    @ slot=brl fits=mam 3x1 kg=2.1
    brl_mam_std   | マンモスの軽量銃身   | 軽量     | pb_brl_lmg.0 #6d7a5c #343a3a | 4100 | 2 | 肉を一割落とした歩兵向けの銃身。それでもまだ、担いだ肩に跡が残る重さだ。 | han=+9 mov=+4 stl=-4 kg=1.7
    brl_mam_shell | 砲艇のマンモス銃身   | 砲艇     | pb_brl_lmg.2 #54687a #6e4a30 *anchor | 52000 | 5 | 沈んだ砲艇の銃座から引き揚げた被筒付き。海の底に一年いて、さびなかった。 | stl=+25 acc=+14 rel=+10 han=-13 kg=2.9

    // ---- internals
    @ slot=inr fits=pistol 1x1 kg=0.03
    inr_pis_spring | 強めの復座ばね      | 復座ばね | pb_inr_spring.0 #b8b39c | 420 | 1 | 一割強いばねと案内棒。遊底がきっぱり戻るが、引く指には少しこたえる。 | rel=+6 han=-2
    inr_pis_stop  | 大型の遊底止め       | 遊底止め | pb_inr_lever.2 #7c888b | 750 | 1 | 親指が必ず届くよう伸ばした遊底止め。手袋の季節になると値が上がる。 | rld=+7 rel=-2 kg=0.02
    inr_pis_light | 拳銃の軽い引き金     | 軽引き   | pb_inr_trig.1 #59646a #9a4438 | 1800 | 2 | まっすぐな赤い引き金。軽すぎて、前の持ち主は床に穴を一つ開けた。 | acc=+7 rpm=+3 rel=-3
    inr_pis_match | 拳銃の競技撃発一式   | 競技     | pb_inr_trig.2 #93a0a6 #c79a4a *star | 12500 | 4 | 鏡のように磨いた引き金と撃鉄。落ちる瞬間が、息を吐き終わる瞬間と重なる。 | acc=+16 stl=+10 rel=-4 kg=0.05
    @ slot=inr fits=smg 1x1 kg=0.12
    inr_smg_gum   | 防舷材の緩衝ゴム     | 緩衝ゴム | pb_inr_buf.2 #4c5557 | 620 | 1 | 桟橋の防舷材を丸く抜いて鉄板と重ねた緩衝材。撃つたびに港の匂いがする。 | rec=-5 rpm=-2 fits=smg,shotgun kg=0.06
    inr_smg_heavy | 重り入りの遊底       | 重遊底   | pb_inr_bolt.1 #596468 #b8923e *hex | 2200 | 2 | 鉛を詰めて鈍くした遊底。連射はゆったりするが、弾は同じ所に集まる。 | rec=-11 stl=+4 rpm=-9 2x1 kg=0.62
    inr_smg_twin  | 二重巻きの主ばね     | 二重巻き | pb_inr_spring.2 #b8b39c #b8693f | 2600 | 2 | 太いばねの中に細いばねが逆向きに入る。片方が折れても、もう片方が働く。 | rel=+9 rec=-2 han=-2 kg=0.05
    inr_smg_swift | 肉抜きの速い遊底     | 速遊底   | pb_inr_bolt.1 #9a9484 #59646a | 6200 | 3 | 裏側をくり抜いた遊底。弾倉が空になるまでの時間が、息ひとつぶん短くなる。 | rpm=+13 han=+3 rec=+6 rel=-4 2x1 kg=0.34
    inr_smg_twostage | 短機関銃の二段引き金 | 二段   | pb_inr_trig.0 #59664f #bcc3bf | 7600 | 3 | 軽く引けば一発、深く引けば連射。慌てている指でも使い分けられる。 | acc=+10 stl=+7 rpm=-3 kg=0.09
    @ slot=inr fits=shotgun 1x1 kg=0.08
    inr_sg_feed   | 長い送りばね         | 送りばね | pb_inr_spring.1 #a8b0ac | 780 | 1 | へたったばねの替え、二本組。最後の一発まできちんと上がってくる。 | rel=+5 rld=+3 kg=0.05
    inr_sg_claw   | 強化した抜き爪       | 抜き爪   | pb_inr_small.2 #8d979a | 2300 | 2 | 膨らんだ薬きょうを逃さずつかむ太い爪。湿気た弾を使う者ほど感謝する。 | rel=+10 rpm=-2 fits=shotgun,rifle kg=0.03
    inr_sg_knob   | 桟橋の係留玉ハンドル | 係留玉   | pb_inr_lever.1 #4b6a73 #b8923e *anchor | 5100 | 3 | 握りこぶし大の遊底ハンドル。凍えた手でも、一度でつかんで一度で引ける。 | rpm=+7 rld=+9 han=-4 kg=0.14
    inr_sg_match  | 皿撃ちの撃発一式     | 撃発 | pb_inr_trig.2 #a88652 #b9b7a4 *3 | 13800 | 4 | 引いてから鳴るまでの間を半分にした部品の組。動く的の少し先を狙わなくて済む。 | mov=+15 rpm=+8 rel=-3 kg=0.07
    @ slot=inr fits=rifle 1x1 kg=0.12
    inr_rif_pull  | 両側から引ける引き手 | 引き手   | pb_inr_lever.0 #69757a | 950 | 1 | 左右どちらの手でも引ける大きな翼付き。負い紐に引っかけるのも左右どちらでも。 | rld=+5 han=+2 rel=-1 fits=rifle,dmr kg=0.05
    inr_rif_quiet | 静音の編みばね       | 編みばね | pb_inr_spring.0 #b8693f #59664f | 2400 | 2 | 三本の線をより合わせたばね。頬の横で鳴っていた、あのびいんという音が消える。 | noi=-5 stl=+5 rpm=-2 fits=rifle,dmr kg=0.06
    inr_rif_buffer | 重い緩衝子          | 重緩衝   | pb_inr_buf.0 #7c888b *H | 1900 | 2 | 尻に入れる鉄の重り。反動が蹴りから押しに変わる。 | rec=-8 rpm=-4 kg=0.16
    inr_rif_drop  | 一体型の引き金箱     | 引き金箱 | pb_inr_trig.0 #54687a | 2100 | 2 | ピン二本で落とし込むだけの引き金一式。工具を持たない客にこそ勧めている。 | acc=+7 stl=+2 rel=-2
    inr_rif_oil   | 油圧の緩衝子         | 油圧     | pb_inr_buf.1 #41697f #343a3a | 8900 | 3 | 船の舵に使う小さな油圧筒の仲間。真冬の一発目だけ、少し動きが渋い。 | rec=-16 stl=+5 rel=-4 fits=rifle,lmg kg=0.2
    inr_rif_gold  | 窒化仕上げの遊底     | 窒化     | pb_inr_bolt.0 #b8923e #d1c49a | 7400 | 3 | 金色の硬い皮膜で覆われ、煤が布でひと拭きに落ちる。 | rel=+15 rpm=+3 kg=0.3 2x1 rec=+2
    inr_rif_light | 肉抜きの軽い遊底     | 軽遊底   | pb_inr_bolt.0 #8d979a #59646a *hole | 14800 | 4 | 四つの窓を開けて半分の軽さにした遊底。速く回るが、泥を一口でも食べると止まる。 | rpm=+15 rec=-7 rel=-8 2x1 kg=0.18
    @ slot=inr fits=dmr 1x1 kg=0.1
    inr_dmr_pin   | 軽い撃針             | 撃針     | pb_inr_small.1 #a8b0ac #59646a | 1600 | 2 | 落ちるのが早く、狙いを乱さない細い撃針。雷管の硬い弾では時々しくじる。 | acc=+6 stl=+3 rel=-3 fits=dmr,sniper kg=0.02
    inr_dmr_two   | 射手の二段引き金     | 射手引き | pb_inr_trig.1 #6d7a5c #bcc3bf *2 | 8700 | 3 | 一段目で息を止め、二段目で忘れる。壁の手応えがはっきりしている。 | acc=+13 stl=+5 rpm=-4
    inr_dmr_gas   | 調整ねじ付きガス止め | ガス止め | pb_inr_gas.0 #69757a | 5900 | 3 | ねじを一段締めるごとに反動がおとなしくなる。締めすぎれば銃が息をしなくなる。 | rec=-11 noi=-4 rel=-3 fits=dmr,rifle kg=0.15
    @ slot=inr fits=sniper 1x1 kg=0.1
    inr_sr_knob   | 丸玉の遊底ハンドル   | 丸玉     | pb_inr_lever.1 #7a3a30 #b9b7a4 | 820 | 1 | ビリヤードの玉を思わせる赤い握り玉。次の一発までの手つきが目に見えて速くなる。 | rpm=+5 rld=+3 acc=-1 kg=0.08
    inr_sr_polish | 磨き上げた槍形遊底   | 磨き     | pb_inr_bolt.2 #a8b0ac #41697f | 3200 | 2 | 寺の仏具師が磨いた遊底。目をつぶって動かすと、水の上を滑っているようだ。 | rpm=+9 rel=+3 kg=0.4 2x1 acc=-2
    inr_sr_frost  | 狙撃引き金「霜柱」   | 霜柱     | pb_inr_trig.3 #8fa3ad #c79a4a | 39000 | 5 | 踏めば崩れる霜柱のように、力をかけたことに気づく前に落ちる。引く重さは五十グラム。 | acc=+24 stl=+13 rel=-5 fits=sniper,dmr
    @ slot=inr fits=lmg 1x1 kg=0.3
    inr_lmg_piston | ガス棒と戻しばね    | ガス棒   | pb_inr_gas.1 #7c888b | 1200 | 1 | 煤で固まる前に替えるのが約束の消耗品。約束を守る者は長く撃てる。 | rel=+7 rpm=-1 fits=lmg,rifle
    inr_lmg_dial  | 三段の規整子         | 規整子   | pb_inr_gas.2 #6d7a5c | 3700 | 2 | 目盛りは小、中、大。きれいな日は小、泥の日は大、逃げる日は迷わず大。 | rel=+9 rpm=+4 rec=+3 kg=0.18
    inr_lmg_slide | 長軸の機関部         | 長軸     | pb_inr_bolt.3 #a08a5c #a8b0ac *gear | 16500 | 4 | 遊底からガス棒まで一本でつないだ重い塊。動きが滑らかで、弾帯が歌うように進む。 | rec=-14 rel=+12 rpm=-4 2x1 kg=0.9
    inr_master    | 名工の調整部品一式   | 名工     | pb_inr_small.0 #b3a98c #4a3140 *flower | 54000 | 5 | 布の上に並ぶ三つの部品。組む順番を書いた紙はなく、触れば手が覚えるとだけある。 | rel=+20 acc=+12 rpm=+6 fits=pistol,smg,shotgun,rifle kg=0.06 noi=+3
  `),

  ...table('throw', `
    // ---- fragmentation
    @ kind=frag rad=4 fuse=3.2 thr=11 dmg=100 pen=22 kg=0.4
    th_frag_tin   | 空き缶の手製弾       | 空き缶   | pb_th_frag.3 #9a8a5c #59664f | 850 | 1 | 桃の缶詰だったもの。いつ鳴るかは、作った者の気分しだい。 | rad=3 fuse=4.6 thr=9 dmg=80 pen=10 kg=0.55
    th_frag_egg   | 卵形の手榴弾         | 卵形     | pb_th_frag.0 #5e6545 #c79a4a *M | 1900 | 2 | 守備隊の標準品。黄色い帯が残っていれば、中身もたいてい生きている。 | dmg=95 pen=20 rad=3.8 thr=10
    th_frag_cast  | 鋳物の溝入り手榴弾   | 溝入り   | pb_th_frag.1 #59646a #9a4438 | 2600 | 2 | 溝に沿って割れる古い型。重くて遠くへは行かないが、大きな破片は板も抜く。 | rad=4.4 thr=8 dmg=108 pen=30 kg=0.75 fuse=3.8
    th_frag_stick | 柄付きの衝撃弾       | 柄付き   | pb_th_stick #6a7354 #9a6a3c *x | 4600 | 3 | 木の柄でよく飛ぶ。破片は少なく、狭い部屋の空気ごと殴りつける。 | rad=3.6 fuse=3.4 thr=16 dmg=150 pen=8 kg=0.6
    th_frag_heavy | 黒崎の重破片弾       | 重破片   | pb_th_frag.2 #4f5a5e #b8693f | 13500 | 5 | 船の外板用の鋼を巻いた重い筒。伏せるのは投げた側も同じだ。 | rad=6 fuse=4 thr=8 dmg=170 pen=46 kg=0.95

    // ---- smoke in four colours
    @ kind=smoke rad=4.5 fuse=1.8 thr=12 dur=16 kg=0.45
    th_smoke_orange | 救難用の橙煙筒     | 橙煙     | pb_th_can.0 #b9b7a4 #d07a34 *ship | 850 | 1 | 救命艇に備え付けの合図用。煙は薄いが、だれが見ても橙色だ。 | rad=3.2 dur=20 fuse=2.6 thr=9 kg=0.5
    th_smoke_white | 白い煙幕筒          | 白煙     | pb_th_can.0 #6b7577 #d8d2c0 *wave | 1100 | 1 | 霧の日に焚けば、どこまでが霧でどこからが煙か、だれにもわからない。 | dur=15 rad=4 fuse=2 thr=11
    th_smoke_green | 緑の煙幕筒          | 緑煙     | pb_th_can.0 #4d5848 #6f9a62 *leaf | 1700 | 2 | 迎えの船に場所を知らせる緑の煙。長くとどまり、上着に染みた色は落ちない。 | rad=4.6 dur=22 fuse=2 thr=12
    th_smoke_black | 黒煙つぼ            | 黒煙     | pb_th_can.3 #4c5557 #b8923e *flame | 5200 | 3 | 重油のすすを固めた平たい缶。通りひとつを夜にする。 | rad=7.5 fuse=2.5 thr=8 dur=30 kg=1

    // ---- flash
    @ kind=flash rad=5 fuse=1.6 thr=12 dur=4 kg=0.3
    th_flash_bean | 豆閃光弾             | 豆閃光   | pb_th_can.5 #8d979a #b8923e *star4 | 1500 | 2 | 握ると隠れる小ささ。写真館の閃光粉を詰めたのが始まりだという。 | rad=4 dur=2.8 thr=14 kg=0.15 fuse=1.8
    th_flash_std  | 六つ穴の閃光弾       | 六つ穴   | pb_th_can.1 #41697f #b9b7a4 *6 | 3900 | 3 | 扉のすき間から転がす一本。目を閉じて三つ数えてから入ること。 | dur=5
    th_flash_twin | 二度光る閃光弾       | 二度光り | pb_th_can.4 #7d8f98 #9a4438 *bolt | 9800 | 4 | 一度目でやり過ごしたと思わせ、二度目で目を焼く。ウォーデンの突入班が使う。 | rad=6 dur=8 fuse=1.2 kg=0.36

    // ---- fire
    @ kind=fire rad=3 fuse=1.2 thr=10 dmg=12 dur=10 kg=0.6
    th_fire_bottle | 火炎瓶              | 火炎瓶   | pb_th_fire.0 #5d7a56 | 900 | 1 | 割れなければただの落とし物。割れれば、風向きを読まない者から焦げる。 | dur=8 rad=2.6 thr=9
    th_fire_can   | 燃料缶の投げ火       | 投げ火   | pb_th_fire.1 #a04a38 #343a3a | 2700 | 2 | 港の荷役場でいちばん嫌われる缶。重くて飛ばないが、火の海は広い。 | rad=4.6 thr=6 dmg=13 dur=16 kg=1.4 fuse=1.6
    th_fire_white | 白熱焼夷筒           | 焼夷筒   | pb_th_fire.2 #7a3a30 #e0c070 | 11500 | 4 | 船の鋼板を焼き切るための粉が入っている。水をかけても消えない。 | rad=2.8 dmg=40 dur=24 fuse=1.6 kg=0.75 thr=12

    // ---- decoys, irritants, light
    @ kind=decoy rad=8 fuse=2 thr=12 dur=12 kg=0.3
    th_decoy_cracker | 祭りの爆竹束      | 爆竹     | pb_th_decoy.1 #b4412f #d6a63a | 480 | 1 | 海開きの祭りの売れ残り。遠くで聞けば、撃ち合いとまず区別がつかない。 | dur=5 fuse=0.6 kg=0.12 thr=10 rad=7
    th_decoy_clock | 目覚ましのおとり    | おとり  | pb_th_decoy.0 #5a7f86 #b8923e | 1800 | 2 | 拡声器につないだ目覚まし時計。鳴り出すまでの五秒で、反対側へ走る。 | fuse=5 thr=10 dur=34 kg=0.5 rad=9
    @ kind=gas rad=4 fuse=1.8 thr=11 dur=14 kg=0.35
    th_gas_pepper | 唐辛子玉             | 唐辛子玉 | pb_th_ball #b08a55 #9c3a2c | 3300 | 3 | 粉唐辛子を和紙で丸めた畑の獣よけ。命は取らないが、しばらく何も見えない。 | rad=3.8 dmg=1 fuse=0.7 dur=9 thr=16 kg=0.12
    th_gas_tear   | 催涙筒               | 催涙     | pb_th_can.2 #6d7a5c #c9a53e | 8400 | 4 | 港の騒ぎを追い散らすためにウォーデンが積んでいた筒。風下に立たないこと。 | dmg=3 rad=6 dur=20 kg=0.42 fuse=1.6 thr=12
    @ kind=flare rad=6 fuse=0.5 thr=13 dur=60 kg=0.22
    th_flare_long | 長燃えの発炎筒       | 発炎筒   | pb_th_flare #c2432f | 2900 | 3 | 踏切の保守員が使う一分もの。足元を照らすか、だれかの目を引くか。 |
  `),

  ...table('tool', `
    // ---- weapon care
    @ fix=gun kg=0.3
    tool_gun_oil  | 銃油とぼろ布         | 銃油     | pb_tl_oil #b89a3e #7d5a48 | 480 | 1 | ミシン油を詰め替えた瓶とシャツの切れ端。たっぷり差して2回使える。 | amt=13 loss=6 n=2 kg=0.2
    tool_gun_rods | 巻き布の掃除棒       | 掃除棒   | pb_tl_roll.0 #6d6a4c | 950 | 1 | 継ぎ足し式の棒とブラシを帆布で巻いた一式。3回使えるだけの布も入っている。 | amt=15 loss=5 n=3 2x1 kg=0.4
    tool_gun_brush | 真鍮ブラシの缶      | ブラシ缶 | pb_tl_tin.0 #4b6a73 #b8923e *star | 1900 | 2 | のど飴の缶に口径違いのブラシが三本。毛が寝るまで7回使える。 | amt=10 loss=5 n=7 kg=0.25
    tool_gun_grease | 極寒用のグリス     | グリス   | pb_tl_tin.1 #59664f #b8b39c *snow | 2500 | 2 | 氷点下でも固まらない船の巻き上げ機用。たっぷり塗って2回使える。 | amt=36 loss=5.5 n=2 kg=0.35
    tool_gun_parts | 交換部品の小箱      | 部品箱   | pb_tl_case.1 #5a6b73 | 6100 | 3 | ばね、ピン、抜き爪。すり減った所をまるごと取り替えて2回使える。 | amt=58 loss=4 n=2 2x1 kg=0.8
    tool_gun_case | 武器整備箱           | 整備箱   | pb_tl_case.0 #59664f | 7800 | 3 | ウォーデンの詰所に必ずある緑の箱。中の工具が欠けていなければ8回使える。 | amt=18 loss=4 n=8 2x1 kg=1.6
    tool_gun_bag  | 出張整備士の革かばん | 整備鞄   | pb_tl_case.2 #7a4a33 #b8923e | 21500 | 4 | 銃を直して船を回った男のかばん。名刺は湿気ているが、道具は11回使える。 | amt=25 loss=2.2 n=11 2x1 kg=2.2
    tool_gun_sonic | 超音波の洗い槽      | 洗い槽   | pb_tl_sonic #8b9698 #4f8a84 | 46000 | 5 | 眼鏡店の奥で見つかった洗浄器。沈めて待つだけで新品に近づき、6回使える。 | amt=52 loss=0.4 n=6 kg=1.9

    // ---- armour repair
    @ fix=armor kg=0.3
    tool_arm_sew  | 帆布針と太糸         | 太糸     | pb_tl_sew #a89c74 | 600 | 1 | 帆を縫う三角の針とろう引きの糸。裂け目をふさぐだけだが、3回使える。 | amt=5 loss=3 n=3 kg=0.08
    tool_arm_patch | 防弾布の当て布      | 当て布   | pb_tl_patch #8a7a4c #5a6b73 | 1200 | 1 | だめになったベストから切り取った布の束。針の通る所なら2回使える。 | amt=16 loss=6 n=2 kg=0.25
    tool_arm_glue | 二液の構造接着剤     | 接着剤   | pb_tl_glue #b9b7a4 #41697f | 2300 | 2 | 主剤と硬化剤を同じ長さだけ出して練る。固まれば船体並みに硬い。2回使える。 | amt=35 loss=8 n=2 kg=0.3
    tool_arm_rivet | 鋲打ちのやっとこ    | 鋲打ち   | pb_tl_rivet #a4472f | 4400 | 2 | 外れた当て板を鋲で留め直す手工具。残りの鋲で3回使える。 | amt=28 loss=5 n=3 2x1 kg=0.9
    tool_arm_tile | 予備のセラミック片   | 六角片   | pb_tl_tile #c9c4b0 #4f7f86 | 8800 | 3 | 割れた升目だけを抜いて差し替える六角の焼き物。数がそろっていて2回使える。 | amt=45 loss=2 n=2 kg=0.7
    tool_arm_torch | 携帯溶接器          | 溶接器   | pb_tl_weld #4e6f7c | 16500 | 4 | 黒崎の配管工が腰に下げていた小型の火口。鉄にもチタンにも効いて5回使える。 | amt=38 loss=4.5 n=5 2x1 kg=1.4
    tool_arm_chest | 具足師の道具箱      | 具足師   | pb_tl_case.3 #8a5833 #c79a4a *shield | 27500 | 4 | 祭りの甲冑を直してきた家の箱。新しい防具にも手を抜かず、4回使える。 | amt=53 loss=1.5 n=4 2x1 kg=2.4

    // ---- locks
    @ pick=1 kg=0.2
    tool_lock_wire | 曲げ針金の束        | 曲げ針金 | pb_tl_wire #a8b0ac | 320 | 1 | 傘の骨を曲げた即席の解錠具。指先の勘が頼りで、折れるまで2回使える。 | t=7.2 noi=30 n=2 kg=0.05
    tool_lock_crow | 船大工のバール      | バール   | pb_tl_crow #41697f | 1600 | 2 | 木箱をこじ開ける青い鉄棒。近所に聞こえるのを気にしなければ14回使える。 | t=4.6 noi=85 n=14 2x1 kg=1.8
    tool_lock_cutter | 係船用の大ばさみ  | 大ばさみ | pb_tl_cutter #b04a34 | 3900 | 2 | 太い鎖も南京錠もひとかみで切る。刃がこぼれるまで7回使える。 | t=2.2 noi=55 n=7 2x1 kg=2.3
    tool_lock_picks | 鍵屋の七つ道具     | 七つ道具 | pb_tl_roll.1 #4a3a34 #b8923e | 6800 | 3 | 廃業した鍵屋の革巻き。急がなければほとんど音を立てず、10回使える。 | t=5 noi=8 n=10 2x1 kg=0.3
    tool_lock_elec | 電子錠の読み取り器  | 読み取り | pb_tl_elec #59646a | 12800 | 3 | 警備会社の点検用端末。錠と小声で話をつけ、待つ間もなく開ける。7回使える。 | t=1.6 noi=7 n=7 kg=0.4
  `),
];
