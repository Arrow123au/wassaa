// FOGLINE — Tide collection, forty alternatives at each of the eight sockets. See docs/CATALOG.md.
import { table } from './row.js';

export default [
  ...table('part', `
    @ slot=mz
    mz_t_crown | 王冠の補正環 | 王冠環 | pa_comp #745044 #c69961 *wave | 1300 | 1 | 廃船の錠に似た小さな歯がある。手首への返りが弱い。 | kg=0.08 fits=S rec=-12 acc=-4
    mz_t_eel | 穴子の消炎口 | 穴子口 | pa_hider #745044 #c69961 *wave | 1500 | 1 | 火を横に逃がす細口。革の袋を破りにくい。 | kg=0.06 fits=S han=11 acc=-4 flash=1
    mz_t_keel | 短艇の二枚板 | 短艇板 | pa_brake #745044 #c69961 *wave | 2900 | 2 | 二枚の板で跳ねを止める。脇にいると音がこもる。 | kg=0.12 fits=S rec=-15 han=-9 noi=-8
    mz_t_wind | 汐風の消音筒 | 汐風筒 | tp_wick #745044 #c69961 *wave | 3100 | 2 | 波止場の夜警向け。音の届く範囲を狭くする。 | kg=0.21 fits=S noi=-42 rng=-8 sup=1
    mz_t_pebble | 玉砂利の分銅 | 玉砂利 | pa_comp.1 #773938 #dfae76 *bird | 8000 | 3 | 丸い重りが先端に並ぶ。歩きながらでも散らばりにくい。 | kg=0.17 fits=S rec=-6 mov=19 han=-7
    mz_t_sand | 砂紋の放熱環 | 砂紋環 | pa_shroud #745044 #c69961 *wave | 8300 | 3 | 砂に残る波の跡を刻んだ。連射しても作動が安定する。 | kg=0.14 fits=S rel=20 han=-5 rpm=4
    mz_t_silent | 帆布巻きの静音器 | 帆布筒 | pa_sil #745044 #c69961 *wave | 21600 | 4 | 古帆の青い縫い目が残る。小窓から撃つ音を抑える。 | 2x1 kg=0.25 fits=S noi=-55 sup=1 acc=10 mov=-13
    mz_t_lull | 消音器「夜凪」 | 夜凪 | tp_wick.1 #773938 #dfae76 *bird | 26400 | 5 | 沖の船に聞かせたくない一発に。音も跳ねも小さい。 | kg=0.26 fits=S noi=-58 rec=-12 rng=-18 sup=1
    mz_t_salt | 塩田の覆い口 | 塩田口 | pa_hider.1 #773938 #dfae76 *bird | 800 | 1 | 日よけの骨を手本にした覆い。先端の火を隠し、音も少しこもる。 | kg=0.11 fits=M noi=-14 flash=1 rel=-7
    mz_t_chime | 風鈴の制退環 | 風鈴環 | pa_brake.1 #773938 #dfae76 *bird | 800 | 1 | 風鈴も作る金物屋が納めた。反動は軽いが、よく鳴る。 | kg=0.14 fits=M rec=-12 noi=14
    mz_t_shell | 貝割りの補正口 | 貝割り | pa_comp.2 #466687 #c9c7ad *fish | 3150 | 2 | 二枚貝のように割れた先が、跳ねた銃口をすぐ元へ戻す。 | kg=0.15 fits=M rec=-9 noi=14 stl=13
    mz_t_flat | 干潟の保護筒 | 干潟筒 | pa_shroud.1 #773938 #dfae76 *bird | 2600 | 2 | 砂を払いやすく整えた覆い。銃の傷みを遅らせる。 | kg=0.19 fits=M rel=19 han=-5
    mz_t_buoy | 係船所の消音筒 | 係船筒 | tp_wick.2 #466687 #c9c7ad *fish | 6900 | 3 | 桟橋を歩くとき、灯台に気取られずに済む。 | 2x1 kg=0.36 fits=M noi=-46 rng=-14 sup=1 mov=8
    mz_t_comb | 櫛形の制退器 | 櫛形 | pa_brake.2 #466687 #c9c7ad *fish | 3900 | 3 | 欠けた櫛のような深い溝。肩が戻るまでが短い。 | kg=0.25 fits=M rec=-6 stl=18 han=-9
    mz_t_iron | 消炎器「黒砂」 | 黒砂 | pa_hider.2 #466687 #c9c7ad *fish | 20800 | 4 | 黒崎の鋳物工が磨いた。どの角度からも火が見えず、撃った後も的を見失わない。 | kg=0.19 fits=M acc=20 noi=-8 han=-8 flash=1
    mz_t_cradle | 消音器「揺りかご」 | 揺り筒 | pa_sil.1 #773938 #dfae76 *bird | 53500 | 5 | 風がやむまで待った射手の筒。静かに、遠くの一点を狙う。 | 2x1 kg=0.39 fits=M noi=-61 acc=14 sup=1 mov=-16
    mz_t_rock | 岩棚の制退板 | 岩棚板 | pa_brake.3 #4b645a #beb99a *crab | 500 | 1 | 角の取れた厚板。取り回しと引き換えに反動を減らす。 | kg=0.23 fits=L rec=-12 han=-11
    mz_t_flute | 海笛の補正器 | 海笛 | pa_comp.3 #4b645a #beb99a *crab | 600 | 1 | 音はよく通る。銃口の戻りを少し早める。 | kg=0.18 fits=L stl=11 noi=10
    mz_t_kiln | 炉番の放熱筒 | 炉番筒 | pa_shroud.2 #466687 #c9c7ad *fish | 3850 | 2 | 炉の熱を知る男が引いた図面。速く撃っても壊れにくい。 | kg=0.24 fits=L rel=14 rpm=6 mov=-6
    mz_t_leaf | 葉脈の消炎器 | 葉脈 | pa_hider.3 #4b645a #beb99a *crab | 3800 | 2 | 枝葉の間から光が漏れにくい。動きながら撃てる。 | kg=0.16 fits=L mov=15 acc=-4 flash=1
    mz_t_cedar | 杉皮模様の消音筒 | 杉皮筒 | tp_wick.3 #4b645a #beb99a *crab | 6100 | 3 | 風の弱い山で獣を驚かせないように使う。弾の勢いも少し落ちる。 | 2x1 kg=0.41 fits=L noi=-50 dmg=-3 sup=1
    mz_t_bow | 船首形の制退器 | 船首形 | pa_brake.4 #424c54 #cdd4c9 *crane | 6200 | 3 | 船首を正面から眺めた形。射線が左右に流れにくい。 | kg=0.3 fits=L rec=-10 acc=12 noi=13
    mz_t_fan | 扇の補正環 | 扇形 | pa_comp.4 #424c54 #cdd4c9 *crane | 22700 | 4 | 開いた扇の骨が並ぶ。沖での連射を想定している。 | kg=0.22 fits=L rec=-14 stl=20 han=-9
    mz_t_sumi | 炭焼きの消音器 | 炭焼筒 | pa_sil.2 #466687 #c9c7ad *fish | 30500 | 5 | 信じられないほど静かだ。炭窯の奥にしまわれていた。 | 2x1 kg=0.47 fits=L noi=-68 sup=1 rel=-9
    mz_t_step | 岸段の制退器 | 岸段 | pa_brakex #745044 #c69961 *wave | 1050 | 1 | 護岸の段に似た形。手は楽になるが、音は大きく響く。 | 2x1 kg=0.41 fits=X rec=-15 noi=16
    mz_t_cave | 洞門の消炎筒 | 洞門筒 | pa_hider.4 #424c54 #cdd4c9 *crane | 3250 | 2 | 海食洞の中からの観測用。明かりを漏らさず狙える。 | kg=0.35 fits=X acc=14 han=-7 flash=1
    mz_t_stone | 石積みの制退器 | 石積 | pa_brakex.1 #773938 #dfae76 *bird | 1550 | 2 | 石を積んだような重さに反動を預ける。 | 2x1 kg=0.48 fits=X rec=-18 han=-12
    mz_t_nest | 浜燕の放熱筒 | 浜燕筒 | pa_shroud #4b645a #beb99a *crab | 8400 | 3 | ひさしの下で燕が暖を取った。銃の調子を保ちやすい。 | 2x1 kg=0.39 fits=X rel=25 han=-4
    mz_t_barge | 台船の制退器 | 台船 | pa_brakex.2 #466687 #c9c7ad *fish | 5000 | 3 | 広い縁を取った狙撃用。じっくり構える人向け。 | 2x1 kg=0.58 fits=X rec=-8 acc=14 mov=-8
    mz_t_dusk | 日没後の消音器 | 日没筒 | tp_wick.4 #424c54 #cdd4c9 *crane | 24200 | 4 | 遠くで一日を終えた人に、銃声を聞かせずに済む。弾の勢いと引き換えだ。 | 2x1 kg=0.65 fits=X noi=-63 dmg=-3 sup=1
    mz_t_beak | くちばしの補正器 | 鳥口 | pa_comp #8d8b81 #3a5056 *paw | 19000 | 4 | 長いくちばしを伏せた形。射撃のあと、照準が速く戻る。 | 2x1 kg=0.37 fits=X stl=24 rec=-7 noi=10
    mz_t_deep | 海底門の制退器 | 海底門 | pa_brake.5 #8d8b81 #3a5056 *paw | 32900 | 5 | 海底トンネルの門を小さくした。肩を押す力がずいぶん和らぐ。 | 2x1 kg=0.69 fits=X rec=-25 stl=10 han=-11
    mz_t_ditch | 旧水路の開放環 | 水路環 | pa_choke #745044 #c69961 *wave | 900 | 1 | 古い水路の口のように広い。散弾がよく開き、足を止めずに的を拾える。 | kg=0.11 fits=G mov=13 acc=-6
    mz_t_reed | 芦原の半絞り | 芦原 | pa_choke.1 #773938 #dfae76 *bird | 1050 | 1 | 水鳥を傷めすぎない程度に弾を集める。 | kg=0.09 fits=G acc=11 dmg=-2
    mz_t_fin | 尾びれの補正口 | 尾びれ | pa_comp.1 #99613f #493b2e *leaf | 2500 | 2 | 尾びれを持ち上げた形。二発目の散弾を急ぐときに。 | kg=0.18 fits=G rec=-5 stl=16 noi=12
    mz_t_sandbar | 砂州の細絞り | 砂州 | pa_choke.2 #466687 #c9c7ad *fish | 2550 | 2 | 散弾を狭い帯に寄せる。細い防波堤に向く。 | kg=0.13 fits=G acc=17 han=-7
    mz_t_fog | 朝霧の消炎筒 | 朝霧筒 | pa_hider.5 #8d8b81 #3a5056 *paw | 7000 | 3 | 銃口の火を覆い隠す。朝日を刻んだ面は、いつも油で曇っている。 | kg=0.21 fits=G noi=-14 rel=13 han=-6 flash=1
    mz_t_plain | 猟場の制退器 | 猟場 | pa_brake #99613f #493b2e *leaf | 6100 | 3 | 使い込んで角が丸くなった。獲物を追う肩をいたわる。 | kg=0.27 fits=G rec=-21 noi=11
    mz_t_run | 山走りの消音器 | 山走り | tp_wick.5 #8d8b81 #3a5056 *paw | 23600 | 4 | 向かいの尾根に音を届かせない。射程は少し失う。 | 2x1 kg=0.46 fits=G noi=-52 rng=-8 sup=1 mov=7
    mz_t_iris | 菖蒲の全絞り | 菖蒲 | pa_choke.3 #4b645a #beb99a *crab | 48800 | 5 | 鞘から伸びる花のように弾がまとまって飛ぶ。 | kg=0.19 fits=G acc=25 rng=12 mov=-10

    @ slot=st
    st_t_tip | 釣り針の照星 | 針照星 | pa_iron #788992 #4b5056 *wave | 1400 | 1 | 曲がりを直した針の先。曇り空でも点が拾える。 | kg=0.02 fits=hand acc=13 han=-6
    st_t_bead | そろばん玉の照門 | 玉照門 | pa_iron.1 #39434b #d79053 *bird | 700 | 1 | 木の玉を二つ並べた。駆けながら目で追える。 | kg=0.04 fits=hand mov=12 acc=-6
    st_t_gate | 内港の門型照門 | 門照門 | pa_iron.2 #4b4643 #b6c8c6 *fish | 1250 | 1 | 門の中に標的を置く。狙いを付けるまでが速い。 | kg=0.03 fits=hand han=15 stl=-6
    st_t_notch | 横切りの覗き環 | 横切環 | tp_peep #788992 #4b5056 *wave | 650 | 1 | 環を横切る一筋の線。立ち止まれば、的にぴたりと重なる。 | kg=0.05 fits=hand acc=12 mov=-8
    st_t_clear | 昼窓の点照準器 | 昼窓 | pa_dot #788992 #4b5056 *wave | 3750 | 2 | 西日を受けても小さな点が消えにくい。 | kg=0.06 fits=hand acc=10 han=-6 zoom=1.1 mov=7
    st_t_swallow | 燕尾の二股照星 | 燕尾 | pa_iron.3 #9b8252 #d5bd8b *crab | 1700 | 2 | 尾羽のような切れ込みに動く的を挟む。 | kg=0.04 fits=hand mov=16 rng=-7
    st_t_mill | 風車の丸照門 | 風車環 | tp_peep.1 #39434b #d79053 *bird | 2750 | 2 | 吹き流しの横の風車を小さく写した輪。銃が跳ねても、的はすぐ中に戻る。 | kg=0.07 fits=hand stl=18 han=-5 zoom=1.08
    st_t_petal | 花びらの窓サイト | 花窓 | pa_dot.1 #39434b #d79053 *bird | 3200 | 2 | 花の縁が枠になっている。抜いてすぐ視線を通せる。 | kg=0.08 fits=hand han=19 acc=-4 zoom=1.06
    st_t_chip | 水片の薄型サイト | 水片 | pa_holo #788992 #4b5056 *wave | 4700 | 3 | 薄く青い窓の中を光の粒が動く。追い撃ちに。 | kg=0.052 fits=hand mov=19 han=-6 zoom=1.14
    st_t_post | 灯柱の光点器 | 灯柱 | pa_dot.2 #4b4643 #b6c8c6 *fish | 8200 | 3 | 灯台の柱のように太い目印。薄暗い通路でも探しやすい。 | kg=0.095 fits=hand acc=-6 han=16 zoom=1.2 mov=8
    st_t_gold | 金環の照準輪 | 金環 | tp_peep.2 #4b4643 #b6c8c6 *fish | 8300 | 3 | 二重の金色が重なると、ちょうど中心を見ている。 | kg=0.11 fits=hand acc=22 mov=-9 zoom=1.22
    st_t_fish | 魚鱗の小型プリズム | 魚鱗 | pa_prism #788992 #4b5056 *wave | 8600 | 3 | 厚い鱗に似たガラス。離れた小さな的を拾う。 | kg=0.14 fits=hand acc=10 zoom=1.3 mov=-8 rng=14
    st_t_comb | 網目の照準窓 | 網目窓 | pa_holo.1 #39434b #d79053 *bird | 12100 | 4 | 狙うのは明るい網の交点。足を止めずに合わせられる。 | kg=0.11 fits=hand mov=18 acc=6 zoom=1.16 rng=-6
    st_t_owl | 森番の熱源鏡 | 森番鏡 | pa_therm #788992 #4b5056 *wave | 15800 | 4 | 暗い林を巡る番人の目。霧の中でも、近くにいる人の熱を映す。 | 2x1 kg=0.19 fits=hand acc=16 mov=-7 zoom=1.28 heat=6
    st_t_needle | 針穴の精密サイト | 針穴 | pa_dot.3 #9b8252 #d5bd8b *crab | 48100 | 5 | 一点だけ光る小窓。工廠の検査に合格したのはひと握り。 | kg=0.065 fits=hand acc=25 mov=-8 zoom=1.32 stl=5
    st_t_over | 片手用の熱源鏡「鵜」 | 鵜の鏡 | tp_heat #788992 #4b5056 *wave | 36900 | 5 | 霧の水面に出た頭の熱をとらえる。片手には少し重い。 | kg=0.21 fits=hand acc=15 han=-7 zoom=1.38 heat=9
    st_t_hill | 丘の上の照星 | 丘照星 | pa_iron.4 #375754 #ad8c64 *crane | 1600 | 1 | 給水塔の上で曲がった照星をたたき直した。 | kg=0.053 fits=long acc=14 stl=-6
    st_t_pier | 桟橋の縁取り照門 | 桟橋縁 | pa_iron.5 #627481 #cf7453 *paw | 950 | 1 | 白い縁は夜でもよく見える。構えた瞬間に目に入る。 | kg=0.06 fits=long han=6 mov=8 stl=-7
    st_t_circle | 操舵輪の照門 | 操舵輪 | tp_peep.3 #9b8252 #d5bd8b *crab | 1300 | 1 | 舵を切るように中心へ戻す。船員の小さな工夫。 | kg=0.08 fits=long stl=15 han=-5
    st_t_dove | 硝子玉の筒照準器 | 玉の筒 | pa_prism.1 #39434b #d79053 *bird | 1000 | 1 | 占い師が手放した硝子玉を筒に収めた。明日は見えないが、じっと覗けば的はよく見える。 | kg=0.2 fits=long acc=12 mov=-8 zoom=1.16
    st_t_mud | 潮だまりの点窓 | 潮だまり | pa_dot.4 #375754 #ad8c64 *crane | 1250 | 1 | 少し曇った窓でも点は見える。動くときの助けになる。 | kg=0.12 fits=long mov=14 zoom=1.08 stl=-8
    st_t_reef | 環礁の距離環 | 環礁 | tp_peep.4 #375754 #ad8c64 *crane | 1300 | 2 | 島を囲む浅瀬のような細い円。人の背丈と比べれば、距離がわかる。 | kg=0.105 fits=long acc=6 han=-9 zoom=1.15 rng=9
    st_t_step | 砂丘の低い照準器 | 砂丘 | pa_dot.5 #627481 #cf7453 *paw | 1650 | 2 | 頬を低くつけて狙う。砂丘の陰で待つ見張りのために作った。 | kg=0.14 fits=long mov=-4 han=14 zoom=1.1
    st_t_buoy | 浮標窓の照準器 | 浮標窓 | pa_holo.2 #4b4643 #b6c8c6 *fish | 2100 | 2 | 浮標のしま模様が二つ並ぶ。戻る位置を覚えやすい。 | kg=0.18 fits=long stl=17 acc=-6 zoom=1.17
    st_t_lens | 倉庫番の短い望遠鏡 | 倉庫鏡 | pa_scope #788992 #4b5056 *wave | 4050 | 2 | 雨で曇った片側を研ぎ直した。通路の端まで見渡せる。 | 2x1 kg=0.37 fits=long han=-6 zoom=1.46 rng=16
    st_t_bamboo | 竹筒の短焦点鏡 | 竹筒鏡 | pa_prism.2 #4b4643 #b6c8c6 *fish | 1400 | 2 | 節を抜いた竹の内側にプリズムが光る。軽い猟具だ。 | kg=0.25 fits=long acc=10 zoom=1.31 rel=-7
    st_t_ore | 採石場の鉄照門 | 石場 | pa_iron.6 #3e5158 #89aead *leaf | 3850 | 2 | 石粉が入りにくい深い切り欠き。狙いがぶれにくい。 | kg=0.12 fits=long acc=9 stl=12 han=-7
    st_t_boat | 連絡船の広角窓 | 連絡窓 | pa_holo.3 #9b8252 #d5bd8b *crab | 5500 | 3 | 船着き場の端から端へ走る者を追うための広い窓。 | kg=0.21 fits=long mov=22 han=-8 zoom=1.13
    st_t_dawn | 夜明けの増光筒 | 夜明筒 | pa_night #788992 #4b5056 *wave | 6500 | 3 | 港の夜明けを待つ監視員の物。遠い灯りを大きく見せる。 | 2x1 kg=0.48 fits=long zoom=1.52 nv=20 rng=17 rel=-5
    st_t_wing | 渡り鳥の追跡鏡 | 渡り鏡 | pa_scope.1 #39434b #d79053 *bird | 4800 | 3 | 渡りの数を調べるはずが、封鎖線の銃に載っていた。 | 2x1 kg=0.44 fits=long mov=13 han=-5 zoom=1.62
    st_t_scale | 水位目盛りの照準鏡 | 水位鏡 | pa_prism.3 #9b8252 #d5bd8b *crab | 4500 | 3 | 水門の目盛りを細くした線が上下のずれを教える。 | kg=0.29 fits=long stl=14 acc=5 han=-8 zoom=1.37
    st_t_tunnel | 隧道の二重環 | 隧道環 | tp_peep.5 #627481 #cf7453 *paw | 4500 | 3 | 門の奥にもうひとつの門。二つがそろうまで息を止める。 | kg=0.17 fits=long acc=19 mov=-9 zoom=1.24
    st_t_wide | 広場の両目サイト | 広場 | pa_dot.6 #3e5158 #89aead *leaf | 4500 | 3 | 両目を開けたまま点を追う。見通しの悪い交差点に向く。 | kg=0.14 fits=long han=13 mov=10 acc=-6 zoom=1.1
    st_t_jet | 防波堤の長距離鏡 | 堤防鏡 | pa_scope.2 #4b4643 #b6c8c6 *fish | 14100 | 4 | 堤防の先端に残った鳥の足跡まで見える。 | 2x1 kg=0.66 fits=long acc=22 zoom=1.85 stl=-13
    st_t_ember | 余熱の小型熱源鏡 | 余熱鏡 | tp_heat.1 #39434b #d79053 *bird | 13300 | 4 | 炉の余熱を調べる器械だった。霧の奥の人影も映る。 | 2x1 kg=0.51 fits=long acc=9 han=-6 zoom=1.5 heat=8
    st_t_ring | 岩礁の二眼熱源鏡 | 岩礁鏡 | pa_therm.1 #39434b #d79053 *bird | 17400 | 4 | 岩の隙間にいる遭難者の熱を追う。支える腕が疲れる。 | 2x1 kg=0.65 fits=long acc=14 han=-14 zoom=1.66 heat=9
    st_t_scar | 燈火の反射窓 | 反射窓 | pa_holo.4 #375754 #ad8c64 *crane | 21900 | 4 | 環の中の赤い点がよく目立つ。曲がり角で頼れる。 | kg=0.19 fits=long mov=14 acc=13 han=-8 zoom=1.22
    st_t_far | 望遠鏡「沖つ島」 | 沖つ島 | pa_scope.3 #9b8252 #d5bd8b *crab | 34000 | 5 | 沖の島影を数えられるほど遠くまで見える。足を止めて構えたい。 | 2x1 kg=0.72 fits=long acc=25 mov=-12 zoom=2.08
    st_t_tide | 潮目の追尾熱源鏡 | 追尾鏡 | tp_heat.2 #4b4643 #b6c8c6 *fish | 42100 | 5 | 潮目の温度差を測った一台。深い霧の下でも熱が浮かぶ。 | 2x1 kg=0.58 fits=long stl=13 han=-10 zoom=1.78 heat=12
    st_t_light | 星明かりの精密鏡 | 星明鏡 | pa_prism #375754 #ad8c64 *crane | 46500 | 5 | 観測所の職人が、小さな星がひとつだけ映るように磨いた。 | 2x1 kg=0.39 fits=long acc=24 han=-13 zoom=1.7 nv=42 stl=6

    @ slot=tac
    tac_t_bolt | ねじ留めの小灯 | ねじ灯 | pa_light #967354 #3f4241 *wave | 700 | 1 | 工場の手元灯を削った。握った手の先を明るくする。 | kg=0.05 fits=hand han=-7 lamp=2 stl=9
    tac_t_pin | 測量用の赤い点 | 測量点 | pa_laser #967354 #3f4241 *wave | 1300 | 1 | 物差しの上に落とす赤い点。今は照準の代わり。 | kg=0.05 fits=hand acc=12 han=-9 laser=1
    tac_t_chalk | 白墨形の細灯 | 白墨灯 | tp_keylamp #967354 #3f4241 *wave | 750 | 1 | 机から転がり落ちにくい角形。廊下を照らしたまま歩ける。 | kg=0.04 fits=hand mov=10 acc=-7 lamp=1
    tac_t_spoon | 釣り匙の豆電灯 | 釣り灯 | pa_light.1 #674c3b #c17d60 *bird | 1400 | 1 | 魚を誘う小さな光がつく。先端の重りで構えが戻る。 | kg=0.06 fits=hand stl=14 lamp=1 mov=-7
    tac_t_shell | 貝印の指示器 | 貝光 | pa_laser.1 #674c3b #c17d60 *bird | 1450 | 2 | 身を寄せて走る間も、赤い光が先へ出る。 | kg=0.08 fits=hand mov=13 han=-8 laser=1
    tac_t_loop | 尾輪の点検灯 | 尾輪灯 | tp_keylamp.1 #674c3b #c17d60 *bird | 1750 | 2 | 引き輪をつまんで銃を抜く。金庫の下を照らすにもよい。 | kg=0.07 fits=hand han=15 stl=-7 lamp=1
    tac_t_pupil | 小窓と光点の豆灯 | 豆灯 | pa_combo #967354 #3f4241 *wave | 3600 | 2 | 一つの電池で灯りと点をともす。二つ載せるより軽い。 | kg=0.11 fits=hand acc=13 lamp=1 laser=1 rel=-7
    tac_t_rope | 網結びの作業灯 | 網結灯 | pa_light.2 #745044 #c69961 *fish | 3400 | 2 | 網の糸で線を束ねた。雨に強い手元の明かり。 | kg=0.12 fits=hand rel=17 mov=-4 lamp=1
    tac_t_scar | 古傷の罫書き光 | 罫書光 | pa_laser.2 #745044 #c69961 *fish | 1800 | 2 | 本体に深い傷がある。点は今もしっかり丸い。 | kg=0.06 fits=hand acc=13 mov=-7 laser=1
    tac_t_dove | 鳩胸の防水灯 | 鳩胸灯 | tp_keylamp.2 #745044 #c69961 *fish | 7000 | 3 | 丸い胸で潮風を受ける。反動も少し和らぐ。 | kg=0.1 fits=hand rel=19 rec=-5 han=-8 lamp=2
    tac_t_palm | 手のひらの二灯器 | 二灯器 | tp_duo #967354 #3f4241 *wave | 7000 | 3 | 手袋に隠れる二つの目。片方は照らし、片方は点を打つ。 | kg=0.12 fits=hand acc=11 han=8 lamp=2 laser=1 stl=-9
    tac_t_tail | 帯引きの赤色光 | 帯引光 | pa_laser.3 #773938 #dfae76 *crab | 5000 | 3 | 揺れても細く見える。標的を追うのに向く。 | kg=0.07 fits=hand mov=15 stl=8 han=-10 laser=1
    tac_t_sand | 探鉱用の兼用灯 | 探鉱灯 | pa_combo.1 #674c3b #c17d60 *bird | 5600 | 3 | 暗い穴をのぞくための装置。光点を戻しやすい。 | kg=0.16 fits=hand stl=17 han=-6 lamp=2 laser=1
    tac_t_dew | 水滴の精密光点器 | 水滴点 | pa_laser.4 #466687 #c9c7ad *crane | 24200 | 4 | 雨粒のような目印。近くの細い隙間をねらえる。 | kg=0.08 fits=hand acc=24 laser=1 rng=-6
    tac_t_fox | 狐火の指向灯 | 狐火灯 | tp_duo.1 #674c3b #c17d60 *bird | 13500 | 4 | 木々の間にふた筋の光が見えた。走る手によくなじむ。 | kg=0.14 fits=hand mov=20 lamp=2 laser=1 stl=-6
    tac_t_cap | 灯台守の双眼灯 | 双眼灯 | tp_duo.2 #745044 #c69961 *fish | 26500 | 5 | 波止場を照らす強い光と、針の先ほどの指示光を一つにした。 | kg=0.115 fits=hand acc=22 han=-6 lamp=3 laser=1
    tac_t_cable | 巻き線の船灯 | 巻線灯 | pa_light.3 #773938 #dfae76 *crab | 1200 | 1 | 磨いた反射板に潮が浮く。銃身の下で重りにもなる。 | kg=0.21 fits=long rec=-11 han=-8 lamp=1
    tac_t_finger | 工員の指示棒 | 工員棒 | pa_laser #4b645a #beb99a *paw | 1300 | 1 | 遠い計器の数字をなぞるのに使った赤い点。今は扉の隙間を見張っている。 | kg=0.1 fits=long acc=10 laser=1 mov=-6
    tac_t_road | 道路灯の予備球 | 予備灯 | tp_keylamp.3 #773938 #dfae76 *crab | 1450 | 1 | 灯りの修理車に一つ余っていた。狙いを戻す目安に使う。 | kg=0.16 fits=long stl=14 mov=-6 lamp=2
    tac_t_flare | 巡回灯の一段目 | 巡回灯 | pa_light.4 #466687 #c9c7ad *crane | 950 | 1 | 壊れた強弱切り替えが弱で止まっている。ケースは頑丈だ。 | kg=0.22 fits=long rel=12 lamp=1 mov=-7
    tac_t_jig | 仮止めの目印光 | 仮止光 | pa_laser.1 #424c54 #cdd4c9 *leaf | 1450 | 1 | 仮組みの鉄骨をそろえた。歩きながらでも印が分かる。 | kg=0.09 fits=long mov=13 acc=-6 laser=1
    tac_t_step | 桟段の広角灯 | 桟段灯 | tp_beam #967354 #3f4241 *wave | 2500 | 2 | 階段を一度に何段も照らす幅がある。走り込みに。 | kg=0.27 fits=long mov=17 lamp=1 rng=-9
    tac_t_mast | 帆柱の筒灯 | 帆柱灯 | pa_light.5 #4b645a #beb99a *paw | 2750 | 2 | 前に重さが寄る。甲板の先まで見回すための灯り。 | kg=0.28 fits=long rec=-14 mov=-6 lamp=2
    tac_t_arrow | 矢印の墨出し光 | 矢印光 | pa_laser.2 #8d8b81 #3a5056 *flower | 1400 | 2 | 溶接前に線を引く器械だった。中心だけが細く光る。 | kg=0.12 fits=long acc=14 stl=-11 laser=1
    tac_t_arch | 橋桁の兼用箱 | 橋桁灯 | pa_combo.2 #745044 #c69961 *fish | 1550 | 2 | 橋の下でも見やすい灯りと、ひとつの点がつく。 | kg=0.29 fits=long stl=13 han=-10 lamp=1 laser=1
    tac_t_brass | 真鍮の古い投光器 | 古投光 | tp_beam.1 #674c3b #c17d60 *bird | 2550 | 2 | 小ぶりだが芯まで金属でできている。海辺でも長持ち。 | kg=0.33 fits=long rel=18 han=-8 lamp=2
    tac_t_twin | 双胴艇の合図灯 | 合図灯 | tp_duo.3 #773938 #dfae76 *crab | 2450 | 2 | 船同士の合図用。近くには灯りを、遠くには細い光を届ける。 | kg=0.24 fits=long mov=-5 lamp=1 laser=1 rng=12
    tac_t_boot | 長靴の防泥灯 | 防泥灯 | pa_light.6 #424c54 #cdd4c9 *leaf | 6300 | 3 | ゴムで包んだ明かり。水たまりで滑っても割れにくい。 | kg=0.23 fits=long rel=21 lamp=2 acc=-4
    tac_t_mast2 | 潮見の高所用指示器 | 高所光 | pa_laser.3 #99613f #493b2e *maple | 5500 | 3 | 高い足場からでも点が見える。レンズに灰が少し残る。 | kg=0.15 fits=long acc=17 han=-6 laser=1
    tac_t_dawn | 岬の霧除け灯 | 岬の灯 | tp_beam.2 #745044 #c69961 *fish | 9100 | 3 | 低い位置から道を照らす。銃口のぶれも収まる。 | kg=0.28 fits=long stl=20 rec=-6 mov=-8 lamp=2
    tac_t_bow | 船首の兼用前照灯 | 前照灯 | pa_combo.3 #773938 #dfae76 *crab | 4000 | 3 | 銃身を挟む両側に明かりと光点器がつく。 | kg=0.34 fits=long acc=7 rec=-9 han=-11 lamp=2 laser=1
    tac_t_wing | 水鳥の軽い二灯 | 水鳥灯 | tp_duo.4 #466687 #c9c7ad *crane | 6200 | 3 | 鳥の骨を思わせる薄い枠。銃を振る邪魔にならない。 | kg=0.18 fits=long han=16 lamp=1 laser=1 rel=-4
    tac_t_heat | 炉口の耐熱光点器 | 耐熱点 | pa_laser.4 #576044 #9eac94 *drop | 8900 | 3 | 炉にかざした耐熱ガラスの奥に赤い点が浮く。 | kg=0.19 fits=long rel=20 acc=6 han=-9 laser=1
    tac_t_ruby | 紅石の照準光 | 紅石光 | pa_laser #6f5046 #5ba797 *flame | 11000 | 4 | 砂倉の工房で一点ずつ調整した。動いても目印を見失いにくい。 | kg=0.14 fits=long acc=11 mov=11 han=-7 laser=1
    tac_t_dock | 船渠の作業灯 | 船渠灯 | tp_beam.3 #773938 #dfae76 *crab | 17000 | 4 | 油まみれの床で光り続けた。据わりがよく、撃った後の揺れもすぐ収まる。 | 2x1 kg=0.36 fits=long stl=17 rel=14 han=-9 lamp=2
    tac_t_crab | 蟹爪の二眼器 | 蟹爪灯 | pa_combo #466687 #c9c7ad *crane | 23600 | 4 | 左右の爪で銃を押さえる。目が二つあって片方が赤い。 | kg=0.32 fits=long rec=-21 han=-6 lamp=2 laser=1
    tac_t_rain | レンズ灯「春雨」 | 春雨灯 | tp_duo.5 #4b645a #beb99a *paw | 21800 | 4 | 激しい雨の中でも的を拾える。足元も明るくなる。 | kg=0.24 fits=long acc=20 lamp=2 laser=1 stl=-5
    tac_t_echo | 検査灯「白線」 | 白線灯 | tp_beam.4 #466687 #c9c7ad *crane | 49600 | 5 | 夜ごと路面を照らしていた。揺れの収まる早さを買われた品。 | kg=0.22 fits=long stl=25 lamp=3 rec=-8 han=-6
    tac_t_shore | 砂浜の防水投光器 | 防水灯 | tp_beam.5 #4b645a #beb99a *paw | 11100 | 4 | 満潮の浜で一晩波をかぶった。電池を替えるとすぐに点いた。 | kg=0.26 fits=long rel=25 mov=-5 lamp=3
    tac_t_rare | 探索灯「潮騒」 | 潮騒灯 | tp_duo.6 #424c54 #cdd4c9 *leaf | 27500 | 5 | 捜索艇が最後まで点けていた光。狙いの点が静かに戻る。 | kg=0.25 fits=long acc=8 stl=20 lamp=3 laser=1 mov=-8

    @ slot=mag
    mag_t_hnd_bay | ハウンドの薄板弾倉 | 薄板 | pa_magp #576044 #9eac94 *wave | 1650 | 1 | 薄い鉄板を巻いて作った胴。軽いが、ぶつけると曲がる。 | kg=0.07 fits=hnd rel=-7 mag=13 mov=16
    mag_t_hnd_reed | ハウンドの早替え弾倉 | 早替 | tp_pull #576044 #9eac94 *wave | 10200 | 3 | 引き抜くための輪がある。手の小さい人にも合う細身で、ばねは少し弱い。 | kg=0.12 fits=hnd rld=20 mag=18 rel=-12
    mag_t_hnd_grit | ハウンドの二段底弾倉 | 二段底 | pa_magp.1 #6f5046 #5ba797 *bird | 18500 | 4 | 握りから突き出す二段の底。弾を確実に押し上げる。 | kg=0.18 fits=hnd rel=18 mag=24 han=-18
    mag_t_kwz_bay | カワズの四角底の予備弾倉 | 四角底 | pa_magp.2 #788992 #4b5056 *fish | 950 | 1 | 短い胴に平たい底。机の下でも抜き差しできる。 | kg=0.054 fits=kwz rld=21 mag=6
    mag_t_kwz_reed | カワズの漁網の引き輪弾倉 | 漁網輪 | tp_pull.1 #6f5046 #5ba797 *bird | 5200 | 3 | 網を結んで引き手にした。小雨の日に助かる。 | kg=0.09 fits=kwz rld=15 han=-11 mag=11
    mag_t_gul_bay | カモメの磨き弾倉 | 磨き | pa_magp.3 #39434b #d79053 *crab | 1750 | 2 | 鳥の羽が映るまで磨かれた。一息で滑り込むが、手からも滑る。 | kg=0.087 fits=gul rld=18 han=-6 mag=17
    mag_t_gul_reed | カモメの真鍮縁の長弾倉 | 真鍮縁 | pa_magp.4 #4b4643 #b6c8c6 *crane | 13700 | 4 | 長い胴の縁だけが金色に光る。弾を多く抱えられる。 | kg=0.17 fits=gul rel=16 mag=28 han=-14
    mag_t_wsp_bay | ワスプの格子窓の予備弾倉 | 格子窓 | pa_mags #576044 #9eac94 *wave | 1250 | 1 | 弾の残りが格子越しに見える。軽いが、砂をかむ。 | kg=0.14 fits=wsp rel=-6 mag=24 mov=24
    mag_t_wsp_reed | ワスプの船索弾倉 | 船索 | tp_pull.2 #788992 #4b5056 *fish | 5200 | 3 | 縄の輪は走りながらでも指に掛かる。 | 1x2 kg=0.23 fits=wsp rld=12 han=-9 mag=34 mov=10
    mag_t_wsp_grit | ワスプの巻貝弾倉 | 巻貝 | pa_drum #576044 #9eac94 *wave | 46000 | 5 | 殻を外さなければ塩風にも強い。ずしりと手が沈む。 | 1x2 kg=0.63 fits=wsp rel=18 han=-19 mag=62
    mag_t_trn_bay | ウミツバメの静かな短弾倉 | 静短 | pa_mags.1 #6f5046 #5ba797 *bird | 4150 | 2 | 銃声に混じる金属音を嫌った男が、隙間に布を詰めた。短いので、構えるのも早い。 | kg=0.14 fits=trn han=15 mag=20 noi=-20
    mag_t_trn_reed | ウミツバメの夜警弾倉 | 夜警 | tp_pull.3 #39434b #d79053 *crab | 12900 | 4 | 灯りを落とした船内で手探りでも引ける。 | 1x2 kg=0.26 fits=trn rld=22 han=-12 mag=34
    mag_t_tob_bay | トビウオの丸穴の軽弾倉 | 丸穴 | pa_mags.2 #788992 #4b5056 *fish | 1500 | 1 | 板を抜いた丸穴の分だけ軽い。ほこりに注意。 | kg=0.13 fits=tob rel=-6 mag=24 mov=24
    mag_t_tob_reed | トビウオのすだれ弾倉 | すだれ | pa_mags.3 #39434b #d79053 *crab | 5400 | 3 | 長く並んだ窓にすだれ状の覆いがある。持ち替えは鈍る。 | 1x2 kg=0.27 fits=tob han=-12 mag=43 rel=14
    mag_t_mul_bay | ミュールの旧式の短筒 | 旧短筒 | pa_tube #576044 #9eac94 *wave | 1050 | 1 | 連発式が出始めた頃の細い筒。軽さは今も通用する。 | 2x1 kg=0.14 fits=mul han=20 mag=4 mov=8
    mag_t_mul_reed | ミュールの嵐用弾筒 | 嵐弾筒 | pa_tube.1 #6f5046 #5ba797 *bird | 7700 | 3 | 荒れた海のしぶきが入らぬよう、端に覆いを付けた。込めるたびにめくる。 | 2x1 kg=0.32 fits=mul rel=20 mag=9 rld=-18
    mag_t_cor_bay | ウミウの荷札付き弾倉 | 荷札 | pa_magsg #576044 #9eac94 *wave | 3200 | 2 | 遠くから見ても番号が読める。選んですぐに替えられる。 | 1x2 kg=0.24 fits=cor rld=14 mag=7 han=13
    mag_t_cor_reed | ウミウの船輪弾倉 | 船輪 | pa_drum.1 #6f5046 #5ba797 *bird | 12400 | 4 | 船の舵に見立てた丸い胴。しばらく弾を継がずに済む。 | 1x2 kg=0.62 fits=cor han=-14 mag=16 rel=12
    mag_t_kes_bay | ケストレルの砂よけ弾倉 | 砂よけ | pa_magc #576044 #9eac94 *wave | 1350 | 1 | 蓋を開けるひと手間がいる。そのかわり、弾は砂にまみれない。 | kg=0.19 fits=kes rel=22 rld=-8 mag=23
    mag_t_kes_reed | ケストレルの早引きの角弾倉 | 早引角 | tp_pull.4 #4b4643 #b6c8c6 *crane | 1750 | 2 | 濡れた手袋でも滑らない引き手を備える。 | kg=0.21 fits=kes rld=12 mag=30 mov=-8
    mag_t_kes_grit | ケストレルの重ね板弾倉 | 重ね板 | pa_magc.1 #6f5046 #5ba797 *bird | 18700 | 4 | 爪を重ねて弾を押さえる。落としたくらいではゆがまない。 | 1x2 kg=0.36 fits=kes rel=18 rld=-18 mag=45
    mag_t_kum_bay | クマタカの鉄線弾倉 | 鉄線 | pa_magc.2 #788992 #4b5056 *fish | 1550 | 1 | 角を鉄線で巻いてある。投げ込まれた荷の下でも、形を保っていた。 | 1x2 kg=0.25 fits=kum rel=25 han=-6 mag=26
    mag_t_kum_reed | クマタカの潮見の曲げ弾倉 | 潮見曲 | pa_magc.3 #39434b #d79053 *crab | 4600 | 3 | 潮見の工員が保護手袋のまま握れるように曲げた。 | 1x2 kg=0.31 fits=kum mov=-8 mag=39 stl=16
    mag_t_kum_grit | クマタカの舟歌弾倉 | 舟歌 | pa_drum.2 #788992 #4b5056 *fish | 31800 | 5 | 古い舟歌を一節歌い終えるほどの弾が入る。 | 1x2 kg=0.83 fits=kum han=-22 rel=12 mag=72
    mag_t_vul_bay | ヴァルチャーの防波板弾倉 | 防波板 | pa_magb #576044 #9eac94 *wave | 2750 | 2 | 波をかぶる見張り台で使った。継ぎ目に塩がない。 | 1x2 kg=0.23 fits=vul rel=24 mag=17 rld=-5
    mag_t_vul_reed | ヴァルチャーの複列の長箱 | 複列箱 | pa_magb.1 #6f5046 #5ba797 *bird | 11100 | 4 | 二列の弾を整然と並べてある。重いが一気に差し込める。 | 1x2 kg=0.38 fits=vul rld=15 han=-15 mag=31
    mag_t_yad_bay | ヤドカリの後部用の引き耳弾倉 | 引き耳 | pa_magc.4 #4b4643 #b6c8c6 *crane | 1650 | 2 | 後ろ手に触れる耳で向きが分かる。見ずに装填するための品。 | 1x2 kg=0.22 fits=yad rld=20 han=-5 mag=25
    mag_t_yad_reed | ヤドカリの油布の長弾倉 | 油布 | pa_magc.5 #9b8252 #d5bd8b *paw | 9800 | 3 | 薄い油布が風を受ける。乾いた砂じんが入りにくい。 | 1x2 kg=0.32 fits=yad rel=18 mag=37 mov=-9
    mag_t_she_bay | ミズナギの水鳥用の平弾倉 | 水鳥平 | pa_magb.2 #788992 #4b5056 *fish | 1550 | 1 | 水鳥の飛び立つ一瞬に間に合うよう、薄く平たくした。弾は少ないが、狙いはぶれにくい。 | kg=0.12 fits=she han=9 mag=12 acc=10
    mag_t_she_reed | ミズナギの補助輪弾倉 | 補助輪 | tp_pull.5 #9b8252 #d5bd8b *paw | 6100 | 3 | つまみの輪は老眼の射手が考えた。仲間にも配ったという。 | kg=0.2 fits=she rld=12 mag=21 mov=-8
    mag_t_her_bay | ヘロンの厚底の予備弾倉 | 厚底 | pa_magb.3 #39434b #d79053 *crab | 1750 | 2 | 衝撃を受ける底を厚くした。石の上に立てて構えても安心だ。 | 1x2 kg=0.26 fits=her han=-6 mag=11 stl=18
    mag_t_her_reed | ヘロンの選抜班の細長弾倉 | 選抜箱 | pa_magb.4 #4b4643 #b6c8c6 *crane | 14500 | 4 | 監視の交代まで数を切らさない。走るには少々長い。 | 1x2 kg=0.38 fits=her rld=14 mov=-13 mag=19
    mag_t_owl_bay | フクロウの冬用の予備弾倉 | 冬弾倉 | pa_magb.5 #9b8252 #d5bd8b *paw | 850 | 1 | 霜が降りても弾を押し上げる。表に雪の印。 | kg=0.17 fits=owl rel=20 rld=-5 mag=5
    mag_t_owl_reed | フクロウの木の輪弾倉 | 木の輪 | tp_pull.6 #375754 #ad8c64 *leaf | 5600 | 3 | 荒れた指先が当たる引き輪だけを木にした。 | kg=0.24 fits=owl rld=13 han=-12 mag=9
    mag_t_orc_bay | シャチの甲板用の平弾倉 | 甲板箱 | pa_magb #375754 #ad8c64 *leaf | 3650 | 2 | 低く身を伏せたまま向きを変えられる。縁が欠けやすい。 | 1x2 kg=0.37 fits=orc han=18 rel=-8 mag=4 acc=8
    mag_t_orc_reed | シャチの七発の鋼箱 | 七鋼箱 | pa_magb.1 #627481 #cf7453 *flower | 18100 | 4 | 鋼の箱を支えるだけで肩が張る。七発分の余裕を買う。 | 1x2 kg=0.59 fits=orc rel=18 mag=7 mov=-12
    mag_t_wal_bay | セイウチの小型給弾箱 | 小給箱 | pa_belt #576044 #9eac94 *wave | 2900 | 2 | 一人で運べる小箱。掛け金は短い。 | 1x2 kg=0.55 fits=wal han=25 rld=-6 mag=50 mov=14
    mag_t_wal_reed | セイウチの長当直の給弾箱 | 当直箱 | pa_belt.1 #6f5046 #5ba797 *bird | 11800 | 4 | 交代の遅れを見越した長持ちの箱。持ち手が二つある。 | 2x2 kg=0.91 fits=wal rld=15 han=-10 mag=112
    mag_t_mam_bay | マンモスの即応弾帯 | 即応帯 | pa_belt.2 #788992 #4b5056 *fish | 8000 | 3 | 広い口を一度で閉じる。装填の空白を短くした。 | 1x2 kg=0.59 fits=mam rld=25 han=8 mag=70
    mag_t_mam_reed | マンモスの防衛線の弾箱 | 防衛箱 | pa_belt.3 #39434b #d79053 *crab | 48300 | 5 | 朝まで線を守るために詰めた。担ぐと脇がきしむ。 | 2x2 kg=1.15 fits=mam rel=24 mag=136 mov=-10

    @ slot=brl
    brl_t_hnd_bay | ハウンドの角の短銃身 | 短角 | pb_brl_pis #535652 #78a4ac *wave | 1250 | 1 | 先端まで身を引き締めた短い一本。抜く速さを取った。 | kg=0.11 fits=hnd han=18 rng=-8
    brl_t_hnd_reed | ハウンドの六角の競技銃身 | 六角競 | tp_rib #535652 #78a4ac *wave | 7900 | 3 | 六つの面に検査の刻印。正確さを重んじる選手向け。 | 2x1 kg=0.19 fits=hnd acc=22 han=-6
    brl_t_gul_bay | カモメの据え置き銃身 | 据え筒 | pb_brl_pis.1 #697464 #e2b55f *bird | 1600 | 2 | 競技場の台に据えていた。次の一発に戻りやすい。 | kg=0.15 fits=gul stl=17 mov=-5
    brl_t_gul_reed | カモメの長距離の細銃身 | 遠細筒 | pb_brl_pis.2 #967354 #3f4241 *fish | 21900 | 4 | 細身だが長い。対岸の空き缶を射抜いた記録がある。 | 2x1 kg=0.23 fits=gul rng=25 acc=9 han=-9
    brl_t_wsp_bay | ワスプの波止場の短筒 | 波止筒 | pb_brl_smg #535652 #78a4ac *wave | 600 | 1 | 角から先に出る部分を短くした。歩きながら、近くだけを撃つ人に。 | 2x1 kg=0.24 fits=wsp acc=-7 mov=12
    brl_t_wsp_reed | ワスプの魚骨の被筒 | 魚骨筒 | tp_rib.1 #697464 #e2b55f *bird | 6100 | 3 | 魚の骨のように放熱板を並べた。弾倉を替えるあいだに、もう冷めている。 | 2x1 kg=0.41 fits=wsp rel=18 han=-7 rpm=5
    brl_t_wsp_grit | ワスプの圧延厚銃身 | 圧延筒 | pb_brl_smg.1 #697464 #e2b55f *bird | 18800 | 4 | 厚い鋼で圧力を受ける。重い弾を遠くへ送るための筒。 | 2x1 kg=0.75 fits=wsp dmg=6 rng=20 han=-8
    brl_t_trn_bay | ウミツバメの夜番の替え筒 | 夜番筒 | pb_brl_smg.2 #967354 #3f4241 *fish | 2650 | 2 | 夜回りの銃声をもうひと回り小さくする。 | 2x1 kg=0.29 fits=trn noi=-22 rng=-8 mov=8
    brl_t_trn_reed | ウミツバメの潮穴の放熱銃身 | 潮穴筒 | tp_rib.2 #967354 #3f4241 *fish | 23900 | 4 | 磯の穴を写した通気口。撃ち続けても狙いは散らないが、音も少し抜ける。 | 2x1 kg=0.45 fits=trn acc=10 rec=-20 noi=16
    brl_t_tob_bay | トビウオの船室用の短銃身 | 船室筒 | pb_brl_smg.3 #674c3b #c17d60 *crab | 500 | 1 | 隣の部屋に走り込むとき、柱に当たりにくい。 | 2x1 kg=0.23 fits=tob rng=-8 han=12
    brl_t_tob_reed | トビウオの斜め溝銃身 | 斜溝筒 | pb_brl_smg #745044 #c69961 *crane | 10100 | 3 | 船のスクリューのねじれを写した斜め溝。弾の集まりがいい。 | 2x1 kg=0.37 fits=tob acc=23 han=-6
    brl_t_mul_bay | ミュールの磯用の短銃身 | 磯短 | pb_brl_sg #535652 #78a4ac *wave | 1100 | 1 | 岩を飛び移るときに手がふさがらない長さ。 | 2x1 kg=0.43 fits=mul acc=-6 mov=15
    brl_t_mul_reed | ミュールの薄野銃身 | 薄野 | pb_brl_sg.1 #697464 #e2b55f *bird | 3350 | 2 | 枯れ草に伏せ、鳥が飛ぶのを待つための筒。 | 2x1 kg=0.66 fits=mul acc=18 han=-7
    brl_t_mul_grit | ミュールの一本弾用の長筒 | 一本長 | pb_brl_sg.2 #967354 #3f4241 *fish | 16900 | 4 | 散らさず遠くへ届けるための長い一本。スラッグを込める日に付ける。 | 2x1 kg=0.94 fits=mul rng=22 acc=10 mov=-8
    brl_t_cor_bay | ウミウの水路の防錆筒 | 水路筒 | pb_brl_sg.3 #674c3b #c17d60 *crab | 2200 | 2 | 川をさかのぼる班が使った。水をかぶっても、さびより先に弾が尽きる。 | 2x1 kg=0.53 fits=cor rel=19 mov=-5
    brl_t_cor_reed | ウミウの重ね放熱筒 | 重放熱 | tp_rib.3 #674c3b #c17d60 *crab | 16400 | 4 | 二枚の覆いで跳ねも熱も逃がす。両手で支えたい重さ。 | 2x1 kg=1.5 fits=cor rec=-19 han=-12 rel=14
    brl_t_kes_bay | ケストレルの門番の替え筒 | 門番筒 | pb_brl_rif #535652 #78a4ac *wave | 1050 | 1 | 詰所に一本だけ残っていた替えの銃身。夜通しの当番に、一度も文句を言わなかった。 | 2x1 kg=0.49 fits=kes rel=15 acc=-5
    brl_t_kes_reed | ケストレルの沖向き長銃身 | 沖向筒 | pb_brl_rif.1 #697464 #e2b55f *bird | 9000 | 3 | 海風がやむのを待って、対岸へ届かせる長さ。車の中では向きを変えられない。 | 2x1 kg=0.7 fits=kes rng=24 han=-10 acc=6
    brl_t_kes_grit | ケストレルの青磁の二重銃身 | 青磁筒 | tp_rib.4 #745044 #c69961 *crane | 52000 | 5 | 青い陶材の筒が外側を守る。どれだけ焼けても、狙いは狂わない。 | 2x1 kg=1.1 fits=kes acc=24 rel=14 mov=-10
    brl_t_kum_bay | クマタカの砂地銃身 | 砂地筒 | pb_brl_rif.2 #967354 #3f4241 *fish | 1350 | 1 | 砂丘を歩く兵向け。砂を吸い込んでも動き続ける。 | 2x1 kg=0.51 fits=kum rel=9 mov=10 rng=-10
    brl_t_kum_reed | クマタカの岩場の強化銃身 | 岩場筒 | pb_brl_rif.3 #674c3b #c17d60 *crab | 6300 | 3 | 岩肌に何度も当てた跡がある。それでも、強装弾の試験印は消えなかった。 | 2x1 kg=0.69 fits=kum dmg=5 rel=14 han=-7
    brl_t_kum_grit | クマタカの黒崎の整流筒 | 整流筒 | tp_rib.5 #773938 #dfae76 *paw | 24000 | 4 | 風の流れを測る工房が作った。撃った煙が横へ逃げ、狙いがすぐ戻る。 | 2x1 kg=0.72 fits=kum stl=24 acc=10 han=-9
    brl_t_vul_bay | ヴァルチャーの斜面用の軽銃身 | 斜面筒 | pb_brl_rif.4 #745044 #c69961 *crane | 1900 | 2 | 坂を駆け下りるために軽くした。軽いぶん、撃つたびに暴れる。 | 2x1 kg=0.45 fits=vul mov=18 rec=7
    brl_t_vul_reed | ヴァルチャーの重砲身 | 重砲身 | pb_brl_rif.5 #773938 #dfae76 *paw | 4200 | 3 | 薄い装甲を押し通す力を求めた。構え直しは鈍い。 | 2x1 kg=1.2 fits=vul dmg=6 stl=-7 rng=9
    brl_t_yad_bay | ヤドカリの屋内銃身 | 屋内筒 | pb_brl_rif #466687 #c9c7ad *leaf | 1600 | 2 | 共同住宅の階段で取り回せる。離れた相手には向かない。 | 2x1 kg=0.39 fits=yad han=20 rng=-9
    brl_t_yad_reed | ヤドカリの小波形の軽銃身 | 小波筒 | tp_rib.6 #466687 #c9c7ad *leaf | 20100 | 4 | 波形の板を巻き、余分な重さを省いた。手入れは欠かせない。 | 2x1 kg=0.46 fits=yad han=12 mov=20 rel=-8
    brl_t_she_bay | ミズナギの鴨用の替え筒 | 鴨用筒 | pb_brl_rif.1 #4b645a #beb99a *flower | 1250 | 1 | 鴨の群れを待つ狩猟用。じっと合わせた一発のあとは、もう空しか残らない。 | 2x1 kg=0.61 fits=she acc=15 stl=-9
    brl_t_she_reed | ミズナギの岬の遠見筒 | 岬遠見 | pb_brl_rif.2 #424c54 #cdd4c9 *maple | 7200 | 3 | 港を離れる船から半島までを測って決めた長さ。腰を落ち着けて撃つ筒。 | 2x1 kg=0.83 fits=she rng=24 acc=5 mov=-9
    brl_t_her_bay | ヘロンの真鍮帯の銃身 | 真鍮帯 | pb_brl_rif.3 #8d8b81 #3a5056 *drop | 1950 | 2 | 太い帯の分だけ口が重い。跳ね上がりは小さい。 | 2x1 kg=1.5 fits=her rec=-15 han=-6
    brl_t_her_reed | ヘロンの風見の精密銃身 | 風見筒 | pb_brl_sni #535652 #78a4ac *wave | 27300 | 5 | 赤い風見の矢を狙えるほど正確。片腕ではぶれる。 | 3x1 kg=1.05 fits=her acc=25 rng=7 mov=-9
    brl_t_owl_bay | フクロウの幼鳥の軽銃身 | 幼鳥筒 | pb_brl_sni.1 #697464 #e2b55f *bird | 1000 | 1 | 初めて山を歩く日に渡される。使った晩はよく磨くこと。 | 2x1 kg=0.63 fits=owl mov=14 rel=-8
    brl_t_owl_reed | フクロウの狩場の延長筒 | 狩場筒 | pb_brl_sni.2 #967354 #3f4241 *fish | 7100 | 3 | 秋の長い夕暮れに、対岸の岩棚を見張るための銃身。 | 2x1 kg=0.86 fits=owl rng=23 stl=6 han=-9
    brl_t_owl_grit | フクロウの波板の試験銃身 | 波板筒 | tp_rib.7 #4b645a #beb99a *flower | 14300 | 4 | 試験場の波板に似た刻み。軽さと正確さの折り合いがよい。 | 2x1 kg=0.91 fits=owl acc=18 han=11 rel=-8
    brl_t_orc_bay | シャチの旧式の太銃身 | 旧太筒 | pb_brl_sni.3 #674c3b #c17d60 *crab | 3700 | 2 | 恐ろしく太い。作りは古いが、衝撃はここで止まる。 | 3x1 kg=2.9 fits=orc rec=-20 han=-9
    brl_t_orc_reed | シャチの船台の長銃身 | 船台筒 | tp_rib.8 #424c54 #cdd4c9 *maple | 43000 | 5 | 船台と同じ向きに保管した長物。湾の外まで届くと評判だ。 | 3x1 kg=1.73 fits=orc rng=25 acc=14 han=-11
    brl_t_wal_bay | セイウチの歩兵用の替え筒 | 歩兵筒 | pb_brl_lmg #535652 #78a4ac *wave | 1600 | 1 | 行軍に向く薄さ。休ませるときは油を切らさない。 | 2x1 kg=0.72 fits=wal han=18 rel=-7
    brl_t_wal_reed | セイウチの空冷強化筒 | 空冷筒 | pb_brl_lmg.1 #697464 #e2b55f *bird | 6600 | 3 | 冷たい海風を取り込む筒。長く撃ち続ける班が、いつも一本余分に持っていた。 | 2x1 kg=1.9 fits=wal rel=20 rpm=5 han=-8
    brl_t_mam_bay | マンモスの橋脚の耐熱筒 | 橋脚筒 | pb_brl_lmg.2 #967354 #3f4241 *fish | 2400 | 2 | 橋のたもとで替えるはずだった。厚い外板で熱を受ける。 | 3x1 kg=2.3 fits=mam rel=20 mov=-6
    brl_t_mam_reed | マンモスの重連の長銃身 | 重連筒 | pb_brl_lmg #674c3b #c17d60 *crab | 21900 | 4 | 二人で運ぶ班の長物。一発の重さと距離を稼ぐ。 | 3x1 kg=2.7 fits=mam rng=21 dmg=6 han=-9
    brl_t_mam_grit | マンモスの鯨骨組みの銃身 | 鯨組筒 | tp_rib.9 #8d8b81 #3a5056 *drop | 34100 | 5 | 船体の骨組みをまねた放熱板。撃ち続けても、銃口は元の高さへ戻る。 | 3x1 kg=1.16 fits=mam stl=24 rel=14 mov=-7

    @ slot=grp
    grp_t_leather | 船具革の握り板 | 船具革 | pb_grp_panel #627481 #cf7453 *wave | 550 | 1 | 船具の端革を張った板。つるりとして上着に掛からないが、歩くと手の中で遊ぶ。 | kg=0.072 fits=hand han=12 mov=-7
    grp_t_line | 藍染めのひも巻き | 藍ひも | pb_grp_sleeve #627481 #cf7453 *wave | 750 | 1 | 作業着と同じ藍の糸。湿ると柔らかくなり、歩く手によくなじむ。 | kg=0.044 fits=hand mov=11 stl=-6
    grp_t_tin | 波板の拳銃握り | 波板握 | pb_grp_panel.1 #3e5158 #89aead *bird | 900 | 1 | 波に指を合わせて握る。弾倉を替えた手が、見なくても元の位置に戻る。 | kg=0.094 fits=hand stl=-6 rld=13
    grp_t_wax | 松脂の手形握り | 松脂握 | pb_grp_mono #627481 #cf7453 *wave | 1200 | 1 | 松脂が手のひらに残る。跳ねても滑らないが、弾倉を替える手まで張り付く。 | kg=0.13 fits=hand rec=-14 rld=-8
    grp_t_feather | 羽目板の薄握り | 羽板握 | tp_web #627481 #cf7453 *wave | 2100 | 2 | 壁の羽目板を薄くそいだ握り。構えは早いが、急ぐと指の位置が少しずれる。 | kg=0.04 fits=hand han=15 acc=-7 mov=6
    grp_t_kaki | 柿渋の巻き布 | 柿渋布 | pb_grp_sleeve.1 #3e5158 #89aead *bird | 3300 | 2 | 渋を引いて乾かした布を、きつく巻いた。走りながらでも握りがほどけにくい。 | kg=0.056 fits=hand mov=18 han=-5
    grp_t_scale | 魚鱗彫りの握り板 | 魚鱗板 | pb_grp_panel.2 #535652 #78a4ac *fish | 3850 | 2 | 握ると手のひらにうろこの形が残る。跳ねようとする銃を、その一枚一枚が引き止める。 | kg=0.11 fits=hand rec=-18 han=-6
    grp_t_kneel | 狭口の手形握り | 狭口握 | pb_grp_mono.1 #3e5158 #89aead *bird | 3400 | 2 | 指を置く穴が小さい。手に合えば狙いは定まるが、一度離すと探し直しになる。 | kg=0.09 fits=hand acc=18 rld=-7
    grp_t_cap | 貝粉入りの握り板 | 貝粉板 | pb_grp_panel.3 #697464 #e2b55f *crab | 5600 | 3 | 波打ち際の貝を砕いて混ぜた。細かいざらつきが、歩いていても照準を戻す。 | kg=0.14 fits=hand stl=15 mov=10 han=-7
    grp_t_half | 潮見の半指握り | 半指握 | tp_web.1 #3e5158 #89aead *bird | 5300 | 3 | 弾倉を替える指が自由に動く。跳ねは腕で止める。 | kg=0.106 fits=hand rld=17 han=9 rec=6
    grp_t_oak | 舵輪材の厚握り | 舵輪握 | pb_grp_mono #535652 #78a4ac *fish | 9100 | 3 | 折れた舵輪を厚く削った。強く握るほど跳ねないが、歩きながら構えるには太い。 | kg=0.18 fits=hand rec=-22 mov=-5
    grp_t_pear | 真珠布の握り巻き | 真珠布 | pb_grp_sleeve.2 #535652 #78a4ac *fish | 22100 | 4 | 小さな貝の粒を織り込んだ布。抜きざまの、最初の一発に向く。 | kg=0.084 fits=hand acc=20 stl=-12 han=14
    grp_t_curve | 湾曲の競技握り | 湾曲握 | tp_web.2 #535652 #78a4ac *fish | 12100 | 4 | 湾の曲がりを写して彫った。ゆっくり構えれば、手首が一か所に定まる。 | kg=0.155 fits=hand stl=14 acc=16 han=-10
    grp_t_needle | 金糸巻きの握り板 | 金糸板 | pb_grp_panel #967354 #3f4241 *crane | 58700 | 5 | 造船所の進水記念に作られた。埋め込んだ金糸が、走っていても手のひらを離さない。 | kg=0.133 fits=hand rec=-10 mov=25 rld=-7
    grp_t_hook | 釣り針形の指掛け | 針指掛 | pb_grp_stop #627481 #cf7453 *wave | 1400 | 1 | 小さな曲がりに指を掛ければ、手の位置が決まる。外すときは、ひと手間いる。 | kg=0.04 fits=long han=15 rld=-5
    grp_t_rod | 旗竿の前握り | 旗竿握 | pb_grp_vert #627481 #cf7453 *wave | 550 | 1 | さびた旗竿を切って作った。引き寄せる力は入りやすいが、歩くと先が振れる。 | kg=0.14 fits=long rec=-10 mov=-7
    grp_t_cord | タコ糸の滑り止め | タコ糸 | pb_grp_wrap #627481 #cf7453 *wave | 800 | 1 | 漁具の補修に使う糸を巻いた。毛羽が手袋をつかみ、歩いても手がずれない。 | kg=0.06 fits=long mov=12 acc=-5
    grp_t_fence | 柵板の斜め当て | 柵板 | pb_grp_angle #627481 #cf7453 *wave | 850 | 1 | 柵だったころの釘穴に指を置く。撃ったあと、狙いを戻す目安になる。 | kg=0.11 fits=long stl=13 han=-6
    grp_t_old | ひび入りの軍用握り | ひび握 | pb_grp_pist #627481 #cf7453 *wave | 1350 | 1 | 親指の当たる所にひびが走る。前の持ち主は、そこを目印に弾を替えていた。 | kg=0.15 fits=long rld=16 rel=-6
    grp_t_grip | 網代の前当て | 網代 | tp_web.3 #697464 #e2b55f *crab | 700 | 1 | 竹を編んだ薄い当て物。銃がすっと上がる代わりに、跳ねもそのまま手に来る。 | kg=0.09 fits=long han=13 rec=6
    grp_t_wine | 瓶首形の縦握り | 瓶首握 | pb_grp_vert.1 #3e5158 #89aead *bird | 2850 | 2 | 瓶の首をつかむように、銃口を下へ引く。底が太くて上着に掛かり、構えは遅れる。 | kg=0.19 fits=long rec=-19 han=-9
    grp_t_trawl | 底引き網の前巻き | 底引網 | pb_grp_wrap.1 #3e5158 #89aead *bird | 2100 | 2 | 漁を終えた網をほどいて巻いた。ぬれると重くなるが、走る手の中で滑らない。 | kg=0.076 fits=long mov=17 han=-7
    grp_t_ship | 小舟の折り脚 | 舟の脚 | pb_grp_bipod #627481 #cf7453 *wave | 3550 | 2 | 脚の先の小さな舟が、砂地でも沈まない。使うのは、立ち止まると決めたときだ。 | 2x1 kg=0.4 fits=long mov=-11 rec=-13 stl=12
    grp_t_ring | 甲板の輪止め | 輪止 | pb_grp_stop.1 #3e5158 #89aead *bird | 2150 | 2 | 大きな輪に指を通す。弾を替えるとき、手がするりと抜けて引っかからない。 | kg=0.067 fits=long rld=18 han=-5
    grp_t_pad | 板ばねの手首当て | 板ばね | pb_grp_angle.1 #3e5158 #89aead *bird | 3200 | 2 | 斜めの板が手首を柔らかく押し返す。細かく狙うより、続けて撃つためのもの。 | kg=0.125 fits=long stl=14 rec=-8 acc=-6
    grp_t_swing | 楫の折れ握り | 楫握 | pb_grp_fold #627481 #cf7453 *wave | 2550 | 2 | 小舟のかじ棒に似た短い柄。狭い部屋で銃を振り回すときに向く。 | kg=0.17 fits=long han=13 acc=-6 mov=8
    grp_t_grain | 水目桜の握把 | 桜握把 | pb_grp_pist.1 #3e5158 #89aead *bird | 4100 | 2 | 雨にぬれると木目が浮き、少し膨らむ。握ると、もう一発だけ狙いたくなる。 | kg=0.18 fits=long acc=18 rel=-6
    grp_t_nail | 船釘の指受け | 船釘 | tp_web.4 #967354 #3f4241 *crane | 2800 | 2 | 釘の頭ほどの丸い受け。走る手がここで止まり、そのまま構えに移れる。 | kg=0.09 fits=long mov=11 han=8 rld=-6
    grp_t_fan | 広がる脚の前握り | 扇脚 | pb_grp_pod #627481 #cf7453 *wave | 10100 | 3 | 開いた脚が三角の支えになる。近くの敵には大げさで、遠くの的でだけ役に立つ。 | 2x1 kg=0.39 fits=long acc=10 mov=-7 rng=18
    grp_t_bud | つぼみの折り握り | つぼみ | pb_grp_fold.1 #3e5158 #89aead *bird | 9700 | 3 | 畳んだ握りを指で押し開いて使う。急に持ち替えても、手が迷わない。 | kg=0.19 fits=long han=20 stl=9 acc=-5
    grp_t_rest | 指二本の手止め | 二指止 | pb_grp_stop.2 #535652 #78a4ac *fish | 7200 | 3 | 二本の指だけで銃を支える。歩きながらでも照準が戻るが、跳ねは強く来る。 | kg=0.08 fits=long stl=13 mov=14 rec=7
    grp_t_drum | 重心を下げる前握り | 重心握 | pb_grp_vert.2 #535652 #78a4ac *fish | 8400 | 3 | 筒の底に鉛の粒が入っている。銃口が跳ねようとすると、粒が一拍遅れて引き戻す。 | kg=0.31 fits=long rec=-17 han=-11 stl=11
    grp_t_seal | 潮止めの編み革 | 潮革 | pb_grp_wrap.2 #535652 #78a4ac *fish | 5900 | 3 | 小雨のあいだに巻き直した。塩気に強く、駆け出しても手元が滑らない。 | kg=0.107 fits=long mov=15 rel=9 han=-7
    grp_t_cut | 潮見の切り欠き握り | 切欠握 | pb_grp_angle.2 #535652 #78a4ac *fish | 6400 | 3 | 手袋のまま親指が抜ける切り欠き。弾倉を替える手は早いが、握りは浅い。 | kg=0.135 fits=long rld=24 stl=-5
    grp_t_bead | 折り脚「岸杭」 | 岸杭 | pb_grp_bipodf #627481 #cf7453 *wave | 17200 | 4 | 岸の杭に似た脚を立てて、狙いを一か所に絞る。 | 2x1 kg=0.51 fits=long acc=25 mov=-6
    grp_t_ear | 風穴の軽量握把 | 風穴握 | pb_grp_pist.2 #535652 #78a4ac *fish | 11700 | 4 | 風が通り抜けるほど薄く削った。銃は軽く上がるが、撃つと手首まで響く。 | kg=0.05 fits=long han=23 mov=10 rec=8
    grp_t_ice | 氷海の防滑握り | 氷海握 | tp_web.5 #674c3b #c17d60 *paw | 13900 | 4 | 氷を運ぶ船の印がある。凍った手袋でも押さえが利き、寒い朝にも弾が詰まらない。 | kg=0.162 fits=long rld=-6 rec=-7 rel=22
    grp_t_claw | 爪付きの縦握り | 爪握 | pb_grp_vert.3 #697464 #e2b55f *crab | 13200 | 4 | ぎざぎざの爪が指に掛かり、跳ねを腕まで逃がす。弾を替えるときも放してくれない。 | kg=0.24 fits=long rec=-25 rld=-7
    grp_t_cape | 前握り「岩燕」 | 岩燕 | pb_grp_pod.1 #3e5158 #89aead *bird | 46100 | 5 | 風を受ける岩場で二本の脚が踏ん張る。厚い合金の削り出し。 | 2x1 kg=0.42 fits=long acc=22 rec=-14 mov=-11
    grp_t_sail | 斜め握り「順風」 | 順風 | pb_grp_angle #697464 #e2b55f *crab | 50100 | 5 | 帆の弧を写した形。手になじむと、足を止めずに向きを変えられる。 | kg=0.153 fits=long mov=24 han=12 acc=-5

    @ slot=stk
    stk_t_ship | 荷板の固定銃床 | 荷板床 | pb_stk_fixed #8d8b81 #3a5056 *wave | 1550 | 1 | 荷を縛る板を削った。角張っているが反動は受ける。 | 2x1 kg=0.45 fits=A rec=-14 han=-7
    stk_t_sheet | 雨樋の肩当て | 雨樋床 | tp_loop #8d8b81 #3a5056 *wave | 700 | 1 | 背に雨水を流す半円の樋。軽さだけは自慢になる。 | 2x1 kg=0.27 fits=A acc=-5 mov=11
    stk_t_pipe | 水管の伸縮銃床 | 水管床 | pb_stk_slide #8d8b81 #3a5056 *wave | 1500 | 2 | 腕の長さに合わせる印がある。通路を走る班の銃床。 | 2x1 kg=0.52 fits=A mov=16 rec=5
    stk_t_pad | 機関室の防振銃床 | 防振床 | pb_stk_fixed.1 #99613f #493b2e *bird | 3700 | 2 | 機関の下に敷くゴムが余った。振動をよく吸う。 | 2x1 kg=0.59 fits=A stl=22 mov=-5
    stk_t_deck | 甲板作業の骨組み床 | 甲板床 | pb_stk_skel #8d8b81 #3a5056 *wave | 9300 | 3 | 隙間に手袋を掛けていた。持ち替えが楽な軽い枠。 | 2x1 kg=0.42 fits=A han=24 mov=7 rec=8
    stk_t_wide | 頬当ての広い射手床 | 広頬床 | pb_stk_prec #8d8b81 #3a5056 *wave | 5400 | 3 | 顔を置く場所が広い。呼吸を整える時間があるなら。 | 2x1 kg=0.63 fits=A acc=20 han=-7
    stk_t_swing | 振り出し銃床「凪」 | 凪銃床 | pb_stk_slide.1 #99613f #493b2e *bird | 20700 | 4 | 肩を入れるだけで伸びる。次の狙いに早く戻る。 | 2x1 kg=0.56 fits=A stl=22 han=14 acc=-7
    stk_t_delta | 潮岬の三角銃床 | 潮岬床 | tp_loop.1 #99613f #493b2e *bird | 52400 | 5 | 岬の三角点を模した枠。大きな衝撃でも狙いが流れない。 | 2x1 kg=0.54 fits=A rec=-24 acc=13 mov=-12
    stk_t_door | 蝶番の仮銃床 | 蝶番床 | pb_stk_fold #8d8b81 #3a5056 *wave | 850 | 1 | 船室の古い扉から外した蝶番。折りやすいが細い。 | 2x1 kg=0.48 fits=B han=12 rel=-6
    stk_t_crate | 箱板の台尻 | 箱板床 | pb_stk_wood #8d8b81 #3a5056 *wave | 1000 | 1 | 使い終わった箱の宛名が残る。頬が滑りにくい。 | 2x1 kg=0.55 fits=B acc=11 mov=-5
    stk_t_ring | 係留環の折り銃床 | 係留床 | tp_loop.2 #576044 #9eac94 *fish | 3050 | 2 | 綱を通して背負えるように穴が開いている。 | 2x1 kg=0.45 fits=B han=-6 mov=19
    stk_t_hide | 赤革の緩衝銃床 | 赤革床 | pb_stk_fold.1 #99613f #493b2e *bird | 3550 | 2 | 柔らかい革を縫いつけた。肩のあざが減ったという。 | 2x1 kg=0.64 fits=B rec=-14 han=-9 stl=8
    stk_t_cedar | 潮杉の折り台尻 | 潮杉床 | pb_stk_wood.1 #99613f #493b2e *bird | 4000 | 3 | 潮で木目が浮いた。構えるたび、頬の同じ所に当たる。 | 2x1 kg=0.67 fits=B acc=18 han=-6
    stk_t_latch | 二段留めの折り銃床 | 二段床 | pb_stk_fold.2 #576044 #9eac94 *fish | 6300 | 3 | 弾倉を抜くときだけ、肩当てを一段縮める仕掛け。 | 2x1 kg=0.54 fits=B rld=25 stl=-6
    stk_t_flight | 鳥骨の軽い銃床 | 鳥骨床 | tp_loop.3 #6f5046 #5ba797 *crab | 22200 | 4 | 骨の空洞を調べた職人が、軽さを追い込んだ細工。 | 2x1 kg=0.34 fits=B mov=22 han=12 rel=-9
    stk_t_beam | 鉄橋の精密折り銃床 | 鉄橋床 | pb_stk_fold.3 #6f5046 #5ba797 *crab | 38200 | 5 | 斜材を組んで力を受ける。構えるには少し重い。 | 2x1 kg=0.76 fits=B rec=-22 han=-12 acc=13
    stk_t_ski | 古いスキー板の銃床 | 板の床 | pb_stk_chas #8d8b81 #3a5056 *wave | 1150 | 1 | 雪のない町まで流れ着いた板。よく手になじむ。 | 2x1 kg=0.71 fits=C han=14 stl=-5
    stk_t_bone | 仮組みの狙撃銃床 | 仮組床 | tp_loop.4 #788992 #4b5056 *crane | 1400 | 1 | 穴だらけの枠をそのまま使う。衝撃は直に来る。 | 2x1 kg=0.55 fits=C han=18 rec=6
    stk_t_hill | 山道の軽量台尻 | 山道床 | pb_stk_chas.1 #99613f #493b2e *bird | 3200 | 2 | 山での運びやすさを優先した。肩には厚い布を当てたい。 | 2x1 kg=0.56 fits=C mov=20 rec=6
    stk_t_bench | 据え台の射撃銃床 | 据台床 | pb_stk_prec.1 #99613f #493b2e *bird | 3850 | 2 | ベンチの上で水平を保つための台尻。移動には向かない。 | 2x1 kg=0.83 fits=C acc=22 mov=-10
    stk_t_bag | 砂入りの肩受け | 砂受 | pb_stk_chas.2 #576044 #9eac94 *fish | 5900 | 3 | 小さな袋に砂が詰まっている。肩の形に沈む。 | 2x1 kg=0.97 fits=C rec=-22 mov=-7
    stk_t_view | 物見の高さ調整床 | 物見床 | pb_stk_prec.2 #576044 #9eac94 *fish | 7500 | 3 | 高さを合わせた頬当てで、一度離した目が狙いに戻る。 | 2x1 kg=0.75 fits=C stl=22 acc=6 rld=-8
    stk_t_pine | 赤松の積層精密床 | 赤松床 | pb_stk_chas.3 #6f5046 #5ba797 *crab | 16700 | 4 | 年輪を交互に重ねた。乾いた日も寸法がぶれない。 | 2x1 kg=0.85 fits=C acc=20 stl=14 mov=-12
    stk_t_reef | 岩棚の浮き台尻 | 岩棚床 | tp_loop.5 #39434b #d79053 *paw | 25800 | 5 | 枠の中にもう一つの台尻が浮く。わずかな揺れも嫌う人に。 | 2x1 kg=0.77 fits=C acc=18 rec=-18 han=-16
    stk_t_scoop | ひしゃくの短台尻 | ひしゃく | pb_stk_bird #8d8b81 #3a5056 *wave | 1100 | 1 | 水くみ場のひしゃくと同じ柄の形。素早く抜いて、両腕で止める。 | 2x1 kg=0.21 fits=D han=16 rec=6
    stk_t_timber | 杉丸太の散弾銃床 | 杉床 | pb_stk_wood.2 #576044 #9eac94 *fish | 700 | 1 | 山で折った銃床の代わり。まだ木の匂いがする。 | 2x1 kg=0.64 fits=D rec=-11 acc=-6
    stk_t_sponge | 浮き具の弾性銃床 | 浮具床 | pb_stk_shot #8d8b81 #3a5056 *wave | 1700 | 2 | 捨てられた浮き具の切れ端を詰めた。撃った衝撃が長く残らない。 | 2x1 kg=0.48 fits=D stl=18 han=-6
    stk_t_brush | 藪抜けの輪形台尻 | 藪抜床 | tp_loop.6 #4b4643 #b6c8c6 *leaf | 2250 | 2 | 木の枝に当たっても先が滑る。曲がり角にも向く。 | 2x1 kg=0.32 fits=D han=8 acc=-7 mov=12
    stk_t_lumber | 柾目の猟師台尻 | 柾目床 | pb_stk_wood.3 #6f5046 #5ba797 *crab | 5700 | 3 | 冬の山で動かずに獲物を待つ。一枚板の木目が細かい。 | 2x1 kg=0.68 fits=D acc=22 mov=-8
    stk_t_fed | 予備弾入れの散弾台尻 | 予備床 | pb_stk_shot.1 #99613f #493b2e *bird | 6900 | 3 | 台尻をくり抜いた弾入れから、手元で次を用意できる。重さには注意。 | 2x1 kg=0.72 fits=D rld=25 mov=-10 rec=-6
    stk_t_shrike | 早撃ち用の短い握り | 早撃床 | pb_stk_bird #99613f #493b2e *bird | 24100 | 4 | 肩に当てずに撃つための短柄。手元で跳ねる。 | 2x1 kg=0.27 fits=D mov=15 han=25 rec=11
    stk_t_shell | 浜千鳥の重ね銃床 | 千鳥床 | pb_stk_shot.2 #576044 #9eac94 *fish | 57000 | 5 | 貝殻を重ねたような緩衝板。重い散弾でも構えを崩しにくい。 | 2x1 kg=0.73 fits=D rec=-25 stl=15 mov=-11
    stk_t_wire | 傘骨の折り台 | 傘骨床 | pb_stk_wire #8d8b81 #3a5056 *wave | 650 | 1 | 風で曲がった傘の骨のような細さ。持ち運びは楽だ。 | 2x1 kg=0.16 fits=E han=12 rec=5
    stk_t_rail | 手すりの輪形銃床 | 手摺床 | tp_loop.7 #9b8252 #d5bd8b *flower | 1300 | 1 | 手すりと同じ太さの輪。顎を当てれば狙いを戻しやすい。 | 2x1 kg=0.27 fits=E stl=16 mov=-6
    stk_t_foam | 浮き巻きの針金床 | 浮巻床 | pb_stk_wire.1 #99613f #493b2e *bird | 2200 | 2 | 網の浮きを巻いた。細い線が肩に食い込みにくい。 | 2x1 kg=0.29 fits=E rec=-16 mov=-6
    stk_t_ramp | 急階段の短い銃床 | 階段床 | pb_stk_skel.1 #99613f #493b2e *bird | 3100 | 2 | 階段で上下に振っても当たらないよう、前と後ろを削ってある。 | 2x1 kg=0.31 fits=E mov=8 han=15 acc=-7
    stk_t_cord | 組み糸の軽量銃床 | 糸銃床 | pb_stk_wire.2 #576044 #9eac94 *fish | 4700 | 3 | 細い針金の間に糸を張って頬を受ける。軽く乾きやすい。 | 2x1 kg=0.22 fits=E stl=14 mov=12 rec=8
    stk_t_fork | 双又の前進銃床 | 双又床 | tp_loop.8 #375754 #ad8c64 *maple | 9100 | 3 | 走る肩を二又で挟む。腰が動いても銃口は跳ねにくい。 | 2x1 kg=0.39 fits=E mov=16 rec=-12 han=-10
    stk_t_lock | 伸び止めの二重銃床 | 二重床 | pb_stk_wire.3 #6f5046 #5ba797 *crab | 20000 | 4 | 骨を二本に重ねた。たわみを嫌う警備隊の指定品。 | 2x1 kg=0.47 fits=E stl=20 rec=-14 han=-10
    stk_t_kite | 凧骨の格子銃床 | 凧骨床 | pb_stk_skel.2 #576044 #9eac94 *fish | 45200 | 5 | 張り合わせた細い板がしなる。左右への動きに強い。 | 2x1 kg=0.28 fits=E mov=25 acc=12 rec=8

    @ slot=inr
    inr_t_pin | 小巻きの拳銃ばね | 巻ばね | pb_inr_spring #4b645a #beb99a *wave | 1350 | 1 | 細く巻いた交換用。間を置いて撃つと狙いが安定する。 | kg=0.026 fits=pistol stl=15 rpm=-3
    inr_t_cap | 船具の遊底つまみ | 船つまみ | pb_inr_lever #4b645a #beb99a *wave | 500 | 1 | 真鍮の船具を遊底に載せた。重みで跳ねが鈍る。出っ張りに注意。 | kg=0.035 fits=pistol han=-7 rec=-9
    inr_t_wire | 競技場の細引き金 | 細引金 | pb_inr_trig #4b645a #beb99a *wave | 3600 | 2 | 指一本で静かに落ちる。競技のあとは毎回手入れをした。 | kg=0.041 fits=pistol acc=18 rel=-6
    inr_t_tooth | 波溝の小歯車 | 波歯車 | tp_cam #4b645a #beb99a *wave | 4050 | 2 | かみ合う溝が小波の形。急ぐ力を抑えて長く使う。 | kg=0.054 fits=pistol rel=22 rpm=-3
    inr_t_spring | 埠頭の短い撃針 | 短撃針 | pb_inr_small #4b645a #beb99a *wave | 7300 | 3 | 速射を競った班の小さな部品。指が追いつく人向け。 | kg=0.03 fits=pistol rpm=6 stl=16 rel=-5
    inr_t_race | 射場長の二段引き金 | 二段引 | pb_inr_trig.1 #424c54 #cdd4c9 *bird | 14500 | 4 | 浅い所で一度止まる。最初の一発に集中できる。 | kg=0.061 fits=pistol acc=25 rpm=-4
    inr_t_flex | 細線の連射ばね | 細線 | pb_inr_spring.1 #424c54 #cdd4c9 *bird | 1600 | 1 | 弾を送る足だけが速くなる。反動の面倒までは見てくれない。 | kg=0.046 fits=smg rpm=5 rec=6 rld=10
    inr_t_latch | 橋爪の弾倉止め | 橋爪 | pb_inr_lever.1 #424c54 #cdd4c9 *bird | 1250 | 1 | つまみが大きく、見なくても指が掛かる。 | kg=0.038 fits=smg rld=14 mov=-4
    inr_t_block | 制振材の短い当て | 制振材 | pb_inr_buf #4b645a #beb99a *wave | 1950 | 2 | 振動を飲み込む黒い塊。連射の間が開く。 | kg=0.105 fits=smg rpm=-4 stl=19
    inr_t_skiff | 小艇用の遊底 | 小艇底 | pb_inr_bolt #4b645a #beb99a *wave | 3750 | 2 | 何度も油に漬けた。海の上での不調を嫌った作り。 | kg=0.17 fits=smg rel=24 han=-7
    inr_t_fan | 扇形の連射調速板 | 扇調速 | tp_cam.1 #424c54 #cdd4c9 *bird | 7200 | 3 | 扇のぎざぎざが作動の間を縮める。手入れに時間がかかる。 | kg=0.092 fits=smg rpm=5 stl=17 rel=-5
    inr_t_storm | 突風の軽量遊底 | 突風底 | pb_inr_bolt.1 #424c54 #cdd4c9 *bird | 49300 | 5 | 記録を狙う速射用。駆け抜けるあいだに、弾倉が急に軽くなる。 | kg=0.129 fits=smg rpm=6 rec=5 mov=25
    inr_t_feed | 引き手の長い装填爪 | 装填爪 | pb_inr_lever.2 #8d8b81 #3a5056 *fish | 500 | 1 | 装填を急ぐ人のための長い爪。袖口に掛かることがある。 | kg=0.08 fits=shotgun rld=11 mov=-6
    inr_t_ring | 古い猟銃の戻しばね | 猟ばね | pb_inr_spring.2 #8d8b81 #3a5056 *fish | 800 | 1 | 作動は遅いが素直に戻る。冬を何度も越した。 | kg=0.064 fits=shotgun rpm=-4 stl=13
    inr_t_rub | 散弾銃の緩衝輪 | 散緩輪 | pb_inr_buf.1 #424c54 #cdd4c9 *bird | 3200 | 2 | 柔らかい輪が肩に伝わる一撃を軽くする。 | kg=0.14 fits=shotgun rec=-18 han=-7
    inr_t_gun | 猟師の幅広引き金 | 幅広引 | pb_inr_trig.2 #8d8b81 #3a5056 *fish | 8800 | 3 | 指の腹全体で引く。小走りでも狙いをつけやすい。 | kg=0.072 fits=shotgun acc=5 mov=20 rpm=-4
    inr_t_wing | 水鳥用の強化爪 | 水鳥爪 | pb_inr_small.1 #424c54 #cdd4c9 *bird | 7400 | 3 | 濡れた弾をこぼさないように工夫した。雨の日の予備品。 | kg=0.066 fits=shotgun rel=20 rld=9 rpm=-5
    inr_t_cycle | 巻き上げ式の送り輪 | 送り輪 | tp_cam.2 #8d8b81 #3a5056 *fish | 23200 | 4 | 次の弾が早く回る。続けて撃つと大きく跳ねる。 | kg=0.165 fits=shotgun rpm=6 rld=25 rec=6
    inr_t_line | 青線の予備ばね | 青線 | pb_inr_spring #99613f #493b2e *crab | 1600 | 1 | 工廠の検品を通った青い線。どの一本を入れても、同じ調子で戻る。 | kg=0.052 fits=rifle rpm=-3 stl=16
    inr_t_lobe | 大耳の遊底止め | 大耳 | pb_inr_lever #99613f #493b2e *crab | 1600 | 2 | 大きな耳は夜でも手探りでつかめる。 | kg=0.084 fits=rifle rld=16 mov=-4
    inr_t_pinion | 砂よけの撃針台 | 撃針台 | pb_inr_small.2 #8d8b81 #3a5056 *fish | 2550 | 2 | 砂浜での訓練が終わると、周りだけが汚れていた。 | kg=0.091 fits=rifle rel=14 mov=-6 acc=6
    inr_t_grip | 船腹形の曲げ引き金 | 船腹引 | pb_inr_trig.3 #99613f #493b2e *crab | 9600 | 3 | 船腹をたどるように指が落ちる。最初の狙いが乱れにくい。 | kg=0.059 fits=rifle acc=22 rec=4
    inr_t_rock | 流れ止めの歯板 | 歯板 | tp_cam.3 #99613f #493b2e *crab | 4500 | 3 | 素早く銃を戻す。歯の跡が深くなったら、交換の合図だ。 | kg=0.133 fits=rifle stl=21 han=-4
    inr_t_blast | 急流の整圧器 | 急流器 | pb_inr_gas #4b645a #beb99a *wave | 13600 | 4 | 連射の息をそろえる。整備班に何度も持ち込まれた。 | kg=0.19 fits=rifle rpm=5 rel=-6 stl=22
    inr_t_balance | 天秤の二重遊底 | 天秤底 | pb_inr_bolt.2 #8d8b81 #3a5056 *fish | 44700 | 5 | 海と陸の重みを釣り合わせたと職人が語る。動きが滑らかだ。 | kg=0.265 fits=rifle stl=23 han=-8 rec=-14
    inr_t_draw | 引き綱の装填棒 | 引綱棒 | pb_inr_lever.1 #576044 #9eac94 *crane | 850 | 1 | 綱を一本足しただけで、大きな手袋にも合うようになった。歩くと少し揺れる。 | kg=0.083 fits=dmr rld=14 mov=-6
    inr_t_head | 風読みの撃針 | 風撃針 | pb_inr_small #99613f #493b2e *crab | 3400 | 2 | 風がやんだ一瞬を狙う軽い部品。よく磨いて使う。 | kg=0.046 fits=dmr acc=6 rel=-5 han=14
    inr_t_slip | 精密銃の静止片 | 静止片 | pb_inr_buf.2 #8d8b81 #3a5056 *fish | 6400 | 3 | 狙いの揺れが早く止まる。そのぶん、弾倉の抜き差しは少し渋い。 | kg=0.145 fits=dmr stl=24 rld=-5
    inr_t_belt | 月輪の引き金 | 月輪引 | pb_inr_trig #576044 #9eac94 *crane | 10700 | 4 | 半月を二つ重ねた。ゆっくり引くと狙いが残る。 | kg=0.07 fits=dmr acc=12 stl=16 rpm=-5
    inr_t_return | 潮返しの復帰板 | 潮返板 | tp_cam.4 #576044 #9eac94 *crane | 58900 | 5 | 何度働かせても滑らかに戻る。潮の折り返しに例えられた。 | kg=0.14 fits=dmr stl=25 rel=15 rld=-6
    inr_t_knob | 港石の大つまみ | 港石 | pb_inr_lever.2 #6f5046 #5ba797 *paw | 550 | 1 | 丸い石を握って遊底を戻す。次の発射までが早い。 | kg=0.11 fits=sniper rpm=6 mov=-5
    inr_t_ringpin | 砂金色の撃針ばね | 砂金 | pb_inr_spring.1 #576044 #9eac94 *crane | 1650 | 2 | 金色のばねがじっと力をためる。空振りを嫌う部品。 | kg=0.075 fits=sniper rel=17 rpm=-3
    inr_t_cot | 寝台の重い遊底 | 寝台底 | pb_inr_bolt.3 #99613f #493b2e *crab | 5800 | 3 | 寝台のような広い溝で力を受ける。持ち替えには重い。 | 2x1 kg=0.38 fits=sniper rec=-22 han=-8
    inr_t_edge | 氷縁の直引き金 | 氷縁引 | pb_inr_trig.1 #6f5046 #5ba797 *paw | 17900 | 4 | 氷の縁のように、落ちる境目が指に伝わる。的が遠いほど差が出る。 | kg=0.062 fits=sniper acc=20 rpm=-5 rng=10
    inr_t_drop | 滴下試験の精密機構 | 滴下機 | tp_cam.5 #6f5046 #5ba797 *paw | 25800 | 5 | 滴る水で作動を調べた。狙いを動かす遊びがない。 | kg=0.17 fits=sniper acc=17 rel=17 rld=-9
    inr_t_cool | 機関銃の冷却金具 | 冷却具 | pb_inr_gas.1 #424c54 #cdd4c9 *bird | 1100 | 1 | 金物屋の箱に余っていた品。連射を少し抑えて、熱で狙いが揺らぐのを防ぐ。 | kg=0.17 fits=lmg stl=17 rpm=-5
    inr_t_drum | 巻き胴の給弾ばね | 給ばね | pb_inr_spring.2 #6f5046 #5ba797 *paw | 2300 | 2 | 帯を受ける口が広い。次の弾箱を滑り込ませやすい。 | kg=0.146 fits=lmg rld=18 rel=-5
    inr_t_coal | 黒鉄の反動受け | 黒鉄受 | pb_inr_bolt #576044 #9eac94 *crane | 6300 | 3 | 奥の重りに力を渡す。腰を据えて使う装置。 | 2x1 kg=0.41 fits=lmg rec=-17 stl=8 mov=-8
    inr_t_prop | 羽車の高速送り | 羽車 | tp_cam.6 #788992 #4b5056 *leaf | 16500 | 4 | 羽根の数だけ弾を送る。汚れをためると止まりやすい。 | kg=0.2 fits=lmg rpm=6 rld=25 rel=-9
    inr_t_watch | 夜通しの整圧棒 | 夜通棒 | pb_inr_gas.2 #8d8b81 #3a5056 *fish | 47000 | 5 | 夜通しの警戒を支えた。動きの渋さを感じにくい。 | kg=0.28 fits=lmg rel=25 stl=16 mov=-8
  `),
];
