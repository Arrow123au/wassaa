// FOGLINE — Tide collection, sixteen finds on each shore. All have their own plate, and none is sold. See docs/CATALOG.md.
import { table } from './row.js';

export default [
  ...table('valuable', `
    @ map=port
    x_t_rollcall | 二十人目の名札 | 名札 | tr_rollcall | 220000 | 6 | たった一行のために作られた真鍮の札。名前の代わりに、小さな足の形が打ってある。 | kg=0.025 cat=coll
    x_t_lighthouse | 沖を照らす逆さ灯台 | 逆さ灯台 | tr_lighthouse | 780000 | 6 | 海中に向かって光を放つ水晶の灯台。底に彫られた街の形を、今の地図には重ねられない。 | 1x2 kg=1.7 cat=art
    x_t_skyline | 霧の町の立体海図 | 立体海図 | tr_skyline | 490000 | 6 | 薄いガラスを何枚も重ねた海図。干潮の角度でのぞくと、失われた道が一本つながる。 | 3x2 kg=6.4 cat=doc
    x_t_waltz | 港務局の円盤原盤 | 原盤 | tr_waltz | 360000 | 6 | 毎夕、港に流れた終業の曲。最後の溝には曲が終わっても働く荷役の音がある。 | 2x2 kg=0.83 cat=coll
    x_t_swallow | 風を待つ金の風見鶏 | 風見鶏 | tr_swallow | 580000 | 6 | 港の駅舎に戻すと北を向く。別の屋根ではいつも海のほうを向いた。 | 2x2 kg=2.9 cat=art
    x_t_comet | 霧浜の星読み盤 | 星読み盤 | tr_comet | 1020000 | 6 | 封鎖の夜に合わせて盤を回すと、十三個目の星が小窓に現れる。星図にない一つだ。 | 2x2 kg=3.1 cat=sea
    x_t_envelope | 届いた空の封筒 | 空封筒 | tr_envelope | 145000 | 6 | 差出人も宛名もない。内側に朝の港の景色だけが、写真のように焼きついている。 | 2x1 kg=0.03 cat=doc
    x_t_whale | 青い鯨の万年筆 | 鯨の筆 | tr_whale | 295000 | 6 | 署名欄を二十人分たどったペン。軸の中を泳ぐ鯨は、筆を寝かせると帰ってくる。 | 2x1 kg=0.084 cat=office
    x_t_echo | 潮騒をためる金の貝 | 金の貝 | tr_echo | 860000 | 6 | 耳に当てると、知っている浜辺の音がする。同じ浜を聞いた客はまだ二人といない。 | kg=0.4 cat=jewel
    x_t_platform | 最終便の乗船鋏 | 乗船鋏 | tr_platform | 185000 | 6 | 十三番の札にだけ合う、星形の切り口。待合所の長椅子の下で一度だけ鳴った。 | 2x1 kg=0.42 cat=tool

    @ map=refinery
    x_t_crimson | 潮見の赤い合図灯 | 赤合図灯 | tr_crimson | 420000 | 6 | 赤い筒を受けるために作った灯具。レンズに三本と二本、指で拭った跡が残る。 | 1x2 kg=1.25 cat=sea
    x_t_droplet | 白潮の最初の一滴 | 初の一滴 | tr_droplet | 1200000 | 6 | 封をした時刻は午前二時十七分。小瓶を傾けると、白いしずくが一滴だけ上へ昇る。 | kg=0.24 cat=chem
    x_t_crown | 炎の輪の首飾り | 炎の輪 | tr_crown | 680000 | 6 | 金線でつないだ赤い石が、工場の灯りの順に並ぶ。一か所だけ石が冷たい。 | kg=0.12 cat=jewel
    x_t_book | 未明の点呼帳 | 点呼帳 | tr_book | 290000 | 6 | 背表紙を切って最後の一人の欄を作った。まだ乾かないように青い字が光る。 | 2x1 kg=0.39 cat=doc
    x_t_torch | 消えない種火の炉 | 炉の火 | tr_torch | 910000 | 6 | 冷えきった炉の中に、火の色をした玉が一つ。風を送っても灯りは揺れない。 | 2x2 kg=3.1 cat=ind
    x_t_mirror | 朝焼けを閉じた鏡 | 朝焼鏡 | tr_mirror | 535000 | 6 | 避難船を送り出した桟橋の手鏡。どんな空を映しても水平線だけが赤く染まる。 | 2x2 kg=1.8 cat=art
    x_t_sample | 十二色の留分標本 | 留分標本 | tr_sample | 340000 | 6 | 用途が判明したのは十一色。残る透明な一本だけが、霧の日に細かく鳴る。 | 3x1 kg=1.46 cat=chem
    x_t_fork | 炉心検査の銀音叉 | 銀音叉 | tr_fork | 254000 | 6 | 床に当てると、止まった配管の奥から同じ高さの音が返る。端には新しい油が付く。 | 1x2 kg=0.33 cat=tool
    x_t_tideclock | 水で動く消防時計 | 消防時計 | tr_tideclock | 590000 | 6 | 水を抜くと短い針だけが動く。長い針は朝の点呼を知らせた位置を離れない。 | 2x2 kg=3.85 cat=ind
    x_t_blanket | 毛布の端の刺繍図 | 刺繍図 | tr_blanket | 165000 | 6 | 毛布から切り取られた青い船。裏を返すと二十本目の糸だけが結ばれていない。 | 2x1 kg=0.18 cat=cloth

    @ map=shipyard
    x_t_heart | 十三番船の予備心臓 | 予備心臓 | tr_heart | 1180000 | 6 | 外した機関の隣で見つかった小型模型。回すと船を出した夜の速さに落ち着く。 | 3x3 kg=19.4 cat=ind
    x_t_chisel | 棟梁の銀ノミ | 銀ノミ | tr_chisel | 320000 | 6 | 造船所に入った日に受け取った一本。柄の銀には、最後に押さえた水門の傷が残る。 | 2x1 kg=0.49 cat=tool
    x_t_orb | 造船台の天球儀 | 天球儀 | tr_orb | 705000 | 6 | 星を回す取っ手が船の舵になっている。隠し針が示すのは、まだ造られていない船の位置。 | 2x2 kg=4.7 cat=art
    x_t_wave | 船底の波形記録 | 波形記録 | tr_wave | 235000 | 6 | 船底を打つ音を紙に焼いた。三つ、二つ。紙の端にもう一つだけ、小さな山がある。 | 2x1 kg=0.08 cat=doc
    x_t_chain | 帰り綱の一番輪 | 帰り輪 | tr_chain | 480000 | 6 | どの船よりも先に港に戻るよう、最初の輪だけ金を混ぜた。金具の跡が内側にある。 | 2x2 kg=5.65 cat=sea
    x_t_moth | 溶接光のからくり蛾 | 光の蛾 | tr_moth | 270000 | 6 | 夜勤の職人が金属片を集めて作った。机に置くと、青い火を探して羽を開く。 | kg=0.17 cat=toy
    x_t_hull | 未成船の半船体模型 | 半船模型 | tr_hull | 610000 | 6 | 十四番の片側だけを彫った模型。完成の日を待たずに、船名だけが削られた。 | 3x1 kg=2.6 cat=art
    x_t_seal | 進水を許す翡翠印 | 進水印 | tr_seal | 945000 | 6 | これを押せば、港を出てもいい。印の角は十三番船の書類の上で欠けた。 | kg=0.29 cat=jewel
    x_t_depth | 海底電信の受信針 | 受信針 | tr_depth | 380000 | 6 | 沈んだ電線の端で働いていた。耳に当てると、遠くの部屋で椅子を引く音がする。 | 2x1 kg=0.64 cat=elec
    x_t_stars | 黒崎の五連星 | 五連星 | tr_stars | 825000 | 6 | 夜勤の五人が一石ずつ出した胸飾り。留め金に全員分の名前が刻まれている。 | kg=0.11 cat=jewel
  `),
  ...table('weapon', `
    @ map=port
    x_t_flying | アオミノ「潮環」 | アオミノ | tr_flying #205973 #86cee0 *wave | 280000 | 6 | 波間に浮く生き物と同じ、薄い青の拳銃。磨かれた握りに、人差し指の跡だけがない。 | 2x1 kg=0.6 cls=pistol cal=57 fam=gul mag=20 rpm=600 acc=1.5 ctl=1.3 han=1.45 dmg=1.2 rng=1.1 rel=0.9 noi=0.8 tr=stride
    x_t_loop | ハダカイワシ「夜渡」 | 夜渡 | tr_loop #315775 #1c343a *drop | 415000 | 6 | 灯りを消した渡し舟を守った一丁。銃声が遠のいたあと、銃床の粒だけがほのかに光る。 | 3x2 kg=2.39 cls=smg cal=9mm fam=trn mag=42 rpm=1130 auto=1 sup=1 acc=1.45 ctl=1.6 han=1.35 dmg=1.26 rng=1.3 rel=1.2 noi=.45 tr=trace
    x_t_feather | クロサギ「風切」 | 風切 | tr_feather #dfddd2 #2e4962 *bird | 565000 | 6 | 銃床に彫られた羽の一本一本に、持ち主の名がある。離れ島の郵便船に載せた最後の銃。 | 5x2 kg=4 cls=dmr cal=762 fam=her mag=14 rpm=340 acc=1.5 ctl=1.5 han=1.15 dmg=1.21 rng=1.45 rel=1.2 noi=0.86 tr=last

    @ map=refinery
    x_t_ember | ヒクイドリ「炉前」 | 炉前 | tr_ember #ae4431 #403435 *flame | 495000 | 6 | 朱色の銃床は消防艇の舷側から。三発を撃って止まり、耳を澄ませたという。 | 4x2 kg=3.5 cls=rifle cal=556 fam=kes mag=36 rpm=960 burst=3 acc=1.6 ctl=1.6 han=1.25 dmg=1.36 rng=1.35 rel=0.85 noi=1.2 tr=last
    x_t_lantern | アカガシラ「灯明」 | 灯明 | tr_lantern #80362a #d7b363 *crane | 380000 | 6 | 消防隊の銃庫の奥でただ一丁、すすをかぶっていない。筒の端に赤い小窓がある。 | 4x2 kg=4.14 cls=shotgun cal=12g fam=cor mag=13 rpm=270 acc=1.4 ctl=1.4 han=0.85 dmg=1.36 rng=1.25 rel=1.3 noi=1.12 tr=trace

    @ map=shipyard
    x_t_keel | ナガスクジラ「竜骨」 | 竜骨 | tr_keel #28465b #b0d0d6 *fish | 725000 | 6 | 造船台を半日だけ借り切って、銃身の直線を出した。静まった湾では一発が二度響く。 | 5x2 kg=9.6 cls=sniper cal=127 fam=orc mag=6 rpm=52 acc=1.6 ctl=1.5 han=1 dmg=1.15 rng=1.45 rel=1.25 noi=1.1 tr=rico
    x_t_pilot | ハナゴンドウ「水先」 | 水先 | tr_pilot #b6883c #2f4953 *crab | 635000 | 6 | 水先案内人の艇を守るために造られた軽機関銃。ひと箱で岬をひとつ回れた。 | 5x2 kg=9.38 cls=lmg cal=68 fam=mam mag=150 rpm=820 auto=1 acc=1.25 ctl=1.6 han=.8 dmg=1.16 rng=1.28 rel=1.45 noi=1 tr=trace rl=.7
    x_t_ribs | オオシャコ「船殻」 | 船殻 | tr_ribs #2c7873 #457f92 *wave | 510000 | 6 | 脇を抱える形に曲がった鋼の骨。船体の狭い通路を走るときもぶれにくい。 | 4x2 kg=3.3 cls=rifle cal=545 fam=yad mag=45 rpm=980 auto=1 acc=1.4 ctl=1.6 han=1.45 dmg=1.2 rng=0.85 rel=1.15 noi=0.9 tr=stride
  `),
  ...table('part', `
    @ map=port
    x_t_lucent | 群青の潮目鏡 | 潮目鏡 | tr_lucent #3d5d8e #d6ae52 *wave | 310000 | 6 | 二本の波が重なるところに光の点が浮く。潮の冷たさまで見通せると言われた。 | 2x1 kg=0.57 slot=st fits=long zoom=1.93 acc=20 stl=9 heat=14 han=-9

    @ map=refinery
    x_t_hush | 灰雪の消音筒 | 灰雪 | tr_hush #dcdacd #8f553e *flower | 235000 | 6 | 触ると真っ白な粉が指に残る。音の消えた工場を一人で見回った夜警の品。 | 2x1 kg=0.46 slot=mz fits=M,L noi=-68 rec=-12 stl=5 han=-6 sup=1
    x_t_twin | 双炎の照射灯 | 双炎 | tr_twin #813923 #c68949 *flame | 290000 | 6 | 足元の灯りと遠くの一点を同時に照らす。給油塔の見張りに渡された最後の二灯。 | kg=0.23 slot=tac fits=hand,long lamp=3 laser=1 acc=17 mov=16 stl=6 han=-3

    @ map=shipyard
    x_t_tiller | 緑青の舵輪銃床 | 舵輪銃床 | tr_tiller #398479 #976835 *fish | 254000 | 6 | 沈んだ曳き船の舵輪が材料。肩に当てると腕の震えがすっと引く。 | 2x1 kg=0.64 slot=stk fits=A,B,C rec=-24 stl=14 han=6 mov=-8
  `),
  ...table('helmet', `
    @ map=port
    x_t_squall | 雨雲を割る水先兜 | 水先兜 | tr_squall #1d415e #c9bd89 *wave | 365000 | 6 | 閉じた面の縁に波を逃がす溝がある。風を受けても目を閉じずに済む。 | 2x2 kg=2.68 tier=6 dur=86 spd=-2 mat=titan face=1 noaux=1 hear=-9 sight=8 fx=fog:35,run:3
  `),
  ...table('backpack', `
    @ map=port
    x_t_wings | 空を渡った郵袋 | 飛行郵袋 | tr_wings #436782 #d6b46e *bird | 490000 | 6 | 飛行艇の翼を張った布で縫った。底の縫い目に、届け先のない手紙が挟まっている。 | 3x3 kg=0.9 grid=7x6 spd=0 load=-36 fx=run:4
  `),
  ...table('aux', `
    @ map=refinery
    x_t_quartz | 石英の火守面 | 火守面 | tr_quartz #773931 #b48c58 *flame | 385000 | 6 | 灯りが強くなるほど黒くなる石英の目。面を外した跡が、今も職人の顔に残る。 | 2x2 kg=0.94 heat=12 fog=65 flash=55 sight=-5 hear=-12 fx=blast:35,res:3
  `),
  ...table('armor', `
    @ map=refinery
    x_t_scale | 火口の赤鱗鎧 | 赤鱗鎧 | tr_scale #903d32 #da9541 *flame | 520000 | 6 | 加熱炉の扉に使う板を一枚ずつ曲げた。無数の赤いうろこが腕の動きに追いつく。 | 3x3 kg=12.0 tier=6 dur=156 spd=-9 mat=ceramic cov=belly,arms,neck fx=toss:20,blast:30

    @ map=shipyard
    x_t_sheer | 青磁の舷側胴 | 舷側胴 | tr_sheer #21635e #abd1bd *fish | 505000 | 6 | 船の傾きをまねた薄板を腰から重ねた。膝を曲げてもすき間を見せない。 | 3x3 kg=9.3 tier=6 dur=138 spd=-6 mat=comp cov=belly,legs fx=res:5
  `),
  ...table('rig', `
    @ map=shipyard
    x_t_loft | 帆桁の防弾胴着 | 帆桁胴着 | tr_loft #3d5763 #c6b78b *crane | 575000 | 6 | 帆桁の滑車で重みを分け持つ。片手で次の弾倉を引き上げるための輪がある。 | 3x3 kg=9 grid=6x4 rld=18 tier=5 dur=109 spd=-6 mat=comp cov=belly fx=carry:8
  `),
];
