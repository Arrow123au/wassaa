import { table } from './row.js';

export default [
  ...table('weapon', `
    dmr_sc_01 | ヒバリシギ 潮54 | ヒバリシギ | so_passage.0 #46756f #e5bb78 *bird | 18500 | 1 | 測量船の見張り用。八発しか入らないので、波の切れ目を待って一発目を当てる。 | cls=dmr fam=she cal=545 mag=8 rpm=298 acc=1.11 ctl=.84 han=.82 dmg=.91 rng=1.15 rel=.75 noi=1.12 rl=1.28 tr=first kg=3.62
    dmr_sc_02 | オウギハクジラ 潮短 | オウギ | so_passage.1 #805649 #e8c2a1 *wave | 24600 | 2 | 太い銃床に水深の目盛りが残る。立ち止まれば大きな反動を抑えられる。 | cls=dmr fam=her cal=762s mag=19 rpm=94 acc=1.32 ctl=1.19 han=.96 dmg=1.12 rng=.92 rel=1.17 noi=.97 eq=.76 tr=rest kg=5.21
    dmr_sc_03 | コクガン 潮56 | コクガン | so_passage.2 #334551 #cc9251 *crane | 39100 | 3 | 水門の上で使われた連射型。最初は散るが、五発目からまとまる。 | cls=dmr fam=she cal=556 mag=27 rpm=389 acc=0.66 ctl=0.76 han=1.16 dmg=1.04 rng=1.13 rel=.87 noi=1.24 auto=1 tr=groove kg=3.24
    dmr_sc_04 | シロエリオオハム 潮76 | オオハム | so_passage.3 #798879 #ecddd0 *snow | 44600 | 4 | 六発の消音銃。岸に近づく小舟で、弾を込める音まで嫌う者が使った。 | cls=dmr fam=her cal=762 mag=6 rpm=157 acc=1.40 ctl=.78 han=1.13 dmg=1.09 rng=1.25 rel=.94 noi=.52 sup=1 no=mz tr=hush kg=5.64
    dmr_sc_05 | サケガシラ 潮68 | サケガシラ | so_passage.4 #a34e42 #e6d092 *fish | 62900 | 5 | 赤い帯は難所を示す海図の色。防具を削るのが早いが、動くと狙いが外れる。 | cls=dmr fam=she cal=68 mag=16 rpm=264 acc=1.12 ctl=1.36 han=.88 dmg=1.24 rng=1.08 rel=1.23 noi=1.18 mv=.8 tr=shred kg=4.75
  `),
  ...table('weapon', `
    ar_sc_06 | ノゴマ 波56 | ノゴマ | so_bank.0 #9c703e #d3daba *bird | 11300 | 1 | 浮き橋で歩きながら二発ずつ撃つ。軽い反面、対岸には届きにくい。 | cls=rifle fam=yad cal=556 mag=36 rpm=635 acc=.84 ctl=.71 han=1.21 dmg=.80 rng=.79 rel=.96 noi=1.14 burst=2 tr=stride kg=2.40
    ar_sc_07 | ホシハジロ 波54 | ホシハジロ | so_bank.1 #35647a #dab290 *sun | 16200 | 2 | 古い観測所の節約型。四発に一度、弾を使わずに済む。 | cls=rifle fam=kes cal=545 mag=34 rpm=490 acc=1.25 ctl=.81 han=.92 dmg=.89 rng=1.19 rel=.82 noi=.86 tr=thrift kg=3.26
    ar_sc_08 | カワガラス 波短 | カワガラス | so_bank.2 #4b4441 #ba9666 *wave | 19100 | 2 | 狭い水路の角で強い。指を離すのが遅れると、十三発がすぐに消える。 | cls=rifle fam=yad cal=762s mag=13 rpm=866 acc=.7 ctl=.73 han=1.13 dmg=1.15 rng=.83 rel=1.10 noi=1.21 auto=1 tr=near kg=3.05
    ar_sc_09 | ヤブサメ 波56 | ヤブサメ | so_bank.3 #5b714f #e4bf65 *leaf | 20900 | 3 | 手すりの隙間から三発ずつ。残りわずかで一発の重みが増す。 | cls=rifle fam=kes cal=556 mag=18 rpm=764 acc=1.18 ctl=1.32 han=.95 dmg=1.07 rng=.95 rel=1.22 noi=.93 burst=3 tr=last kg=3.37
    ar_sc_10 | ヒメクロガモ 波68 | ヒメクロ | so_bank.4 #625675 #c6afa0 *bird | 36800 | 4 | 長い消音筒を握りの前に収めた。肩に当てるより先に狙いがつく。 | cls=rifle fam=yad cal=68 mag=50 rpm=692 acc=.91 ctl=1.03 han=1.25 dmg=.87 rng=.98 rel=1.27 noi=.56 auto=1 sup=1 no=mz tr=snap kg=3.48
  `),
  ...table('weapon', `
    ar_sc_11 | ハシビロガモ 岸54 | ハシビロ | so_buoy.0 #487e85 #d48c54 *drop | 17100 | 2 | 当てた相手を霧越しに追える。先のよく見えない水路で道を開いた。 | cls=rifle fam=kum cal=545 mag=31 rpm=457 acc=1.18 ctl=.76 han=.86 dmg=1.03 rng=1.26 rel=1.09 noi=1.20 tr=trace kg=3.89
    ar_sc_12 | チュウシャクシギ 岸76 | チュウ | so_buoy.1 #745642 #e4d1a6 *crane | 22200 | 3 | 遠い岸ほど一発が重い。八発分の小さな弾倉にもずしりとくる。 | cls=rifle fam=vul cal=762 mag=8 rpm=336 acc=1.36 ctl=0.78 han=.92 dmg=1.19 rng=1.22 rel=.82 noi=1.28 tr=far kg=5.07
    ar_sc_13 | ホオジロガモ 岸短 | ホオジロガ | so_buoy.2 #53654c #d5c77b *wave | 25100 | 3 | 潮が引くうちに浅瀬を渡る。足を速めるための大きな支援銃。 | cls=rifle fam=kum cal=762s mag=49 rpm=482 acc=1.35 ctl=1.08 han=.73 dmg=.91 rng=.93 rel=.84 noi=1.14 auto=1 tr=light kg=4.12
    ar_sc_14 | コサメビタキ 岸56 | コサメ | so_buoy.3 #466381 #b7d6ce *drop | 26200 | 3 | 測量台の下から出た消音銃。弾が残っていれば素早く足せる。 | cls=rifle fam=vul cal=556 mag=44 rpm=680 acc=.74 ctl=1.43 han=1.18 dmg=.98 rng=.86 rel=1.18 noi=0.58 auto=1 tr=topup kg=4.46 sup=1 no=mz
    ar_sc_15 | キョウジョシギ 岸68 | キョウジョ | so_buoy.4 #975335 #eecc77 *flame | 32800 | 4 | 撃ち続けるほど連射が速くなる。測量船が引き返す時、最後尾で火を吹いた。 | cls=rifle fam=kum cal=68 mag=21 rpm=938 acc=1.03 ctl=.90 han=.83 dmg=1.11 rng=1.04 rel=.81 noi=1.23 auto=1 tr=spin kg=5.63
  `),
  ...table('armor', `
    vest_sc_16 | 水売りの肩当て | 水売り | so_cape.0 #648a88 #d1d7b6 *drop | 2200 | 1 | 肩から腕まで風が抜ける。水が長持ちし、重い荷も運べるが歩みは遅い。 | 2x2 tier=1 dur=27 mat=aramid spd=-3 fx=thirst:17,carry:4 kg=1.84 cov=arms
    vest_sc_17 | 救助艇の前掛け | 救助艇 | so_cape.1 #ae5e3b #e6c980 *sun | 6300 | 2 | 腹を覆う布をめくると手当ての道具が並ぶ。厚くて息が整いにくい。 | 3x2 tier=2 dur=44 mat=poly spd=-4 cov=belly fx=med:22,stam:-10 kg=2.27
    vest_sc_18 | 網投げの長衣 | 網投げ | so_cape.2 #476c79 #d0b492 *fish | 14500 | 3 | 腕と腹に薄い金属板。遠くまで投げられるが、重なった板が歩くたびに鳴る。 | 3x3 tier=3 dur=79 mat=alu spd=-5 cov=belly,arms fx=toss:19,quiet:-12 kg=6.51
    vest_sc_19 | 標柱番の立ち襟 | 標柱番 | so_cape.3 #73594f #d9ac52 *crane | 24600 | 3 | 首の板に顔を寄せると狙いが定まる。合図まで立ち通しで腹が減る。 | 3x3 tier=4 dur=62 mat=ceramic spd=-4 cov=neck fx=aim:7,hunger:-11 kg=5.88
    vest_sc_20 | 消波工のすそ鎧 | すそ鎧 | so_cape.4 #465158 #d3934a *wave | 36700 | 4 | 足元へ落ちる破片に備え、鋼のすそを分けた。爆風に強いが階段では重い。 | 3x3 tier=4 dur=108 mat=steel spd=-10 cov=belly,legs fx=blast:35,carry:4 kg=13.28
  `),
  ...table('armor', `
    vest_sc_21 | 角笛の首巻き胴 | 角笛 | so_keel.0 #917654 #ebdcb1 *wave | 2850 | 1 | 風で冷えないよう首まで巻く。胸に縫った当て布が出血を抑える。 | 2x2 tier=1 dur=48 mat=alu spd=-2 cov=neck fx=clot:24 kg=3.14
    vest_sc_22 | 引き潮の静音服 | 引き潮 | so_keel.1 #566f6d #bca66b *leaf | 10200 | 2 | 腰の輪に銃を通し、足音を抑えて持ち替える。板は割れやすい。 | 3x2 tier=3 dur=46 mat=ceramic spd=-6 fx=quiet:16,swap:18 kg=4.76
    vest_sc_23 | 白波観測用の厚胴 | 白波胴 | so_keel.2 #52637d #c1d9d2 *snow | 21200 | 3 | 首と腹に鋼板を重ねた。白潮に強く、手探りでも品を早く見つけられる。 | 3x3 tier=3 dur=81 mat=steel spd=-7 cov=belly,neck fx=fog:28,search:20 kg=9.86
    vest_sc_24 | 渡り板の先導着 | 先導着 | so_keel.3 #a65e46 #e6c999 *bird | 61700 | 4 | 腕に板を残して身軽に走れる。ひじを上げにくく、投げ物は遠くに届かない。 | 3x3 tier=5 dur=81 mat=comp spd=-7 cov=arms fx=stam:18,run:3,toss:-13 kg=7.77
    vest_sc_25 | 深場の救護胴 | 深場 | so_keel.4 #35585e #dbae57 *drop | 119600 | 5 | 胸に手を当てると細い管が脈打つ。傷をゆっくり治すが、動くと音が響く。 | 3x4 tier=6 dur=124 mat=titan spd=-11 cov=neck,belly,arms fx=reg:1,clot:25,quiet:-16 kg=14.6
  `),
  ...table('helmet', `
    helm_sc_26 | 水面調べの盾面 | 水面調べ | so_dome.0 #628b85 #dfc09c *drop | 1410 | 1 | 透明な面の下に細い目盛り。少し視界が狭くなる代わりに探し物が早い。 | 2x2 tier=1 dur=18 mat=poly spd=0 face=1 noaux=1 hear=4 sight=-4 fx=search:14 kg=.51
    helm_sc_27 | 岩場の防風面 | 岩場 | so_dome.1 #7c5143 #c7ad76 *sun | 3800 | 2 | 飛び石を横に流す丸い鋼板。爆風をしのげるが、波音が耳にこもる。 | 2x2 tier=2 dur=31 mat=steel spd=-1 face=1 hear=-9 sight=-2 fx=blast:23 kg=1.35
    helm_sc_28 | 霧読みの広窓 | 広窓 | so_dome.2 #4c6481 #aedcdc *wave | 6370 | 2 | 白潮を通しにくい折り返しが耳をふさぐ。広い窓で進む先がよく見える。 | 2x2 tier=3 dur=34 mat=ceramic spd=-2 noaux=1 face=1 hear=-14 sight=5 fx=fog:21 kg=1.78
    helm_sc_29 | 引き船の救護面 | 引き船 | so_dome.3 #a76548 #ded5b5 *bird | 14900 | 3 | 手当ての道具を口元に差しておける。銃を替える時は肩の金具が引っかかる。 | 2x2 tier=4 dur=57 mat=alu spd=-3 face=1 hear=-12 sight=-7 fx=med:24,swap:-11 kg=2.8
    helm_sc_30 | 沖止めの深い面 | 沖止め | so_dome.4 #464456 #d1bc83 *snow | 36500 | 4 | 内側に柔らかな止血布を貼った。足音を抑えて進めるが、周りも聞こえにくい。 | 2x2 tier=5 dur=71 mat=comp spd=-4 noaux=1 face=1 hear=-11 sight=-6 fx=clot:34,quiet:13 kg=2.94
  `),
  ...table('helmet', `
    helm_sc_31 | 波待ちの耳開き帽 | 波待ち | so_visor.0 #b49c71 #51726b *wave | 960 | 1 | 岸へ寄せる音を左右で聞き分ける。軽くて息が整いやすい。 | 2x2 tier=1 dur=13 mat=aramid spd=0 hear=12 sight=-2 fx=stam:14 kg=.29
    helm_sc_32 | 遠投台のつば帽 | 遠投台 | so_visor.1 #46634f #e1c175 *leaf | 3100 | 2 | つばに刻んだ線で距離を読む。音を拾いにくいが、よく見え、遠くへ投げられる。 | 2x2 tier=2 dur=27 mat=poly spd=0 hear=-11 sight=6 fx=toss:20 kg=.72
    helm_sc_33 | 船首番の照準帽 | 船首番 | so_visor.2 #724e43 #b9cfd1 *crane | 8540 | 3 | 正面に細い照準板。狙いは安定するが、手元を探るには少し時間がかかる。 | 2x2 tier=3 dur=47 mat=steel spd=-2 hear=-7 sight=2 fx=aim:6,search:-12 kg=2.12
    helm_sc_34 | 海鳥追いの半帽 | 海鳥追い | so_visor.3 #637a90 #ccb273 *bird | 16400 | 4 | 耳の上を浅く切って音を拾う。銃を素早く替えられるが爆風には弱い。 | 2x2 tier=4 dur=46 mat=ceramic spd=-1 hear=8 sight=1 fx=swap:19,blast:-18 kg=1.62
    helm_sc_35 | 重量計の荷役かぶと | 荷役帽 | so_visor.4 #85744e #e3cf98 *bolt | 89900 | 5 | 首を支える二本の帯で荷の重さを逃がす。衝撃を少し和らげる。 | 2x2 tier=6 dur=77 mat=titan spd=-4 hear=-4 sight=-3 fx=carry:5,res:2 kg=3.77
  `),
  ...table('rig', `
    rig_sc_36 | 救命索の小袋リグ | 救命索 | so_frame.0 #824838 #e9b691 *drop | 7900 | 2 | 片手で開く赤いふた。六マスだけの小さな装甲に手当ての品を収める。 | 2x2 grid=3x2 tier=2 dur=53 mat=poly spd=-2 rld=+5 fx=med:18 kg=3.2
    rig_sc_37 | 信号所の速出し帯 | 速出し | so_frame.1 #4e656f #cc974c *sun | 17300 | 3 | 弾と投げ物を取り出しやすい。鋼板に留め具が当たって足音に混じる。 | 3x2 grid=5x2 tier=2 dur=71 mat=steel spd=-4 rld=+17 fx=toss:23,quiet:-12 kg=6.4
    rig_sc_38 | 貝拾いの仕分け着 | 貝拾い | so_frame.2 #8b7458 #e2d2a9 *fish | 30800 | 3 | 腹を守る板の上に浅い袋が並ぶ。両手で品を探してすぐ分けられる。 | 3x2 grid=4x3 tier=3 dur=66 mat=alu spd=-5 rld=+8 cov=belly fx=search:22 kg=6.9
    rig_sc_39 | 海図室の替え帯 | 海図室 | so_frame.3 #496258 #dec165 *leaf | 68900 | 4 | 首に板を立てて銃を二本渡せる。持ち替えは軽いが、息は整いにくい。 | 3x3 grid=5x3 tier=4 dur=79 mat=ceramic spd=-6 rld=12 cov=neck fx=swap:24,stam:-12 kg=8.4
    rig_sc_40 | 暗岩の重ねリグ | 暗岩 | so_frame.4 #3d5267 #e0b46a *wave | 119400 | 5 | 爆風をしのぐ腕と腹の板。重さで走りは鈍るが、狙いはぶれない。 | 3x3 grid=5x3 tier=5 dur=96 mat=titan spd=-9 rld=+10 cov=belly,arms fx=blast:28,aim:6,run:-3 kg=12.8
  `),
];
