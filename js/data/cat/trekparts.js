import { table } from './row.js';

export default [
  ...table('part', `
    mz_tk_sill | 水門の歯止め | 歯止め | kp_fin.0 #536065 #d58b67 *band | 670 | 1 | 段のついた厚い歯で跳ねを抑える。鉄橋の下ではひどく響く。 | slot=mz fits=X rec=-10 noi=12 kg=.18

    mz_tk_mat | 乾物屋のむしろ巻き | むしろ | kp_hush.1 #9d865f #794236 *wave | 700 | 1 | 音が丸くなる古い編み目。歩くたびに先の重さに振られる。 | slot=mz fits=X 2x1 sup=1 noi=-36 mov=-12 kg=.31

    mz_tk_bay | 貝拾いの火よけ | 火よけ | kp_hood.0 #447a73 #e3d7a9 *quarter | 690 | 1 | 貝のような小ぶりの口で光を隠す。さっと構えられるが、沖までは届かない。 | slot=mz fits=G flash=1 han=8 rng=-7 kg=.12

    mz_tk_knot | 船大工の節取り輪 | 節取り輪 | kp_fin.2 #8d663f #a8c2ba *gear | 630 | 1 | 木の節を抜いた跡に似た丸い口。すぐに揺れが収まるぶん、初めの狙いは粗い。 | slot=mz fits=G stl=12 acc=-6 kg=.24

    mz_tk_nest | ツバメ小屋の静音缶 | 静音缶 | kp_hush.3 #9a5141 #eed6ae *bird | 740 | 1 | 軒下の巣の近くでも音を立てにくい。離れた相手には力が落ちる。 | slot=mz fits=S 2x1 sup=1 noi=-36 rng=-13 kg=.23

    mz_tk_vane | 風見台の半月覆い | 半月覆い | kp_hood.2 #5e7684 #91bbae *moon | 620 | 1 | 光が漏れない浅い覆い。砂をかんでも動くが、弾が散りやすい。 | slot=mz fits=M flash=1 rel=8 acc=-6 kg=.09

    mz_tk_reef | 浅瀬の石止め | 石止め | kp_fin.3 #607652 #dcc48f *mount | 780 | 1 | 波に洗われた石のような重みで跳ねを受ける。歩くと手元が揺れる。 | slot=mz fits=L rec=-12 mov=-8 kg=.27
    mz_tk_reed | 川原の細竹口 | 細竹口 | kp_fin.1 #92996c #354d42 *leaf | 750 | 1 | 軽くて細い先に狙いが集まる。甲高い音が岸に返る。 | slot=mz fits=S acc=9 noi=9 kg=.14

    mz_tk_coal | 荷車の黒布筒 | 黒布筒 | kp_hush.0 #536065 #d58b67 *bars | 2300 | 2 | 二重の布が大きな音をのみ込む。動くと先がぶれ、汚れるとよく詰まる。 | slot=mz fits=X 2x1 sup=1 noi=-48 rel=-10 mov=-3 kg=.47

    mz_tk_rake | 田起こしの隠し爪 | 隠し爪 | kp_hood.1 #ad6455 #3d3c39 *leaf | 2900 | 2 | 爪の並びが火を隠して狙いをそろえる。服に引っかかりやすい。 | slot=mz fits=G flash=1 acc=13 han=-6 kg=.26

    mz_tk_pool | 水鏡の返し金 | 水鏡返し | kp_fin.3 #b4c5ba #355368 *ring | 2100 | 2 | 跳ねは増すが、狙いはすぐ元の所へ落ち着く。青い輪が目印。 | slot=mz fits=S stl=20 rec=6 kg=.13

    mz_tk_horn | 角笛の消炎口 | 消炎口 | kp_hood.3 #8a7947 #363d49 *arrow | 2800 | 2 | 光を外へ出さず、重い一撃が遠くまで残る。歩きながらでは先が振れる。 | slot=mz fits=M flash=1 dmg=4 rng=8 mov=-6 kg=.18

    mz_tk_bell | 渡し守の伏せ鐘 | 伏せ鐘 | kp_hush.2 #668d9c #e5dfbe *anchor | 2850 | 2 | 毛布を詰めたままの古い鐘。銃声を小さくするが、撃つたびに先が浮く。 | slot=mz fits=L 2x1 sup=1 noi=-45 rec=8 kg=.42

    mz_tk_brake | 坂下の止め車 | 止め車 | kp_fin.1 #b57b45 #3f5359 *gear | 2750 | 2 | 跳ねも戻りも短くする車輪。持ち上げるには少し力がいる。 | slot=mz fits=X rec=-9 stl=11 han=-8 kg=.29

    mz_tk_wool | 毛糸屋の音包み | 音包み | kp_hush.1 #795b6b #ecc170 *flower | 2350 | 2 | 音をやわらげる太い巻き糸。続けて撃つと一発ずつ間が空く。 | slot=mz fits=M 2x1 sup=1 noi=-40 rpm=-5 kg=.33

    mz_tk_kite | 海鳥追いの遠口 | 遠口 | kp_fin.2 #49637b #e8bd74 *bird | 2400 | 2 | 磯の向こうまで届く長い先。細かい砂には弱い。 | slot=mz fits=L rng=20 rel=-7 kg=.21

    mz_tk_fin | 朝市の魚のひれ | 魚のひれ | kp_hood.0 #607652 #dcc48f *fish | 2600 | 2 | 光を散らさず歩いたまま沖を狙える。強く跳ねるので二発目は遅れる。 | slot=mz fits=G flash=1 mov=9 rng=7 rec=6 kg=.14

    mz_tk_kiln | 炉前の灰色静音筒 | 灰静音筒 | kp_hush.2 #9eaaae #665030 *flame | 5150 | 3 | くすんだ外皮に音が吸われる。連射の間隔は広がる。 | slot=mz fits=L 2x1 sup=1 noi=-56 rpm=-8 kg=.49

    mz_tk_stem | 水路番の消炎柱 | 消炎柱 | kp_hood.2 #55604d #d8aa5d *tower | 5500 | 3 | 光を見せずに川向こうまで届き、銃口もすぐに戻る。最初の一発は散る。 | slot=mz fits=X flash=1 stl=15 rng=7 acc=-6 kg=.19

    mz_tk_frost | 霜夜の絹巻き | 絹巻き | kp_hush.3 #b4c5ba #355368 *snow | 5350 | 3 | 静かな一発を細い線に乗せる。歩くと線から外れる。 | slot=mz fits=M 2x1 sup=1 noi=-49 acc=6 mov=-14 kg=.32

    mz_tk_claw | 波止場の黒いかぎ爪 | 黒い爪 | kp_hood.1 #536065 #d58b67 *crab | 6000 | 3 | 光と跳ねを抑え、潮水にも強い。腰から上げるのに一息かかる。 | slot=mz fits=G flash=1 rel=11 rec=-10 han=-8 kg=.16

    mz_tk_coin | 両替所の穴あき銭 | 穴あき銭 | kp_fin.0 #c69f57 #435a48 *star | 6050 | 3 | 歩き撃ちでも弾をそろえる小さな丸板。金を打つような音が遠くまで響く。 | slot=mz fits=S mov=10 acc=11 noi=9 kg=.14
    mz_tk_beam | 造船台の小さい受け梁 | 受け梁 | kp_fin.1 #335965 #cea37c *ship | 5950 | 3 | 反動を小さくして早く静める。先を支えたままでは弾倉を替えにくい。 | slot=mz fits=L rec=-9 stl=16 rld=-8 kg=.22

    mz_tk_flax | 麻問屋の消音帯 | 消音帯 | kp_hush.0 #cdc0a0 #3b666d *band | 5200 | 3 | 薄く巻いた布が銃声を抑える。すぐに構えられるぶん、遠くで力を失う。 | slot=mz fits=M 2x1 sup=1 noi=-47 han=4 rng=-11 kg=.27

    mz_tk_shore | 朝焼けの火隠し窓 | 火隠し窓 | kp_hood.3 #6c5147 #dab16e *sun | 9200 | 3 | 小さな窓から遠くへ正確に届ける。光は見えず、手には強く返る。 | slot=mz fits=S flash=1 rng=14 acc=9 rec=6 kg=.17

    mz_tk_sled | 雪運びのそり金 | そり金 | kp_fin.2 #5e7684 #91bbae *snow | 6500 | 3 | そりのように反った厚い鉄が跳ねをよく吸い、一撃も重くする。構え直しは遅い。 | slot=mz fits=X dmg=5 rec=-15 han=-9 kg=.24

    mz_tk_wing | 夜渡りの双翼 | 双翼 | kp_hood.2 #385d55 #cf9260 *bird | 14600 | 4 | 暗がりに光を残さず、跳ねをほとんど感じさせない。弾は広がる。 | slot=mz fits=S flash=1 rec=-23 acc=-6 kg=.16

    mz_tk_peat | 炭焼き場の音取り筒 | 音取り筒 | kp_hush.2 #55604d #d8aa5d *mount | 15500 | 4 | 低く短い音と軽い跳ねに変える。重さで手が遅れ、手入れも欠かせない。 | slot=mz fits=M 2x1 sup=1 noi=-61 rec=-5 han=-7 rel=-8 kg=.35

    mz_tk_sun | 岬の長い日よけ | 長日よけ | kp_hood.0 #416e8c #e5ceab *sun | 18600 | 4 | 先の光を覆い、向こう岸へも強く届ける。移動中の狙いは頼りない。 | slot=mz fits=L flash=1 rng=23 dmg=5 mov=-10 kg=.29

    mz_tk_shell | 深海用の静かな外殻 | 静かな殻 | kp_hush.3 #335965 #cea37c *fish | 19200 | 4 | 長い殻が音と跳ねを受ける。構えたまま歩くと、先が大きく流れる。 | slot=mz fits=X 3x1 sup=1 noi=-65 mov=-12 rec=-3 kg=.58

    mz_tk_leaf | 矢羽工の整え板 | 整え板 | kp_fin.0 #447a73 #e3d7a9 *leaf | 15000 | 4 | 細かな筋が弾をそろえ、次の狙いもすぐ戻る。持ち替えるとき、袖に引っかかる。 | slot=mz fits=G acc=21 stl=9 han=-10 kg=.24

    mz_tk_flash | 花火師の昼の星 | 昼の星 | kp_hood.1 #9a5141 #eed6ae *star4 | 41800 | 5 | 飛び出しながらでも狙いが合い、一発が重い。光はなくても、音で居場所が割れる。 | slot=mz fits=S flash=1 dmg=6 mov=19 noi=14 kg=.14

    mz_tk_drum | 潜水鐘の二重消音器 | 二重の鐘 | kp_hush.1 #8d9f92 #613f43 *helm | 36000 | 5 | 光も音も奥に沈め、揺れを早く静める。重い先は足の動きについてこない。 | slot=mz fits=G 2x1 sup=1 noi=-63 flash=1 stl=7 mov=-14 kg=.53

    mz_tk_jade | 宝石台の四つ割り口 | 四つ割り | kp_hood.3 #447a73 #e3d7a9 *hex | 53300 | 5 | 光を隠す四つの面が跳ねを抑え、弾を集める。砂つぶ一つで詰まりやすい。 | slot=mz fits=L flash=1 rec=-17 acc=16 rel=-12 kg=.32

    st_tk_fork | 網元の二また目印 | 二また | kp_notch.0 #55604d #d8aa5d *fish | 1050 | 1 | 低い二つの山の間にすぐ狙いがつく。弾を替えやすいが遠くは苦手だ。 | slot=st fits=hand zoom=1.08 han=8 rld=6 rng=-7 kg=.06
    st_tk_lily | 池の浮き葉窓 | 浮き葉 | kp_notch.1 #607652 #dcc48f *leaf | 650 | 1 | 丸い葉の中央に小さな点が残る。足を止めればよく当たり、歩くと流れる。 | slot=st fits=hand zoom=1.25 acc=8 mov=-8 kg=.12
    st_tk_gull | 岸走りの白い線 | 白い線 | kp_notch.2 #668d9c #e5dfbe *bird | 920 | 1 | 動きながらでも白い線を追える。高いふちが服に当たって抜きにくい。 | slot=st fits=hand zoom=1.12 mov=11 han=-7 kg=.08

    st_tk_arch | 門番の石のアーチ | 石の門 | kp_bead.0 #5e7684 #91bbae *mount | 820 | 1 | 門の内側へすぐ狙いが戻る。撃つたびの跳ねは大きく、両手に響く。 | slot=st fits=long zoom=1.32 stl=9 rec=6 kg=.17
    st_tk_rush | 川船の平たい板 | 平たい板 | kp_bead.1 #8d663f #a8c2ba *ship | 950 | 1 | 風を受けない低い板ですぐ構えられる。遠い岸では力が落ちる。 | slot=st fits=long zoom=1.09 han=13 rng=-7 kg=.12

    st_tk_pine | 松林の竹のぞき | 竹のぞき | kp_scope.0 #92996c #354d42 *leaf | 800 | 1 | 竹の節に似た筒の中で、遠い枝先までよく狙える。肩に上げる手は遅れる。 | slot=st fits=long 2x1 zoom=1.56 acc=6 han=-9 kg=.21

    st_tk_loom | 機織り場の太い横糸 | 横糸 | kp_bead.2 #795b6b #ecc170 *bars | 880 | 1 | 左右に動いても糸がよく見える。細かな的は糸の太さに隠れてしまう。 | slot=st fits=long zoom=1.21 mov=11 acc=-7 kg=.14
    st_tk_sand | 砂運びの丸窓 | 砂の丸窓 | kp_bead.3 #9d865f #794236 *ring | 820 | 1 | 風に砂が交じっても詰まりにくい。窓の揺れが収まるまでが少し長い。 | slot=st fits=long zoom=1.16 rel=11 stl=-7 kg=.19

    st_tk_tack | 製図台の針先 | 針先 | kp_notch.3 #6c5147 #dab16e *dot | 2350 | 2 | 小さな点に弾がよく集まる。細かい粉が入ると動きが悪い。 | slot=st fits=hand zoom=1.27 acc=12 rel=-6 kg=.12
    st_tk_rudder | 船底の小さなかじ | 小かじ | kp_notch.1 #385d55 #cf9260 *anchor | 2800 | 2 | 波に足を取られても跳ねとぶれを抑える。弾倉を替える手は遅くなる。 | slot=st fits=hand zoom=1.13 mov=11 rec=-8 rld=-10 kg=.08
    st_tk_beach | 水入りの浮き玉鏡 | 浮き玉鏡 | kp_notch.2 #b4c5ba #355368 *wave | 2700 | 2 | 水平が戻るのを待たずに次を狙える。歩きながらでは中の線がずれる。 | slot=st fits=hand zoom=1.41 stl=15 mov=-6 kg=.19

    st_tk_oak | 船材の見張り枠 | 船材枠 | kp_bead.2 #b57b45 #3f5359 *shield | 2250 | 2 | 角の厚い木枠で跳ねは小さい。のぞき穴が広く、正確には合わせにくい。 | slot=st fits=long zoom=1.38 rec=-12 acc=-6 kg=.22

    st_tk_pier | 一番桟橋の荷札読み | 荷札読み | kp_scope.1 #447a73 #e3d7a9 *anchor | 3500 | 2 | 遠くの荷札まで読める長い鏡。弾はよく届くが、取り出すのに手間取る。 | slot=st fits=long 2x1 zoom=1.86 rng=12 han=-7 kg=.35

    st_tk_swift | 走り番の細窓 | 細窓 | kp_bead.3 #ad6455 #3d3c39 *paw | 2900 | 2 | 足を動かしても線が流れにくく、次の狙いも戻る。離れた所では力が足りない。 | slot=st fits=long zoom=1.12 mov=15 stl=5 rng=-9 kg=.14
    st_tk_beacon | 対岸標の赤い点 | 赤い点 | kp_bead.0 #9a5141 #eed6ae *star4 | 2850 | 2 | 点が的に重なるのが早くて正確だ。撃ったときの跳ねだけは大きい。 | slot=st fits=long zoom=1.24 acc=9 stl=7 rec=6 kg=.13

    st_tk_awake | 夜警の暗視板 | 暗視板 | kp_lumen.0 #55604d #d8aa5d *moon | 2200 | 2 | 暗がりでも次の狙いに早く戻れる。見えた遠い所まで弾の力は持たない。 | slot=st fits=long zoom=1.32 nv=14 stl=16 rng=-8 kg=.23

    st_tk_loop | 帆柱の抜き輪 | 抜き輪 | kp_bead.1 #c69f57 #435a48 *ring | 2450 | 2 | 目の高さに合わせるのが早い大きな輪。続けて撃つと上に浮く。 | slot=st fits=long zoom=1.19 han=18 rec=6 kg=.17

    st_tk_pend | 港時計の振り子窓 | 振り子 | kp_notch.3 #49637b #e8bd74 *tower | 5550 | 3 | 小さく揺れてすぐ止まる。持ち替えも早いが、歩きながらでは狙いが定まらない。 | slot=st fits=hand zoom=1.32 stl=13 han=9 mov=-7 kg=.16

    st_tk_pearl | 夜市の真珠増光鏡 | 真珠の夜 | kp_lumen.0 #cdc0a0 #3b666d *star4 | 6350 | 3 | 乳白の窓が暗い岸を映す。跳ねが減り遠くまで届くが、歩くと像が流れる。 | slot=st fits=hand zoom=1.16 nv=19 rec=-13 rng=9 mov=-7 kg=.14

    st_tk_glass | 船長の手のひら望遠鏡 | 船長鏡 | kp_scope.2 #49637b #e8bd74 *ship | 5450 | 3 | 拳銃の弾を沖まで送り、的も近くに引き寄せる。歩きながらでは細い線を追えない。 | slot=st fits=hand 2x1 zoom=1.63 rng=17 mov=-6 kg=.22
    st_tk_heel | 船具庫の厚い接眼筒 | 厚い筒 | kp_scope.3 #536065 #d58b67 *helm | 4850 | 3 | 太い輪が反動を受けて遠い的を逃しにくい。持ち上げるには力がいる。 | slot=st fits=long 2x1 zoom=1.77 rec=-13 han=-8 kg=.31

    st_tk_dance | 祭り船の踊り窓 | 踊り窓 | kp_bead.3 #9a5141 #eed6ae *flower | 7100 | 3 | 踊る足でも点がずれにくい。潮をかぶったままでは動きが渋い。 | slot=st fits=long zoom=1.26 mov=19 acc=4 rel=-10 kg=.18

    st_tk_curve | 丘道の二重目盛り | 二重目盛 | kp_scope.2 #9d865f #794236 *mount | 6300 | 3 | 次の狙いがすぐに戻る遠見の筒。刻んだ線が太く、一発ずつの狙いは粗い。 | slot=st fits=long 2x1 zoom=2.07 stl=17 acc=-8 kg=.41
    st_tk_weft | 縫い場の細糸鏡 | 細糸鏡 | kp_scope.0 #8d9f92 #613f43 *bars | 5750 | 3 | 細い糸の十字で、遠くの的も正確に狙える。撃つたびに肩に響く。 | slot=st fits=long 2x1 zoom=1.57 acc=14 rec=5 kg=.27

    st_tk_bar | 屋内巡りの横木 | 横木 | kp_bead.0 #8d663f #a8c2ba *band | 6500 | 3 | 低い横棒がすぐ目の前に来て、撃っても早く戻る。建物の外では弾の届きが悪い。 | slot=st fits=long zoom=1.13 han=19 stl=9 rng=-10 kg=.16

    st_tk_well | 水番の深い暗視筒 | 水番の夜 | kp_lumen.1 #49637b #e8bd74 *drop | 4600 | 3 | 井戸の底ほど暗くても、止まれば遠くをよく狙える。動く足にはなじまない。 | slot=st fits=long 2x1 zoom=1.52 nv=28 rng=14 acc=6 mov=-10 kg=.34

    st_tk_seal | 造船所の水よけ鏡 | 水よけ鏡 | kp_bead.1 #335965 #cea37c *gear | 6000 | 3 | 下が広く開いていて弾を替えやすい。潮に強いが、撃つとよく跳ねる。 | slot=st fits=long zoom=1.37 rel=13 rld=10 rec=7 kg=.25

    st_tk_firefly | ヨシ原の熱感小窓 | 熱感小窓 | kp_lumen.2 #6c5147 #dab16e *flame | 13400 | 4 | 構えるとすぐに人のぬくもりが浮かぶ。枠のすき間に細かいごみが入りやすい。 | slot=st fits=hand zoom=1.36 heat=8 han=13 rel=-6 kg=.24

    st_tk_hare | 野道の跳ね耳 | 跳ね耳 | kp_notch.0 #795b6b #ecc170 *paw | 16500 | 4 | さっと上げて歩いても、二つの耳が狙いを支える。一発ごとの跳ねは強い。 | slot=st fits=hand zoom=1.13 mov=22 han=8 rec=7 kg=.12

    st_tk_star | 沖見台の星明かりの筒 | 星の筒 | kp_lumen.1 #385d55 #cf9260 *star | 14000 | 4 | かすかな光を集め、遠い一点を拾う。弾を替える手は空くが、歩くとぶれる。 | slot=st fits=long 2x1 zoom=1.76 nv=35 acc=14 rld=10 mov=-11 kg=.47
    st_tk_bath | 湯気越しの熱源鏡 | 湯気越し | kp_lumen.3 #ad6455 #3d3c39 *eye | 16600 | 4 | 霧の中でも、熱のある影へ狙いを早く戻せる。足を止めて使う重さだ。 | slot=st fits=long 2x1 zoom=1.47 heat=10 stl=13 mov=-8 kg=.56

    st_tk_needle | 検品所の十字針 | 十字針 | kp_bead.2 #b4c5ba #355368 *cross | 17500 | 4 | さっと上げた先で針が一点に重なる。ほこりを吸うと調子を落とす。 | slot=st fits=long zoom=1.18 han=13 acc=17 rel=-11 kg=.25

    st_tk_peak | 測量隊の尾根越し | 尾根越し | kp_scope.3 #5e7684 #91bbae *mount | 15200 | 4 | 山から山まで見通し、弾もそこまで届く。持って歩くと鏡の先が横に流れる。 | slot=st fits=long 3x1 zoom=2.15 rng=22 mov=-9 kg=.61

    st_tk_porch | 港役所の金縁暗視鏡 | 金縁暗視 | kp_lumen.1 #8a7947 #363d49 *crown | 36300 | 5 | 暗くても弾をそろえ、揺れをすぐ静める。金のふちが重く、抜くには時間がかかる。 | slot=st fits=hand 2x1 zoom=1.72 nv=39 acc=19 stl=8 han=-10 kg=.29
    st_tk_wake | 霧を割る熱見筒 | 熱見筒 | kp_lumen.3 #668d9c #e5dfbe *wave | 31200 | 5 | 遠い熱源が青い輪に浮かび、反動にもずれにくい。歩き撃ちでは輪が泳ぐ。 | slot=st fits=long 3x1 zoom=1.95 heat=12 rec=-11 mov=-12 kg=.68

    st_tk_prism | 岬の遠洋プリズム鏡 | 遠洋鏡 | kp_scope.1 #9eaaae #665030 *hex | 53900 | 5 | 四角い光の奥で遠くの狙いが決まる。肩まで運ぶ間に、足の速い相手は消える。 | slot=st fits=long 2x1 zoom=2.12 acc=18 rng=10 han=-12 kg=.45

    tac_tk_key | 夜番の鍵穴灯 | 鍵穴灯 | kp_beam.0 #b57b45 #3f5359 *key | 850 | 1 | 腰からすぐに抜けて、手元だけを照らす。小さなふたが緩むと、砂が入りやすい。 | slot=tac fits=hand lamp=1 han=11 rel=-7 kg=.07

    tac_tk_stitch | 仕立て屋の光の針 | 光の針 | kp_dot.1 #9a5141 #eed6ae *arrow | 900 | 1 | 縫い目ほど細い赤い点で歩き撃ちを助ける。弾を替えやすいが跳ねやすい。 | slot=tac fits=hand laser=1 mov=7 rld=5 rec=8 kg=.08

    tac_tk_cup | 親子船の足元灯 | 足元灯 | kp_beam.0 #335965 #cea37c *ship | 740 | 1 | 浅い皿がわずかな光を返し、跳ねを抑える。動くと皿が左右に振られる。 | slot=tac fits=hand lamp=1 rec=-8 mov=-6 kg=.13
    tac_tk_bell | 点検口の片目ライト | 片目 | kp_beam.0 #9eaaae #665030 *eye | 880 | 1 | 暗い口の奥に狙いを付けやすい。横に出た金具が、構える手に当たる。 | slot=tac fits=long lamp=1 acc=9 han=-7 kg=.16

    tac_tk_fly | 川釣りの赤い毛針 | 赤毛針 | kp_dot.0 #9d865f #794236 *fish | 950 | 1 | 光の点が歩く足についてくる。糸のように細く、離れると弾も頼りない。 | slot=tac fits=long laser=1 mov=10 rng=-8 kg=.09

    tac_tk_lantern | 石畳の見回り灯 | 見回り灯 | kp_beam.1 #8d9f92 #613f43 *tower | 730 | 1 | 明るい丸の中へ狙いが早く戻る。跳ねた直後だけ丸が大きく上がる。 | slot=tac fits=long lamp=2 stl=9 rec=6 kg=.19

    tac_tk_signal | 商店街の光る矢 | 光る矢 | kp_dot.2 #49637b #e8bd74 *arrow | 670 | 1 | 抜いてすぐに線の先を合わせられる。横へ動くたびに矢が外れる。 | slot=tac fits=long laser=1 han=11 mov=-9 kg=.11

    tac_tk_stamp | 銀行の手元検査灯 | 検査灯 | kp_beam.2 #668d9c #e5dfbe *hex | 2000 | 2 | 紙の細い線まで読める灯りで、的を正確に狙える。歩きながらでは精度が落ちる。 | slot=tac fits=hand lamp=2 acc=12 mov=-6 kg=.12

    tac_tk_dart | 露店の的当て光 | 的当て | kp_dot.3 #ad6455 #3d3c39 *star | 1860 | 2 | 点を見つけたときには、もう構え終わっている。軽い頭が一発ごとに跳ねる。 | slot=tac fits=hand laser=1 han=15 rec=6 kg=.1

    tac_tk_wick | 荷ほどきの二つ目灯 | 二つ目灯 | kp_duo.0 #447a73 #e3d7a9 *ring | 2150 | 2 | 上の光点がすぐに戻り、下の灯りが手元を照らす。厚みがあり、出すのに手間取る。 | slot=tac fits=hand lamp=1 laser=1 stl=15 han=-8 kg=.16

    tac_tk_case | 工具箱の作業灯 | 工具箱灯 | kp_beam.1 #c69f57 #435a48 *gear | 2750 | 2 | 厚い箱で砂を防ぎ、揺れもすぐ止める。光のふちが広がり、細かな狙いは苦手だ。 | slot=tac fits=long lamp=2 rel=12 stl=6 acc=-6 kg=.24

    tac_tk_frog | 田んぼの緑のしずく | 緑の粒 | kp_dot.2 #607652 #dcc48f *drop | 2100 | 2 | 緑の点が一度跳ねると、すぐに同じ高さに戻る。歩くと位置がずれる。 | slot=tac fits=long laser=1 stl=15 mov=-6 kg=.15

    tac_tk_drift | 浮き道のゆらぎ灯 | ゆらぎ灯 | kp_beam.2 #8d663f #a8c2ba *wave | 2350 | 2 | 揺れる板の上を歩いても、灯りの先に弾が集まる。止まって細かく狙うと散る。 | slot=tac fits=long lamp=2 mov=16 acc=-7 kg=.28

    tac_tk_iron | 鉄橋の合わせライト | 合わせ灯 | kp_duo.0 #536065 #d58b67 *bars | 2600 | 2 | 鉄の重みが跳ねを抑え、薄い明かりに点が残る。弾倉の入れ替えにはひと手間かかる。 | slot=tac fits=long lamp=1 laser=1 rec=-13 rld=-8 kg=.18

    tac_tk_pin | 組み木の光釘 | 光釘 | kp_dot.1 #92996c #354d42 *bolt | 2700 | 2 | 木に打った印のように点が決まる。調子は長持ちするが跳ねが増す。 | slot=tac fits=long laser=1 acc=11 rel=5 rec=7 kg=.11

    tac_tk_willow | 川沿いの流し灯 | 流し灯 | kp_duo.1 #55604d #d8aa5d *leaf | 5850 | 3 | 揺れる足場でも光点を保ち、すぐに弾を替えられる。一発の揺れは長く残る。 | slot=tac fits=hand lamp=2 laser=1 mov=11 rld=9 stl=-9 kg=.17

    tac_tk_score | 採点台の丸い光印 | 光印 | kp_dot.0 #ad6455 #3d3c39 *dot | 6150 | 3 | 赤い丸で狙いが決まり、すぐに戻る。手首には強い跳ねが返る。 | slot=tac fits=hand laser=1 acc=13 stl=9 rec=8 kg=.14

    tac_tk_anchor | 船宿の重し灯 | 重し灯 | kp_beam.1 #6c5147 #dab16e *anchor | 6050 | 3 | 重い輪が跳ねを受けて、光の向きが変わりにくい。離れると弾の力が鈍る。 | slot=tac fits=hand lamp=2 rec=-19 rng=-8 kg=.24
    tac_tk_search | 探し船の白い投光器 | 白投光器 | kp_beam.3 #b4c5ba #355368 *sun | 5000 | 3 | 小船一つを浮かび上がらせる強い光。細かく狙えるが、構えるには腕の力がいる。 | slot=tac fits=long 2x1 lamp=3 acc=15 han=-6 kg=.33

    tac_tk_speed | 駅伝の光のたすき | たすき | kp_dot.3 #cdc0a0 #3b666d *band | 6100 | 3 | ひと振りで狙いに入れ、線の戻りも早い。肩の跳ねまでは受け切れない。 | slot=tac fits=long laser=1 han=18 stl=6 rec=7 kg=.15

    tac_tk_loft | 屋根裏の双眼灯 | 屋根裏灯 | kp_duo.1 #92996c #354d42 *eye | 5100 | 3 | 暗い屋根裏で小さな点が正確に戻る。動きながらでは二つの光が離れる。 | slot=tac fits=long lamp=2 laser=1 stl=15 acc=5 mov=-9 kg=.3

    tac_tk_north | 山道の道先ライト | 道先灯 | kp_beam.0 #9d865f #794236 *mount | 6800 | 3 | 頼りない細い光でも、構えは早く弾が遠くまで届く。跳ねると光が木の上に飛ぶ。 | slot=tac fits=long lamp=1 rng=14 han=11 rec=6 kg=.17

    tac_tk_level | 水平器の青い光点 | 青い光点 | kp_dot.2 #416e8c #e5ceab *wave | 5650 | 3 | 青い点の下に重みがあって跳ねにくい。泥が回ると詰まりやすい。 | slot=tac fits=long laser=1 rec=-19 rel=-9 kg=.24

    tac_tk_clerk | 切符切りの穴あき灯 | 切符灯 | kp_duo.1 #5e7684 #91bbae *quarter | 17100 | 4 | 小さな穴が光の中に点を打つ。早く正確に構えられるが、歩くとふちが揺れる。 | slot=tac fits=hand lamp=2 laser=1 han=17 acc=9 mov=-8 kg=.12

    tac_tk_trail | 救助隊の先行ライト | 先行灯 | kp_beam.3 #9a5141 #eed6ae *shield | 23400 | 4 | 明るい道を歩くように撃てて、揺れも早く収まる。取り出すときは大きな頭が邪魔になる。 | slot=tac fits=hand lamp=3 mov=16 stl=12 han=-7 kg=.19

    tac_tk_dock | 船だまりの遠見灯 | 遠見灯 | kp_duo.2 #335965 #cea37c *star | 17100 | 4 | 広く強い光に細い点が一つ。弾がよく集まるのは、明かりの手前までだ。 | slot=tac fits=long lamp=3 laser=1 acc=19 rng=-6 kg=.23

    tac_tk_brick | 坑道の角型投光器 | 角投光器 | kp_beam.3 #8a7947 #363d49 *gear | 17800 | 4 | 厚い角箱で跳ねと揺れを受け、先を強く照らす。持ち上げる手が遅れる。 | slot=tac fits=long lamp=3 rec=-17 stl=8 han=-8 kg=.33

    tac_tk_kite | 風追いの赤い道しるべ | 風追い | kp_dot.1 #6c5147 #dab16e *bird | 16800 | 4 | 走る足についてくる光の点。砂には強く、小さな物を狙うには太すぎる。 | slot=tac fits=long laser=1 mov=21 rel=6 acc=-6 kg=.17

    tac_tk_crown | 船団長の王冠灯 | 王冠灯 | kp_duo.2 #c69f57 #435a48 *crown | 48200 | 5 | 強い光の中心に細い線が残り、跳ねを抑えて弾を寄せる。抜くときに角が当たる。 | slot=tac fits=hand lamp=3 laser=1 rec=-14 acc=13 han=-9 kg=.21
    tac_tk_meteor | 遠洋隊の流星灯 | 流星灯 | kp_duo.3 #668d9c #e5dfbe *star4 | 46600 | 5 | 強い光の先の点が、動きながらでも狙いをそろえ、すぐに戻す。細かな砂が弱点だ。 | slot=tac fits=long 2x1 lamp=3 laser=1 mov=18 stl=14 rel=-10 kg=.36

    grp_tk_seed | 豆売りの粒革 | 粒革 | kp_scale.0 #9d865f #794236 *dot | 630 | 1 | 粒の立つ革で弾倉が滑らず、詰まりも少ない。指の位置が決まらず、狙いは粗い。 | slot=grp fits=hand rld=9 rel=6 acc=-8 kg=.09
    grp_tk_tail | ウサギのしっぽ当て | しっぽ | kp_scale.1 #b4c5ba #355368 *paw | 660 | 1 | すぐ指に収まり、揺れも早く止まる。丸みが弾倉の口にかかる。 | slot=grp fits=hand han=8 stl=6 rld=-9 kg=.04
    grp_tk_chain | 鎖屋の手重り | 手重り | kp_scale.2 #536065 #d58b67 *gear | 620 | 1 | 手の中の小さな重みが跳ねを受ける。歩くと横に振られやすい。 | slot=grp fits=hand rec=-10 mov=-7 kg=.17

    grp_tk_straw | 稲刈りの手束 | 手束 | kp_peg.1 #c69f57 #435a48 *leaf | 760 | 1 | 束ねた先をつかめば歩いても狙え、弾もすぐ替えられる。遠くの相手には力が落ちる。 | slot=grp fits=long mov=9 rld=5 rng=-9 kg=.11

    grp_tk_hook | 網直しの引っかけ | 引っかけ | kp_loop.0 #668d9c #e5dfbe *fish | 490 | 1 | 小指に輪を預けると、弾を替える手が空く。指の遊びが大きく弾が散る。 | slot=grp fits=long rld=12 acc=-7 kg=.15

    grp_tk_stake | 浜茶屋の短い柱 | 短い柱 | kp_peg.3 #8d663f #a8c2ba *ship | 670 | 1 | 揺れが引くのが早い短い柱。離れた所では弾の勢いが残らない。 | slot=grp fits=long stl=12 rng=-7 kg=.21

    grp_tk_rib | 骨組み屋の受け手 | 受け手 | kp_loop.3 #55604d #d8aa5d *shield | 730 | 1 | 跳ねた力を丸い骨で逃がし、すぐに揺れを止める。弾倉を抜く手が骨に触れる。 | slot=grp fits=long rec=-6 stl=8 rld=-10 kg=.19

    grp_tk_shell | 漁船の貝がら柄 | 貝がら | kp_peg.0 #cdc0a0 #3b666d *wave | 550 | 1 | さっと持ち上げられ、潮気にも強い。丸い背が指の中で動き、弾が散る。 | slot=grp fits=long han=9 rel=5 acc=-8 kg=.07

    grp_tk_seal | 版屋の指のくぼみ | 指くぼみ | kp_scale.3 #795b6b #ecc170 *ring | 2250 | 2 | 指の跡を一つずつ深く取ってある。しっかり狙えるぶん、握り直しには時間がいる。 | slot=grp fits=hand acc=16 han=-7 kg=.15
    grp_tk_rail | 軽便線の横すべり板 | すべり板 | kp_scale.0 #5e7684 #91bbae *arrow | 2850 | 2 | 歩き撃ちでも狙いが横へ逃げず、弾もすぐ替えられる。撃つたびに手首が上がる。 | slot=grp fits=hand rld=11 mov=10 rec=6 kg=.08
    grp_tk_vine | ツタ編みの巻き手 | 巻き手 | kp_scale.2 #92996c #354d42 *leaf | 2300 | 2 | 絡んだ筋に指を入れると揺れが早く消える。泥が残りやすい。 | slot=grp fits=hand stl=19 rel=-6 kg=.16

    grp_tk_pump | 水くみ場の押し下げ棒 | 押し棒 | kp_peg.1 #335965 #cea37c *drop | 1970 | 2 | 連射の跳ねを上から押さえ、揺れも早めに止める。棒の遊びが大きく、弾は散りやすい。 | slot=grp fits=long rec=-14 stl=5 acc=-8 kg=.24

    grp_tk_bridge | 吊り橋の取っ手 | 橋の手 | kp_loop.2 #447a73 #e3d7a9 *tower | 2300 | 2 | 足元が揺れても狙いを早く戻せる。手を輪から抜くときに弾倉が当たる。 | slot=grp fits=long stl=13 mov=8 rld=-9 kg=.18

    grp_tk_oak | 板倉の油引き角材 | 油引き | kp_peg.2 #6c5147 #dab16e *hex | 2500 | 2 | 油のしみた木で詰まりと跳ねを減らす。撃ったあとの揺れは長く手に残る。 | slot=grp fits=long rel=12 rec=-8 stl=-8 kg=.23

    grp_tk_sail | 帆上げの一引き輪 | 一引き輪 | kp_loop.1 #49637b #e8bd74 *anchor | 1810 | 2 | 輪をひと引きすれば、弾倉をすぐ入れ替えられる。甲板の向こうでは弾の力が弱い。 | slot=grp fits=long rld=19 rng=-7 kg=.11

    grp_tk_swift | 小舟の早ざお | 早ざお | kp_peg.0 #8d9f92 #613f43 *bird | 2650 | 2 | 手を伸ばすとすぐつかめ、歩き撃ちにもなじむ。止まっても細かい狙いは付けにくい。 | slot=grp fits=long mov=15 han=6 acc=-7 kg=.13

    grp_tk_spur | 乗り手の片あぶみ | あぶみ | kp_loop.3 #b57b45 #3f5359 *paw | 3600 | 2 | 広い穴で弾倉を替えやすく、指が決まれば弾も集まる。歩くと狙いがずれる。 | slot=grp fits=long acc=12 rld=9 mov=-7 kg=.17

    grp_tk_stone | 石段の丸石握り | 丸石握り | kp_scale.1 #385d55 #cf9260 *mount | 5050 | 3 | 丸石の形が手を支え、跳ねは小さく戻りも早い。歩くと重みで狙いが流れる。 | slot=grp fits=hand rec=-13 stl=10 mov=-7 kg=.19
    grp_tk_slip | 伝令の抜き革 | 抜き革 | kp_scale.3 #9a5141 #eed6ae *star4 | 4950 | 3 | 握りまで手が滑り込み、そのまま揺れも止まる。狙いを一つには集めにくい。 | slot=grp fits=hand han=18 stl=9 acc=-7 kg=.13

    grp_tk_oar | 船頭の白波受け | 白波受け | kp_loop.0 #b4c5ba #355368 *wave | 5200 | 3 | 跳ねを抑え、弾倉に手を回す余地がある。肩まで上げるのに力がいる。 | slot=grp fits=long rec=-15 rld=9 han=-9 kg=.26

    grp_tk_root | 山歩きの枝分かれ | 枝分かれ | kp_peg.2 #92996c #354d42 *leaf | 5550 | 3 | 枝に手をかけるように自然に構えて歩ける。撃ったあとの揺れは長引く。 | slot=grp fits=long mov=16 han=9 stl=-8 kg=.12

    grp_tk_bell | 駅前の呼び鈴の輪 | 呼び鈴 | kp_loop.1 #c69f57 #435a48 *band | 6400 | 3 | 指一本で弾倉を替えられ、すぐ持ち直せる。輪の奥に砂が入りやすい。 | slot=grp fits=long rld=17 han=10 rel=-7 kg=.16
    grp_tk_clamp | 工場長の水平押さえ | 水平押え | kp_loop.2 #536065 #d58b67 *gear | 4900 | 3 | 鉄の支えが狙いをそろえて揺れを静める。横歩きには重すぎる。 | slot=grp fits=long 2x1 acc=18 stl=9 mov=-12 kg=.32

    grp_tk_tide | 潮止めの段付き棒 | 段付き棒 | kp_peg.3 #447a73 #e3d7a9 *anchor | 5850 | 3 | 手に食い込む段が跳ねを抑え、揺れもすぐに止める。初めの一発は散りやすい。 | slot=grp fits=long stl=23 rec=-5 acc=-8 kg=.23

    grp_tk_salt | 塩田の手形板 | 塩田板 | kp_scale.0 #cdc0a0 #3b666d *drop | 19100 | 4 | 汗をかいても指が離れず、歩いてもよく当たる。厚い板で抜く手が遅れる。 | slot=grp fits=hand acc=18 mov=12 han=-9 kg=.16

    grp_tk_beam | つり荷の弓形受け | 弓形受け | kp_loop.2 #607652 #dcc48f *arrow | 17600 | 4 | 弓形の鋼が跳ねを吸って元の高さに戻す。弾倉を替える手には邪魔になる。 | slot=grp fits=long rec=-22 stl=8 rld=-9 kg=.28

    grp_tk_stride | 旅役者の舞台さばき | 舞台用 | kp_peg.1 #795b6b #ecc170 *note | 17200 | 4 | 足を止めずに撃てて、次の弾倉もすぐ入る。手入れを忘れるとよく止まる。 | slot=grp fits=long mov=19 rld=13 rel=-8 kg=.23
    grp_tk_ivory | 彫り台の白い親指 | 白い指 | kp_peg.3 #b4c5ba #355368 *flower | 17400 | 4 | 指をかけた瞬間から細かく狙える。続けて撃つと前の揺れが残る。 | slot=grp fits=long acc=17 han=12 stl=-7 kg=.27

    grp_tk_koi | 池の主のうろこ革 | うろこ革 | kp_scale.2 #ad6455 #3d3c39 *fish | 26300 | 5 | 逆立つ革が指を放さず、歩いても狙いが流れない。弾もすぐ替えられるが、細かい的には甘い。 | slot=grp fits=hand mov=16 rld=19 acc=-6 kg=.17

    grp_tk_keel | 竜骨の両手台 | 両手台 | kp_loop.0 #416e8c #e5ceab *ship | 35500 | 5 | 重い骨が左右のぶれと跳ねを引き受ける。足を動かすと重みが裏目に出る。 | slot=grp fits=long 2x1 rec=-21 acc=13 mov=-10 kg=.35

    stk_tk_pull | 機関室の引き管 | 引き管 | kp_pipe.0 #5e7684 #91bbae *gear | 770 | 1 | 肩に当てるまでが短い、伸び縮みする管。弾倉を抜くときに脇が詰まる。 | slot=stk 2x1 fits=A han=14 rld=-8 kg=.32

    stk_tk_angle | 橋脚の折れ金 | 折れ金 | kp_brace.0 #49637b #e8bd74 *tower | 850 | 1 | しっかりした角が狙いを支える。汚れに強いが、弾倉が角に当たりやすい。 | slot=stk 2x1 fits=B acc=7 rel=7 rld=-9 kg=.41

    stk_tk_case | 船大工の箱組み銃床 | 箱組み | kp_plank.2 #9d865f #794236 *ship | 860 | 1 | 中まで詰まった木箱で反動を受ける。弾を替えるときに手を外しにくい。 | slot=stk 2x1 fits=C rec=-11 rld=-7 kg=.54
    stk_tk_elm | 木こりの長い肩受け | 肩受け | kp_plank.1 #92996c #354d42 *leaf | 760 | 1 | 丸い木の口で先の揺れをすぐ止める。遠くでの一撃は頼りない。 | slot=stk 2x1 fits=D stl=14 rng=-8 kg=.64

    stk_tk_tin | 波板屋の肩かご | 肩かご | kp_brace.2 #536065 #d58b67 *wave | 820 | 1 | 針金が肩の形に曲がって跳ねを受ける。砂に強いが歩くとしなる。 | slot=stk 2x1 fits=E rec=-7 rel=8 mov=-9 kg=.61

    stk_tk_foam | 浮き輪の白管 | 白管 | kp_pipe.2 #b4c5ba #355368 *ring | 860 | 1 | 水に浮くほど軽い白い管。すぐ構えて歩けるが、遠い的には力が足りない。 | slot=stk 2x1 fits=A mov=8 han=7 rng=-9 kg=.29

    stk_tk_lid | 番所の横開き台 | 横開き台 | kp_plank.0 #8d663f #a8c2ba *bars | 640 | 1 | 横が開いて弾倉に指がすぐ届く。長い木の背が持ち上げるときに当たる。 | slot=stk 2x1 fits=C rld=11 han=-6 kg=.52

    stk_tk_bend | 港電車のつり輪形 | つり輪 | kp_brace.3 #668d9c #e5dfbe *bolt | 770 | 1 | さっと振り向き、歩きながら撃つための細い輪。弾倉へ手を回すとき、手袋が引っかかる。 | slot=stk 2x1 fits=E mov=8 han=6 rld=-9 kg=.34

    stk_tk_post | 観測台の太い支柱 | 太い支柱 | kp_pipe.1 #607652 #dcc48f *mount | 2250 | 2 | 肩に重みを乗せると先が跳ねにくい。重みを抱えて歩くと左右にぶれる。 | slot=stk 2x1 fits=A rec=-16 mov=-6 kg=.58

    stk_tk_hinge | 店先の早開き戸 | 早開き戸 | kp_brace.1 #6c5147 #dab16e *band | 1820 | 2 | 横へ大きく折れて弾倉を替える手が早い。細い留め具にごみがたまりやすい。 | slot=stk 2x1 fits=B rld=18 rel=-6 kg=.32

    stk_tk_tar | 船底の油染み板 | 油染み板 | kp_plank.3 #55604d #d8aa5d *drop | 2450 | 2 | 船底の油が染みて泥に強く、跳ねも軽い。歩くと肩から板がずれる。 | slot=stk 2x1 fits=C rec=-7 rel=13 mov=-7 kg=.71
    stk_tk_horn | 猟小屋の角付き台 | 角付き台 | kp_plank.1 #8d9f92 #613f43 *paw | 2850 | 2 | 下向きの角を肩に掛けると反動が静まる。歩きながらの狙いは乱れやすい。 | slot=stk 2x1 fits=D stl=10 rec=-10 mov=-7 kg=.68

    stk_tk_reach | 釣り船の沖出し輪 | 沖出し輪 | kp_brace.0 #385d55 #cf9260 *fish | 2600 | 2 | しっかり引き付けると遠くまで正確に届く。潮を洗わずにおくと動きが悪い。 | slot=stk 2x1 fits=E rng=12 acc=7 rel=-7 kg=.54

    stk_tk_wing | 折り紙屋の長い羽根 | 長い羽根 | kp_pipe.3 #795b6b #ecc170 *bird | 2450 | 2 | 薄い羽根を広げると歩いても狙え、遠い所へも届く。反動は肩へそのまま返る。 | slot=stk 2x1 fits=B mov=12 rng=10 rec=8 kg=.42

    stk_tk_heel | 水車小屋のかかと木 | かかと木 | kp_plank.2 #b57b45 #3f5359 *gear | 1510 | 2 | 跳ねた先が水車のようになめらかに戻る。一発目の狙いは大まかになる。 | slot=stk 2x1 fits=C stl=18 acc=-6 kg=.48
    stk_tk_bark | 林業所の皮付き床 | 皮付き床 | kp_plank.0 #ad6455 #3d3c39 *leaf | 1920 | 2 | 皮が手にかかり、近くの物へすぐ振り向ける。歩くと節が肩で転がる。 | slot=stk 2x1 fits=D han=20 mov=-7 kg=.35

    stk_tk_sway | 波よけの二重輪 | 波よけ輪 | kp_brace.1 #335965 #cea37c *wave | 2250 | 2 | 二つの輪で肩の前に跳ねを逃がす。広げるには少し間が要る。 | slot=stk 2x1 fits=E rec=-17 han=-8 kg=.76

    stk_tk_dowel | 測り屋の目盛り管 | 目盛り管 | kp_pipe.2 #9a5141 #eed6ae *bars | 5450 | 3 | ほおを当てる目盛りで狙いがよく決まり、歩いても外しにくい。構えには手間取る。 | slot=stk 2x1 fits=A acc=16 mov=7 han=-9 kg=.52

    stk_tk_arch | 機関庫の半月金 | 半月金 | kp_brace.0 #55604d #d8aa5d *moon | 4600 | 3 | 太い弓が一発の跳ねを軽くする。しなりが手に長く残る。 | slot=stk 2x1 fits=B rec=-20 stl=-7 kg=.62

    stk_tk_sill | 水門番のすべり板 | 門すべり | kp_plank.3 #385d55 #cf9260 *anchor | 4750 | 3 | 小さく張り出した板で、歩き撃ちも弾の交換も楽だ。止まって狙うとずれやすい。 | slot=stk 2x1 fits=C mov=18 rld=8 acc=-8 kg=.44
    stk_tk_log | 材木市の節なし台 | 節なし台 | kp_plank.1 #b57b45 #3f5359 *leaf | 5400 | 3 | 節のない平らな面にほおが付き、よく狙えて跳ねも軽い。歩くと重みが振れる。 | slot=stk 2x1 fits=D acc=17 rec=-7 mov=-10 kg=.79

    stk_tk_fork | 架線工の二股金 | 二股金 | kp_brace.3 #b4c5ba #355368 *bolt | 4850 | 3 | 両足の長い金具が遠い的へ先を戻す。持ち上げるには腕が張る。 | slot=stk 2x1 fits=E 3x1 stl=19 rng=10 han=-11 kg=.91

    stk_tk_gull | 伝令船の引き出し管 | 引出し管 | kp_pipe.0 #416e8c #e5ceab *bird | 5600 | 3 | 弾を替えてすぐ肩に乗る細い管。撃つたびに肩を強く打つ。 | slot=stk 2x1 fits=A han=17 rld=11 rec=7 kg=.38
    stk_tk_loft | 倉のはしご形銃床 | はしご床 | kp_pipe.1 #92996c #354d42 *tower | 4050 | 3 | 段にほおを乗せると、構えも戻りも早い。歩くと段を外れる。 | slot=stk 2x1 fits=B stl=14 han=12 mov=-8 kg=.39

    stk_tk_rudder | 水先人の短いかじ | 短いかじ | kp_plank.2 #795b6b #ecc170 *helm | 5150 | 3 | 短い板は歩きながら振っても狙いが流れず、跳ねも少し軽い。止まって遠くを狙うのは苦手だ。 | slot=stk 2x1 fits=D mov=21 rec=-4 acc=-8 kg=.58

    stk_tk_reed | 葦舟の軽い継ぎ管 | 継ぎ管 | kp_pipe.3 #cdc0a0 #3b666d *leaf | 14400 | 4 | 細い節が手にかかり、すぐに構えて歩きながら狙える。跳ねは強い。 | slot=stk 2x1 fits=A mov=18 han=15 rec=8 kg=.42

    stk_tk_peak | 尾根小屋の山形枠 | 山形枠 | kp_brace.2 #607652 #dcc48f *mount | 14200 | 4 | 山形の角にほおが決まり、正確な狙いがすぐ元へ戻る。足を出すと先が下へ落ちる。 | slot=stk 2x1 fits=B acc=17 stl=14 mov=-10 kg=.73

    stk_tk_spoke | 車輪工房の広い受け | 車輪受け | kp_plank.0 #49637b #e8bd74 *gear | 16500 | 4 | 分厚い丸木が肩の衝撃を受ける。構えは遅いが弾の入れ替えは早い。 | slot=stk 2x1 fits=C rec=-22 rld=11 han=-12 kg=.83
    stk_tk_sled | 池渡りのそり台 | そり台 | kp_plank.3 #335965 #cea37c *drop | 15600 | 4 | 浅い溝を泥が抜ける。足元が悪くても歩いて狙えるが、撃ったあとの揺れは長い。 | slot=stk 2x1 fits=D rel=15 mov=17 stl=-8 kg=.57

    stk_tk_pier | 造船台の三角枠 | 三角枠 | kp_brace.1 #9d865f #794236 *tri | 14300 | 4 | 強い跳ねを受け止め、遠い点をきれいに拾う。歩き出すと大きな枠が揺れる。 | slot=stk 2x1 fits=E 3x1 rec=-16 acc=15 mov=-12 kg=.95

    stk_tk_knot | 指物師の組み木床 | 組み木床 | kp_plank.0 #6c5147 #dab16e *flower | 46800 | 5 | 継ぎ目の見えない木が跳ねと揺れを吸い、弾は一点に集まる。弾倉へ手を伸ばしにくい。 | slot=stk 2x1 fits=C acc=16 rec=-11 stl=12 rld=-13 kg=.78
    stk_tk_swift | 渡り鳥の薄羽銃床 | 薄羽銃床 | kp_plank.2 #c69f57 #435a48 *bird | 27500 | 5 | 羽根一枚ほどの縁に肩がすぐ収まり、歩いても狙える。弾も早く替えられるが、肩には強く響く。 | slot=stk 2x1 fits=D mov=17 rld=12 han=11 rec=10 kg=.59

    inr_tk_catch | 電話番の薄い掛け金 | 薄掛け金 | kp_latch.0 #49637b #e8bd74 *key | 990 | 1 | 小さな爪で弾を早く受け取る。詰まりにくいが撃った後に先が遊ぶ。 | slot=inr fits=pistol,smg rld=9 rel=7 stl=-8 kg=.04

    inr_tk_reed | 竹細工の戻しばね | 竹ばね | kp_spring.2 #607652 #dcc48f *leaf | 670 | 1 | 手に軽く、ひと跳ねで元の所に収まる。肩には固い節が当たる。 | slot=inr fits=shotgun stl=8 han=7 rec=8 kg=.08

    inr_tk_buoy | 海に浮いた歯車 | 浮き車 | kp_cam.1 #b4c5ba #355368 *helm | 690 | 1 | 潮をかぶっても回る白い歯。撃つと肩にごつりと来る。 | slot=inr fits=rifle rel=13 rec=6 kg=.05

    inr_tk_press | 活字台の押し子 | 押し子 | kp_latch.1 #55604d #d8aa5d *bars | 780 | 1 | 指を押し返す所がはっきり分かる。狙いは正確だが、続けては引きにくい。 | slot=inr fits=dmr acc=10 rpm=-4 kg=.06

    inr_tk_snow | 雪山行きの軽い芯 | 軽い芯 | kp_spring.0 #668d9c #e5dfbe *snow | 890 | 1 | 手袋のままで素早く構えるための軽い芯。雪原の先までは届かない。 | slot=inr fits=sniper han=12 rng=-5 kg=.09

    inr_tk_tide | 時化前の早回り輪 | 早回り輪 | kp_cam.2 #385d55 #cf9260 *wave | 710 | 1 | むき出しの輪が急いで回り、連射も弾の入れ替えも早い。砂が付くと止まりやすい。 | slot=inr fits=lmg rpm=5 rld=6 rel=-6 kg=.08

    inr_tk_skip | 小舟の跳ね板 | 跳ね板 | kp_latch.3 #8d663f #a8c2ba *fish | 1810 | 2 | 跳ね板を指が追うほど早く撃て、狙いもすぐ戻る。そのぶん手首は勢いよく持ち上がる。 | slot=inr fits=pistol rpm=6 stl=9 rec=7 kg=.08

    inr_tk_cotton | 綿打ち屋の受けばね | 受けばね | kp_spring.3 #cdc0a0 #3b666d *flower | 2600 | 2 | やわらかな巻きが反動を軽くして、弾を素早く受ける。歩くとぶれる。 | slot=inr fits=smg rec=-13 rld=7 mov=-8 kg=.07

    inr_tk_thread | 糸車の送り歯 | 糸車歯 | kp_cam.3 #795b6b #ecc170 *gear | 2600 | 2 | 並べた弾を手早く込めて、真っすぐ送り出す。細かい歯は手入れがいる。 | slot=inr fits=shotgun rld=11 acc=8 rel=-7 kg=.12

    inr_tk_ox | 荷役場の重い引き金 | 重引き金 | kp_latch.2 #ad6455 #3d3c39 *mount | 2250 | 2 | 一度引くと、重い一発が遠くまで届く。指先がしばらく揺れる。 | slot=inr fits=rifle dmg=5 rng=11 stl=-6 kg=.11

    inr_tk_spire | 鉄塔の背高ばね | 背高ばね | kp_spring.1 #536065 #d58b67 *tower | 1700 | 2 | 弾が屋根の列を越えて届く。そのぶん、狙いは散りやすい。 | slot=inr fits=dmr rng=16 acc=-4 kg=.14

    inr_tk_salt | 塩田の油引き輪 | 油引き輪 | kp_cam.0 #9d865f #794236 *drop | 2450 | 2 | 白い粉が付かない輪で肩にもやさしい。戻りはゆっくりだ。 | slot=inr fits=sniper rel=13 rec=-7 stl=-8 kg=.17

    inr_tk_crab | カニかごの二本爪 | 二本爪 | kp_latch.1 #9a5141 #eed6ae *crab | 1850 | 2 | 二本の爪が狙いを素早く元へ戻す。細い点を狙うには遊びがある。 | slot=inr fits=lmg stl=18 acc=-5 kg=.09

    inr_tk_swirl | 川下りの早瀬車 | 早瀬車 | kp_cam.2 #335965 #cea37c *wave | 2100 | 2 | 急な流れのように弾が続き、揺れもすぐに消える。動くと先が左右に流れる。 | slot=inr fits=rifle rpm=5 stl=11 mov=-7 kg=.08

    inr_tk_boot | 靴底革の包みばね | 包みばね | kp_spring.3 #6c5147 #dab16e *paw | 5700 | 3 | 砂を通さない厚い革が跳ねを和らげる。抜くには重い。 | slot=inr fits=pistol rel=14 rec=-10 han=-7 kg=.11

    inr_tk_flit | かるた取りの返し爪 | 返し爪 | kp_latch.3 #5e7684 #91bbae *star | 6800 | 3 | 紙をはじくように同じ所へ早く戻り、次の一発が続く。弾を替えるときは爪が当たる。 | slot=inr fits=smg stl=10 acc=7 rpm=6 rld=-7 kg=.08

    inr_tk_harbor | 防波堤の波切り芯 | 波切り芯 | kp_spring.1 #416e8c #e5ceab *ship | 7000 | 3 | 太い波を切るだけの力が沖まで残る。肩に戻る波も大きい。 | slot=inr fits=shotgun dmg=6 rng=16 rec=6 kg=.13

    inr_tk_lift | 荷上げ台の早送り歯 | 早送り歯 | kp_cam.3 #c69f57 #435a48 *arrow | 4850 | 3 | 弾を替えて構え直すまでが早い。歩くと上下に揺れる。 | slot=inr fits=rifle rld=13 han=12 mov=-6 kg=.09

    inr_tk_seal | 水道局の水切り弁 | 水切り弁 | kp_latch.0 #385d55 #cf9260 *drop | 5950 | 3 | 雨に打たれても正確に点を打つ。戻りにひと息かかる。 | slot=inr fits=dmr acc=10 rel=13 stl=-6 kg=.16

    inr_tk_drum | 船祭りの小太鼓車 | 小太鼓車 | kp_cam.1 #9a5141 #eed6ae *ring | 5000 | 3 | 弾倉を替えても音がすぐに続く。雨の日は手入れを欠かせない。 | slot=inr fits=sniper rpm=6 rld=15 rel=-7 kg=.21

    inr_tk_block | 石切り場の太巻き芯 | 太巻き芯 | kp_spring.0 #8a7947 #363d49 *hex | 7300 | 3 | 太い巻きの間を粉が抜け、跳ねも小さい。離れた所では勢いが落ちる。 | slot=inr fits=lmg rec=-16 rel=8 rng=-7 kg=.24

    inr_tk_clam | 貝割りの力金 | 力金 | kp_latch.1 #cdc0a0 #3b666d *quarter | 15000 | 4 | 持ち上げてすぐに強い一撃を出せる。小さな的は外しやすい。 | slot=inr fits=smg dmg=6 han=21 acc=-6 kg=.12

    inr_tk_wash | 砂洗いの穴あき車 | 穴あき車 | kp_cam.0 #b4c5ba #355368 *sun | 10900 | 4 | 砂が落ちて弾の入れ替えが軽い。薄い輪のぶん、肩への当たりは強い。 | slot=inr fits=smg rel=16 rld=14 rec=5 kg=.17

    inr_tk_beak | 川鳥のついばみ金 | ついばみ | kp_latch.2 #49637b #e8bd74 *bird | 14000 | 4 | くちばしのように同じ所へすぐ戻り、続けて撃てる。細い先はごみをかみやすい。 | slot=inr fits=dmr rpm=6 stl=20 rel=-7 kg=.19

    inr_tk_chalk | 白線引きの替え芯 | 替え芯 | kp_spring.2 #9eaaae #665030 *band | 14300 | 4 | 白い筋に沿って正確に弾が進む。弾を替える手は早いが構えは遅い。 | slot=inr fits=pistol acc=13 rld=15 han=-6 kg=.16

    inr_tk_potter | 焼き物師の回し台 | 回し台 | kp_cam.3 #b57b45 #3f5359 *flower | 13700 | 4 | 重い台は灰にも跳ねにも強い。歩いていると先が振られる。 | slot=inr fits=lmg rec=-16 rel=13 mov=-7 kg=.23

    inr_tk_spout | 間欠泉の早戻し棒 | 早戻し棒 | kp_latch.0 #335965 #cea37c *crown | 34100 | 5 | 重い一発の後、次の弾を素早く込められ、狙いもすぐ戻る。勢いで肩が上がる。 | slot=inr fits=shotgun dmg=6 rld=19 stl=9 rec=8 kg=.26

    inr_tk_long | 灯台下の長い波止め | 長波止め | kp_spring.1 #c69f57 #435a48 *anchor | 42900 | 5 | 潮にも負けず遠くまで届き、反動も小さい。長い芯が手に重い。 | slot=inr fits=sniper 2x1 rec=-14 rng=13 rel=9 han=-7 kg=.31
  `),
  ...table('throw', `
    th_tk_rattle | 砂浜の鳴り石弾 | 鳴り石弾 | kp_shell.0 #9d865f #794236 *mount | 810 | 1 | 振ると小石の音がする。遠くに届くが、軽い破片は落ちた所にしか飛ばない。 | kind=frag rad=2.2 fuse=2.8 thr=13 dmg=69 pen=8 kg=.35
    th_tk_crop | 刈り場の早割れ玉 | 早割れ玉 | kp_shell.2 #92996c #354d42 *leaf | 1700 | 2 | 手を離れてすぐ割れ、短い草の間に散る。遠投には向かない。 | kind=frag rad=3.8 fuse=1.3 thr=6 dmg=90 pen=10 kg=.48
    th_tk_plumb | 潜水鐘の重い破片弾 | 潜水鐘弾 | kp_shell.3 #335965 #cea37c *anchor | 2280 | 2 | 底に集まった重い粒が深く食い込む。割れるのは遅く、広くは散らない。 | kind=frag rad=2.2 fuse=3.4 thr=9 dmg=165 pen=35 kg=.59
    th_tk_seed | 種屋の風まかせ玉 | 風まかせ | kp_shell.1 #607652 #dcc48f *flower | 2360 | 2 | 薄い殻でよく飛び、軽い粒が広く散る。割れるまで種を数えるほど待つ。 | kind=frag rad=4.5 fuse=4.8 thr=16 dmg=73 pen=4 kg=.26
    th_tk_tile | 屋根職のかけら弾 | かけら弾 | kp_shell.0 #ad6455 #3d3c39 *tower | 4700 | 3 | 古い瓦を詰めた弾で、遠くまで飛ぶ。割れるのは遅いが、かけらは固い板も抜ける。 | kind=frag rad=3.7 fuse=4.5 thr=17 dmg=90 pen=38 kg=.34
    th_tk_rush | 川岸の飛び石玉 | 飛び石玉 | kp_shell.2 #5e7684 #91bbae *drop | 3980 | 3 | 足元にずしりと来る重い石。近くで一気に割れて強く散る。 | kind=frag rad=4.3 fuse=1.1 thr=8 dmg=158 pen=9 kg=.54
    th_tk_fin | 磯舟の背びれ弾 | 背びれ弾 | kp_shell.1 #447a73 #e3d7a9 *fish | 9500 | 4 | 大きな背びれをつかんで投げる。重いが、破片は広く散り、固い板も通す。 | kind=frag rad=4.6 fuse=2.1 thr=13 dmg=135 pen=42 kg=.67
    th_tk_sunset | 鉄道橋の渡り玉 | 渡り玉 | kp_shell.3 #c69f57 #435a48 *bird | 8500 | 4 | 薄い殻が橋の先ですぐ開く。散る幅は広いが一粒は軽い。 | kind=frag rad=6.1 fuse=1.4 thr=16 dmg=89 pen=16 kg=.38

    th_tk_steam | やかん屋の煙缶 | 煙缶 | kp_can.1 #cdc0a0 #3b666d *wave | 790 | 1 | ふたの口から遅れて白く広がる。遠くへは投げられない。 | kind=smoke rad=4.1 fuse=3.3 thr=6 dur=17 kg=.4
    th_tk_path | 裏木戸のすき間煙 | 木戸煙 | kp_can.2 #8d9f92 #613f43 *bars | 1830 | 2 | 小さな缶がよく飛び、狭い道をしばらく隠す。大通りには幅が足りない。 | kind=smoke rad=2.7 fuse=1.5 thr=18 dur=25 kg=.27
    th_tk_loom | 機織り場の白幕筒 | 白幕筒 | kp_can.0 #b4c5ba #355368 *band | 2010 | 2 | あっという間に大きな白い幕がかかる。遠くへは届かず、たたまれるのも早い。 | kind=smoke rad=5.6 fuse=1 thr=7 dur=15 kg=.56
    th_tk_slate | 石蔵の煙だる | 煙だる | kp_can.3 #536065 #d58b67 *quarter | 3680 | 3 | 腕に重さが残る小さなたる。開くと石蔵の口を長く覆う。 | kind=smoke rad=4.7 fuse=1.8 thr=8 dur=58 kg=.58
    th_tk_spray | 早波のしぶき缶 | しぶき缶 | kp_can.2 #416e8c #e5ceab *wave | 3950 | 3 | 遠い所で波しぶきのように広く煙が上がる。消えるのは早い。 | kind=smoke rad=6.4 fuse=1.1 thr=15 dur=13 kg=.31
    th_tk_oboe | 夜汽車の煙笛 | 汽笛煙 | kp_can.1 #55604d #d8aa5d *ship | 9200 | 4 | 遠くで笛が鳴るころには、もう辺りが白い。煙はしばらく消えない。 | kind=smoke rad=5.3 fuse=.6 thr=18 dur=39 kg=.36
    th_tk_bank | 海霧観測船の雲引き缶 | 雲引き缶 | kp_can.0 #668d9c #e5dfbe *helm | 14900 | 5 | 両手に余る太い缶。低い雲のような煙が出て、対岸を長く隠す。 | kind=smoke rad=8.5 fuse=.9 thr=12 dur=49 kg=.65

    th_tk_ember | 炭火番の残り火つぼ | 炭火つぼ | kp_pot.0 #8d663f #a8c2ba *flame | 890 | 1 | 小さな器だが、ひと呼吸おくと足元を広く焼く。火は長く続かない。 | kind=fire rad=3.6 fuse=1.3 thr=6 dmg=11 dur=7 kg=.46
    th_tk_dart | 川向こうの火送り玉 | 火送り玉 | kp_pot.2 #ad6455 #3d3c39 *flame | 1700 | 2 | 遠くまで投げられる土の玉。火は遅れて狭く立ち、熱いがすぐに消える。 | kind=fire rad=2.1 fuse=2.3 thr=16 dmg=21 dur=7 kg=.32
    th_tk_hearth | パン焼き窯の火持ち缶 | 火持ち缶 | kp_pot.1 #55604d #d8aa5d *flame | 2640 | 2 | 熱の残るふたを外すとすぐに弱い火が広がる。灰になるまで長い。 | kind=fire rad=3.4 fuse=.8 thr=8 dmg=9 dur=24 kg=.51
    th_tk_grass | 野焼きの赤い花 | 赤い花 | kp_pot.3 #9a5141 #eed6ae *flame | 4250 | 3 | 花びらの形に強い炎が広く走る。燃え出すまでに間があり、消えるのも早い。 | kind=fire rad=4.9 fuse=2.8 thr=13 dmg=20 dur=8 kg=.48
    th_tk_boil | 湯沸かし場の煮え玉 | 煮え玉 | kp_pot.0 #c69f57 #435a48 *flame | 4310 | 3 | 口の狭い器で、落ちた所がすぐ赤くなる。そこだけ強く焼け続ける。 | kind=fire rad=2.2 fuse=.6 thr=10 dmg=32 dur=17 kg=.65
    th_tk_glow | 朝焼け通りの火の輪 | 朝焼け輪 | kp_pot.2 #795b6b #ecc170 *flame | 10300 | 4 | 遠くに投げてもすぐに火が立ち、広く残る。見た目ほど熱くない。 | kind=fire rad=4.5 fuse=1.2 thr=15 dmg=15 dur=27 kg=.53

    th_tk_chime | 時計店の閃光玉 | 時計玉 | kp_shell.1 #cdc0a0 #3b666d *star4 | 940 | 1 | チチッと二度鳴ってから白く光る。目が戻るのも早い。 | kind=flash rad=3.6 fuse=3.4 thr=12 dur=2.6 kg=.28
    th_tk_stage | 芝居小屋の幕開け玉 | 幕開け玉 | kp_shell.3 #b57b45 #3f5359 *sun | 1890 | 2 | 舞台を一度に白くする光。手にずしりと来て、遠くへは投げにくい。 | kind=flash rad=5.9 fuse=1.8 thr=7 dur=3 kg=.36
    th_tk_mint | 銀細工屋の光る銀片 | 銀片 | kp_shell.0 #9eaaae #665030 *star4 | 2120 | 2 | 薄い銀が遠くで光る。光の幅は狭いが、見た者の目に長く残る。 | kind=flash rad=3.1 fuse=2 thr=15 dur=5.6 kg=.23
    th_tk_night | 夜市の星くず弾 | 星くず弾 | kp_shell.2 #49637b #e8bd74 *star4 | 4580 | 3 | 軽くてよく飛び、露店の先でも光が長く目に残る。光の幅は狭い。 | kind=flash rad=4.1 fuse=1.4 thr=18 dur=5.9 kg=.27
    th_tk_wave | 白波の早い閃光 | 白波閃光 | kp_shell.1 #668d9c #e5dfbe *sun | 3600 | 3 | 落ちたとたん、大波が広がるように目をふさぐ。遠くへは届かず、波の引きも早い。 | kind=flash rad=6.4 fuse=.5 thr=8 dur=3.5 kg=.39
    th_tk_arc | 造船工の昼光玉 | 昼光玉 | kp_shell.3 #335965 #cea37c *star4 | 8900 | 4 | 丸い殻がすぐに昼の明るさを放つ。目を閉じても白く長く残る。 | kind=flash rad=5.3 fuse=.6 thr=14 dur=7.5 kg=.45

    th_tk_reed | 葦原のしみる小びん | 葦小びん | kp_pot.1 #92996c #354d42 *warn | 670 | 1 | 青い草のにおいが鼻に付く。口の近くだけに薄いガスが残る。 | kind=gas rad=2.1 fuse=2.3 thr=10 dmg=1 dur=12 kg=.42
    th_tk_pepper | 香辛料屋のこしょう玉 | こしょう | kp_pot.3 #9d865f #794236 *warn | 2300 | 2 | 落ちると粉が広く散り、一度に目にしみる。遠くへは飛ばず、においもすぐ抜ける。 | kind=gas rad=4.5 fuse=1.1 thr=8 dmg=2 dur=8 kg=.39
    th_tk_tar | 船底洗いのガス缶 | 洗いガス | kp_pot.0 #385d55 #cf9260 *warn | 4100 | 3 | 重い缶の口から強いガスが出る。近くに長くとどまる。 | kind=gas rad=3.2 fuse=1.7 thr=7 dmg=6 dur=19 kg=.56
    th_tk_wind | 風車番の遠投びん | 遠投びん | kp_pot.2 #607652 #dcc48f *warn | 8200 | 4 | 軽い器がよく飛び、広い道をすぐに覆う。ガスの強さは控えめだ。 | kind=gas rad=5.5 fuse=.8 thr=16 dmg=2 dur=14 kg=.32
    th_tk_pond | 入江のよどみつぼ | よどみ | kp_pot.1 #8a7947 #363d49 *warn | 9900 | 4 | 重いふたが開くまでが遅い。広く流れ出たガスはなかなか引かない。 | kind=gas rad=7.3 fuse=3.7 thr=9 dmg=3 dur=27 kg=.68

    th_tk_gate | 木戸番のからくり缶 | 木戸鳴り | kp_can.0 #8d663f #a8c2ba *note | 630 | 1 | しばらくたってから戸をたたくような銃声がする。遠くには響かない。 | kind=decoy rad=5.6 fuse=5.5 thr=12 dur=16 kg=.34
    th_tk_twig | 鳥追いの鳴り枝 | 鳴り枝 | kp_can.3 #9a5141 #eed6ae *note | 2690 | 2 | 軽く投げてもよく飛んで、すぐ銃声がする。小さな音は近くにだけ届く。 | kind=decoy rad=7 fuse=.4 thr=18 dur=21 kg=.28
    th_tk_mill | 水車場のおとり箱 | 水車音 | kp_can.1 #385d55 #cf9260 *note | 4500 | 3 | 水音に負けない大きな銃声。遠い岸まで届くが、長くは続かない。 | kind=decoy rad=12.8 fuse=1.3 thr=15 dur=21 kg=.44
    th_tk_choir | 観測班の山びこ筒 | 山びこ筒 | kp_can.2 #c69f57 #435a48 *note | 14800 | 5 | 電池の残りが窓から見える。尾根の先で大きな銃声が長く続く。 | kind=decoy rad=12.3 fuse=.7 thr=17 dur=90 kg=.39
    th_tk_raft | いかだ番の発炎筒 | いかだ灯 | kp_can.1 #ad6455 #3d3c39 *star | 590 | 1 | 赤い光が少し遅れて立つ。足元の浅い所をしばらく照らす。 | kind=flare rad=4.6 fuse=2.6 thr=10 dur=24 kg=.23

    th_tk_road | 島道の道案内筒 | 道案内筒 | kp_pot.3 #cdc0a0 #3b666d *star | 1590 | 2 | 道の両側をすぐに赤く染める発炎筒。遠くへは投げられず、消えるのも早い。 | kind=flare rad=6.5 fuse=.3 thr=8 dur=21 kg=.28

    th_tk_ferry | 連絡船の細い赤灯 | 船の赤灯 | kp_can.3 #9d865f #794236 *star | 4360 | 3 | 遠くに届き、細い光が長く立つ。足場ひとつを照らす幅の発炎筒。 | kind=flare rad=4.3 fuse=1.3 thr=18 dur=135 kg=.31

    th_tk_tide | 満潮を告げる発炎筒 | 満潮灯 | kp_pot.0 #9a5141 #eed6ae *star | 15700 | 5 | 遠くの岸で赤い光がすぐに広がる。船が入り終えるまで燃え続ける大きな筒。 | kind=flare rad=8.1 fuse=.3 thr=17 dur=182 kg=.49
  `),
  ...table('tool', `
    kit_tk_sap | 松林の応急革当て | 応急革当 | kp_kit.0 #607652 #dcc48f *leaf | 840 | 1 | 松のにおいのする一枚革。防具の浅い傷をふさぐと使い切る。 | fix=armor amt=21 n=1 loss=4 kg=.16
    kit_tk_tack | 古着市の小さな留め具 | 古着留め | kp_kit.1 #9d865f #794236 *ring | 1070 | 1 | 古い金具で防具のほつれを少しずつ留めるが、跡は残る。5回使える。 | fix=armor amt=6 n=5 loss=6 kg=.29
    kit_tk_belt | かばん屋の当て帯 | かばん帯 | kp_kit.3 #6c5147 #dab16e *bars | 2400 | 2 | 幅のある帯で小さな穴をふさぐが、元の生地はかなり傷む。4回使える。 | fix=armor 2x1 amt=19 n=4 loss=7 kg=.55
    kit_tk_reed | 舟の座布団の直し袋 | 直し袋 | kp_kit.2 #385d55 #cf9260 *ship | 4220 | 2 | 厚い当て布で防具の大きな傷もふさぎ、元の生地を傷めにくい。2回使える。 | fix=armor amt=36 n=2 loss=3 kg=.36
    kit_tk_patch | 炉前の胴直し一式 | 胴直し | kp_kit.0 #9a5141 #eed6ae *flame | 6150 | 3 | 深くへこんだ胴も戻せるが、厚い板に打ち跡が残る。2回使える。 | fix=armor 2x1 amt=78 n=2 loss=6 kg=.72
    kit_tk_fine | 刺し子屋の糸巻き袋 | 糸巻き袋 | kp_kit.2 #795b6b #ecc170 *flower | 11500 | 3 | 一針ずつ細かく直す糸で、防具の布を傷めにくい。10回使える。 | fix=armor amt=11 n=10 loss=2 kg=.44
    kit_tk_guard | 甲板班の張り直し台 | 張直し台 | kp_kit.1 #49637b #e8bd74 *anchor | 17200 | 4 | 折り畳みの台で大きく裂けた防具にも当て布を張れる。3回使える。 | fix=armor 2x1 amt=78 n=3 loss=3.2 kg=.84
    kit_tk_sew | 仕立て番の総直しかご | 総直し | kp_kit.3 #335965 #cea37c *shield | 24800 | 4 | 一抱えあるかごに防具を傷めにくい細い針がそろう。6回使える。 | fix=armor 2x2 amt=39 n=6 loss=.4 kg=1.12
    kit_tk_oil | 波止場の油切り布 | 油切り布 | kp_kit.1 #92996c #354d42 *drop | 540 | 1 | 油で重くなった布。銃の軽い汚れを落とすと両面が黒くなり、二度は使えない。 | fix=gun amt=23 n=1 loss=4 kg=.13
    kit_tk_brush | 清掃係の短い銃ブラシ | 銃ブラシ | kp_kit.3 #536065 #d58b67 *gear | 1010 | 1 | 油を含んだ短い毛で、銃の調子を少しずつ戻す。3回使える。 | fix=gun amt=9 n=3 loss=3 kg=.18
    kit_tk_rag | 古道具屋の銃みがき | 銃みがき | kp_kit.0 #cdc0a0 #3b666d *star4 | 2220 | 2 | 粗い布で銃のくもりは取れるが、地金まで削れる。6回使える。 | fix=gun amt=15 n=6 loss=6 kg=.19

    kit_tk_rail | 測量所の銃直し棒 | 銃直し棒 | kp_vise.1 #b4c5ba #355368 *tri | 2900 | 2 | 長い棒で銃の深い傷みをそっと直す。使い切り。 | fix=gun 2x1 amt=56 n=1 loss=1.2 kg=.41

    kit_tk_tin | 線路工の銃手入れ袋 | 銃手入れ | kp_kit.2 #8a7947 #363d49 *bolt | 6150 | 3 | しみの浮いた袋に銃の手入れ道具が入っているが、みがき粉の目が粗い。6回使える。 | fix=gun amt=29 n=6 loss=5 kg=.31

    kit_tk_film | 光学室の薄い直し板 | 薄直し板 | kp_vise.0 #5e7684 #91bbae *eye | 9680 | 3 | 広い板に銃を寝かせると、小傷の跡がほとんど残らない。6回使える。 | fix=gun 2x1 amt=20 n=6 loss=.2 kg=.46
    kit_tk_jack | ドックの細長い銃台 | ドック台 | kp_vise.3 #8d663f #a8c2ba *helm | 17900 | 4 | 深い傷まで直せる銃台だが、締めた跡が少し残る。4回使える。 | fix=gun 2x1 amt=69 n=4 loss=2.7 kg=.75
    kit_tk_chest | 船団付きの銃工箱 | 銃工箱 | kp_vise.2 #c69f57 #435a48 *crown | 42400 | 5 | 精密な道具がすき間なく詰まり、傷んだ銃を何度も整えられる。10回使える。 | fix=gun 2x1 amt=42 n=10 loss=1.4 kg=.87
    kit_tk_saw | 工事小屋の鳴る鍵棒 | 鳴る鍵棒 | kp_vise.1 #536065 #d58b67 *key | 470 | 1 | 手頃な値の棒だが、錠に当てると高い音が長く響く。4回使える。 | pick=1 t=5.6 noi=71 n=4 kg=.15
    kit_tk_silk | 絹屋の糸付き鍵 | 糸付き鍵 | kp_vise.2 #cdc0a0 #3b666d *key | 1010 | 1 | 絹を巻いた先は音をほとんど出さないが、鍵が開くまで待たされる。3回使える。 | pick=1 t=7 noi=6 n=3 kg=.08
    kit_tk_twist | 渡し場のひねり金 | ひねり金 | kp_vise.0 #b57b45 #3f5359 *key | 1560 | 2 | 手首を返すと早く鍵が開くぶん、先がすぐ丸くなる。3回使える。 | pick=1 t=3.1 noi=28 n=3 kg=.19
    kit_tk_comb | 宿帳台の合い鍵束 | 合い鍵束 | kp_vise.3 #6c5147 #dab16e *key | 3070 | 2 | 大きく鳴る束から合う鍵を選ぶのに時間がかかる。12回使える。 | pick=1 t=6.7 noi=41 n=12 kg=.26
    kit_tk_cart | 荷車屋の早開け台 | 早開け台 | kp_vise.2 #9a5141 #eed6ae *key | 2670 | 2 | 荒い音が道に響くが、一息で鍵が外れる。7回使える。 | pick=1 2x1 t=1.2 noi=73 n=7 kg=.54
    kit_tk_slide | 図書室の静かな鍵板 | 静鍵板 | kp_vise.1 #447a73 #e3d7a9 *key | 5250 | 3 | 手のひらに収まる板で、静かに早く錠を開ける。6回使える。 | pick=1 t=2.7 noi=20 n=6 kg=.31
    kit_tk_tune | 船室番の細い鍵箱 | 細い鍵箱 | kp_vise.3 #668d9c #e5dfbe *key | 8900 | 3 | 鍵を開けるのに少し待つが、細い替えがいくつも入っている。17回使える。 | pick=1 t=4.5 noi=26 n=17 kg=.17
    kit_tk_rack | 金庫係の回し工具 | 回し工具 | kp_vise.0 #335965 #cea37c *key | 18400 | 4 | ケースは長く、歯車の音も響くが、握りを回すとすぐに鍵が外れる。21回使える。 | pick=1 2x1 t=1.5 noi=43 n=21 kg=.48
    kit_tk_quiet | 夜行船の音なし鍵 | 音なし鍵 | kp_vise.1 #c69f57 #435a48 *key | 41900 | 5 | 薄い金具で素早く鍵を開けても、音はほぼ残らない。19回使える。 | pick=1 t=1.7 noi=2 n=19 kg=.26
  `),
];
