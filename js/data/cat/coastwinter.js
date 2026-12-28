// 沿岸市・冬の船便 — 279 more orders. Keep their order in sync with discovery page !021.
import { coastTable } from '../coastrow.js';

export default [
  ...coastTable('part', `
    cs_tac_0s4 | 霜降りの平座金具 | 霜平金具 | cs_tac.21 #5b607f #f2ce91 *gale | 1250 | 1 | 薄い霜を手袋のまま払える。薄い台で長い銃に固定。狙いが早く戻る。素早く構えられるが、弾は散りやすい。 | slot=tac fits=long kg=0.24 han=10 stl=3 acc=-4 mount
    cs_tac_0s5 | 霜降りの折れ足金具 | 霜折金具 | cs_tac.28 #74536b #b7d9eb *spire | 1350 | 2 | 薄い霜を手袋のまま払える。二本の足で短い銃に固定。狙いが早く戻る。素早く構えられるが、不調は出やすい。 | slot=tac fits=hand kg=0.26 han=10 stl=6 rel=-8 mount
    cs_tac_0s6 | 霜降りの小窓金具 | 霜窓金具 | cs_tac.8 #526079 #fdb590 *rime | 320 | 1 | 薄い霜を手袋のまま払える。小窓の付いた台で長い銃に固定。狙いが早く戻る。素早く構えられるが、弾は散りやすい。 | slot=tac fits=long kg=0.22 han=7 stl=5 acc=-11 mount
    cs_tac_0s7 | 雪囲いの平座金具 | 囲平金具 | cs_tac.8 #814945 #f7ba74 *floe | 3000 | 2 | ねじを守る縁がある。薄い台で短い銃に固定。狙いが早く戻る。歩き撃ちに強いが、不調は出やすい。 | slot=tac fits=hand kg=0.21 mov=11 stl=7 rel=-6 mount
    cs_tac_0s8 | 雪囲いの折れ足金具 | 囲折金具 | cs_tac.24 #676951 #f2ce91 *skiff | 1700 | 2 | ねじを守る縁がある。二本の足で長い銃に固定。弾がまとまる。歩き撃ちに強いが、構えは遅い。 | slot=tac fits=long kg=0.04 mov=10 acc=7 han=-10 mount
    cs_tac_0s9 | 雪囲いの小窓金具 | 囲窓金具 | cs_tac.21 #3e6c65 #d4c6f4 *skiff | 2150 | 2 | ねじを守る縁がある。小窓の付いた台で短い銃に固定。反動が小さい。歩き撃ちに強いが、不調は出やすい。 | slot=tac fits=hand kg=0.28 mov=12 rec=-7 rel=-11 mount
    cs_tac_0sa | 冬日の平座金具 | 日平金具 | cs_tac.2 #526079 #f7ba74 *petrel | 1900 | 2 | 寒い朝も素手で触れる木張り。薄い台で長い銃に固定。弾がまとまる。狙いが早く戻るが、歩き撃ちは苦手だ。 | slot=tac fits=long kg=0.12 stl=9 acc=7 mov=-6 mount
    cs_tac_0sb | 冬日の折れ足金具 | 日折金具 | cs_tac.2 #634458 #9fcff5 *gale | 1500 | 2 | 寒い朝も素手で触れる木張り。二本の足で短い銃に固定。不調が出にくい。狙いが早く戻るが、構えは遅い。 | slot=tac fits=hand kg=0.22 stl=11 rel=3 han=-5 mount
    cs_tac_0sc | 冬日の小窓金具 | 日窓金具 | cs_tac.12 #74536b #e3917a *skiff | 550 | 1 | 寒い朝も素手で触れる木張り。小窓の付いた台で長い銃に固定。弾がまとまる。狙いが早く戻るが、構えは遅い。 | slot=tac fits=long kg=0.11 stl=10 acc=3 han=-11 mount
    cs_tac_0sd | 冴え月の平座金具 | 冴平金具 | cs_tac.10 #5b607f #b7d9eb *gale | 6000 | 3 | 月を映さないつや消し仕上げ。薄い台で短い銃に固定。弾がまとまる。反動が小さいが、歩き撃ちは苦手だ。 | slot=tac fits=hand kg=0.28 rec=-13 acc=7 mov=-6 mount
    cs_tac_0se | 冴え月の折れ足金具 | 冴折金具 | cs_tac.27 #74536b #d7e9f5 *rime | 4400 | 3 | 月を映さないつや消し仕上げ。二本の足で長い銃に固定。不調が出にくい。反動が小さいが、歩き撃ちは苦手だ。 | slot=tac fits=long kg=0.21 rec=-13 rel=7 mov=-6 mount
    cs_tac_0sf | 冴え月の小窓金具 | 冴窓金具 | cs_tac.17 #74536b #a5e1fa *floe | 3850 | 3 | 月を映さないつや消し仕上げ。小窓の付いた台で短い銃に固定。素早く構えられる。反動が小さいが、歩き撃ちは苦手だ。 | slot=tac fits=hand kg=0.12 rec=-12 han=6 mov=-5 mount
    cs_tac_0sg | 氷見台の平座金具 | 台平金具 | cs_tac.27 #556b79 #e3917a *spire | 1550 | 2 | 厚手の布で巻いてある。薄い台で長い銃に固定。不調が出にくい。弾がまとまるが、反動は強めだ。 | slot=tac fits=long kg=0.05 acc=13 rel=6 rec=10 mount
    cs_tac_0sh | 氷見台の折れ足金具 | 台折金具 | cs_tac.15 #556b79 #e3917a *spire | 4050 | 3 | 厚手の布で巻いてある。二本の足で短い銃に固定。不調が出にくい。弾がまとまるが、狙いの戻りは遅い。 | slot=tac fits=hand kg=0.14 acc=12 rel=5 stl=-4 mount
    cs_tac_0si | 氷見台の小窓金具 | 台窓金具 | cs_tac.25 #254c63 #b7d9eb *rime | 5500 | 3 | 厚手の布で巻いてある。小窓の付いた台で長い銃に固定。歩き撃ちに強い。弾がまとまるが、狙いの戻りは遅い。 | slot=tac fits=long kg=0.25 acc=10 mov=8 stl=-4 mount
    cs_tac_0sj | 白息の平座金具 | 息平金具 | cs_tac.2 #526079 #fdb590 *petrel | 1850 | 2 | 息を逃がす切れ込みがある。薄い台で短い銃に固定。歩き撃ちに強い。不調が出にくいが、弾は散りやすい。 | slot=tac fits=hand kg=0.16 rel=10 mov=5 acc=-4 mount
    cs_tac_0sk | 白息の折れ足金具 | 息折金具 | cs_tac.8 #3f516d #f2ce91 *floe | 1400 | 2 | 息を逃がす切れ込みがある。二本の足で長い銃に固定。狙いが早く戻る。不調が出にくいが、反動は強めだ。 | slot=tac fits=long kg=0.1 rel=10 stl=4 rec=4 mount
    cs_tac_0sl | 白息の小窓金具 | 息窓金具 | cs_tac.6 #254c63 #f7ba74 *floe | 710 | 1 | 息を逃がす切れ込みがある。小窓の付いた台で短い銃に固定。狙いが早く戻る。不調が出にくいが、反動は強めだ。 | slot=tac fits=hand kg=0.24 rel=10 stl=8 rec=11 mount
    cs_tac_0sm | 星凍りの平座金具 | 星平金具 | cs_tac.2 #254c63 #f7ba74 *floe | 330 | 1 | 目盛りに白い樹脂を埋めた。薄い台で長い銃に固定。狙いが早く戻る。素早く構えられるが、不調は出やすい。 | slot=tac fits=long kg=0.17 han=8 stl=2 rel=-11 mount
    cs_tac_0sn | 星凍りの折れ足金具 | 星折金具 | cs_tac.20 #634458 #f7ba74 *floe | 340 | 1 | 目盛りに白い樹脂を埋めた。二本の足で短い銃に固定。反動が小さい。素早く構えられるが、弾は散りやすい。 | slot=tac fits=hand kg=0.08 han=7 rec=-3 acc=-9 mount
    cs_tac_0so | 星凍りの小窓金具 | 星窓金具 | cs_tac.0 #3e6c65 #b7d9eb *skiff | 800 | 1 | 目盛りに白い樹脂を埋めた。小窓の付いた台で長い銃に固定。歩き撃ちに強い。素早く構えられるが、弾は散りやすい。 | slot=tac fits=long kg=0.25 han=8 mov=5 acc=-7 mount
    cs_tac_0sp | 北波の平座金具 | 北平金具 | cs_tac.4 #526079 #d4c6f4 *petrel | 2800 | 2 | 波しぶきに強い塗りを施した。薄い台で短い銃に固定。弾がまとまる。歩き撃ちに強いが、構えは遅い。 | slot=tac fits=hand kg=0.24 mov=11 acc=8 han=-9 mount
    cs_tac_0sq | 北波の折れ足金具 | 北折金具 | cs_tac.25 #556b79 #d7e9f5 *petrel | 1350 | 2 | 波しぶきに強い塗りを施した。二本の足で長い銃に固定。反動が小さい。歩き撃ちに強いが、構えは遅い。 | slot=tac fits=long kg=0.15 mov=12 rec=-5 han=-11 mount
    cs_tac_0sr | 北波の小窓金具 | 北窓金具 | cs_tac.22 #74536b #a5e1fa *rime | 5900 | 3 | 波しぶきに強い塗りを施した。小窓の付いた台で短い銃に固定。反動が小さい。歩き撃ちに強いが、不調は出やすい。 | slot=tac fits=hand kg=0.11 mov=11 rec=-8 rel=-4 mount
    cs_tac_0ss | 浜雪の平座金具 | 浜平金具 | cs_tac.25 #3a545d #f2ce91 *spire | 780 | 1 | 浜の整備士が磨いた。薄い台で長い銃に固定。不調が出にくい。狙いが早く戻るが、構えは遅い。 | slot=tac fits=long kg=0.07 stl=9 rel=3 han=-7 mount
    cs_tac_0st | 浜雪の折れ足金具 | 浜折金具 | cs_tac.13 #74536b #fdb590 *gale | 940 | 1 | 浜の整備士が磨いた。二本の足で短い銃に固定。不調が出にくい。狙いが早く戻るが、歩き撃ちは苦手だ。 | slot=tac fits=hand kg=0.18 stl=10 rel=5 mov=-8 mount
    cs_tac_0su | 浜雪の小窓金具 | 浜窓金具 | cs_tac.16 #526079 #e3917a *skiff | 320 | 1 | 浜の整備士が磨いた。小窓の付いた台で長い銃に固定。弾がまとまる。狙いが早く戻るが、歩き撃ちは苦手だ。 | slot=tac fits=long kg=0.05 stl=8 acc=3 mov=-11 mount
    cs_tac_0sv | 寒つばきの平座金具 | 花平金具 | cs_tac.5 #634458 #e3917a *floe | 2450 | 2 | 赤い花の刻印が底にある。薄い台で短い銃に固定。弾がまとまる。反動が小さいが、狙いの戻りは遅い。 | slot=tac fits=hand kg=0.15 rec=-10 acc=7 stl=-9 mount
    cs_tac_0sw | 寒つばきの折れ足金具 | 花折金具 | cs_tac.1 #74536b #f7ba74 *skiff | 1350 | 2 | 赤い花の刻印が底にある。二本の足で長い銃に固定。弾がまとまる。反動が小さいが、歩き撃ちは苦手だ。 | slot=tac fits=long kg=0.26 rec=-9 acc=4 mov=-7 mount
    cs_tac_0sx | 寒つばきの小窓金具 | 花窓金具 | cs_tac.8 #556b79 #9fcff5 *rime | 1000 | 1 | 赤い花の刻印が底にある。小窓の付いた台で短い銃に固定。素早く構えられる。反動が小さいが、狙いの戻りは遅い。 | slot=tac fits=hand kg=0.24 rec=-11 han=5 stl=-12 mount
    cs_tac_0sy | 吹雪原の平座金具 | 吹平金具 | cs_tac.0 #355873 #fdb590 *skiff | 780 | 1 | 雪が中に残りにくい形をしている。薄い台で長い銃に固定。不調が出にくい。弾がまとまるが、狙いの戻りは遅い。 | slot=tac fits=long kg=0.1 acc=8 rel=6 stl=-11 mount
    cs_tac_0sz | 吹雪原の折れ足金具 | 吹折金具 | cs_tac.10 #556b79 #e3917a *floe | 1150 | 1 | 雪が中に残りにくい形をしている。二本の足で短い銃に固定。素早く構えられる。弾がまとまるが、狙いの戻りは遅い。 | slot=tac fits=hand kg=0.09 acc=9 han=6 stl=-10 mount
    cs_tac_0t0 | 吹雪原の小窓金具 | 吹窓金具 | cs_tac.26 #526079 #d4c6f4 *gale | 780 | 1 | 雪が中に残りにくい形をしている。小窓の付いた台で長い銃に固定。歩き撃ちに強い。弾がまとまるが、反動は強めだ。 | slot=tac fits=long kg=0.26 acc=9 mov=4 rec=9 mount
    cs_tac_0t1 | 波氷の平座金具 | 波平金具 | cs_tac.20 #3a545d #9ae1da *spire | 2350 | 2 | 氷を割る船の工房で作った。薄い台で短い銃に固定。歩き撃ちに強い。不調が出にくいが、反動は強めだ。 | slot=tac fits=hand kg=0.18 rel=11 mov=9 rec=7 mount
    cs_tac_0t2 | 波氷の折れ足金具 | 波折金具 | cs_tac.24 #254c63 #9fcff5 *floe | 1450 | 2 | 氷を割る船の工房で作った。二本の足で長い銃に固定。歩き撃ちに強い。不調が出にくいが、弾は散りやすい。 | slot=tac fits=long kg=0.06 rel=14 mov=8 acc=-11 mount
    cs_tac_0t3 | 波氷の小窓金具 | 波窓金具 | cs_tac.14 #3f516d #d4c6f4 *rime | 4700 | 3 | 氷を割る船の工房で作った。小窓の付いた台で短い銃に固定。狙いが早く戻る。不調が出にくいが、弾は散りやすい。 | slot=tac fits=hand kg=0.19 rel=13 stl=9 acc=-4 mount
    cs_tac_0t4 | 浮き氷の平座金具 | 浮平金具 | cs_tac.19 #5b607f #f7ba74 *floe | 4350 | 3 | 海が閉じる前の最後の荷。薄い台で長い銃に固定。歩き撃ちに強い。素早く構えられるが、不調は出やすい。 | slot=tac fits=long kg=0.24 han=13 mov=7 rel=-5 mount
    cs_tac_0t5 | 浮き氷の折れ足金具 | 浮折金具 | cs_tac.4 #5b607f #b7d9eb *rime | 4100 | 3 | 海が閉じる前の最後の荷。二本の足で短い銃に固定。狙いが早く戻る。素早く構えられるが、弾は散りやすい。 | slot=tac fits=hand kg=0.11 han=13 stl=8 acc=-4 mount
    cs_tac_0t6 | 浮き氷の小窓金具 | 浮窓金具 | cs_tac.26 #254c63 #d4c6f4 *gale | 1800 | 2 | 海が閉じる前の最後の荷。小窓の付いた台で長い銃に固定。狙いが早く戻る。素早く構えられるが、不調は出やすい。 | slot=tac fits=long kg=0.21 han=13 stl=9 rel=-12 mount
    cs_tac_0t7 | 雪解けの平座金具 | 解平金具 | cs_tac.15 #634458 #fdb590 *floe | 480 | 1 | 流氷とともに漂着した箱にあった。薄い台で短い銃に固定。反動が小さい。歩き撃ちに強いが、構えは遅い。 | slot=tac fits=hand kg=0.09 mov=9 rec=-2 han=-11 mount
    cs_tac_0t8 | 雪解けの折れ足金具 | 解折金具 | cs_tac.20 #634458 #fbe6b9 *skiff | 1050 | 1 | 流氷とともに漂着した箱にあった。二本の足で長い銃に固定。弾がまとまる。歩き撃ちに強いが、不調は出やすい。 | slot=tac fits=long kg=0.28 mov=8 acc=2 rel=-5 mount
    cs_tac_0t9 | 雪解けの小窓金具 | 解窓金具 | cs_tac.25 #556b79 #b7d9eb *skiff | 870 | 1 | 流氷とともに漂着した箱にあった。小窓の付いた台で短い銃に固定。弾がまとまる。歩き撃ちに強いが、不調は出やすい。 | slot=tac fits=hand kg=0.1 mov=8 acc=2 rel=-6 mount
    cs_tac_0ta | 沖時雨の平座金具 | 沖平金具 | cs_tac.15 #814945 #f2ce91 *gale | 1300 | 2 | 雨の筋に沿って水が落ちる。薄い台で長い銃に固定。反動が小さい。狙いが早く戻るが、構えは遅い。 | slot=tac fits=long kg=0.27 stl=9 rec=-8 han=-11 mount
    cs_tac_0tb | 沖時雨の折れ足金具 | 沖折金具 | cs_tac.18 #5b607f #f7ba74 *rime | 3200 | 2 | 雨の筋に沿って水が落ちる。二本の足で短い銃に固定。弾がまとまる。狙いが早く戻るが、歩き撃ちは苦手だ。 | slot=tac fits=hand kg=0.11 stl=12 acc=8 mov=-7 mount
    cs_tac_0tc | 沖時雨の小窓金具 | 沖窓金具 | cs_tac.5 #7f5e51 #e3917a *petrel | 3600 | 2 | 雨の筋に沿って水が落ちる。小窓の付いた台で長い銃に固定。弾がまとまる。狙いが早く戻るが、構えは遅い。 | slot=tac fits=long kg=0.27 stl=10 acc=7 han=-4 mount
    cs_tac_0td | 雲雀岬の平座金具 | 雀平金具 | cs_tac.6 #3e6c65 #9ae1da *spire | 2350 | 2 | 崖の上の見張りが注文した。薄い台で短い銃に固定。不調が出にくい。反動が小さいが、歩き撃ちは苦手だ。 | slot=tac fits=hand kg=0.15 rec=-11 rel=3 mov=-4 mount
    cs_tac_0te | 雲雀岬の折れ足金具 | 雀折金具 | cs_tac.0 #814945 #e3917a *rime | 770 | 1 | 崖の上の見張りが注文した。二本の足で長い銃に固定。不調が出にくい。反動が小さいが、歩き撃ちは苦手だ。 | slot=tac fits=long kg=0.19 rec=-8 rel=5 mov=-9 mount
    cs_tac_0tf | 雲雀岬の小窓金具 | 雀窓金具 | cs_tac.25 #556b79 #fdb590 *skiff | 390 | 1 | 崖の上の見張りが注文した。小窓の付いた台で短い銃に固定。不調が出にくい。反動が小さいが、歩き撃ちは苦手だ。 | slot=tac fits=hand kg=0.23 rec=-8 rel=3 mov=-11 mount
    cs_tac_0tg | 冬晴れの平座金具 | 晴平金具 | cs_tac.14 #5b607f #fbe6b9 *spire | 2650 | 2 | よく晴れた日に乾かした。薄い台で長い銃に固定。素早く構えられる。弾がまとまるが、狙いの戻りは遅い。 | slot=tac fits=long kg=0.11 acc=11 han=5 stl=-6 mount
    cs_tac_0th | 冬晴れの折れ足金具 | 晴折金具 | cs_tac.29 #526079 #9fcff5 *rime | 1500 | 2 | よく晴れた日に乾かした。二本の足で短い銃に固定。歩き撃ちに強い。弾がまとまるが、反動は強めだ。 | slot=tac fits=hand kg=0.24 acc=11 mov=8 rec=11 mount
    cs_tac_0ti | 冬晴れの小窓金具 | 晴窓金具 | cs_tac.15 #3f516d #f7ba74 *petrel | 1600 | 2 | よく晴れた日に乾かした。小窓の付いた台で長い銃に固定。歩き撃ちに強い。弾がまとまるが、狙いの戻りは遅い。 | slot=tac fits=long kg=0.04 acc=11 mov=7 stl=-12 mount
  `),
  ...coastTable('tool', `
    cs_blade_02a | 氷魚の小かぎ | 氷かぎ | cs_blade.45 #254c63 #9ae1da *rime | 1000 | 1 | 細い柄が手の内に収まる。近くの敵に使える。箱を開けるなら6.3秒。7回使える。 | pick=1 t=6.3 noi=77 n=7 kg=1.19 1x1 blade=29,1.05,0.65
    cs_blade_02b | 冬網の綱切り | 網切り | cs_blade.2 #526079 #b7d9eb *gale | 3400 | 2 | 水を含んだ綱を断つ道具。近くの敵に使える。箱を開けるなら2.2秒。12回使える。 | pick=1 t=2.2 noi=74 n=12 kg=0.45 1x1 blade=34,1.14,0.79
    cs_blade_02c | 薪割りの角なた | 角なた | cs_blade.22 #3f516d #fbe6b9 *petrel | 1950 | 2 | 重みを利用して振るう。近くの敵に使える。箱を開けるなら6.8秒。5回使える。 | pick=1 t=6.8 noi=10 n=5 kg=0.25 1x2 blade=42,1.33,1.12
    cs_blade_02d | 雪国のくぎ抜き | くぎ抜き | cs_blade.61 #7f5e51 #d4c6f4 *floe | 7300 | 3 | 古い木箱のくぎを抜く道具。近くの敵に使える。箱を開けるなら2.2秒。6回使える。 | pick=1 t=2.2 noi=11 n=6 kg=1.26 2x1 blade=36,1.17,0.71
    cs_blade_02e | 白波の手おの | 手おの | cs_blade.38 #634458 #9ae1da *floe | 6800 | 3 | 刃の背に白い線を刻んだ。近くの敵に使える。箱を開けるなら2.2秒。12回使える。 | pick=1 t=2.2 noi=55 n=12 kg=1.23 1x1 blade=43,1.1,0.89
    cs_blade_02f | 浜番の氷割り棒 | 氷割棒 | cs_blade.53 #3f516d #b7d9eb *petrel | 8400 | 3 | 手袋が滑らない革巻きの柄。近くの敵に使える。箱を開けるなら2.2秒。20回使える。 | pick=1 t=2.2 noi=54 n=20 kg=0.61 1x3 blade=38,1.48,1.07
    cs_blade_02g | 寒凪の帆切り | 帆切り | cs_blade.27 #526079 #9ae1da *rime | 1550 | 2 | 船上で手入れを重ねた短い刃。近くの敵に使える。箱を開けるなら3.5秒。9回使える。 | pick=1 t=3.5 noi=78 n=9 kg=0.42 1x1 blade=43,1.24,0.82
    cs_blade_02h | 霜夜の片刃なた | 霜なた | cs_blade.20 #556b79 #b7d9eb *skiff | 2250 | 2 | 裏側に拾い主の印が残る。近くの敵に使える。箱を開けるなら2.2秒。5回使える。 | pick=1 t=2.2 noi=41 n=5 kg=0.69 1x3 blade=44,1.31,1.03
    cs_blade_02i | 雪下ろしの長かぎ | 長かぎ | cs_blade.67 #814945 #f7ba74 *gale | 4100 | 2 | 倉庫の屋根に届く長い柄。近くの敵に使える。箱を開けるなら3.8秒。20回使える。 | pick=1 t=3.8 noi=75 n=20 kg=1.35 1x3 blade=41,1.55,1.09
  `),
  ...coastTable('backpack', `
    cs_hold_041 | 氷上便の銃袋 | 氷銃袋 | cs_hold.70 #355873 #d7e9f5 *rime | 5700 | 2 | 雪原で中身を探しやすい白い内張り。銃を中に入れると、さらに13％軽くなる。 | kg=1.59 3x2 grid=6x3 load=-4 spd=-2 fx=search:9,stam:6,aim:-6 cradle=weapon relief=13
    cs_hold_042 | 氷上便の弾薬袋 | 氷弾袋 | cs_hold.1 #254c63 #d7e9f5 *skiff | 10700 | 3 | 雪原で中身を探しやすい白い内張り。弾薬を中に入れると、さらに14％軽くなる。 | kg=2.02 3x2 grid=6x4 load=-6 spd=-3 fx=search:9,stam:6,aim:-6 cradle=ammo relief=14
    cs_hold_043 | 氷上便の投げ物袋 | 氷投袋 | cs_hold.1 #5b607f #d4c6f4 *rime | 23300 | 4 | 雪原で中身を探しやすい白い内張り。投げ物を中に入れると、さらに15％軽くなる。 | kg=2.45 3x3 grid=7x5 load=-8 spd=-4 fx=search:9,stam:6,aim:-6 cradle=throw relief=15
    cs_hold_044 | 雪洞便の部品袋 | 雪部袋 | cs_hold.51 #5b607f #f7ba74 *spire | 10800 | 3 | 雪穴で夜を明かす人の荷。部品を中に入れると、さらに14％軽くなる。 | kg=2.11 3x2 grid=6x4 load=-7 spd=-4 fx=res:3,hunger:14,search:-9 cradle=part relief=14
    cs_hold_045 | 雪洞便の薬袋 | 雪薬袋 | cs_hold.24 #676951 #9ae1da *gale | 23000 | 4 | 雪穴で夜を明かす人の荷。薬を中に入れると、さらに15％軽くなる。 | kg=2.54 3x3 grid=7x5 load=-9 spd=-5 fx=res:3,hunger:14,search:-9 cradle=med relief=15
    cs_hold_046 | 雪洞便の工具袋 | 雪工袋 | cs_hold.74 #356472 #f2ce91 *petrel | 33800 | 4 | 雪穴で夜を明かす人の荷。工具を中に入れると、さらに16％軽くなる。 | kg=3.47 4x3 grid=8x5 load=-11 spd=-3 fx=res:3,hunger:14,search:-9 cradle=tool relief=16
    cs_hold_047 | 近海便のリグ袋 | 近リ袋 | cs_hold.55 #556b79 #f7ba74 *gale | 6200 | 2 | ぬれた甲板に置いても滑りにくい。リグを中に入れると、さらに15％軽くなる。 | kg=1.77 3x2 grid=6x3 load=-6 spd=-2 fx=stam:12,med:11,swap:-11 cradle=rig relief=15
    cs_hold_048 | 近海便の飲食物袋 | 近飲袋 | cs_hold.5 #254c63 #e3917a *petrel | 11300 | 3 | ぬれた甲板に置いても滑りにくい。飲食物を中に入れると、さらに16％軽くなる。 | kg=2.2 3x2 grid=6x4 load=-8 spd=-3 fx=stam:12,med:11,swap:-11 cradle=food relief=16
    cs_hold_049 | 近海便の鍵袋 | 近鍵袋 | cs_hold.80 #7f5e51 #f7ba74 *gale | 24900 | 4 | ぬれた甲板に置いても滑りにくい。鍵を中に入れると、さらに17％軽くなる。 | kg=2.63 3x3 grid=7x5 load=-10 spd=-4 fx=stam:12,med:11,swap:-11 cradle=key relief=17
    cs_hold_04a | 寒風便の換金品袋 | 寒換袋 | cs_hold.80 #814945 #f2ce91 *petrel | 11300 | 3 | 冬の港を渡り歩いた行商人の袋。換金品を中に入れると、さらに16％軽くなる。 | kg=2.29 3x2 grid=6x4 load=-6 spd=-4 fx=med:14,quiet:10,stam:-9 cradle=valuable relief=16
    cs_hold_04b | 寒風便の防具袋 | 寒防袋 | cs_hold.86 #74536b #a5e1fa *skiff | 25700 | 4 | 冬の港を渡り歩いた行商人の袋。防具を中に入れると、さらに17％軽くなる。 | kg=2.72 3x3 grid=7x5 load=-8 spd=-5 fx=med:14,quiet:10,stam:-9 cradle=armor relief=17
    cs_hold_04c | 寒風便のヘルメット袋 | 寒ヘ袋 | cs_hold.35 #676951 #fbe6b9 *rime | 30700 | 4 | 冬の港を渡り歩いた行商人の袋。ヘルメットを中に入れると、さらに18％軽くなる。 | kg=3.44 4x3 grid=8x5 load=-6 spd=-6 fx=quiet:12,aim:9,med:-8 cradle=helmet relief=18
    cs_hold_04d | 霧雪便の薬袋 | 霧薬袋 | cs_hold.70 #634458 #9fcff5 *floe | 6900 | 3 | 霧が凍る岬で使われた。薬を中に入れると、さらに17％軽くなる。 | kg=1.95 3x2 grid=6x3 load=-5 spd=-2 fx=quiet:12,aim:9,med:-8 cradle=med relief=17
    cs_hold_04e | 霧雪便の飲食物袋 | 霧飲袋 | cs_hold.16 #254c63 #b7d9eb *spire | 12200 | 3 | 霧が凍る岬で使われた。飲食物を中に入れると、さらに18％軽くなる。 | kg=2.38 3x2 grid=6x4 load=-7 spd=-3 fx=quiet:12,aim:9,med:-8 cradle=food relief=18
    cs_hold_04f | 霧雪便の弾薬袋 | 霧弾袋 | cs_hold.72 #676951 #e3917a *spire | 26100 | 4 | 霧が凍る岬で使われた。弾薬を中に入れると、さらに19％軽くなる。 | kg=2.98 3x3 grid=7x5 load=-2 spd=-2 fx=swap:14,search:8,hunger:-10 cradle=ammo relief=19
    cs_hold_04g | 北行便の工具袋 | 北工袋 | cs_hold.31 #3e6c65 #b7d9eb *petrel | 10900 | 3 | 海を北へ向かう船に積まれた。工具を中に入れると、さらに18％軽くなる。 | kg=2.47 3x2 grid=6x4 load=-8 spd=-4 fx=swap:14,search:8,hunger:-10 cradle=tool relief=18
    cs_hold_04h | 北行便の換金品袋 | 北換袋 | cs_hold.83 #814945 #f2ce91 *floe | 25800 | 4 | 海を北へ向かう船に積まれた。換金品を中に入れると、さらに19％軽くなる。 | kg=2.9 3x3 grid=7x5 load=-10 spd=-5 fx=swap:14,search:8,hunger:-10 cradle=valuable relief=19
    cs_hold_04i | 北行便の部品袋 | 北部袋 | cs_hold.36 #3f516d #d4c6f4 *spire | 32300 | 4 | 海を北へ向かう船に積まれた。部品を中に入れると、さらに20％軽くなる。 | kg=4.3 4x3 grid=8x5 load=-9 spd=-3 fx=search:9,stam:6,aim:-6 cradle=part relief=20
  `),
  ...coastTable('valuable', `
    cs_chart_00m | 霧浜の冬道図・北 | 霧北冬図 | cs_chart.34 #254c63 #f7ba74 *petrel | 6385 | 3 | 氷の季節に通った跡。霧浜の北側で鍵付きの箱を7か所、地図に写す。 | kg=0.09 cat=doc map=port points=port_01,port_02,port_05,port_14,port_06,port_15,port_03
    cs_chart_00n | 潮見の冬道図・北 | 潮北冬図 | cs_chart.30 #3e6c65 #f2ce91 *floe | 5650 | 3 | 氷の季節に通った跡。潮見の北側で鍵付きの箱を7か所、地図に写す。 | kg=0.09 cat=doc map=refinery points=refinery_01,refinery_04,refinery_07,refinery_08,refinery_05,refinery_09,refinery_06
    cs_chart_00o | 黒崎の冬道図・北 | 黒北冬図 | cs_chart.29 #526079 #e3917a *spire | 5650 | 3 | 氷の季節に通った跡。黒崎の北側で鍵付きの箱を7か所、地図に写す。 | kg=0.09 cat=doc map=shipyard points=shipyard_01,shipyard_04,shipyard_05,shipyard_07,shipyard_08,shipyard_09,shipyard_06
    cs_chart_00p | 鴎崎の冬道図・北 | 鴎北冬図 | cs_chart.12 #3a545d #e3917a *gale | 5650 | 3 | 氷の季節に通った跡。鴎崎の北側で鍵付きの箱を7か所、地図に写す。 | kg=0.09 cat=doc map=cape points=cape_01,cape_02,cape_03,cape_04,cape_05,cape_06,cape_07
    cs_chart_00q | 霧浜の冬道図・南 | 霧南冬図 | cs_chart.13 #526079 #f7ba74 *spire | 6385 | 3 | 氷の季節に通った跡。霧浜の南側で鍵付きの箱を9か所、地図に写す。 | kg=0.13 cat=doc map=port points=port_28,port_34,port_23,port_30,port_31,port_32,port_33,port_35,port_36
    cs_chart_00r | 潮見の冬道図・南 | 潮南冬図 | cs_chart.18 #3e6c65 #9ae1da *floe | 6875 | 3 | 氷の季節に通った跡。潮見の南側で鍵付きの箱を9か所、地図に写す。 | kg=0.13 cat=doc map=refinery points=refinery_34,refinery_35,refinery_31,refinery_26,refinery_27,refinery_28,refinery_32,refinery_33,refinery_36
    cs_scope_01g | 帰り潮の手のひら針 | 帰小針 | cs_scope.14 #3a545d #e3917a *petrel | 3680 | 2 | 持ち歩くと半径38mの脱出地点と、切れている制御盤が近い順に三つまで地図に映る。 | kg=0.23 cat=elec 1x1 survey=return radius=38
    cs_scope_01h | 帰り潮の腰下げ針 | 帰中針 | cs_scope.102 #676951 #fdb590 *floe | 7870 | 3 | 持ち歩くと半径68mの脱出地点と、切れている制御盤が近い順に三つまで地図に映る。 | kg=0.59 cat=elec 1x1 survey=return radius=68
    cs_scope_01i | 帰り潮の船載針 | 帰大針 | cs_scope.24 #3f516d #d7e9f5 *floe | 17500 | 4 | 持ち歩くと半径105mの脱出地点と、切れている制御盤が近い順に三つまで地図に映る。 | kg=0.92 cat=elec 2x1 survey=return radius=105
    cs_scope_01j | 蔵探しの手のひら針 | 蔵小針 | cs_scope.50 #3e6c65 #f2ce91 *floe | 4280 | 2 | 持ち歩くと半径38mの金庫と鍵の掛かった箱が近い順に三つまで地図に映る。 | kg=0.23 cat=elec 1x1 survey=sealed radius=38
    cs_scope_01k | 蔵探しの腰下げ針 | 蔵中針 | cs_scope.100 #556b79 #f7ba74 *skiff | 8470 | 3 | 持ち歩くと半径68mの金庫と鍵の掛かった箱が近い順に三つまで地図に映る。 | kg=0.59 cat=elec 1x1 survey=sealed radius=68
    cs_scope_01l | 蔵探しの船載針 | 蔵大針 | cs_scope.59 #355873 #9fcff5 *petrel | 18100 | 4 | 持ち歩くと半径105mの金庫と鍵の掛かった箱が近い順に三つまで地図に映る。 | kg=0.92 cat=elec 2x1 survey=sealed radius=105
    cs_carton_0j4 | 9mm・初雪の組み箱 | 初雪箱 | cs_carton.48 #74536b #fbe6b9 *skiff | 2100 | 3 | 仕切り板を挟んだ二段の包み。9mm 訓練弾を60発、9mm 競技弾「真砂」を15発。拠点で開ける。 | cat=hard kg=0.69 2x1 parcel=a9_tr:60,a9_mt:15
    cs_carton_0j5 | 5.56mm・氷河の組み箱 | 氷河箱 | cs_carton.0 #634458 #e3917a *floe | 4060 | 3 | 仕切り板を挟んだ二段の包み。5.56mm 訓練弾を60発、5.56mm 精密弾「夕凪」を15発。拠点で開ける。 | cat=hard kg=0.99 2x1 parcel=a556_tr:60,a556_mt:15
    cs_carton_0j6 | 7.62mm・浜風の組み箱 | 浜風箱 | cs_carton.26 #254c63 #9ae1da *spire | 3750 | 3 | 仕切り板を挟んだ二段の包み。7.62mm 演習弾を40発、7.62mm 弾「水鳥」を10発。拠点で開ける。 | cat=hard kg=1.25 2x1 parcel=a762_tr:40,a762_sail:10
    cs_parcel_0s4 | 氷柱の越冬野外食箱 | 柱冬食箱 | cs_parcel.18 #254c63 #f2ce91 *rime | 2560 | 2 | 凍った桟橋を渡る前に受け取る。探し物の苦い粒、微糖の缶コーヒー、六つ割りの干し身。拠点で開ける。 | cat=ind kg=0.59 2x1 parcel=md_tk_rake,drink_coffee,fd_tk_fin
    cs_parcel_0s5 | 雪道の越冬野外食箱 | 道冬食箱 | cs_parcel.27 #3a545d #d7e9f5 *rime | 5190 | 3 | 凍った桟橋を渡る前に受け取る。ラチェット止血帯、抹茶と麦の二層飲料、エイの塩びれ。拠点で開ける。 | cat=ind kg=0.69 2x1 parcel=med_tq_ratchet,fd_t_matcha,fd_tk_ray
    cs_parcel_0s6 | 朝星の越冬野外食箱 | 星冬食箱 | cs_parcel.21 #7f5e51 #d4c6f4 *rime | 2570 | 2 | 凍った桟橋を渡る前に受け取る。渡し舟の添え板、粉末レモネード、塩キャラメル。拠点で開ける。 | cat=ind kg=0.35 2x1 parcel=md_tk_rail,drink_powder,food_caramel
    cs_parcel_0s7 | 北窓の越冬野外食箱 | 北冬食箱 | cs_parcel.22 #355873 #a5e1fa *rime | 10770 | 3 | 凍った桟橋を渡る前に受け取る。起重機班の骨折箱、弓場の冷茶筒、塩漬け干し肉。拠点で開ける。 | cat=ind kg=1.64 2x2 parcel=md_t_lift,dr_tk_bow,food_jerky
    cs_parcel_0s8 | 寒月の越冬野外食箱 | 寒冬食箱 | cs_parcel.17 #356472 #e3917a *rime | 11770 | 5 | 凍った桟橋を渡る前に受け取る。巻き手の力粒、祝い船の白い甘露、鮭のおにぎり。拠点で開ける。 | cat=ind kg=1.58 2x1 parcel=md_tk_winch,dr_tk_feast,food_onigiri
    cs_parcel_0s9 | 白雲の越冬野外食箱 | 雲冬食箱 | cs_parcel.19 #5b607f #9ae1da *rime | 6930 | 4 | 凍った桟橋を渡る前に受け取る。組合の救急箱、麦蜜の早足水袋、木の実の荷役餅。拠点で開ける。 | cat=ind kg=2.54 2x1 parcel=med_plasticbox,dr_tk_syrup,fd_tk_nut
    cs_parcel_0sa | 早氷の越冬野外食箱 | 早冬食箱 | cs_parcel.28 #355873 #9ae1da *rime | 3650 | 2 | 凍った桟橋を渡る前に受け取る。耳澄ましの小瓶、坑道の目覚まし水、サバの味噌煮缶。拠点で開ける。 | cat=ind kg=0.83 2x1 parcel=md_t_bell,dr_tk_black,food_saba
    cs_parcel_0sb | 千鳥の越冬野外食箱 | 千冬食箱 | cs_parcel.17 #74536b #fbe6b9 *rime | 17750 | 4 | 凍った桟橋を渡る前に受け取る。再生促進剤 SE-8、北窓の氷出し茶、干しイカの耳。拠点で開ける。 | cat=ind kg=1.02 2x1 parcel=med_in_se8,fd_t_glass,fd_t_squid
    cs_parcel_0sc | 磯風の越冬野外食箱 | 磯冬食箱 | cs_parcel.25 #74536b #f2ce91 *rime | 14610 | 5 | 凍った桟橋を渡る前に受け取る。すだれの骨当て、節の内のくず湯、白潮前の百花蜜。拠点で開ける。 | cat=ind kg=1.2 2x1 parcel=md_tk_reed,dr_tk_armor,food_honeyold
    cs_parcel_0sd | 網代の越冬野外食箱 | 網冬食箱 | cs_parcel.26 #634458 #fbe6b9 *rime | 4420 | 2 | 凍った桟橋を渡る前に受け取る。防霧錠、つぶ入りの浜果汁、くるみ衣の二段重。拠点で開ける。 | cat=ind kg=0.97 2x1 parcel=med_fogtab,dr_tk_throw,fd_tk_bark
    cs_parcel_0se | 風見の越冬野外食箱 | 見冬食箱 | cs_parcel.27 #634458 #e3917a *rime | 7730 | 3 | 凍った桟橋を渡る前に受け取る。双胴の回復液、天然水のボトル、カップ麺 しお味。拠点で開ける。 | cat=ind kg=0.97 2x1 parcel=md_t_twin,drink_water,food_cupmen
    cs_parcel_0sf | 淡雪の越冬野外食箱 | 淡冬食箱 | cs_parcel.26 #356472 #a5e1fa *rime | 2180 | 2 | 凍った桟橋を渡る前に受け取る。帆柱の止血ひも、赤い実のとろみ水、なしの冷菓袋。拠点で開ける。 | cat=ind kg=0.74 2x1 parcel=md_t_clamp,dr_tk_ruby,fd_t_pear
    cs_parcel_0sg | 寝待の越冬野外食箱 | 寝冬食箱 | cs_parcel.17 #634458 #d7e9f5 *rime | 2050 | 3 | 凍った桟橋を渡る前に受け取る。薄荷の冷却布、梨のしぼり筒、船乗りの黒パン。拠点で開ける。 | cat=ind kg=1.05 2x1 parcel=md_t_mint,dr_tk_pear,food_loaf
    cs_parcel_0sh | 浜屋の越冬野外食箱 | 浜冬食箱 | cs_parcel.21 #254c63 #b7d9eb *rime | 9560 | 4 | 凍った桟橋を渡る前に受け取る。診療車の給水槽、備蓄水 二リットル、たまごの耳付きパン。拠点で開ける。 | cat=ind kg=3.46 2x2 parcel=md_tk_clinic,drink_water2l,fd_t_toast
    cs_parcel_0si | 外灯の越冬野外食箱 | 外冬食箱 | cs_parcel.24 #3f516d #9ae1da *rime | 26930 | 4 | 凍った桟橋を渡る前に受け取る。診療所の手術箱、夜明けの深煎り珈琲、段々畑の蜜柑。拠点で開ける。 | cat=ind kg=1.9 2x1 parcel=med_surgcase,fd_t_black,food_mikan
    cs_parcel_0sj | 霞橋の越冬野外食箱 | 霞冬食箱 | cs_parcel.25 #526079 #d4c6f4 *rime | 3740 | 2 | 凍った桟橋を渡る前に受け取る。巻き棒式止血帯、帆布巻きの水瓶、貝のクリームスープ。拠点で開ける。 | cat=ind kg=1.62 2x1 parcel=med_tq_rod,fd_t_carry,food_clamsoup
    cs_parcel_0sk | 里雪の越冬野外食箱 | 里冬食箱 | cs_parcel.26 #526079 #9fcff5 *rime | 3480 | 3 | 凍った桟橋を渡る前に受け取る。共同水場の救急缶、坑道の目覚まし水、山道の豆ようかん。拠点で開ける。 | cat=ind kg=0.82 2x1 parcel=md_tk_well,dr_tk_black,fd_tk_leg
    cs_parcel_0sl | 波音の越冬野外食箱 | 波冬食箱 | cs_parcel.25 #526079 #f7ba74 *rime | 2640 | 2 | 凍った桟橋を渡る前に受け取る。目薬「朝なぎ」、船待ちのミルク珈琲、砂糖漬けの夏みかん。拠点で開ける。 | cat=ind kg=0.53 2x1 parcel=med_eyedrop,fd_t_milk,fd_tk_sugar
    cs_parcel_0sm | 塩釜の越冬野外食箱 | 塩冬食箱 | cs_parcel.24 #3f516d #b7d9eb *rime | 22630 | 4 | 凍った桟橋を渡る前に受け取る。往診鞄、缶ビール「北灯」、ひじきの混ぜご飯。拠点で開ける。 | cat=ind kg=3.49 2x2 parcel=med_doctorbag,drink_beer,fd_t_rice
    cs_parcel_0sn | 晴間の越冬野外食箱 | 晴冬食箱 | cs_parcel.18 #676951 #f7ba74 *rime | 10110 | 4 | 凍った桟橋を渡る前に受け取る。水門班の止血ゲル、缶ビール「北灯」、胡桃のはちみつ壺。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=md_t_gel,drink_beer,fd_t_nut
    cs_parcel_0so | 蜜柑の越冬野外食箱 | 蜜冬食箱 | cs_parcel.31 #676951 #d4c6f4 *rime | 7370 | 3 | 凍った桟橋を渡る前に受け取る。しのび足の平粒、瓶ラムネ、干しイカの耳。拠点で開ける。 | cat=ind kg=0.56 2x1 parcel=md_tk_moss,drink_ramune,fd_t_squid
    cs_parcel_0sp | 雪輪の越冬野外食箱 | 輪冬食箱 | cs_parcel.28 #254c63 #a5e1fa *rime | 1940 | 1 | 凍った桟橋を渡る前に受け取る。埠頭の手当て袋、水路班の薄型水袋、醤油焼きおむすび。拠点で開ける。 | cat=ind kg=0.94 2x1 parcel=md_t_pier,fd_t_slim,fd_t_brown
    cs_parcel_0sq | 灰鷺の越冬野外食箱 | 鷺冬食箱 | cs_parcel.28 #5b607f #d4c6f4 *rime | 18460 | 4 | 凍った桟橋を渡る前に受け取る。荷役班の補助巻、整備士の黒コーヒー、船宿の白はんぺん。拠点で開ける。 | cat=ind kg=1.42 2x1 parcel=md_tk_lift,drink_black,fd_t_loaf
    cs_parcel_0sr | 松風の越冬野外食箱 | 松冬食箱 | cs_parcel.29 #556b79 #d4c6f4 *rime | 27010 | 4 | 凍った桟橋を渡る前に受け取る。海上救助の背負い薬箱、梅畑の渋い煎じ水、長綱のあぶり昆布。拠点で開ける。 | cat=ind kg=4.05 3x2 parcel=md_t_heli,dr_tk_plum,fd_tk_flake
    cs_parcel_0ss | 入江の越冬野外食箱 | 江冬食箱 | cs_parcel.16 #3e6c65 #f7ba74 *rime | 8090 | 3 | 凍った桟橋を渡る前に受け取る。温布入り救急かばん、微糖の缶コーヒー、港湾食堂のシチュー。拠点で開ける。 | cat=ind kg=1.27 2x1 parcel=md_t_warm,drink_coffee,food_stew
    cs_parcel_0st | 氷原の越冬野外食箱 | 原冬食箱 | cs_parcel.31 #7f5e51 #fdb590 *rime | 10210 | 3 | 凍った桟橋を渡る前に受け取る。船医の開き台、鉄味のわき水、アジの開き。拠点で開ける。 | cat=ind kg=1.03 2x1 parcel=md_tk_swing,dr_tk_iron,food_aji
    cs_parcel_0su | 沖灯の越冬野外食箱 | 沖冬食箱 | cs_parcel.26 #3e6c65 #d7e9f5 *rime | 3400 | 4 | 凍った桟橋を渡る前に受け取る。ガーゼ包帯、カップ酒、梅干しの壺。拠点で開ける。 | cat=ind kg=1.24 2x1 parcel=bandage,drink_cupsake,food_umeboshi
    cs_parcel_0sv | 縁側の越冬野外食箱 | 縁冬食箱 | cs_parcel.29 #3a545d #f7ba74 *rime | 17340 | 4 | 凍った桟橋を渡る前に受け取る。工場医の外科筒、番茶の茶筒、身欠きニシン。拠点で開ける。 | cat=ind kg=1.22 2x2 parcel=md_t_forge,drink_bancha,fd_t_herring
    cs_parcel_0sw | 船雪の越冬野外食箱 | 船冬食箱 | cs_parcel.21 #3a545d #d7e9f5 *rime | 57350 | 5 | 凍った桟橋を渡る前に受け取る。山越えの二頭針、メロンソーダ、消防隊の当直糧食。拠点で開ける。 | cat=ind kg=1.31 2x2 parcel=med_in_tk_haul,drink_melon,fd_t_patrol
    cs_parcel_0sx | 冬鳥の越冬野外食箱 | 鳥冬食箱 | cs_parcel.31 #526079 #9fcff5 *rime | 19030 | 5 | 凍った桟橋を渡る前に受け取る。折れ戸の関節具、祝い船の白い甘露、青梅のみつ漬け。拠点で開ける。 | cat=ind kg=2.37 2x2 parcel=md_tk_hinge,dr_tk_feast,fd_t_plumjar
    cs_parcel_0sy | 春待の越冬野外食箱 | 春冬食箱 | cs_parcel.27 #3e6c65 #a5e1fa *rime | 2600 | 2 | 凍った桟橋を渡る前に受け取る。風穴の冷やし膏、琥珀の麦ソーダ、サワラの柚子干し。拠点で開ける。 | cat=ind kg=0.86 2x1 parcel=md_tk_cool,fd_t_amber,fd_t_mackerel
    cs_parcel_0sz | 氷柱の越冬補修箱 | 柱冬補箱 | cs_parcel.35 #634458 #9fcff5 *skiff | 15460 | 3 | 夜の波止場で仕分けた。氷魚の小かぎ、刺し子屋の糸巻き袋、千鳥の投索手腕章。拠点で開ける。 | cat=ind kg=1.82 2x1 parcel=cs_blade_02a,kit_tk_fine,cs_band_01t
    cs_parcel_0t0 | 雪道の越冬補修箱 | 道冬補箱 | cs_parcel.43 #634458 #fdb590 *skiff | 19220 | 3 | 夜の波止場で仕分けた。冬網の綱切り、刺し子屋の糸巻き袋、東浜の乗組員腕章。拠点で開ける。 | cat=ind kg=1.22 2x1 parcel=cs_blade_02b,kit_tk_fine,cs_band_00p
    cs_parcel_0t1 | 朝星の越冬補修箱 | 星冬補箱 | cs_parcel.47 #3a545d #9fcff5 *skiff | 7230 | 2 | 夜の波止場で仕分けた。薪割りの角なた、水鏡の継ぎ板、舟番の退避係腕章。拠点で開ける。 | cat=ind kg=1.36 2x1 parcel=cs_blade_02c,cs_tile_02d,cs_band_010
    cs_parcel_0t2 | 北窓の越冬補修箱 | 北冬補箱 | cs_parcel.44 #355873 #9fcff5 *skiff | 9930 | 3 | 夜の波止場で仕分けた。雪国のくぎ抜き、長浜の綿入り板、藍島の手当番腕章。拠点で開ける。 | cat=ind kg=1.85 2x2 parcel=cs_blade_02d,cs_tile_02z,cs_band_00b
    cs_parcel_0t3 | 寒月の越冬補修箱 | 寒冬補箱 | cs_parcel.34 #5b607f #f7ba74 *skiff | 14430 | 3 | 夜の波止場で仕分けた。白波の手おの、漁り火の段差板、千鳥の投索手腕章。拠点で開ける。 | cat=ind kg=2.37 2x1 parcel=cs_blade_02e,cs_tile_00y,cs_band_01t
    cs_parcel_0t4 | 白雲の越冬補修箱 | 雲冬補箱 | cs_parcel.44 #3a545d #b7d9eb *skiff | 16370 | 3 | 夜の波止場で仕分けた。浜番の氷割り棒、漁り火の段差板、渡り瀬の給水係腕章。拠点で開ける。 | cat=ind kg=1.82 2x2 parcel=cs_blade_02f,cs_tile_00y,cs_band_007
    cs_parcel_0t5 | 早氷の越冬補修箱 | 早冬補箱 | cs_parcel.42 #3f516d #fdb590 *skiff | 14740 | 3 | 夜の波止場で仕分けた。寒凪の帆切り、砂舟の継ぎ板、造船台の投索手腕章。拠点で開ける。 | cat=ind kg=1.57 2x1 parcel=cs_blade_02g,cs_tile_00d,cs_band_013
    cs_parcel_0t6 | 千鳥の越冬補修箱 | 千冬補箱 | cs_parcel.34 #7f5e51 #9ae1da *skiff | 27490 | 4 | 夜の波止場で仕分けた。霜夜の片刃なた、夕貝の当て板、夕映の捜索員腕章。拠点で開ける。 | cat=ind kg=1.26 2x2 parcel=cs_blade_02h,cs_tile_02f,cs_band_018
    cs_parcel_0t7 | 磯風の越冬補修箱 | 磯冬補箱 | cs_parcel.42 #676951 #fdb590 *skiff | 11610 | 3 | 夜の波止場で仕分けた。雪下ろしの長かぎ、漁り火の段差板、白湾の給水係腕章。拠点で開ける。 | cat=ind kg=2.54 2x2 parcel=cs_blade_02i,cs_tile_00y,cs_band_00x
    cs_parcel_0t8 | 網代の越冬補修箱 | 網冬補箱 | cs_parcel.36 #355873 #9fcff5 *skiff | 6680 | 2 | 夜の波止場で仕分けた。氷魚の小かぎ、検潮の替え板、造船台の給水係腕章。拠点で開ける。 | cat=ind kg=1.57 2x1 parcel=cs_blade_02a,cs_tile_010,cs_band_020
    cs_parcel_0t9 | 風見の越冬補修箱 | 見冬補箱 | cs_parcel.32 #556b79 #f2ce91 *skiff | 27990 | 4 | 夜の波止場で仕分けた。冬網の綱切り、夕貝の当て板、波頭の風待ち腕章。拠点で開ける。 | cat=ind kg=1.17 2x1 parcel=cs_blade_02b,cs_tile_02f,cs_band_006
    cs_parcel_0ta | 淡雪の越冬補修箱 | 淡冬補箱 | cs_parcel.38 #526079 #f2ce91 *skiff | 9870 | 3 | 夜の波止場で仕分けた。薪割りの角なた、麦舟の継ぎ板、小舟の休憩番腕章。拠点で開ける。 | cat=ind kg=1.46 2x2 parcel=cs_blade_02c,cs_tile_017,cs_band_027
    cs_parcel_0tb | 寝待の越冬補修箱 | 寝冬補箱 | cs_parcel.34 #74536b #f7ba74 *skiff | 11640 | 3 | 夜の波止場で仕分けた。雪国のくぎ抜き、千鳥の綿入り板、小舟の休憩番腕章。拠点で開ける。 | cat=ind kg=2.04 2x2 parcel=cs_blade_02d,cs_tile_02t,cs_band_027
    cs_parcel_0tc | 浜屋の越冬補修箱 | 浜冬補箱 | cs_parcel.40 #526079 #b7d9eb *skiff | 17300 | 3 | 夜の波止場で仕分けた。白波の手おの、浜影の継ぎ板、浮き橋の警備係腕章。拠点で開ける。 | cat=ind kg=2.15 2x1 parcel=cs_blade_02e,cs_tile_01j,cs_band_01x
    cs_parcel_0td | 外灯の越冬補修箱 | 外冬補箱 | cs_parcel.39 #3f516d #fdb590 *skiff | 12160 | 3 | 夜の波止場で仕分けた。浜番の氷割り棒、水脈の綿入り板、名残浦の警備係腕章。拠点で開ける。 | cat=ind kg=1.1 3x2 parcel=cs_blade_02f,cs_tile_015,cs_band_017
    cs_parcel_0te | 霞橋の越冬補修箱 | 霞冬補箱 | cs_parcel.34 #3e6c65 #d4c6f4 *skiff | 6080 | 2 | 夜の波止場で仕分けた。寒凪の帆切り、霧明けの綿入り板、朝凪の投索手腕章。拠点で開ける。 | cat=ind kg=1.37 2x2 parcel=cs_blade_02g,cs_tile_02n,cs_band_026
    cs_parcel_0tf | 里雪の越冬補修箱 | 里冬補箱 | cs_parcel.43 #814945 #9ae1da *skiff | 7570 | 2 | 夜の波止場で仕分けた。霜夜の片刃なた、千鳥の当て板、底引きの休憩番腕章。拠点で開ける。 | cat=ind kg=1.63 2x2 parcel=cs_blade_02h,cs_tile_01l,cs_band_00e
    cs_parcel_0tg | 波音の越冬補修箱 | 波冬補箱 | cs_parcel.45 #3e6c65 #d4c6f4 *skiff | 11130 | 3 | 夜の波止場で仕分けた。雪下ろしの長かぎ、小潮の段差板、網倉の退避係腕章。拠点で開ける。 | cat=ind kg=2.26 2x2 parcel=cs_blade_02i,cs_tile_01s,cs_band_023
    cs_parcel_0th | 塩釜の越冬補修箱 | 塩冬補箱 | cs_parcel.36 #556b79 #fdb590 *skiff | 13370 | 3 | 夜の波止場で仕分けた。氷魚の小かぎ、銀笛の段差板、沖針の捜索員腕章。拠点で開ける。 | cat=ind kg=1.56 2x1 parcel=cs_blade_02a,cs_tile_00s,cs_band_031
    cs_parcel_0ti | 晴間の越冬補修箱 | 晴冬補箱 | cs_parcel.44 #676951 #fdb590 *skiff | 9030 | 3 | 夜の波止場で仕分けた。冬網の綱切り、飛沫の継ぎ板、小舟の炊事番腕章。拠点で開ける。 | cat=ind kg=1.49 2x1 parcel=cs_blade_02b,cs_tile_031,cs_band_008
    cs_parcel_0tj | 蜜柑の越冬補修箱 | 蜜冬補箱 | cs_parcel.39 #676951 #d7e9f5 *skiff | 6270 | 2 | 夜の波止場で仕分けた。薪割りの角なた、浮き橋の継ぎ板、雲間の捜索員腕章。拠点で開ける。 | cat=ind kg=0.92 2x2 parcel=cs_blade_02c,cs_tile_00j,cs_band_01y
    cs_parcel_0tk | 雪輪の越冬補修箱 | 輪冬補箱 | cs_parcel.47 #676951 #a5e1fa *skiff | 13990 | 3 | 夜の波止場で仕分けた。雪国のくぎ抜き、明け浜の重ね板、東浜の乗組員腕章。拠点で開ける。 | cat=ind kg=2.26 2x2 parcel=cs_blade_02d,cs_tile_008,cs_band_00p
    cs_parcel_0tl | 灰鷺の越冬補修箱 | 鷺冬補箱 | cs_parcel.42 #526079 #a5e1fa *skiff | 15530 | 3 | 夜の波止場で仕分けた。白波の手おの、岩戸の重ね板、夕映の捜索員腕章。拠点で開ける。 | cat=ind kg=1.7 2x1 parcel=cs_blade_02e,cs_tile_01e,cs_band_018
    cs_parcel_0tm | 松風の越冬補修箱 | 松冬補箱 | cs_parcel.36 #3f516d #9ae1da *skiff | 11490 | 3 | 夜の波止場で仕分けた。浜番の氷割り棒、漁り火の当て板、銀笛の記録手腕章。拠点で開ける。 | cat=ind kg=1.86 3x2 parcel=cs_blade_02f,cs_tile_029,cs_band_01i
    cs_parcel_0tn | 入江の越冬補修箱 | 江冬補箱 | cs_parcel.46 #3f516d #f7ba74 *skiff | 13760 | 3 | 夜の波止場で仕分けた。寒凪の帆切り、藻浜の重ね板、朝凪の投索手腕章。拠点で開ける。 | cat=ind kg=1.07 2x2 parcel=cs_blade_02g,cs_tile_012,cs_band_026
    cs_parcel_0to | 氷原の越冬補修箱 | 原冬補箱 | cs_parcel.47 #254c63 #f7ba74 *skiff | 6390 | 2 | 夜の波止場で仕分けた。霜夜の片刃なた、岩戸の当て板、南岸の乗組員腕章。拠点で開ける。 | cat=ind kg=1.69 2x2 parcel=cs_blade_02h,cs_tile_00r,cs_band_038
    cs_parcel_0tp | 沖灯の越冬補修箱 | 沖冬補箱 | cs_parcel.39 #3a545d #fbe6b9 *skiff | 12820 | 3 | 夜の波止場で仕分けた。雪下ろしの長かぎ、検潮の段差板、水先の警備係腕章。拠点で開ける。 | cat=ind kg=2.49 2x2 parcel=cs_blade_02i,cs_tile_02s,cs_band_00h
    cs_parcel_0tq | 縁側の越冬補修箱 | 縁冬補箱 | cs_parcel.43 #676951 #9fcff5 *skiff | 9260 | 3 | 夜の波止場で仕分けた。氷魚の小かぎ、麦舟の継ぎ板、塩樽の投索手腕章。拠点で開ける。 | cat=ind kg=2.39 2x1 parcel=cs_blade_02a,cs_tile_017,cs_band_02j
    cs_parcel_0tr | 船雪の越冬補修箱 | 船冬補箱 | cs_parcel.35 #7f5e51 #b7d9eb *skiff | 33650 | 4 | 夜の波止場で仕分けた。冬網の綱切り、渡り瀬の重ね板、浮き橋の警備係腕章。拠点で開ける。 | cat=ind kg=1.57 2x1 parcel=cs_blade_02b,cs_tile_02q,cs_band_01x
    cs_parcel_0ts | 冬鳥の越冬補修箱 | 鳥冬補箱 | cs_parcel.34 #3f516d #d4c6f4 *skiff | 23190 | 4 | 夜の波止場で仕分けた。薪割りの角なた、甲板班の張り直し台、浜影の退避係腕章。拠点で開ける。 | cat=ind kg=1.27 2x2 parcel=cs_blade_02c,kit_tk_guard,cs_band_01q
    cs_parcel_0tt | 春待の越冬補修箱 | 春冬補箱 | cs_parcel.36 #3f516d #a5e1fa *skiff | 20600 | 3 | 夜の波止場で仕分けた。雪国のくぎ抜き、舟渡しの替え板、片帆の記録手腕章。拠点で開ける。 | cat=ind kg=1.9 2x2 parcel=cs_blade_02d,cs_tile_01i,cs_band_002
    cs_parcel_0tu | 氷柱の越冬測量袋 | 柱冬測箱 | cs_parcel.55 #3e6c65 #f7ba74 *spire | 50350 | 5 | 浜のたき火のそばで手渡された。帰り潮の手のひら針、節の内のくず湯、夜行船の音なし鍵。拠点で開ける。 | cat=ind kg=0.91 2x1 parcel=cs_scope_01g,dr_tk_armor,kit_tk_quiet
    cs_parcel_0tv | 雪道の越冬測量袋 | 道冬測箱 | cs_parcel.58 #676951 #f2ce91 *spire | 33460 | 4 | 浜のたき火のそばで手渡された。帰り潮の腰下げ針、島渡りの背負い水、金庫係の回し工具。拠点で開ける。 | cat=ind kg=3.26 2x2 parcel=cs_scope_01h,dr_tk_hike,kit_tk_rack
    cs_parcel_0tw | 朝星の越冬測量袋 | 星冬測箱 | cs_parcel.49 #676951 #f7ba74 *spire | 39430 | 4 | 浜のたき火のそばで手渡された。帰り潮の船載針、給水所の運動飲料、金庫係の回し工具。拠点で開ける。 | cat=ind kg=1.99 2x2 parcel=cs_scope_01i,drink_sports,kit_tk_rack
    cs_parcel_0tx | 北窓の越冬測量袋 | 北冬測箱 | cs_parcel.54 #3f516d #9ae1da *spire | 11420 | 3 | 浜のたき火のそばで手渡された。蔵探しの手のひら針、南瓜のポタージュ、貝殻柄の鍵束。拠点で開ける。 | cat=ind kg=0.8 2x1 parcel=cs_scope_01j,fd_t_pumpkin,kit_t_shell
    cs_parcel_0ty | 寒月の越冬測量袋 | 寒冬測箱 | cs_parcel.52 #5b607f #fbe6b9 *spire | 17800 | 3 | 浜のたき火のそばで手渡された。蔵探しの腰下げ針、給水車の予備水、鍵屋の七つ道具。拠点で開ける。 | cat=ind kg=2.78 2x2 parcel=cs_scope_01k,fd_t_tower,tool_lock_picks
    cs_parcel_0tz | 白雲の越冬測量袋 | 雲冬測箱 | cs_parcel.49 #74536b #e3917a *spire | 21970 | 4 | 浜のたき火のそばで手渡された。蔵探しの船載針、岩塩の守り水、ひしゃげた小てこ。拠点で開ける。 | cat=ind kg=2.26 2x2 parcel=cs_scope_01l,dr_tk_shell,kit_t_bent
    cs_parcel_0u0 | 早氷の越冬測量袋 | 早冬測箱 | cs_parcel.53 #356472 #d4c6f4 *spire | 49540 | 5 | 浜のたき火のそばで手渡された。帰り潮の手のひら針、岩戸の軟水、夜行船の音なし鍵。拠点で開ける。 | cat=ind kg=0.98 2x1 parcel=cs_scope_01g,fd_t_spring,kit_tk_quiet
    cs_parcel_0u1 | 千鳥の越冬測量袋 | 千冬測箱 | cs_parcel.48 #676951 #b7d9eb *spire | 53930 | 5 | 浜のたき火のそばで手渡された。帰り潮の腰下げ針、鉄味のわき水、夜行船の音なし鍵。拠点で開ける。 | cat=ind kg=1.41 2x1 parcel=cs_scope_01h,dr_tk_iron,kit_tk_quiet
    cs_parcel_0u2 | 磯風の越冬測量袋 | 磯冬測箱 | cs_parcel.50 #634458 #9fcff5 *spire | 21280 | 4 | 浜のたき火のそばで手渡された。帰り潮の船載針、梅畑の渋い煎じ水、曲げ針金の束。拠点で開ける。 | cat=ind kg=2.56 2x2 parcel=cs_scope_01i,dr_tk_plum,tool_lock_wire
    cs_parcel_0u3 | 網代の越冬測量袋 | 網冬測箱 | cs_parcel.54 #3e6c65 #a5e1fa *spire | 8320 | 3 | 浜のたき火のそばで手渡された。蔵探しの手のひら針、潮見の青い経口水、船大工のバール。拠点で開ける。 | cat=ind kg=2.61 2x1 parcel=cs_scope_01j,fd_t_salt,tool_lock_crow
    cs_parcel_0u4 | 風見の越冬測量袋 | 見冬測箱 | cs_parcel.58 #526079 #fbe6b9 *spire | 29660 | 4 | 浜のたき火のそばで手渡された。蔵探しの腰下げ針、水門守の平水袋、錠前検査の電子眼。拠点で開ける。 | cat=ind kg=3.29 2x1 parcel=cs_scope_01k,dr_tk_canal,kit_t_eye
    cs_parcel_0u5 | 淡雪の越冬測量袋 | 淡冬測箱 | cs_parcel.48 #3a545d #9fcff5 *spire | 22040 | 4 | 浜のたき火のそばで手渡された。蔵探しの船載針、岬の湧き水、渡し場のひねり金。拠点で開ける。 | cat=ind kg=1.7 2x1 parcel=cs_scope_01l,drink_spring,kit_tk_twist
    cs_parcel_0u6 | 寝待の越冬測量袋 | 寝冬測箱 | cs_parcel.53 #254c63 #d4c6f4 *spire | 46570 | 5 | 浜のたき火のそばで手渡された。帰り潮の手のひら針、帆布巻きの水瓶、特別救助隊の解錠器。拠点で開ける。 | cat=ind kg=1.97 2x1 parcel=cs_scope_01g,fd_t_carry,kit_t_rescue
    cs_parcel_0u7 | 浜屋の越冬測量袋 | 浜冬測箱 | cs_parcel.59 #814945 #9ae1da *spire | 11080 | 3 | 浜のたき火のそばで手渡された。帰り潮の腰下げ針、つぶ入りの浜果汁、渡し場のひねり金。拠点で開ける。 | cat=ind kg=1.23 2x1 parcel=cs_scope_01h,dr_tk_throw,kit_tk_twist
    cs_parcel_0u8 | 外灯の越冬測量袋 | 外冬測箱 | cs_parcel.59 #3f516d #f7ba74 *spire | 34180 | 4 | 浜のたき火のそばで手渡された。帰り潮の船載針、給水車のポリタンク、薄刃の解錠袋。拠点で開ける。 | cat=ind kg=9.08 3x2 parcel=cs_scope_01i,drink_tank,kit_t_sliver
    cs_parcel_0u9 | 霞橋の越冬測量袋 | 霞冬測箱 | cs_parcel.60 #74536b #9ae1da *spire | 7130 | 2 | 浜のたき火のそばで手渡された。蔵探しの手のひら針、忍び番の深蒸し茶、渡し場のひねり金。拠点で開ける。 | cat=ind kg=0.96 2x1 parcel=cs_scope_01j,dr_tk_steep,kit_tk_twist
    cs_parcel_0ua | 里雪の越冬測量袋 | 里冬測箱 | cs_parcel.63 #356472 #f7ba74 *spire | 13310 | 3 | 浜のたき火のそばで手渡された。蔵探しの腰下げ針、山猫の水入れ、港倉庫の開封具。拠点で開ける。 | cat=ind kg=2.75 2x1 parcel=cs_scope_01k,dr_tk_cloud,kit_t_vise
    cs_parcel_0ub | 波音の越冬測量袋 | 波冬測箱 | cs_parcel.50 #3a545d #b7d9eb *spire | 28700 | 4 | 浜のたき火のそばで手渡された。蔵探しの船載針、汐尾の番茶袋、非常扉の圧力器。拠点で開ける。 | cat=ind kg=3 2x2 parcel=cs_scope_01l,dr_tk_tea,kit_t_drill
    cs_parcel_0uc | 塩釜の越冬測量袋 | 塩冬測箱 | cs_parcel.53 #3f516d #9fcff5 *spire | 23460 | 4 | 浜のたき火のそばで手渡された。帰り潮の手のひら針、渋い緑茶、錠前検査の電子眼。拠点で開ける。 | cat=ind kg=1.23 2x1 parcel=cs_scope_01g,drink_ryokucha,kit_t_eye
    cs_parcel_0ud | 晴間の越冬測量袋 | 晴冬測箱 | cs_parcel.49 #74536b #b7d9eb *spire | 52450 | 5 | 浜のたき火のそばで手渡された。帰り潮の腰下げ針、登り口の六節水、特別救助隊の解錠器。拠点で開ける。 | cat=ind kg=2.79 2x1 parcel=cs_scope_01h,dr_tk_spring,kit_t_rescue
    cs_parcel_0ue | 蜜柑の越冬測量袋 | 蜜冬測箱 | cs_parcel.52 #634458 #9ae1da *spire | 60720 | 5 | 浜のたき火のそばで手渡された。帰り潮の船載針、水路班の薄型水袋、特別救助隊の解錠器。拠点で開ける。 | cat=ind kg=2.15 2x1 parcel=cs_scope_01i,fd_t_slim,kit_t_rescue
    cs_parcel_0uf | 雪輪の越冬測量袋 | 輪冬測箱 | cs_parcel.50 #526079 #a5e1fa *spire | 14700 | 3 | 浜のたき火のそばで手渡された。蔵探しの手のひら針、岩戸の軟水、船室番の細い鍵箱。拠点で開ける。 | cat=ind kg=0.89 2x1 parcel=cs_scope_01j,fd_t_spring,kit_tk_tune
    cs_parcel_0ug | 灰鷺の越冬測量袋 | 鷺冬測箱 | cs_parcel.59 #355873 #f2ce91 *spire | 29220 | 4 | 浜のたき火のそばで手渡された。蔵探しの腰下げ針、浜風の生姜湯、錠前検査の電子眼。拠点で開ける。 | cat=ind kg=1.37 2x1 parcel=cs_scope_01k,fd_t_ginbrew,kit_t_eye
    cs_parcel_0uh | 松風の越冬測量袋 | 松冬測箱 | cs_parcel.54 #7f5e51 #fbe6b9 *spire | 20570 | 4 | 浜のたき火のそばで手渡された。蔵探しの船載針、給水所の運動飲料、曲げ針金の束。拠点で開ける。 | cat=ind kg=1.56 2x1 parcel=cs_scope_01l,drink_sports,tool_lock_wire
    cs_parcel_0ui | 入江の越冬測量袋 | 江冬測箱 | cs_parcel.49 #7f5e51 #b7d9eb *spire | 10470 | 3 | 浜のたき火のそばで手渡された。帰り潮の手のひら針、粉末レモネード、図書室の静かな鍵板。拠点で開ける。 | cat=ind kg=0.69 2x1 parcel=cs_scope_01g,drink_powder,kit_tk_slide
    cs_parcel_0uj | 氷原の越冬測量袋 | 原冬測箱 | cs_parcel.63 #526079 #f2ce91 *spire | 10110 | 3 | 浜のたき火のそばで手渡された。帰り潮の腰下げ針、紙箱の林檎ジュース、絹屋の糸付き鍵。拠点で開ける。 | cat=ind kg=0.96 2x1 parcel=cs_scope_01h,drink_appleju,kit_tk_silk
    cs_parcel_0uk | 沖灯の越冬測量袋 | 沖冬測箱 | cs_parcel.62 #7f5e51 #e3917a *spire | 43490 | 4 | 浜のたき火のそばで手渡された。帰り潮の船載針、北窓の氷出し茶、金庫係の回し工具。拠点で開ける。 | cat=ind kg=2.3 2x2 parcel=cs_scope_01i,fd_t_glass,kit_tk_rack
    cs_parcel_0ul | 縁側の越冬測量袋 | 縁冬測箱 | cs_parcel.58 #5b607f #f2ce91 *spire | 7280 | 2 | 浜のたき火のそばで手渡された。蔵探しの手のひら針、船待ちのミルク珈琲、渡し場のひねり金。拠点で開ける。 | cat=ind kg=0.85 2x1 parcel=cs_scope_01j,fd_t_milk,kit_tk_twist
    cs_parcel_0um | 船雪の越冬測量袋 | 船冬測箱 | cs_parcel.55 #254c63 #f7ba74 *spire | 14120 | 4 | 浜のたき火のそばで手渡された。蔵探しの腰下げ針、麦蜜の早足水袋、船大工のバール。拠点で開ける。 | cat=ind kg=4.23 2x2 parcel=cs_scope_01k,dr_tk_syrup,tool_lock_crow
    cs_parcel_0un | 冬鳥の越冬測量袋 | 鳥冬測箱 | cs_parcel.59 #74536b #9fcff5 *spire | 22080 | 4 | 浜のたき火のそばで手渡された。蔵探しの船載針、缶ビール「北灯」、渡し場のひねり金。拠点で開ける。 | cat=ind kg=1.55 2x1 parcel=cs_scope_01l,drink_beer,kit_tk_twist
    cs_parcel_0uo | 春待の越冬測量袋 | 春冬測箱 | cs_parcel.58 #556b79 #e3917a *spire | 5640 | 2 | 浜のたき火のそばで手渡された。帰り潮の手のひら針、水路班の薄型水袋、ひしゃげた小てこ。拠点で開ける。 | cat=ind kg=1.64 2x1 parcel=cs_scope_01g,fd_t_slim,kit_t_bent
    cs_parcel_0up | 氷柱の越冬見回り荷 | 柱冬巡箱 | cs_parcel.74 #356472 #f7ba74 *petrel | 18140 | 4 | 留め具に白い塩が残る。氷上便の銃袋、外科用の糸巻き、呼び水の連音箱。拠点で開ける。 | cat=ind kg=2.04 3x2 parcel=cs_hold_041,md_t_spool,th_t_chorus
    cs_parcel_0uq | 雪道の越冬見回り荷 | 道冬巡箱 | cs_parcel.77 #556b79 #9ae1da *petrel | 16900 | 3 | 留め具に白い塩が残る。氷上便の弾薬袋、三角巾、湯沸かし場の煮え玉。拠点で開ける。 | cat=ind kg=2.84 3x2 parcel=cs_hold_042,med_triangle,th_tk_boil
    cs_parcel_0ur | 朝星の越冬見回り荷 | 星冬巡箱 | cs_parcel.73 #3a545d #e3917a *petrel | 27160 | 4 | 留め具に白い塩が残る。氷上便の投げ物袋、帆柱の止血ひも、防水工の火壺。拠点で開ける。 | cat=ind kg=3.38 3x2 parcel=cs_hold_043,md_t_clamp,th_t_pitch
    cs_parcel_0us | 北窓の越冬見回り荷 | 北冬巡箱 | cs_parcel.67 #3f516d #fbe6b9 *petrel | 13930 | 3 | 留め具に白い塩が残る。雪洞便の部品袋、灯台守の白布、係留玉の破片弾。拠点で開ける。 | cat=ind kg=3.1 3x2 parcel=cs_hold_044,md_t_cloth,th_t_buoy
    cs_parcel_0ut | 寒月の越冬見回り荷 | 寒冬巡箱 | cs_parcel.69 #5b607f #9fcff5 *petrel | 28080 | 4 | 留め具に白い塩が残る。雪洞便の薬袋、投げ手の早技針、救難用の橙煙筒。拠点で開ける。 | cat=ind kg=3.18 3x2 parcel=cs_hold_045,med_in_tk_cast,th_smoke_orange
    cs_parcel_0uu | 白雲の越冬見回り荷 | 雲冬巡箱 | cs_parcel.67 #5b607f #d4c6f4 *petrel | 66290 | 5 | 留め具に白い塩が残る。雪洞便の工具袋、診療所の手術箱、石蔵の煙だる。拠点で開ける。 | cat=ind kg=5.54 4x2 parcel=cs_hold_046,med_surgcase,th_tk_slate
    cs_parcel_0uv | 早氷の越冬見回り荷 | 早冬巡箱 | cs_parcel.79 #3f516d #d4c6f4 *petrel | 20910 | 4 | 留め具に白い塩が残る。近海便のリグ袋、編み布の救命帯、防水工の火壺。拠点で開ける。 | cat=ind kg=2.82 3x2 parcel=cs_hold_047,md_t_net,th_t_pitch
    cs_parcel_0uw | 千鳥の越冬見回り荷 | 千冬巡箱 | cs_parcel.67 #556b79 #f7ba74 *petrel | 17800 | 3 | 留め具に白い塩が残る。近海便の飲食物袋、魚のうろこ膏、火炎瓶。拠点で開ける。 | cat=ind kg=3.11 3x2 parcel=cs_hold_048,md_tk_scale,th_fire_bottle
    cs_parcel_0ux | 磯風の越冬見回り荷 | 磯冬巡箱 | cs_parcel.69 #254c63 #e3917a *petrel | 33780 | 4 | 留め具に白い塩が残る。近海便の鍵袋、岸壁用てこ止め、唐辛子玉。拠点で開ける。 | cat=ind kg=3.18 3x2 parcel=cs_hold_049,md_tk_lever,th_gas_pepper
    cs_parcel_0uy | 網代の越冬見回り荷 | 網冬巡箱 | cs_parcel.68 #355873 #e3917a *petrel | 17400 | 3 | 留め具に白い塩が残る。寒風便の換金品袋、浜風の呼吸器、反響おとり機。拠点で開ける。 | cat=ind kg=3 3x2 parcel=cs_hold_04a,md_t_nozzle,th_t_echo
    cs_parcel_0uz | 風見の越冬見回り荷 | 見冬巡箱 | cs_parcel.74 #814945 #f7ba74 *petrel | 40220 | 4 | 留め具に白い塩が残る。寒風便の防具袋、封鎖部隊の衛生嚢、緑の煙幕筒。拠点で開ける。 | cat=ind kg=3.66 3x2 parcel=cs_hold_04b,med_ifak_guard,th_smoke_green
    cs_parcel_0v0 | 淡雪の越冬見回り荷 | 淡冬巡箱 | cs_parcel.65 #814945 #fbe6b9 *petrel | 39740 | 4 | 留め具に白い塩が残る。寒風便のヘルメット袋、片結びの早手当て、鋳物の溝入り手榴弾。拠点で開ける。 | cat=ind kg=4.53 4x2 parcel=cs_hold_04c,md_tk_knot,th_frag_cast
    cs_parcel_0v1 | 寝待の越冬見回り荷 | 寝冬巡箱 | cs_parcel.74 #5b607f #f2ce91 *petrel | 9670 | 3 | 留め具に白い塩が残る。霧雪便の薬袋、漁師の外科糸入れ、泡波の煙筒。拠点で開ける。 | cat=ind kg=2.48 3x2 parcel=cs_hold_04d,md_tk_thread,th_t_suds
    cs_parcel_0v2 | 浜屋の越冬見回り荷 | 浜冬巡箱 | cs_parcel.66 #254c63 #b7d9eb *petrel | 19030 | 3 | 留め具に白い塩が残る。霧雪便の飲食物袋、縫合糸セット、目覚ましのおとり。拠点で開ける。 | cat=ind kg=3 3x2 parcel=cs_hold_04e,med_suture,th_decoy_clock
    cs_parcel_0v3 | 外灯の越冬見回り荷 | 外冬巡箱 | cs_parcel.66 #814945 #d7e9f5 *petrel | 34060 | 4 | 留め具に白い塩が残る。霧雪便の弾薬袋、組合の救急箱、潜水鐘の重い破片弾。拠点で開ける。 | cat=ind kg=4.26 3x2 parcel=cs_hold_04f,med_plasticbox,th_tk_plumb
    cs_parcel_0v4 | 霞橋の越冬見回り荷 | 霞冬巡箱 | cs_parcel.64 #556b79 #f7ba74 *petrel | 46880 | 5 | 留め具に白い塩が残る。北行便の工具袋、巡回船の連結具、入江のよどみつぼ。拠点で開ける。 | cat=ind kg=4.74 3x2 parcel=cs_hold_04g,md_tk_joint,th_tk_pond
    cs_parcel_0v5 | 里雪の越冬見回り荷 | 里冬巡箱 | cs_parcel.68 #74536b #f7ba74 *petrel | 32880 | 4 | 留め具に白い塩が残る。北行便の換金品袋、足袋の裏薬、湾口の夜間信号筒。拠点で開ける。 | cat=ind kg=3.55 3x2 parcel=cs_hold_04h,md_tk_toe,th_t_bay
    cs_parcel_0v6 | 波音の越冬見回り荷 | 波冬巡箱 | cs_parcel.72 #526079 #f7ba74 *petrel | 80530 | 5 | 留め具に白い塩が残る。北行便の部品袋、白潮対策の二連吸入器、残光の閃光弾。拠点で開ける。 | cat=ind kg=5.21 4x2 parcel=cs_hold_04i,md_t_white,th_flash_twin
    cs_parcel_0v7 | 塩釜の越冬見回り荷 | 塩冬巡箱 | cs_parcel.76 #526079 #f2ce91 *petrel | 10230 | 3 | 留め具に白い塩が残る。氷上便の銃袋、船酔い止め、鳥追いの鳴り枝。拠点で開ける。 | cat=ind kg=1.98 3x2 parcel=cs_hold_041,med_motion,th_tk_twig
    cs_parcel_0v8 | 晴間の越冬見回り荷 | 晴冬巡箱 | cs_parcel.68 #634458 #b7d9eb *petrel | 16880 | 3 | 留め具に白い塩が残る。氷上便の弾薬袋、船台の骨折道具、湾口の夜間信号筒。拠点で開ける。 | cat=ind kg=3.02 3x2 parcel=cs_hold_042,md_tk_slip,th_t_bay
    cs_parcel_0v9 | 蜜柑の越冬見回り荷 | 蜜冬巡箱 | cs_parcel.64 #355873 #fbe6b9 *petrel | 41410 | 4 | 留め具に白い塩が残る。氷上便の投げ物袋、水門の底力剤、炉扉の焼夷筒。拠点で開ける。 | cat=ind kg=3.32 3x2 parcel=cs_hold_043,md_t_hoist,th_t_door
    cs_parcel_0va | 雪輪の越冬見回り荷 | 輪冬巡箱 | cs_parcel.73 #355873 #9fcff5 *petrel | 18400 | 3 | 留め具に白い塩が残る。雪洞便の部品袋、夜回りの診療包、野焼きの赤い花。拠点で開ける。 | cat=ind kg=2.95 3x2 parcel=cs_hold_044,md_t_lantern,th_tk_grass
    cs_parcel_0vb | 灰鷺の越冬見回り荷 | 鷺冬巡箱 | cs_parcel.78 #356472 #f7ba74 *petrel | 40960 | 4 | 留め具に白い塩が残る。雪洞便の薬袋、聞き耳剤 KK-6、朝焼け通りの火の輪。拠点で開ける。 | cat=ind kg=3.22 3x2 parcel=cs_hold_045,med_in_kk6,th_tk_glow
    cs_parcel_0vc | 松風の越冬見回り荷 | 松冬巡箱 | cs_parcel.76 #3a545d #b7d9eb *petrel | 47380 | 4 | 留め具に白い塩が残る。雪洞便の工具袋、携帯救急缶、造船工の昼光玉。拠点で開ける。 | cat=ind kg=4.21 4x2 parcel=cs_hold_046,med_tin,th_tk_arc
    cs_parcel_0vd | 入江の越冬見回り荷 | 江冬巡箱 | cs_parcel.72 #3e6c65 #fbe6b9 *petrel | 9290 | 3 | 留め具に白い塩が残る。近海便のリグ袋、穴通しの点眼水、豆閃光弾。拠点で開ける。 | cat=ind kg=2.05 3x2 parcel=cs_hold_047,md_tk_pin,th_flash_bean
    cs_parcel_0ve | 氷原の越冬見回り荷 | 原冬巡箱 | cs_parcel.73 #814945 #fbe6b9 *petrel | 18980 | 3 | 留め具に白い塩が残る。近海便の飲食物袋、砂丘の練り薬、航路の長持ち発炎筒。拠点で開ける。 | cat=ind kg=2.94 3x2 parcel=cs_hold_048,md_tk_sand,th_t_banks
    cs_parcel_0vf | 沖灯の越冬見回り荷 | 沖冬巡箱 | cs_parcel.68 #356472 #fbe6b9 *petrel | 33220 | 4 | 留め具に白い塩が残る。近海便の鍵袋、加熱炉の冷却泡、緑の煙幕筒。拠点で開ける。 | cat=ind kg=3.46 3x2 parcel=cs_hold_049,md_t_burn,th_smoke_green
    cs_parcel_0vg | 縁側の越冬見回り荷 | 縁冬巡箱 | cs_parcel.75 #355873 #9ae1da *petrel | 31840 | 4 | 留め具に白い塩が残る。寒風便の換金品袋、砂走りの止血針、時計店の閃光玉。拠点で開ける。 | cat=ind kg=2.88 3x2 parcel=cs_hold_04a,med_in_tk_drift,th_tk_chime
    cs_parcel_0vh | 船雪の越冬見回り荷 | 船冬巡箱 | cs_parcel.69 #526079 #fbe6b9 *petrel | 41700 | 4 | 留め具に白い塩が残る。寒風便の防具袋、山葉の温熱帯、朝焼け通りの火の輪。拠点で開ける。 | cat=ind kg=3.5 3x2 parcel=cs_hold_04b,md_t_leaf,th_tk_glow
    cs_parcel_0vi | 冬鳥の越冬見回り荷 | 鳥冬巡箱 | cs_parcel.78 #355873 #d4c6f4 *petrel | 36780 | 4 | 留め具に白い塩が残る。寒風便のヘルメット袋、石灰色の止血材、機織り場の白幕筒。拠点で開ける。 | cat=ind kg=4.16 4x2 parcel=cs_hold_04c,md_t_stone,th_tk_loom
    cs_parcel_0vj | 春待の越冬見回り荷 | 春冬巡箱 | cs_parcel.69 #74536b #9ae1da *petrel | 25120 | 4 | 留め具に白い塩が残る。霧雪便の薬袋、しのび足の平粒、朝焼け通りの火の輪。拠点で開ける。 | cat=ind kg=2.63 3x2 parcel=cs_hold_04d,md_tk_moss,th_tk_glow
    cs_parcel_0vk | 氷柱の越冬防寒荷 | 柱冬防箱 | cs_parcel.88 #5b607f #b7d9eb *gale | 9650 | 3 | 冬の渡り船で届いた。坑内灯のヘルメット、投網の息当て、缶ビール「北灯」。拠点で開ける。 | cat=ind kg=1.68 2x2 parcel=helm_lamp,aux_tk_splash,drink_beer
    cs_parcel_0vl | 雪道の越冬防寒荷 | 道冬防箱 | cs_parcel.84 #254c63 #fbe6b9 *gale | 43610 | 4 | 冬の渡り船で届いた。浮き車の荷役灯、ブリキの片耳筒、北窓の氷出し茶。拠点で開ける。 | cat=ind kg=4.62 2x2 parcel=helm_tk_car,aux_t_cone,fd_t_glass
    cs_parcel_0vm | 朝星の越冬防寒荷 | 星冬防箱 | cs_parcel.81 #814945 #fdb590 *gale | 140160 | 5 | 冬の渡り船で届いた。防潮水門の全面兜、双子岩の二重窓、夏みかんの口直し。拠点で開ける。 | cat=ind kg=4.17 3x2 parcel=helm_t_storm,aux_tk_twins,dr_tk_lemon
    cs_parcel_0vn | 北窓の越冬防寒荷 | 北冬防箱 | cs_parcel.82 #254c63 #9ae1da *gale | 20320 | 3 | 冬の渡り船で届いた。二つ窓の防護面、夕方の色布眼帯、紙箱の林檎ジュース。拠点で開ける。 | cat=ind kg=2.34 2x2 parcel=helm_twin,aux_t_dusk,drink_appleju
    cs_parcel_0vo | 寒月の越冬防寒荷 | 寒冬防箱 | cs_parcel.84 #634458 #fbe6b9 *gale | 47330 | 4 | 冬の渡り船で届いた。渡り鳥の夜狙い面、煙色の半面風防、瓶入り柚子水。拠点で開ける。 | cat=ind kg=3.4 3x2 parcel=helm_tk_owl,aux_halfvisor,fd_t_yuzu
    cs_parcel_0vp | 白雲の越冬防寒荷 | 雲冬防箱 | cs_parcel.94 #676951 #d7e9f5 *gale | 10870 | 3 | 冬の渡り船で届いた。湯煙の回復帽、金網の防塵眼鏡、折りたたみ水袋。拠点で開ける。 | cat=ind kg=3.3 2x2 parcel=helm_tk_dewline,aux_meshgog,drink_bag
    cs_parcel_0vq | 早氷の越冬防寒荷 | 早冬防箱 | cs_parcel.83 #254c63 #b7d9eb *gale | 6060 | 2 | 冬の渡り船で届いた。皿形の鉄帽、仮橋の遠近筒、朝しぼりの黒豆乳。拠点で開ける。 | cat=ind kg=2 2x2 parcel=helm_dish,aux_tk_stake,fd_t_soy
    cs_parcel_0vr | 千鳥の越冬防寒荷 | 千冬防箱 | cs_parcel.91 #3e6c65 #d4c6f4 *gale | 7470 | 3 | 冬の渡り船で届いた。朝露の水受け笠、よし原の探り面、潮見の青い経口水。拠点で開ける。 | cat=ind kg=1.66 2x2 parcel=helm_tk_dew,aux_tk_reed,fd_t_salt
    cs_parcel_0vs | 磯風の越冬防寒荷 | 磯冬防箱 | cs_parcel.90 #5b607f #f2ce91 *gale | 6770 | 2 | 冬の渡り船で届いた。台車係の保護帽、灯火信号の遠見片、船待ちのミルク珈琲。拠点で開ける。 | cat=ind kg=1.1 2x2 parcel=helm_t_cart,aux_t_signal,fd_t_milk
    cs_parcel_0vt | 網代の越冬防寒荷 | 網冬防箱 | cs_parcel.80 #556b79 #b7d9eb *gale | 17770 | 3 | 冬の渡り船で届いた。歯車工の改造半面帽、電子耳栓の一対、火起こしの根茶。拠点で開ける。 | cat=ind kg=2.48 2x2 parcel=helm_t_gear,aux_plugs,dr_tk_woody
    cs_parcel_0vu | 風見の越冬防寒荷 | 見冬防箱 | cs_parcel.85 #254c63 #9ae1da *gale | 121580 | 5 | 冬の渡り船で届いた。絹張りの防弾兜、走り番の見回し筒、天秤棒の黒豆湯。拠点で開ける。 | cat=ind kg=6.1 3x2 parcel=helm_t_silk,aux_tk_look,dr_tk_carry
    cs_parcel_0vv | 淡雪の越冬防寒荷 | 淡冬防箱 | cs_parcel.80 #5b607f #d7e9f5 *gale | 166890 | 5 | 冬の渡り船で届いた。沖の定点観測兜、北方観測の循環面、早手当ての冷水びん。拠点で開ける。 | cat=ind kg=5.3 3x2 parcel=helm_t_shell,aux_t_north,dr_tk_line
    cs_parcel_0vw | 寝待の越冬防寒荷 | 寝冬防箱 | cs_parcel.95 #814945 #e3917a *gale | 33370 | 4 | 冬の渡り船で届いた。石切り場の警戒帽、指揮車の大型受話器、天然水のボトル。拠点で開ける。 | cat=ind kg=2.79 3x2 parcel=helm_t_stone,aux_commset,drink_water
    cs_parcel_0vx | 浜屋の越冬防寒荷 | 浜冬防箱 | cs_parcel.93 #254c63 #9ae1da *gale | 9570 | 3 | 冬の渡り船で届いた。機動隊の風防ヘルメット、箱形の補聴器、滋養強壮ドリンク。拠点で開ける。 | cat=ind kg=2.14 2x2 parcel=helm_riot,aux_hearbox,drink_tonic
    cs_parcel_0vy | 外灯の越冬防寒荷 | 外冬防箱 | cs_parcel.95 #254c63 #fbe6b9 *gale | 41690 | 4 | 冬の渡り船で届いた。投網師の潮聞き、塩倉の探り眼鏡、船待ちのミルク珈琲。拠点で開ける。 | cat=ind kg=3.03 2x2 parcel=helm_tk_surf,aux_tk_salt,fd_t_milk
    cs_parcel_0vz | 霞橋の越冬防寒荷 | 霞冬防箱 | cs_parcel.91 #556b79 #9fcff5 *gale | 12970 | 3 | 冬の渡り船で届いた。砂利拾いの広耳、網袋の活性炭面、岩屋の八口袋。拠点で開ける。 | cat=ind kg=4.32 3x2 parcel=helm_tk_grain,aux_t_net,dr_tk_tunnel
    cs_parcel_0w0 | 里雪の越冬防寒荷 | 里冬防箱 | cs_parcel.83 #356472 #d7e9f5 *gale | 45260 | 4 | 冬の渡り船で届いた。鉄のみ工の厚鐘、配食所の給気面、潮見の青い経口水。拠点で開ける。 | cat=ind kg=3.28 2x2 parcel=helm_tk_chisel,aux_tk_lunch,fd_t_salt
    cs_parcel_0w1 | 波音の越冬防寒荷 | 波冬防箱 | cs_parcel.80 #556b79 #e3917a *gale | 21020 | 3 | 冬の渡り船で届いた。綱登りの保護帽、つり荷の聞き当て、氷の残る珈琲水筒。拠点で開ける。 | cat=ind kg=2.19 3x2 parcel=helm_t_rope,aux_tk_rope,fd_t_iced
    cs_parcel_0w2 | 塩釜の越冬防寒荷 | 塩冬防箱 | cs_parcel.85 #634458 #f7ba74 *gale | 4800 | 2 | 冬の渡り船で届いた。皿形の鉄帽、ガラス粉よけ眼鏡、雨受けの丸やかん。拠点で開ける。 | cat=ind kg=2.36 2x2 parcel=helm_dish,aux_t_flake,dr_tk_rain
    cs_parcel_0w3 | 晴間の越冬防寒荷 | 晴冬防箱 | cs_parcel.93 #3e6c65 #f2ce91 *gale | 26200 | 4 | 冬の渡り船で届いた。岸壁自転車の半帽、指揮車の大型受話器、鉄味のわき水。拠点で開ける。 | cat=ind kg=1.56 3x2 parcel=helm_t_race,aux_commset,dr_tk_iron
    cs_parcel_0w4 | 蜜柑の越冬防寒荷 | 蜜冬防箱 | cs_parcel.94 #526079 #d7e9f5 *gale | 45520 | 4 | 冬の渡り船で届いた。高切りの軽量ヘルメット、双眼の暗視装置、登り口の六節水。拠点で開ける。 | cat=ind kg=2.96 3x2 parcel=helm_highcut,aux_bino,dr_tk_spring
    cs_parcel_0w5 | 雪輪の越冬防寒荷 | 輪冬防箱 | cs_parcel.83 #355873 #d4c6f4 *gale | 112750 | 5 | 冬の渡り船で届いた。夜舟救護の光冠、網袋の活性炭面、石割り豆のしぼり汁。拠点で開ける。 | cat=ind kg=4.49 2x2 parcel=helm_tk_gale,aux_t_net,dr_tk_bean
    cs_parcel_0w6 | 灰鷺の越冬防寒荷 | 鷺冬防箱 | cs_parcel.88 #634458 #e3917a *gale | 22490 | 4 | 冬の渡り船で届いた。斑塗りの歩兵ヘルメット、虫送りの夜窓、給水車のポリタンク。拠点で開ける。 | cat=ind kg=9.43 3x2 parcel=helm_fullcut,aux_tk_moth,drink_tank
    cs_parcel_0w7 | 松風の越冬防寒荷 | 松冬防箱 | cs_parcel.93 #3f516d #d4c6f4 *gale | 134790 | 5 | 冬の渡り船で届いた。金線の提督兜、洞穴の暗所用双眼鏡、雨音のひと口水。拠点で開ける。 | cat=ind kg=4.8 2x2 parcel=helm_admiral,aux_t_cave,dr_tk_sound
    cs_parcel_0w8 | 入江の越冬防寒荷 | 江冬防箱 | cs_parcel.81 #356472 #a5e1fa *gale | 44330 | 4 | 冬の渡り船で届いた。爆発物処理の大兜、傾いた集音片、引き継ぎの湯茶。拠点で開ける。 | cat=ind kg=4.37 2x2 parcel=helm_bomb,aux_t_ear,dr_tk_leaf
    cs_parcel_0w9 | 氷原の越冬防寒荷 | 原冬防箱 | cs_parcel.90 #634458 #a5e1fa *gale | 17350 | 3 | 冬の渡り船で届いた。砂利拾いの広耳、虫送りの夜窓、屋上菜園のトマト水。拠点で開ける。 | cat=ind kg=1.86 2x2 parcel=helm_tk_grain,aux_tk_moth,fd_t_roof
    cs_parcel_0wa | 沖灯の越冬防寒荷 | 沖冬防箱 | cs_parcel.91 #3a545d #d7e9f5 *gale | 5010 | 2 | 冬の渡り船で届いた。漁火見の細つば、松葉の小耳、微糖の缶コーヒー。拠点で開ける。 | cat=ind kg=0.92 2x2 parcel=helm_tk_pin,aux_tk_pine,drink_coffee
    cs_parcel_0wb | 縁側の越冬防寒荷 | 縁冬防箱 | cs_parcel.86 #814945 #d4c6f4 *gale | 15390 | 3 | 冬の渡り船で届いた。皿形の鉄帽、泡消火班の半面、氷の残る珈琲水筒。拠点で開ける。 | cat=ind kg=2.73 3x2 parcel=helm_dish,aux_t_foam,fd_t_iced
    cs_parcel_0wc | 船雪の越冬防寒荷 | 船冬防箱 | cs_parcel.86 #356472 #9ae1da *gale | 32010 | 4 | 冬の渡り船で届いた。鉄のみ工の厚鐘、灯台守の夜光鏡、魔法瓶のあら汁。拠点で開ける。 | cat=ind kg=4.41 3x2 parcel=helm_tk_chisel,aux_lampscope,drink_misosoup
    cs_parcel_0wd | 冬鳥の越冬防寒荷 | 鳥冬防箱 | cs_parcel.90 #556b79 #d7e9f5 *gale | 35890 | 5 | 冬の渡り船で届いた。黄色い保安帽、測音士の大型受話器、船倉のラム。拠点で開ける。 | cat=ind kg=1.87 2x2 parcel=helm_hat,aux_t_alarm,drink_rum
    cs_parcel_0we | 春待の越冬防寒荷 | 春冬防箱 | cs_parcel.92 #676951 #d4c6f4 *gale | 40960 | 4 | 冬の渡り船で届いた。水道工の霧よけ灯、鐘楼の夜聞き鏡、弓場の冷茶筒。拠点で開ける。 | cat=ind kg=3.7 3x2 parcel=helm_tk_mistlight,aux_tk_owl,dr_tk_bow
    cs_parcel_0wf | 氷柱の越冬照準箱 | 柱冬狙箱 | cs_parcel.106 #3e6c65 #fdb590 *floe | 21900 | 4 | 冬の市で引き換える特別便。霜降りの平座金具、広場の両目サイト、倒れ止め付きの折り握り。拠点で開ける。 | cat=ind kg=0.65 2x1 parcel=cs_tac_0s4,st_t_wide,grp_f_tee
    cs_parcel_0wg | 雪道の越冬照準箱 | 道冬狙箱 | cs_parcel.102 #556b79 #d4c6f4 *floe | 36610 | 5 | 冬の市で引き換える特別便。霜降りの折れ足金具、拳銃用プリズム照準器、池の主のうろこ革。拠点で開ける。 | cat=ind kg=0.7 2x1 parcel=cs_tac_0s5,st_pr_te,grp_tk_koi
    cs_parcel_0wh | 朝星の越冬照準箱 | 星冬狙箱 | cs_parcel.106 #5b607f #9fcff5 *floe | 48940 | 4 | 冬の市で引き換える特別便。霜降りの小窓金具、箱形プリズム「鶴」、チタンの切り欠き二脚。拠点で開ける。 | cat=ind kg=0.9 2x1 parcel=cs_tac_0s6,st_pr_tsuru,grp_b_titan
    cs_parcel_0wi | 北窓の越冬照準箱 | 北冬狙箱 | cs_parcel.100 #3a545d #fdb590 *floe | 10830 | 3 | 冬の市で引き換える特別便。雪囲いの平座金具、夜市の真珠増光鏡、鎖屋の手重り。拠点で開ける。 | cat=ind kg=0.61 2x1 parcel=cs_tac_0s7,st_tk_pearl,grp_tk_chain
    cs_parcel_0wj | 寒月の越冬照準箱 | 寒冬狙箱 | cs_parcel.97 #254c63 #d7e9f5 *floe | 35210 | 5 | 冬の市で引き換える特別便。雪囲いの折れ足金具、広場の両目サイト、消音器「夜凪」。拠点で開ける。 | cat=ind kg=0.53 2x1 parcel=cs_tac_0s8,st_t_wide,mz_t_lull
    cs_parcel_0wk | 白雲の越冬照準箱 | 雲冬狙箱 | cs_parcel.100 #556b79 #f7ba74 *floe | 8920 | 3 | 冬の市で引き換える特別便。雪囲いの小窓金具、池の浮き葉窓、潮見の半指握り。拠点で開ける。 | cat=ind kg=0.6 2x1 parcel=cs_tac_0s9,st_tk_lily,grp_t_half
    cs_parcel_0wl | 早氷の越冬照準箱 | 早冬狙箱 | cs_parcel.106 #5b607f #f7ba74 *floe | 36560 | 5 | 冬の市で引き換える特別便。冬日の平座金具、霧を割る熱見筒、骨組み屋の受け手。拠点で開ける。 | cat=ind kg=1.08 2x2 parcel=cs_tac_0sa,st_tk_wake,grp_tk_rib
    cs_parcel_0wm | 千鳥の越冬照準箱 | 千冬狙箱 | cs_parcel.99 #676951 #d4c6f4 *floe | 5370 | 2 | 冬の市で引き換える特別便。冬日の折れ足金具、岸走りの白い線、穴あき放熱筒。拠点で開ける。 | cat=ind kg=0.74 2x1 parcel=cs_tac_0sb,st_tk_gull,mz_s_anaaki
    cs_parcel_0wn | 磯風の越冬照準箱 | 磯冬狙箱 | cs_parcel.107 #3a545d #f2ce91 *floe | 4150 | 2 | 冬の市で引き換える特別便。冬日の小窓金具、竹筒の短焦点鏡、帆上げの一引き輪。拠点で開ける。 | cat=ind kg=0.56 2x1 parcel=cs_tac_0sc,st_t_bamboo,grp_tk_sail
    cs_parcel_0wo | 網代の越冬照準箱 | 網冬狙箱 | cs_parcel.97 #74536b #f7ba74 *floe | 25770 | 4 | 冬の市で引き換える特別便。冴え月の平座金具、芥子粒ドットサイト、白蝶貝の握り板。拠点で開ける。 | cat=ind kg=0.5 2x1 parcel=cs_tac_0sd,st_dot_keshi,grp_h_pearl
    cs_parcel_0wp | 風見の越冬照準箱 | 見冬狙箱 | cs_parcel.102 #3f516d #f7ba74 *floe | 24040 | 4 | 冬の市で引き換える特別便。冴え月の折れ足金具、沖見台の星明かりの筒、耐火布の前手当て。拠点で開ける。 | cat=ind kg=0.89 2x1 parcel=cs_tac_0se,st_tk_star,grp_w_heat
    cs_parcel_0wq | 淡雪の越冬照準箱 | 淡冬狙箱 | cs_parcel.104 #676951 #fdb590 *floe | 18840 | 3 | 冬の市で引き換える特別便。冴え月の小窓金具、灯柱の光点器、潮見の半指握り。拠点で開ける。 | cat=ind kg=0.41 2x1 parcel=cs_tac_0sf,st_t_post,grp_t_half
    cs_parcel_0wr | 寝待の越冬照準箱 | 寝冬狙箱 | cs_parcel.105 #634458 #9fcff5 *floe | 7310 | 2 | 冬の市で引き換える特別便。氷見台の平座金具、採石場の鉄照門、革の編み上げ巻き。拠点で開ける。 | cat=ind kg=0.36 2x1 parcel=cs_tac_0sg,st_t_ore,grp_w_lace
    cs_parcel_0ws | 浜屋の越冬照準箱 | 浜冬狙箱 | cs_parcel.102 #3e6c65 #e3917a *floe | 22690 | 3 | 冬の市で引き換える特別便。氷見台の折れ足金具、拳銃用スコープ、六角消音器「蜂の巣」。拠点で開ける。 | cat=ind kg=0.83 2x2 parcel=cs_tac_0sh,st_sc_kenju,mz_s_hachinosu
    cs_parcel_0wt | 外灯の越冬照準箱 | 外冬狙箱 | cs_parcel.99 #676951 #e3917a *floe | 13440 | 3 | 冬の市で引き換える特別便。氷見台の小窓金具、環と点の窓サイト、干潟の保護筒。拠点で開ける。 | cat=ind kg=0.77 2x1 parcel=cs_tac_0si,st_holo_wa,mz_t_flat
    cs_parcel_0wu | 霞橋の越冬照準箱 | 霞冬狙箱 | cs_parcel.107 #5b607f #f2ce91 *floe | 5470 | 2 | 冬の市で引き換える特別便。白息の平座金具、船底の小さなかじ、網目彫りの樹脂板。拠点で開ける。 | cat=ind kg=0.39 2x1 parcel=cs_tac_0sj,st_tk_rudder,grp_h_check
    cs_parcel_0wv | 里雪の越冬照準箱 | 里冬狙箱 | cs_parcel.106 #355873 #fbe6b9 *floe | 77630 | 5 | 冬の市で引き換える特別便。白息の折れ足金具、熱画像スコープ「千里」、浜茶屋の短い柱。拠点で開ける。 | cat=ind kg=1.9 2x2 parcel=cs_tac_0sk,st_th_iwana,grp_tk_stake
    cs_parcel_0ww | 波音の越冬照準箱 | 波冬狙箱 | cs_parcel.98 #676951 #fdb590 *floe | 5960 | 2 | 冬の市で引き換える特別便。白息の小窓金具、拳銃用の筒形ドット、軽合金の細身板。拠点で開ける。 | cat=ind kg=0.47 2x1 parcel=cs_tac_0sl,st_dot_wa,grp_h_alloy
    cs_parcel_0wx | 塩釜の越冬照準箱 | 塩冬狙箱 | cs_parcel.111 #3e6c65 #9ae1da *floe | 2520 | 1 | 冬の市で引き換える特別便。星凍りの平座金具、潮だまりの点窓、油缶の消音器。拠点で開ける。 | cat=ind kg=0.73 2x1 parcel=cs_tac_0sm,st_t_mud,mz_s_oilcan
    cs_parcel_0wy | 晴間の越冬照準箱 | 晴冬狙箱 | cs_parcel.108 #356472 #d7e9f5 *floe | 9660 | 3 | 冬の市で引き換える特別便。星凍りの折れ足金具、拳銃用スコープ、松脂の手形握り。拠点で開ける。 | cat=ind kg=0.6 2x1 parcel=cs_tac_0sn,st_sc_kenju,grp_t_wax
    cs_parcel_0wz | 蜜柑の越冬照準箱 | 蜜冬狙箱 | cs_parcel.96 #3e6c65 #d4c6f4 *floe | 10380 | 3 | 冬の市で引き換える特別便。星凍りの小窓金具、ドットサイト「浮き玉」、くさび形の樹脂銃床。拠点で開ける。 | cat=ind kg=0.76 2x1 parcel=cs_tac_0so,st_dot_ukidama,stk_e_wedge
    cs_parcel_0x0 | 雪輪の越冬照準箱 | 輪冬狙箱 | cs_parcel.106 #634458 #d4c6f4 *floe | 14420 | 3 | 冬の市で引き換える特別便。北波の平座金具、釣り針の照星、舵輪材の厚握り。拠点で開ける。 | cat=ind kg=0.53 2x1 parcel=cs_tac_0sp,st_t_tip,grp_t_oak
    cs_parcel_0x1 | 灰鷺の越冬照準箱 | 鷺冬狙箱 | cs_parcel.101 #3f516d #fdb590 *floe | 12760 | 3 | 冬の市で引き換える特別便。北波の折れ足金具、造船所の水よけ鏡、環付きの斜め握り。拠点で開ける。 | cat=ind kg=0.61 2x1 parcel=cs_tac_0sq,st_tk_seal,grp_a_loop
    cs_parcel_0x2 | 松風の越冬照準箱 | 松冬狙箱 | cs_parcel.99 #355873 #fdb590 *floe | 24200 | 4 | 冬の市で引き換える特別便。北波の小窓金具、森番の熱源鏡、ウサギのしっぽ当て。拠点で開ける。 | cat=ind kg=0.43 2x1 parcel=cs_tac_0sr,st_t_owl,grp_tk_tail
    cs_parcel_0x3 | 入江の越冬照準箱 | 江冬狙箱 | cs_parcel.103 #634458 #a5e1fa *floe | 50410 | 4 | 冬の市で引き換える特別便。浜雪の平座金具、可変スコープ「鳶」、チタンの切り欠き二脚。拠点で開ける。 | cat=ind kg=0.9 2x2 parcel=cs_tac_0ss,st_sc_tobi,grp_b_titan
    cs_parcel_0x4 | 氷原の越冬照準箱 | 原冬狙箱 | cs_parcel.106 #356472 #d4c6f4 *floe | 15080 | 3 | 冬の市で引き換える特別便。浜雪の折れ足金具、金文字の調整照門、砂紋の放熱環。拠点で開ける。 | cat=ind kg=0.45 2x1 parcel=cs_tac_0st,st_h_kinkanmuri,mz_t_sand
    cs_parcel_0x5 | 沖灯の越冬照準箱 | 沖冬狙箱 | cs_parcel.99 #7f5e51 #e3917a *floe | 34600 | 4 | 冬の市で引き換える特別便。浜雪の小窓金具、切替式プリズム「汐見」、爪付きの縦握り。拠点で開ける。 | cat=ind kg=0.74 2x1 parcel=cs_tac_0su,st_pr_tebako,grp_t_claw
    cs_parcel_0x6 | 縁側の越冬照準箱 | 縁冬狙箱 | cs_parcel.103 #356472 #fdb590 *floe | 6630 | 2 | 冬の市で引き換える特別便。寒つばきの平座金具、釣り針の照星、羽目板の薄握り。拠点で開ける。 | cat=ind kg=0.3 2x1 parcel=cs_tac_0sv,st_t_tip,grp_t_feather
    cs_parcel_0x7 | 船雪の越冬照準箱 | 船冬狙箱 | cs_parcel.106 #254c63 #a5e1fa *floe | 10370 | 3 | 冬の市で引き換える特別便。寒つばきの折れ足金具、倉庫番の短い望遠鏡、水目桜の握把。拠点で開ける。 | cat=ind kg=0.9 2x1 parcel=cs_tac_0sw,st_t_lens,grp_t_grain
    cs_parcel_0x8 | 冬鳥の越冬照準箱 | 鳥冬狙箱 | cs_parcel.97 #74536b #a5e1fa *floe | 2270 | 1 | 冬の市で引き換える特別便。寒つばきの小窓金具、横切りの覗き環、指溝のゴムカバー。拠点で開ける。 | cat=ind kg=0.44 2x1 parcel=cs_tac_0sx,st_t_notch,grp_h_rubber
    cs_parcel_0x9 | 春待の越冬照準箱 | 春冬狙箱 | cs_parcel.97 #5b607f #fbe6b9 *floe | 6550 | 2 | 冬の市で引き換える特別便。吹雪原の平座金具、夜光の照門と照星、三室制退器。拠点で開ける。 | cat=ind kg=0.39 2x1 parcel=cs_tac_0sy,st_iron_yako,mz_m_sanshitsu
  `),
];
