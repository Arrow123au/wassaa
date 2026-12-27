// 潮の記憶 — 鴎崎検疫岬. The original Tide collection and the first cape page keep their published order.
import { table } from './row.js';

export default [
  ...table('valuable', `
    @ map=cape
    x_t_bobbin | 産着の青い糸巻き | 青糸巻き | cd_bobbin | 195000 | 6 | 白い磁器に巻いた青い糸。端をたどると、赤ん坊の手首ほどの輪が一つ残っている。 | kg=0.085 cat=cloth
    x_t_ewer | 離れ病棟の銀の水差し | 銀水差し | cd_ewer | 310000 | 6 | 白鷺の首をかたどった細い注ぎ口。横になったままでも、唇に一滴ずつ水が届く。 | 2x1 kg=0.63 cat=medsup
    x_t_return | 索道の往復切符 | 往復切符 | cd_return | 164000 | 6 | 行きは崖の上まで。帰りの半券には、行き先の代わりに「お好きな日」と刷ってある。 | 2x1 kg=0.023 cat=doc
    x_t_lullaby | 波で眠るからくり舟 | 眠り舟 | cd_lullaby | 680000 | 6 | 揺らすと舟の中の子が眠り、岸にいる二人が目を開ける。ぜんまいを巻く穴はない。 | 2x2 kg=1.16 cat=art
    x_t_plummet | 月白の測深鉛 | 測深鉛 | cd_plummet | 350000 | 6 | 海の深さを測る白いおもり。底に詰めたろうに、暗礁の向こうの黒い砂が光る。 | 1x2 kg=0.56 cat=sea
    x_t_fairway | 鴎崎の水路灯 | 水路灯 | cd_fairway | 1120000 | 6 | 鴎崎灯台の予備灯。真鍮の覆いを回すと、細い光が卓上にあの夜の水路を描く。 | 2x2 kg=4.6 cat=elec
    x_t_pinking | 検疫桟橋の裁ちばさみ | はさみ | cd_pinking | 430000 | 6 | 布を切る音がしない。二枚の刃を合わせると、銀の鴎が一羽、翼を閉じる。 | 2x1 kg=0.51 cat=tool
    x_t_flint | 焼却場の火打ち石 | 火打ち石 | cd_flint | 265000 | 6 | 黄色いガラスのような石。火花に照らされる一瞬だけ、石の奥に細かな字が浮かぶ。 | kg=0.18 cat=coll
    x_t_lilac | 潮待ちの藤の耳飾り | 藤の房 | cd_lilac | 835000 | 6 | 五粒の紫水晶を下げた片耳分の飾り。房の先の二粒だけ、潮が引くたびに触れ合う。 | kg=0.13 cat=jewel
    x_t_bellows | 霧笛番の足踏みふいご | ふいご | cd_bellows | 540000 | 6 | 踏み板の裏に子供の靴の跡がある。小さな足でも、腹の底に響くほどの風が出た。 | 2x2 kg=2.5 cat=ind
  `),
  ...table('weapon', `
    @ map=cape
    x_t_sanderling | ミユビシギ「忍び潮」 | 忍び潮 | cd_sanderling | 325000 | 6 | 夜回り用の短い消音拳銃。握りも弾倉の底も、夜の病棟を歩く靴と同じゴムで包んだ。 | 2x1 kg=0.84 cls=pistol cal=45 fam=kwz mag=9 rpm=455 sup=1 no=mz acc=1.4 ctl=1.3 han=1.3 dmg=1.23 rng=1.05 rel=1.25 noi=.4 tr=hush
    x_t_puffin | ツノメドリ「崖守」 | 崖守 | cd_puffin | 605000 | 6 | 切り立つ崖の上から荷揚げ籠を守った軽機関銃。銃床に刻まれた線は、籠を通した数だ。 | 5x2 kg=7.45 cls=lmg cal=556 fam=mam mag=87 rpm=565 auto=1 acc=1.5 ctl=1.32 han=1.1 dmg=1.18 rng=1.3 rel=1.28 noi=1.18 tr=pin
  `),
  ...table('helmet', `
    @ map=cape
    x_t_haul | 索道救助隊の照明兜 | 照明兜 | cd_haul | 365000 | 6 | 崖にぶら下がる救助員のための白い兜。頭を動かさずに足元を照らせるよう、灯りが少し下を向く。 | 2x2 kg=1.91 tier=5 dur=81 spd=-1 mat=comp lamp=2 hear=-5 sight=6 fx=blast:28,stam:16
  `),
  ...table('aux', `
    @ map=cape
    x_t_windear | 測候所の聴風器 | 聴風器 | cd_windear | 280000 | 6 | 風のうなりを聞き分ける一対の耳当て。布で巻いた金具は、激しく動いても鳴らない。 | 2x1 kg=0.61 hear=32 flash=18 sight=-6 fx=quiet:22
  `),
  ...table('rig', `
    @ map=cape
    x_t_rounds | 当直医の往診帯 | 往診帯 | cd_rounds | 395000 | 6 | 道具ごとに違う形のつまみが付いた帯。暗い病室でも、患者から目を離さずに薬を取り出せる。 | 3x2 kg=1.99 grid=5x4 spd=-1 rld=8 fx=med:26,search:18
  `),
  ...table('backpack', `
    @ map=cape
    x_t_breather | 潜水夫の二重背嚢 | 二重背嚢 | cd_breather | 485000 | 6 | 予備の空気袋で仕立てた背負い袋。霧を防ぐ布を重ねた分、歩みは少し遅くなる。 | 3x3 kg=2.86 grid=6x7 spd=-3 load=-24 fx=fog:28,carry:6
  `),
];
