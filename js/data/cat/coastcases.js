// 沿岸市 — 1698 items. See docs/CATALOG.md for columns and coast-specific fields.
import { coastTable } from '../coastrow.js';

export default [
  ...coastTable('valuable', `
    cs_carton_001 | 9mm・FMJ弾の試し包 | 試21発 | cs_carton.8 #497264 #94cbc3 *moon | 480 | 1 | 船台の職人が選んだ。9mm FMJ弾を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_fmj:21
    cs_carton_002 | 9mm・FMJ弾の常用箱 | 常60発 | cs_carton.24 #935632 #eae5ba *dot | 1350 | 2 | 箱に出荷の日だけを打った。9mm FMJ弾を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_fmj:60
    cs_carton_003 | 9mm・FMJ弾の補給箱 | 補102発 | cs_carton.33 #9c5549 #fae59f *snow | 2290 | 2 | 桟橋の朝市に並ぶ品。9mm FMJ弾を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_fmj:102
    cs_carton_004 | 9mm・AP弾の試し包 | 試21発 | cs_carton.13 #7e7261 #d9d5fe *fish | 1180 | 2 | 古い作業日誌の図案を起こした。9mm AP弾を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_ap:21
    cs_carton_005 | 9mm・AP弾の常用箱 | 常60発 | cs_carton.16 #657348 #c1e4be *leaf | 3370 | 3 | 渡し舟で島から届く。9mm AP弾を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_ap:60
    cs_carton_006 | 9mm・AP弾の補給箱 | 補102発 | cs_carton.32 #717667 #96d0d4 *paw | 5730 | 3 | 埠頭の仲買が押さえた品。9mm AP弾を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_ap:102
    cs_carton_007 | 5.56mm・FMJ弾の試し包 | 試21発 | cs_carton.6 #655446 #fca34e *mount | 820 | 1 | 夜市にだけ荷を出す職人の品。5.56mm FMJ弾を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_fmj:21
    cs_carton_008 | 5.56mm・FMJ弾の常用箱 | 常60発 | cs_carton.25 #346b77 #eb886b *flame | 2330 | 2 | 代金は港を出た時に払う約束だった。5.56mm FMJ弾を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_fmj:60
    cs_carton_009 | 5.56mm・FMJ弾の補給箱 | 補102発 | cs_carton.40 #997050 #82d3d5 *gear | 3960 | 3 | 引き揚げ船の整備班に好まれた。5.56mm FMJ弾を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_fmj:102
    cs_carton_00a | 5.56mm・AP弾の試し包 | 試21発 | cs_carton.11 #935632 #94cbc3 *tower | 1930 | 3 | 出港前の船へ運ぶはずの品。5.56mm AP弾を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_ap:21
    cs_carton_00b | 5.56mm・AP弾の常用箱 | 常60発 | cs_carton.21 #6d7b92 #e5ae59 *mount | 5510 | 3 | 海霧の切れ間を縫って運び込んだ。5.56mm AP弾を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_ap:60
    cs_carton_00c | 5.56mm・AP弾の補給箱 | 補102発 | cs_carton.46 #7c5853 #c1e4be *maple | 9370 | 3 | 波をかぶる職場からの注文品。5.56mm AP弾を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_ap:102
    cs_carton_00d | 7.62mm・FMJ弾の試し包 | 試14発 | cs_carton.2 #5a704e #c1e4be *arrow | 750 | 2 | 船の整備帳に受領の印がある。7.62mm FMJ弾を14発。拠点で開ける。 | cat=hard kg=0.34 1x1 parcel=a762_fmj:14
    cs_carton_00e | 7.62mm・FMJ弾の常用箱 | 常40発 | cs_carton.17 #477476 #fae59f *fish | 2130 | 2 | 係留索の切れ端で包んであった。7.62mm FMJ弾を40発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762_fmj:40
    cs_carton_00f | 7.62mm・FMJ弾の補給箱 | 補68発 | cs_carton.47 #9c5549 #e9ce88 *flower | 3610 | 3 | 川を下って浜へ届く。7.62mm FMJ弾を68発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762_fmj:68
    cs_carton_00g | 7.62mm・AP弾の試し包 | 試14発 | cs_carton.9 #465c67 #fca34e *bars | 1790 | 4 | 倉持ちの船主の特注品。7.62mm AP弾を14発。拠点で開ける。 | cat=hard kg=0.34 1x1 parcel=a762_ap:14
    cs_carton_00h | 7.62mm・AP弾の常用箱 | 常40発 | cs_carton.29 #88764a #deadaf *key | 5100 | 4 | 入江の奥の工場で作られる。7.62mm AP弾を40発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762_ap:40
    cs_carton_00i | 7.62mm・AP弾の補給箱 | 補68発 | cs_carton.35 #9c5549 #79bdf1 *bars | 8670 | 4 | 代金は港を出た時に払う約束だった。7.62mm AP弾を68発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762_ap:68
    cs_carton_00j | 12ga・鹿撃ち散弾の試し包 | 試8発 | cs_carton.3 #5a704e #e5ae59 *drop | 250 | 1 | 船の整備帳に受領の印がある。12ga バックショットを8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_buck:8
    cs_carton_00k | 12ga・鹿撃ち散弾の常用箱 | 常24発 | cs_carton.23 #353b45 #d9d5fe *moon | 740 | 1 | 船頭が代金の代わりに置いていった。12ga バックショットを24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_buck:24
    cs_carton_00l | 12ga・鹿撃ち散弾の補給箱 | 補41発 | cs_carton.35 #997050 #a5d4ad *arrow | 1260 | 2 | 船の道具部屋で手入れされていた。12ga バックショットを41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_buck:41
    cs_carton_00m | 12ga・スラッグの試し包 | 試8発 | cs_carton.5 #9c5549 #deadaf *fish | 450 | 2 | 橋のたもとの工員が分けてくれた。12ga スラッグを8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_slug:8
    cs_carton_00n | 12ga・スラッグの常用箱 | 常24発 | cs_carton.27 #6e627d #eae5ba *helm | 1350 | 2 | 箱に出荷の日だけを打った。12ga スラッグを24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_slug:24
    cs_carton_00o | 12ga・スラッグの補給箱 | 補41発 | cs_carton.45 #835245 #eae5ba *crab | 2310 | 2 | 一年越しに注文主へ届いた。12ga スラッグを41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_slug:41
    cs_carton_00p | 5.6mm・練習弾の試し包 | 試31発 | cs_carton.11 #657348 #79bdf1 *ship | 190 | 1 | 港の倉で整備した。5.6mm 練習弾を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_tr:31
    cs_carton_00q | 5.6mm・練習弾の常用箱 | 常90発 | cs_carton.17 #465c67 #f59465 *dot | 560 | 1 | 潮が引いた時だけ開く工房から来た。5.6mm 練習弾を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_tr:90
    cs_carton_00r | 5.6mm・練習弾の補給箱 | 補153発 | cs_carton.44 #9c5549 #d4e9f7 *paw | 940 | 1 | 川を下って浜へ届く。5.6mm 練習弾を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_tr:153
    cs_carton_00s | 5.6mm・FMJ弾の試し包 | 試31発 | cs_carton.6 #60738a #94cbc3 *shield | 260 | 1 | 波打ち際の小さな店で売る。5.6mm FMJ弾を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_fmj:31
    cs_carton_00t | 5.6mm・FMJ弾の常用箱 | 常90発 | cs_carton.22 #5b7374 #fae59f *bolt | 740 | 1 | 月に一便の小船で届く。5.6mm FMJ弾を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_fmj:90
    cs_carton_00u | 5.6mm・FMJ弾の補給箱 | 補153発 | cs_carton.46 #9c5549 #fae59f *flame | 1250 | 2 | 桟橋の朝市に並ぶ品。5.6mm FMJ弾を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_fmj:153
    cs_carton_00v | 5.6mm・平頭弾の試し包 | 試31発 | cs_carton.11 #477392 #c1e4be *flame | 420 | 2 | 波をかぶる職場からの注文品。5.6mm 平頭弾を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_sp:31
    cs_carton_00w | 5.6mm・平頭弾の常用箱 | 常90発 | cs_carton.30 #927053 #79bdf1 *ship | 1200 | 2 | 代金は港を出た時に払う約束だった。5.6mm 平頭弾を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_sp:90
    cs_carton_00x | 5.6mm・平頭弾の補給箱 | 補153発 | cs_carton.46 #497264 #eae5ba *dot | 2030 | 2 | 港の決める検査を通った品。5.6mm 平頭弾を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_sp:153
    cs_carton_00y | 5.6mm・鋼芯弾の試し包 | 試31発 | cs_carton.12 #887158 #fca34e *anchor | 890 | 3 | 沖合の船団から届いた。5.6mm 鋼芯弾を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_ap:31
    cs_carton_00z | 5.6mm・鋼芯弾の常用箱 | 常90発 | cs_carton.24 #497264 #e9ce88 *fish | 2580 | 3 | 浮き桟橋の定番品。5.6mm 鋼芯弾を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_ap:90
    cs_carton_010 | 5.6mm・鋼芯弾の補給箱 | 補153発 | cs_carton.46 #596985 #c1e4be *crown | 4370 | 3 | 運び手は渡し賃をこれで払った。5.6mm 鋼芯弾を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_ap:153
    cs_carton_011 | 5.6mm・静音弾の試し包 | 試31発 | cs_carton.13 #346b77 #82d3d5 *star | 510 | 2 | 油染みの荷札が古さを語る。5.6mm 静音弾を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_sub:31
    cs_carton_012 | 5.6mm・静音弾の常用箱 | 常90発 | cs_carton.26 #717667 #f59465 *fish | 1470 | 2 | 荷札には入港の印が二つ。5.6mm 静音弾を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_sub:90
    cs_carton_013 | 5.6mm・静音弾の補給箱 | 補153発 | cs_carton.44 #546551 #d9d5fe *eye | 2500 | 2 | 夜番の腰袋に収まっていた。5.6mm 静音弾を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_sub:153
    cs_carton_014 | 5.6mm・細波の試し包 | 試31発 | cs_carton.13 #417573 #eae5ba *helm | 700 | 3 | 海辺で働く人に先に回された。5.6mm 競技弾「細波」を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_mt:31
    cs_carton_015 | 5.6mm・細波の常用箱 | 常90発 | cs_carton.20 #9c5549 #96d0d4 *mount | 2020 | 3 | 油染みの荷札が古さを語る。5.6mm 競技弾「細波」を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_mt:90
    cs_carton_016 | 5.6mm・細波の補給箱 | 補153発 | cs_carton.44 #546567 #eb886b *shield | 3440 | 3 | 大橋の下の売店が取り寄せた。5.6mm 競技弾「細波」を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_mt:153
    cs_carton_017 | 9mm・訓練弾の試し包 | 試21発 | cs_carton.0 #657348 #f59465 *eye | 330 | 1 | 木箱の内側に届け先の地図がある。9mm 訓練弾を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_tr:21
    cs_carton_018 | 9mm・訓練弾の常用箱 | 常60発 | cs_carton.25 #477476 #d4e9f7 *mount | 920 | 1 | 係留索の切れ端で包んであった。9mm 訓練弾を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_tr:60
    cs_carton_019 | 9mm・訓練弾の補給箱 | 補102発 | cs_carton.36 #4d7569 #e5ae59 *bird | 1570 | 2 | 海沿いの作業場で仕上げた。9mm 訓練弾を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_tr:102
    cs_carton_01a | 9mm・ホローポイントの試し包 | 試21発 | cs_carton.3 #406498 #f59465 *bolt | 900 | 2 | 船具屋の棚に長く置かれていた。9mm ホローポイントを21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_sp:21
    cs_carton_01b | 9mm・ホローポイントの常用箱 | 常60発 | cs_carton.17 #477476 #d4e9f7 *sun | 2580 | 2 | 川を下って浜へ届く。9mm ホローポイントを60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_sp:60
    cs_carton_01c | 9mm・ホローポイントの補給箱 | 補102発 | cs_carton.40 #425262 #96d0d4 *hex | 4370 | 3 | 引き揚げ船の整備班に好まれた。9mm ホローポイントを102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_sp:102
    cs_carton_01d | 9mm・亜音速弾の試し包 | 試21発 | cs_carton.3 #6a7180 #a5d4ad *eye | 780 | 2 | 北向きの工房で一つずつ仕上げる。9mm 亜音速弾を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_sub:21
    cs_carton_01e | 9mm・亜音速弾の常用箱 | 常60発 | cs_carton.30 #346b77 #94cbc3 *quarter | 2210 | 2 | 桟橋の朝市に並ぶ品。9mm 亜音速弾を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_sub:60
    cs_carton_01f | 9mm・亜音速弾の補給箱 | 補102発 | cs_carton.35 #6e627d #f59465 *crown | 3750 | 3 | 潮が引いた時だけ開く工房から来た。9mm 亜音速弾を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_sub:102
    cs_carton_01g | 9mm・曳光弾の試し包 | 試21発 | cs_carton.1 #685b65 #deadaf *star | 730 | 2 | 旧い型を直して作った。9mm 曳光弾を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_tc:21
    cs_carton_01h | 9mm・曳光弾の常用箱 | 常60発 | cs_carton.16 #7c5853 #d4e9f7 *wave | 2090 | 2 | 小島の工場の最後の出荷品。9mm 曳光弾を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_tc:60
    cs_carton_01i | 9mm・曳光弾の補給箱 | 補102発 | cs_carton.37 #88764a #d9d5fe *star4 | 3540 | 3 | 古い作業日誌の図案を起こした。9mm 曳光弾を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_tc:102
    cs_carton_01j | 9mm・真砂の試し包 | 試21発 | cs_carton.4 #667776 #eae5ba *paw | 1330 | 3 | 海霧の切れ間を縫って運び込んだ。9mm 競技弾「真砂」を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_mt:21
    cs_carton_01k | 9mm・真砂の常用箱 | 常60発 | cs_carton.18 #88764a #f59465 *cat | 3800 | 3 | 荷札には入港の印が二つ。9mm 競技弾「真砂」を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_mt:60
    cs_carton_01l | 9mm・真砂の補給箱 | 補102発 | cs_carton.38 #685b65 #82d3d5 *bars | 6460 | 3 | 出荷の日に大雨が降った。9mm 競技弾「真砂」を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_mt:102
    cs_carton_01m | 9mm・錐の試し包 | 試21発 | cs_carton.7 #417573 #a5d4ad *shield | 2020 | 4 | 出港前の船へ運ぶはずの品。9mm 徹甲弾「錐」を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9_ap2:21
    cs_carton_01n | 9mm・錐の常用箱 | 常60発 | cs_carton.21 #655446 #e5ae59 *hex | 5760 | 4 | 夜市にだけ荷を出す職人の品。9mm 徹甲弾「錐」を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9_ap2:60
    cs_carton_01o | 9mm・錐の補給箱 | 補102発 | cs_carton.45 #935632 #96d0d4 *wave | 9780 | 4 | 運び手は渡し賃をこれで払った。9mm 徹甲弾「錐」を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9_ap2:102
    cs_carton_01p | 11.4mm・木製弾頭の試し包 | 試18発 | cs_carton.4 #997050 #eae5ba *cat | 500 | 1 | 荷札には入港の印が二つ。11.4mm 木製弾頭を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_tr:18
    cs_carton_01q | 11.4mm・木製弾頭の常用箱 | 常50発 | cs_carton.27 #497264 #d4e9f7 *maple | 1380 | 2 | 保管箱には小さな潮だまりの跡。11.4mm 木製弾頭を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_tr:50
    cs_carton_01r | 11.4mm・木製弾頭の補給箱 | 補85発 | cs_carton.34 #997050 #eae5ba *band | 2350 | 2 | 浮き桟橋の定番品。11.4mm 木製弾頭を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_tr:85
    cs_carton_01s | 11.4mm・FMJ弾の試し包 | 試18発 | cs_carton.6 #887158 #96d0d4 *maple | 560 | 1 | あの夜、波止場に残された一品。11.4mm FMJ弾を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_fmj:18
    cs_carton_01t | 11.4mm・FMJ弾の常用箱 | 常50発 | cs_carton.22 #685b65 #a5d4ad *shield | 1530 | 2 | 出荷の日に大雨が降った。11.4mm FMJ弾を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_fmj:50
    cs_carton_01u | 11.4mm・FMJ弾の補給箱 | 補85発 | cs_carton.32 #657348 #94cbc3 *bolt | 2610 | 2 | 浜の組合が数をそろえた。11.4mm FMJ弾を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_fmj:85
    cs_carton_01v | 11.4mm・大径HP弾の試し包 | 試18発 | cs_carton.5 #477392 #94cbc3 *star4 | 1250 | 2 | 新しい包み紙の端に潮の跡。11.4mm 大口径HP弾を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_sp:18
    cs_carton_01w | 11.4mm・大径HP弾の常用箱 | 常50発 | cs_carton.22 #465c67 #deadaf *dot | 3470 | 3 | 故障した船の荷から回収した。11.4mm 大口径HP弾を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_sp:50
    cs_carton_01x | 11.4mm・大径HP弾の補給箱 | 補85発 | cs_carton.45 #477392 #d9d5fe *paw | 5900 | 3 | 三つの島で持ち回りで作る。11.4mm 大口径HP弾を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_sp:85
    cs_carton_01y | 11.4mm・重頭消音弾の試し包 | 試18発 | cs_carton.4 #546567 #d9d5fe *wave | 1070 | 2 | 船から船へと渡り歩いた。11.4mm 重頭消音弾を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_sub:18
    cs_carton_01z | 11.4mm・重頭消音弾の常用箱 | 常50発 | cs_carton.21 #477476 #c1e4be *drop | 2960 | 2 | 橋のたもとの工員が分けてくれた。11.4mm 重頭消音弾を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_sub:50
    cs_carton_020 | 11.4mm・重頭消音弾の補給箱 | 補85発 | cs_carton.43 #9c5549 #e9ce88 *paw | 5030 | 3 | 川を下って浜へ届く。11.4mm 重頭消音弾を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_sub:85
    cs_carton_021 | 11.4mm・曳光弾の試し包 | 試18発 | cs_carton.2 #88764a #79bdf1 *tri | 960 | 2 | 浮き桟橋の定番品。11.4mm 曳光弾を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_tc:18
    cs_carton_022 | 11.4mm・曳光弾の常用箱 | 常50発 | cs_carton.17 #425262 #d4e9f7 *crab | 2660 | 2 | 渡りの船が浜へ残した。11.4mm 曳光弾を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_tc:50
    cs_carton_023 | 11.4mm・曳光弾の補給箱 | 補85発 | cs_carton.42 #5b7374 #fae59f *gear | 4510 | 3 | 月に一便の小船で届く。11.4mm 曳光弾を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_tc:85
    cs_carton_024 | 11.4mm・大筒の試し包 | 試18発 | cs_carton.8 #88764a #82d3d5 *flame | 1620 | 3 | 埠頭の仲買が押さえた品。11.4mm 競技弾「大筒」を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_mt:18
    cs_carton_025 | 11.4mm・大筒の常用箱 | 常50発 | cs_carton.26 #7e7261 #94cbc3 *band | 4490 | 3 | 入江の奥の工場で作られる。11.4mm 競技弾「大筒」を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_mt:50
    cs_carton_026 | 11.4mm・大筒の補給箱 | 補85発 | cs_carton.47 #667776 #fae59f *hex | 7630 | 3 | その昔、灯台行きの船に積まれた。11.4mm 競技弾「大筒」を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_mt:85
    cs_carton_027 | 11.4mm・徹甲弾の試し包 | 試18発 | cs_carton.7 #967f64 #96d0d4 *ship | 2130 | 4 | 木箱の内側に届け先の地図がある。11.4mm 徹甲弾を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_ap:18
    cs_carton_028 | 11.4mm・徹甲弾の常用箱 | 常50発 | cs_carton.22 #967f64 #82d3d5 *leaf | 5920 | 4 | 船の整備帳に受領の印がある。11.4mm 徹甲弾を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_ap:50
    cs_carton_029 | 11.4mm・徹甲弾の補給箱 | 補85発 | cs_carton.46 #417573 #e9ce88 *dot | 10060 | 4 | 届け先の名だけ塩で消えた。11.4mm 徹甲弾を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_ap:85
    cs_carton_02a | 9.1mm・鉛平頭弾の試し包 | 試18発 | cs_carton.13 #417573 #94cbc3 *hex | 630 | 1 | 浜の組合が数をそろえた。9.1mm 鉛平頭弾を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_tr:18
    cs_carton_02b | 9.1mm・鉛平頭弾の常用箱 | 常50発 | cs_carton.22 #477476 #d4e9f7 *paw | 1740 | 2 | 係留索の切れ端で包んであった。9.1mm 鉛平頭弾を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_tr:50
    cs_carton_02c | 9.1mm・鉛平頭弾の補給箱 | 補85発 | cs_carton.35 #967f64 #79bdf1 *bolt | 2950 | 2 | 油紙に包んで船で送る。9.1mm 鉛平頭弾を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_tr:85
    cs_carton_02d | 9.1mm・FMJ弾の試し包 | 試18発 | cs_carton.15 #406498 #79bdf1 *note | 700 | 1 | 倉の床板の下から出てきた。9.1mm FMJ弾を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_fmj:18
    cs_carton_02e | 9.1mm・FMJ弾の常用箱 | 常50発 | cs_carton.23 #417573 #96d0d4 *key | 1940 | 2 | 海辺で働く人に先に回された。9.1mm FMJ弾を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_fmj:50
    cs_carton_02f | 9.1mm・FMJ弾の補給箱 | 補85発 | cs_carton.44 #417573 #deadaf *note | 3300 | 3 | 浜の組合が数をそろえた。9.1mm FMJ弾を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_fmj:85
    cs_carton_02g | 9.1mm・強装HP弾の試し包 | 試18発 | cs_carton.13 #927053 #f59465 *maple | 1510 | 3 | 見本市でひときわ目を引いた。9.1mm 強装HP弾を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_sp:18
    cs_carton_02h | 9.1mm・強装HP弾の常用箱 | 常50発 | cs_carton.18 #835245 #deadaf *maple | 4190 | 3 | 積み荷には目印の白い糸が結ばれる。9.1mm 強装HP弾を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_sp:50
    cs_carton_02i | 9.1mm・強装HP弾の補給箱 | 補85発 | cs_carton.38 #477392 #fae59f *ring | 7110 | 3 | 小島の工場の最後の出荷品。9.1mm 強装HP弾を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_sp:85
    cs_carton_02j | 9.1mm・信号曳光弾の試し包 | 試18発 | cs_carton.13 #546551 #79bdf1 *eye | 1220 | 2 | 届け先の名だけ塩で消えた。9.1mm 信号曳光弾を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_tc:18
    cs_carton_02k | 9.1mm・信号曳光弾の常用箱 | 常50発 | cs_carton.31 #546551 #deadaf *gear | 3370 | 3 | 渡し舟で島から届く。9.1mm 信号曳光弾を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_tc:50
    cs_carton_02l | 9.1mm・信号曳光弾の補給箱 | 補85発 | cs_carton.38 #6a7180 #c1e4be *helm | 5730 | 3 | 長旅の末に浜へ届いた。9.1mm 信号曳光弾を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_tc:85
    cs_carton_02m | 9.1mm・玄の試し包 | 試18発 | cs_carton.7 #9c5549 #79bdf1 *gear | 1910 | 3 | 北向きの工房で一つずつ仕上げる。9.1mm 選別弾「玄」を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_mt:18
    cs_carton_02n | 9.1mm・玄の常用箱 | 常50発 | cs_carton.22 #546567 #e9ce88 *gear | 5310 | 3 | 桟橋の朝市に並ぶ品。9.1mm 選別弾「玄」を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_mt:50
    cs_carton_02o | 9.1mm・玄の補給箱 | 補85発 | cs_carton.37 #425262 #fca34e *leaf | 9020 | 3 | 古い作業日誌の図案を起こした。9.1mm 選別弾「玄」を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_mt:85
    cs_carton_02p | 9.1mm・徹甲弾の試し包 | 試18発 | cs_carton.13 #596985 #a5d4ad *tri | 2540 | 4 | 油紙に包んで船で送る。9.1mm 徹甲弾を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_ap:18
    cs_carton_02q | 9.1mm・徹甲弾の常用箱 | 常50発 | cs_carton.26 #477476 #e9ce88 *snow | 7040 | 4 | 大橋の下の売店が取り寄せた。9.1mm 徹甲弾を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_ap:50
    cs_carton_02r | 9.1mm・徹甲弾の補給箱 | 補85発 | cs_carton.36 #6d7b92 #eae5ba *tri | 11970 | 4 | 海霧の切れ間を縫って運び込んだ。9.1mm 徹甲弾を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_ap:85
    cs_carton_02s | 5.7mm・演習弾の試し包 | 試21発 | cs_carton.7 #935632 #a5d4ad *anchor | 820 | 1 | 港の倉で整備した。5.7mm 演習弾を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_tr:21
    cs_carton_02t | 5.7mm・演習弾の常用箱 | 常60発 | cs_carton.17 #657348 #d4e9f7 *ring | 2330 | 2 | 届け先の名だけ塩で消えた。5.7mm 演習弾を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_tr:60
    cs_carton_02u | 5.7mm・演習弾の補給箱 | 補102発 | cs_carton.39 #346b77 #eae5ba *star | 3960 | 3 | 代金は港を出た時に払う約束だった。5.7mm 演習弾を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_tr:102
    cs_carton_02v | 5.7mm・FMJ弾の試し包 | 試21発 | cs_carton.6 #655446 #fca34e *bird | 950 | 1 | 夜市にだけ荷を出す職人の品。5.7mm FMJ弾を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_fmj:21
    cs_carton_02w | 5.7mm・FMJ弾の常用箱 | 常60発 | cs_carton.28 #353b45 #79bdf1 *band | 2700 | 2 | 波打ち際の小さな店で売る。5.7mm FMJ弾を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_fmj:60
    cs_carton_02x | 5.7mm・FMJ弾の補給箱 | 補102発 | cs_carton.32 #596985 #f59465 *crab | 4580 | 3 | 海辺で働く人に先に回された。5.7mm FMJ弾を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_fmj:102
    cs_carton_02y | 5.7mm・軟頭弾の試し包 | 試21発 | cs_carton.12 #60738a #e9ce88 *drop | 1550 | 2 | 船台の職人が選んだ。5.7mm 軟頭弾を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_sp:21
    cs_carton_02z | 5.7mm・軟頭弾の常用箱 | 常60発 | cs_carton.26 #596985 #96d0d4 *bolt | 4410 | 3 | 船から船へと渡り歩いた。5.7mm 軟頭弾を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_sp:60
    cs_carton_030 | 5.7mm・軟頭弾の補給箱 | 補102発 | cs_carton.47 #6a7180 #eb886b *star | 7500 | 3 | 埠頭の修理会に出た品。5.7mm 軟頭弾を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_sp:102
    cs_carton_031 | 5.7mm・亜音速弾の試し包 | 試21発 | cs_carton.5 #667776 #d9d5fe *cat | 1680 | 3 | 船頭が代金の代わりに置いていった。5.7mm 亜音速弾を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_sub:21
    cs_carton_032 | 5.7mm・亜音速弾の常用箱 | 常60発 | cs_carton.25 #88764a #f59465 *tri | 4780 | 3 | 荷札には入港の印が二つ。5.7mm 亜音速弾を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_sub:60
    cs_carton_033 | 5.7mm・亜音速弾の補給箱 | 補102発 | cs_carton.38 #6d7b92 #82d3d5 *key | 8120 | 3 | 出荷の日に大雨が降った。5.7mm 亜音速弾を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_sub:102
    cs_carton_034 | 5.7mm・曳光弾の試し包 | 試21発 | cs_carton.4 #7c5853 #f59465 *band | 1380 | 2 | 船具屋の棚に長く置かれていた。5.7mm 曳光弾を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_tc:21
    cs_carton_035 | 5.7mm・曳光弾の常用箱 | 常60発 | cs_carton.31 #784b43 #82d3d5 *shield | 3920 | 3 | 埠頭の仲買が押さえた品。5.7mm 曳光弾を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_tc:60
    cs_carton_036 | 5.7mm・曳光弾の補給箱 | 補102発 | cs_carton.36 #927053 #f59465 *eye | 6660 | 3 | あの夜、波止場に残された一品。5.7mm 曳光弾を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_tc:102
    cs_carton_037 | 5.7mm・棘の試し包 | 試21発 | cs_carton.12 #346b77 #eae5ba *bolt | 3600 | 4 | 埠頭の修理会に出た品。5.7mm 徹甲弾「棘」を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_ap:21
    cs_carton_038 | 5.7mm・棘の常用箱 | 常60発 | cs_carton.28 #4d7569 #eae5ba *leaf | 10290 | 4 | 夜明けの船荷に紛れていた。5.7mm 徹甲弾「棘」を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_ap:60
    cs_carton_039 | 5.7mm・棘の補給箱 | 補102発 | cs_carton.33 #417573 #d4e9f7 *bolt | 17480 | 4 | 届け先の名だけ塩で消えた。5.7mm 徹甲弾「棘」を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_ap:102
    cs_carton_03a | 5.45mm・訓練弾の試し包 | 試21発 | cs_carton.0 #596985 #e5ae59 *drop | 690 | 1 | 運び手は渡し賃をこれで払った。5.45mm 訓練弾を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_tr:21
    cs_carton_03b | 5.45mm・訓練弾の常用箱 | 常60発 | cs_carton.19 #546551 #79bdf1 *key | 1960 | 2 | 届け先の名だけ塩で消えた。5.45mm 訓練弾を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_tr:60
    cs_carton_03c | 5.45mm・訓練弾の補給箱 | 補102発 | cs_carton.47 #967f64 #d9d5fe *paw | 3330 | 3 | 船の整備帳に受領の印がある。5.45mm 訓練弾を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_tr:102
    cs_carton_03d | 5.45mm・FMJ弾の試し包 | 試21発 | cs_carton.10 #406498 #e9ce88 *bolt | 780 | 1 | 旧い型を直して作った。5.45mm FMJ弾を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_fmj:21
    cs_carton_03e | 5.45mm・FMJ弾の常用箱 | 常60発 | cs_carton.19 #6e627d #e9ce88 *helm | 2210 | 2 | 故障した船の荷から回収した。5.45mm FMJ弾を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_fmj:60
    cs_carton_03f | 5.45mm・FMJ弾の補給箱 | 補102発 | cs_carton.35 #497264 #82d3d5 *sun | 3750 | 3 | 船の道具部屋で手入れされていた。5.45mm FMJ弾を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_fmj:102
    cs_carton_03g | 5.45mm・軟頭弾の試し包 | 試21発 | cs_carton.8 #346b77 #a5d4ad *key | 1420 | 2 | 見本市でひときわ目を引いた。5.45mm 軟頭弾を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_sp:21
    cs_carton_03h | 5.45mm・軟頭弾の常用箱 | 常60発 | cs_carton.28 #477476 #d4e9f7 *drop | 4040 | 3 | 川を下って浜へ届く。5.45mm 軟頭弾を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_sp:60
    cs_carton_03i | 5.45mm・軟頭弾の補給箱 | 補102発 | cs_carton.40 #6e627d #e5ae59 *helm | 6870 | 3 | 潮が引いた時だけ開く工房から来た。5.45mm 軟頭弾を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_sp:102
    cs_carton_03j | 5.45mm・静音弾の試し包 | 試21発 | cs_carton.4 #497264 #d4e9f7 *dot | 1500 | 3 | 波打ち際の小さな店で売る。5.45mm 静音弾を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_sub:21
    cs_carton_03k | 5.45mm・静音弾の常用箱 | 常60発 | cs_carton.25 #5a704e #e9ce88 *shield | 4290 | 3 | 港の倉で整備した。5.45mm 静音弾を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_sub:60
    cs_carton_03l | 5.45mm・静音弾の補給箱 | 補102発 | cs_carton.47 #927053 #e5ae59 *dot | 7290 | 3 | 見本市でひときわ目を引いた。5.45mm 静音弾を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_sub:102
    cs_carton_03m | 5.45mm・曳光弾の試し包 | 試21発 | cs_carton.7 #967f64 #fca34e *mount | 1120 | 2 | 船から船へと渡り歩いた。5.45mm 曳光弾を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_tc:21
    cs_carton_03n | 5.45mm・曳光弾の常用箱 | 常60発 | cs_carton.25 #4d7569 #82d3d5 *star4 | 3190 | 2 | 海沿いの作業場で仕上げた。5.45mm 曳光弾を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_tc:60
    cs_carton_03o | 5.45mm・曳光弾の補給箱 | 補102発 | cs_carton.47 #497264 #eb886b *drop | 5420 | 3 | 船台の職人が選んだ。5.45mm 曳光弾を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_tc:102
    cs_carton_03p | 5.45mm・千鳥の試し包 | 試21発 | cs_carton.6 #497264 #d4e9f7 *eye | 2320 | 3 | 保管箱には小さな潮だまりの跡。5.45mm 選抜弾「千鳥」を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_mt:21
    cs_carton_03q | 5.45mm・千鳥の常用箱 | 常60発 | cs_carton.22 #a98557 #e5ae59 *shield | 6610 | 3 | 三つの島で持ち回りで作る。5.45mm 選抜弾「千鳥」を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_mt:60
    cs_carton_03r | 5.45mm・千鳥の補給箱 | 補102発 | cs_carton.43 #9c5549 #f59465 *crown | 11240 | 4 | 北向きの工房で一つずつ仕上げる。5.45mm 選抜弾「千鳥」を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_mt:102
    cs_carton_03s | 5.45mm・鉄芯弾の試し包 | 試21発 | cs_carton.15 #927053 #96d0d4 *crane | 2100 | 3 | あの夜、波止場に残された一品。5.45mm 鉄芯弾を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_ap:21
    cs_carton_03t | 5.45mm・鉄芯弾の常用箱 | 常60発 | cs_carton.17 #835245 #f59465 *helm | 6000 | 3 | 船具屋の棚に長く置かれていた。5.45mm 鉄芯弾を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_ap:60
    cs_carton_03u | 5.45mm・鉄芯弾の補給箱 | 補102発 | cs_carton.42 #967f64 #fae59f *cat | 10200 | 3 | 倉持ちの船主の特注品。5.45mm 鉄芯弾を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_ap:102
    cs_carton_03v | 5.45mm・千枚の試し包 | 試21発 | cs_carton.11 #477392 #c1e4be *shield | 4030 | 4 | その昔、灯台行きの船に積まれた。5.45mm 徹甲弾「千枚」を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_ap2:21
    cs_carton_03w | 5.45mm・千枚の常用箱 | 常60発 | cs_carton.30 #60738a #79bdf1 *dot | 11510 | 4 | 船台の職人が選んだ。5.45mm 徹甲弾「千枚」を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_ap2:60
    cs_carton_03x | 5.45mm・千枚の補給箱 | 補102発 | cs_carton.37 #6e627d #deadaf *tri | 19560 | 4 | 橋のたもとの工員が分けてくれた。5.45mm 徹甲弾「千枚」を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_ap2:102
    cs_carton_03y | 5.56mm・訓練弾の試し包 | 試21発 | cs_carton.6 #6d7b92 #82d3d5 *snow | 650 | 1 | 船具屋の棚に長く置かれていた。5.56mm 訓練弾を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_tr:21
    cs_carton_03z | 5.56mm・訓練弾の常用箱 | 常60発 | cs_carton.20 #655446 #deadaf *tri | 1840 | 2 | 桟橋で拾った品書きにも載っていた。5.56mm 訓練弾を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_tr:60
    cs_carton_040 | 5.56mm・訓練弾の補給箱 | 補102発 | cs_carton.44 #7c5853 #d9d5fe *fish | 3130 | 2 | 三つの島で持ち回りで作る。5.56mm 訓練弾を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_tr:102
    cs_carton_041 | 5.56mm・軟頭弾の試し包 | 試21発 | cs_carton.0 #835245 #94cbc3 *ring | 1550 | 2 | 月に一便の小船で届く。5.56mm 軟頭弾を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_sp:21
    cs_carton_042 | 5.56mm・軟頭弾の常用箱 | 常60発 | cs_carton.16 #967f64 #eae5ba *anchor | 4410 | 3 | 潮が引いた時だけ開く工房から来た。5.56mm 軟頭弾を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_sp:60
    cs_carton_043 | 5.56mm・軟頭弾の補給箱 | 補102発 | cs_carton.39 #6e627d #96d0d4 *drop | 7500 | 3 | 船から船へと渡り歩いた。5.56mm 軟頭弾を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_sp:102
    cs_carton_044 | 5.56mm・ざくろの試し包 | 試21発 | cs_carton.5 #546551 #c1e4be *key | 2230 | 3 | 夜番の腰袋に収まっていた。5.56mm 割裂弾「ざくろ」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_fr:21
    cs_carton_045 | 5.56mm・ざくろの常用箱 | 常60発 | cs_carton.22 #935632 #82d3d5 *drop | 6370 | 3 | 海辺で働く人に先に回された。5.56mm 割裂弾「ざくろ」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_fr:60
    cs_carton_046 | 5.56mm・ざくろの補給箱 | 補102発 | cs_carton.38 #417573 #fca34e *paw | 10830 | 4 | 夜番の腰袋に収まっていた。5.56mm 割裂弾「ざくろ」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_fr:102
    cs_carton_047 | 5.56mm・亜音速弾の試し包 | 試21発 | cs_carton.4 #477476 #e9ce88 *sun | 1760 | 3 | 代金は港を出た時に払う約束だった。5.56mm 亜音速弾を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_sub:21
    cs_carton_048 | 5.56mm・亜音速弾の常用箱 | 常60発 | cs_carton.22 #a98557 #deadaf *crown | 5020 | 3 | 保管箱には小さな潮だまりの跡。5.56mm 亜音速弾を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_sub:60
    cs_carton_049 | 5.56mm・亜音速弾の補給箱 | 補102発 | cs_carton.42 #546551 #94cbc3 *arrow | 8540 | 3 | 入江の奥の工場で作られる。5.56mm 亜音速弾を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_sub:102
    cs_carton_04a | 5.56mm・曳光弾の試し包 | 試21発 | cs_carton.7 #546567 #fca34e *hex | 1200 | 2 | 橋のたもとの工員が分けてくれた。5.56mm 曳光弾を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_tc:21
    cs_carton_04b | 5.56mm・曳光弾の常用箱 | 常60発 | cs_carton.23 #6a7180 #eae5ba *drop | 3430 | 3 | あの夜、波止場に残された一品。5.56mm 曳光弾を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_tc:60
    cs_carton_04c | 5.56mm・曳光弾の補給箱 | 補102発 | cs_carton.32 #657348 #d4e9f7 *crown | 5830 | 3 | 浜の組合が数をそろえた。5.56mm 曳光弾を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_tc:102
    cs_carton_04d | 5.56mm・夕凪の試し包 | 試21発 | cs_carton.0 #477392 #82d3d5 *snow | 2620 | 3 | 海霧の切れ間を縫って運び込んだ。5.56mm 精密弾「夕凪」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_mt:21
    cs_carton_04e | 5.56mm・夕凪の常用箱 | 常60発 | cs_carton.30 #a98557 #deadaf *sun | 7470 | 3 | その昔、灯台行きの船に積まれた。5.56mm 精密弾「夕凪」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_mt:60
    cs_carton_04f | 5.56mm・夕凪の補給箱 | 補102発 | cs_carton.46 #346b77 #e9ce88 *dot | 12700 | 4 | 桟橋の朝市に並ぶ品。5.56mm 精密弾「夕凪」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_mt:102
    cs_carton_04g | 5.56mm・金床の試し包 | 試21発 | cs_carton.9 #997050 #eb886b *mount | 6000 | 5 | 船台の職人が選んだ。5.56mm 徹甲弾「金床」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_ap2:21
    cs_carton_04h | 5.56mm・金床の常用箱 | 常60発 | cs_carton.26 #835245 #eb886b *bird | 12550 | 5 | 夜明けの船荷に紛れていた。5.56mm 徹甲弾「金床」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_ap2:60
    cs_carton_04i | 5.56mm・金床の補給箱 | 補102発 | cs_carton.32 #465c67 #94cbc3 *eye | 21330 | 5 | 川を下って浜へ届く。5.56mm 徹甲弾「金床」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_ap2:102
    cs_carton_04j | 7.62mm短・教練弾の試し包 | 試18発 | cs_carton.13 #465c67 #e9ce88 *mount | 700 | 1 | 大橋の下の売店が取り寄せた。7.62mm短 教練弾を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_tr:18
    cs_carton_04k | 7.62mm短・教練弾の常用箱 | 常50発 | cs_carton.18 #835245 #79bdf1 *star4 | 1940 | 2 | 一年越しに注文主へ届いた。7.62mm短 教練弾を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_tr:50
    cs_carton_04l | 7.62mm短・教練弾の補給箱 | 補85発 | cs_carton.39 #927053 #e5ae59 *snow | 3300 | 3 | あの夜、波止場に残された一品。7.62mm短 教練弾を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_tr:85
    cs_carton_04m | 7.62mm短・FMJ弾の試し包 | 試18発 | cs_carton.1 #6a7180 #96d0d4 *mount | 810 | 1 | 長旅の末に浜へ届いた。7.62mm短 FMJ弾を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_fmj:18
    cs_carton_04n | 7.62mm短・FMJ弾の常用箱 | 常50発 | cs_carton.19 #784b43 #d9d5fe *gear | 2250 | 2 | 埠頭の仲買が押さえた品。7.62mm短 FMJ弾を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_fmj:50
    cs_carton_04o | 7.62mm短・FMJ弾の補給箱 | 補85発 | cs_carton.45 #9c5549 #79bdf1 *sun | 3820 | 3 | 埠頭の修理会に出た品。7.62mm短 FMJ弾を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_fmj:85
    cs_carton_04p | 7.62mm短・軟頭弾の試し包 | 試18発 | cs_carton.1 #465c67 #96d0d4 *helm | 1440 | 2 | 船から船へと渡り歩いた。7.62mm短 軟頭弾を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_sp:18
    cs_carton_04q | 7.62mm短・軟頭弾の常用箱 | 常50発 | cs_carton.24 #967f64 #e9ce88 *moon | 3980 | 3 | 故障した船の荷から回収した。7.62mm短 軟頭弾を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_sp:50
    cs_carton_04r | 7.62mm短・軟頭弾の補給箱 | 補85発 | cs_carton.38 #406498 #d4e9f7 *ship | 6770 | 3 | 旧い型を直して作った。7.62mm短 軟頭弾を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_sp:85
    cs_carton_04s | 7.62mm短・亜音速弾の試し包 | 試18発 | cs_carton.4 #9c5549 #fae59f *bird | 1620 | 3 | 橋のたもとの工員が分けてくれた。7.62mm短 亜音速弾を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_sub:18
    cs_carton_04t | 7.62mm短・亜音速弾の常用箱 | 常50発 | cs_carton.29 #935632 #e5ae59 *tri | 4490 | 3 | 船の整備帳に受領の印がある。7.62mm短 亜音速弾を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_sub:50
    cs_carton_04u | 7.62mm短・亜音速弾の補給箱 | 補85発 | cs_carton.35 #a98557 #fae59f *paw | 7630 | 3 | 保管箱には小さな潮だまりの跡。7.62mm短 亜音速弾を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_sub:85
    cs_carton_04v | 7.62mm短・曳光弾の試し包 | 試18発 | cs_carton.0 #6e627d #e5ae59 *bolt | 1140 | 2 | 潮が引いた時だけ開く工房から来た。7.62mm短 曳光弾を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_tc:18
    cs_carton_04w | 7.62mm短・曳光弾の常用箱 | 常50発 | cs_carton.17 #997050 #c1e4be *tri | 3170 | 2 | 古い作業日誌の図案を起こした。7.62mm短 曳光弾を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_tc:50
    cs_carton_04x | 7.62mm短・曳光弾の補給箱 | 補85発 | cs_carton.32 #346b77 #eae5ba *crane | 5380 | 3 | 代金は港を出た時に払う約束だった。7.62mm短 曳光弾を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_tc:85
    cs_carton_04y | 7.62mm短・ブリの試し包 | 試18発 | cs_carton.8 #935632 #94cbc3 *cat | 2280 | 3 | 出港前の船へ運ぶはずの品。7.62mm短 選別弾「ブリ」を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_mt:18
    cs_carton_04z | 7.62mm短・ブリの常用箱 | 常50発 | cs_carton.30 #477476 #d9d5fe *helm | 6330 | 3 | 倉持ちの船主の特注品。7.62mm短 選別弾「ブリ」を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_mt:50
    cs_carton_050 | 7.62mm短・ブリの補給箱 | 補85発 | cs_carton.38 #546567 #deadaf *bolt | 10760 | 4 | 橋のたもとの工員が分けてくれた。7.62mm短 選別弾「ブリ」を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_mt:85
    cs_carton_051 | 7.62mm短・鉄芯弾の試し包 | 試18発 | cs_carton.6 #4d7569 #deadaf *tower | 2170 | 3 | 桟橋で拾った品書きにも載っていた。7.62mm短 鉄芯弾を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_ap:18
    cs_carton_052 | 7.62mm短・鉄芯弾の常用箱 | 常50発 | cs_carton.30 #60738a #96d0d4 *helm | 6020 | 3 | 船頭が代金の代わりに置いていった。7.62mm短 鉄芯弾を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_ap:50
    cs_carton_053 | 7.62mm短・鉄芯弾の補給箱 | 補85発 | cs_carton.37 #465c67 #eb886b *dot | 10240 | 3 | 大橋の下の売店が取り寄せた。7.62mm短 鉄芯弾を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_ap:85
    cs_carton_054 | 7.62mm短・楔の試し包 | 試18発 | cs_carton.14 #417573 #eae5ba *tri | 3950 | 4 | 港の倉で整備した。7.62mm短 徹甲弾「楔」を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_ap2:18
    cs_carton_055 | 7.62mm短・楔の常用箱 | 常50発 | cs_carton.20 #5b7374 #d4e9f7 *band | 10970 | 4 | 月に一便の小船で届く。7.62mm短 徹甲弾「楔」を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_ap2:50
    cs_carton_056 | 7.62mm短・楔の補給箱 | 補85発 | cs_carton.32 #417573 #94cbc3 *maple | 18650 | 4 | 出港前の船へ運ぶはずの品。7.62mm短 徹甲弾「楔」を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_ap2:85
    cs_carton_057 | 6.8mm・FMJ弾の試し包 | 試18発 | cs_carton.3 #9c5549 #eb886b *ship | 1220 | 2 | 川を下って浜へ届く。6.8mm FMJ弾を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_fmj:18
    cs_carton_058 | 6.8mm・FMJ弾の常用箱 | 常50発 | cs_carton.16 #477476 #c1e4be *flame | 3370 | 3 | 橋のたもとの工員が分けてくれた。6.8mm FMJ弾を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_fmj:50
    cs_carton_059 | 6.8mm・FMJ弾の補給箱 | 補85発 | cs_carton.33 #6d7b92 #eb886b *crane | 5730 | 3 | 夜明けの船荷に紛れていた。6.8mm FMJ弾を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_fmj:85
    cs_carton_05a | 6.8mm・狩猟弾の試し包 | 試18発 | cs_carton.1 #717667 #d9d5fe *dot | 2170 | 2 | 埠頭の仲買が押さえた品。6.8mm 狩猟弾を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_sp:18
    cs_carton_05b | 6.8mm・狩猟弾の常用箱 | 常50発 | cs_carton.18 #5b7374 #deadaf *quarter | 6020 | 3 | 沖合の船団から届いた。6.8mm 狩猟弾を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_sp:50
    cs_carton_05c | 6.8mm・狩猟弾の補給箱 | 補85発 | cs_carton.39 #717667 #eae5ba *eye | 10240 | 3 | 船の道具部屋で手入れされていた。6.8mm 狩猟弾を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_sp:85
    cs_carton_05d | 6.8mm・重頭静音弾の試し包 | 試18発 | cs_carton.2 #346b77 #a5d4ad *bird | 2320 | 3 | 見本市でひときわ目を引いた。6.8mm 重頭静音弾を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_sub:18
    cs_carton_05e | 6.8mm・重頭静音弾の常用箱 | 常50発 | cs_carton.17 #685b65 #d4e9f7 *sun | 6430 | 3 | 旧い型を直して作った。6.8mm 重頭静音弾を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_sub:50
    cs_carton_05f | 6.8mm・重頭静音弾の補給箱 | 補85発 | cs_carton.45 #657348 #a5d4ad *mount | 10930 | 4 | 油紙に包んで船で送る。6.8mm 重頭静音弾を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_sub:85
    cs_carton_05g | 6.8mm・曳光弾の試し包 | 試18発 | cs_carton.3 #935632 #e9ce88 *band | 1770 | 2 | 港の倉で整備した。6.8mm 曳光弾を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_tc:18
    cs_carton_05h | 6.8mm・曳光弾の常用箱 | 常50発 | cs_carton.21 #353b45 #e9ce88 *hex | 4900 | 3 | 保管箱には小さな潮だまりの跡。6.8mm 曳光弾を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_tc:50
    cs_carton_05i | 6.8mm・曳光弾の補給箱 | 補85発 | cs_carton.45 #667776 #d9d5fe *arrow | 8330 | 3 | 船頭が代金の代わりに置いていった。6.8mm 曳光弾を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_tc:85
    cs_carton_05j | 6.8mm・沖の試し包 | 試18発 | cs_carton.0 #4d7569 #d4e9f7 *ship | 3270 | 3 | 沖合の船団から届いた。6.8mm 長距離弾「沖」を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_mt:18
    cs_carton_05k | 6.8mm・沖の常用箱 | 常50発 | cs_carton.22 #655446 #fae59f *star | 9080 | 3 | 桟橋で拾った品書きにも載っていた。6.8mm 長距離弾「沖」を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_mt:50
    cs_carton_05l | 6.8mm・沖の補給箱 | 補85発 | cs_carton.44 #425262 #fae59f *star4 | 15440 | 4 | 夜番の腰袋に収まっていた。6.8mm 長距離弾「沖」を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_mt:85
    cs_carton_05m | 6.8mm・鋼芯弾の試し包 | 試18発 | cs_carton.9 #784b43 #f59465 *flame | 3090 | 3 | 港の決める検査を通った品。6.8mm 鋼芯弾を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_ap:18
    cs_carton_05n | 6.8mm・鋼芯弾の常用箱 | 常50発 | cs_carton.21 #596985 #96d0d4 *shield | 8570 | 3 | 船から船へと渡り歩いた。6.8mm 鋼芯弾を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_ap:50
    cs_carton_05o | 6.8mm・鋼芯弾の補給箱 | 補85発 | cs_carton.45 #a98557 #d4e9f7 *flower | 14570 | 4 | 新しい包み紙の端に潮の跡。6.8mm 鋼芯弾を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_ap:85
    cs_carton_05p | 6.8mm・槍の試し包 | 試18発 | cs_carton.0 #7c5853 #a5d4ad *flame | 6000 | 5 | 船具屋の棚に長く置かれていた。6.8mm 徹甲弾「槍」を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_ap2:18
    cs_carton_05q | 6.8mm・槍の常用箱 | 常50発 | cs_carton.29 #9c5549 #d4e9f7 *note | 14790 | 5 | 係留索の切れ端で包んであった。6.8mm 徹甲弾「槍」を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_ap2:50
    cs_carton_05r | 6.8mm・槍の補給箱 | 補85発 | cs_carton.42 #406498 #eb886b *sun | 25150 | 5 | 旧い型を直して作った。6.8mm 徹甲弾「槍」を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_ap2:85
    cs_carton_05s | 7.62mm・演習弾の試し包 | 試14発 | cs_carton.0 #6e627d #82d3d5 *crab | 720 | 1 | 潮が引いた時だけ開く工房から来た。7.62mm 演習弾を14発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a762_tr:14
    cs_carton_05t | 7.62mm・演習弾の常用箱 | 常40発 | cs_carton.16 #6e627d #c1e4be *mount | 2040 | 2 | 船から船へと渡り歩いた。7.62mm 演習弾を40発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a762_tr:40
    cs_carton_05u | 7.62mm・演習弾の補給箱 | 補68発 | cs_carton.32 #784b43 #82d3d5 *flame | 3470 | 3 | 荷札には入港の印が二つ。7.62mm 演習弾を68発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a762_tr:68
    cs_carton_05v | 7.62mm・旧式余剰弾の試し包 | 試14発 | cs_carton.2 #546567 #a5d4ad *bolt | 720 | 1 | 代金は港を出た時に払う約束だった。7.62mm 旧式余剰弾を14発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a762_old:14
    cs_carton_05w | 7.62mm・旧式余剰弾の常用箱 | 常40発 | cs_carton.28 #667776 #c1e4be *leaf | 2040 | 2 | 波をかぶる職場からの注文品。7.62mm 旧式余剰弾を40発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a762_old:40
    cs_carton_05x | 7.62mm・旧式余剰弾の補給箱 | 補68発 | cs_carton.36 #967f64 #fca34e *helm | 3470 | 3 | 船から船へと渡り歩いた。7.62mm 旧式余剰弾を68発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a762_old:68
    cs_carton_05y | 7.62mm・軟頭弾の試し包 | 試14発 | cs_carton.3 #9c5549 #a5d4ad *bird | 1600 | 2 | 埠頭の修理会に出た品。7.62mm 軟頭弾を14発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a762_sp:14
    cs_carton_05z | 7.62mm・軟頭弾の常用箱 | 常40発 | cs_carton.23 #6e627d #fae59f *flower | 4570 | 3 | 橋のたもとの工員が分けてくれた。7.62mm 軟頭弾を40発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a762_sp:40
    cs_carton_060 | 7.62mm・軟頭弾の補給箱 | 補68発 | cs_carton.42 #88764a #96d0d4 *gear | 7770 | 3 | 古い作業日誌の図案を起こした。7.62mm 軟頭弾を68発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a762_sp:68
    cs_carton_061 | 7.62mm・亜音速弾の試し包 | 試14発 | cs_carton.1 #6d7b92 #96d0d4 *eye | 1830 | 3 | 海霧の切れ間を縫って運び込んだ。7.62mm 亜音速弾を14発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a762_sub:14
    cs_carton_062 | 7.62mm・亜音速弾の常用箱 | 常40発 | cs_carton.21 #5b7374 #fca34e *fish | 5230 | 3 | 桟橋で拾った品書きにも載っていた。7.62mm 亜音速弾を40発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a762_sub:40
    cs_carton_063 | 7.62mm・亜音速弾の補給箱 | 補68発 | cs_carton.45 #425262 #96d0d4 *cat | 8880 | 3 | 引き揚げ船の整備班に好まれた。7.62mm 亜音速弾を68発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a762_sub:68
    cs_carton_064 | 7.62mm・曳光弾の試し包 | 試14発 | cs_carton.9 #887158 #fae59f *crane | 1180 | 2 | 沖合の船団から届いた。7.62mm 曳光弾を14発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a762_tc:14
    cs_carton_065 | 7.62mm・曳光弾の常用箱 | 常40発 | cs_carton.24 #546551 #79bdf1 *fish | 3350 | 3 | 届け先の名だけ塩で消えた。7.62mm 曳光弾を40発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a762_tc:40
    cs_carton_066 | 7.62mm・曳光弾の補給箱 | 補68発 | cs_carton.41 #717667 #94cbc3 *bird | 5690 | 3 | 波打ち際の小さな店で売る。7.62mm 曳光弾を68発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a762_tc:68
    cs_carton_067 | 7.62mm・一文字の試し包 | 試14発 | cs_carton.11 #7e7261 #d4e9f7 *hex | 2830 | 4 | 浜の組合が数をそろえた。7.62mm 狙撃弾「一文字」を14発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a762_mt:14
    cs_carton_068 | 7.62mm・一文字の常用箱 | 常40発 | cs_carton.16 #935632 #eae5ba *flower | 8080 | 4 | 箱に出荷の日だけを打った。7.62mm 狙撃弾「一文字」を40発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a762_mt:40
    cs_carton_069 | 7.62mm・一文字の補給箱 | 補68発 | cs_carton.42 #6a7180 #96d0d4 *dot | 13740 | 4 | 油染みの荷札が古さを語る。7.62mm 狙撃弾「一文字」を68発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a762_mt:68
    cs_carton_06a | 7.62mm・穿孔の試し包 | 試14発 | cs_carton.15 #7e7261 #e5ae59 *ship | 6000 | 5 | 引き揚げ船の整備班に好まれた。7.62mm 徹甲弾「穿孔」を14発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a762_ap2:14
    cs_carton_06b | 7.62mm・穿孔の常用箱 | 常40発 | cs_carton.24 #997050 #82d3d5 *note | 13060 | 5 | 船の道具部屋で手入れされていた。7.62mm 徹甲弾「穿孔」を40発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a762_ap2:40
    cs_carton_06c | 7.62mm・穿孔の補給箱 | 補68発 | cs_carton.35 #596985 #e5ae59 *tri | 22200 | 5 | 船の整備帳に受領の印がある。7.62mm 徹甲弾「穿孔」を68発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a762_ap2:68
    cs_carton_06d | 8.6mm・FMJ弾の試し包 | 試7発 | cs_carton.1 #784b43 #82d3d5 *shield | 1930 | 2 | 船の道具部屋で手入れされていた。8.6mm FMJ弾を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_fmj:7
    cs_carton_06e | 8.6mm・FMJ弾の常用箱 | 常20発 | cs_carton.17 #6a7180 #fae59f *gear | 5510 | 3 | 桟橋で拾った品書きにも載っていた。8.6mm FMJ弾を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_fmj:20
    cs_carton_06f | 8.6mm・FMJ弾の補給箱 | 補34発 | cs_carton.37 #406498 #94cbc3 *ring | 9370 | 3 | 旧い型を直して作った。8.6mm FMJ弾を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_fmj:34
    cs_carton_06g | 8.6mm・大物猟弾の試し包 | 試7発 | cs_carton.12 #887158 #c1e4be *hex | 3000 | 3 | 長旅の末に浜へ届いた。8.6mm 大物猟弾を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_sp:7
    cs_carton_06h | 8.6mm・大物猟弾の常用箱 | 常20発 | cs_carton.31 #417573 #e9ce88 *bolt | 8570 | 3 | 届け先の名だけ塩で消えた。8.6mm 大物猟弾を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_sp:20
    cs_carton_06i | 8.6mm・大物猟弾の補給箱 | 補34発 | cs_carton.39 #7e7261 #f59465 *eye | 14570 | 4 | 埠頭の仲買が押さえた品。8.6mm 大物猟弾を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_sp:34
    cs_carton_06j | 8.6mm・亜音速弾の試し包 | 試7発 | cs_carton.12 #5b7374 #e9ce88 *crab | 3290 | 3 | 一年越しに注文主へ届いた。8.6mm 亜音速弾を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_sub:7
    cs_carton_06k | 8.6mm・亜音速弾の常用箱 | 常20発 | cs_carton.23 #9c5549 #a5d4ad *paw | 9390 | 3 | 代金は港を出た時に払う約束だった。8.6mm 亜音速弾を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_sub:20
    cs_carton_06l | 8.6mm・亜音速弾の補給箱 | 補34発 | cs_carton.32 #655446 #deadaf *tri | 15960 | 4 | 桟橋で拾った品書きにも載っていた。8.6mm 亜音速弾を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_sub:34
    cs_carton_06m | 8.6mm・彼岸の試し包 | 試7発 | cs_carton.14 #667776 #c1e4be *band | 4860 | 4 | その昔、灯台行きの船に積まれた。8.6mm 遠射弾「彼岸」を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_mt:7
    cs_carton_06n | 8.6mm・彼岸の常用箱 | 常20発 | cs_carton.18 #655446 #fca34e *note | 13880 | 4 | 長旅の末に浜へ届いた。8.6mm 遠射弾「彼岸」を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_mt:20
    cs_carton_06o | 8.6mm・彼岸の補給箱 | 補34発 | cs_carton.36 #9c5549 #fae59f *sun | 23590 | 4 | 橋のたもとの工員が分けてくれた。8.6mm 遠射弾「彼岸」を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_mt:34
    cs_carton_06p | 8.6mm・錨の試し包 | 試7発 | cs_carton.10 #346b77 #79bdf1 *ship | 6290 | 5 | 北向きの工房で一つずつ仕上げる。8.6mm 徹甲弾「錨」を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_ap:7
    cs_carton_06q | 8.6mm・錨の常用箱 | 常20発 | cs_carton.26 #477392 #eae5ba *tower | 17960 | 5 | 船具屋の棚に長く置かれていた。8.6mm 徹甲弾「錨」を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_ap:20
    cs_carton_06r | 8.6mm・錨の補給箱 | 補34発 | cs_carton.35 #406498 #82d3d5 *helm | 30520 | 5 | 三つの島で持ち回りで作る。8.6mm 徹甲弾「錨」を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_ap:34
    cs_carton_06s | 12.7mm・FMJ弾の試し包 | 試4発 | cs_carton.9 #835245 #deadaf *fish | 2530 | 3 | 月に一便の小船で届く。12.7mm FMJ弾を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_fmj:4
    cs_carton_06t | 12.7mm・FMJ弾の常用箱 | 常10発 | cs_carton.27 #927053 #d9d5fe *leaf | 6330 | 3 | 夜市にだけ荷を出す職人の品。12.7mm FMJ弾を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_fmj:10
    cs_carton_06u | 12.7mm・FMJ弾の補給箱 | 補17発 | cs_carton.35 #a98557 #82d3d5 *bird | 10760 | 4 | 波をかぶる職場からの注文品。12.7mm FMJ弾を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_fmj:17
    cs_carton_06v | 12.7mm・漁火の試し包 | 試4発 | cs_carton.8 #406498 #f59465 *snow | 4000 | 4 | 夜明けの船荷に紛れていた。12.7mm 火花弾「漁火」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_sp:4
    cs_carton_06w | 12.7mm・漁火の常用箱 | 常10発 | cs_carton.20 #997050 #94cbc3 *dot | 10000 | 4 | 船台の職人が選んだ。12.7mm 火花弾「漁火」を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_sp:10
    cs_carton_06x | 12.7mm・漁火の補給箱 | 補17発 | cs_carton.42 #425262 #c1e4be *maple | 17000 | 4 | 渡し舟で島から届く。12.7mm 火花弾「漁火」を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_sp:17
    cs_carton_06y | 12.7mm・水平線の試し包 | 試4発 | cs_carton.13 #784b43 #96d0d4 *tri | 5510 | 4 | 埠頭の仲買が押さえた品。12.7mm 精密弾「水平線」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_mt:4
    cs_carton_06z | 12.7mm・水平線の常用箱 | 常10発 | cs_carton.16 #497264 #96d0d4 *tower | 13770 | 4 | 荷札には入港の印が二つ。12.7mm 精密弾「水平線」を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_mt:10
    cs_carton_070 | 12.7mm・水平線の補給箱 | 補17発 | cs_carton.42 #967f64 #fca34e *mount | 23410 | 4 | 倉持ちの船主の特注品。12.7mm 精密弾「水平線」を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_mt:17
    cs_carton_071 | 12.7mm・砕氷の試し包 | 試4発 | cs_carton.10 #4d7569 #96d0d4 *arrow | 7270 | 5 | 海沿いの作業場で仕上げた。12.7mm 徹甲弾「砕氷」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_ap:4
    cs_carton_072 | 12.7mm・砕氷の常用箱 | 常10発 | cs_carton.29 #5a704e #e5ae59 *snow | 18160 | 5 | 海辺で働く人に先に回された。12.7mm 徹甲弾「砕氷」を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_ap:10
    cs_carton_073 | 12.7mm・砕氷の補給箱 | 補17発 | cs_carton.32 #546551 #fca34e *band | 30870 | 5 | 古い作業日誌の図案を起こした。12.7mm 徹甲弾「砕氷」を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_ap:17
    cs_carton_074 | 12ga・7号散弾の試し包 | 試8発 | cs_carton.7 #967f64 #eb886b *flame | 170 | 1 | 故障した船の荷から回収した。12ga 7号散弾を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_tr:8
    cs_carton_075 | 12ga・7号散弾の常用箱 | 常24発 | cs_carton.30 #7e7261 #fae59f *star | 490 | 1 | 渡し舟で島から届く。12ga 7号散弾を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_tr:24
    cs_carton_076 | 12ga・7号散弾の補給箱 | 補41発 | cs_carton.32 #657348 #eb886b *fish | 840 | 1 | 出港前の船へ運ぶはずの品。12ga 7号散弾を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_tr:41
    cs_carton_077 | 12ga・大粒散弾の試し包 | 試8発 | cs_carton.8 #60738a #f59465 *flower | 480 | 2 | 船の道具部屋で手入れされていた。12ga 大粒散弾を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_big:8
    cs_carton_078 | 12ga・大粒散弾の常用箱 | 常24発 | cs_carton.20 #784b43 #eae5ba *eye | 1420 | 2 | 浮き桟橋の定番品。12ga 大粒散弾を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_big:24
    cs_carton_079 | 12ga・大粒散弾の補給箱 | 補41発 | cs_carton.32 #a98557 #d4e9f7 *bars | 2430 | 2 | 新しい包み紙の端に潮の跡。12ga 大粒散弾を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_big:41
    cs_carton_07a | 12ga・弱装散弾の試し包 | 試8発 | cs_carton.11 #667776 #d4e9f7 *sun | 380 | 2 | 新しい包み紙の端に潮の跡。12ga 弱装散弾を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_sub:8
    cs_carton_07b | 12ga・弱装散弾の常用箱 | 常24発 | cs_carton.26 #425262 #e9ce88 *anchor | 1130 | 2 | 入江の奥の工場で作られる。12ga 弱装散弾を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_sub:24
    cs_carton_07c | 12ga・弱装散弾の補給箱 | 補41発 | cs_carton.43 #88764a #c1e4be *shield | 1930 | 2 | 夜番の腰袋に収まっていた。12ga 弱装散弾を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_sub:41
    cs_carton_07d | 12ga・荒波の試し包 | 試8発 | cs_carton.3 #6d7b92 #e9ce88 *mount | 690 | 3 | 旧い型を直して作った。12ga 強装散弾「荒波」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_mag:8
    cs_carton_07e | 12ga・荒波の常用箱 | 常24発 | cs_carton.16 #546567 #d4e9f7 *crab | 2060 | 3 | 橋のたもとの工員が分けてくれた。12ga 強装散弾「荒波」を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_mag:24
    cs_carton_07f | 12ga・荒波の補給箱 | 補41発 | cs_carton.41 #685b65 #fae59f *note | 3520 | 3 | 積み荷には目印の白い糸が結ばれる。12ga 強装散弾「荒波」を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_mag:41
    cs_carton_07g | 12ga・針千本の試し包 | 試8発 | cs_carton.13 #7e7261 #c1e4be *ring | 1350 | 4 | 渡し舟で島から届く。12ga 矢弾「針千本」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_dart:8
    cs_carton_07h | 12ga・針千本の常用箱 | 常24発 | cs_carton.25 #784b43 #79bdf1 *ring | 4040 | 4 | 港の決める検査を通った品。12ga 矢弾「針千本」を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_dart:24
    cs_carton_07i | 12ga・針千本の補給箱 | 補41発 | cs_carton.41 #497264 #eb886b *maple | 6910 | 4 | 波打ち際の小さな店で売る。12ga 矢弾「針千本」を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_dart:41
    cs_carton_07j | 12ga・ゴム弾の試し包 | 試8発 | cs_carton.2 #546551 #96d0d4 *leaf | 220 | 1 | 古い作業日誌の図案を起こした。12ga ゴム弾を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_rub:8
    cs_carton_07k | 12ga・ゴム弾の常用箱 | 常24発 | cs_carton.25 #6e627d #fae59f *dot | 640 | 1 | 倉持ちの船主の特注品。12ga ゴム弾を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_rub:24
    cs_carton_07l | 12ga・ゴム弾の補給箱 | 補41発 | cs_carton.46 #935632 #79bdf1 *flame | 1090 | 2 | 油紙に包んで船で送る。12ga ゴム弾を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_rub:41
    cs_carton_07m | 12ga・軟鉛スラッグの試し包 | 試8発 | cs_carton.13 #657348 #79bdf1 *wave | 640 | 2 | 港の倉で整備した。12ga 軟鉛スラッグを8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_sp:8
    cs_carton_07n | 12ga・軟鉛スラッグの常用箱 | 常24発 | cs_carton.30 #88764a #94cbc3 *quarter | 1910 | 2 | 渡りの船が浜へ残した。12ga 軟鉛スラッグを24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_sp:24
    cs_carton_07o | 12ga・軟鉛スラッグの補給箱 | 補41発 | cs_carton.47 #4d7569 #e9ce88 *crane | 3270 | 2 | 月に一便の小船で届く。12ga 軟鉛スラッグを41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_sp:41
    cs_carton_07p | 12ga・飛魚の試し包 | 試8発 | cs_carton.7 #477476 #eae5ba *tower | 1050 | 3 | 埠頭の修理会に出た品。12ga 有翼弾「飛魚」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_mt:8
    cs_carton_07q | 12ga・飛魚の常用箱 | 常24発 | cs_carton.28 #935632 #79bdf1 *key | 3140 | 3 | 油紙に包んで船で送る。12ga 有翼弾「飛魚」を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_mt:24
    cs_carton_07r | 12ga・飛魚の補給箱 | 補41発 | cs_carton.45 #9c5549 #eb886b *gear | 5360 | 3 | 代金は港を出た時に払う約束だった。12ga 有翼弾「飛魚」を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_mt:41
    cs_carton_07s | 12ga・鋼杭弾の試し包 | 試8発 | cs_carton.13 #7c5853 #82d3d5 *cat | 1540 | 4 | 出荷の日に大雨が降った。12ga 鋼杭弾を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_ap:8
    cs_carton_07t | 12ga・鋼杭弾の常用箱 | 常24発 | cs_carton.24 #596985 #d9d5fe *star4 | 4610 | 4 | 船から船へと渡り歩いた。12ga 鋼杭弾を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12_ap:24
    cs_carton_07u | 12ga・鋼杭弾の補給箱 | 補41発 | cs_carton.43 #406498 #d9d5fe *flower | 7870 | 4 | 三つの島で持ち回りで作る。12ga 鋼杭弾を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12_ap:41
    cs_carton_07v | 20ga・小鳥撃ち弾の試し包 | 試11発 | cs_carton.7 #425262 #96d0d4 *helm | 180 | 1 | 夜番の腰袋に収まっていた。20ga 小鳥撃ち弾を11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20_tr:11
    cs_carton_07w | 20ga・小鳥撃ち弾の常用箱 | 常30発 | cs_carton.22 #5b7374 #94cbc3 *ship | 490 | 1 | 積み荷には目印の白い糸が結ばれる。20ga 小鳥撃ち弾を30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20_tr:30
    cs_carton_07x | 20ga・小鳥撃ち弾の補給箱 | 補51発 | cs_carton.37 #927053 #96d0d4 *star4 | 840 | 1 | 油染みの荷札が古さを語る。20ga 小鳥撃ち弾を51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20_tr:51
    cs_carton_07y | 20ga・鹿撃ち散弾の試し包 | 試11発 | cs_carton.0 #353b45 #79bdf1 *star4 | 270 | 1 | 波打ち際の小さな店で売る。20ga バックショットを11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20_buck:11
    cs_carton_07z | 20ga・鹿撃ち散弾の常用箱 | 常30発 | cs_carton.24 #5b7374 #f59465 *gear | 740 | 1 | 海沿いの作業場で仕上げた。20ga バックショットを30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20_buck:30
    cs_carton_080 | 20ga・鹿撃ち散弾の補給箱 | 補51発 | cs_carton.34 #887158 #82d3d5 *ship | 1250 | 2 | 北向きの工房で一つずつ仕上げる。20ga バックショットを51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20_buck:51
    cs_carton_081 | 20ga・松葉の試し包 | 試11発 | cs_carton.6 #406498 #e5ae59 *star4 | 1310 | 4 | 海霧の切れ間を縫って運び込んだ。20ga 矢弾「松葉」を11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20_dart:11
    cs_carton_082 | 20ga・松葉の常用箱 | 常30発 | cs_carton.28 #9c5549 #79bdf1 *cat | 3550 | 4 | 代金は港を出た時に払う約束だった。20ga 矢弾「松葉」を30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20_dart:30
    cs_carton_083 | 20ga・松葉の補給箱 | 補51発 | cs_carton.46 #346b77 #a5d4ad *flower | 6040 | 4 | 見本市でひときわ目を引いた。20ga 矢弾「松葉」を51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20_dart:51
    cs_carton_084 | 20ga・ゴム弾の試し包 | 試11発 | cs_carton.12 #4d7569 #e9ce88 *bolt | 250 | 1 | 旧い型を直して作った。20ga ゴム弾を11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20_rub:11
    cs_carton_085 | 20ga・ゴム弾の常用箱 | 常30発 | cs_carton.20 #406498 #deadaf *arrow | 680 | 1 | その昔、灯台行きの船に積まれた。20ga ゴム弾を30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20_rub:30
    cs_carton_086 | 20ga・ゴム弾の補給箱 | 補51発 | cs_carton.45 #685b65 #fae59f *note | 1150 | 2 | 月に一便の小船で届く。20ga ゴム弾を51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20_rub:51
    cs_carton_087 | 20ga・スラッグの試し包 | 試11発 | cs_carton.12 #546567 #d4e9f7 *band | 520 | 2 | 川を下って浜へ届く。20ga スラッグを11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20_slug:11
    cs_carton_088 | 20ga・スラッグの常用箱 | 常30発 | cs_carton.21 #60738a #82d3d5 *quarter | 1410 | 2 | 船の道具部屋で手入れされていた。20ga スラッグを30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20_slug:30
    cs_carton_089 | 20ga・スラッグの補給箱 | 補51発 | cs_carton.40 #667776 #f59465 *crane | 2400 | 2 | 海霧の切れ間を縫って運び込んだ。20ga スラッグを51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20_slug:51
    cs_carton_08a | 20ga・競技スラッグの試し包 | 試11発 | cs_carton.9 #717667 #f59465 *crown | 1040 | 3 | 埠頭の仲買が押さえた品。20ga 競技スラッグを11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20_mt:11
    cs_carton_08b | 20ga・競技スラッグの常用箱 | 常30発 | cs_carton.16 #596985 #96d0d4 *maple | 2820 | 3 | 海辺で働く人に先に回された。20ga 競技スラッグを30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20_mt:30
    cs_carton_08c | 20ga・競技スラッグの補給箱 | 補51発 | cs_carton.41 #784b43 #79bdf1 *tower | 4790 | 3 | 船台の職人が選んだ。20ga 競技スラッグを51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20_mt:51
    cs_carton_08d | 20ga・鋼芯スラッグの試し包 | 試11発 | cs_carton.12 #a98557 #d9d5fe *crane | 1440 | 4 | 三つの島で持ち回りで作る。20ga 鋼芯スラッグを11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20_ap:11
    cs_carton_08e | 20ga・鋼芯スラッグの常用箱 | 常30発 | cs_carton.22 #7e7261 #f59465 *arrow | 3920 | 4 | 埠頭の仲買が押さえた品。20ga 鋼芯スラッグを30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20_ap:30
    cs_carton_08f | 20ga・鋼芯スラッグの補給箱 | 補51発 | cs_carton.47 #667776 #c1e4be *flame | 6660 | 4 | 船頭が代金の代わりに置いていった。20ga 鋼芯スラッグを51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20_ap:51
    cs_carton_08g | 5.6mm・淡雪の試し包 | 試31発 | cs_carton.11 #717667 #a5d4ad *eye | 260 | 1 | 船台の職人が選んだ。5.6mm 弾「淡雪」を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_shore:31
    cs_carton_08h | 5.6mm・淡雪の常用箱 | 常90発 | cs_carton.19 #6e627d #79bdf1 *star4 | 740 | 1 | 箱に出荷の日だけを打った。5.6mm 弾「淡雪」を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_shore:90
    cs_carton_08i | 5.6mm・淡雪の補給箱 | 補153発 | cs_carton.44 #406498 #96d0d4 *crab | 1250 | 2 | 海霧の切れ間を縫って運び込んだ。5.6mm 弾「淡雪」を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_shore:153
    cs_carton_08j | 5.6mm・藻場の試し包 | 試31発 | cs_carton.8 #477476 #94cbc3 *snow | 420 | 2 | 故障した船の荷から回収した。5.6mm 弾「藻場」を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_sail:31
    cs_carton_08k | 5.6mm・藻場の常用箱 | 常90発 | cs_carton.20 #546567 #fae59f *star4 | 1200 | 2 | 桟橋の朝市に並ぶ品。5.6mm 弾「藻場」を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_sail:90
    cs_carton_08l | 5.6mm・藻場の補給箱 | 補153発 | cs_carton.45 #997050 #96d0d4 *mount | 2030 | 2 | 引き揚げ船の整備班に好まれた。5.6mm 弾「藻場」を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_sail:153
    cs_carton_08m | 5.6mm・朝露の試し包 | 試31発 | cs_carton.15 #835245 #e9ce88 *ship | 610 | 3 | 一年越しに注文主へ届いた。5.6mm 弾「朝露」を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_cove:31
    cs_carton_08n | 5.6mm・朝露の常用箱 | 常90発 | cs_carton.31 #927053 #96d0d4 *leaf | 1750 | 3 | 夜市にだけ荷を出す職人の品。5.6mm 弾「朝露」を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_cove:90
    cs_carton_08o | 5.6mm・朝露の補給箱 | 補153発 | cs_carton.44 #353b45 #96d0d4 *wave | 2970 | 3 | 波をかぶる職場からの注文品。5.6mm 弾「朝露」を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_cove:153
    cs_carton_08p | 5.6mm・砂粒の試し包 | 試31発 | cs_carton.8 #465c67 #d9d5fe *shield | 1200 | 4 | 運び手は渡し賃をこれで払った。5.6mm 弾「砂粒」を31発。拠点で開ける。 | cat=hard kg=0.17 1x1 parcel=a22_offing:31
    cs_carton_08q | 5.6mm・砂粒の常用箱 | 常90発 | cs_carton.17 #7e7261 #deadaf *bars | 2580 | 4 | 渡し舟で島から届く。5.6mm 弾「砂粒」を90発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a22_offing:90
    cs_carton_08r | 5.6mm・砂粒の補給箱 | 補153発 | cs_carton.41 #927053 #e5ae59 *maple | 4370 | 4 | あの夜、波止場に残された一品。5.6mm 弾「砂粒」を153発。拠点で開ける。 | cat=hard kg=0.6 2x1 parcel=a22_offing:153
    cs_carton_08s | 9mm・凪足の試し包 | 試21発 | cs_carton.2 #406498 #79bdf1 *fish | 370 | 1 | 夜明けの船荷に紛れていた。9mm 弾「凪足」を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9mm_shore:21
    cs_carton_08t | 9mm・凪足の常用箱 | 常60発 | cs_carton.16 #465c67 #94cbc3 *crab | 1050 | 2 | 故障した船の荷から回収した。9mm 弾「凪足」を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9mm_shore:60
    cs_carton_08u | 9mm・凪足の補給箱 | 補102発 | cs_carton.36 #4d7569 #fae59f *sun | 1770 | 2 | 積み荷には目印の白い糸が結ばれる。9mm 弾「凪足」を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9mm_shore:102
    cs_carton_08v | 9mm・白帯の試し包 | 試21発 | cs_carton.0 #353b45 #c1e4be *anchor | 750 | 2 | 小島の工場の最後の出荷品。9mm 弾「白帯」を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9mm_sail:21
    cs_carton_08w | 9mm・白帯の常用箱 | 常60発 | cs_carton.28 #997050 #79bdf1 *bird | 2150 | 2 | 浮き桟橋の定番品。9mm 弾「白帯」を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9mm_sail:60
    cs_carton_08x | 9mm・白帯の補給箱 | 補102発 | cs_carton.40 #546551 #fae59f *dot | 3650 | 3 | 入江の奥の工場で作られる。9mm 弾「白帯」を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9mm_sail:102
    cs_carton_08y | 9mm・砂嘴の試し包 | 試21発 | cs_carton.3 #425262 #deadaf *shield | 1160 | 3 | 渡りの船が浜へ残した。9mm 弾「砂嘴」を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9mm_cove:21
    cs_carton_08z | 9mm・砂嘴の常用箱 | 常60発 | cs_carton.27 #546551 #eb886b *star | 3310 | 3 | 届け先の名だけ塩で消えた。9mm 弾「砂嘴」を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9mm_cove:60
    cs_carton_090 | 9mm・砂嘴の補給箱 | 補102発 | cs_carton.35 #477476 #fae59f *dot | 5620 | 3 | 橋のたもとの工員が分けてくれた。9mm 弾「砂嘴」を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9mm_cove:102
    cs_carton_091 | 9mm・海針の試し包 | 試21発 | cs_carton.9 #5a704e #eae5ba *drop | 1870 | 4 | 油紙に包んで船で送る。9mm 弾「海針」を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a9mm_offing:21
    cs_carton_092 | 9mm・海針の常用箱 | 常60発 | cs_carton.22 #667776 #82d3d5 *leaf | 5330 | 4 | 波をかぶる職場からの注文品。9mm 弾「海針」を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a9mm_offing:60
    cs_carton_093 | 9mm・海針の補給箱 | 補102発 | cs_carton.34 #835245 #82d3d5 *tower | 9060 | 4 | 船具屋の棚に長く置かれていた。9mm 弾「海針」を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a9mm_offing:102
    cs_carton_094 | 11.4mm・浮木の試し包 | 試18発 | cs_carton.15 #417573 #d9d5fe *flame | 500 | 1 | 渡し舟で島から届く。11.4mm 弾「浮木」を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_shore:18
    cs_carton_095 | 11.4mm・浮木の常用箱 | 常50発 | cs_carton.20 #346b77 #fae59f *quarter | 1380 | 2 | 桟橋の朝市に並ぶ品。11.4mm 弾「浮木」を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_shore:50
    cs_carton_096 | 11.4mm・浮木の補給箱 | 補85発 | cs_carton.40 #417573 #a5d4ad *star4 | 2350 | 2 | 港の倉で整備した。11.4mm 弾「浮木」を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_shore:85
    cs_carton_097 | 11.4mm・早潮の試し包 | 試18発 | cs_carton.8 #465c67 #fae59f *hex | 960 | 2 | 倉持ちの船主の特注品。11.4mm 弾「早潮」を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_sail:18
    cs_carton_098 | 11.4mm・早潮の常用箱 | 常50発 | cs_carton.19 #546551 #eb886b *leaf | 2660 | 2 | 出港前の船へ運ぶはずの品。11.4mm 弾「早潮」を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_sail:50
    cs_carton_099 | 11.4mm・早潮の補給箱 | 補85発 | cs_carton.38 #497264 #a5d4ad *crab | 4510 | 3 | 船の道具部屋で手入れされていた。11.4mm 弾「早潮」を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_sail:85
    cs_carton_09a | 11.4mm・藤壺の試し包 | 試18発 | cs_carton.0 #7c5853 #fae59f *arrow | 1360 | 3 | その昔、灯台行きの船に積まれた。11.4mm 弾「藤壺」を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_cove:18
    cs_carton_09b | 11.4mm・藤壺の常用箱 | 常50発 | cs_carton.23 #346b77 #a5d4ad *note | 3780 | 3 | 代金は港を出た時に払う約束だった。11.4mm 弾「藤壺」を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_cove:50
    cs_carton_09c | 11.4mm・藤壺の補給箱 | 補85発 | cs_carton.38 #477476 #eb886b *crown | 6420 | 3 | 代金は港を出た時に払う約束だった。11.4mm 弾「藤壺」を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_cove:85
    cs_carton_09d | 11.4mm・沈石の試し包 | 試18発 | cs_carton.12 #6a7180 #96d0d4 *leaf | 2060 | 4 | 油染みの荷札が古さを語る。11.4mm 弾「沈石」を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a45_offing:18
    cs_carton_09e | 11.4mm・沈石の常用箱 | 常50発 | cs_carton.21 #346b77 #e5ae59 *bolt | 5720 | 4 | 油染みの荷札が古さを語る。11.4mm 弾「沈石」を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a45_offing:50
    cs_carton_09f | 11.4mm・沈石の補給箱 | 補85発 | cs_carton.42 #6d7b92 #82d3d5 *paw | 9720 | 4 | 出荷の日に大雨が降った。11.4mm 弾「沈石」を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a45_offing:85
    cs_carton_09g | 9.1mm・雨宿の試し包 | 試18発 | cs_carton.12 #7e7261 #d4e9f7 *snow | 670 | 1 | 渡りの船が浜へ残した。9.1mm 弾「雨宿」を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_shore:18
    cs_carton_09h | 9.1mm・雨宿の常用箱 | 常50発 | cs_carton.19 #417573 #deadaf *crane | 1840 | 2 | 浜の組合が数をそろえた。9.1mm 弾「雨宿」を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_shore:50
    cs_carton_09i | 9.1mm・雨宿の補給箱 | 補85発 | cs_carton.44 #784b43 #94cbc3 *shield | 3130 | 2 | 波打ち際の小さな店で売る。9.1mm 弾「雨宿」を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_shore:85
    cs_carton_09j | 9.1mm・瀬音の試し包 | 試18発 | cs_carton.8 #425262 #d9d5fe *paw | 1120 | 2 | 夜番の腰袋に収まっていた。9.1mm 弾「瀬音」を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_sail:18
    cs_carton_09k | 9.1mm・瀬音の常用箱 | 常50発 | cs_carton.30 #685b65 #eb886b *fish | 3120 | 2 | 倉の床板の下から出てきた。9.1mm 弾「瀬音」を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_sail:50
    cs_carton_09l | 9.1mm・瀬音の補給箱 | 補85発 | cs_carton.43 #406498 #d9d5fe *gear | 5290 | 3 | その昔、灯台行きの船に積まれた。9.1mm 弾「瀬音」を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_sail:85
    cs_carton_09m | 9.1mm・灯芯の試し包 | 試18発 | cs_carton.2 #546551 #fae59f *hex | 1730 | 3 | 渡し舟で島から届く。9.1mm 弾「灯芯」を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_cove:18
    cs_carton_09n | 9.1mm・灯芯の常用箱 | 常50発 | cs_carton.17 #927053 #e5ae59 *hex | 4800 | 3 | あの夜、波止場に残された一品。9.1mm 弾「灯芯」を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_cove:50
    cs_carton_09o | 9.1mm・灯芯の補給箱 | 補85発 | cs_carton.35 #935632 #96d0d4 *band | 8150 | 3 | 海辺で働く人に先に回された。9.1mm 弾「灯芯」を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_cove:85
    cs_carton_09p | 9.1mm・赤潮の試し包 | 試18発 | cs_carton.15 #655446 #96d0d4 *anchor | 2480 | 4 | あの夜、波止場に残された一品。9.1mm 弾「赤潮」を18発。拠点で開ける。 | cat=hard kg=0.28 1x1 parcel=a357_offing:18
    cs_carton_09q | 9.1mm・赤潮の常用箱 | 常50発 | cs_carton.30 #60738a #fca34e *snow | 6890 | 4 | 新しい包み紙の端に潮の跡。9.1mm 弾「赤潮」を50発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a357_offing:50
    cs_carton_09r | 9.1mm・赤潮の補給箱 | 補85発 | cs_carton.33 #997050 #82d3d5 *bird | 11710 | 4 | 荷札には入港の印が二つ。9.1mm 弾「赤潮」を85発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a357_offing:85
    cs_carton_09s | 5.7mm・糸雨の試し包 | 試21発 | cs_carton.8 #546551 #d4e9f7 *arrow | 860 | 1 | 渡りの船が浜へ残した。5.7mm 弾「糸雨」を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_shore:21
    cs_carton_09t | 5.7mm・糸雨の常用箱 | 常60発 | cs_carton.22 #657348 #deadaf *crown | 2450 | 2 | 浜の組合が数をそろえた。5.7mm 弾「糸雨」を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_shore:60
    cs_carton_09u | 5.7mm・糸雨の補給箱 | 補102発 | cs_carton.41 #935632 #e9ce88 *fish | 4170 | 3 | 出港前の船へ運ぶはずの品。5.7mm 弾「糸雨」を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_shore:102
    cs_carton_09v | 5.7mm・潮風の試し包 | 試21発 | cs_carton.5 #4d7569 #deadaf *ship | 1420 | 2 | 積み荷には目印の白い糸が結ばれる。5.7mm 弾「潮風」を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_sail:21
    cs_carton_09w | 5.7mm・潮風の常用箱 | 常60発 | cs_carton.19 #835245 #94cbc3 *drop | 4040 | 3 | 旧い型を直して作った。5.7mm 弾「潮風」を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_sail:60
    cs_carton_09x | 5.7mm・潮風の補給箱 | 補102発 | cs_carton.41 #417573 #96d0d4 *bird | 6870 | 3 | 夜番の腰袋に収まっていた。5.7mm 弾「潮風」を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_sail:102
    cs_carton_09y | 5.7mm・荒磯の試し包 | 試21発 | cs_carton.15 #477476 #c1e4be *flame | 2210 | 3 | 橋のたもとの工員が分けてくれた。5.7mm 弾「荒磯」を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_cove:21
    cs_carton_09z | 5.7mm・荒磯の常用箱 | 常60発 | cs_carton.25 #6d7b92 #eae5ba *crane | 6310 | 3 | 一年越しに注文主へ届いた。5.7mm 弾「荒磯」を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_cove:60
    cs_carton_0a0 | 5.7mm・荒磯の補給箱 | 補102発 | cs_carton.37 #5b7374 #94cbc3 *crane | 10720 | 4 | 積み荷には目印の白い糸が結ばれる。5.7mm 弾「荒磯」を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_cove:102
    cs_carton_0a1 | 5.7mm・羽針の試し包 | 試21発 | cs_carton.4 #927053 #c1e4be *bolt | 3450 | 4 | 油染みの荷札が古さを語る。5.7mm 弾「羽針」を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_offing:21
    cs_carton_0a2 | 5.7mm・羽針の常用箱 | 常60発 | cs_carton.30 #465c67 #e5ae59 *quarter | 9860 | 4 | 運び手は渡し賃をこれで払った。5.7mm 弾「羽針」を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_offing:60
    cs_carton_0a3 | 5.7mm・羽針の補給箱 | 補102発 | cs_carton.43 #887158 #a5d4ad *star4 | 16760 | 4 | 見本市でひときわ目を引いた。5.7mm 弾「羽針」を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_offing:102
    cs_carton_0a4 | 5.45mm・青波の試し包 | 試21発 | cs_carton.5 #7e7261 #deadaf *bars | 730 | 1 | 浜の組合が数をそろえた。5.45mm 弾「青波」を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_shore:21
    cs_carton_0a5 | 5.45mm・青波の常用箱 | 常60発 | cs_carton.17 #927053 #fae59f *wave | 2090 | 2 | 長旅の末に浜へ届いた。5.45mm 弾「青波」を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_shore:60
    cs_carton_0a6 | 5.45mm・青波の補給箱 | 補102発 | cs_carton.40 #406498 #eae5ba *crab | 3540 | 3 | 出荷の日に大雨が降った。5.45mm 弾「青波」を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_shore:102
    cs_carton_0a7 | 5.45mm・夜霧の試し包 | 試21発 | cs_carton.15 #935632 #e5ae59 *sun | 1550 | 2 | 船の整備帳に受領の印がある。5.45mm 弾「夜霧」を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_sail:21
    cs_carton_0a8 | 5.45mm・夜霧の常用箱 | 常60発 | cs_carton.31 #a98557 #fae59f *tri | 4410 | 3 | その昔、灯台行きの船に積まれた。5.45mm 弾「夜霧」を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_sail:60
    cs_carton_0a9 | 5.45mm・夜霧の補給箱 | 補102発 | cs_carton.40 #346b77 #fae59f *band | 7500 | 3 | 係留索の切れ端で包んであった。5.45mm 弾「夜霧」を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_sail:102
    cs_carton_0aa | 5.45mm・砕貝の試し包 | 試21発 | cs_carton.7 #935632 #a5d4ad *sun | 2470 | 3 | 出港前の船へ運ぶはずの品。5.45mm 弾「砕貝」を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_cove:21
    cs_carton_0ab | 5.45mm・砕貝の常用箱 | 常60発 | cs_carton.20 #6d7b92 #82d3d5 *leaf | 7040 | 3 | 海霧の切れ間を縫って運び込んだ。5.45mm 弾「砕貝」を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_cove:60
    cs_carton_0ac | 5.45mm・砕貝の補給箱 | 補102発 | cs_carton.32 #7c5853 #82d3d5 *quarter | 11970 | 4 | 海霧の切れ間を縫って運び込んだ。5.45mm 弾「砕貝」を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_cove:102
    cs_carton_0ad | 5.45mm・雁列の試し包 | 試21発 | cs_carton.11 #927053 #deadaf *ring | 3730 | 4 | 桟橋の朝市に並ぶ品。5.45mm 弾「雁列」を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_offing:21
    cs_carton_0ae | 5.45mm・雁列の常用箱 | 常60発 | cs_carton.25 #425262 #fae59f *hex | 10650 | 4 | 渡りの船が浜へ残した。5.45mm 弾「雁列」を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_offing:60
    cs_carton_0af | 5.45mm・雁列の補給箱 | 補102発 | cs_carton.44 #887158 #deadaf *band | 18110 | 4 | 桟橋で拾った品書きにも載っていた。5.45mm 弾「雁列」を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_offing:102
    cs_carton_0ag | 5.56mm・砂浜の試し包 | 試21発 | cs_carton.7 #406498 #96d0d4 *wave | 670 | 1 | 三つの島で持ち回りで作る。5.56mm 弾「砂浜」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_shore:21
    cs_carton_0ah | 5.56mm・砂浜の常用箱 | 常60発 | cs_carton.17 #935632 #e9ce88 *bird | 1900 | 2 | 港の倉で整備した。5.56mm 弾「砂浜」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_shore:60
    cs_carton_0ai | 5.56mm・砂浜の補給箱 | 補102発 | cs_carton.47 #425262 #d4e9f7 *star | 3230 | 2 | 渡りの船が浜へ残した。5.56mm 弾「砂浜」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_shore:102
    cs_carton_0aj | 5.56mm・夜光の試し包 | 試21発 | cs_carton.11 #935632 #f59465 *bolt | 1380 | 2 | 箱に出荷の日だけを打った。5.56mm 弾「夜光」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_sail:21
    cs_carton_0ak | 5.56mm・夜光の常用箱 | 常60発 | cs_carton.28 #5a704e #94cbc3 *shield | 3920 | 3 | 出港前の船へ運ぶはずの品。5.56mm 弾「夜光」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_sail:60
    cs_carton_0al | 5.56mm・夜光の補給箱 | 補102発 | cs_carton.46 #7c5853 #e9ce88 *eye | 6660 | 3 | 倉の床板の下から出てきた。5.56mm 弾「夜光」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_sail:102
    cs_carton_0am | 5.56mm・石切の試し包 | 試21発 | cs_carton.7 #9c5549 #d4e9f7 *flame | 2360 | 3 | 係留索の切れ端で包んであった。5.56mm 弾「石切」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_cove:21
    cs_carton_0an | 5.56mm・石切の常用箱 | 常60発 | cs_carton.19 #6e627d #79bdf1 *dot | 6740 | 3 | 箱に出荷の日だけを打った。5.56mm 弾「石切」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_cove:60
    cs_carton_0ao | 5.56mm・石切の補給箱 | 補102発 | cs_carton.38 #5b7374 #a5d4ad *flower | 11450 | 4 | 一年越しに注文主へ届いた。5.56mm 弾「石切」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_cove:102
    cs_carton_0ap | 5.56mm・雲間の試し包 | 試21発 | cs_carton.11 #685b65 #eb886b *crab | 4050 | 4 | 旧い型を直して作った。5.56mm 弾「雲間」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_offing:21
    cs_carton_0aq | 5.56mm・雲間の常用箱 | 常60発 | cs_carton.25 #406498 #f59465 *quarter | 11570 | 4 | 船具屋の棚に長く置かれていた。5.56mm 弾「雲間」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_offing:60
    cs_carton_0ar | 5.56mm・雲間の補給箱 | 補102発 | cs_carton.35 #9c5549 #f59465 *star | 19670 | 4 | 北向きの工房で一つずつ仕上げる。5.56mm 弾「雲間」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_offing:102
    cs_carton_0as | 7.62mm短・岸辺の試し包 | 試18発 | cs_carton.7 #5a704e #e9ce88 *drop | 780 | 1 | 届け先の名だけ塩で消えた。7.62mm短 弾「岸辺」を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_shore:18
    cs_carton_0at | 7.62mm短・岸辺の常用箱 | 常50発 | cs_carton.17 #353b45 #d4e9f7 *crown | 2150 | 2 | 保管箱には小さな潮だまりの跡。7.62mm短 弾「岸辺」を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_shore:50
    cs_carton_0au | 7.62mm短・岸辺の補給箱 | 補85発 | cs_carton.37 #406498 #d9d5fe *band | 3650 | 3 | 三つの島で持ち回りで作る。7.62mm短 弾「岸辺」を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_shore:85
    cs_carton_0av | 7.62mm短・船底の試し包 | 試18発 | cs_carton.4 #887158 #82d3d5 *dot | 1460 | 2 | あの夜、波止場に残された一品。7.62mm短 弾「船底」を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_sail:18
    cs_carton_0aw | 7.62mm短・船底の常用箱 | 常50発 | cs_carton.25 #9c5549 #fca34e *dot | 4030 | 3 | 橋のたもとの工員が分けてくれた。7.62mm短 弾「船底」を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_sail:50
    cs_carton_0ax | 7.62mm短・船底の補給箱 | 補85発 | cs_carton.33 #6e627d #d9d5fe *leaf | 6850 | 3 | 船の整備帳に受領の印がある。7.62mm短 弾「船底」を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_sail:85
    cs_carton_0ay | 7.62mm短・蜂巣の試し包 | 試18発 | cs_carton.7 #667776 #eae5ba *crown | 2410 | 3 | 海霧の切れ間を縫って運び込んだ。7.62mm短 弾「蜂巣」を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_cove:18
    cs_carton_0az | 7.62mm短・蜂巣の常用箱 | 常50発 | cs_carton.21 #6e627d #82d3d5 *drop | 6690 | 3 | 潮が引いた時だけ開く工房から来た。7.62mm短 弾「蜂巣」を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_cove:50
    cs_carton_0b0 | 7.62mm短・蜂巣の補給箱 | 補85発 | cs_carton.35 #657348 #eae5ba *tri | 11360 | 4 | 油紙に包んで船で送る。7.62mm短 弾「蜂巣」を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_cove:85
    cs_carton_0b1 | 7.62mm短・灯標の試し包 | 試18発 | cs_carton.5 #346b77 #79bdf1 *dot | 3660 | 4 | 北向きの工房で一つずつ仕上げる。7.62mm短 弾「灯標」を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a762s_offing:18
    cs_carton_0b2 | 7.62mm短・灯標の常用箱 | 常50発 | cs_carton.17 #717667 #e9ce88 *flame | 10150 | 4 | 浮き桟橋の定番品。7.62mm短 弾「灯標」を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762s_offing:50
    cs_carton_0b3 | 7.62mm短・灯標の補給箱 | 補85発 | cs_carton.42 #a98557 #fae59f *maple | 17260 | 4 | その昔、灯台行きの船に積まれた。7.62mm短 弾「灯標」を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762s_offing:85
    cs_carton_0b4 | 6.8mm・青鷺の試し包 | 試18発 | cs_carton.3 #967f64 #79bdf1 *quarter | 1220 | 2 | 油紙に包んで船で送る。6.8mm 弾「青鷺」を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_shore:18
    cs_carton_0b5 | 6.8mm・青鷺の常用箱 | 常50発 | cs_carton.19 #9c5549 #a5d4ad *fish | 3370 | 3 | 大橋の下の売店が取り寄せた。6.8mm 弾「青鷺」を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_shore:50
    cs_carton_0b6 | 6.8mm・青鷺の補給箱 | 補85発 | cs_carton.39 #927053 #e5ae59 *maple | 5730 | 3 | あの夜、波止場に残された一品。6.8mm 弾「青鷺」を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_shore:85
    cs_carton_0b7 | 6.8mm・刃潮の試し包 | 試18発 | cs_carton.3 #997050 #e9ce88 *dot | 2320 | 3 | 浮き桟橋の定番品。6.8mm 弾「刃潮」を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_sail:18
    cs_carton_0b8 | 6.8mm・刃潮の常用箱 | 常50発 | cs_carton.29 #6e627d #94cbc3 *maple | 6430 | 3 | 故障した船の荷から回収した。6.8mm 弾「刃潮」を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_sail:50
    cs_carton_0b9 | 6.8mm・刃潮の補給箱 | 補85発 | cs_carton.42 #784b43 #79bdf1 *paw | 10930 | 4 | 波打ち際の小さな店で売る。6.8mm 弾「刃潮」を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_sail:85
    cs_carton_0ba | 6.8mm・薄明の試し包 | 試18発 | cs_carton.12 #497264 #96d0d4 *bolt | 3570 | 4 | 荷札には入港の印が二つ。6.8mm 弾「薄明」を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_cove:18
    cs_carton_0bb | 6.8mm・薄明の常用箱 | 常50発 | cs_carton.30 #353b45 #fae59f *star | 9900 | 4 | 小島の工場の最後の出荷品。6.8mm 弾「薄明」を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_cove:50
    cs_carton_0bc | 6.8mm・薄明の補給箱 | 補85発 | cs_carton.47 #784b43 #a5d4ad *mount | 16820 | 4 | 浮き桟橋の定番品。6.8mm 弾「薄明」を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_cove:85
    cs_carton_0bd | 6.8mm・玄武の試し包 | 試18発 | cs_carton.9 #997050 #d9d5fe *cat | 6000 | 5 | 引き揚げ船の整備班に好まれた。6.8mm 弾「玄武」を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a68_offing:18
    cs_carton_0be | 6.8mm・玄武の常用箱 | 常50発 | cs_carton.30 #7e7261 #e9ce88 *maple | 14740 | 5 | 入江の奥の工場で作られる。6.8mm 弾「玄武」を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a68_offing:50
    cs_carton_0bf | 6.8mm・玄武の補給箱 | 補85発 | cs_carton.41 #887158 #e5ae59 *drop | 25060 | 5 | 海沿いの作業場で仕上げた。6.8mm 弾「玄武」を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a68_offing:85
    cs_carton_0bg | 7.62mm・瀬戸の試し包 | 試14発 | cs_carton.0 #497264 #79bdf1 *paw | 820 | 2 | 港の決める検査を通った品。7.62mm 弾「瀬戸」を14発。拠点で開ける。 | cat=hard kg=0.34 1x1 parcel=a762_shore:14
    cs_carton_0bh | 7.62mm・瀬戸の常用箱 | 常40発 | cs_carton.20 #6d7b92 #eae5ba *star4 | 2330 | 2 | 出荷の日に大雨が降った。7.62mm 弾「瀬戸」を40発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762_shore:40
    cs_carton_0bi | 7.62mm・瀬戸の補給箱 | 補68発 | cs_carton.35 #477476 #eae5ba *arrow | 3960 | 3 | 埠頭の修理会に出た品。7.62mm 弾「瀬戸」を68発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762_shore:68
    cs_carton_0bj | 7.62mm・水鳥の試し包 | 試14発 | cs_carton.8 #425262 #deadaf *ring | 1920 | 3 | 渡りの船が浜へ残した。7.62mm 弾「水鳥」を14発。拠点で開ける。 | cat=hard kg=0.34 1x1 parcel=a762_sail:14
    cs_carton_0bk | 7.62mm・水鳥の常用箱 | 常40発 | cs_carton.17 #406498 #e5ae59 *note | 5470 | 3 | 海霧の切れ間を縫って運び込んだ。7.62mm 弾「水鳥」を40発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762_sail:40
    cs_carton_0bl | 7.62mm・水鳥の補給箱 | 補68発 | cs_carton.36 #a98557 #d9d5fe *hex | 9300 | 3 | 波をかぶる職場からの注文品。7.62mm 弾「水鳥」を68発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762_sail:68
    cs_carton_0bm | 7.62mm・銀線の試し包 | 試14発 | cs_carton.13 #657348 #eb886b *bird | 3090 | 4 | 出港前の船へ運ぶはずの品。7.62mm 弾「銀線」を14発。拠点で開ける。 | cat=hard kg=0.34 1x1 parcel=a762_cove:14
    cs_carton_0bn | 7.62mm・銀線の常用箱 | 常40発 | cs_carton.17 #717667 #f59465 *eye | 8820 | 4 | 荷札には入港の印が二つ。7.62mm 弾「銀線」を40発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762_cove:40
    cs_carton_0bo | 7.62mm・銀線の補給箱 | 補68発 | cs_carton.36 #346b77 #79bdf1 *tower | 14990 | 4 | 大橋の下の売店が取り寄せた。7.62mm 弾「銀線」を68発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762_cove:68
    cs_carton_0bp | 7.62mm・岩戸の試し包 | 試14発 | cs_carton.1 #425262 #94cbc3 *flower | 6000 | 5 | 入江の奥の工場で作られる。7.62mm 弾「岩戸」を14発。拠点で開ける。 | cat=hard kg=0.34 1x1 parcel=a762_offing:14
    cs_carton_0bq | 7.62mm・岩戸の常用箱 | 常40発 | cs_carton.25 #657348 #a5d4ad *wave | 12980 | 5 | 油紙に包んで船で送る。7.62mm 弾「岩戸」を40発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a762_offing:40
    cs_carton_0br | 7.62mm・岩戸の補給箱 | 補68発 | cs_carton.37 #425262 #fca34e *crown | 22060 | 5 | 渡りの船が浜へ残した。7.62mm 弾「岩戸」を68発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a762_offing:68
    cs_carton_0bs | 8.6mm・初霜の試し包 | 試7発 | cs_carton.12 #5b7374 #96d0d4 *tri | 1970 | 2 | 海沿いの作業場で仕上げた。8.6mm 弾「初霜」を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_shore:7
    cs_carton_0bt | 8.6mm・初霜の常用箱 | 常20発 | cs_carton.29 #353b45 #eb886b *hex | 5610 | 3 | 波打ち際の小さな店で売る。8.6mm 弾「初霜」を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_shore:20
    cs_carton_0bu | 8.6mm・初霜の補給箱 | 補34発 | cs_carton.44 #477392 #eae5ba *snow | 9540 | 3 | 海霧の切れ間を縫って運び込んだ。8.6mm 弾「初霜」を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_shore:34
    cs_carton_0bv | 8.6mm・潮路の試し包 | 試7発 | cs_carton.12 #477392 #fca34e *mount | 3430 | 3 | 新しい包み紙の端に潮の跡。8.6mm 弾「潮路」を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_sail:7
    cs_carton_0bw | 8.6mm・潮路の常用箱 | 常20発 | cs_carton.28 #7c5853 #d9d5fe *ship | 9800 | 3 | 波をかぶる職場からの注文品。8.6mm 弾「潮路」を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_sail:20
    cs_carton_0bx | 8.6mm・潮路の補給箱 | 補34発 | cs_carton.37 #546551 #94cbc3 *bolt | 16650 | 4 | 浜の組合が数をそろえた。8.6mm 弾「潮路」を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_sail:34
    cs_carton_0by | 8.6mm・紅葉の試し包 | 試7発 | cs_carton.4 #967f64 #a5d4ad *ship | 4790 | 4 | 箱に出荷の日だけを打った。8.6mm 弾「紅葉」を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_cove:7
    cs_carton_0bz | 8.6mm・紅葉の常用箱 | 常20発 | cs_carton.29 #497264 #79bdf1 *tower | 13670 | 4 | 港の決める検査を通った品。8.6mm 弾「紅葉」を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_cove:20
    cs_carton_0c0 | 8.6mm・紅葉の補給箱 | 補34発 | cs_carton.41 #927053 #e5ae59 *flame | 23240 | 4 | 夜市にだけ荷を出す職人の品。8.6mm 弾「紅葉」を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_cove:34
    cs_carton_0c1 | 8.6mm・北窓の試し包 | 試7発 | cs_carton.2 #6e627d #c1e4be *sun | 6290 | 5 | 倉持ちの船主の特注品。8.6mm 弾「北窓」を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_offing:7
    cs_carton_0c2 | 8.6mm・北窓の常用箱 | 常20発 | cs_carton.20 #346b77 #fae59f *star4 | 17960 | 5 | 桟橋の朝市に並ぶ品。8.6mm 弾「北窓」を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_offing:20
    cs_carton_0c3 | 8.6mm・北窓の補給箱 | 補34発 | cs_carton.43 #425262 #deadaf *arrow | 30520 | 5 | 渡りの船が浜へ残した。8.6mm 弾「北窓」を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_offing:34
    cs_carton_0c4 | 12.7mm・大潮の試し包 | 試4発 | cs_carton.4 #927053 #c1e4be *crab | 2530 | 3 | 夜市にだけ荷を出す職人の品。12.7mm 弾「大潮」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_shore:4
    cs_carton_0c5 | 12.7mm・大潮の常用箱 | 常10発 | cs_carton.20 #667776 #eae5ba *quarter | 6330 | 3 | 海霧の切れ間を縫って運び込んだ。12.7mm 弾「大潮」を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_shore:10
    cs_carton_0c6 | 12.7mm・大潮の補給箱 | 補17発 | cs_carton.36 #927053 #79bdf1 *key | 10760 | 4 | 北向きの工房で一つずつ仕上げる。12.7mm 弾「大潮」を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_shore:17
    cs_carton_0c7 | 12.7mm・岬角の試し包 | 試4発 | cs_carton.2 #346b77 #c1e4be *arrow | 3430 | 3 | 油染みの荷札が古さを語る。12.7mm 弾「岬角」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_sail:4
    cs_carton_0c8 | 12.7mm・岬角の常用箱 | 常10発 | cs_carton.31 #655446 #e5ae59 *crown | 8570 | 3 | あの夜、波止場に残された一品。12.7mm 弾「岬角」を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_sail:10
    cs_carton_0c9 | 12.7mm・岬角の補給箱 | 補17発 | cs_carton.34 #7e7261 #c1e4be *leaf | 14570 | 4 | 夜番の腰袋に収まっていた。12.7mm 弾「岬角」を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_sail:17
    cs_carton_0ca | 12.7mm・碇綱の試し包 | 試4発 | cs_carton.5 #465c67 #deadaf *star | 5230 | 4 | 係留索の切れ端で包んであった。12.7mm 弾「碇綱」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_cove:4
    cs_carton_0cb | 12.7mm・碇綱の常用箱 | 常10発 | cs_carton.31 #997050 #94cbc3 *shield | 13060 | 4 | 渡りの船が浜へ残した。12.7mm 弾「碇綱」を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_cove:10
    cs_carton_0cc | 12.7mm・碇綱の補給箱 | 補17発 | cs_carton.39 #685b65 #eb886b *bars | 22200 | 4 | 倉の床板の下から出てきた。12.7mm 弾「碇綱」を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_cove:17
    cs_carton_0cd | 12.7mm・海溝の試し包 | 試4発 | cs_carton.14 #927053 #79bdf1 *dot | 7270 | 5 | 埠頭の修理会に出た品。12.7mm 弾「海溝」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_offing:4
    cs_carton_0ce | 12.7mm・海溝の常用箱 | 常10発 | cs_carton.16 #546551 #d9d5fe *crane | 18160 | 5 | 夜番の腰袋に収まっていた。12.7mm 弾「海溝」を10発。拠点で開ける。 | cat=hard kg=1.22 1x1 parcel=a127_offing:10
    cs_carton_0cf | 12.7mm・海溝の補給箱 | 補17発 | cs_carton.34 #9c5549 #94cbc3 *fish | 30870 | 5 | 川を下って浜へ届く。12.7mm 弾「海溝」を17発。拠点で開ける。 | cat=hard kg=2.02 2x1 parcel=a127_offing:17
    cs_carton_0cg | 12ga・岩塩の試し包 | 試8発 | cs_carton.12 #6e627d #c1e4be *paw | 180 | 1 | 運び手は渡し賃をこれで払った。12ga 散弾「岩塩」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12g_shore:8
    cs_carton_0ch | 12ga・岩塩の常用箱 | 常24発 | cs_carton.27 #6d7b92 #79bdf1 *sun | 540 | 1 | 夜明けの船荷に紛れていた。12ga 散弾「岩塩」を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12g_shore:24
    cs_carton_0ci | 12ga・岩塩の補給箱 | 補41発 | cs_carton.44 #5b7374 #96d0d4 *ring | 930 | 1 | あの夜、波止場に残された一品。12ga 散弾「岩塩」を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12g_shore:41
    cs_carton_0cj | 12ga・白泡の試し包 | 試8発 | cs_carton.6 #685b65 #fae59f *wave | 480 | 2 | 積み荷には目印の白い糸が結ばれる。12ga 散弾「白泡」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12g_sail:8
    cs_carton_0ck | 12ga・白泡の常用箱 | 常24発 | cs_carton.29 #9c5549 #fca34e *quarter | 1420 | 2 | 係留索の切れ端で包んであった。12ga 散弾「白泡」を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12g_sail:24
    cs_carton_0cl | 12ga・白泡の補給箱 | 補41発 | cs_carton.44 #6d7b92 #f59465 *flame | 2430 | 2 | 夜明けの船荷に紛れていた。12ga 散弾「白泡」を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12g_sail:41
    cs_carton_0cm | 12ga・渡船の試し包 | 試8発 | cs_carton.6 #346b77 #fca34e *note | 930 | 3 | 係留索の切れ端で包んであった。12ga 弾「渡船」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12g_cove:8
    cs_carton_0cn | 12ga・渡船の常用箱 | 常24発 | cs_carton.26 #546551 #fae59f *hex | 2770 | 3 | 夜番の腰袋に収まっていた。12ga 弾「渡船」を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12g_cove:24
    cs_carton_0co | 12ga・渡船の補給箱 | 補41発 | cs_carton.34 #596985 #e5ae59 *tower | 4730 | 3 | 運び手は渡し賃をこれで払った。12ga 弾「渡船」を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12g_cove:41
    cs_carton_0cp | 12ga・海胆の試し包 | 試8発 | cs_carton.4 #967f64 #fae59f *crane | 1480 | 4 | 船から船へと渡り歩いた。12ga 散弾「海胆」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12g_offing:8
    cs_carton_0cq | 12ga・海胆の常用箱 | 常24発 | cs_carton.25 #546567 #deadaf *wave | 4440 | 4 | 桟橋の朝市に並ぶ品。12ga 散弾「海胆」を24発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a12g_offing:24
    cs_carton_0cr | 12ga・海胆の補給箱 | 補41発 | cs_carton.40 #657348 #eb886b *band | 7570 | 4 | 届け先の名だけ塩で消えた。12ga 散弾「海胆」を41発。拠点で開ける。 | cat=hard kg=1.71 2x1 parcel=a12g_offing:41
    cs_carton_0cs | 20ga・黒砂の試し包 | 試11発 | cs_carton.6 #9c5549 #e9ce88 *tri | 220 | 1 | 大橋の下の売店が取り寄せた。20ga 散弾「黒砂」を11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20g_shore:11
    cs_carton_0ct | 20ga・黒砂の常用箱 | 常30発 | cs_carton.31 #717667 #82d3d5 *leaf | 590 | 1 | 引き揚げ船の整備班に好まれた。20ga 散弾「黒砂」を30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20g_shore:30
    cs_carton_0cu | 20ga・黒砂の補給箱 | 補51発 | cs_carton.44 #717667 #eae5ba *bolt | 990 | 1 | 港の決める検査を通った品。20ga 散弾「黒砂」を51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20g_shore:51
    cs_carton_0cv | 20ga・潮干の試し包 | 試11発 | cs_carton.11 #497264 #f59465 *quarter | 530 | 2 | 船の道具部屋で手入れされていた。20ga 散弾「潮干」を11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20g_sail:11
    cs_carton_0cw | 20ga・潮干の常用箱 | 常30発 | cs_carton.21 #546551 #e5ae59 *fish | 1440 | 2 | 古い作業日誌の図案を起こした。20ga 散弾「潮干」を30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20g_sail:30
    cs_carton_0cx | 20ga・潮干の補給箱 | 補51発 | cs_carton.45 #667776 #82d3d5 *moon | 2450 | 2 | 三つの島で持ち回りで作る。20ga 散弾「潮干」を51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20g_sail:51
    cs_carton_0cy | 20ga・小舟の試し包 | 試11発 | cs_carton.15 #417573 #deadaf *drop | 940 | 3 | 入江の奥の工場で作られる。20ga 弾「小舟」を11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20g_cove:11
    cs_carton_0cz | 20ga・小舟の常用箱 | 常30発 | cs_carton.25 #655446 #d9d5fe *moon | 2540 | 3 | 長旅の末に浜へ届いた。20ga 弾「小舟」を30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20g_cove:30
    cs_carton_0d0 | 20ga・小舟の補給箱 | 補51発 | cs_carton.44 #6e627d #d9d5fe *crab | 4320 | 3 | 倉持ちの船主の特注品。20ga 弾「小舟」を51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20g_cove:51
    cs_carton_0d1 | 20ga・汐矢の試し包 | 試11発 | cs_carton.6 #685b65 #d4e9f7 *mount | 1410 | 4 | 月に一便の小船で届く。20ga 散弾「汐矢」を11発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a20g_offing:11
    cs_carton_0d2 | 20ga・汐矢の常用箱 | 常30発 | cs_carton.19 #406498 #eb886b *mount | 3830 | 4 | 旧い型を直して作った。20ga 散弾「汐矢」を30発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a20g_offing:30
    cs_carton_0d3 | 20ga・汐矢の補給箱 | 補51発 | cs_carton.37 #7c5853 #c1e4be *bird | 6510 | 4 | その昔、灯台行きの船に積まれた。20ga 散弾「汐矢」を51発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a20g_offing:51
    cs_carton_0d4 | 12.7mm・港開きの試し包 | 試4発 | cs_carton.14 #7c5853 #82d3d5 *flame | 2450 | 2 | 三つの島で持ち回りで作る。12.7mm 合図弾「港開き」を4発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a127_tk_dawn:4
    cs_carton_0d5 | 12.7mm・港開きの常用箱 | 常10発 | cs_carton.18 #a98557 #d4e9f7 *flower | 6120 | 3 | 小島の工場の最後の出荷品。12.7mm 合図弾「港開き」を10発。拠点で開ける。 | cat=hard kg=1.25 1x1 parcel=a127_tk_dawn:10
    cs_carton_0d6 | 12.7mm・港開きの補給箱 | 補17発 | cs_carton.43 #477392 #deadaf *fish | 10410 | 3 | 新しい包み紙の端に潮の跡。12.7mm 合図弾「港開き」を17発。拠点で開ける。 | cat=hard kg=2.09 2x1 parcel=a127_tk_dawn:17
    cs_carton_0d7 | 8.6mm・岸の雪の試し包 | 試7発 | cs_carton.0 #346b77 #96d0d4 *gear | 1860 | 2 | 夜市にだけ荷を出す職人の品。8.6mm 静音弾「岸の雪」を7発。拠点で開ける。 | cat=hard kg=0.4 1x1 parcel=a86_tk_bank:7
    cs_carton_0d8 | 8.6mm・岸の雪の常用箱 | 常20発 | cs_carton.18 #477392 #d9d5fe *star4 | 5310 | 3 | 船頭が代金の代わりに置いていった。8.6mm 静音弾「岸の雪」を20発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a86_tk_bank:20
    cs_carton_0d9 | 8.6mm・岸の雪の補給箱 | 補34発 | cs_carton.32 #657348 #82d3d5 *wave | 9020 | 3 | 海辺で働く人に先に回された。8.6mm 静音弾「岸の雪」を34発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a86_tk_bank:34
    cs_carton_0da | 5.6mm・麦くずの試し包 | 試31発 | cs_carton.2 #667776 #fae59f *star | 290 | 1 | 保管箱には小さな潮だまりの跡。5.6mm 残り弾「麦くず」を31発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a22_tk_straw:31
    cs_carton_0db | 5.6mm・麦くずの常用箱 | 常90発 | cs_carton.30 #546551 #96d0d4 *arrow | 830 | 1 | 古い作業日誌の図案を起こした。5.6mm 残り弾「麦くず」を90発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a22_tk_straw:90
    cs_carton_0dc | 5.6mm・麦くずの補給箱 | 補153発 | cs_carton.39 #7e7261 #deadaf *maple | 1410 | 2 | 渡りの船が浜へ残した。5.6mm 残り弾「麦くず」を153発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a22_tk_straw:153
    cs_carton_0dd | 20ga・船の雨の試し包 | 試11発 | cs_carton.9 #465c67 #fae59f *paw | 250 | 1 | 係留索の切れ端で包んであった。20ga 細粒弾「船の雨」を11発。拠点で開ける。 | cat=hard kg=0.36 1x1 parcel=a20_tk_rain:11
    cs_carton_0de | 20ga・船の雨の常用箱 | 常30発 | cs_carton.20 #935632 #e5ae59 *band | 680 | 1 | 潮が引いた時だけ開く工房から来た。20ga 細粒弾「船の雨」を30発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a20_tk_rain:30
    cs_carton_0df | 20ga・船の雨の補給箱 | 補51発 | cs_carton.45 #9c5549 #d4e9f7 *hex | 1150 | 2 | 川を下って浜へ届く。20ga 細粒弾「船の雨」を51発。拠点で開ける。 | cat=hard kg=1.44 2x1 parcel=a20_tk_rain:51
    cs_carton_0dg | 9mm・木の栓の試し包 | 試21発 | cs_carton.6 #465c67 #e5ae59 *tower | 410 | 1 | 潮が引いた時だけ開く工房から来た。9mm 軽弾「木の栓」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a9_tk_cork:21
    cs_carton_0dh | 9mm・木の栓の常用箱 | 常60発 | cs_carton.23 #887158 #eae5ba *leaf | 1170 | 2 | 見本市でひときわ目を引いた。9mm 軽弾「木の栓」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a9_tk_cork:60
    cs_carton_0di | 9mm・木の栓の補給箱 | 補102発 | cs_carton.44 #353b45 #94cbc3 *bars | 1980 | 2 | 波打ち際の小さな店で売る。9mm 軽弾「木の栓」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a9_tk_cork:102
    cs_carton_0dj | 5.45mm・夕の笛の試し包 | 試21発 | cs_carton.5 #6a7180 #eae5ba *bolt | 690 | 1 | 埠頭の修理会に出た品。5.45mm 古い弾「夕の笛」を21発。拠点で開ける。 | cat=hard kg=0.27 1x1 parcel=a545_tk_horn:21
    cs_carton_0dk | 5.45mm・夕の笛の常用箱 | 常60発 | cs_carton.25 #967f64 #eae5ba *star4 | 1960 | 2 | 潮が引いた時だけ開く工房から来た。5.45mm 古い弾「夕の笛」を60発。拠点で開ける。 | cat=hard kg=0.66 1x1 parcel=a545_tk_horn:60
    cs_carton_0dl | 5.45mm・夕の笛の補給箱 | 補102発 | cs_carton.37 #5b7374 #d4e9f7 *shield | 3330 | 3 | 沖合の船団から届いた。5.45mm 古い弾「夕の笛」を102発。拠点で開ける。 | cat=hard kg=1.08 2x1 parcel=a545_tk_horn:102
    cs_carton_0dm | 11.4mm・焼き石の試し包 | 試18発 | cs_carton.7 #685b65 #fca34e *crown | 760 | 1 | 沖合の船団から届いた。11.4mm 重弾「焼き石」を18発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a45_tk_stone:18
    cs_carton_0dn | 11.4mm・焼き石の常用箱 | 常50発 | cs_carton.21 #997050 #a5d4ad *flower | 2100 | 2 | 船台の職人が選んだ。11.4mm 重弾「焼き石」を50発。拠点で開ける。 | cat=hard kg=1.16 1x1 parcel=a45_tk_stone:50
    cs_carton_0do | 11.4mm・焼き石の補給箱 | 補85発 | cs_carton.41 #655446 #f59465 *band | 3560 | 3 | 海沿いの作業場で仕上げた。11.4mm 重弾「焼き石」を85発。拠点で開ける。 | cat=hard kg=1.93 2x1 parcel=a45_tk_stone:85
    cs_carton_0dp | 12.7mm・大うねりの試し包 | 試4発 | cs_carton.2 #477392 #96d0d4 *ship | 2620 | 2 | 船頭が代金の代わりに置いていった。12.7mm 押し弾「大うねり」を4発。拠点で開ける。 | cat=hard kg=0.52 1x1 parcel=a127_tk_tide:4
    cs_carton_0dq | 12.7mm・大うねりの常用箱 | 常10発 | cs_carton.22 #6e627d #c1e4be *ship | 6530 | 3 | 橋のたもとの工員が分けてくれた。12.7mm 押し弾「大うねり」を10発。拠点で開ける。 | cat=hard kg=1.21 1x1 parcel=a127_tk_tide:10
    cs_carton_0dr | 12.7mm・大うねりの補給箱 | 補17発 | cs_carton.46 #7c5853 #82d3d5 *crab | 11100 | 4 | 三つの島で持ち回りで作る。12.7mm 押し弾「大うねり」を17発。拠点で開ける。 | cat=hard kg=2 2x1 parcel=a127_tk_tide:17
    cs_carton_0ds | 8.6mm・沖の実の試し包 | 試7発 | cs_carton.3 #7c5853 #82d3d5 *crane | 1860 | 2 | 海霧の切れ間を縫って運び込んだ。8.6mm 重弾「沖の実」を7発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a86_tk_cork:7
    cs_carton_0dt | 8.6mm・沖の実の常用箱 | 常20発 | cs_carton.25 #9c5549 #79bdf1 *crane | 5310 | 3 | 大橋の下の売店が取り寄せた。8.6mm 重弾「沖の実」を20発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a86_tk_cork:20
    cs_carton_0du | 8.6mm・沖の実の補給箱 | 補34発 | cs_carton.46 #497264 #94cbc3 *helm | 9020 | 3 | 波打ち際の小さな店で売る。8.6mm 重弾「沖の実」を34発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a86_tk_cork:34
    cs_carton_0dv | 6.8mm・松あかりの試し包 | 試18発 | cs_carton.1 #6e627d #79bdf1 *shield | 1380 | 2 | 箱に出荷の日だけを打った。6.8mm 曳光弾「松あかり」を18発。拠点で開ける。 | cat=hard kg=0.35 1x1 parcel=a68_tk_pine:18
    cs_carton_0dw | 6.8mm・松あかりの常用箱 | 常50発 | cs_carton.21 #784b43 #e9ce88 *mount | 3830 | 3 | 船台の職人が選んだ。6.8mm 曳光弾「松あかり」を50発。拠点で開ける。 | cat=hard kg=0.87 1x1 parcel=a68_tk_pine:50
    cs_carton_0dx | 6.8mm・松あかりの補給箱 | 補85発 | cs_carton.44 #465c67 #eae5ba *quarter | 6510 | 3 | 潮が引いた時だけ開く工房から来た。6.8mm 曳光弾「松あかり」を85発。拠点で開ける。 | cat=hard kg=1.43 2x1 parcel=a68_tk_pine:85
    cs_carton_0dy | 9.1mm・笹舟の試し包 | 試18発 | cs_carton.7 #667776 #eae5ba *snow | 850 | 2 | 海霧の切れ間を縫って運び込んだ。9.1mm 軽弾「笹舟」を18発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a357_tk_boat:18
    cs_carton_0dz | 9.1mm・笹舟の常用箱 | 常50発 | cs_carton.27 #546567 #e9ce88 *bars | 2350 | 2 | 代金は港を出た時に払う約束だった。9.1mm 軽弾「笹舟」を50発。拠点で開ける。 | cat=hard kg=0.76 1x1 parcel=a357_tk_boat:50
    cs_carton_0e0 | 9.1mm・笹舟の補給箱 | 補85発 | cs_carton.45 #477392 #d9d5fe *quarter | 3990 | 3 | 波をかぶる職場からの注文品。9.1mm 軽弾「笹舟」を85発。拠点で開ける。 | cat=hard kg=1.25 2x1 parcel=a357_tk_boat:85
    cs_carton_0e1 | 5.7mm・朝もやの試し包 | 試21発 | cs_carton.3 #477476 #d4e9f7 *wave | 1570 | 2 | 故障した船の荷から回収した。5.7mm 静音弾「朝もや」を21発。拠点で開ける。 | cat=hard kg=0.23 1x1 parcel=a57_tk_frost:21
    cs_carton_0e2 | 5.7mm・朝もやの常用箱 | 常60発 | cs_carton.21 #5a704e #e9ce88 *hex | 4470 | 3 | 出港前の船へ運ぶはずの品。5.7mm 静音弾「朝もや」を60発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a57_tk_frost:60
    cs_carton_0e3 | 5.7mm・朝もやの補給箱 | 補102発 | cs_carton.41 #a98557 #e5ae59 *mount | 7600 | 3 | 波をかぶる職場からの注文品。5.7mm 静音弾「朝もや」を102発。拠点で開ける。 | cat=hard kg=0.88 2x1 parcel=a57_tk_frost:102
    cs_carton_0e4 | 12ga・五つ浮きの試し包 | 試8発 | cs_carton.10 #a98557 #fae59f *crane | 540 | 2 | 保管箱には小さな潮だまりの跡。12ga 大粒弾「五つ浮き」を8発。拠点で開ける。 | cat=hard kg=0.38 1x1 parcel=a12_tk_float:8
    cs_carton_0e5 | 12ga・五つ浮きの常用箱 | 常24発 | cs_carton.22 #935632 #a5d4ad *hex | 1620 | 2 | 港の倉で整備した。12ga 大粒弾「五つ浮き」を24発。拠点で開ける。 | cat=hard kg=1 1x1 parcel=a12_tk_float:24
    cs_carton_0e6 | 12ga・五つ浮きの補給箱 | 補41発 | cs_carton.35 #9c5549 #d4e9f7 *ship | 2770 | 2 | 川を下って浜へ届く。12ga 大粒弾「五つ浮き」を41発。拠点で開ける。 | cat=hard kg=1.66 2x1 parcel=a12_tk_float:41
    cs_carton_0e7 | 7.62mm短・渡り板の試し包 | 試18発 | cs_carton.2 #6e627d #82d3d5 *moon | 1000 | 2 | 箱に出荷の日だけを打った。7.62mm短 重弾「渡り板」を18発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a762s_tk_plank:18
    cs_carton_0e8 | 7.62mm短・渡り板の常用箱 | 常50発 | cs_carton.24 #7c5853 #d9d5fe *eye | 2760 | 2 | 三つの島で持ち回りで作る。7.62mm短 重弾「渡り板」を50発。拠点で開ける。 | cat=hard kg=0.92 1x1 parcel=a762s_tk_plank:50
    cs_carton_0e9 | 7.62mm短・渡り板の補給箱 | 補85発 | cs_carton.42 #6e627d #deadaf *crane | 4690 | 3 | 故障した船の荷から回収した。7.62mm短 重弾「渡り板」を85発。拠点で開ける。 | cat=hard kg=1.51 2x1 parcel=a762s_tk_plank:85
    cs_carton_0ea | 5.56mm・木かげの試し包 | 試21発 | cs_carton.14 #417573 #79bdf1 *tri | 1330 | 2 | 港の倉で整備した。5.56mm 静音弾「木かげ」を21発。拠点で開ける。 | cat=hard kg=0.32 1x1 parcel=a556_tk_shade:21
    cs_carton_0eb | 5.56mm・木かげの常用箱 | 常60発 | cs_carton.30 #685b65 #79bdf1 *star4 | 3800 | 3 | 出荷の日に大雨が降った。5.56mm 静音弾「木かげ」を60発。拠点で開ける。 | cat=hard kg=0.78 1x1 parcel=a556_tk_shade:60
    cs_carton_0ec | 5.56mm・木かげの補給箱 | 補102発 | cs_carton.34 #406498 #deadaf *crab | 6460 | 3 | 旧い型を直して作った。5.56mm 静音弾「木かげ」を102発。拠点で開ける。 | cat=hard kg=1.29 2x1 parcel=a556_tk_shade:102
    cs_carton_0ed | 6.8mm・桃のほおの試し包 | 試18発 | cs_carton.13 #6d7b92 #deadaf *star4 | 1330 | 3 | 旧い型を直して作った。6.8mm 軟頭弾「桃のほお」を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a68_tk_dawn:18
    cs_carton_0ee | 6.8mm・桃のほおの常用箱 | 常50発 | cs_carton.26 #927053 #82d3d5 *star | 3680 | 3 | あの夜、波止場に残された一品。6.8mm 軟頭弾「桃のほお」を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a68_tk_dawn:50
    cs_carton_0ef | 6.8mm・桃のほおの補給箱 | 補85発 | cs_carton.33 #4d7569 #d4e9f7 *note | 6250 | 3 | 沖合の船団から届いた。6.8mm 軟頭弾「桃のほお」を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a68_tk_dawn:85
    cs_carton_0eg | 5.6mm・水の星の試し包 | 試31発 | cs_carton.7 #7c5853 #eae5ba *hex | 640 | 3 | 出荷の日に大雨が降った。5.6mm 曳光弾「水の星」を31発。拠点で開ける。 | cat=hard kg=0.16 1x1 parcel=a22_tk_glow:31
    cs_carton_0eh | 5.6mm・水の星の常用箱 | 常90発 | cs_carton.28 #596985 #eae5ba *mount | 1840 | 3 | 海辺で働く人に先に回された。5.6mm 曳光弾「水の星」を90発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a22_tk_glow:90
    cs_carton_0ei | 5.6mm・水の星の補給箱 | 補153発 | cs_carton.36 #935632 #82d3d5 *hex | 3130 | 3 | 船の整備帳に受領の印がある。5.6mm 曳光弾「水の星」を153発。拠点で開ける。 | cat=hard kg=0.52 2x1 parcel=a22_tk_glow:153
    cs_carton_0ej | 5.7mm・笹の先の試し包 | 試21発 | cs_carton.10 #784b43 #eae5ba *hex | 1910 | 3 | 船の道具部屋で手入れされていた。5.7mm 硬芯弾「笹の先」を21発。拠点で開ける。 | cat=hard kg=0.19 1x1 parcel=a57_tk_reed:21
    cs_carton_0ek | 5.7mm・笹の先の常用箱 | 常60発 | cs_carton.16 #353b45 #94cbc3 *star | 5450 | 3 | 保管箱には小さな潮だまりの跡。5.7mm 硬芯弾「笹の先」を60発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a57_tk_reed:60
    cs_carton_0el | 5.7mm・笹の先の補給箱 | 補102発 | cs_carton.32 #6e627d #f59465 *wave | 9260 | 3 | 箱に出荷の日だけを打った。5.7mm 硬芯弾「笹の先」を102発。拠点で開ける。 | cat=hard kg=0.68 2x1 parcel=a57_tk_reed:102
    cs_carton_0em | 20ga・川原石の試し包 | 試11発 | cs_carton.7 #6d7b92 #f59465 *paw | 1310 | 3 | 船具屋の棚に長く置かれていた。20ga 一粒弾「川原石」を11発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a20_tk_jet:11
    cs_carton_0en | 20ga・川原石の常用箱 | 常30発 | cs_carton.27 #6a7180 #96d0d4 *arrow | 3550 | 3 | 夜市にだけ荷を出す職人の品。20ga 一粒弾「川原石」を30発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a20_tk_jet:30
    cs_carton_0eo | 20ga・川原石の補給箱 | 補51発 | cs_carton.32 #655446 #deadaf *band | 6040 | 3 | 桟橋で拾った品書きにも載っていた。20ga 一粒弾「川原石」を51発。拠点で開ける。 | cat=hard kg=1.7 2x1 parcel=a20_tk_jet:51
    cs_carton_0ep | 11.4mm・糸車の試し包 | 試18発 | cs_carton.13 #6a7180 #fae59f *star | 1440 | 3 | 桟橋で拾った品書きにも載っていた。11.4mm 曳光弾「糸車」を18発。拠点で開ける。 | cat=hard kg=0.44 1x1 parcel=a45_tk_loom:18
    cs_carton_0eq | 11.4mm・糸車の常用箱 | 常50発 | cs_carton.30 #7c5853 #96d0d4 *cat | 3980 | 3 | 海霧の切れ間を縫って運び込んだ。11.4mm 曳光弾「糸車」を50発。拠点で開ける。 | cat=hard kg=1.12 1x1 parcel=a45_tk_loom:50
    cs_carton_0er | 11.4mm・糸車の補給箱 | 補85発 | cs_carton.41 #425262 #fca34e *crown | 6770 | 3 | 古い作業日誌の図案を起こした。11.4mm 曳光弾「糸車」を85発。拠点で開ける。 | cat=hard kg=1.85 2x1 parcel=a45_tk_loom:85
    cs_carton_0es | 5.45mm・冬ごもりの試し包 | 試21発 | cs_carton.5 #60738a #e5ae59 *paw | 2210 | 3 | 船頭が代金の代わりに置いていった。5.45mm 静音弾「冬ごもり」を21発。拠点で開ける。 | cat=hard kg=0.3 1x1 parcel=a545_tk_gull:21
    cs_carton_0et | 5.45mm・冬ごもりの常用箱 | 常60発 | cs_carton.16 #717667 #96d0d4 *flame | 6310 | 3 | 埠頭の仲買が押さえた品。5.45mm 静音弾「冬ごもり」を60発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_tk_gull:60
    cs_carton_0eu | 5.45mm・冬ごもりの補給箱 | 補102発 | cs_carton.33 #a98557 #82d3d5 *cat | 10720 | 4 | 三つの島で持ち回りで作る。5.45mm 静音弾「冬ごもり」を102発。拠点で開ける。 | cat=hard kg=1.19 2x1 parcel=a545_tk_gull:102
    cs_carton_0ev | 7.62mm・帆の上の試し包 | 試14発 | cs_carton.15 #546551 #e5ae59 *crane | 1390 | 3 | 古い作業日誌の図案を起こした。7.62mm 曳光弾「帆の上」を14発。拠点で開ける。 | cat=hard kg=0.43 1x1 parcel=a762_tk_sail:14
    cs_carton_0ew | 7.62mm・帆の上の常用箱 | 常40発 | cs_carton.24 #5a704e #96d0d4 *star4 | 3960 | 3 | 船の整備帳に受領の印がある。7.62mm 曳光弾「帆の上」を40発。拠点で開ける。 | cat=hard kg=1.11 1x1 parcel=a762_tk_sail:40
    cs_carton_0ex | 7.62mm・帆の上の補給箱 | 補68発 | cs_carton.36 #935632 #82d3d5 *bird | 6730 | 3 | 海辺で働く人に先に回された。7.62mm 曳光弾「帆の上」を68発。拠点で開ける。 | cat=hard kg=1.83 2x1 parcel=a762_tk_sail:68
    cs_carton_0ey | 12.7mm・潮の間の試し包 | 試4発 | cs_carton.12 #497264 #a5d4ad *hex | 3720 | 3 | 港の決める検査を通った品。12.7mm 静音弾「潮の間」を4発。拠点で開ける。 | cat=hard kg=0.51 1x1 parcel=a127_tk_salt:4
    cs_carton_0ez | 12.7mm・潮の間の常用箱 | 常10発 | cs_carton.20 #657348 #deadaf *band | 9290 | 3 | 渡し舟で島から届く。12.7mm 静音弾「潮の間」を10発。拠点で開ける。 | cat=hard kg=1.19 1x1 parcel=a127_tk_salt:10
    cs_carton_0f0 | 12.7mm・潮の間の補給箱 | 補17発 | cs_carton.35 #477392 #96d0d4 *tower | 15780 | 4 | 海霧の切れ間を縫って運び込んだ。12.7mm 静音弾「潮の間」を17発。拠点で開ける。 | cat=hard kg=1.97 2x1 parcel=a127_tk_salt:17
    cs_carton_0f1 | 8.6mm・赤い波の試し包 | 試7発 | cs_carton.5 #497264 #eae5ba *snow | 5720 | 4 | 浮き桟橋の定番品。8.6mm 押し弾「赤い波」を7発。拠点で開ける。 | cat=hard kg=0.42 1x1 parcel=a86_tk_red:7
    cs_carton_0f2 | 8.6mm・赤い波の常用箱 | 常20発 | cs_carton.16 #835245 #fae59f *leaf | 16320 | 4 | 月に一便の小船で届く。8.6mm 押し弾「赤い波」を20発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a86_tk_red:20
    cs_carton_0f3 | 8.6mm・赤い波の補給箱 | 補34発 | cs_carton.41 #967f64 #eae5ba *star | 27750 | 4 | 潮が引いた時だけ開く工房から来た。8.6mm 押し弾「赤い波」を34発。拠点で開ける。 | cat=hard kg=1.8 2x1 parcel=a86_tk_red:34
    cs_carton_0f4 | 6.8mm・火打ちの試し包 | 試18発 | cs_carton.11 #4d7569 #e9ce88 *crab | 4370 | 4 | 一年越しに注文主へ届いた。6.8mm 硬芯弾「火打ち」を18発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a68_tk_flint:18
    cs_carton_0f5 | 6.8mm・火打ちの常用箱 | 常50発 | cs_carton.31 #7c5853 #e5ae59 *tri | 12140 | 4 | 波をかぶる職場からの注文品。6.8mm 硬芯弾「火打ち」を50発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a68_tk_flint:50
    cs_carton_0f6 | 6.8mm・火打ちの補給箱 | 補85発 | cs_carton.44 #935632 #e9ce88 *mount | 20640 | 4 | 港の倉で整備した。6.8mm 硬芯弾「火打ち」を85発。拠点で開ける。 | cat=hard kg=1.59 2x1 parcel=a68_tk_flint:85
    cs_carton_0f7 | 9.1mm・舟つなぎの試し包 | 試18発 | cs_carton.2 #5b7374 #deadaf *note | 2390 | 4 | 桟橋で拾った品書きにも載っていた。9.1mm 静音弾「舟つなぎ」を18発。拠点で開ける。 | cat=hard kg=0.33 1x1 parcel=a357_tk_moor:18
    cs_carton_0f8 | 9.1mm・舟つなぎの常用箱 | 常50発 | cs_carton.24 #425262 #c1e4be *band | 6630 | 4 | 夜番の腰袋に収まっていた。9.1mm 静音弾「舟つなぎ」を50発。拠点で開ける。 | cat=hard kg=0.81 1x1 parcel=a357_tk_moor:50
    cs_carton_0f9 | 9.1mm・舟つなぎの補給箱 | 補85発 | cs_carton.38 #546551 #a5d4ad *gear | 11280 | 4 | 出港前の船へ運ぶはずの品。9.1mm 静音弾「舟つなぎ」を85発。拠点で開ける。 | cat=hard kg=1.34 2x1 parcel=a357_tk_moor:85
    cs_carton_0fa | 12ga・魚のうろこの試し包 | 試8発 | cs_carton.0 #346b77 #a5d4ad *wave | 1250 | 4 | 大橋の下の売店が取り寄せた。12ga 散弾「魚のうろこ」を8発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a12_tk_scale:8
    cs_carton_0fb | 12ga・魚のうろこの常用箱 | 常24発 | cs_carton.27 #6d7b92 #94cbc3 *hex | 3750 | 4 | 月に一便の小船で届く。12ga 散弾「魚のうろこ」を24発。拠点で開ける。 | cat=hard kg=1.05 1x1 parcel=a12_tk_scale:24
    cs_carton_0fc | 12ga・魚のうろこの補給箱 | 補41発 | cs_carton.33 #967f64 #c1e4be *drop | 6400 | 4 | 倉持ちの船主の特注品。12ga 散弾「魚のうろこ」を41発。拠点で開ける。 | cat=hard kg=1.75 2x1 parcel=a12_tk_scale:41
    cs_carton_0fd | 7.62mm短・鉄の輪の試し包 | 試18発 | cs_carton.1 #7e7261 #e5ae59 *cat | 4040 | 4 | 埠頭の仲買が押さえた品。7.62mm短 押し弾「鉄の輪」を18発。拠点で開ける。 | cat=hard kg=0.41 1x1 parcel=a762s_tk_rail:18
    cs_carton_0fe | 7.62mm短・鉄の輪の常用箱 | 常50発 | cs_carton.26 #5a704e #eae5ba *maple | 11220 | 4 | 箱に出荷の日だけを打った。7.62mm短 押し弾「鉄の輪」を50発。拠点で開ける。 | cat=hard kg=1.01 1x1 parcel=a762s_tk_rail:50
    cs_carton_0ff | 7.62mm短・鉄の輪の補給箱 | 補85発 | cs_carton.40 #655446 #c1e4be *note | 19080 | 4 | 長旅の末に浜へ届いた。7.62mm短 押し弾「鉄の輪」を85発。拠点で開ける。 | cat=hard kg=1.68 2x1 parcel=a762s_tk_rail:85
    cs_carton_0fg | 12.7mm・大灯台の試し包 | 試4発 | cs_carton.13 #657348 #e5ae59 *maple | 7350 | 5 | 海辺で働く人に先に回された。12.7mm 曳光弾「大灯台」を4発。拠点で開ける。 | cat=hard kg=0.54 1x1 parcel=a127_tk_beacon:4
    cs_carton_0fh | 12.7mm・大灯台の常用箱 | 常10発 | cs_carton.20 #657348 #deadaf *snow | 18360 | 5 | 浜の組合が数をそろえた。12.7mm 曳光弾「大灯台」を10発。拠点で開ける。 | cat=hard kg=1.26 1x1 parcel=a127_tk_beacon:10
    cs_carton_0fi | 12.7mm・大灯台の補給箱 | 補17発 | cs_carton.41 #596985 #82d3d5 *bird | 31220 | 5 | 海辺で働く人に先に回された。12.7mm 曳光弾「大灯台」を17発。拠点で開ける。 | cat=hard kg=2.1 2x1 parcel=a127_tk_beacon:17
    cs_carton_0fj | 8.6mm・海の氷柱の試し包 | 試7発 | cs_carton.11 #497264 #e5ae59 *ship | 6430 | 5 | 荷札には入港の印が二つ。8.6mm 硬芯弾「海の氷柱」を7発。拠点で開ける。 | cat=hard kg=0.37 1x1 parcel=a86_tk_ice:7
    cs_carton_0fk | 8.6mm・海の氷柱の常用箱 | 常20発 | cs_carton.20 #546551 #deadaf *arrow | 18360 | 5 | 入江の奥の工場で作られる。8.6mm 硬芯弾「海の氷柱」を20発。拠点で開ける。 | cat=hard kg=0.94 1x1 parcel=a86_tk_ice:20
    cs_carton_0fl | 8.6mm・海の氷柱の補給箱 | 補34発 | cs_carton.42 #9c5549 #e9ce88 *snow | 31220 | 5 | 代金は港を出た時に払う約束だった。8.6mm 硬芯弾「海の氷柱」を34発。拠点で開ける。 | cat=hard kg=1.56 2x1 parcel=a86_tk_ice:34
    cs_carton_0fm | 5.6mm・岩戸の組み箱 | 組100発 | cs_carton.62 #6d7b92 #96d0d4 *quarter | 1590 | 3 | 海霧の切れ間を縫って運び込んだ。5.6mmの残り弾「麦くず」と競技弾「細波」を各50発。拠点で開ける。 | cat=hard kg=0.44 1x1 parcel=a22_tk_straw:50,a22_mt:50
    cs_carton_0fn | 5.6mm・夕映の組み箱 | 組100発 | cs_carton.54 #88764a #e5ae59 *drop | 1790 | 3 | 引き揚げ船の整備班に好まれた。5.6mmの競技弾「細波」と平頭弾を各50発。拠点で開ける。 | cat=hard kg=0.41 1x1 parcel=a22_mt:50,a22_sp:50
    cs_carton_0fo | 5.6mm・飛沫の組み箱 | 組100発 | cs_carton.62 #835245 #eb886b *anchor | 1480 | 2 | 旧い型を直して作った。5.6mmの平頭弾と静音弾を各50発。拠点で開ける。 | cat=hard kg=0.41 1x1 parcel=a22_sp:50,a22_sub:50
    cs_carton_0fp | 5.6mm・雨宿りの組み箱 | 組100発 | cs_carton.62 #7e7261 #deadaf *crown | 1790 | 3 | 入江の奥の工場で作られる。5.6mmの静音弾と弾「朝露」を各50発。拠点で開ける。 | cat=hard kg=0.41 1x1 parcel=a22_sub:50,a22_cove:50
    cs_carton_0fq | 5.6mm・浜影の組み箱 | 組100発 | cs_carton.57 #497264 #79bdf1 *crab | 2400 | 3 | 船台の職人が選んだ。5.6mmの弾「朝露」と鋼芯弾を各50発。拠点で開ける。 | cat=hard kg=0.41 1x1 parcel=a22_cove:50,a22_ap:50
    cs_carton_0fr | 5.6mm・灰波の組み箱 | 組100発 | cs_carton.52 #417573 #d4e9f7 *paw | 1840 | 3 | 浜の組合が数をそろえた。5.6mmの鋼芯弾とFMJ弾を各50発。拠点で開ける。 | cat=hard kg=0.41 1x1 parcel=a22_ap:50,a22_fmj:50
    cs_carton_0fs | 5.6mm・鯨骨の組み箱 | 組100発 | cs_carton.61 #346b77 #eb886b *fish | 1080 | 2 | 大橋の下の売店が取り寄せた。5.6mmのFMJ弾と弾「藻場」を各50発。拠点で開ける。 | cat=hard kg=0.41 1x1 parcel=a22_fmj:50,a22_sail:50
    cs_carton_0ft | 5.6mm・舟番の組み箱 | 組100発 | cs_carton.52 #417573 #c1e4be *fish | 1690 | 3 | 夜番の腰袋に収まっていた。5.6mmの弾「藻場」と曳光弾「水の星」を各50発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a22_sail:50,a22_tk_glow:50
    cs_carton_0fu | 5.6mm・夜波の組み箱 | 組100発 | cs_carton.49 #9c5549 #e9ce88 *sun | 2450 | 4 | 桟橋の朝市に並ぶ品。5.6mmの曳光弾「水の星」と弾「砂粒」を各50発。拠点で開ける。 | cat=hard kg=0.39 1x1 parcel=a22_tk_glow:50,a22_offing:50
    cs_carton_0fv | 11.4mm・織潮の組み箱 | 組56発 | cs_carton.57 #997050 #fca34e *sun | 3970 | 4 | 古い作業日誌の図案を起こした。11.4mmの弾「沈石」と木製弾頭を各28発。拠点で開ける。 | cat=hard kg=0.9 1x1 parcel=a45_offing:28,a45_tr:28
    cs_carton_0fw | 11.4mm・底引きの組み箱 | 組56発 | cs_carton.52 #88764a #deadaf *band | 2260 | 2 | 渡りの船が浜へ残した。11.4mmの木製弾頭と弾「早潮」を各28発。拠点で開ける。 | cat=hard kg=0.9 1x1 parcel=a45_tr:28,a45_sail:28
    cs_carton_0fx | 11.4mm・長浜の組み箱 | 組56発 | cs_carton.61 #477476 #deadaf *mount | 3720 | 3 | 係留索の切れ端で包んであった。11.4mmの弾「早潮」と曳光弾「糸車」を各28発。拠点で開ける。 | cat=hard kg=1.07 1x1 parcel=a45_sail:28,a45_tk_loom:28
    cs_carton_0fy | 11.4mm・朝凪の組み箱 | 組56発 | cs_carton.60 #6e627d #82d3d5 *ship | 5550 | 4 | 潮が引いた時だけ開く工房から来た。11.4mmの曳光弾「糸車」と徹甲弾を各28発。拠点で開ける。 | cat=hard kg=1.07 1x1 parcel=a45_tk_loom:28,a45_ap:28
    cs_carton_0fz | 11.4mm・小潮の組み箱 | 組56発 | cs_carton.53 #6e627d #c1e4be *dot | 4490 | 4 | 運び手は渡し賃をこれで払った。11.4mmの徹甲弾と重弾「焼き石」を各28発。拠点で開ける。 | cat=hard kg=1.1 1x1 parcel=a45_ap:28,a45_tk_stone:28
    cs_carton_0g0 | 11.4mm・雨宿りの組み箱 | 組56発 | cs_carton.56 #88764a #94cbc3 *note | 2660 | 2 | 入江の奥の工場で作られる。11.4mmの重弾「焼き石」と曳光弾を各28発。拠点で開ける。 | cat=hard kg=1.1 1x1 parcel=a45_tk_stone:28,a45_tc:28
    cs_carton_0g1 | 11.4mm・水鏡の組み箱 | 組56発 | cs_carton.50 #927053 #a5d4ad *bird | 2350 | 2 | 北向きの工房で一つずつ仕上げる。11.4mmの曳光弾とFMJ弾を各28発。拠点で開ける。 | cat=hard kg=0.9 1x1 parcel=a45_tc:28,a45_fmj:28
    cs_carton_0g2 | 11.4mm・夜波の組み箱 | 組56発 | cs_carton.61 #477476 #deadaf *ring | 2800 | 2 | 桟橋の朝市に並ぶ品。11.4mmのFMJ弾と大口径HP弾を各28発。拠点で開ける。 | cat=hard kg=0.9 1x1 parcel=a45_fmj:28,a45_sp:28
    cs_carton_0g3 | 11.4mm・砂舟の組み箱 | 組56発 | cs_carton.52 #835245 #d4e9f7 *arrow | 4060 | 3 | 倉の床板の下から出てきた。11.4mmの大口径HP弾と弾「藤壺」を各28発。拠点で開ける。 | cat=hard kg=0.9 1x1 parcel=a45_sp:28,a45_cove:28
    cs_carton_0g4 | 5.7mm・塩樽の組み箱 | 組66発 | cs_carton.52 #655446 #fca34e *crane | 6700 | 4 | 長旅の末に浜へ届いた。5.7mmの弾「羽針」と演習弾を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_offing:33,a57_tr:33
    cs_carton_0g5 | 5.7mm・網倉の組み箱 | 組66発 | cs_carton.58 #596985 #eb886b *band | 3440 | 3 | 港の倉で整備した。5.7mmの演習弾と曳光弾を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_tr:33,a57_tc:33
    cs_carton_0g6 | 5.7mm・潮輪の組み箱 | 組66発 | cs_carton.55 #353b45 #fca34e *arrow | 3510 | 3 | 船頭が代金の代わりに置いていった。5.7mmの曳光弾と弾「糸雨」を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_tc:33,a57_shore:33
    cs_carton_0g7 | 5.7mm・雨宿りの組み箱 | 組66発 | cs_carton.49 #546551 #deadaf *maple | 3570 | 3 | 入江の奥の工場で作られる。5.7mmの弾「糸雨」と弾「潮風」を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_shore:33,a57_sail:33
    cs_carton_0g8 | 5.7mm・舟番の組み箱 | 組66発 | cs_carton.58 #546551 #96d0d4 *shield | 3710 | 3 | 夜番の腰袋に収まっていた。5.7mmの弾「潮風」とFMJ弾を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_sail:33,a57_fmj:33
    cs_carton_0g9 | 5.7mm・波頭の組み箱 | 組66発 | cs_carton.63 #685b65 #f59465 *crane | 4950 | 3 | 夜明けの船荷に紛れていた。5.7mmのFMJ弾と弾「荒磯」を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_fmj:33,a57_cove:33
    cs_carton_0ga | 5.7mm・明け浜の組み箱 | 組66発 | cs_carton.62 #6e627d #fca34e *flower | 5900 | 3 | 船から船へと渡り歩いた。5.7mmの弾「荒磯」と軟頭弾を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_cove:33,a57_sp:33
    cs_carton_0gb | 5.7mm・藍島の組み箱 | 組66発 | cs_carton.59 #927053 #eae5ba *gear | 8080 | 4 | 代金は港を出た時に払う約束だった。5.7mmの軟頭弾と徹甲弾「棘」を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_sp:33,a57_ap:33
    cs_carton_0gc | 5.7mm・潮待ちの組み箱 | 組66発 | cs_carton.48 #5b7374 #d9d5fe *arrow | 8290 | 4 | 桟橋で拾った品書きにも載っていた。5.7mmの徹甲弾「棘」と亜音速弾を各33発。拠点で開ける。 | cat=hard kg=0.46 1x1 parcel=a57_ap:33,a57_sub:33
    cs_carton_0gd | 6.8mm・砂舟の組み箱 | 組56発 | cs_carton.58 #835245 #d4e9f7 *fish | 5430 | 3 | 倉の床板の下から出てきた。6.8mmの狩猟弾と軟頭弾「桃のほお」を各28発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a68_sp:28,a68_tk_dawn:28
    cs_carton_0ge | 6.8mm・港外の組み箱 | 組56発 | cs_carton.60 #465c67 #eb886b *tri | 8860 | 4 | 川を下って浜へ届く。6.8mmの軟頭弾「桃のほお」と硬芯弾「火打ち」を各28発。拠点で開ける。 | cat=hard kg=0.99 1x1 parcel=a68_tk_dawn:28,a68_tk_flint:28
    cs_carton_0gf | 6.8mm・片帆の組み箱 | 組56発 | cs_carton.51 #717667 #eae5ba *quarter | 8940 | 4 | 船の道具部屋で手入れされていた。6.8mmの硬芯弾「火打ち」と曳光弾「松あかり」を各28発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a68_tk_flint:28,a68_tk_pine:28
    cs_carton_0gg | 6.8mm・水鏡の組み箱 | 組56発 | cs_carton.48 #9c5549 #a5d4ad *maple | 4030 | 3 | 北向きの工房で一つずつ仕上げる。6.8mmの曳光弾「松あかり」と弾「青鷺」を各28発。拠点で開ける。 | cat=hard kg=0.99 1x1 parcel=a68_tk_pine:28,a68_shore:28
    cs_carton_0gh | 6.8mm・灰波の組み箱 | 組56発 | cs_carton.59 #546551 #deadaf *bird | 4630 | 3 | 浜の組合が数をそろえた。6.8mmの弾「青鷺」と曳光弾を各28発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a68_shore:28,a68_tc:28
    cs_carton_0gi | 6.8mm・小舟の組み箱 | 組56発 | cs_carton.57 #784b43 #94cbc3 *eye | 6350 | 3 | 波打ち際の小さな店で売る。6.8mmの曳光弾と重頭静音弾を各28発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a68_tc:28,a68_sub:28
    cs_carton_0gj | 6.8mm・水脈の組み箱 | 組56発 | cs_carton.58 #667776 #fae59f *sun | 8400 | 3 | 新しい包み紙の端に潮の跡。6.8mmの重頭静音弾と鋼芯弾を各28発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a68_sub:28,a68_ap:28
    cs_carton_0gk | 6.8mm・緑湾の組み箱 | 組56発 | cs_carton.56 #6e627d #fae59f *crab | 13060 | 5 | 倉持ちの船主の特注品。6.8mmの鋼芯弾と弾「玄武」を各28発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a68_ap:28,a68_offing:28
    cs_carton_0gl | 6.8mm・橋守の組み箱 | 組56発 | cs_carton.62 #353b45 #82d3d5 *cat | 13800 | 5 | 波をかぶる職場からの注文品。6.8mmの弾「玄武」と弾「薄明」を各28発。拠点で開ける。 | cat=hard kg=1.02 1x1 parcel=a68_offing:28,a68_cove:28
    cs_carton_0gm | 8.6mm・緑湾の組み箱 | 組22発 | cs_carton.62 #6e627d #fae59f *helm | 12910 | 4 | 倉持ちの船主の特注品。8.6mmの弾「潮路」と弾「紅葉」を各11発。拠点で開ける。 | cat=hard kg=1.05 1x1 parcel=a86_sail:11,a86_cove:11
    cs_carton_0gn | 8.6mm・夕映の組み箱 | 組22発 | cs_carton.57 #7e7261 #d9d5fe *star | 10440 | 4 | 引き揚げ船の整備班に好まれた。8.6mmの弾「紅葉」と静音弾「岸の雪」を各11発。拠点で開ける。 | cat=hard kg=1.09 1x1 parcel=a86_cove:11,a86_tk_bank:11
    cs_carton_0go | 8.6mm・東浜の組み箱 | 組22発 | cs_carton.50 #887158 #deadaf *snow | 12800 | 5 | 沖合の船団から届いた。8.6mmの静音弾「岸の雪」と徹甲弾「錨」を各11発。拠点で開ける。 | cat=hard kg=1.09 1x1 parcel=a86_tk_bank:11,a86_ap:11
    cs_carton_0gp | 8.6mm・潮待ちの組み箱 | 組22発 | cs_carton.62 #5b7374 #fae59f *arrow | 14590 | 5 | 桟橋で拾った品書きにも載っていた。8.6mmの徹甲弾「錨」と大物猟弾を各11発。拠点で開ける。 | cat=hard kg=1.05 1x1 parcel=a86_ap:11,a86_sp:11
    cs_carton_0gq | 8.6mm・橋守の組み箱 | 組22発 | cs_carton.55 #7c5853 #96d0d4 *band | 7800 | 3 | 波をかぶる職場からの注文品。8.6mmの大物猟弾と弾「初霜」を各11発。拠点で開ける。 | cat=hard kg=1.05 1x1 parcel=a86_sp:11,a86_shore:11
    cs_carton_0gr | 8.6mm・藍島の組み箱 | 組22発 | cs_carton.50 #346b77 #e9ce88 *bird | 10720 | 4 | 代金は港を出た時に払う約束だった。8.6mmの弾「初霜」と遠射弾「彼岸」を各11発。拠点で開ける。 | cat=hard kg=1.05 1x1 parcel=a86_shore:11,a86_mt:11
    cs_carton_0gs | 8.6mm・夜波の組み箱 | 組22発 | cs_carton.56 #927053 #deadaf *key | 17730 | 5 | 桟橋の朝市に並ぶ品。8.6mmの遠射弾「彼岸」と硬芯弾「海の氷柱」を各11発。拠点で開ける。 | cat=hard kg=1.04 1x1 parcel=a86_mt:11,a86_tk_ice:11
    cs_carton_0gt | 8.6mm・沖針の組み箱 | 組22発 | cs_carton.48 #655446 #eae5ba *ring | 19980 | 5 | 見本市でひときわ目を引いた。8.6mmの硬芯弾「海の氷柱」と弾「北窓」を各11発。拠点で開ける。 | cat=hard kg=1.04 1x1 parcel=a86_tk_ice:11,a86_offing:11
    cs_carton_0gu | 8.6mm・油桟橋の組み箱 | 組22発 | cs_carton.55 #4d7569 #e9ce88 *leaf | 12910 | 5 | 月に一便の小船で届く。8.6mmの弾「北窓」とFMJ弾を各11発。拠点で開ける。 | cat=hard kg=1.05 1x1 parcel=a86_offing:11,a86_fmj:11
    cs_carton_0gv | 12.7mm・明け浜の組み箱 | 組12発 | cs_carton.58 #596985 #fae59f *hex | 19160 | 5 | 船から船へと渡り歩いた。12.7mmの精密弾「水平線」と徹甲弾「砕氷」を各6発。拠点で開ける。 | cat=hard kg=1.45 1x1 parcel=a127_mt:6,a127_ap:6
    cs_carton_0gw | 12.7mm・緑湾の組み箱 | 組12発 | cs_carton.51 #465c67 #fca34e *shield | 21790 | 5 | 倉持ちの船主の特注品。12.7mmの徹甲弾「砕氷」と弾「海溝」を各6発。拠点で開ける。 | cat=hard kg=1.45 1x1 parcel=a127_ap:6,a127_offing:6
    cs_carton_0gx | 12.7mm・飛沫の組み箱 | 組12発 | cs_carton.52 #4d7569 #deadaf *crab | 14690 | 5 | 旧い型を直して作った。12.7mmの弾「海溝」とFMJ弾を各6発。拠点で開ける。 | cat=hard kg=1.45 1x1 parcel=a127_offing:6,a127_fmj:6
    cs_carton_0gy | 12.7mm・造船台の組み箱 | 組12発 | cs_carton.50 #784b43 #96d0d4 *star | 7590 | 3 | 埠頭の仲買が押さえた品。12.7mmのFMJ弾と弾「大潮」を各6発。拠点で開ける。 | cat=hard kg=1.45 1x1 parcel=a127_fmj:6,a127_shore:6
    cs_carton_0gz | 12.7mm・貝殻の組み箱 | 組12発 | cs_carton.62 #655446 #deadaf *ship | 8940 | 3 | 積み荷には目印の白い糸が結ばれる。12.7mmの弾「大潮」と弾「岬角」を各6発。拠点で開ける。 | cat=hard kg=1.45 1x1 parcel=a127_shore:6,a127_sail:6
    cs_carton_0h0 | 12.7mm・塩樽の組み箱 | 組12発 | cs_carton.48 #655446 #fca34e *mount | 10710 | 4 | 長旅の末に浜へ届いた。12.7mmの弾「岬角」と静音弾「潮の間」を各6発。拠点で開ける。 | cat=hard kg=1.43 1x1 parcel=a127_sail:6,a127_tk_salt:6
    cs_carton_0h1 | 12.7mm・南岸の組み箱 | 組12発 | cs_carton.56 #717667 #e5ae59 *paw | 11570 | 4 | 荷札には入港の印が二つ。12.7mmの静音弾「潮の間」と火花弾「漁火」を各6発。拠点で開ける。 | cat=hard kg=1.43 1x1 parcel=a127_tk_salt:6,a127_sp:6
    cs_carton_0h2 | 12.7mm・夕貝の組み箱 | 組12発 | cs_carton.57 #655446 #fca34e *maple | 9670 | 4 | 夜市にだけ荷を出す職人の品。12.7mmの火花弾「漁火」と合図弾「港開き」を各6発。拠点で開ける。 | cat=hard kg=1.47 1x1 parcel=a127_sp:6,a127_tk_dawn:6
    cs_carton_0h3 | 12.7mm・黒瀬の組み箱 | 組12発 | cs_carton.57 #784b43 #eae5ba *dot | 7590 | 3 | 浮き桟橋の定番品。12.7mmの合図弾「港開き」と押し弾「大うねり」を各6発。拠点で開ける。 | cat=hard kg=1.46 1x1 parcel=a127_tk_dawn:6,a127_tk_tide:6
    cs_carton_0h4 | 9.1mm・千鳥の組み箱 | 組56発 | cs_carton.59 #60738a #d4e9f7 *gear | 5750 | 4 | 時化で遅れていた荷の一つ。9.1mmの弾「赤潮」と信号曳光弾を各28発。拠点で開ける。 | cat=hard kg=0.74 1x1 parcel=a357_offing:28,a357_tc:28
    cs_carton_0h5 | 9.1mm・帆綱の組み箱 | 組56発 | cs_carton.50 #353b45 #d4e9f7 *anchor | 2920 | 2 | 保管箱には小さな潮だまりの跡。9.1mmの信号曳光弾と弾「雨宿」を各28発。拠点で開ける。 | cat=hard kg=0.74 1x1 parcel=a357_tc:28,a357_shore:28
    cs_carton_0h6 | 9.1mm・霧明けの組み箱 | 組56発 | cs_carton.51 #6e627d #fae59f *dot | 3380 | 3 | 橋のたもとの工員が分けてくれた。9.1mmの弾「雨宿」と強装HP弾を各28発。拠点で開ける。 | cat=hard kg=0.74 1x1 parcel=a357_shore:28,a357_sp:28
    cs_carton_0h7 | 9.1mm・舟渡しの組み箱 | 組56発 | cs_carton.59 #596985 #eae5ba *flower | 3320 | 3 | 海辺で働く人に先に回された。9.1mmの強装HP弾と鉛平頭弾を各28発。拠点で開ける。 | cat=hard kg=0.74 1x1 parcel=a357_sp:28,a357_tr:28
    cs_carton_0h8 | 9.1mm・小舟の組み箱 | 組56発 | cs_carton.57 #717667 #d4e9f7 *crane | 3660 | 3 | 波打ち際の小さな店で売る。9.1mmの鉛平頭弾と弾「灯芯」を各28発。拠点で開ける。 | cat=hard kg=0.74 1x1 parcel=a357_tr:28,a357_cove:28
    cs_carton_0h9 | 9.1mm・渡り瀬の組み箱 | 組56発 | cs_carton.48 #596985 #a5d4ad *crown | 4000 | 3 | 箱に出荷の日だけを打った。9.1mmの弾「灯芯」と軽弾「笹舟」を各28発。拠点で開ける。 | cat=hard kg=0.79 1x1 parcel=a357_cove:28,a357_tk_boat:28
    cs_carton_0ha | 9.1mm・港外の組み箱 | 組56発 | cs_carton.49 #546567 #e9ce88 *bird | 5260 | 4 | 川を下って浜へ届く。9.1mmの軽弾「笹舟」と徹甲弾を各28発。拠点で開ける。 | cat=hard kg=0.79 1x1 parcel=a357_tk_boat:28,a357_ap:28
    cs_carton_0hb | 9.1mm・織潮の組み箱 | 組56発 | cs_carton.54 #88764a #fca34e *dot | 6920 | 4 | 古い作業日誌の図案を起こした。9.1mmの徹甲弾と選別弾「玄」を各28発。拠点で開ける。 | cat=hard kg=0.74 1x1 parcel=a357_ap:28,a357_mt:28
    cs_carton_0hc | 9.1mm・油桟橋の組み箱 | 組56発 | cs_carton.59 #685b65 #94cbc3 *tower | 4060 | 3 | 月に一便の小船で届く。9.1mmの選別弾「玄」とFMJ弾を各28発。拠点で開ける。 | cat=hard kg=0.74 1x1 parcel=a357_mt:28,a357_fmj:28
    cs_carton_0hd | 5.45mm・麦舟の組み箱 | 組66発 | cs_carton.58 #784b43 #79bdf1 *crown | 4550 | 3 | 港の決める検査を通った品。5.45mmの静音弾「冬ごもり」と訓練弾を各33発。拠点で開ける。 | cat=hard kg=0.76 1x1 parcel=a545_tk_gull:33,a545_tr:33
    cs_carton_0he | 5.45mm・浜影の組み箱 | 組66発 | cs_carton.61 #997050 #eb886b *dot | 2830 | 2 | 船台の職人が選んだ。5.45mmの訓練弾と曳光弾を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_tr:33,a545_tc:33
    cs_carton_0hf | 5.45mm・霧明けの組み箱 | 組66発 | cs_carton.51 #6e627d #fae59f *sun | 3980 | 3 | 橋のたもとの工員が分けてくれた。5.45mmの曳光弾と軟頭弾を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_tc:33,a545_sp:33
    cs_carton_0hg | 5.45mm・名残浦の組み箱 | 組66発 | cs_carton.52 #6a7180 #96d0d4 *key | 3300 | 3 | 海沿いの作業場で仕上げた。5.45mmの軟頭弾と古い弾「夕の笛」を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_sp:33,a545_tk_horn:33
    cs_carton_0hh | 5.45mm・灰島の組み箱 | 組66発 | cs_carton.51 #596985 #e5ae59 *leaf | 4380 | 3 | 木箱の内側に届け先の地図がある。5.45mmの古い弾「夕の笛」と鉄芯弾を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_tk_horn:33,a545_ap:33
    cs_carton_0hi | 5.45mm・帆綱の組み箱 | 組66発 | cs_carton.52 #667776 #e9ce88 *helm | 4520 | 3 | 保管箱には小さな潮だまりの跡。5.45mmの鉄芯弾とFMJ弾を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_ap:33,a545_fmj:33
    cs_carton_0hj | 5.45mm・緑湾の組み箱 | 組66発 | cs_carton.62 #465c67 #c1e4be *dot | 3640 | 3 | 倉持ちの船主の特注品。5.45mmのFMJ弾と弾「夜霧」を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_fmj:33,a545_sail:33
    cs_carton_0hk | 5.45mm・灰波の組み箱 | 組66発 | cs_carton.61 #657348 #deadaf *band | 8760 | 4 | 浜の組合が数をそろえた。5.45mmの弾「夜霧」と徹甲弾「千枚」を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_sail:33,a545_ap2:33
    cs_carton_0hl | 5.45mm・検潮の組み箱 | 組66発 | cs_carton.49 #657348 #79bdf1 *sun | 9970 | 4 | 油紙に包んで船で送る。5.45mmの徹甲弾「千枚」と選抜弾「千鳥」を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a545_ap2:33,a545_mt:33
    cs_carton_0hm | 5.56mm・霧明けの組み箱 | 組66発 | cs_carton.50 #9c5549 #c1e4be *maple | 4520 | 3 | 橋のたもとの工員が分けてくれた。5.56mmの訓練弾と割裂弾「ざくろ」を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_tr:33,a556_fr:33
    cs_carton_0hn | 5.56mm・千鳥の組み箱 | 組66発 | cs_carton.61 #353b45 #deadaf *ring | 4780 | 3 | 時化で遅れていた荷の一つ。5.56mmの割裂弾「ざくろ」とFMJ弾を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_fr:33,a556_fmj:33
    cs_carton_0ho | 5.56mm・水先の組み箱 | 組66発 | cs_carton.56 #406498 #96d0d4 *crab | 3170 | 2 | 三つの島で持ち回りで作る。5.56mmのFMJ弾と曳光弾を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_fmj:33,a556_tc:33
    cs_carton_0hp | 5.56mm・水鏡の組み箱 | 組66発 | cs_carton.48 #9c5549 #f59465 *moon | 6000 | 3 | 北向きの工房で一つずつ仕上げる。5.56mmの曳光弾と精密弾「夕凪」を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_tc:33,a556_mt:33
    cs_carton_0hq | 5.56mm・舟番の組み箱 | 組66発 | cs_carton.57 #417573 #c1e4be *shield | 6200 | 3 | 夜番の腰袋に収まっていた。5.56mmの精密弾「夕凪」と静音弾「木かげ」を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_mt:33,a556_tk_shade:33
    cs_carton_0hr | 5.56mm・銀笛の組み箱 | 組66発 | cs_carton.55 #655446 #82d3d5 *bars | 5790 | 3 | あの夜、波止場に残された一品。5.56mmの静音弾「木かげ」と弾「石切」を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_tk_shade:33,a556_cove:33
    cs_carton_0hs | 5.56mm・夕貝の組み箱 | 組66発 | cs_carton.50 #6a7180 #c1e4be *key | 6740 | 3 | 夜市にだけ荷を出す職人の品。5.56mmの弾「石切」とAP弾を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_cove:33,a556_ap:33
    cs_carton_0ht | 5.56mm・藻浜の組み箱 | 組66発 | cs_carton.60 #425262 #deadaf *snow | 5460 | 3 | 渡し舟で島から届く。5.56mmのAP弾と軟頭弾を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_ap:33,a556_sp:33
    cs_carton_0hu | 5.56mm・雨宿りの組み箱 | 組66発 | cs_carton.51 #88764a #deadaf *drop | 9330 | 5 | 入江の奥の工場で作られる。5.56mmの軟頭弾と徹甲弾「金床」を各33発。拠点で開ける。 | cat=hard kg=0.86 1x1 parcel=a556_sp:33,a556_ap2:33
    cs_carton_0hv | 7.62mm・油桟橋の組み箱 | 組44発 | cs_carton.48 #835245 #d4e9f7 *band | 9950 | 5 | 月に一便の小船で届く。7.62mmのAP弾と弾「岩戸」を各22発。拠点で開ける。 | cat=hard kg=0.94 1x1 parcel=a762_ap:22,a762_offing:22
    cs_carton_0hw | 7.62mm・潮輪の組み箱 | 組44発 | cs_carton.63 #477392 #d9d5fe *band | 8420 | 5 | 船頭が代金の代わりに置いていった。7.62mmの弾「岩戸」と弾「瀬戸」を各22発。拠点で開ける。 | cat=hard kg=0.94 1x1 parcel=a762_offing:22,a762_shore:22
    cs_carton_0hx | 7.62mm・岩戸の組み箱 | 組44発 | cs_carton.54 #667776 #82d3d5 *shield | 3120 | 2 | 海霧の切れ間を縫って運び込んだ。7.62mmの弾「瀬戸」と曳光弾を各22発。拠点で開ける。 | cat=hard kg=1.03 1x1 parcel=a762_shore:22,a762_tc:22
    cs_carton_0hy | 7.62mm・片帆の組み箱 | 組44発 | cs_carton.56 #784b43 #f59465 *tri | 4850 | 3 | 船の道具部屋で手入れされていた。7.62mmの曳光弾と弾「水鳥」を各22発。拠点で開ける。 | cat=hard kg=1.03 1x1 parcel=a762_tc:22,a762_sail:22
    cs_carton_0hz | 7.62mm・夕映の組み箱 | 組44発 | cs_carton.63 #7e7261 #82d3d5 *bird | 4180 | 3 | 引き揚げ船の整備班に好まれた。7.62mmの弾「水鳥」とFMJ弾を各22発。拠点で開ける。 | cat=hard kg=0.94 1x1 parcel=a762_sail:22,a762_fmj:22
    cs_carton_0i0 | 7.62mm・浮き橋の組み箱 | 組44発 | cs_carton.56 #667776 #c1e4be *shield | 2290 | 2 | 小島の工場の最後の出荷品。7.62mmのFMJ弾と旧式余剰弾を各22発。拠点で開ける。 | cat=hard kg=1.03 1x1 parcel=a762_fmj:22,a762_old:22
    cs_carton_0i1 | 7.62mm・白湾の組み箱 | 組44発 | cs_carton.63 #465c67 #e9ce88 *anchor | 8310 | 5 | 故障した船の荷から回収した。7.62mmの旧式余剰弾と徹甲弾「穿孔」を各22発。拠点で開ける。 | cat=hard kg=1.12 1x1 parcel=a762_old:22,a762_ap2:22
    cs_carton_0i2 | 7.62mm・貝殻の組み箱 | 組44発 | cs_carton.63 #835245 #fca34e *helm | 9360 | 5 | 積み荷には目印の白い糸が結ばれる。7.62mmの徹甲弾「穿孔」と曳光弾「帆の上」を各22発。拠点で開ける。 | cat=hard kg=1.17 1x1 parcel=a762_ap2:22,a762_tk_sail:22
    cs_carton_0i3 | 7.62mm・舟渡しの組み箱 | 組44発 | cs_carton.51 #657348 #e5ae59 *shield | 7030 | 4 | 海辺で働く人に先に回された。7.62mmの曳光弾「帆の上」と弾「銀線」を各22発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a762_tk_sail:22,a762_cove:22
    cs_carton_0i4 | 9mm・舟番の組み箱 | 組66発 | cs_carton.62 #425262 #c1e4be *ring | 2330 | 3 | 夜番の腰袋に収まっていた。9mmの訓練弾と弾「砂嘴」を各33発。拠点で開ける。 | cat=hard kg=0.59 1x1 parcel=a9_tr:33,a9mm_cove:33
    cs_carton_0i5 | 9mm・朝凪の組み箱 | 組66発 | cs_carton.56 #935632 #82d3d5 *tri | 2390 | 3 | 潮が引いた時だけ開く工房から来た。9mmの弾「砂嘴」と弾「凪足」を各33発。拠点で開ける。 | cat=hard kg=0.59 1x1 parcel=a9mm_cove:33,a9mm_shore:33
    cs_carton_0i6 | 9mm・水先の組み箱 | 組66発 | cs_carton.49 #477392 #d9d5fe *maple | 2660 | 3 | 三つの島で持ち回りで作る。9mmの弾「凪足」と競技弾「真砂」を各33発。拠点で開ける。 | cat=hard kg=0.59 1x1 parcel=a9mm_shore:33,a9_mt:33
    cs_carton_0i7 | 9mm・網倉の組み箱 | 組66発 | cs_carton.57 #596985 #e9ce88 *tri | 5020 | 4 | 港の倉で整備した。9mmの競技弾「真砂」と弾「海針」を各33発。拠点で開ける。 | cat=hard kg=0.59 1x1 parcel=a9_mt:33,a9mm_offing:33
    cs_carton_0i8 | 9mm・白湾の組み箱 | 組66発 | cs_carton.57 #6e627d #deadaf *sun | 3570 | 4 | 故障した船の荷から回収した。9mmの弾「海針」と軽弾「木の栓」を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a9mm_offing:33,a9_tk_cork:33
    cs_carton_0i9 | 9mm・黒瀬の組み箱 | 組66発 | cs_carton.61 #717667 #eae5ba *paw | 1820 | 2 | 浮き桟橋の定番品。9mmの軽弾「木の栓」と弾「白帯」を各33発。拠点で開ける。 | cat=hard kg=0.72 1x1 parcel=a9_tk_cork:33,a9mm_sail:33
    cs_carton_0ia | 9mm・残月の組み箱 | 組66発 | cs_carton.55 #5a704e #e9ce88 *shield | 2390 | 2 | 出港前の船へ運ぶはずの品。9mmの弾「白帯」と亜音速弾を各33発。拠点で開ける。 | cat=hard kg=0.59 1x1 parcel=a9mm_sail:33,a9_sub:33
    cs_carton_0ib | 9mm・小舟の組み箱 | 組66発 | cs_carton.53 #60738a #79bdf1 *fish | 1960 | 2 | 波打ち際の小さな店で売る。9mmの亜音速弾とFMJ弾を各33発。拠点で開ける。 | cat=hard kg=0.59 1x1 parcel=a9_sub:33,a9_fmj:33
    cs_carton_0ic | 9mm・砂時計の組み箱 | 組66発 | cs_carton.56 #406498 #f59465 *bird | 3910 | 4 | 出荷の日に大雨が降った。9mmのFMJ弾と徹甲弾「錐」を各33発。拠点で開ける。 | cat=hard kg=0.59 1x1 parcel=a9_fmj:33,a9_ap2:33
    cs_carton_0id | 7.62mm短・残月の組み箱 | 組56発 | cs_carton.51 #935632 #94cbc3 *shield | 6060 | 3 | 出港前の船へ運ぶはずの品。7.62mm短の亜音速弾と選別弾「ブリ」を各28発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a762s_sub:28,a762s_mt:28
    cs_carton_0ie | 7.62mm短・舟番の組み箱 | 組56発 | cs_carton.59 #546551 #fae59f *hex | 5090 | 3 | 夜番の腰袋に収まっていた。7.62mm短の選別弾「ブリ」と重弾「渡り板」を各28発。拠点で開ける。 | cat=hard kg=0.99 1x1 parcel=a762s_mt:28,a762s_tk_plank:28
    cs_carton_0if | 7.62mm短・漁り火の組み箱 | 組56発 | cs_carton.51 #346b77 #79bdf1 *drop | 3800 | 3 | 埠頭の修理会に出た品。7.62mm短の重弾「渡り板」と弾「船底」を各28発。拠点で開ける。 | cat=hard kg=0.99 1x1 parcel=a762s_tk_plank:28,a762s_sail:28
    cs_carton_0ig | 7.62mm短・網倉の組み箱 | 組56発 | cs_carton.56 #596985 #e9ce88 *wave | 7940 | 4 | 港の倉で整備した。7.62mm短の弾「船底」と弾「灯標」を各28発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a762s_sail:28,a762s_offing:28
    cs_carton_0ih | 7.62mm短・底引きの組み箱 | 組56発 | cs_carton.53 #425262 #fae59f *flame | 6950 | 4 | 渡りの船が浜へ残した。7.62mm短の弾「灯標」とFMJ弾を各28発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a762s_offing:28,a762s_fmj:28
    cs_carton_0ii | 7.62mm短・小潮の組み箱 | 組56発 | cs_carton.51 #465c67 #fca34e *cat | 4630 | 3 | 運び手は渡し賃をこれで払った。7.62mm短のFMJ弾と鉄芯弾を各28発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a762s_fmj:28,a762s_ap:28
    cs_carton_0ij | 7.62mm短・麦舟の組み箱 | 組56発 | cs_carton.55 #60738a #a5d4ad *band | 4570 | 3 | 港の決める検査を通った品。7.62mm短の鉄芯弾と弾「岸辺」を各28発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a762s_ap:28,a762s_shore:28
    cs_carton_0ik | 7.62mm短・小舟の組み箱 | 組56発 | cs_carton.53 #717667 #d4e9f7 *helm | 4950 | 3 | 波打ち際の小さな店で売る。7.62mm短の弾「岸辺」と弾「蜂巣」を各28発。拠点で開ける。 | cat=hard kg=0.96 1x1 parcel=a762s_shore:28,a762s_cove:28
    cs_carton_0il | 7.62mm短・水車の組み箱 | 組56発 | cs_carton.63 #546551 #eb886b *crane | 10030 | 4 | 届け先の名だけ塩で消えた。7.62mm短の弾「蜂巣」と押し弾「鉄の輪」を各28発。拠点で開ける。 | cat=hard kg=1.04 1x1 parcel=a762s_cove:28,a762s_tk_rail:28
    cs_carton_0im | 12ga・灰波の組み箱 | 組26発 | cs_carton.60 #546551 #deadaf *arrow | 3900 | 4 | 浜の組合が数をそろえた。12gaの散弾「海胆」と弾「渡船」を各13発。拠点で開ける。 | cat=hard kg=1.11 1x1 parcel=a12g_offing:13,a12g_cove:13
    cs_carton_0in | 12ga・水脈の組み箱 | 組26発 | cs_carton.51 #477392 #deadaf *mount | 3530 | 4 | 新しい包み紙の端に潮の跡。12gaの弾「渡船」と散弾「魚のうろこ」を各13発。拠点で開ける。 | cat=hard kg=1.12 1x1 parcel=a12g_cove:13,a12_tk_scale:13
    cs_carton_0io | 12ga・夕貝の組み箱 | 組26発 | cs_carton.62 #346b77 #e5ae59 *hex | 4530 | 4 | 夜市にだけ荷を出す職人の品。12gaの散弾「魚のうろこ」と鋼杭弾を各13発。拠点で開ける。 | cat=hard kg=1.12 1x1 parcel=a12_tk_scale:13,a12_ap:13
    cs_carton_0ip | 12ga・水先の組み箱 | 組26発 | cs_carton.60 #477392 #d9d5fe *anchor | 2760 | 4 | 三つの島で持ち回りで作る。12gaの鋼杭弾と7号散弾を各13発。拠点で開ける。 | cat=hard kg=1.11 1x1 parcel=a12_ap:13,a12_tr:13
    cs_carton_0iq | 12ga・藻浜の組み箱 | 組26発 | cs_carton.60 #425262 #fca34e *fish | 880 | 2 | 渡し舟で島から届く。12gaの7号散弾と弱装散弾を各13発。拠点で開ける。 | cat=hard kg=1.11 1x1 parcel=a12_tr:13,a12_sub:13
    cs_carton_0ir | 12ga・白湾の組み箱 | 組26発 | cs_carton.60 #477476 #94cbc3 *star | 2310 | 3 | 故障した船の荷から回収した。12gaの弱装散弾と有翼弾「飛魚」を各13発。拠点で開ける。 | cat=hard kg=1.11 1x1 parcel=a12_sub:13,a12_mt:13
    cs_carton_0is | 12ga・朝凪の組み箱 | 組26発 | cs_carton.60 #6e627d #f59465 *band | 2580 | 3 | 潮が引いた時だけ開く工房から来た。12gaの有翼弾「飛魚」と大粒弾「五つ浮き」を各13発。拠点で開ける。 | cat=hard kg=1.09 1x1 parcel=a12_mt:13,a12_tk_float:13
    cs_carton_0it | 12ga・雲間の組み箱 | 組26発 | cs_carton.53 #406498 #fae59f *star | 3070 | 4 | その昔、灯台行きの船に積まれた。12gaの大粒弾「五つ浮き」と矢弾「針千本」を各13発。拠点で開ける。 | cat=hard kg=1.09 1x1 parcel=a12_tk_float:13,a12_dart:13
    cs_carton_0iu | 12ga・雨宿りの組み箱 | 組26発 | cs_carton.60 #546551 #d4e9f7 *cat | 2960 | 4 | 入江の奥の工場で作られる。12gaの矢弾「針千本」と大粒散弾を各13発。拠点で開ける。 | cat=hard kg=1.11 1x1 parcel=a12_dart:13,a12_big:13
    cs_carton_0iv | 20ga・灰波の組み箱 | 組34発 | cs_carton.58 #7e7261 #94cbc3 *ring | 2610 | 4 | 浜の組合が数をそろえた。20gaの鋼芯スラッグとゴム弾を各17発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a20_ap:17,a20_rub:17
    cs_carton_0iw | 20ga・浜影の組み箱 | 組34発 | cs_carton.62 #497264 #a5d4ad *anchor | 1980 | 3 | 船台の職人が選んだ。20gaのゴム弾と競技スラッグを各17発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a20_rub:17,a20_mt:17
    cs_carton_0ix | 20ga・長浜の組み箱 | 組34発 | cs_carton.56 #477476 #fae59f *wave | 2420 | 3 | 係留索の切れ端で包んであった。20gaの競技スラッグと散弾「潮干」を各17発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a20_mt:17,a20g_sail:17
    cs_carton_0iy | 20ga・検潮の組み箱 | 組34発 | cs_carton.52 #935632 #79bdf1 *band | 2830 | 4 | 油紙に包んで船で送る。20gaの散弾「潮干」と矢弾「松葉」を各17発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a20g_sail:17,a20_dart:17
    cs_carton_0iz | 20ga・帆綱の組み箱 | 組34発 | cs_carton.59 #a98557 #e9ce88 *ship | 4180 | 4 | 保管箱には小さな潮だまりの跡。20gaの矢弾「松葉」と散弾「汐矢」を各17発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a20_dart:17,a20g_offing:17
    cs_carton_0j0 | 20ga・油桟橋の組み箱 | 組34発 | cs_carton.52 #4d7569 #deadaf *bolt | 2450 | 4 | 月に一便の小船で届く。20gaの散弾「汐矢」と小鳥撃ち弾を各17発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a20g_offing:17,a20_tr:17
    cs_carton_0j1 | 20ga・朝凪の組み箱 | 組34発 | cs_carton.54 #6e627d #e5ae59 *snow | 700 | 1 | 潮が引いた時だけ開く工房から来た。20gaの小鳥撃ち弾とバックショットを各17発。拠点で開ける。 | cat=hard kg=1.08 1x1 parcel=a20_tr:17,a20_buck:17
    cs_carton_0j2 | 20ga・小舟の組み箱 | 組34発 | cs_carton.52 #784b43 #d4e9f7 *fish | 2430 | 3 | 波打ち際の小さな店で売る。20gaのバックショットと一粒弾「川原石」を各17発。拠点で開ける。 | cat=hard kg=1.12 1x1 parcel=a20_buck:17,a20_tk_jet:17
    cs_carton_0j3 | 20ga・東浜の組み箱 | 組34発 | cs_carton.52 #4d7569 #d4e9f7 *ring | 3460 | 3 | 沖合の船団から届いた。20gaの一粒弾「川原石」と弾「小舟」を各17発。拠点で開ける。 | cat=hard kg=1.12 1x1 parcel=a20_tk_jet:17,a20g_cove:17

    cs_parcel_001 | 出航箱「ハウンド」 | ハウン箱 | cs_parcel.14 #6d7b92 #79bdf1 *ship | 4570 | 3 | ハウンド E9と対応弾、銀笛の丸窓金具を封入。拠点で開ける。 | cat=ind kg=1.14 2x1 parcel=pistol_hound,a9_fmj:15,cs_tac_0h5
    cs_parcel_002 | 出航箱「ワスプ」 | ワスプ箱 | cs_parcel.5 #6a7180 #f59465 *gear | 12970 | 4 | ワスプ SMGと対応弾、明け浜の台座金具を封入。拠点で開ける。 | cat=ind kg=3.23 3x2 parcel=smg_wasp,a9_fmj:30,cs_tac_02p
    cs_parcel_003 | 出航箱「ミュール」 | ミュー箱 | cs_parcel.3 #546551 #deadaf *flower | 16810 | 4 | ミュール N12と対応弾、増光スコープ「夜回り」を封入。拠点で開ける。 | cat=ind kg=4.7 3x2 parcel=sg_mule,a12_buck:6,st_nt_yomawari
    cs_parcel_004 | 出航箱「ケストレル」 | ケスト箱 | cs_parcel.6 #5b7374 #94cbc3 *tri | 21870 | 4 | ケストレル ARと対応弾、丘道の二重目盛りを封入。拠点で開ける。 | cat=ind kg=4.13 3x2 parcel=ar_kestrel,a556_fmj:30,st_tk_curve
    cs_parcel_005 | 出航箱「ヴァルチャー」 | ヴァル箱 | cs_parcel.8 #835245 #fae59f *ring | 23920 | 4 | ヴァルチャー BRと対応弾、飛沫の低床金具を封入。拠点で開ける。 | cat=ind kg=5.12 4x2 parcel=br_vulture,a762_fmj:20,cs_tac_0li
    cs_parcel_006 | 出航箱「ヘロン」 | ヘロン箱 | cs_parcel.4 #7c5853 #96d0d4 *quarter | 33070 | 5 | ヘロン DMRと対応弾、藻浜の片脚金具を封入。拠点で開ける。 | cat=ind kg=5.31 4x2 parcel=dmr_heron,a762_fmj:10,cs_tac_0cl
    cs_parcel_007 | 出航箱「テリア」 | テリア箱 | cs_parcel.0 #546551 #d9d5fe *band | 2450 | 2 | テリア T9と対応弾、浜影の丸窓金具を封入。拠点で開ける。 | cat=ind kg=0.96 2x1 parcel=pistol_terrier,a9_fmj:8,cs_tac_07e
    cs_parcel_008 | 出航箱「セッター」 | セッタ箱 | cs_parcel.3 #717667 #d9d5fe *hex | 5300 | 3 | セッター R22と対応弾、朝凪の段付き金具を封入。拠点で開ける。 | cat=ind kg=1.11 2x1 parcel=pistol_setter,a22_fmj:12,cs_tac_0i2
    cs_parcel_009 | 出航箱「ハスキー」 | ハスキ箱 | cs_parcel.0 #7c5853 #d4e9f7 *tower | 4460 | 3 | ハスキー N9と対応弾、南岸の横溝金具を封入。拠点で開ける。 | cat=ind kg=1.29 2x1 parcel=pistol_husky,a9_fmj:20,cs_tac_0lb
    cs_parcel_00a | 出航箱「マスチフ」 | マスチ箱 | cs_parcel.8 #6d7b92 #f59465 *fish | 18980 | 4 | マスチフ N45と対応弾、夜渡りの双翼を封入。拠点で開ける。 | cat=ind kg=1.77 2x1 parcel=pistol_mastiff,a45_fmj:10,mz_tk_wing
    cs_parcel_00b | 出航箱「ポインター」 | ポイン箱 | cs_parcel.13 #a98557 #c1e4be *snow | 15110 | 4 | ポインター G9と対応弾、灯柱の光点器を封入。拠点で開ける。 | cat=ind kg=1.49 2x1 parcel=pistol_pointer,a9_fmj:14,st_t_post
    cs_parcel_00c | 出航箱「サルーキ」 | サルー箱 | cs_parcel.5 #497264 #d4e9f7 *ship | 11980 | 4 | サルーキ U9と対応弾、岩戸の斜め金具を封入。拠点で開ける。 | cat=ind kg=1.41 2x1 parcel=pistol_saluki,a9_fmj:20,cs_tac_065
    cs_parcel_00d | 出航箱「ウルフハウンド」 | ウルフ箱 | cs_parcel.2 #667776 #d9d5fe *helm | 11210 | 4 | ウルフハウンド W45と対応弾、黒瀬の帯留め金具を封入。拠点で開ける。 | cat=ind kg=1.9 2x1 parcel=pistol_wolfhound,a45_fmj:11,cs_tac_07z
    cs_parcel_00e | 出航箱「アマガエル」 | アマA箱 | cs_parcel.5 #406498 #d9d5fe *fish | 2510 | 2 | アマガエル E22と対応弾、電話番の薄い掛け金を封入。拠点で開ける。 | cat=ind kg=0.43 2x1 parcel=pistol_amagaeru,a22_fmj:8,inr_tk_catch
    cs_parcel_00f | 出航箱「ツチガエル」 | ツチD箱 | cs_parcel.6 #685b65 #94cbc3 *snow | 8120 | 3 | ツチガエル D9と対応弾、両替所の穴あき銭を封入。拠点で開ける。 | cat=ind kg=0.76 2x1 parcel=pistol_tsuchi,a9_fmj:7,mz_tk_coin
    cs_parcel_00g | 出航箱「ヒキガエル」 | ヒキH箱 | cs_parcel.8 #477476 #eb886b *sun | 4520 | 3 | ヒキガエル H45と対応弾、二つ穴の補正器を封入。拠点で開ける。 | cat=ind kg=0.98 2x1 parcel=pistol_hiki,a45_fmj:6,mz_s_nikou
    cs_parcel_00h | 出航箱「モリアオ」 | モリア箱 | cs_parcel.7 #465c67 #d4e9f7 *anchor | 6480 | 3 | モリアオ F9と対応弾、舟渡しの斜め金具を封入。拠点で開ける。 | cat=ind kg=0.73 2x1 parcel=pistol_moriao,a9_fmj:9,cs_tac_04h
    cs_parcel_00i | 出航箱「カジカ」 | カジカ箱 | cs_parcel.9 #6e627d #d4e9f7 *crane | 7850 | 3 | カジカ Q22と対応弾、西堤の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=1 2x1 parcel=pistol_kajika,a22_fmj:12,cs_tac_045
    cs_parcel_00j | 出航箱「トノサマ」 | トノサ箱 | cs_parcel.14 #655446 #fca34e *star4 | 8900 | 3 | トノサマ B9と対応弾、岩戸の小型金具を封入。拠点で開ける。 | cat=ind kg=0.86 2x1 parcel=pistol_tonosama,a9_fmj:10,cs_tac_0he
    cs_parcel_00k | 出航箱「クサガメ」 | クサガ箱 | cs_parcel.9 #465c67 #79bdf1 *cat | 2380 | 2 | クサガメ N22と対応弾、潮輪の片持ち金具を封入。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=pistol_kusagame,a22_fmj:8,cs_tac_032
    cs_parcel_00l | 出航箱「イシガメ」 | イシガ箱 | cs_parcel.12 #927053 #79bdf1 *wave | 13760 | 4 | イシガメ C5と対応弾、網倉の細身金具を封入。拠点で開ける。 | cat=ind kg=0.77 2x1 parcel=pistol_ishigame,a357_fmj:5,cs_tac_03k
    cs_parcel_00m | 出航箱「スッポン」 | スッポ箱 | cs_parcel.13 #60738a #d4e9f7 *bars | 4550 | 3 | スッポン K45と対応弾、夜波の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=1.36 2x1 parcel=pistol_suppon,a45_fmj:6,cs_tac_00e
    cs_parcel_00n | 出航箱「アカウミガメ」 | アカウ箱 | cs_parcel.12 #784b43 #94cbc3 *mount | 14930 | 4 | アカウミガメ N6と対応弾、麦舟の小型金具を封入。拠点で開ける。 | cat=ind kg=1.51 2x1 parcel=pistol_akaumi,a357_fmj:6,cs_tac_0kt
    cs_parcel_00o | 出航箱「タイマイ」 | タイマ箱 | cs_parcel.8 #7e7261 #e9ce88 *moon | 10360 | 4 | タイマイ E6と対応弾、貝殻の肉抜き金具を封入。拠点で開ける。 | cat=ind kg=1.28 2x1 parcel=pistol_taimai,a357_fmj:6,cs_tac_0jn
    cs_parcel_00p | 出航箱「オサガメ」 | オサガ箱 | cs_parcel.11 #465c67 #fae59f *sun | 13760 | 5 | オサガメ V7と対応弾、朝凪のすそ広金具を封入。拠点で開ける。 | cat=ind kg=2 2x1 parcel=pistol_osagame,a357_fmj:7,cs_tac_055
    cs_parcel_00q | 出航箱「アジサシ」 | アジサ箱 | cs_parcel.4 #477392 #d9d5fe *band | 3470 | 3 | アジサシ Y22と対応弾、六角目のゴムカバーを封入。拠点で開ける。 | cat=ind kg=1.15 2x1 parcel=pistol_ajisashi,a22_fmj:12,grp_h_hex
    cs_parcel_00r | 出航箱「ウミネコ」 | ウミネ箱 | cs_parcel.2 #6a7180 #eae5ba *ship | 5420 | 3 | ウミネコ N57と対応弾、潮待ちの鉄橋金具を封入。拠点で開ける。 | cat=ind kg=1 2x1 parcel=pistol_umineko,a57_fmj:16,cs_tac_075
    cs_parcel_00s | 出航箱「セグロカモメ」 | セグロ箱 | cs_parcel.2 #6d7b92 #d4e9f7 *wave | 7890 | 3 | セグロカモメ P57と対応弾、雨宿りの二階金具を封入。拠点で開ける。 | cat=ind kg=1.21 2x1 parcel=pistol_seguro,a57_fmj:22,cs_tac_0a5
    cs_parcel_00t | 出航箱「ミツユビ」 | ミツユ箱 | cs_parcel.10 #784b43 #82d3d5 *star4 | 9580 | 3 | ミツユビ B57と対応弾、網倉のすそ広金具を封入。拠点で開ける。 | cat=ind kg=1 2x1 parcel=pistol_mitsuyubi,a57_fmj:18,cs_tac_03z
    cs_parcel_00u | 出航箱「トウゾクカモメ」 | トウゾ箱 | cs_parcel.8 #655446 #96d0d4 *drop | 11560 | 4 | トウゾクカモメ X57と対応弾、鯨骨の折り返し金具を封入。拠点で開ける。 | cat=ind kg=1.42 2x1 parcel=pistol_tozoku,a57_fmj:24,cs_tac_01w
    cs_parcel_00v | 出航箱「アシナガ」 | アシナ箱 | cs_parcel.10 #835245 #e9ce88 *helm | 8970 | 3 | アシナガ A9と対応弾、織潮の二枚足金具を封入。拠点で開ける。 | cat=ind kg=3.44 3x2 parcel=smg_ashinaga,a9_fmj:36,cs_tac_0cd
    cs_parcel_00w | 出航箱「ミツバチ」 | ミツバ箱 | cs_parcel.6 #6d7b92 #fae59f *sun | 11480 | 4 | ミツバチ U9と対応弾、千鳥の肉抜き金具を封入。拠点で開ける。 | cat=ind kg=2.67 3x2 parcel=smg_mitsubachi,a9_fmj:25,cs_tac_0cj
    cs_parcel_00x | 出航箱「キバチ」 | キバチ箱 | cs_parcel.11 #887158 #eae5ba *star4 | 12400 | 4 | キバチ W9と対応弾、千鳥の二階金具を封入。拠点で開ける。 | cat=ind kg=4.48 3x2 parcel=smg_kibachi,a9_fmj:32,cs_tac_01l
    cs_parcel_00y | 出航箱「ツチバチ」 | ツチバ箱 | cs_parcel.2 #546551 #eb886b *bird | 15760 | 4 | ツチバチ D45と対応弾、残月の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=3.97 3x2 parcel=smg_tsuchi,a45_fmj:25,cs_tac_0o1
    cs_parcel_00z | 出航箱「クマバチ」 | クマバ箱 | cs_parcel.3 #477476 #d9d5fe *star4 | 26270 | 4 | クマバチ K45と対応弾、渡り瀬の縦溝金具を封入。拠点で開ける。 | cat=ind kg=5.23 3x2 parcel=smg_kumabachi,a45_fmj:45,cs_tac_0nx
    cs_parcel_010 | 出航箱「ジガバチ」 | ジガバ箱 | cs_parcel.5 #5a704e #e9ce88 *cat | 16550 | 4 | ジガバチ J9と対応弾、硝子玉の筒照準器を封入。拠点で開ける。 | cat=ind kg=3.89 3x2 parcel=smg_jigabachi,a9_fmj:28,st_t_dove
    cs_parcel_011 | 出航箱「ベッコウ」 | ベッコ箱 | cs_parcel.0 #425262 #fae59f *wave | 18860 | 4 | ベッコウ B9と対応弾、浜影の細身金具を封入。拠点で開ける。 | cat=ind kg=3.43 3x2 parcel=smg_bekko,a9_fmj:38,cs_tac_0ha
    cs_parcel_012 | 出航箱「スズメバチ」 | スズメ箱 | cs_parcel.13 #406498 #94cbc3 *moon | 29790 | 4 | スズメバチ S45と対応弾、かるた取りの返し爪を封入。拠点で開ける。 | cat=ind kg=3.8 3x2 parcel=smg_suzume,a45_fmj:30,inr_tk_flit
    cs_parcel_013 | 出航箱「ヒメウミツバメ」 | ヒメツ箱 | cs_parcel.12 #546567 #d4e9f7 *flame | 11820 | 4 | ヒメウミツバメ D9と対応弾、塩樽の三角座金具を封入。拠点で開ける。 | cat=ind kg=2.02 3x2 parcel=smg_hime,a9_fmj:16,cs_tac_0g4
    cs_parcel_014 | 出航箱「コシジロ」 | コシジ箱 | cs_parcel.10 #9c5549 #94cbc3 *shield | 16710 | 4 | コシジロ C45と対応弾、潮輪の中空金具を封入。拠点で開ける。 | cat=ind kg=3.77 3x2 parcel=smg_koshijiro,a45_fmj:20,cs_tac_0gc
    cs_parcel_015 | 出航箱「クロウミツバメ」 | クロツ箱 | cs_parcel.8 #784b43 #94cbc3 *band | 19150 | 4 | クロウミツバメ X9と対応弾、造船台の平台金具を封入。拠点で開ける。 | cat=ind kg=3.08 3x2 parcel=smg_kurotsuba,a9_fmj:26,cs_tac_0do
    cs_parcel_016 | 出航箱「アナドリ」 | アナド箱 | cs_parcel.7 #417573 #e5ae59 *flower | 27220 | 4 | アナドリ A76と対応弾、西堤の舟底金具を封入。拠点で開ける。 | cat=ind kg=4.34 3x2 parcel=smg_anadori,a762s_fmj:20,cs_tac_0dx
    cs_parcel_017 | 出航箱「シロハラ」 | シロハ箱 | cs_parcel.1 #784b43 #82d3d5 *band | 34690 | 5 | シロハラ N9と対応弾、雨宿りの滑り止め金具を封入。拠点で開ける。 | cat=ind kg=2.89 3x2 parcel=smg_shirohara,a9_fmj:32,cs_tac_0fp
    cs_parcel_018 | 出航箱「イワシ」 | イワシ箱 | cs_parcel.1 #667776 #82d3d5 *paw | 15900 | 4 | イワシ I9と対応弾、平箱の灯光具を封入。拠点で開ける。 | cat=ind kg=2.02 3x2 parcel=smg_iwashi,a9_fmj:22,tac_l_hirabako
    cs_parcel_019 | 出航箱「キビナゴ」 | キビナ箱 | cs_parcel.11 #6a7180 #82d3d5 *flame | 22080 | 4 | キビナゴ Q9と対応弾、浜影の縦溝金具を封入。拠点で開ける。 | cat=ind kg=1.91 3x2 parcel=smg_kibinago,a9_fmj:20,cs_tac_0j0
    cs_parcel_01a | 出航箱「サヨリ」 | サヨリ箱 | cs_parcel.6 #a98557 #deadaf *bars | 13550 | 4 | サヨリ Y57と対応弾、千鳥の低床金具を封入。拠点で開ける。 | cat=ind kg=2.44 3x2 parcel=smg_sayori,a57_fmj:28,cs_tac_0k4
    cs_parcel_01b | 出航箱「カマス」 | カマス箱 | cs_parcel.13 #967f64 #e5ae59 *wave | 13150 | 4 | カマス Z9と対応弾、長浜の石畳金具を封入。拠点で開ける。 | cat=ind kg=2.65 3x2 parcel=smg_kamasu,a9_fmj:30,cs_tac_0gr
    cs_parcel_01c | 出航箱「サンマ」 | サンマ箱 | cs_parcel.14 #6a7180 #fae59f *key | 16770 | 4 | サンマ V9と対応弾、水先の斜め金具を封入。拠点で開ける。 | cat=ind kg=3.45 3x2 parcel=smg_sanma,a9_fmj:42,cs_tac_0e1
    cs_parcel_01d | 出航箱「ハマトビ」 | ハマト箱 | cs_parcel.0 #935632 #eb886b *bolt | 23010 | 4 | ハマトビ H57と対応弾、明け浜の台座金具を封入。拠点で開ける。 | cat=ind kg=3.58 3x2 parcel=smg_hamatobi,a57_fmj:50,cs_tac_02p
    cs_parcel_01e | 出航箱「ダツ」 | ダツ箱 | cs_parcel.11 #784b43 #79bdf1 *hex | 26000 | 4 | ダツ Z57と対応弾、矢印の墨出し光を封入。拠点で開ける。 | cat=ind kg=2.8 3x2 parcel=smg_datsu,a57_fmj:36,tac_t_arrow
    cs_parcel_01f | 出航箱「ロバ」 | ロバ箱 | cs_parcel.3 #346b77 #a5d4ad *crab | 8040 | 3 | ロバ D1と対応弾、岩戸の二股金具を封入。拠点で開ける。 | cat=ind kg=2.97 3x2 parcel=sg_roba,a12_buck:1,cs_tac_02v
    cs_parcel_01g | 出航箱「ヤギ」 | ヤギ箱 | cs_parcel.12 #935632 #eb886b *shield | 5310 | 3 | ヤギ D20と対応弾、夜波の横溝金具を封入。拠点で開ける。 | cat=ind kg=2.56 3x2 parcel=sg_yagi,a20_buck:2,cs_tac_0ay
    cs_parcel_01h | 出航箱「ラマ」 | ラマ箱 | cs_parcel.9 #4d7569 #deadaf *note | 6040 | 3 | ラマ P20と対応弾、造船台の台座金具を封入。拠点で開ける。 | cat=ind kg=3.29 3x2 parcel=sg_rama,a20_buck:7,cs_tac_0fg
    cs_parcel_01i | 出航箱「ドサンコ」 | ドサン箱 | cs_parcel.9 #4d7569 #c1e4be *hex | 10870 | 4 | ドサンコ E12と対応弾、渡り瀬の片持ち金具を封入。拠点で開ける。 | cat=ind kg=4.62 3x2 parcel=sg_dosanko,a12_buck:5,cs_tac_070
    cs_parcel_01j | 出航箱「ヤク」 | ヤク箱 | cs_parcel.10 #a98557 #f59465 *tri | 9960 | 3 | ヤク R12と対応弾、一番桟橋の荷札読みを封入。拠点で開ける。 | cat=ind kg=2.29 3x2 parcel=sg_yaku,a12_buck:2,st_tk_pier
    cs_parcel_01k | 出航箱「キソウマ」 | キソウ箱 | cs_parcel.12 #6d7b92 #f59465 *shield | 14040 | 4 | キソウマ U12と対応弾、丘道の二重目盛りを封入。拠点で開ける。 | cat=ind kg=3.95 3x2 parcel=sg_kisouma,a12_buck:2,st_tk_curve
    cs_parcel_01l | 出航箱「トナカイ」 | トナカ箱 | cs_parcel.11 #685b65 #79bdf1 *crab | 14890 | 4 | トナカイ L12と対応弾、鯨骨の角脚金具を封入。拠点で開ける。 | cat=ind kg=4.61 3x2 parcel=sg_tonakai,a12_buck:8,cs_tac_0h9
    cs_parcel_01m | 出航箱「ラクダ」 | ラクダ箱 | cs_parcel.14 #477392 #fca34e *star4 | 12360 | 4 | ラクダ F20と対応弾、港外の細身金具を封入。拠点で開ける。 | cat=ind kg=2.89 3x2 parcel=sg_rakuda,a20_buck:6,cs_tac_0m0
    cs_parcel_01n | 出航箱「スイギュウ」 | スイギ箱 | cs_parcel.14 #346b77 #82d3d5 *hex | 18130 | 4 | スイギュウ B12と対応弾、沖針の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=5.47 3x2 parcel=sg_suigyu,a12_buck:10,cs_tac_0ox
    cs_parcel_01o | 出航箱「ヒメウ」 | ヒメウ箱 | cs_parcel.3 #667776 #f59465 *dot | 6510 | 3 | ヒメウ H20と対応弾、深瀬の石畳金具を封入。拠点で開ける。 | cat=ind kg=3.25 3x2 parcel=sg_himeu,a20_buck:6,cs_tac_08c
    cs_parcel_01p | 出航箱「カワウ」 | カワウ箱 | cs_parcel.4 #685b65 #d4e9f7 *gear | 10000 | 3 | カワウ V12と対応弾、東浜の低床金具を封入。拠点で開ける。 | cat=ind kg=3.93 3x2 parcel=sg_kawau,a12_buck:5,cs_tac_024
    cs_parcel_01q | 出航箱「アビ」 | アビ箱 | cs_parcel.13 #967f64 #d9d5fe *bird | 11420 | 4 | アビ A20と対応弾、千鳥のすそ広金具を封入。拠点で開ける。 | cat=ind kg=3.49 3x2 parcel=sg_abi,a20_buck:10,cs_tac_0rp
    cs_parcel_01r | 出航箱「カツオドリ」 | カツオ箱 | cs_parcel.3 #9c5549 #fae59f *quarter | 17950 | 4 | カツオドリ C12と対応弾、渡り瀬の平台金具を封入。拠点で開ける。 | cat=ind kg=5.08 3x2 parcel=sg_katsuo,a12_buck:8,cs_tac_04m
    cs_parcel_01s | 出航箱「ウミガラス」 | ウミガ箱 | cs_parcel.3 #887158 #82d3d5 *hex | 18870 | 4 | ウミガラス G12と対応弾、東浜の帯留め金具を封入。拠点で開ける。 | cat=ind kg=3.96 3x2 parcel=sg_umigara,a12_buck:10,cs_tac_07p
    cs_parcel_01t | 出航箱「ペリカン」 | ペリカ箱 | cs_parcel.7 #417573 #94cbc3 *mount | 26780 | 4 | ペリカン D12と対応弾、水鏡の小型金具を封入。拠点で開ける。 | cat=ind kg=7.24 4x2 parcel=sg_pelican,a12_buck:20,cs_tac_041
    cs_parcel_01u | 出航箱「エトピリカ」 | エトピ箱 | cs_parcel.8 #353b45 #d9d5fe *tower | 33940 | 5 | エトピリカ E20と対応弾、灰島の横溝金具を封入。拠点で開ける。 | cat=ind kg=3.9 3x2 parcel=sg_etopirika,a20_buck:16,cs_tac_0s3
    cs_parcel_01v | 出航箱「チョウゲンボウ」 | チョウ箱 | cs_parcel.14 #88764a #f59465 *tower | 12870 | 4 | チョウゲンボウ K56と対応弾、南岸の角脚金具を封入。拠点で開ける。 | cat=ind kg=3.97 3x2 parcel=ar_chougen,a556_fmj:20,cs_tac_0gx
    cs_parcel_01w | 出航箱「ツミ」 | ツミ箱 | cs_parcel.9 #477476 #eb886b *shield | 31460 | 5 | ツミ S56と対応弾、坑道の角型投光器を封入。拠点で開ける。 | cat=ind kg=3.65 3x2 parcel=ar_tsumi,a556_fmj:30,tac_tk_brick
    cs_parcel_01x | 出航箱「チゴハヤブサ」 | チゴハ箱 | cs_parcel.10 #497264 #d4e9f7 *mount | 16500 | 4 | チゴハヤブサ C56と対応弾、灰波の帯留め金具を封入。拠点で開ける。 | cat=ind kg=3.08 3x2 parcel=ar_chigo,a556_fmj:30,cs_tac_0dc
    cs_parcel_01y | 出航箱「サシバ」 | サシバ箱 | cs_parcel.1 #784b43 #96d0d4 *mount | 21340 | 4 | サシバ B56と対応弾、雲間の斜め金具を封入。拠点で開ける。 | cat=ind kg=3.79 3x2 parcel=ar_sashiba,a556_fmj:24,cs_tac_0a6
    cs_parcel_01z | 出航箱「ハイタカ」 | ハイタ箱 | cs_parcel.8 #927053 #96d0d4 *note | 19800 | 4 | ハイタカ H56と対応弾、沖針の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=3.53 3x2 parcel=ar_haitaka,a556_fmj:30,cs_tac_0ox
    cs_parcel_020 | 出航箱「ハヤブサ」 | ハヤブ箱 | cs_parcel.8 #4d7569 #fca34e *paw | 38190 | 5 | ハヤブサ F56と対応弾、増光スコープ「夜回り」を封入。拠点で開ける。 | cat=ind kg=4.62 3x2 parcel=ar_hayabusa,a556_fmj:30,st_nt_yomawari
    cs_parcel_021 | 出航箱「ノスリ」 | ノスリ箱 | cs_parcel.9 #655446 #fca34e *arrow | 48310 | 5 | ノスリ N68と対応弾、浜影の段付き金具を封入。拠点で開ける。 | cat=ind kg=4.37 3x2 parcel=ar_nosuri,a68_fmj:16,cs_tac_069
    cs_parcel_022 | 出航箱「アカアシ」 | アカア箱 | cs_parcel.15 #425262 #79bdf1 *crown | 40250 | 5 | アカアシ L56と対応弾、東浜の丸窓金具を封入。拠点で開ける。 | cat=ind kg=4.81 3x2 parcel=ar_akaashi,a556_fmj:20,cs_tac_0ca
    cs_parcel_023 | 出航箱「シロハヤブサ」 | シロハ箱 | cs_parcel.0 #967f64 #79bdf1 *wave | 55170 | 5 | シロハヤブサ W68と対応弾、夕映の小型金具を封入。拠点で開ける。 | cat=ind kg=5.17 3x2 parcel=ar_shirohaya,a68_fmj:22,cs_tac_0ed
    cs_parcel_024 | 出航箱「トビ」 | トビ箱 | cs_parcel.4 #477392 #fca34e *dot | 17010 | 4 | トビ K76と対応弾、丸石の石畳金具を封入。拠点で開ける。 | cat=ind kg=4.72 3x2 parcel=ar_tobi,a762s_fmj:30,cs_tac_0od
    cs_parcel_025 | 出航箱「チュウヒ」 | チュウ箱 | cs_parcel.9 #6d7b92 #a5d4ad *maple | 13300 | 4 | チュウヒ V54と対応弾、渡り瀬の二股金具を封入。拠点で開ける。 | cat=ind kg=3.13 3x2 parcel=ar_chuhi,a545_fmj:30,cs_tac_01c
    cs_parcel_026 | 出航箱「ハチクマ」 | ハチク箱 | cs_parcel.2 #546551 #d9d5fe *star | 27160 | 4 | ハチクマ H54と対応弾、ゴム装甲スコープを封入。拠点で開ける。 | cat=ind kg=4.91 3x2 parcel=ar_hachikuma,a545_fmj:45,st_sc_gomu
    cs_parcel_027 | 出航箱「ミサゴ」 | ミサゴ箱 | cs_parcel.14 #596985 #d9d5fe *crown | 19550 | 4 | ミサゴ U76と対応弾、造船台の二枚足金具を封入。拠点で開ける。 | cat=ind kg=4.38 3x2 parcel=ar_misago,a762s_fmj:30,cs_tac_0gp
    cs_parcel_028 | 出航箱「オオタカ」 | オオタ箱 | cs_parcel.7 #6e627d #fae59f *bird | 28300 | 4 | オオタカ G54と対応弾、麦舟の板重ね金具を封入。拠点で開ける。 | cat=ind kg=4.2 3x2 parcel=ar_otaka,a545_fmj:40,cs_tac_02l
    cs_parcel_029 | 出航箱「イヌワシ」 | イヌワ箱 | cs_parcel.14 #6e627d #fca34e *mount | 41210 | 5 | イヌワシ E76と対応弾、雨宿りの角脚金具を封入。拠点で開ける。 | cat=ind kg=6.28 3x2 parcel=ar_inuwashi,a762s_fmj:50,cs_tac_0hu
    cs_parcel_02a | 出航箱「カンムリワシ」 | カンム箱 | cs_parcel.5 #6a7180 #d9d5fe *sun | 35530 | 5 | カンムリワシ C54と対応弾、底引きの二階金具を封入。拠点で開ける。 | cat=ind kg=3.77 3x2 parcel=ar_kanmuri,a545_fmj:30,cs_tac_0gs
    cs_parcel_02b | 出航箱「オオワシ」 | オオワ箱 | cs_parcel.10 #967f64 #82d3d5 *mount | 46690 | 5 | オオワシ X76と対応弾、緑湾の片脚金具を封入。拠点で開ける。 | cat=ind kg=5.64 3x2 parcel=ar_owashi,a762s_fmj:30,cs_tac_03x
    cs_parcel_02c | 出航箱「カラカラ」 | カラカ箱 | cs_parcel.5 #927053 #eb886b *drop | 14890 | 4 | カラカラ C76と対応弾、ヴァルチャーの受け台を封入。拠点で開ける。 | cat=ind kg=4.91 3x2 parcel=ar_karakara,a762_fmj:10,mag_tk_bed
    cs_parcel_02d | 出航箱「ヒメコンドル」 | ヒメコ箱 | cs_parcel.1 #5a704e #eae5ba *shield | 37260 | 5 | ヒメコンドル H68と対応弾、船渠の作業灯を封入。拠点で開ける。 | cat=ind kg=4.46 3x2 parcel=ar_himecon,a68_fmj:20,tac_t_dock
    cs_parcel_02e | 出航箱「シロエリ」 | シロエ箱 | cs_parcel.11 #465c67 #96d0d4 *anchor | 22340 | 4 | シロエリ S76と対応弾、夕映の高台金具を封入。拠点で開ける。 | cat=ind kg=5.32 3x2 parcel=ar_shiroeri,a762_fmj:20,cs_tac_0hx
    cs_parcel_02f | 出航箱「クロハゲワシ」 | クロハ箱 | cs_parcel.0 #425262 #e9ce88 *helm | 32560 | 5 | クロハゲワシ G76と対応弾、霧明けの角脚金具を封入。拠点で開ける。 | cat=ind kg=6.61 4x2 parcel=ar_kurohage,a762_fmj:30,cs_tac_0jf
    cs_parcel_02g | 出航箱「ヒゲワシ」 | ヒゲワ箱 | cs_parcel.8 #477476 #deadaf *dot | 40210 | 5 | ヒゲワシ J68と対応弾、伝令船の引き出し管を封入。拠点で開ける。 | cat=ind kg=5.18 4x2 parcel=ar_higewashi,a68_fmj:20,stk_tk_gull
    cs_parcel_02h | 出航箱「コンドル」 | コンド箱 | cs_parcel.1 #477392 #94cbc3 *key | 48690 | 5 | コンドル A76と対応弾、砂舟の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=6.14 4x2 parcel=ar_condor,a762_fmj:26,cs_tac_0c0
    cs_parcel_02i | 出航箱「イソヨコバサミ」 | イソヨ箱 | cs_parcel.14 #4d7569 #deadaf *anchor | 13600 | 4 | イソヨコバサミ Y56と対応弾、油桟橋の中空金具を封入。拠点で開ける。 | cat=ind kg=4.32 3x2 parcel=ar_isoyoko,a556_fmj:25,cs_tac_07a
    cs_parcel_02j | 出航箱「ホンヤドカリ」 | ホンヤ箱 | cs_parcel.1 #7e7261 #e9ce88 *bird | 23140 | 4 | ホンヤドカリ H54と対応弾、砂舟の二階金具を封入。拠点で開ける。 | cat=ind kg=3.99 3x2 parcel=ar_honyado,a545_fmj:30,cs_tac_05d
    cs_parcel_02k | 出航箱「コシオリ」 | コシオ箱 | cs_parcel.15 #967f64 #82d3d5 *key | 18040 | 4 | コシオリ C54と対応弾、硝子玉の筒照準器を封入。拠点で開ける。 | cat=ind kg=3.46 3x2 parcel=ar_koshiori,a545_fmj:30,st_t_dove
    cs_parcel_02l | 出航箱「オカヤドカリ」 | オカヤ箱 | cs_parcel.6 #477392 #82d3d5 *mount | 19110 | 4 | オカヤドカリ L56と対応弾、油桟橋の帯留め金具を封入。拠点で開ける。 | cat=ind kg=4.64 3x2 parcel=ar_okayado,a556_fmj:36,cs_tac_05l
    cs_parcel_02m | 出航箱「オニヤドカリ」 | オニヤ箱 | cs_parcel.6 #497264 #96d0d4 *anchor | 33330 | 5 | オニヤドカリ O56と対応弾、骨組みの小銃握把を封入。拠点で開ける。 | cat=ind kg=4.76 3x2 parcel=ar_oniyado,a556_fmj:36,grp_p_bone
    cs_parcel_02n | 出航箱「ハナサキ」 | ハナサ箱 | cs_parcel.0 #546551 #d4e9f7 *wave | 31490 | 5 | ハナサキ N68と対応弾、かぎ形の腰下げ灯を封入。拠点で開ける。 | cat=ind kg=4.5 3x2 parcel=ar_hanasaki,a68_fmj:20,tac_l_kagi
    cs_parcel_02o | 出航箱「ヤシガニ」 | ヤシガ箱 | cs_parcel.1 #9c5549 #f59465 *flame | 49310 | 5 | ヤシガニ G68と対応弾、組みひもの一巻きを封入。拠点で開ける。 | cat=ind kg=4.16 3x2 parcel=ar_yashi,a68_fmj:20,grp_w_cord
    cs_parcel_02p | 出航箱「ハシボソ」 | ハシボ箱 | cs_parcel.5 #7c5853 #f59465 *crane | 20840 | 4 | ハシボソ N56と対応弾、朝凪の板重ね金具を封入。拠点で開ける。 | cat=ind kg=3.66 3x2 parcel=dmr_hashiboso,a556_fmj:10,cs_tac_00y
    cs_parcel_02q | 出航箱「フルマカモメ」 | フルマ箱 | cs_parcel.3 #425262 #96d0d4 *ship | 41780 | 5 | フルマカモメ F56と対応弾、浜影の穴あき金具を封入。拠点で開ける。 | cat=ind kg=4.03 3x2 parcel=dmr_furuma,a556_fmj:20,cs_tac_06l
    cs_parcel_02r | 出航箱「オオミズナギ」 | オオミ箱 | cs_parcel.14 #497264 #eae5ba *fish | 43650 | 5 | オオミズナギ S68と対応弾、潮見の高所用指示器を封入。拠点で開ける。 | cat=ind kg=4.62 3x2 parcel=dmr_oomizu,a68_fmj:12,tac_t_mast2
    cs_parcel_02s | 出航箱「アホウドリ」 | アホウ箱 | cs_parcel.12 #546551 #deadaf *bolt | 63740 | 5 | アホウドリ A68と対応弾、長浜の折り返し金具を封入。拠点で開ける。 | cat=ind kg=5.37 4x2 parcel=dmr_ahodori,a68_fmj:15,cs_tac_0mu
    cs_parcel_02t | 出航箱「ササゴイ」 | ササゴ箱 | cs_parcel.15 #465c67 #e9ce88 *wave | 20560 | 4 | ササゴイ G56と対応弾、霧明けのすそ広金具を封入。拠点で開ける。 | cat=ind kg=4.32 4x2 parcel=dmr_sasagoi,a556_fmj:6,cs_tac_0cr
    cs_parcel_02u | 出航箱「ゴイサギ」 | ゴイサ箱 | cs_parcel.2 #465c67 #deadaf *wave | 41230 | 5 | ゴイサギ N76と対応弾、予備の照準を封入。拠点で開ける。 | cat=ind kg=6.66 4x2 parcel=dmr_goisagi,a762_fmj:10,st_th_koba
    cs_parcel_02v | 出航箱「アオサギ」 | アオサ箱 | cs_parcel.8 #546567 #fca34e *maple | 43790 | 5 | アオサギ B68と対応弾、防熱布の大型消音器を封入。拠点で開ける。 | cat=ind kg=5.5 4x2 parcel=dmr_aosagi,a68_fmj:14,mz_l_shroud
    cs_parcel_02w | 出航箱「コウノトリ」 | コウノ箱 | cs_parcel.3 #546551 #d4e9f7 *drop | 46590 | 5 | コウノトリ S86と対応弾、店先の早開き戸を封入。拠点で開ける。 | cat=ind kg=8.61 4x2 parcel=dmr_kounotori,a86_fmj:5,stk_tk_hinge
    cs_parcel_02x | 出航箱「タンチョウ」 | タンチ箱 | cs_parcel.15 #997050 #e5ae59 *moon | 74230 | 5 | タンチョウ T76と対応弾、丸窓ドットサイトを封入。拠点で開ける。 | cat=ind kg=6.74 4x2 parcel=dmr_tancho,a762_fmj:12,st_dot_maru
    cs_parcel_02y | 出航箱「コノハズク」 | コノハ箱 | cs_parcel.6 #657348 #f59465 *eye | 19170 | 4 | コノハズク K56と対応弾、灰波の片持ち金具を封入。拠点で開ける。 | cat=ind kg=3.22 3x2 parcel=sr_konoha,a556_fmj:5,cs_tac_0ds
    cs_parcel_02z | 出航箱「アオバズク」 | アオバ箱 | cs_parcel.2 #465c67 #94cbc3 *bars | 28590 | 4 | アオバズク S76と対応弾、残月の二階金具を封入。拠点で開ける。 | cat=ind kg=4.84 4x2 parcel=sr_aoba,a762s_fmj:5,cs_tac_01d
    cs_parcel_030 | 出航箱「トラフズク」 | トラフ箱 | cs_parcel.5 #935632 #a5d4ad *drop | 37400 | 5 | トラフズク T76と対応弾、藻浜の片脚金具を封入。拠点で開ける。 | cat=ind kg=4.91 4x2 parcel=sr_torafu,a762_fmj:5,cs_tac_0cl
    cs_parcel_031 | 出航箱「ミミズク」 | ミミズ箱 | cs_parcel.8 #546551 #94cbc3 *sun | 48800 | 5 | ミミズク Z76と対応弾、千鳥の格子金具を封入。拠点で開ける。 | cat=ind kg=5.98 4x2 parcel=sr_mimizuku,a762_fmj:10,cs_tac_0rd
    cs_parcel_032 | 出航箱「シロフクロウ」 | シロフ箱 | cs_parcel.9 #9c5549 #eb886b *bird | 80290 | 5 | シロフクロウ W86と対応弾、舟渡しの小型金具を封入。拠点で開ける。 | cat=ind kg=7.45 4x2 parcel=sr_shirofuku,a86_fmj:5,cs_tac_0qm
    cs_parcel_033 | 出航箱「シマフクロウ」 | シマフ箱 | cs_parcel.4 #546567 #d4e9f7 *sun | 118210 | 5 | シマフクロウ X86と対応弾、水鏡の高台金具を封入。拠点で開ける。 | cat=ind kg=7.68 4x2 parcel=sr_shimafuku,a86_fmj:7,cs_tac_0cm
    cs_parcel_034 | 出航箱「マッコウ」 | マッコ箱 | cs_parcel.1 #465c67 #fca34e *sun | 91450 | 5 | マッコウ P127と対応弾、旗竿の前握りを封入。拠点で開ける。 | cat=ind kg=16.78 4x2 parcel=sr_makko,a127_fmj:5,grp_t_rod
    cs_parcel_035 | 出航箱「シャチ」 | シャチ箱 | cs_parcel.12 #406498 #fae59f *wave | 130440 | 5 | シャチ O127と対応弾、水車の横付け金具を封入。拠点で開ける。 | cat=ind kg=12.77 4x2 parcel=sr_shachi,a127_fmj:4,cs_tac_07j
    cs_parcel_036 | 出航箱「トド」 | トド箱 | cs_parcel.2 #935632 #a5d4ad *maple | 51950 | 5 | トド D56と対応弾、鯨骨の角脚金具を封入。拠点で開ける。 | cat=ind kg=8.42 4x2 parcel=lmg_todo,a556_fmj:60,cs_tac_0h9
    cs_parcel_037 | 出航箱「セイウチ」 | セイウ箱 | cs_parcel.7 #784b43 #e5ae59 *ring | 66260 | 5 | セイウチ W54と対応弾、電池胴の窓サイトを封入。拠点で開ける。 | cat=ind kg=6.8 4x2 parcel=lmg_seiuchi,a545_fmj:60,st_holo_denchi
    cs_parcel_038 | 出航箱「ゾウアザラシ」 | ゾウア箱 | cs_parcel.9 #9c5549 #d4e9f7 *flame | 93060 | 5 | ゾウアザラシ E56と対応弾、長浜の肉抜き金具を封入。拠点で開ける。 | cat=ind kg=11.45 4x2 parcel=lmg_zouaza,a556_fmj:60,cs_tac_034
    cs_parcel_039 | 出航箱「ナウマン」 | ナウマ箱 | cs_parcel.15 #6d7b92 #79bdf1 *bars | 73120 | 5 | ナウマン N76と対応弾、明け浜のすそ広金具を封入。拠点で開ける。 | cat=ind kg=12.09 4x2 parcel=lmg_nauman,a762_fmj:40,cs_tac_049
    cs_parcel_03a | 出航箱「オオツノ」 | オオツ箱 | cs_parcel.14 #6e627d #d9d5fe *crab | 99760 | 5 | オオツノ J68と対応弾、黒瀬の小型金具を封入。拠点で開ける。 | cat=ind kg=8.62 4x2 parcel=lmg_ootsuno,a68_fmj:50,cs_tac_0ks
    cs_parcel_03b | 出航箱「マンモス」 | マンモ箱 | cs_parcel.11 #417573 #eae5ba *bird | 135640 | 5 | マンモス J76と対応弾、二眼の前照灯を封入。拠点で開ける。 | cat=ind kg=13.62 4x2 parcel=lmg_mammoth,a762_fmj:40,tac_l_mebari
    cs_parcel_03c | 出航箱「ミカワ」 | ミカワ箱 | cs_parcel.15 #784b43 #e9ce88 *anchor | 5450 | 3 | ミカワ 潮9と対応弾、狭口の手形握りを封入。拠点で開ける。 | cat=ind kg=1.04 2x1 parcel=pistol_mikawa,a9_fmj:11,grp_t_kneel
    cs_parcel_03d | 出航箱「ムツゴロウ」 | ムツゴ箱 | cs_parcel.11 #346b77 #eae5ba *snow | 5610 | 3 | ムツゴロウ 潮56と対応弾、朝凪の段付き金具を封入。拠点で開ける。 | cat=ind kg=1.03 2x1 parcel=pistol_mutsugoro,a22_fmj:18,cs_tac_0i2
    cs_parcel_03e | 出航箱「イソウミウシ」 | ウミウ箱 | cs_parcel.10 #667776 #fca34e *bars | 5560 | 3 | イソウミウシ 潮114と対応弾、藻浜の二股金具を封入。拠点で開ける。 | cat=ind kg=1.49 2x1 parcel=pistol_isoumi,a45_fmj:10,cs_tac_0gb
    cs_parcel_03f | 出航箱「イシモチ」 | イシモ箱 | cs_parcel.12 #a98557 #c1e4be *ring | 4430 | 3 | イシモチ 潮9と対応弾、浮き橋の三角座金具を封入。拠点で開ける。 | cat=ind kg=1.35 2x1 parcel=pistol_ishimochi,a9_fmj:16,cs_tac_0aq
    cs_parcel_03g | 出航箱「シロギス」 | シロギ箱 | cs_parcel.8 #546567 #c1e4be *helm | 16080 | 4 | シロギス 潮56と対応弾、夜波の帯留め金具を封入。拠点で開ける。 | cat=ind kg=1.11 2x1 parcel=pistol_shirogisu,a22_fmj:20,cs_tac_08e
    cs_parcel_03h | 出航箱「ガザミ」 | ガザミ箱 | cs_parcel.8 #5b7374 #fae59f *moon | 10680 | 4 | ガザミ 潮114と対応弾、製図台の針先を封入。拠点で開ける。 | cat=ind kg=1.54 2x1 parcel=pistol_gazami,a45_fmj:14,st_tk_tack
    cs_parcel_03i | 出航箱「ヒメダカ」 | ヒメダ箱 | cs_parcel.8 #935632 #79bdf1 *star | 14250 | 4 | ヒメダカ 潮56と対応弾、水脈の三角座金具を封入。拠点で開ける。 | cat=ind kg=0.57 2x1 parcel=pistol_himedaka,a22_fmj:8,cs_tac_018
    cs_parcel_03j | 出航箱「ハゼ」 | ハゼ箱 | cs_parcel.12 #5b7374 #e5ae59 *ship | 19480 | 4 | ハゼ 潮9と対応弾、丸石の横付け金具を封入。拠点で開ける。 | cat=ind kg=0.85 2x1 parcel=pistol_haze,a9_fmj:9,cs_tac_0f2
    cs_parcel_03k | 出航箱「アメンボ」 | アメン箱 | cs_parcel.15 #835245 #eae5ba *band | 6230 | 3 | アメンボ 潮56と対応弾、そろばん玉の照門を封入。拠点で開ける。 | cat=ind kg=0.62 2x1 parcel=pistol_amenbo,a22_fmj:13,st_t_bead
    cs_parcel_03l | 出航箱「シラス」 | シラス箱 | cs_parcel.5 #5b7374 #fca34e *dot | 11940 | 4 | シラス 潮114と対応弾、雨宿りの舟底金具を封入。拠点で開ける。 | cat=ind kg=1.13 2x1 parcel=pistol_shirasu,a45_fmj:10,cs_tac_0d5
    cs_parcel_03m | 出航箱「ワカメ」 | ワカメ箱 | cs_parcel.14 #477392 #96d0d4 *bars | 3740 | 3 | ワカメ 潮56と対応弾、深瀬の片持ち金具を封入。拠点で開ける。 | cat=ind kg=0.83 2x1 parcel=pistol_wakame,a22_fmj:8,cs_tac_01t
    cs_parcel_03n | 出航箱「ヤナギ」 | ヤナギ箱 | cs_parcel.9 #667776 #c1e4be *bars | 20500 | 4 | ヤナギ 潮91と対応弾、砂色の兼用拳銃灯を封入。拠点で開ける。 | cat=ind kg=0.94 2x1 parcel=pistol_yanagi,a357_fmj:5,tac_h_sunairo
    cs_parcel_03o | 出航箱「シジミ」 | シジミ箱 | cs_parcel.9 #657348 #eb886b *moon | 6610 | 3 | シジミ 潮114と対応弾、そろばん玉の照門を封入。拠点で開ける。 | cat=ind kg=1.33 2x1 parcel=pistol_shijimi,a45_fmj:6,st_t_bead
    cs_parcel_03p | 出航箱「アコヤ」 | アコヤ箱 | cs_parcel.6 #596985 #fca34e *maple | 18230 | 4 | アコヤ 潮91と対応弾、潮待ちの横溝金具を封入。拠点で開ける。 | cat=ind kg=1.39 2x1 parcel=pistol_akoya,a357_fmj:7,cs_tac_08h
    cs_parcel_03q | 出航箱「スズメダイ」 | スズメ箱 | cs_parcel.3 #967f64 #e5ae59 *wave | 22650 | 5 | スズメダイ 潮91と対応弾、夜波の帯留め金具を封入。拠点で開ける。 | cat=ind kg=1.68 2x1 parcel=pistol_suzume,a357_fmj:8,cs_tac_08e
    cs_parcel_03r | 出航箱「シイラ」 | シイラ箱 | cs_parcel.9 #685b65 #deadaf *ring | 2740 | 2 | シイラ 潮56と対応弾、波板の拳銃握りを封入。拠点で開ける。 | cat=ind kg=1.14 2x1 parcel=pistol_shiira,a22_fmj:10,grp_t_tin
    cs_parcel_03s | 出航箱「ギマ」 | ギマ箱 | cs_parcel.3 #6d7b92 #94cbc3 *anchor | 7160 | 3 | ギマ 潮57と対応弾、灰島の縦溝金具を封入。拠点で開ける。 | cat=ind kg=0.86 2x1 parcel=pistol_gima,a57_fmj:14,cs_tac_0ik
    cs_parcel_03t | 出航箱「アラレ」 | アラレ箱 | cs_parcel.3 #417573 #eb886b *wave | 17440 | 4 | アラレ 潮57と対応弾、網倉の横付け金具を封入。拠点で開ける。 | cat=ind kg=1.3 2x1 parcel=pistol_ararek,a57_fmj:18,cs_tac_0nn
    cs_parcel_03u | 出航箱「イソヒヨ」 | イソヒ箱 | cs_parcel.14 #5b7374 #deadaf *bars | 10660 | 4 | イソヒヨ 潮57と対応弾、造船台の細身金具を封入。拠点で開ける。 | cat=ind kg=1.36 2x1 parcel=pistol_isohiyo,a57_fmj:18,cs_tac_0pb
    cs_parcel_03v | 出航箱「カワセミ」 | カワセ箱 | cs_parcel.6 #353b45 #f59465 *maple | 14140 | 5 | カワセミ 潮57と対応弾、丸石の舟底金具を封入。拠点で開ける。 | cat=ind kg=0.89 2x1 parcel=pistol_kawasemi,a57_fmj:15,cs_tac_0pq
    cs_parcel_03w | 出航箱「イラコ」 | イラコ箱 | cs_parcel.10 #353b45 #e9ce88 *star | 8910 | 3 | イラコ 流9と対応弾、沖針の中空金具を封入。拠点で開ける。 | cat=ind kg=3.22 3x2 parcel=smg_irako,a9_fmj:24,cs_tac_0km
    cs_parcel_03x | 出航箱「ハサミムシ」 | ハサミ箱 | cs_parcel.12 #7e7261 #94cbc3 *hex | 9860 | 3 | ハサミムシ 流114と対応弾、塩樽の丸窓金具を封入。拠点で開ける。 | cat=ind kg=3.18 3x2 parcel=smg_hasami,a45_fmj:20,cs_tac_00x
    cs_parcel_03y | 出航箱「ベニシジミ」 | ベニシ箱 | cs_parcel.13 #465c67 #94cbc3 *moon | 12490 | 4 | ベニシジミ 流9と対応弾、田んぼの緑のしずくを封入。拠点で開ける。 | cat=ind kg=1.97 3x2 parcel=smg_benishiji,a9_fmj:20,tac_tk_frog
    cs_parcel_03z | 出航箱「アシダカ」 | アシダ箱 | cs_parcel.7 #417573 #d4e9f7 *anchor | 18600 | 4 | アシダカ 流114と対応弾、深瀬の片脚金具を封入。拠点で開ける。 | cat=ind kg=3.16 3x2 parcel=smg_kumo,a45_fmj:26,cs_tac_0c6
    cs_parcel_040 | 出航箱「イシガケ」 | イシガ箱 | cs_parcel.5 #497264 #f59465 *bolt | 27390 | 4 | イシガケ 流57と対応弾、波頭の平台金具を封入。拠点で開ける。 | cat=ind kg=2.73 3x2 parcel=smg_gin,a57_fmj:33,cs_tac_07u
    cs_parcel_041 | 出航箱「ウミボタル」 | 海ボタ箱 | cs_parcel.4 #835245 #eae5ba *dot | 21930 | 4 | ウミボタル 流9と対応弾、千鳥の高台金具を封入。拠点で開ける。 | cat=ind kg=3.63 3x2 parcel=smg_umibou,a9_fmj:50,cs_tac_0c1
    cs_parcel_042 | 出航箱「エリマキ」 | エリマ箱 | cs_parcel.5 #657348 #fca34e *maple | 28700 | 5 | エリマキ 流57と対応弾、小舟の二枚足金具を封入。拠点で開ける。 | cat=ind kg=2.97 3x2 parcel=smg_eri,a57_fmj:36,cs_tac_0hl
    cs_parcel_043 | 出航箱「ウミスズメ」 | ウミ雀箱 | cs_parcel.11 #477392 #fca34e *note | 12240 | 4 | ウミスズメ 流9と対応弾、商店街の光る矢を封入。拠点で開ける。 | cat=ind kg=2.17 3x2 parcel=smg_shiosai,a9_fmj:24,tac_tk_signal
    cs_parcel_044 | 出航箱「ヨタカ」 | ヨタカ箱 | cs_parcel.12 #346b77 #fae59f *paw | 14860 | 4 | ヨタカ 流114と対応弾、港外の小型金具を封入。拠点で開ける。 | cat=ind kg=3.78 3x2 parcel=smg_sayo,a45_fmj:22,cs_tac_0bd
    cs_parcel_045 | 出航箱「コオリガモ」 | 氷ガモ箱 | cs_parcel.9 #997050 #96d0d4 *tower | 18220 | 4 | コオリガモ 流9と対応弾、走り番の細窓を封入。拠点で開ける。 | cat=ind kg=2.74 3x2 parcel=smg_koori,a9_fmj:30,st_tk_swift
    cs_parcel_046 | 出航箱「ハイイロ」 | ハイイ箱 | cs_parcel.9 #7e7261 #d9d5fe *star4 | 22400 | 4 | ハイイロ 流短と対応弾、漁り火の二股金具を封入。拠点で開ける。 | cat=ind kg=3.63 3x2 parcel=smg_nagi,a762s_fmj:24,cs_tac_0g1
    cs_parcel_047 | 出航箱「ツキヒガイ」 | ツキヒ箱 | cs_parcel.4 #546567 #fca34e *shield | 26560 | 5 | ツキヒガイ 流114と対応弾、ウミツバメの墨引きを封入。拠点で開ける。 | cat=ind kg=3.65 3x2 parcel=smg_tsuki,a45_fmj:32,brl_tk_line
    cs_parcel_048 | 出航箱「アナゴ」 | アナゴ箱 | cs_parcel.12 #887158 #eae5ba *tri | 7740 | 3 | アナゴ 流9と対応弾、銀笛の格子金具を封入。拠点で開ける。 | cat=ind kg=2.43 3x2 parcel=smg_anago,a9_fmj:21,cs_tac_01f
    cs_parcel_049 | 出航箱「カタクチ」 | カタク箱 | cs_parcel.9 #477476 #94cbc3 *crab | 19030 | 4 | カタクチ 流9と対応弾、山道の道先ライトを封入。拠点で開ける。 | cat=ind kg=3.21 3x2 parcel=smg_katakuchi,a9_fmj:34,tac_tk_north
    cs_parcel_04a | 出航箱「メザシ」 | メザシ箱 | cs_parcel.10 #6d7b92 #94cbc3 *band | 13950 | 4 | メザシ 流57と対応弾、帆柱の抜き輪を封入。拠点で開ける。 | cat=ind kg=2.56 3x2 parcel=smg_mezashi,a57_fmj:21,st_tk_loop
    cs_parcel_04b | 出航箱「ウルメ」 | ウルメ箱 | cs_parcel.7 #5b7374 #fae59f *crown | 19800 | 4 | ウルメ 流57と対応弾、消音器「朝凪」を封入。拠点で開ける。 | cat=ind kg=3.14 3x2 parcel=smg_urume,a57_fmj:32,mz_s_asanagi
    cs_parcel_04c | 出航箱「ボラ」 | ボラ箱 | cs_parcel.10 #406498 #94cbc3 *bird | 21900 | 4 | ボラ 流9と対応弾、水車の横付け金具を封入。拠点で開ける。 | cat=ind kg=2.98 3x2 parcel=smg_bora,a9_fmj:35,cs_tac_07j
    cs_parcel_04d | 出航箱「アカカジキ」 | アカカ箱 | cs_parcel.8 #60738a #94cbc3 *drop | 29470 | 5 | アカカジキ 流57と対応弾、帆柱の抜き輪を封入。拠点で開ける。 | cat=ind kg=3.7 3x2 parcel=smg_akakaji,a57_fmj:44,st_tk_loop
    cs_parcel_04e | 出航箱「キジ」 | キジ箱 | cs_parcel.0 #346b77 #a5d4ad *moon | 7220 | 3 | キジ 波20と対応弾、深瀬の斜め金具を封入。拠点で開ける。 | cat=ind kg=2.56 3x2 parcel=sg_kiji,a20_buck:2,cs_tac_0kx
    cs_parcel_04f | 出航箱「タヌキ」 | タヌキ箱 | cs_parcel.5 #657348 #fca34e *quarter | 7520 | 3 | タヌキ 波12と対応弾、浮き橋の格子金具を封入。拠点で開ける。 | cat=ind kg=3.62 3x2 parcel=sg_tanuki,a12_buck:4,cs_tac_0cc
    cs_parcel_04g | 出航箱「カモシカ」 | カモシ箱 | cs_parcel.4 #667776 #96d0d4 *bars | 8920 | 3 | カモシカ 波20と対応弾、波頭の二枚足金具を封入。拠点で開ける。 | cat=ind kg=3.16 3x2 parcel=sg_kamoshi,a20_buck:5,cs_tac_0k6
    cs_parcel_04h | 出航箱「イワナ」 | イワナ箱 | cs_parcel.13 #657348 #94cbc3 *star4 | 10460 | 3 | イワナ 波12と対応弾、黒瀬の小型金具を封入。拠点で開ける。 | cat=ind kg=4.17 3x2 parcel=sg_iwana,a12_buck:5,cs_tac_0ks
    cs_parcel_04i | 出航箱「テン」 | テン箱 | cs_parcel.5 #887158 #eae5ba *eye | 15140 | 4 | テン 波12と対応弾、夕映の小型金具を封入。拠点で開ける。 | cat=ind kg=3.37 3x2 parcel=sg_marten,a12_buck:7,cs_tac_0ed
    cs_parcel_04j | 出航箱「ニホンジカ」 | シカ箱 | cs_parcel.11 #5b7374 #fca34e *eye | 18180 | 4 | ニホンジカ 波20と対応弾、漁り火の二階金具を封入。拠点で開ける。 | cat=ind kg=3.77 3x2 parcel=sg_shika,a20_buck:7,cs_tac_09r
    cs_parcel_04k | 出航箱「ヒグマ」 | ヒグマ箱 | cs_parcel.11 #88764a #96d0d4 *hex | 22230 | 4 | ヒグマ 波12と対応弾、けがき用の赤色光を封入。拠点で開ける。 | cat=ind kg=4.83 3x2 parcel=sg_hiruma,a12_buck:8,tac_l_kegaki
    cs_parcel_04l | 出航箱「クイナ」 | クイナ箱 | cs_parcel.6 #784b43 #96d0d4 *sun | 4650 | 3 | クイナ 波20と対応弾、油桟橋の縦溝金具を封入。拠点で開ける。 | cat=ind kg=2.93 3x2 parcel=sg_kuina,a20_buck:4,cs_tac_03c
    cs_parcel_04m | 出航箱「バン」 | バン箱 | cs_parcel.3 #784b43 #e5ae59 *paw | 9670 | 3 | バン 波12と対応弾、巻き線の船灯を封入。拠点で開ける。 | cat=ind kg=3.86 3x2 parcel=sg_ban,a12_buck:6,tac_t_cable
    cs_parcel_04n | 出航箱「カイツブリ」 | 潜り箱 | cs_parcel.6 #927053 #d9d5fe *tower | 10020 | 3 | カイツブリ 波20と対応弾、朝凪の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=3.58 3x2 parcel=sg_kaitsuburi,a20_buck:7,cs_tac_046
    cs_parcel_04o | 出航箱「オオバン」 | オオバ箱 | cs_parcel.6 #927053 #a5d4ad *moon | 17110 | 4 | オオバン 波12と対応弾、麦舟の板重ね金具を封入。拠点で開ける。 | cat=ind kg=5.26 3x2 parcel=sg_ooban,a12_buck:9,cs_tac_02l
    cs_parcel_04p | 出航箱「キアシシギ」 | キアシ箱 | cs_parcel.11 #425262 #e9ce88 *ring | 17840 | 4 | キアシシギ 波20と対応弾、砂舟の中空金具を封入。拠点で開ける。 | cat=ind kg=3.63 3x2 parcel=sg_shigi,a20_buck:10,cs_tac_09m
    cs_parcel_04q | 出航箱「マガン」 | マガン箱 | cs_parcel.11 #667776 #c1e4be *crown | 21480 | 4 | マガン 波12と対応弾、浜影のすそ広金具を封入。拠点で開ける。 | cat=ind kg=5.28 3x2 parcel=sg_magen,a12_buck:10,cs_tac_0l4
    cs_parcel_04r | 出航箱「コハクチョウ」 | コハク箱 | cs_parcel.3 #967f64 #82d3d5 *maple | 29970 | 5 | コハクチョウ 波12と対応弾、油桟橋の帯留め金具を封入。拠点で開ける。 | cat=ind kg=5.07 3x2 parcel=sg_hakucho,a12_buck:14,cs_tac_05l
    cs_parcel_04s | 出航箱「ウズラ」 | ウズラ箱 | cs_parcel.4 #887158 #d4e9f7 *band | 16050 | 4 | ウズラ 沖56と対応弾、西堤の石畳金具を封入。拠点で開ける。 | cat=ind kg=3.5 3x2 parcel=ar_uzura,a556_fmj:16,cs_tac_0nj
    cs_parcel_04t | 出航箱「ヤマドリ」 | ヤマド箱 | cs_parcel.13 #5a704e #a5d4ad *wave | 15940 | 4 | ヤマドリ 沖56と対応弾、深瀬の横付け金具を封入。拠点で開ける。 | cat=ind kg=4.06 3x2 parcel=ar_yamadori,a556_fmj:20,cs_tac_0d3
    cs_parcel_04u | 出航箱「キジバト」 | キジバ箱 | cs_parcel.11 #887158 #c1e4be *ship | 22130 | 4 | キジバト 沖56と対応弾、夜波の片持ち金具を封入。拠点で開ける。 | cat=ind kg=3.82 3x2 parcel=ar_hato,a556_fmj:34,cs_tac_05c
    cs_parcel_04v | 出航箱「ホトトギス」 | ホトト箱 | cs_parcel.12 #596985 #e5ae59 *gear | 22730 | 4 | ホトトギス 沖56と対応弾、片帆の穴あき金具を封入。拠点で開ける。 | cat=ind kg=3.73 3x2 parcel=ar_hototogi,a556_fmj:27,cs_tac_0ep
    cs_parcel_04w | 出航箱「コジュケイ」 | コジュ箱 | cs_parcel.15 #655446 #f59465 *note | 29370 | 4 | コジュケイ 沖68と対応弾、緑湾の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=4.35 3x2 parcel=ar_hayate,a68_fmj:18,cs_tac_0p3
    cs_parcel_04x | 出航箱「ヤマセミ」 | ヤマセ箱 | cs_parcel.10 #655446 #96d0d4 *anchor | 44390 | 5 | ヤマセミ 沖56と対応弾、機関室の防振銃床を封入。拠点で開ける。 | cat=ind kg=4.64 3x2 parcel=ar_yamasemi,a556_fmj:32,stk_t_pad
    cs_parcel_04y | 出航箱「アカショウビン」 | 赤翡翠箱 | cs_parcel.3 #717667 #eae5ba *arrow | 57280 | 5 | アカショウビン 沖68と対応弾、潮止めの編み革を封入。拠点で開ける。 | cat=ind kg=4.55 3x2 parcel=ar_akashobin,a68_fmj:22,grp_t_seal
    cs_parcel_04z | 出航箱「シラコバト」 | シラコ箱 | cs_parcel.7 #7c5853 #f59465 *crane | 13040 | 4 | シラコバト 沖短と対応弾、岩戸の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=4.11 3x2 parcel=ar_shirako,a762s_fmj:20,cs_tac_07s
    cs_parcel_050 | 出航箱「セキレイ」 | セキレ箱 | cs_parcel.2 #346b77 #fca34e *star4 | 15410 | 4 | セキレイ 沖54と対応弾、船釘の指受けを封入。拠点で開ける。 | cat=ind kg=3.35 3x2 parcel=ar_sekirei,a545_fmj:25,grp_t_nail
    cs_parcel_051 | 出航箱「イカル」 | イカル箱 | cs_parcel.8 #967f64 #79bdf1 *leaf | 20940 | 4 | イカル 沖短と対応弾、水鏡の折り返し金具を封入。拠点で開ける。 | cat=ind kg=4.69 3x2 parcel=ar_ikaru,a762s_fmj:30,cs_tac_0pm
    cs_parcel_052 | 出航箱「イソシギ」 | イソシ箱 | cs_parcel.11 #a98557 #94cbc3 *eye | 21050 | 4 | イソシギ 沖54と対応弾、織潮の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=3.67 3x2 parcel=ar_isoshigi,a545_fmj:30,cs_tac_016
    cs_parcel_053 | 出航箱「ヒバリ」 | ヒバリ箱 | cs_parcel.7 #655446 #c1e4be *crown | 30830 | 5 | ヒバリ 沖54と対応弾、造船所の作業灯を封入。拠点で開ける。 | cat=ind kg=3.85 3x2 parcel=ar_hibari,a545_fmj:34,tac_l_sagyo
    cs_parcel_054 | 出航箱「オオチドリ」 | 大千鳥箱 | cs_parcel.5 #835245 #eae5ba *cat | 41960 | 5 | オオチドリ 沖68と対応弾、油桟橋の中空金具を封入。拠点で開ける。 | cat=ind kg=4.65 3x2 parcel=ar_ochidori,a68_fmj:25,cs_tac_07a
    cs_parcel_055 | 出航箱「コアジサシ」 | コアジ箱 | cs_parcel.9 #546551 #deadaf *tower | 54110 | 5 | コアジサシ 沖短と対応弾、機織り場の太い横糸を封入。拠点で開ける。 | cat=ind kg=4.74 3x2 parcel=ar_koajisa,a762s_fmj:40,st_tk_loom
    cs_parcel_056 | 出航箱「ホオアカ」 | ホオア箱 | cs_parcel.2 #967f64 #82d3d5 *snow | 11880 | 4 | ホオアカ 沖76と対応弾、浮き橋の板重ね金具を封入。拠点で開ける。 | cat=ind kg=5.13 3x2 parcel=ar_hotaro,a762_fmj:8,cs_tac_0a7
    cs_parcel_057 | 出航箱「ホオジロ」 | ホオジ箱 | cs_parcel.11 #465c67 #79bdf1 *arrow | 19740 | 4 | ホオジロ 沖76と対応弾、雲間の板重ね金具を封入。拠点で開ける。 | cat=ind kg=4.78 3x2 parcel=ar_hoji,a762_fmj:14,cs_tac_0gl
    cs_parcel_058 | 出航箱「ヒヨドリ」 | ヒヨド箱 | cs_parcel.1 #477392 #fca34e *cat | 25530 | 4 | ヒヨドリ 沖68と対応弾、競技用の環孔照門を封入。拠点で開ける。 | cat=ind kg=3.6 3x2 parcel=ar_hiyodo,a68_fmj:20,st_iron_kyogi
    cs_parcel_059 | 出航箱「カワラヒワ」 | カワラ箱 | cs_parcel.12 #927053 #96d0d4 *shield | 28780 | 4 | カワラヒワ 沖76と対応弾、砂時計の二股金具を封入。拠点で開ける。 | cat=ind kg=5.44 3x2 parcel=ar_kawara,a762_fmj:22,cs_tac_05g
    cs_parcel_05a | 出航箱「ヒレンジャク」 | ヒレン箱 | cs_parcel.10 #685b65 #fae59f *star | 41570 | 5 | ヒレンジャク 沖68と対応弾、雲間の小型金具を封入。拠点で開ける。 | cat=ind kg=4.94 3x2 parcel=ar_hibarihi,a68_fmj:28,cs_tac_05a
    cs_parcel_05b | 出航箱「キレンジャク」 | キレン箱 | cs_parcel.10 #346b77 #d4e9f7 *crane | 51910 | 5 | キレンジャク 沖76と対応弾、ヴァルチャー用の弾倉を封入。拠点で開ける。 | cat=ind kg=5.36 3x2 parcel=ar_kijiha,a762_fmj:20,mag_vul_std
    cs_parcel_05c | 出航箱「モクズガニ」 | モクズ箱 | cs_parcel.12 #a98557 #c1e4be *bird | 13990 | 4 | モクズガニ 沖56と対応弾、砂舟の帯留め金具を封入。拠点で開ける。 | cat=ind kg=4.01 3x2 parcel=ar_mokuzu,a556_fmj:20,cs_tac_00a
    cs_parcel_05d | 出航箱「サワガニ」 | サワガ箱 | cs_parcel.14 #60738a #a5d4ad *ship | 24010 | 4 | サワガニ 沖54と対応弾、西堤の小型金具を封入。拠点で開ける。 | cat=ind kg=3.01 3x2 parcel=ar_sawagani,a545_fmj:26,cs_tac_0o7
    cs_parcel_05e | 出航箱「シャコ」 | シャコ箱 | cs_parcel.7 #784b43 #eae5ba *shield | 20650 | 4 | シャコ 沖56と対応弾、静音の編みばねを封入。拠点で開ける。 | cat=ind kg=3.98 3x2 parcel=ar_shako,a556_fmj:30,inr_rif_quiet
    cs_parcel_05f | 出航箱「アサヒガニ」 | アサヒ箱 | cs_parcel.7 #655446 #f59465 *sun | 28730 | 4 | アサヒガニ 沖68と対応弾、東浜の片持ち金具を封入。拠点で開ける。 | cat=ind kg=4.69 3x2 parcel=ar_asahi,a68_fmj:24,cs_tac_01r
    cs_parcel_05g | 出航箱「ワタリガニ」 | ワタリ箱 | cs_parcel.13 #596985 #a5d4ad *bird | 47370 | 5 | ワタリガニ 沖54と対応弾、指二本の手止めを封入。拠点で開ける。 | cat=ind kg=4.14 3x2 parcel=ar_watari,a545_fmj:40,grp_t_rest
    cs_parcel_05h | 出航箱「ハコフグ」 | ハコフ箱 | cs_parcel.0 #685b65 #d4e9f7 *arrow | 52760 | 5 | ハコフグ 沖56と対応弾、水車の板重ね金具を封入。拠点で開ける。 | cat=ind kg=3.79 3x2 parcel=ar_hako,a556_fmj:32,cs_tac_07f
    cs_parcel_05i | 出航箱「キリアイ」 | キリア箱 | cs_parcel.11 #465c67 #fca34e *paw | 27580 | 4 | キリアイ 崎56と対応弾、明け浜の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=4.29 4x2 parcel=dmr_kiri,a556_fmj:14,cs_tac_0lo
    cs_parcel_05j | 出航箱「オオハシシギ」 | オオハ箱 | cs_parcel.13 #546567 #e9ce88 *tower | 28130 | 4 | オオハシシギ 崎56と対応弾、南岸の舟底金具を封入。拠点で開ける。 | cat=ind kg=4.53 4x2 parcel=dmr_oohashi,a556_fmj:15,cs_tac_0n0
    cs_parcel_05k | 出航箱「セイタカ」 | セイタ箱 | cs_parcel.7 #6e627d #f59465 *dot | 28250 | 4 | セイタカ 崎68と対応弾、タコ糸の滑り止めを封入。拠点で開ける。 | cat=ind kg=4.49 4x2 parcel=dmr_seitaka,a68_fmj:9,grp_t_cord
    cs_parcel_05l | 出航箱「ブダイ」 | ブダイ箱 | cs_parcel.8 #935632 #d9d5fe *bolt | 40500 | 5 | ブダイ 崎56と対応弾、水車の高台金具を封入。拠点で開ける。 | cat=ind kg=4.85 4x2 parcel=dmr_budai,a556_fmj:25,cs_tac_00j
    cs_parcel_05m | 出航箱「ギンムクドリ」 | ギンム箱 | cs_parcel.15 #546567 #deadaf *star4 | 54790 | 5 | ギンムクドリ 崎68と対応弾、検潮の中空金具を封入。拠点で開ける。 | cat=ind kg=5.01 4x2 parcel=dmr_ginmoku,a68_fmj:16,cs_tac_0s0
    cs_parcel_05n | 出航箱「キョクアジサシ」 | 極アジ箱 | cs_parcel.4 #5a704e #79bdf1 *drop | 68810 | 5 | キョクアジサシ 崎68と対応弾、真鍮玉の照星を封入。拠点で開ける。 | cat=ind kg=4 4x2 parcel=dmr_hinode,a68_fmj:22,st_iron_tama
    cs_parcel_05o | 出航箱「コサギ」 | コサギ箱 | cs_parcel.13 #927053 #eb886b *helm | 22740 | 4 | コサギ 崎56と対応弾、水くみ場の押し下げ棒を封入。拠点で開ける。 | cat=ind kg=3.34 4x2 parcel=dmr_koi,a556_fmj:11,grp_tk_pump
    cs_parcel_05p | 出航箱「ダイサギ」 | ダイサ箱 | cs_parcel.3 #9c5549 #e9ce88 *star4 | 33220 | 5 | ダイサギ 崎76と対応弾、小舟の二枚足金具を封入。拠点で開ける。 | cat=ind kg=4.77 4x2 parcel=dmr_sagi,a762_fmj:8,cs_tac_0hl
    cs_parcel_05q | 出航箱「ムラサキサギ」 | ムラサ箱 | cs_parcel.6 #4d7569 #fca34e *gear | 44560 | 5 | ムラサキサギ 崎76と対応弾、底引きの舟底金具を封入。拠点で開ける。 | cat=ind kg=5.37 4x2 parcel=dmr_bura,a762_fmj:16,cs_tac_0qd
    cs_parcel_05r | 出航箱「ヨシゴイ」 | ヨシゴ箱 | cs_parcel.13 #717667 #a5d4ad *ring | 38290 | 5 | ヨシゴイ 崎68と対応弾、造船台の台座金具を封入。拠点で開ける。 | cat=ind kg=4.49 4x2 parcel=dmr_yoshi,a68_fmj:18,cs_tac_0fg
    cs_parcel_05s | 出航箱「サンカノゴイ」 | サンカ箱 | cs_parcel.15 #406498 #d9d5fe *sun | 53290 | 5 | サンカノゴイ 崎86と対応弾、瓶底の手製照準器を封入。拠点で開ける。 | cat=ind kg=6.45 4x2 parcel=dmr_sanka,a86_fmj:7,st_pr_binzoko
    cs_parcel_05t | 出航箱「クロツラヘラサギ」 | クロツ箱 | cs_parcel.12 #655446 #deadaf *maple | 71540 | 5 | クロツラヘラサギ 崎76と対応弾、水先の中空金具を封入。拠点で開ける。 | cat=ind kg=5.29 4x2 parcel=dmr_kurotsu,a762_fmj:18,cs_tac_0ou
    cs_parcel_05u | 出航箱「オオコノハ」 | オオコ箱 | cs_parcel.6 #477476 #eb886b *cat | 19950 | 4 | オオコノハ 遠56と対応弾、東浜の帯留め金具を封入。拠点で開ける。 | cat=ind kg=4.29 4x2 parcel=sr_owasi,a556_fmj:4,cs_tac_07p
    cs_parcel_05v | 出航箱「ヒナフクロウ」 | ヒナ箱 | cs_parcel.3 #60738a #94cbc3 *paw | 19820 | 4 | ヒナフクロウ 遠短と対応弾、砂時計の斜め金具を封入。拠点で開ける。 | cat=ind kg=4.52 4x2 parcel=sr_hinako,a762s_fmj:5,cs_tac_0c4
    cs_parcel_05w | 出航箱「アオバト」 | アオバ箱 | cs_parcel.1 #835245 #fae59f *cat | 39610 | 5 | アオバト 遠76と対応弾、沖針の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=4.58 4x2 parcel=sr_aobato,a762_fmj:5,cs_tac_0ox
    cs_parcel_05x | 出航箱「スズメフクロウ」 | スズフ箱 | cs_parcel.0 #417573 #deadaf *band | 51090 | 5 | スズメフクロウ 遠56と対応弾、水脈の小型金具を封入。拠点で開ける。 | cat=ind kg=3.67 4x2 parcel=sr_suzuku,a556_fmj:10,cs_tac_0og
    cs_parcel_05y | 出航箱「ワシミミズク」 | ワシミ箱 | cs_parcel.1 #4d7569 #fae59f *quarter | 54140 | 5 | ワシミミズク 遠86と対応弾、夕映の中空金具を封入。拠点で開ける。 | cat=ind kg=5.49 4x2 parcel=sr_waki,a86_fmj:6,cs_tac_0rg
    cs_parcel_05z | 出航箱「メンフクロウ」 | メン箱 | cs_parcel.5 #546551 #94cbc3 *arrow | 78470 | 5 | メンフクロウ 遠76と対応弾、丸石の段付き金具を封入。拠点で開ける。 | cat=ind kg=5.42 4x2 parcel=sr_menta,a762_fmj:12,cs_tac_0b9
    cs_parcel_060 | 出航箱「ウオミミズク」 | 魚ミミ箱 | cs_parcel.3 #353b45 #d4e9f7 *moon | 106860 | 5 | ウオミミズク 遠86と対応弾、造船台の片脚金具を封入。拠点で開ける。 | cat=ind kg=7.18 4x2 parcel=sr_owlfish,a86_fmj:8,cs_tac_0c9
    cs_parcel_061 | 出航箱「セミクジラ」 | セミ箱 | cs_parcel.12 #887158 #c1e4be *bars | 59840 | 5 | セミクジラ 遠127と対応弾、沖針の穴あき金具を封入。拠点で開ける。 | cat=ind kg=13.36 4x2 parcel=sr_sei,a127_fmj:3,cs_tac_0na
    cs_parcel_062 | 出航箱「コククジラ」 | コク箱 | cs_parcel.5 #353b45 #deadaf *bars | 55120 | 5 | コククジラ 遠127と対応弾、網倉の台座金具を封入。拠点で開ける。 | cat=ind kg=12.32 4x2 parcel=sr_gama,a127_fmj:4,cs_tac_0f0
    cs_parcel_063 | 出航箱「ザトウクジラ」 | ザトウ箱 | cs_parcel.0 #667776 #fae59f *snow | 77730 | 5 | ザトウクジラ 遠127と対応弾、白湾の丸窓金具を封入。拠点で開ける。 | cat=ind kg=14.62 4x2 parcel=sr_zaton,a127_fmj:5,cs_tac_0af
    cs_parcel_064 | 出航箱「スジイルカ」 | スジ箱 | cs_parcel.4 #7c5853 #eae5ba *wave | 85000 | 5 | スジイルカ 遠127と対応弾、工具箱の作業灯を封入。拠点で開ける。 | cat=ind kg=9.37 4x2 parcel=sr_suji,a127_fmj:4,tac_tk_case
    cs_parcel_065 | 出航箱「シロナガス」 | ナガス箱 | cs_parcel.13 #60738a #c1e4be *tower | 123670 | 5 | シロナガス 遠127と対応弾、余熱の小型熱源鏡を封入。拠点で開ける。 | cat=ind kg=15.58 4x2 parcel=sr_hakutou,a127_fmj:7,st_t_ember
    cs_parcel_066 | 出航箱「カモノハシ」 | カモノ箱 | cs_parcel.14 #546567 #79bdf1 *key | 42110 | 5 | カモノハシ 護54と対応弾、底引きの横付け金具を封入。拠点で開ける。 | cat=ind kg=6.99 4x2 parcel=lmg_kamo,a545_fmj:45,cs_tac_06o
    cs_parcel_067 | 出航箱「オットセイ」 | オット箱 | cs_parcel.4 #477476 #d4e9f7 *bird | 52240 | 5 | オットセイ 護56と対応弾、長浜の石畳金具を封入。拠点で開ける。 | cat=ind kg=6.43 4x2 parcel=lmg_ottosei,a556_fmj:60,cs_tac_0gr
    cs_parcel_068 | 出航箱「ジュゴン」 | ジュゴ箱 | cs_parcel.3 #a98557 #96d0d4 *moon | 86460 | 5 | ジュゴン 護54と対応弾、増光スコープ「夜回り」を封入。拠点で開ける。 | cat=ind kg=9.66 4x2 parcel=lmg_dugong,a545_fmj:60,st_nt_yomawari
    cs_parcel_069 | 出航箱「マナティー」 | マナ箱 | cs_parcel.7 #346b77 #79bdf1 *bird | 92290 | 5 | マナティー 護56と対応弾、小箱の緑色光を封入。拠点で開ける。 | cat=ind kg=8.15 4x2 parcel=lmg_manatee,a556_fmj:60,tac_l_kobako
    cs_parcel_06a | 出航箱「ゴマフ」 | ゴマフ箱 | cs_parcel.13 #657348 #eae5ba *maple | 125270 | 5 | ゴマフ 護54と対応弾、貝割りの補正口を封入。拠点で開ける。 | cat=ind kg=8.41 4x2 parcel=lmg_gomafu,a545_fmj:60,mz_t_shell
    cs_parcel_06b | 出航箱「マルミミ」 | マルミ箱 | cs_parcel.12 #417573 #fca34e *shield | 56410 | 5 | マルミミ 護68と対応弾、三段の規整子を封入。拠点で開ける。 | cat=ind kg=8.09 4x2 parcel=lmg_eleph,a68_fmj:50,inr_lmg_dial
    cs_parcel_06c | 出航箱「ケサイ」 | ケサイ箱 | cs_parcel.3 #935632 #c1e4be *mount | 71510 | 5 | ケサイ 護76と対応弾、砂時計の台座金具を封入。拠点で開ける。 | cat=ind kg=10.21 4x2 parcel=lmg_kesai,a762_fmj:40,cs_tac_071
    cs_parcel_06d | 出航箱「コビトカバ」 | コビト箱 | cs_parcel.0 #425262 #94cbc3 *paw | 72730 | 5 | コビトカバ 護68と対応弾、潮輪の三角座金具を封入。拠点で開ける。 | cat=ind kg=9.93 4x2 parcel=lmg_koba,a68_fmj:50,cs_tac_0nm
    cs_parcel_06e | 出航箱「ケナガゾウ」 | ケナガ箱 | cs_parcel.15 #546567 #d4e9f7 *star4 | 106780 | 5 | ケナガゾウ 護76と対応弾、岬風の縦溝金具を封入。拠点で開ける。 | cat=ind kg=10.98 4x2 parcel=lmg_kenaga,a762_fmj:40,cs_tac_0j9
    cs_parcel_06f | 出航箱「アケボノゾウ」 | アケボ箱 | cs_parcel.12 #927053 #82d3d5 *crab | 133710 | 5 | アケボノゾウ 護76と対応弾、予備の照準を封入。拠点で開ける。 | cat=ind kg=11.94 4x2 parcel=lmg_triton,a762_fmj:40,st_tk_star
    cs_parcel_06g | 出航箱「ヤマアカガエル」 | ヤマア箱 | cs_parcel.0 #784b43 #79bdf1 *quarter | 7970 | 3 | ヤマアカガエル 羽56と対応弾、小舟の平台金具を封入。拠点で開ける。 | cat=ind kg=0.67 2x1 parcel=pistol_tk_kajika,a22_fmj:12,cs_tac_0i8
    cs_parcel_06h | 出航箱「ニオイガメ」 | ニオイ箱 | cs_parcel.5 #927053 #e5ae59 *arrow | 3120 | 2 | ニオイガメ 羽114と対応弾、塩樽の帯留め金具を封入。拠点で開ける。 | cat=ind kg=1.49 2x1 parcel=pistol_tk_sunk,a45_fmj:5,cs_tac_0hq
    cs_parcel_06i | 出航箱「アキタイヌ」 | アキタ箱 | cs_parcel.5 #465c67 #eae5ba *flame | 17320 | 4 | アキタイヌ 羽9と対応弾、白蝶貝の握り板を封入。拠点で開ける。 | cat=ind kg=1.07 2x1 parcel=pistol_tk_dog,a9_fmj:8,grp_h_pearl
    cs_parcel_06j | 出航箱「ヒメアマガエル」 | ヒメア箱 | cs_parcel.8 #497264 #e5ae59 *ring | 4120 | 3 | ヒメアマガエル 羽9と対応弾、深瀬の小型金具を封入。拠点で開ける。 | cat=ind kg=0.98 2x1 parcel=pistol_tk_mud,a9_fmj:9,cs_tac_0aw
    cs_parcel_06k | 出航箱「ベニアジサシ」 | ベニサ箱 | cs_parcel.8 #5b7374 #96d0d4 *bird | 3130 | 2 | ベニアジサシ 羽56と対応弾、長浜の二枚足金具を封入。拠点で開ける。 | cat=ind kg=1.29 2x1 parcel=pistol_tk_swift,a22_fmj:18,cs_tac_0f5
    cs_parcel_06l | 出航箱「キシュウケン」 | キシュ箱 | cs_parcel.6 #6a7180 #a5d4ad *moon | 7040 | 3 | キシュウケン 羽114と対応弾、潮輪の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=0.9 2x1 parcel=pistol_tk_stray,a45_fmj:7,cs_tac_09b
    cs_parcel_06m | 出航箱「セマルハコガメ」 | ハコガ箱 | cs_parcel.15 #9c5549 #fae59f *leaf | 3170 | 2 | セマルハコガメ 羽91と対応弾、名残浦の横付け金具を封入。拠点で開ける。 | cat=ind kg=1.22 2x1 parcel=pistol_tk_stone,a357_fmj:4,cs_tac_0bq
    cs_parcel_06n | 出航箱「カイケン」 | カイケ箱 | cs_parcel.4 #7e7261 #e9ce88 *tower | 7360 | 3 | カイケン 羽57と対応弾、雨宿りの肉抜き金具を封入。拠点で開ける。 | cat=ind kg=1.22 2x1 parcel=pistol_tk_fisher,a57_fmj:24,cs_tac_0k2
    cs_parcel_06o | 出航箱「タゴガエル」 | タゴ箱 | cs_parcel.7 #6a7180 #d9d5fe *anchor | 5170 | 3 | タゴガエル 羽114と対応弾、夕映の横付け金具を封入。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=pistol_tk_notch,a45_fmj:7,cs_tac_0l5
    cs_parcel_06p | 出航箱「エリグロアジサシ」 | エリグ箱 | cs_parcel.12 #477476 #a5d4ad *paw | 6470 | 3 | エリグロアジサシ 羽9と対応弾、灰島の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=1.48 2x1 parcel=pistol_tk_glint,a9_fmj:13,cs_tac_02b
    cs_parcel_06q | 出航箱「シコクケン」 | シコク箱 | cs_parcel.8 #5a704e #f59465 *crane | 5060 | 3 | シコクケン 羽56と対応弾、渡り瀬の折り返し金具を封入。拠点で開ける。 | cat=ind kg=1.34 2x1 parcel=pistol_tk_drift,a22_fmj:22,cs_tac_028
    cs_parcel_06r | 出航箱「ヌマガエル」 | ヌマ箱 | cs_parcel.3 #425262 #deadaf *mount | 4320 | 3 | ヌマガエル 羽9と対応弾、王冠の補正環を封入。拠点で開ける。 | cat=ind kg=0.73 2x1 parcel=pistol_tk_hop,a9_fmj:6,mz_t_crown
    cs_parcel_06s | 出航箱「キボシイシガメ」 | キボシ箱 | cs_parcel.10 #9c5549 #e9ce88 *crab | 13540 | 4 | キボシイシガメ 羽114と対応弾、麦舟の小型金具を封入。拠点で開ける。 | cat=ind kg=1.77 2x1 parcel=pistol_tk_wheel,a45_fmj:9,cs_tac_0kt
    cs_parcel_06t | 出航箱「ハシブトアジサシ」 | ハシブ箱 | cs_parcel.11 #477392 #c1e4be *moon | 5400 | 3 | ハシブトアジサシ 羽56と対応弾、油缶の消音器を封入。拠点で開ける。 | cat=ind kg=1.51 2x2 parcel=pistol_tk_twin,a22_fmj:17,mz_s_oilcan
    cs_parcel_06u | 出航箱「シバイヌ」 | シバ箱 | cs_parcel.13 #546567 #d4e9f7 *wave | 10280 | 3 | シバイヌ 羽9と対応弾、緑湾の肉抜き金具を封入。拠点で開ける。 | cat=ind kg=1.32 2x1 parcel=pistol_tk_felt,a9_fmj:10,cs_tac_0dt
    cs_parcel_06v | 出航箱「トサイヌ」 | トサ箱 | cs_parcel.15 #5a704e #82d3d5 *bird | 10570 | 3 | トサイヌ 羽114と対応弾、積層ガラスの波目板を封入。拠点で開ける。 | cat=ind kg=1.51 2x1 parcel=pistol_tk_split,a45_fmj:12,grp_h_glass
    cs_parcel_06w | 出航箱「オオアジサシ」 | オオサ箱 | cs_parcel.12 #6e627d #c1e4be *snow | 11230 | 4 | オオアジサシ 羽57と対応弾、南岸の平台金具を封入。拠点で開ける。 | cat=ind kg=1.42 2x1 parcel=pistol_tk_post,a57_fmj:16,cs_tac_0nh
    cs_parcel_06x | 出航箱「キヌバリ」 | キヌバ箱 | cs_parcel.0 #6e627d #d9d5fe *helm | 5360 | 3 | キヌバリ 羽56と対応弾、貝殻の肉抜き金具を封入。拠点で開ける。 | cat=ind kg=0.85 2x1 parcel=pistol_tk_clutch,a22_fmj:10,cs_tac_0jn
    cs_parcel_06y | 出航箱「ヤマガメ」 | ヤマガ箱 | cs_parcel.0 #497264 #82d3d5 *bolt | 9340 | 3 | ヤマガメ 羽91と対応弾、東浜の二股金具を封入。拠点で開ける。 | cat=ind kg=1.61 2x1 parcel=pistol_tk_rock,a357_fmj:4,cs_tac_03w
    cs_parcel_06z | 出航箱「クロアジサシ」 | クロサ箱 | cs_parcel.5 #657348 #e5ae59 *fish | 16960 | 4 | クロアジサシ 羽9と対応弾、潮輪の台座金具を封入。拠点で開ける。 | cat=ind kg=1.23 2x1 parcel=pistol_tk_quiet,a9_fmj:19,cs_tac_0kh
    cs_parcel_070 | 出航箱「ニジギンポ」 | ギンポ箱 | cs_parcel.11 #6a7180 #fae59f *leaf | 6640 | 3 | ニジギンポ 羽57と対応弾、藍島のすそ広金具を封入。拠点で開ける。 | cat=ind kg=1.13 2x1 parcel=pistol_tk_beacon,a57_fmj:12,cs_tac_05e
    cs_parcel_071 | 出航箱「ホッカイドウケン」 | ホッカ箱 | cs_parcel.3 #667776 #82d3d5 *key | 15780 | 4 | ホッカイドウケン 羽9と対応弾、網倉の縦溝金具を封入。拠点で開ける。 | cat=ind kg=1.58 2x1 parcel=pistol_tk_shoal,a9_fmj:21,cs_tac_06w
    cs_parcel_072 | 出航箱「マミジロアジサシ」 | マミジ箱 | cs_parcel.5 #835245 #82d3d5 *bolt | 14650 | 4 | マミジロアジサシ 羽114と対応弾、拳銃用の筒形ドットを封入。拠点で開ける。 | cat=ind kg=1.68 2x1 parcel=pistol_tk_mouth,a45_fmj:12,st_dot_wa
    cs_parcel_073 | 出航箱「チズガメ」 | チズガ箱 | cs_parcel.15 #546567 #e9ce88 *cat | 16880 | 4 | チズガメ 羽91と対応弾、夜市の真珠増光鏡を封入。拠点で開ける。 | cat=ind kg=1.67 2x1 parcel=pistol_tk_ochre,a357_fmj:5,st_tk_pearl
    cs_parcel_074 | 出航箱「セグロアジサシ」 | セグサ箱 | cs_parcel.13 #7e7261 #c1e4be *wave | 17970 | 5 | セグロアジサシ 羽57と対応弾、西堤の縦溝金具を封入。拠点で開ける。 | cat=ind kg=1.6 2x1 parcel=pistol_tk_jet,a57_fmj:23,cs_tac_07n
    cs_parcel_075 | 出航箱「カラフトイヌ」 | カラフ箱 | cs_parcel.12 #88764a #d4e9f7 *crab | 19870 | 5 | カラフトイヌ 羽114と対応弾、水車の格子金具を封入。拠点で開ける。 | cat=ind kg=1.51 2x1 parcel=pistol_tk_mist,a45_fmj:16,cs_tac_0ke
    cs_parcel_076 | 出航箱「ミズスマシ」 | ミズス箱 | cs_parcel.3 #596985 #96d0d4 *flame | 7220 | 3 | ミズスマシ 群56と対応弾、砂時計の二階金具を封入。拠点で開ける。 | cat=ind kg=2.07 3x2 parcel=smg_tk_pond,a22_fmj:40,cs_tac_07c
    cs_parcel_077 | 出航箱「イカナゴ」 | イカナ箱 | cs_parcel.10 #6e627d #96d0d4 *eye | 10420 | 3 | イカナゴ 群91と対応弾、藻浜の石畳金具を封入。拠点で開ける。 | cat=ind kg=3.22 3x2 parcel=smg_tk_line,a357_fmj:16,cs_tac_00m
    cs_parcel_078 | 出航箱「アシナガウミツバメ」 | アシツ箱 | cs_parcel.7 #353b45 #d4e9f7 *bars | 7610 | 3 | アシナガウミツバメ 群9と対応弾、千鳥の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=2.87 3x2 parcel=smg_tk_wake,a9_fmj:30,cs_tac_04j
    cs_parcel_079 | 出航箱「ハナバチ」 | ハナバ箱 | cs_parcel.0 #6a7180 #e5ae59 *cat | 9200 | 3 | ハナバチ 群114と対応弾、砂丘の低い照準器を封入。拠点で開ける。 | cat=ind kg=2.62 3x2 parcel=smg_tk_thrum,a45_fmj:22,st_t_step
    cs_parcel_07a | 出航箱「カワムツ」 | カワム箱 | cs_parcel.15 #784b43 #96d0d4 *crab | 14260 | 4 | カワムツ 群9と対応弾、小潮の鉄橋金具を封入。拠点で開ける。 | cat=ind kg=3.63 3x2 parcel=smg_tk_swim,a9_fmj:26,cs_tac_0ix
    cs_parcel_07b | 出航箱「クロハラウミツバメ」 | クロハ箱 | cs_parcel.12 #667776 #d4e9f7 *hex | 18110 | 4 | クロハラウミツバメ 群56と対応弾、底引きの折り返し金具を封入。拠点で開ける。 | cat=ind kg=2.72 3x2 parcel=smg_tk_tip,a22_fmj:50,cs_tac_01m
    cs_parcel_07c | 出航箱「クロマルハナバチ」 | クロマ箱 | cs_parcel.10 #7c5853 #a5d4ad *shield | 10430 | 3 | クロマルハナバチ 群9と対応弾、砂丘の低い照準器を封入。拠点で開ける。 | cat=ind kg=2.46 3x2 parcel=smg_tk_bee,a9_fmj:35,st_t_step
    cs_parcel_07d | 出航箱「タナゴ」 | タナゴ箱 | cs_parcel.13 #406498 #e9ce88 *dot | 12030 | 4 | タナゴ 群57と対応弾、浮き巻きの針金床を封入。拠点で開ける。 | cat=ind kg=3.09 3x2 parcel=smg_tk_reed,a57_fmj:18,stk_t_foam
    cs_parcel_07e | 出航箱「アキアカネ」 | アキア箱 | cs_parcel.12 #6d7b92 #94cbc3 *tri | 13330 | 4 | アキアカネ 群114と対応弾、底引きの片脚金具を封入。拠点で開ける。 | cat=ind kg=2.86 3x2 parcel=smg_tk_fog,a45_fmj:12,cs_tac_0hy
    cs_parcel_07f | 出航箱「ウキゴリ」 | ウキゴ箱 | cs_parcel.5 #477392 #eae5ba *leaf | 18340 | 4 | ウキゴリ 群91と対応弾、南岸の細身金具を封入。拠点で開ける。 | cat=ind kg=2.66 3x2 parcel=smg_tk_tide,a357_fmj:23,cs_tac_0r4
    cs_parcel_07g | 出航箱「カタボシイワシ」 | カタボ箱 | cs_parcel.11 #685b65 #e9ce88 *tower | 14820 | 4 | カタボシイワシ 群9と対応弾、測量技師の望遠鏡を封入。拠点で開ける。 | cat=ind kg=4.17 3x2 parcel=smg_tk_shoal,a9_fmj:60,st_sc_sokuryo
    cs_parcel_07h | 出航箱「ハンミョウ」 | ハンミ箱 | cs_parcel.10 #546551 #d4e9f7 *bolt | 9110 | 3 | ハンミョウ 群9と対応弾、南岸の段付き金具を封入。拠点で開ける。 | cat=ind kg=1.94 3x2 parcel=smg_tk_skip,a9_fmj:13,cs_tac_0cf
    cs_parcel_07i | 出航箱「トウヨシノボリ」 | ヨシノ箱 | cs_parcel.10 #477476 #c1e4be *crown | 18700 | 4 | トウヨシノボリ 群57と対応弾、潮待ちの高台金具を封入。拠点で開ける。 | cat=ind kg=3.14 3x2 parcel=smg_tk_rust,a57_fmj:20,cs_tac_02a
    cs_parcel_07j | 出航箱「シオカラトンボ」 | シオカ箱 | cs_parcel.12 #477392 #fca34e *note | 32040 | 5 | シオカラトンボ 群56と対応弾、潮待ちのすそ広金具を封入。拠点で開ける。 | cat=ind kg=2.52 3x2 parcel=smg_tk_spray,a22_fmj:51,cs_tac_073
    cs_parcel_07k | 出航箱「ギンイソイワシ」 | ギンイ箱 | cs_parcel.2 #887158 #d9d5fe *bolt | 21400 | 4 | ギンイソイワシ 群114と対応弾、水車の伸び脚金具を封入。拠点で開ける。 | cat=ind kg=3.37 3x2 parcel=smg_tk_groove,a45_fmj:26,cs_tac_06f
    cs_parcel_07l | 出航箱「カオジロウミツバメ」 | カオジ箱 | cs_parcel.15 #927053 #a5d4ad *crab | 20070 | 4 | カオジロウミツバメ 群9と対応弾、浮き巻きの針金床を封入。拠点で開ける。 | cat=ind kg=3.83 3x2 parcel=smg_tk_dark,a9_fmj:26,stk_t_foam
    cs_parcel_07m | 出航箱「ホタル」 | ホタル箱 | cs_parcel.4 #657348 #96d0d4 *bars | 17150 | 4 | ホタル 群57と対応弾、水先の二枚足金具を封入。拠点で開ける。 | cat=ind kg=2.98 3x2 parcel=smg_tk_torch,a57_fmj:32,cs_tac_07y
    cs_parcel_07n | 出航箱「タカベ」 | タカベ箱 | cs_parcel.0 #6a7180 #c1e4be *eye | 41600 | 5 | タカベ 群9と対応弾、船だまりの遠見灯を封入。拠点で開ける。 | cat=ind kg=3.42 3x2 parcel=smg_tk_current,a9_fmj:40,tac_tk_dock
    cs_parcel_07o | 出航箱「カバマダラ」 | カバマ箱 | cs_parcel.15 #4d7569 #e5ae59 *mount | 38990 | 5 | カバマダラ 群114と対応弾、爪付きの縦握りを封入。拠点で開ける。 | cat=ind kg=4.18 3x2 parcel=smg_tk_rain,a45_fmj:34,grp_t_claw
    cs_parcel_07p | 出航箱「オオスズメバチ」 | オオス箱 | cs_parcel.4 #88764a #f59465 *gear | 28310 | 4 | オオスズメバチ 群91と対応弾、朝凪の折り返し金具を封入。拠点で開ける。 | cat=ind kg=2.88 3x2 parcel=smg_tk_horn,a357_fmj:21,cs_tac_06d
    cs_parcel_07q | 出航箱「ウグイ」 | ウグイ箱 | cs_parcel.5 #5a704e #eb886b *ship | 38640 | 5 | ウグイ 群57と対応弾、片帆の石畳金具を封入。拠点で開ける。 | cat=ind kg=4.06 3x2 parcel=smg_tk_jump,a57_fmj:54,cs_tac_0ja
    cs_parcel_07r | 出航箱「カマキリ」 | カマキ箱 | cs_parcel.13 #5b7374 #fae59f *note | 37100 | 5 | カマキリ 群9と対応弾、千鳥の肉抜き金具を封入。拠点で開ける。 | cat=ind kg=3.35 3x2 parcel=smg_tk_cloud,a9_fmj:35,cs_tac_0cj
    cs_parcel_07s | 出航箱「ミサキウマ」 | ミサキ箱 | cs_parcel.13 #a98557 #e9ce88 *band | 9480 | 3 | ミサキウマ 藪20と対応弾、緑点の筒形ドットを封入。拠点で開ける。 | cat=ind kg=2.95 3x2 parcel=sg_tk_bale,a20_buck:6,st_dot_midori
    cs_parcel_07t | 出航箱「スズガモ」 | スズガ箱 | cs_parcel.13 #9c5549 #79bdf1 *crane | 6770 | 3 | スズガモ 藪12と対応弾、麦舟の板重ね金具を封入。拠点で開ける。 | cat=ind kg=3.93 3x2 parcel=sg_tk_lake,a12_buck:6,cs_tac_02l
    cs_parcel_07u | 出航箱「イノシシ」 | イノシ箱 | cs_parcel.12 #784b43 #82d3d5 *mount | 5640 | 3 | イノシシ 藪12と対応弾、緑湾の中空金具を封入。拠点で開ける。 | cat=ind kg=3.47 3x2 parcel=sg_tk_root,a12_buck:9,cs_tac_033
    cs_parcel_07v | 出航箱「ヒドリガモ」 | ヒドリ箱 | cs_parcel.9 #5b7374 #deadaf *anchor | 7210 | 3 | ヒドリガモ 藪20と対応弾、造船台の平台金具を封入。拠点で開ける。 | cat=ind kg=3 3x2 parcel=sg_tk_raft,a20_buck:7,cs_tac_0do
    cs_parcel_07w | 出航箱「アナグマ」 | アナグ箱 | cs_parcel.12 #887158 #fca34e *quarter | 6080 | 3 | アナグマ 藪12と対応弾、砂舟の二股金具を封入。拠点で開ける。 | cat=ind kg=3.9 3x2 parcel=sg_tk_dry,a12_buck:2,cs_tac_0b4
    cs_parcel_07x | 出航箱「ノウサギ」 | ノウサ箱 | cs_parcel.1 #7c5853 #d9d5fe *eye | 14430 | 4 | ノウサギ 藪20と対応弾、水鏡の低床金具を封入。拠点で開ける。 | cat=ind kg=3.87 3x2 parcel=sg_tk_bank,a20_buck:6,cs_tac_077
    cs_parcel_07y | 出航箱「オナガガモ」 | オナガ箱 | cs_parcel.6 #477476 #eb886b *tower | 11310 | 4 | オナガガモ 藪12と対応弾、帆綱の板重ね金具を封入。拠点で開ける。 | cat=ind kg=5 3x2 parcel=sg_tk_tideplate,a12_buck:11,cs_tac_08d
    cs_parcel_07z | 出航箱「カルガモ」 | カルガ箱 | cs_parcel.2 #346b77 #fae59f *shield | 11850 | 4 | カルガモ 藪20と対応弾、黒瀬の細身金具を封入。拠点で開ける。 | cat=ind kg=3.74 3x2 parcel=sg_tk_flow,a20_buck:8,cs_tac_0pf
    cs_parcel_080 | 出航箱「イタチ」 | イタチ箱 | cs_parcel.8 #546551 #d4e9f7 *flame | 7320 | 3 | イタチ 藪12と対応弾、砂舟の中空金具を封入。拠点で開ける。 | cat=ind kg=3.41 3x2 parcel=sg_tk_cleft,a12_buck:4,cs_tac_09m
    cs_parcel_081 | 出航箱「ウミアイサ」 | アイサ箱 | cs_parcel.4 #9c5549 #f59465 *bars | 12400 | 4 | ウミアイサ 藪12と対応弾、明け浜の片脚金具を封入。拠点で開ける。 | cat=ind kg=3.93 3x2 parcel=sg_tk_mist,a12_buck:12,cs_tac_0rc
    cs_parcel_082 | 出航箱「エゾシカ」 | エゾシ箱 | cs_parcel.15 #346b77 #deadaf *moon | 19290 | 4 | エゾシカ 藪12と対応弾、砂時計の斜め金具を封入。拠点で開ける。 | cat=ind kg=4.51 3x2 parcel=sg_tk_alder,a12_buck:10,cs_tac_0c4
    cs_parcel_083 | 出航箱「コガモ」 | コガモ箱 | cs_parcel.14 #546551 #fca34e *sun | 17290 | 4 | コガモ 藪20と対応弾、浮き具の弾性銃床を封入。拠点で開ける。 | cat=ind kg=3.98 3x2 parcel=sg_tk_sprint,a20_buck:6,stk_t_sponge
    cs_parcel_084 | 出航箱「チシマウガラス」 | チシマ箱 | cs_parcel.10 #5a704e #eb886b *fish | 20860 | 4 | チシマウガラス 藪12と対応弾、採石場の鉄照門を封入。拠点で開ける。 | cat=ind kg=4.8 3x2 parcel=sg_tk_cliff,a12_buck:10,st_t_ore
    cs_parcel_085 | 出航箱「ヤマネ」 | ヤマネ箱 | cs_parcel.7 #7e7261 #e5ae59 *snow | 22230 | 4 | ヤマネ 藪20と対応弾、港外の格子金具を封入。拠点で開ける。 | cat=ind kg=3.7 3x2 parcel=sg_tk_ridge,a20_buck:8,cs_tac_0ai
    cs_parcel_086 | 出航箱「ツキノワグマ」 | ツキノ箱 | cs_parcel.3 #346b77 #e5ae59 *arrow | 26870 | 4 | ツキノワグマ 藪12と対応弾、網倉の平台金具を封入。拠点で開ける。 | cat=ind kg=5.38 3x2 parcel=sg_tk_moss,a12_buck:8,cs_tac_0m7
    cs_parcel_087 | 出航箱「キンクロハジロ」 | キンク箱 | cs_parcel.12 #477476 #c1e4be *note | 32610 | 5 | キンクロハジロ 藪12と対応弾、織潮の角脚金具を封入。拠点で開ける。 | cat=ind kg=4.53 3x2 parcel=sg_tk_crow,a12_buck:9,cs_tac_04u
    cs_parcel_088 | 出航箱「オオカミ」 | オオカ箱 | cs_parcel.10 #997050 #a5d4ad *fish | 21420 | 4 | オオカミ 藪12と対応弾、水鏡の低床金具を封入。拠点で開ける。 | cat=ind kg=4.36 3x2 parcel=sg_tk_ridgewood,a12_buck:10,cs_tac_077
    cs_parcel_089 | 出航箱「シノリガモ」 | シノリ箱 | cs_parcel.5 #717667 #a5d4ad *gear | 39020 | 5 | シノリガモ 藪12と対応弾、浮き橋の板重ね金具を封入。拠点で開ける。 | cat=ind kg=5.14 3x2 parcel=sg_tk_freeze,a12_buck:14,cs_tac_0a7
    cs_parcel_08a | 出航箱「セッカ」 | セッカ箱 | cs_parcel.10 #685b65 #d4e9f7 *cat | 14950 | 4 | セッカ 渡54と対応弾、水車の台座金具を封入。拠点で開ける。 | cat=ind kg=3.51 3x2 parcel=ar_tk_glimmer,a545_fmj:21,cs_tac_0gj
    cs_parcel_08b | 出航箱「アカハラダカ」 | アカハ箱 | cs_parcel.2 #417573 #fae59f *bird | 11820 | 4 | アカハラダカ 渡短と対応弾、底引きの細身金具を封入。拠点で開ける。 | cat=ind kg=4.77 3x2 parcel=ar_tk_claw,a762s_fmj:22,cs_tac_05s
    cs_parcel_08c | 出航箱「コメツキガニ」 | コメツ箱 | cs_parcel.4 #a98557 #82d3d5 *fish | 19470 | 4 | コメツキガニ 渡56と対応弾、耳付きの窓サイトを封入。拠点で開ける。 | cat=ind kg=3.84 3x2 parcel=ar_tk_sand,a556_fmj:18,st_holo_mimi
    cs_parcel_08d | 出航箱「ケアシノスリ」 | ケアシ箱 | cs_parcel.0 #88764a #94cbc3 *ship | 16830 | 4 | ケアシノスリ 渡54と対応弾、集光リブ照準具を封入。拠点で開ける。 | cat=ind kg=4.28 3x2 parcel=ar_tk_hawk,a545_fmj:22,st_iron_shuko
    cs_parcel_08e | 出航箱「ヤマガラ」 | ヤマガ箱 | cs_parcel.9 #784b43 #79bdf1 *moon | 12760 | 4 | ヤマガラ 渡54と対応弾、底引きの段付き金具を封入。拠点で開ける。 | cat=ind kg=4.07 3x2 parcel=ar_tk_cedar,a545_fmj:32,cs_tac_0kd
    cs_parcel_08f | 出航箱「オオヨシキリ」 | ヨシキ箱 | cs_parcel.6 #6d7b92 #d4e9f7 *crane | 28080 | 4 | オオヨシキリ 渡56と対応弾、長浜の折り返し金具を封入。拠点で開ける。 | cat=ind kg=4.59 3x2 parcel=ar_tk_reed,a556_fmj:56,cs_tac_0mu
    cs_parcel_08g | 出航箱「イソガニ」 | イソガ箱 | cs_parcel.6 #7e7261 #96d0d4 *band | 26280 | 4 | イソガニ 渡短と対応弾、沖針の折り返し金具を封入。拠点で開ける。 | cat=ind kg=4.19 3x2 parcel=ar_tk_hermit,a762s_fmj:40,cs_tac_0bu
    cs_parcel_08h | 出航箱「カタグロトビ」 | カタグ箱 | cs_parcel.15 #9c5549 #e9ce88 *crab | 19880 | 4 | カタグロトビ 渡76と対応弾、二段の灯光具を封入。拠点で開ける。 | cat=ind kg=5.16 3x2 parcel=ar_tk_perch,a762_fmj:17,tac_l_nidan
    cs_parcel_08i | 出航箱「エナガ」 | エナガ箱 | cs_parcel.13 #9c5549 #eae5ba *quarter | 17340 | 4 | エナガ 渡54と対応弾、水脈の滑り止め金具を封入。拠点で開ける。 | cat=ind kg=3.6 3x2 parcel=ar_tk_bundle,a545_fmj:27,cs_tac_0pj
    cs_parcel_08j | 出航箱「キクイタダキ」 | キクイ箱 | cs_parcel.5 #406498 #eb886b *crown | 15870 | 4 | キクイタダキ 渡56と対応弾、橋守の段付き金具を封入。拠点で開ける。 | cat=ind kg=4.06 3x2 parcel=ar_tk_veil,a556_fmj:14,cs_tac_0e6
    cs_parcel_08k | 出航箱「ヒライソガニ」 | ヒライ箱 | cs_parcel.0 #5b7374 #fae59f *bird | 16600 | 4 | ヒライソガニ 渡54と対応弾、港外の細身金具を封入。拠点で開ける。 | cat=ind kg=3.44 3x2 parcel=ar_tk_marker,a545_fmj:25,cs_tac_0m0
    cs_parcel_08l | 出航箱「シジュウカラ」 | シジュ箱 | cs_parcel.13 #967f64 #82d3d5 *crab | 16940 | 4 | シジュウカラ 渡短と対応弾、麦舟の細身金具を封入。拠点で開ける。 | cat=ind kg=4.86 3x2 parcel=ar_tk_foothold,a762s_fmj:36,cs_tac_0e4
    cs_parcel_08m | 出航箱「モズ」 | モズ箱 | cs_parcel.6 #657348 #eb886b *sun | 32950 | 5 | モズ 渡56と対応弾、潮見の高所用指示器を封入。拠点で開ける。 | cat=ind kg=4.03 3x2 parcel=ar_tk_thorn,a556_fmj:21,tac_t_mast2
    cs_parcel_08n | 出航箱「ツノヤドカリ」 | ツノヤ箱 | cs_parcel.13 #7c5853 #fae59f *mount | 32950 | 5 | ツノヤドカリ 渡56と対応弾、塩田の覆い口を封入。拠点で開ける。 | cat=ind kg=4.45 3x2 parcel=ar_tk_run,a556_fmj:42,mz_t_salt
    cs_parcel_08o | 出航箱「ヒメクマタカ」 | ヒメク箱 | cs_parcel.11 #477476 #d9d5fe *drop | 29620 | 4 | ヒメクマタカ 渡76と対応弾、黒瀬の高台金具を封入。拠点で開ける。 | cat=ind kg=4.87 3x2 parcel=ar_tk_ledge,a762_fmj:17,cs_tac_02s
    cs_parcel_08p | 出航箱「シメ」 | シメ箱 | cs_parcel.7 #465c67 #d4e9f7 *crane | 29600 | 4 | シメ 渡54と対応弾、丸窓ドットサイトを封入。拠点で開ける。 | cat=ind kg=4.59 3x2 parcel=ar_tk_train,a545_fmj:38,st_dot_maru
    cs_parcel_08q | 出航箱「ルリビタキ」 | ルリビ箱 | cs_parcel.15 #887158 #96d0d4 *quarter | 28030 | 4 | ルリビタキ 渡54と対応弾、丘道の二重目盛りを封入。拠点で開ける。 | cat=ind kg=4.31 3x2 parcel=ar_tk_dew,a545_fmj:16,st_tk_curve
    cs_parcel_08r | 出航箱「スナガニ」 | スナガ箱 | cs_parcel.9 #927053 #eae5ba *snow | 32160 | 5 | スナガニ 渡短と対応弾、くさび形の斜め握りを封入。拠点で開ける。 | cat=ind kg=4.62 3x2 parcel=ar_tk_snap,a762s_fmj:37,grp_a_wedge
    cs_parcel_08s | 出航箱「ソウゲンワシ」 | ソウゲ箱 | cs_parcel.15 #6e627d #e9ce88 *crane | 33820 | 5 | ソウゲンワシ 渡68と対応弾、白湾の三角座金具を封入。拠点で開ける。 | cat=ind kg=4.73 3x2 parcel=ar_tk_ridge,a68_fmj:16,cs_tac_0d7
    cs_parcel_08t | 出航箱「オオルリ」 | オオル箱 | cs_parcel.10 #406498 #eae5ba *ship | 40470 | 5 | オオルリ 渡短と対応弾、官給の小銃握把を封入。拠点で開ける。 | cat=ind kg=4.94 3x2 parcel=ar_tk_trail,a762s_fmj:42,grp_p_issue
    cs_parcel_08u | 出航箱「ヒガラ」 | ヒガラ箱 | cs_parcel.6 #546567 #d4e9f7 *ship | 47740 | 5 | ヒガラ 渡56と対応弾、感圧板付きの灯光具を封入。拠点で開ける。 | cat=ind kg=3.99 3x2 parcel=ar_tk_flare,a556_fmj:21,tac_l_senkan
    cs_parcel_08v | 出航箱「アカテガニ」 | アカテ箱 | cs_parcel.6 #935632 #a5d4ad *helm | 33560 | 5 | アカテガニ 渡54と対応弾、朝凪の斜め金具を封入。拠点で開ける。 | cat=ind kg=3.61 3x2 parcel=ar_tk_pool,a545_fmj:20,cs_tac_0g7
    cs_parcel_08w | 出航箱「オオノスリ」 | オオノ箱 | cs_parcel.8 #6d7b92 #d4e9f7 *crab | 43400 | 5 | オオノスリ 渡76と対応弾、甲板の輪止めを封入。拠点で開ける。 | cat=ind kg=5.41 3x2 parcel=ar_tk_night,a762_fmj:23,grp_t_ring
    cs_parcel_08x | 出航箱「コゲラ」 | コゲラ箱 | cs_parcel.3 #88764a #96d0d4 *bird | 47490 | 5 | コゲラ 渡68と対応弾、太陽電池サイト「陽だまり」を封入。拠点で開ける。 | cat=ind kg=4.34 3x2 parcel=ar_tk_bend,a68_fmj:13,st_dot_hidamari
    cs_parcel_08y | 出航箱「キビタキ」 | キビタ箱 | cs_parcel.1 #60738a #94cbc3 *shield | 59490 | 5 | キビタキ 渡短と対応弾、浜影の二股金具を封入。拠点で開ける。 | cat=ind kg=5.42 3x2 parcel=ar_tk_poolbird,a762s_fmj:50,cs_tac_0cy
    cs_parcel_08z | 出航箱「イスカ」 | イスカ箱 | cs_parcel.9 #887158 #82d3d5 *maple | 64470 | 5 | イスカ 渡56と対応弾、底引きの角脚金具を封入。拠点で開ける。 | cat=ind kg=4.54 3x2 parcel=ar_tk_evening,a556_fmj:46,cs_tac_04d
    cs_parcel_090 | 出航箱「メダイチドリ」 | メダイ箱 | cs_parcel.4 #406498 #d9d5fe *key | 18980 | 4 | メダイチドリ 丘54と対応弾、東浜の帯留め金具を封入。拠点で開ける。 | cat=ind kg=4.48 4x2 parcel=dmr_tk_mud,a545_fmj:14,cs_tac_07p
    cs_parcel_091 | 出航箱「ヘラサギ」 | ヘラサ箱 | cs_parcel.3 #465c67 #a5d4ad *flame | 19650 | 4 | ヘラサギ 丘短と対応弾、底引きの角脚金具を封入。拠点で開ける。 | cat=ind kg=5.34 4x2 parcel=dmr_tk_brine,a762s_fmj:7,cs_tac_04d
    cs_parcel_092 | 出航箱「シロチドリ」 | シロチ箱 | cs_parcel.10 #655446 #96d0d4 *dot | 26290 | 4 | シロチドリ 丘56と対応弾、片帆の格子金具を封入。拠点で開ける。 | cat=ind kg=4.81 4x2 parcel=dmr_tk_paper,a556_fmj:15,cs_tac_0em
    cs_parcel_093 | 出航箱「タゲリ」 | タゲリ箱 | cs_parcel.3 #596985 #d9d5fe *sun | 23400 | 4 | タゲリ 丘76と対応弾、水先の斜め金具を封入。拠点で開ける。 | cat=ind kg=5.52 4x2 parcel=dmr_tk_rust,a762_fmj:12,cs_tac_0e1
    cs_parcel_094 | 出航箱「ハマシギ」 | ハマシ箱 | cs_parcel.8 #657348 #82d3d5 *crane | 32750 | 5 | ハマシギ 丘短と対応弾、巻き線の船灯を封入。拠点で開ける。 | cat=ind kg=4.24 4x2 parcel=dmr_tk_tide,a762s_fmj:16,tac_t_cable
    cs_parcel_095 | 出航箱「イカルチドリ」 | イカル箱 | cs_parcel.5 #417573 #fca34e *helm | 27750 | 4 | イカルチドリ 丘54と対応弾、砂目ゴムの小銃握把を封入。拠点で開ける。 | cat=ind kg=4.71 4x2 parcel=dmr_tk_skiff,a545_fmj:14,grp_p_sand
    cs_parcel_096 | 出航箱「チュウサギ」 | チュウ箱 | cs_parcel.13 #967f64 #c1e4be *helm | 39400 | 5 | チュウサギ 丘68と対応弾、千鳥の平台金具を封入。拠点で開ける。 | cat=ind kg=5.71 4x2 parcel=dmr_tk_neck,a68_fmj:11,cs_tac_0n9
    cs_parcel_097 | 出航箱「コアオアシシギ」 | コアア箱 | cs_parcel.4 #406498 #e5ae59 *paw | 58230 | 5 | コアオアシシギ 丘56と対応弾、炉口の耐熱光点器を封入。拠点で開ける。 | cat=ind kg=5.11 4x2 parcel=dmr_tk_inlet,a556_fmj:18,tac_t_heat
    cs_parcel_098 | 出航箱「ダイシャクシギ」 | ダイシ箱 | cs_parcel.11 #685b65 #79bdf1 *paw | 45980 | 5 | ダイシャクシギ 丘76と対応弾、脚入りの樺の前握りを封入。拠点で開ける。 | cat=ind kg=5.97 4x2 parcel=dmr_tk_reeds,a762_fmj:13,grp_b_birch
    cs_parcel_099 | 出航箱「ハイイロミズナギドリ」 | ハイナ箱 | cs_parcel.2 #997050 #eae5ba *cat | 46590 | 5 | ハイイロミズナギドリ 丘68と対応弾、対岸標の赤い点を封入。拠点で開ける。 | cat=ind kg=5.06 4x2 parcel=dmr_tk_skim,a68_fmj:11,st_tk_beacon
    cs_parcel_09a | 出航箱「アマサギ」 | アマサ箱 | cs_parcel.0 #477392 #96d0d4 *maple | 43890 | 5 | アマサギ 丘短と対応弾、沖針の片持ち金具を封入。拠点で開ける。 | cat=ind kg=5.86 4x2 parcel=dmr_tk_dawn,a762s_fmj:12,cs_tac_051
    cs_parcel_09b | 出航箱「トウネン」 | トウネ箱 | cs_parcel.11 #4d7569 #fae59f *crown | 39610 | 5 | トウネン 丘56と対応弾、造船台の平台金具を封入。拠点で開ける。 | cat=ind kg=4.51 4x2 parcel=dmr_tk_pier,a556_fmj:14,cs_tac_0do
    cs_parcel_09c | 出航箱「ホウロクシギ」 | ホウロ箱 | cs_parcel.6 #353b45 #a5d4ad *maple | 45250 | 5 | ホウロクシギ 丘68と対応弾、丸石の鉄橋金具を封入。拠点で開ける。 | cat=ind kg=6.07 4x2 parcel=dmr_tk_shell,a68_fmj:10,cs_tac_0gg
    cs_parcel_09d | 出航箱「オオソリハシシギ」 | ソリハ箱 | cs_parcel.13 #546551 #94cbc3 *key | 89910 | 5 | オオソリハシシギ 丘76と対応弾、水道局の水切り弁を封入。拠点で開ける。 | cat=ind kg=5.66 4x2 parcel=dmr_tk_light,a762_fmj:21,inr_tk_seal
    cs_parcel_09e | 出航箱「キンメフクロウ」 | キンメ箱 | cs_parcel.2 #967f64 #e5ae59 *drop | 21400 | 4 | キンメフクロウ 雲56と対応弾、帆上げの一引き輪を封入。拠点で開ける。 | cat=ind kg=3.7 4x2 parcel=sr_tk_branch,a22_fmj:8,grp_tk_sail
    cs_parcel_09f | 出航箱「ミンククジラ」 | ミンク箱 | cs_parcel.14 #425262 #94cbc3 *hex | 23860 | 4 | ミンククジラ 雲76と対応弾、油桟橋の中空金具を封入。拠点で開ける。 | cat=ind kg=6.04 4x2 parcel=sr_tk_bay,a762_fmj:4,cs_tac_07a
    cs_parcel_09g | 出航箱「コキンメフクロウ」 | コキン箱 | cs_parcel.2 #7e7261 #94cbc3 *sun | 24810 | 4 | コキンメフクロウ 雲68と対応弾、長浜の格子金具を封入。拠点で開ける。 | cat=ind kg=4.43 4x2 parcel=sr_tk_fly,a68_fmj:4,cs_tac_0if
    cs_parcel_09h | 出航箱「ニタリクジラ」 | ニタリ箱 | cs_parcel.15 #784b43 #79bdf1 *eye | 45170 | 5 | ニタリクジラ 雲86と対応弾、片帆の低床金具を封入。拠点で開ける。 | cat=ind kg=7.11 4x2 parcel=sr_tk_crag,a86_fmj:4,cs_tac_01y
    cs_parcel_09i | 出航箱「リュウキュウコノハズク」 | リュウ箱 | cs_parcel.5 #6e627d #fae59f *key | 36010 | 5 | リュウキュウコノハズク 雲76と対応弾、緑湾の横溝金具を封入。拠点で開ける。 | cat=ind kg=4.97 4x2 parcel=sr_tk_glide,a762_fmj:5,cs_tac_02x
    cs_parcel_09j | 出航箱「モリフクロウ」 | モリフ箱 | cs_parcel.11 #6d7b92 #79bdf1 *crane | 45480 | 5 | モリフクロウ 雲68と対応弾、霧明けのすそ広金具を封入。拠点で開ける。 | cat=ind kg=5.64 4x2 parcel=sr_tk_tree,a68_fmj:7,cs_tac_0cr
    cs_parcel_09k | 出航箱「ツチクジラ」 | ツチク箱 | cs_parcel.11 #497264 #fae59f *mount | 71360 | 5 | ツチクジラ 雲127と対応弾、岩礁の二眼熱源鏡を封入。拠点で開ける。 | cat=ind kg=8.64 4x2 parcel=sr_tk_cape,a127_fmj:3,st_t_ring
    cs_parcel_09l | 出航箱「オオフクロウ」 | オオフ箱 | cs_parcel.13 #7e7261 #96d0d4 *star | 56530 | 5 | オオフクロウ 雲68と対応弾、瓶底の手製照準器を封入。拠点で開ける。 | cat=ind kg=6.18 4x2 parcel=sr_tk_sound,a68_fmj:7,st_pr_binzoko
    cs_parcel_09m | 出航箱「カズハゴンドウ」 | カズハ箱 | cs_parcel.4 #546551 #79bdf1 *sun | 62370 | 5 | カズハゴンドウ 雲86と対応弾、岸段の制退器を封入。拠点で開ける。 | cat=ind kg=7.63 4x2 parcel=sr_tk_shoal,a86_fmj:7,mz_t_step
    cs_parcel_09n | 出航箱「ホンドフクロウ」 | ホンド箱 | cs_parcel.2 #406498 #82d3d5 *eye | 103550 | 5 | ホンドフクロウ 雲86と対応弾、潮待ちの穴あき金具を封入。拠点で開ける。 | cat=ind kg=6.14 4x2 parcel=sr_tk_star,a86_fmj:8,cs_tac_0kg
    cs_parcel_09o | 出航箱「イワシクジラ」 | イワシ箱 | cs_parcel.6 #546551 #a5d4ad *hex | 111390 | 5 | イワシクジラ 雲127と対応弾、砂舟の二階金具を封入。拠点で開ける。 | cat=ind kg=8.84 4x2 parcel=sr_tk_dive,a127_fmj:5,cs_tac_05d
    cs_parcel_09p | 出航箱「ホッキョククジラ」 | 北クジ箱 | cs_parcel.10 #4d7569 #fae59f *anchor | 144380 | 5 | ホッキョククジラ 雲127と対応弾、雨宿りの折り返し金具を封入。拠点で開ける。 | cat=ind kg=9.37 4x2 parcel=sr_tk_coast,a127_fmj:6,cs_tac_0p6
    cs_parcel_09q | 出航箱「マレーバク」 | バク箱 | cs_parcel.15 #465c67 #e9ce88 *star | 39560 | 5 | マレーバク 岩短と対応弾、小潮のすそ広金具を封入。拠点で開ける。 | cat=ind kg=7.38 4x2 parcel=lmg_tk_back,a762s_fmj:50,cs_tac_0du
    cs_parcel_09r | 出航箱「アシカ」 | アシカ箱 | cs_parcel.7 #425262 #94cbc3 *maple | 58100 | 5 | アシカ 岩54と対応弾、鯨骨の二階金具を封入。拠点で開ける。 | cat=ind kg=9.48 4x2 parcel=lmg_tk_rafts,a545_fmj:60,cs_tac_0qv
    cs_parcel_09s | 出航箱「バイソン」 | バイソ箱 | cs_parcel.8 #887158 #fca34e *flower | 45900 | 5 | バイソン 岩56と対応弾、小潮の板重ね金具を封入。拠点で開ける。 | cat=ind kg=8.08 4x2 parcel=lmg_tk_bristle,a556_fmj:60,cs_tac_0n1
    cs_parcel_09t | 出航箱「カマイルカ」 | カマイ箱 | cs_parcel.2 #6e627d #fca34e *tri | 72600 | 5 | カマイルカ 岩短と対応弾、焼き物師の回し台を封入。拠点で開ける。 | cat=ind kg=9.95 4x2 parcel=lmg_tk_walrus,a762s_fmj:38,inr_tk_potter
    cs_parcel_09u | 出航箱「アジアゾウ」 | アジア箱 | cs_parcel.4 #497264 #a5d4ad *arrow | 54740 | 5 | アジアゾウ 岩54と対応弾、脚入りの縦握りを封入。拠点で開ける。 | cat=ind kg=8.75 4x2 parcel=lmg_tk_herd,a545_fmj:60,grp_b_pod
    cs_parcel_09v | 出航箱「ゼニガタ」 | ゼニガ箱 | cs_parcel.5 #887158 #e5ae59 *helm | 61690 | 5 | ゼニガタ 岩76と対応弾、鯨骨の二股金具を封入。拠点で開ける。 | cat=ind kg=11.74 4x2 parcel=lmg_tk_floe,a762_fmj:40,cs_tac_00v
    cs_parcel_09w | 出航箱「ワモンアザラシ」 | ワモン箱 | cs_parcel.15 #5a704e #96d0d4 *arrow | 88520 | 5 | ワモンアザラシ 岩56と対応弾、長浜の片持ち金具を封入。拠点で開ける。 | cat=ind kg=10.07 4x2 parcel=lmg_tk_sea,a556_fmj:60,cs_tac_05p
    cs_parcel_09x | 出航箱「クロサイ」 | クロサ箱 | cs_parcel.12 #835245 #eb886b *arrow | 79770 | 5 | クロサイ 岩短と対応弾、東浜の丸窓金具を封入。拠点で開ける。 | cat=ind kg=9.55 4x2 parcel=lmg_tk_dust,a762s_fmj:50,cs_tac_0ca
    cs_parcel_09y | 出航箱「シロサイ」 | シロサ箱 | cs_parcel.1 #784b43 #82d3d5 *bolt | 70750 | 5 | シロサイ 岩54と対応弾、真鍮玉の照星を封入。拠点で開ける。 | cat=ind kg=8.04 4x2 parcel=lmg_tk_cloud,a545_fmj:60,st_iron_tama
    cs_parcel_09z | 出航箱「クラカケアザラシ」 | クラカ箱 | cs_parcel.11 #88764a #eb886b *star | 113770 | 5 | クラカケアザラシ 岩76と対応弾、浜影のすそ広金具を封入。拠点で開ける。 | cat=ind kg=10.7 4x2 parcel=lmg_tk_ice,a762_fmj:40,cs_tac_0l4
    cs_parcel_0a0 | 出航箱「サバンナゾウ」 | サバン箱 | cs_parcel.14 #6a7180 #96d0d4 *leaf | 110470 | 5 | サバンナゾウ 岩56と対応弾、白湾の肉抜き金具を封入。拠点で開ける。 | cat=ind kg=9.82 4x2 parcel=lmg_tk_quiet,a556_fmj:60,cs_tac_0kr
    cs_parcel_0a1 | 出航箱「イシイルカ」 | イシイ箱 | cs_parcel.13 #353b45 #c1e4be *note | 162160 | 5 | イシイルカ 岩76と対応弾、つぼみの折り握りを封入。拠点で開ける。 | cat=ind kg=12.12 4x2 parcel=lmg_tk_deep,a762_fmj:40,grp_t_bud
    cs_parcel_0a2 | 水車の手当て包み | 水手当て | cs_parcel.25 #425262 #eb886b *crane | 29160 | 5 | 届け先の名だけ塩で消えた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.9 2x1 parcel=md_t_ribbon,md_t_pier,drink_corn
    cs_parcel_0a3 | 港外の旅食包み | 港旅食包 | cs_parcel.33 #477476 #94cbc3 *gear | 8560 | 4 | 川を下って浜へ届く。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.82 2x2 parcel=fd_tk_knot,dr_tk_syrup,md_t_coal
    cs_parcel_0a4 | 灰波の野営荷 | 灰野営荷 | cs_parcel.62 #425262 #e9ce88 *drop | 38250 | 5 | 浜の組合が数をそろえた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=5.04 4x2 parcel=th_t_pool,cs_hold_01n,cs_band_031
    cs_parcel_0a5 | 水先の荷役包み | 水荷役包 | cs_parcel.75 #a98557 #d9d5fe *wave | 34680 | 5 | 三つの島で持ち回りで作る。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.66 3x2 parcel=rig_tk_ledger,aux_tk_rust,cs_tile_02f
    cs_parcel_0a6 | 潮輪の改造一式 | 潮改造一 | cs_parcel.82 #353b45 #e5ae59 *key | 19540 | 4 | 船頭が代金の代わりに置いていった。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.4 2x1 parcel=mz_m_yabane,grp_tk_tide,stk_t_bag
    cs_parcel_0a7 | 緑湾の整備一式 | 緑整備一 | cs_parcel.108 #477476 #fae59f *maple | 33720 | 5 | 倉持ちの船主の特注品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=2.14 2x1 parcel=cs_blade_01y,cs_tile_033,cs_band_034
    cs_parcel_0a8 | 小舟の手当て包み | 小手当て | cs_parcel.31 #60738a #79bdf1 *tower | 17340 | 4 | 波打ち際の小さな店で売る。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.31 2x2 parcel=md_t_cab,md_t_net,fd_t_boiler
    cs_parcel_0a9 | 渡り瀬の旅食包み | 渡旅食包 | cs_parcel.36 #5a704e #f59465 *fish | 3110 | 3 | 箱に出荷の日だけを打った。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.93 2x1 parcel=food_sheath,drink_tap,med_paincap
    cs_parcel_0aa | 潮待ちの野営荷 | 潮野営荷 | cs_parcel.59 #655446 #fca34e *bars | 46090 | 5 | 桟橋で拾った品書きにも載っていた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.79 4x2 parcel=th_t_silver,cs_hold_010,cs_band_02k
    cs_parcel_0ab | 東浜の荷役包み | 東荷役包 | cs_parcel.64 #685b65 #deadaf *shield | 6760 | 3 | 沖合の船団から届いた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.16 2x2 parcel=rig_tk_chime,cs_band_01k,kit_tk_rag
    cs_parcel_0ac | 白湾の改造一式 | 白改造一 | cs_parcel.95 #6e627d #eb886b *key | 5840 | 3 | 故障した船の荷から回収した。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.54 2x1 parcel=grp_a_magnolia,st_iron_hyoshaku,stk_t_sheet
    cs_parcel_0ad | 東浜の整備一式 | 東整備一 | cs_parcel.108 #887158 #d4e9f7 *mount | 12810 | 4 | 沖合の船団から届いた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.87 2x1 parcel=cs_blade_00l,cs_tile_01s,cs_band_01h
    cs_parcel_0ae | 藻浜の手当て包み | 藻手当て | cs_parcel.18 #546551 #d9d5fe *helm | 34090 | 5 | 渡し舟で島から届く。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.16 2x1 parcel=med_surgcase,med_in_tk_lob,drink_spring
    cs_parcel_0af | 舟渡しの旅食包み | 舟旅食包 | cs_parcel.35 #657348 #e5ae59 *ring | 5830 | 3 | 海辺で働く人に先に回された。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.18 2x1 parcel=fd_t_curry,dr_tk_tea,med_ifak
    cs_parcel_0ag | 検潮の野営荷 | 検野営荷 | cs_parcel.51 #596985 #a5d4ad *drop | 30660 | 5 | 油紙に包んで船で送る。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.91 3x2 parcel=cs_cast_00h,cs_hold_037,aux_earpiece
    cs_parcel_0ah | 銀笛の荷役包み | 銀荷役包 | cs_parcel.78 #6a7180 #96d0d4 *dot | 53450 | 5 | あの夜、波止場に残された一品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=7.16 3x2 parcel=rig_tk_turn,cs_band_01v,cs_tile_012
    cs_parcel_0ai | 波頭の改造一式 | 波改造一 | cs_parcel.90 #4d7569 #f59465 *hex | 12550 | 4 | 夜明けの船荷に紛れていた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.64 2x1 parcel=inr_sr_polish,grp_a_wedge,cs_tac_0o4
    cs_parcel_0aj | 水車の整備一式 | 水整備一 | cs_parcel.108 #657348 #eb886b *snow | 28210 | 4 | 届け先の名だけ塩で消えた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.13 2x2 parcel=cs_blade_00s,cs_tile_01z,cs_band_01b
    cs_parcel_0ak | 織潮の手当て包み | 織手当て | cs_parcel.16 #425262 #96d0d4 *mount | 65870 | 5 | 古い作業日誌の図案を起こした。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.97 2x1 parcel=med_surgblack,med_saline,fd_t_slim
    cs_parcel_0al | 雲間の旅食包み | 雲旅食包 | cs_parcel.32 #406498 #fca34e *cat | 3380 | 3 | その昔、灯台行きの船に積まれた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=food_barguard,fd_t_rail,med_tin
    cs_parcel_0am | 鯨骨の野営荷 | 鯨野営荷 | cs_parcel.60 #546567 #79bdf1 *drop | 17140 | 4 | 大橋の下の売店が取り寄せた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.42 4x2 parcel=th_t_lamp,cs_hold_00z,aux_weldmask
    cs_parcel_0an | 西堤の荷役包み | 西荷役包 | cs_parcel.71 #477392 #f59465 *maple | 27650 | 4 | 船具屋の棚に長く置かれていた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.94 3x2 parcel=rig_t_key,aux_tk_bell,cs_tile_00s
    cs_parcel_0ao | 造船台の改造一式 | 造改造一 | cs_parcel.82 #997050 #96d0d4 *flame | 16320 | 4 | 埠頭の仲買が押さえた品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.25 2x1 parcel=stk_e_gum,st_pr_hako,mag_wsp_twin
    cs_parcel_0ap | 夕貝の整備一式 | 夕整備一 | cs_parcel.109 #346b77 #fca34e *bird | 20640 | 4 | 夜市にだけ荷を出す職人の品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.67 2x2 parcel=cs_blade_01d,kit_tk_jack,cs_band_01n
    cs_parcel_0aq | 霧明けの手当て包み | 霧手当て | cs_parcel.19 #546567 #deadaf *helm | 25200 | 5 | 橋のたもとの工員が分けてくれた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.03 2x1 parcel=md_t_air,med_in_tk_crew,dr_tk_iron
    cs_parcel_0ar | 造船台の旅食包み | 造旅食包 | cs_parcel.36 #784b43 #d9d5fe *tower | 3960 | 3 | 埠頭の仲買が押さえた品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.96 2x1 parcel=fd_t_mackerel,drink_beer,md_tk_runner
    cs_parcel_0as | 長浜の野営荷 | 長野営荷 | cs_parcel.57 #346b77 #fae59f *anchor | 28410 | 4 | 係留索の切れ端で包んであった。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.99 4x2 parcel=th_flash_bean,cs_hold_00w,cs_band_02j
    cs_parcel_0at | 片帆の荷役包み | 片荷役包 | cs_parcel.73 #997050 #82d3d5 *maple | 17750 | 4 | 船の道具部屋で手入れされていた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.81 2x2 parcel=rig_t_tea,aux_tk_pine,cs_tile_01b
    cs_parcel_0au | 油桟橋の改造一式 | 油改造一 | cs_parcel.95 #4d7569 #e9ce88 *bars | 19640 | 4 | 月に一便の小船で届く。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.29 2x2 parcel=mz_g_oniba,st_sc_gomu,mag_tk_pad
    cs_parcel_0av | 鯨骨の整備一式 | 鯨整備一 | cs_parcel.100 #477476 #e9ce88 *mount | 15000 | 4 | 大橋の下の売店が取り寄せた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=2.23 2x2 parcel=cs_blade_01y,cs_tile_029,cs_band_01n
    cs_parcel_0aw | 浜影の手当て包み | 浜手当て | cs_parcel.17 #784b43 #e9ce88 *snow | 51410 | 5 | 船台の職人が選んだ。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=3.45 2x2 parcel=med_surgroll,md_t_clinic,drink_tonic
    cs_parcel_0ax | 塩樽の旅食包み | 塩旅食包 | cs_parcel.45 #927053 #96d0d4 *drop | 1880 | 2 | 長旅の末に浜へ届いた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.07 2x1 parcel=fd_tk_milk,fd_t_rail,md_tk_wax
    cs_parcel_0ay | 浜影の野営荷 | 浜野営荷 | cs_parcel.55 #60738a #79bdf1 *wave | 17420 | 4 | 船台の職人が選んだ。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.51 3x2 parcel=th_t_tail,cs_hold_03e,aux_t_white
    cs_parcel_0az | 小潮の荷役包み | 小荷役包 | cs_parcel.73 #967f64 #fca34e *bars | 15970 | 4 | 運び手は渡し賃をこれで払った。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=5.56 3x2 parcel=rig_boiler,cs_band_02k,cs_tile_030
    cs_parcel_0b0 | 港外の改造一式 | 港改造一 | cs_parcel.81 #477476 #d4e9f7 *maple | 23160 | 4 | 川を下って浜へ届く。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.35 2x2 parcel=inr_t_head,mz_m_hanwari,brl_tk_seam
    cs_parcel_0b1 | 塩樽の整備一式 | 塩整備一 | cs_parcel.108 #887158 #d9d5fe *note | 19740 | 4 | 長旅の末に浜へ届いた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.72 2x2 parcel=cs_blade_00h,cs_tile_01d,cs_band_02d
    cs_parcel_0b2 | 波頭の手当て包み | 波手当て | cs_parcel.17 #685b65 #a5d4ad *fish | 14310 | 4 | 夜明けの船荷に紛れていた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.59 2x2 parcel=med_boneglue,md_t_pine,dr_tk_line
    cs_parcel_0b3 | 朝凪の旅食包み | 朝旅食包 | cs_parcel.36 #967f64 #f59465 *cat | 16250 | 5 | 潮が引いた時だけ開く工房から来た。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.36 2x1 parcel=fd_t_bluebag,fd_t_mist,med_clot
    cs_parcel_0b4 | 沖針の野営荷 | 沖野営荷 | cs_parcel.48 #927053 #82d3d5 *key | 16380 | 4 | 見本市でひときわ目を引いた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.72 3x2 parcel=cs_cast_006,cs_hold_023,aux_t_dust
    cs_parcel_0b5 | 水鏡の荷役包み | 水荷役包 | cs_parcel.75 #9c5549 #a5d4ad *star4 | 8470 | 3 | 北向きの工房で一つずつ仕上げる。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.06 2x2 parcel=rig_cartbelt,aux_t_paint,cs_tile_01c
    cs_parcel_0b6 | 貝殻の改造一式 | 貝改造一 | cs_parcel.92 #685b65 #fca34e *tri | 77980 | 5 | 積み荷には目印の白い糸が結ばれる。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.03 2x1 parcel=grp_tk_beam,inr_t_draw,mz_l_shinkai
    cs_parcel_0b7 | 片帆の整備一式 | 片整備一 | cs_parcel.107 #497264 #eae5ba *quarter | 48350 | 5 | 船の道具部屋で手入れされていた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.41 2x2 parcel=cs_blade_00s,cs_tile_004,cs_band_035
    cs_parcel_0b8 | 岬風の手当て包み | 岬手当て | cs_parcel.19 #6e627d #c1e4be *star | 9510 | 4 | 船の整備帳に受領の印がある。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.8 2x1 parcel=md_tk_knot,antidote,fd_t_amber
    cs_parcel_0b9 | 藻浜の旅食包み | 藻旅食包 | cs_parcel.41 #7e7261 #c1e4be *fish | 4150 | 3 | 渡し舟で島から届く。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.86 2x1 parcel=food_chikuwa,fd_t_starch,med_in_wake
    cs_parcel_0ba | 銀笛の夜間野営荷 | 銀野営荷 | cs_parcel.49 #6a7180 #e5ae59 *fish | 21230 | 4 | あの夜、波止場に残された一品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.36 3x2 parcel=th_t_door,cs_hold_02d,aux_plugs
    cs_parcel_0bb | 岩戸の荷役包み | 岩荷役包 | cs_parcel.75 #406498 #f59465 *flame | 22340 | 4 | 海霧の切れ間を縫って運び込んだ。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.66 3x2 parcel=rig_tk_bunt,cs_band_02w,cs_tile_00c
    cs_parcel_0bc | 雨宿りの改造一式 | 雨改造一 | cs_parcel.95 #425262 #94cbc3 *ship | 22600 | 4 | 入江の奥の工場で作られる。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=2.21 2x2 parcel=brl_vul_long,st_t_lens,mz_m_hikishio
    cs_parcel_0bd | 灰波の整備一式 | 灰整備一 | cs_parcel.101 #417573 #deadaf *shield | 11320 | 4 | 浜の組合が数をそろえた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.08 2x1 parcel=cs_blade_00t,kit_tk_sap,cs_band_018
    cs_parcel_0be | 岩戸の手当て包み | 岩手当て | cs_parcel.23 #7c5853 #eae5ba *drop | 13920 | 4 | 海霧の切れ間を縫って運び込んだ。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.29 2x1 parcel=med_suture,med_foam,fd_t_leaf
    cs_parcel_0bf | 黒瀬の旅食包み | 黒旅食包 | cs_parcel.44 #88764a #e9ce88 *quarter | 3340 | 3 | 浮き桟橋の定番品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.17 2x1 parcel=fd_t_lunch,dr_tk_steep,md_t_saline
    cs_parcel_0bg | 緑湾の野営荷 | 緑野営荷 | cs_parcel.54 #967f64 #d9d5fe *note | 37030 | 5 | 倉持ちの船主の特注品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.81 4x2 parcel=th_tk_choir,cs_hold_01n,cs_band_003
    cs_parcel_0bh | 長浜の荷役包み | 長荷役包 | cs_parcel.64 #9c5549 #deadaf *cat | 50680 | 5 | 係留索の切れ端で包んであった。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=5.11 3x2 parcel=rig_sparky,aux_torch,kit_t_smith
    cs_parcel_0bi | 沖針の改造一式 | 沖改造一 | cs_parcel.87 #346b77 #f59465 *ship | 14280 | 4 | 見本市でひときわ目を引いた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.21 2x2 parcel=inr_sg_claw,mag_t_kum_reed,brl_kum_flute
    cs_parcel_0bj | 網倉の整備一式 | 網整備一 | cs_parcel.101 #417573 #79bdf1 *dot | 20710 | 4 | 港の倉で整備した。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1 2x1 parcel=cs_blade_01q,cs_tile_00q,cs_band_02r
    cs_parcel_0bk | 漁り火の手当て包み | 漁手当て | cs_parcel.18 #6a7180 #79bdf1 *bolt | 9210 | 3 | 埠頭の修理会に出た品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.5 2x1 parcel=md_t_tape,md_t_spray,drink_water2l
    cs_parcel_0bl | 緑湾の旅食包み | 緑旅食包 | cs_parcel.46 #477476 #c1e4be *fish | 34440 | 5 | 倉持ちの船主の特注品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.13 2x1 parcel=food_curry,drink_ramune,md_t_white
    cs_parcel_0bm | 砂時計の野営荷 | 砂野営荷 | cs_parcel.59 #6d7b92 #f59465 *hex | 48180 | 5 | 出荷の日に大雨が降った。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.25 4x2 parcel=th_t_banks,cs_hold_034,cs_band_00p
    cs_parcel_0bn | 夕貝の荷役包み | 夕荷役包 | cs_parcel.70 #927053 #d9d5fe *gear | 15760 | 4 | 夜市にだけ荷を出す職人の品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.11 3x2 parcel=rig_tk_pantry,cs_band_00h,cs_tile_01s
    cs_parcel_0bo | 塩樽の改造一式 | 塩改造一 | cs_parcel.81 #5b7374 #c1e4be *maple | 11840 | 4 | 長旅の末に浜へ届いた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.36 2x1 parcel=grp_tk_slip,mag_t_kwz_bay,inr_tk_boot
    cs_parcel_0bp | 千鳥の整備一式 | 千整備一 | cs_parcel.110 #353b45 #e9ce88 *snow | 32900 | 5 | 時化で遅れていた荷の一つ。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.38 2x1 parcel=cs_blade_021,cs_tile_032,cs_band_01g
    cs_parcel_0bq | 底引きの手当て包み | 底手当て | cs_parcel.19 #546551 #d4e9f7 *note | 33980 | 5 | 渡りの船が浜へ残した。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.37 2x2 parcel=md_tk_cradle,md_t_rib,fd_t_shiso
    cs_parcel_0br | 油桟橋の旅食包み | 油旅食包 | cs_parcel.38 #6d7b92 #deadaf *moon | 21610 | 4 | 月に一便の小船で届く。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=3.01 2x2 parcel=fd_t_plum,dr_tk_reed,md_t_light
    cs_parcel_0bs | 小舟の野営荷 | 小野営荷 | cs_parcel.51 #497264 #d4e9f7 *wave | 40800 | 5 | 波打ち際の小さな店で売る。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.12 4x2 parcel=th_tk_choir,cs_hold_00w,aux_t_rag
    cs_parcel_0bt | 残月の荷役包み | 残荷役包 | cs_parcel.68 #546551 #94cbc3 *tri | 12940 | 4 | 出港前の船へ運ぶはずの品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.95 3x2 parcel=rig_tk_gap,aux_hose,kit_t_rope
    cs_parcel_0bu | 千鳥の改造一式 | 千改造一 | cs_parcel.90 #497264 #94cbc3 *arrow | 11580 | 4 | 時化で遅れていた荷の一つ。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.68 2x1 parcel=mz_t_comb,grp_tk_oar,inr_tk_ox
    cs_parcel_0bv | 雲間の整備一式 | 雲整備一 | cs_parcel.97 #7c5853 #fae59f *eye | 7810 | 3 | その昔、灯台行きの船に積まれた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.98 2x2 parcel=cs_blade_01t,cs_tile_015,cs_band_00e
    cs_parcel_0bw | 網倉の手当て包み | 網手当て | cs_parcel.28 #596985 #eae5ba *ring | 9160 | 3 | 港の倉で整備した。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.89 2x2 parcel=md_t_air,med_rollkit,dr_tk_woody
    cs_parcel_0bx | 水車の旅食包み | 水旅食包 | cs_parcel.37 #5a704e #e9ce88 *key | 7730 | 3 | 届け先の名だけ塩で消えた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.8 2x2 parcel=food_crab,dr_tk_salt,md_tk_reed
    cs_parcel_0by | 沖針の夜間野営荷 | 沖野営荷 | cs_parcel.56 #887158 #eae5ba *bolt | 30910 | 5 | 朝焼け通りの火の輪、舟番の鍵納め、見張り台の集音環。拠点で開ける。 | cat=ind kg=2.48 4x2 parcel=th_tk_glow,cs_hold_00l,aux_t_bell
    cs_parcel_0bz | 岬風の荷役包み | 岬荷役包 | cs_parcel.68 #935632 #e5ae59 *ring | 7400 | 3 | 船の整備帳に受領の印がある。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.17 2x2 parcel=rig_tk_chime,aux_t_dust,cs_tile_00g
    cs_parcel_0c0 | 白湾の予備の改造一式 | 白改造一 | cs_parcel.81 #546567 #94cbc3 *leaf | 60100 | 5 | 杉皮模様の消音筒、樹脂の縦握り、潮岬の三角銃床。拠点で開ける。 | cat=ind kg=1.14 2x2 parcel=mz_t_cedar,grp_v_plain,stk_t_delta
    cs_parcel_0c1 | 浮き橋の整備一式 | 浮整備一 | cs_parcel.99 #a98557 #deadaf *crane | 5950 | 3 | 小島の工場の最後の出荷品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.76 2x2 parcel=cs_blade_01d,cs_tile_02i,cs_band_00w
    cs_parcel_0c2 | 千鳥の手当て包み | 千手当て | cs_parcel.28 #353b45 #94cbc3 *quarter | 17710 | 4 | 時化で遅れていた荷の一つ。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=4.88 2x2 parcel=med_shipbox,med_factorybox,fd_t_cream
    cs_parcel_0c3 | 岩戸の旅食包み | 岩旅食包 | cs_parcel.41 #7c5853 #82d3d5 *paw | 16900 | 4 | 海霧の切れ間を縫って運び込んだ。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.9 2x1 parcel=food_bento,fd_t_pearsoda,md_t_rib
    cs_parcel_0c4 | 夕貝の野営荷 | 夕野営荷 | cs_parcel.53 #6a7180 #96d0d4 *gear | 66810 | 5 | 夜市にだけ荷を出す職人の品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.54 3x2 parcel=cs_cast_00q,cs_hold_03i,aux_t_slice
    cs_parcel_0c5 | 潮待ちの荷役包み | 潮荷役包 | cs_parcel.73 #4d7569 #deadaf *drop | 80380 | 5 | 桟橋で拾った品書きにも載っていた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=3.05 4x2 parcel=rig_t_aft,aux_t_slope,cs_tile_00a
    cs_parcel_0c6 | 丸石の改造一式 | 丸改造一 | cs_parcel.90 #4d7569 #a5d4ad *drop | 15430 | 4 | 一年越しに注文主へ届いた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.94 2x1 parcel=st_t_dove,brl_tk_beach,inr_t_blast
    cs_parcel_0c7 | 銀笛の整備一式 | 銀整備一 | cs_parcel.96 #5b7374 #f59465 *quarter | 12650 | 4 | あの夜、波止場に残された一品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.25 2x2 parcel=cs_blade_01w,cs_tile_026,cs_band_014
    cs_parcel_0c8 | 砂舟の船医の手当て包み | 砂手当て | cs_parcel.26 #6d7b92 #d4e9f7 *anchor | 26180 | 4 | 倉の床板の下から出てきた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.02 2x1 parcel=medkit,md_tk_press,drink_sports
    cs_parcel_0c9 | 麦舟の旅食包み | 麦旅食包 | cs_parcel.40 #717667 #79bdf1 *ring | 4730 | 3 | 港の決める検査を通った品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.47 2x1 parcel=food_mikan,fd_t_carry,med_cast
    cs_parcel_0ca | 渡り瀬の野営荷 | 渡野営荷 | cs_parcel.48 #935632 #eae5ba *ring | 35860 | 5 | 箱に出荷の日だけを打った。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.05 4x2 parcel=cs_cast_014,cs_hold_015,cs_band_02r
    cs_parcel_0cb | 帆綱の荷役包み | 帆荷役包 | cs_parcel.79 #a98557 #deadaf *ring | 30360 | 5 | 保管箱には小さな潮だまりの跡。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=5.39 3x2 parcel=rig_t_tar,aux_bone,kit_t_wax
    cs_parcel_0cc | 渡り瀬の改造一式 | 渡改造一 | cs_parcel.90 #6e627d #a5d4ad *mount | 21930 | 4 | 箱に出荷の日だけを打った。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.66 2x1 parcel=inr_t_head,mag_t_her_reed,grp_tk_spur
    cs_parcel_0cd | 長浜の整備一式 | 長整備一 | cs_parcel.106 #465c67 #fca34e *mount | 8980 | 3 | 係留索の切れ端で包んであった。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1 2x1 parcel=cs_blade_013,cs_tile_023,cs_band_00d
    cs_parcel_0ce | 水先の手当て包み | 水手当て | cs_parcel.25 #477392 #96d0d4 *flower | 4770 | 3 | 三つの島で持ち回りで作る。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.83 2x1 parcel=med_tin,md_t_palm,dr_tk_spring
    cs_parcel_0cf | 夜波の旅食包み | 夜旅食包 | cs_parcel.45 #927053 #fae59f *tri | 2130 | 2 | 桟橋の朝市に並ぶ品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.68 2x1 parcel=fd_tk_sugar,drink_mugicha,med_styptic
    cs_parcel_0cg | 残月の夜間野営荷 | 残野営荷 | cs_parcel.50 #546551 #eb886b *moon | 151780 | 5 | 出港前の船へ運ぶはずの品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.74 4x2 parcel=cs_cast_00s,cs_hold_036,aux_tk_twins
    cs_parcel_0ch | 底引きの荷役包み | 底荷役包 | cs_parcel.69 #546551 #fae59f *fish | 12290 | 4 | 渡りの船が浜へ残した。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.45 2x2 parcel=rig_tk_rail,cs_band_02k,kit_t_skin
    cs_parcel_0ci | 帆綱の改造一式 | 帆改造一 | cs_parcel.81 #353b45 #fae59f *star4 | 27870 | 4 | 保管箱には小さな潮だまりの跡。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.69 2x2 parcel=mag_kes_long,st_nt_futatsume,cs_tac_0p6
    cs_parcel_0cj | 丸石の整備一式 | 丸整備一 | cs_parcel.107 #5b7374 #a5d4ad *drop | 8220 | 3 | 一年越しに注文主へ届いた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.28 2x2 parcel=cs_blade_01u,cs_tile_008,cs_band_020
    cs_parcel_0ck | 造船台の船医の手当て包み | 造手当て | cs_parcel.18 #997050 #96d0d4 *bars | 9930 | 3 | 埠頭の仲買が押さえた品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.89 2x1 parcel=md_t_warm,med_plasticbox,drink_sports
    cs_parcel_0cl | 南岸の旅食包み | 南旅食包 | cs_parcel.35 #997050 #82d3d5 *tower | 5490 | 3 | 荷札には入港の印が二つ。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.64 2x2 parcel=fd_tk_cargo,fd_t_milk,md_tk_dock
    cs_parcel_0cm | 塩樽の野営荷 | 塩野営荷 | cs_parcel.59 #655446 #d9d5fe *key | 69360 | 5 | 長旅の末に浜へ届いた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.16 3x2 parcel=th_tk_dart,cs_hold_02g,aux_tk_vent
    cs_parcel_0cn | 浮き橋の荷役包み | 浮荷役包 | cs_parcel.77 #353b45 #fca34e *key | 113530 | 5 | 小島の工場の最後の出荷品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.91 3x2 parcel=rig_chest,aux_tk_lake,tool_arm_patch
    cs_parcel_0co | 朝凪の改造一式 | 朝改造一 | cs_parcel.93 #596985 #f59465 *crane | 5840 | 3 | 潮が引いた時だけ開く工房から来た。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.27 2x1 parcel=mag_hnd_std,grp_t_line,cs_tac_01n
    cs_parcel_0cp | 潮輪の整備一式 | 潮整備一 | cs_parcel.105 #60738a #d9d5fe *gear | 19540 | 4 | 船頭が代金の代わりに置いていった。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.01 2x1 parcel=cs_blade_00d,cs_tile_01i,cs_band_00i
    cs_parcel_0cq | 舟渡しの手当て包み | 舟手当て | cs_parcel.26 #935632 #96d0d4 *bolt | 5910 | 3 | 海辺で働く人に先に回された。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.16 2x1 parcel=md_tk_claw,md_t_pine,dr_tk_armor
    cs_parcel_0cr | 塩樽の手製旅食包み | 塩旅食包 | cs_parcel.38 #887158 #d9d5fe *sun | 8490 | 5 | するめ、船倉のラム、潮止めの伸縮帯。拠点で開ける。 | cat=ind kg=1.11 2x1 parcel=food_surume,drink_rum,md_t_tape
    cs_parcel_0cs | 帆綱の夜間野営荷 | 帆野営荷 | cs_parcel.54 #a98557 #fae59f *key | 35190 | 5 | 保管箱には小さな潮だまりの跡。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.8 4x2 parcel=th_t_beacon,cs_hold_038,aux_t_whale
    cs_parcel_0ct | 飛沫の荷役包み | 飛荷役包 | cs_parcel.74 #4d7569 #eb886b *anchor | 135560 | 5 | 旧い型を直して作った。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=7.78 4x2 parcel=rig_tk_chip,aux_tk_twins,cs_tile_02a
    cs_parcel_0cu | 銀笛の改造一式 | 銀改造一 | cs_parcel.91 #655446 #82d3d5 *drop | 8060 | 3 | あの夜、波止場に残された一品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.12 2x1 parcel=st_pr_zundo,cs_tac_05x,brl_t_mul_reed
    cs_parcel_0cv | 波頭の整備一式 | 波整備一 | cs_parcel.104 #835245 #eb886b *leaf | 13160 | 4 | 夜明けの船荷に紛れていた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.9 2x2 parcel=cs_blade_005,cs_tile_02p,cs_band_026
    cs_parcel_0cw | 西堤の手当て包み | 西手当て | cs_parcel.23 #406498 #e5ae59 *ring | 4770 | 3 | 船具屋の棚に長く置かれていた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.79 2x2 parcel=md_t_cab,md_tk_slip,fd_t_shiso
    cs_parcel_0cx | 織潮の旅食包み | 織旅食包 | cs_parcel.46 #425262 #fca34e *moon | 8730 | 3 | 古い作業日誌の図案を起こした。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.15 2x1 parcel=fd_t_tuna,dr_tk_black,md_t_reserve
    cs_parcel_0cy | 夕映の夜間野営荷 | 夕野営荷 | cs_parcel.52 #7e7261 #e5ae59 *key | 28310 | 4 | 引き揚げ船の整備班に好まれた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.91 3x2 parcel=th_t_haven,cs_hold_00v,cs_band_02q
    cs_parcel_0cz | 明け浜の荷役包み | 明荷役包 | cs_parcel.75 #967f64 #96d0d4 *bolt | 14080 | 4 | 船から船へと渡り歩いた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.78 3x2 parcel=rig_t_saw,cs_band_01w,cs_tile_02k
    cs_parcel_0d0 | 岬風の予備の改造一式 | 岬改造一 | cs_parcel.87 #5a704e #e5ae59 *bird | 8320 | 3 | 船の整備帳に受領の印がある。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.65 2x1 parcel=grp_tk_shell,st_t_reef,inr_t_coal
    cs_parcel_0d1 | 西堤の整備一式 | 西整備一 | cs_parcel.99 #6d7b92 #e5ae59 *note | 8420 | 3 | 船具屋の棚に長く置かれていた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.94 2x1 parcel=cs_blade_014,kit_t_clasp,cs_band_002
    cs_parcel_0d2 | 渡り瀬の手当て包み | 渡手当て | cs_parcel.17 #5a704e #a5d4ad *flame | 2920 | 2 | 箱に出荷の日だけを打った。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.58 2x1 parcel=med_tq_belt,med_burncream,dr_tk_sound
    cs_parcel_0d3 | 霧明けの手製旅食包み | 霧旅食包 | cs_parcel.47 #465c67 #d4e9f7 *leaf | 1790 | 2 | 橋のたもとの工員が分けてくれた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.66 2x1 parcel=fd_tk_nut,fd_t_amber,md_tk_rail
    cs_parcel_0d4 | 潮輪の野営荷 | 潮野営荷 | cs_parcel.56 #477392 #fca34e *snow | 29480 | 4 | 船頭が代金の代わりに置いていった。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.72 4x2 parcel=cs_cast_00s,cs_hold_03c,aux_t_salt
    cs_parcel_0d5 | 夕貝の現場用荷役包み | 夕荷役包 | cs_parcel.74 #887158 #e5ae59 *dot | 24380 | 4 | 港湾警備の防弾リグ、風よけの透明半面、黒瀬の当て板。拠点で開ける。 | cat=ind kg=5.25 3x2 parcel=rig_portguard,aux_t_wind,cs_tile_00l
    cs_parcel_0d6 | 岩戸の改造一式 | 岩改造一 | cs_parcel.89 #6d7b92 #96d0d4 *flower | 10010 | 3 | 海霧の切れ間を縫って運び込んだ。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.4 2x1 parcel=st_t_clear,cs_tac_0e8,mag_t_kwz_reed
    cs_parcel_0d7 | 灰島の朝番の整備一式 | 灰整備一 | cs_parcel.99 #967f64 #d9d5fe *band | 16320 | 4 | 木箱の内側に届け先の地図がある。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.58 2x2 parcel=cs_blade_023,cs_tile_011,cs_band_02y
    cs_parcel_0d8 | 灰波の手当て包み | 灰手当て | cs_parcel.20 #7e7261 #d4e9f7 *star4 | 66120 | 5 | 浜の組合が数をそろえた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=5.54 3x2 parcel=med_factorybox,md_tk_twin,drink_coffee
    cs_parcel_0d9 | 沖針の旅食包み | 沖旅食包 | cs_parcel.32 #6a7180 #eae5ba *snow | 6400 | 3 | 見本市でひときわ目を引いた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.73 2x1 parcel=fd_t_tuna,dr_tk_throw,med_in_kz3
    cs_parcel_0da | 明け浜の野営荷 | 明野営荷 | cs_parcel.54 #967f64 #c1e4be *tower | 65900 | 5 | 船から船へと渡り歩いた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.16 4x2 parcel=cs_cast_00w,cs_hold_024,aux_lampscope
    cs_parcel_0db | 灰島の荷役包み | 灰荷役包 | cs_parcel.69 #967f64 #82d3d5 *star4 | 55900 | 5 | 木箱の内側に届け先の地図がある。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=9.59 3x2 parcel=rig_t_reef,cs_band_035,kit_t_mesh
    cs_parcel_0dc | 砂舟の改造一式 | 砂改造一 | cs_parcel.86 #685b65 #d4e9f7 *note | 19360 | 4 | 倉の床板の下から出てきた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.62 2x1 parcel=grp_tk_stake,st_tk_needle,cs_tac_0pu
    cs_parcel_0dd | 深瀬の朝番の整備一式 | 深整備一 | cs_parcel.104 #6a7180 #82d3d5 *quarter | 45040 | 5 | 油染みの荷札が古さを語る。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.22 2x1 parcel=cs_blade_01u,cs_tile_007,cs_band_00j
    cs_parcel_0de | 潮輪の手当て包み | 潮手当て | cs_parcel.31 #667776 #fca34e *drop | 24500 | 4 | 船頭が代金の代わりに置いていった。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=5.93 3x2 parcel=md_tk_hinge,med_rescuebag,dr_tk_water
    cs_parcel_0df | 飛沫の旅食包み | 飛旅食包 | cs_parcel.41 #685b65 #94cbc3 *bird | 1220 | 2 | 旧い型を直して作った。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.86 2x1 parcel=fd_tk_watch,fd_t_slim,med_rag
    cs_parcel_0dg | 黒瀬の野営荷 | 黒野営荷 | cs_parcel.56 #497264 #e9ce88 *helm | 81380 | 5 | 浮き桟橋の定番品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.64 3x2 parcel=th_tk_plumb,cs_hold_02v,aux_t_mist
    cs_parcel_0dh | 砂時計の現場用荷役包み | 砂荷役包 | cs_parcel.67 #685b65 #79bdf1 *flower | 11020 | 4 | 出荷の日に大雨が降った。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.11 3x2 parcel=rig_quick,aux_torch,cs_tile_00p
    cs_parcel_0di | 舟渡しの予備の改造一式 | 舟改造一 | cs_parcel.93 #657348 #eae5ba *eye | 14090 | 4 | 海辺で働く人に先に回された。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.34 2x1 parcel=mz_s_era,brl_tk_alley,st_dot_keshi
    cs_parcel_0dj | 南岸の朝番の整備一式 | 南整備一 | cs_parcel.108 #88764a #82d3d5 *shield | 52590 | 5 | 荷札には入港の印が二つ。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=4.27 2x2 parcel=cs_blade_00n,kit_t_smith,cs_band_02b
    cs_parcel_0dk | 水車の船医の手当て包み | 水手当て | cs_parcel.31 #425262 #e9ce88 *drop | 19380 | 5 | 外科キット、給水車の洗い桶、祝い船の白い甘露。拠点で開ける。 | cat=ind kg=2.72 2x2 parcel=surgkit,md_tk_wash,dr_tk_feast
    cs_parcel_0dl | 水脈の手製旅食包み | 水旅食包 | cs_parcel.32 #477392 #deadaf *shield | 5320 | 3 | 新しい包み紙の端に潮の跡。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=food_breadcan,dr_tk_cast,md_tk_felt
    cs_parcel_0dm | 雲間のつばめ印野営荷 | 雲野営荷 | cs_parcel.62 #667776 #fca34e *drop | 35450 | 5 | その昔、灯台行きの船に積まれた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.59 3x2 parcel=th_tk_tile,cs_hold_002,cs_band_02a
    cs_parcel_0dn | 貝殻の現場用荷役包み | 貝荷役包 | cs_parcel.65 #5b7374 #d4e9f7 *tower | 39430 | 5 | 積み荷には目印の白い糸が結ばれる。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.79 2x2 parcel=rig_tk_tackle,aux_tk_haze,cs_tile_02j
    cs_parcel_0do | 岬風の改造一式 | 岬改造一 | cs_parcel.84 #596985 #d9d5fe *tri | 7880 | 3 | 細線の連射ばね、官給の小銃握把、ウミツバメの揺れ止め。拠点で開ける。 | cat=ind kg=0.52 2x1 parcel=inr_t_flex,grp_p_issue,brl_tk_tilt
    cs_parcel_0dp | 油桟橋の整備一式 | 油整備一 | cs_parcel.101 #5b7374 #e9ce88 *quarter | 12090 | 4 | 月に一便の小船で届く。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.46 2x2 parcel=cs_blade_01b,cs_tile_012,cs_band_011
    cs_parcel_0dq | 帆綱の手当て包み | 帆手当て | cs_parcel.18 #497264 #e9ce88 *key | 13470 | 4 | 保管箱には小さな潮だまりの跡。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.35 2x1 parcel=md_tk_lever,md_tk_day,dr_tk_syrup
    cs_parcel_0dr | 水鏡の手製旅食包み | 水旅食包 | cs_parcel.40 #927053 #f59465 *fish | 3130 | 3 | 北向きの工房で一つずつ仕上げる。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.33 2x1 parcel=food_chocdark,dr_tk_sound,med_ointment
    cs_parcel_0ds | 飛沫の夜間野営荷 | 飛野営荷 | cs_parcel.55 #835245 #d4e9f7 *ship | 24280 | 4 | 旧い型を直して作った。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.08 3x2 parcel=cs_cast_002,cs_hold_005,cs_band_00m
    cs_parcel_0dt | 造船台の現場用荷役包み | 造荷役包 | cs_parcel.64 #7e7261 #82d3d5 *ring | 19230 | 4 | 埠頭の仲買が押さえた品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.39 3x2 parcel=rig_pilot,cs_band_039,cs_tile_00s
    cs_parcel_0du | 黒瀬の予備の改造一式 | 黒改造一 | cs_parcel.91 #717667 #e9ce88 *key | 60490 | 5 | 浮き桟橋の定番品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.48 2x2 parcel=inr_smg_twostage,brl_wsp_fins,mag_t_wsp_grit
    cs_parcel_0dv | 貝殻の朝番の整備一式 | 貝整備一 | cs_parcel.106 #655446 #fca34e *drop | 7600 | 3 | 積み荷には目印の白い糸が結ばれる。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.41 2x2 parcel=cs_blade_010,cs_tile_01r,cs_band_015
    cs_parcel_0dw | 南岸の手当て包み | 南手当て | cs_parcel.28 #997050 #96d0d4 *arrow | 5330 | 3 | 荷札には入港の印が二つ。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.72 2x2 parcel=med_tin,md_tk_silk,dr_tk_salt
    cs_parcel_0dx | 造船台の手製旅食包み | 造旅食包 | cs_parcel.47 #997050 #e5ae59 *crab | 23540 | 4 | 救命筏の固形食、救難船の密封水、岬の遠見液。拠点で開ける。 | cat=ind kg=1.27 2x1 parcel=food_raft,fd_t_ship,md_tk_range
    cs_parcel_0dy | 東浜の夜間野営荷 | 東野営荷 | cs_parcel.61 #887158 #fae59f *eye | 14340 | 4 | 沖合の船団から届いた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.65 4x2 parcel=th_tk_spray,cs_hold_02h,cs_band_01o
    cs_parcel_0dz | 浮き橋の現場用荷役包み | 浮荷役包 | cs_parcel.74 #477392 #fae59f *cat | 33510 | 5 | タンク守の重リグ、丸石の救護班腕章、藍島の替え板。拠点で開ける。 | cat=ind kg=8.95 3x2 parcel=rig_tankguard,cs_band_035,cs_tile_036
    cs_parcel_0e0 | 水車の改造一式 | 水改造一 | cs_parcel.91 #657348 #e9ce88 *hex | 7600 | 3 | 届け先の名だけ塩で消えた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.85 2x2 parcel=mz_m_mitsumata,brl_t_vul_reed,stk_a_fixed
    cs_parcel_0e1 | 霧明けの整備一式 | 霧整備一 | cs_parcel.107 #6e627d #d4e9f7 *tower | 14340 | 4 | 橋のたもとの工員が分けてくれた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.31 2x1 parcel=cs_blade_00h,cs_tile_00q,cs_band_00g
    cs_parcel_0e2 | 藍島の手当て包み | 藍手当て | cs_parcel.20 #346b77 #79bdf1 *tower | 66610 | 5 | 代金は港を出た時に払う約束だった。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.62 2x1 parcel=med_surgblack,med_in_tk_mend,fd_t_ship
    cs_parcel_0e3 | 緑湾の手製旅食包み | 緑旅食包 | cs_parcel.46 #6e627d #fae59f *crown | 6710 | 4 | 穴子の焼き串、北窓の氷出し茶、発泡ビタミン錠。拠点で開ける。 | cat=ind kg=1.1 2x2 parcel=fd_t_eel,fd_t_glass,med_vitamin
    cs_parcel_0e4 | 残月の野営荷 | 残野営荷 | cs_parcel.48 #5a704e #a5d4ad *mount | 27180 | 4 | 西堤の合図筒、夕映の鍵納め、織潮の炊事番腕章。拠点で開ける。 | cat=ind kg=2.23 4x2 parcel=cs_cast_011,cs_hold_029,cs_band_01b
    cs_parcel_0e5 | 雲間の荷役包み | 雲荷役包 | cs_parcel.72 #a98557 #deadaf *key | 9590 | 3 | その昔、灯台行きの船に積まれた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.89 2x2 parcel=rig_tk_chime,cs_band_02j,tool_arm_rivet
    cs_parcel_0e6 | 灰島の改造一式 | 灰改造一 | cs_parcel.84 #657348 #82d3d5 *mount | 38710 | 5 | 木箱の内側に届け先の地図がある。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.71 2x1 parcel=st_t_ore,brl_t_yad_reed,cs_tac_0kc
    cs_parcel_0e7 | 造船台の整備一式 | 造整備一 | cs_parcel.101 #997050 #96d0d4 *fish | 6760 | 3 | 埠頭の仲買が押さえた品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.61 2x1 parcel=cs_blade_021,cs_tile_01z,cs_band_01z
    cs_parcel_0e8 | 浮き橋の手当て包み | 浮手当て | cs_parcel.22 #667776 #c1e4be *flower | 21120 | 4 | 小島の工場の最後の出荷品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.57 2x2 parcel=med_rag,md_tk_blast,fd_t_leaf
    cs_parcel_0e9 | 油桟橋の手製旅食包み | 油旅食包 | cs_parcel.46 #685b65 #94cbc3 *moon | 12180 | 5 | 鮭のおにぎり、船倉のラム、聞き耳剤 KK-6。拠点で開ける。 | cat=ind kg=1.07 2x1 parcel=food_onigiri,drink_rum,med_in_kk6
    cs_parcel_0ea | 岩戸の野営荷 | 岩野営荷 | cs_parcel.53 #477392 #eae5ba *helm | 144490 | 5 | 海霧の切れ間を縫って運び込んだ。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=5.58 4x2 parcel=cs_cast_010,cs_hold_00c,aux_tk_lake
    cs_parcel_0eb | 雲間の現場用荷役包み | 雲荷役包 | cs_parcel.73 #7c5853 #deadaf *flame | 26630 | 4 | 防潮服の板入りリグ、洞穴の暗所用双眼鏡、明け浜の重ね板。拠点で開ける。 | cat=ind kg=7.59 3x2 parcel=rig_t_tide,aux_t_cave,cs_tile_008
    cs_parcel_0ec | 麦舟の改造一式 | 麦改造一 | cs_parcel.87 #717667 #82d3d5 *crane | 52840 | 5 | 港の決める検査を通った品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.36 2x2 parcel=stk_t_deck,mz_m_hydrant,st_dot_koro
    cs_parcel_0ed | 朝凪の朝番の整備一式 | 朝整備一 | cs_parcel.97 #967f64 #82d3d5 *ship | 8540 | 3 | 潮が引いた時だけ開く工房から来た。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=2.01 2x1 parcel=cs_blade_01x,cs_tile_00b,cs_band_00t
    cs_parcel_0ee | 鯨骨の手当て包み | 鯨手当て | cs_parcel.24 #477476 #a5d4ad *sun | 24510 | 4 | 大橋の下の売店が取り寄せた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.85 2x1 parcel=md_tk_claw,md_tk_press,dr_tk_iron
    cs_parcel_0ef | 朝凪の手製旅食包み | 朝旅食包 | cs_parcel.32 #6e627d #eae5ba *star | 5440 | 3 | 缶入りドロップ、岩屋の八口袋、ほどける糸薬。拠点で開ける。 | cat=ind kg=3.47 2x2 parcel=food_drops,dr_tk_tunnel,md_tk_silk
    cs_parcel_0eg | 波頭の野営荷 | 波野営荷 | cs_parcel.59 #6d7b92 #eb886b *star | 14690 | 4 | 夜明けの船荷に紛れていた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.95 3x2 parcel=th_t_tug,cs_hold_03u,cs_band_01s
    cs_parcel_0eh | 緑湾の荷役包み | 緑荷役包 | cs_parcel.73 #6e627d #deadaf *quarter | 24590 | 4 | 倉持ちの船主の特注品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=3.27 4x2 parcel=rig_braces,aux_tk_moth,cs_tile_009
    cs_parcel_0ei | 夕貝の改造一式 | 夕改造一 | cs_parcel.80 #887158 #c1e4be *anchor | 8080 | 3 | 夜市にだけ荷を出す職人の品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.97 2x2 parcel=cs_tac_0kr,stk_tk_sill,mz_tk_bell
    cs_parcel_0ej | 藍島の整備一式 | 藍整備一 | cs_parcel.99 #477476 #e9ce88 *hex | 7870 | 3 | 代金は港を出た時に払う約束だった。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=cs_blade_01t,kit_t_swab,cs_band_01c
    cs_parcel_0ek | 雲間の手当て包み | 雲手当て | cs_parcel.17 #406498 #d9d5fe *arrow | 7480 | 3 | その昔、灯台行きの船に積まれた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.22 2x1 parcel=md_t_cab,med_in_tk_rush,fd_t_berry
    cs_parcel_0el | 小潮の旅食包み | 小旅食包 | cs_parcel.33 #6e627d #96d0d4 *moon | 10330 | 4 | 運び手は渡し賃をこれで払った。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.96 2x2 parcel=fd_t_sand,fd_t_leaf,md_tk_hinge
    cs_parcel_0em | 舟渡しの野営荷 | 舟野営荷 | cs_parcel.52 #5a704e #96d0d4 *sun | 35350 | 5 | 海辺で働く人に先に回された。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.37 4x2 parcel=th_smoke_orange,cs_hold_011,aux_tk_clock
    cs_parcel_0en | 漁り火の現場用荷役包み | 漁荷役包 | cs_parcel.79 #927053 #eae5ba *anchor | 49580 | 5 | 埠頭の修理会に出た品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=6.68 3x2 parcel=rig_tk_chip,aux_t_cone,cs_tile_01f
    cs_parcel_0eo | 橋守の改造一式 | 橋改造一 | cs_parcel.94 #667776 #c1e4be *cat | 3650 | 3 | 波をかぶる職場からの注文品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.84 2x1 parcel=inr_t_latch,stk_tk_tin,mag_t_tob_bay
    cs_parcel_0ep | 夕貝の朝番の整備一式 | 夕整備一 | cs_parcel.109 #6a7180 #e5ae59 *mount | 3890 | 3 | 藻浜の潮かき、麦舟の綿入り板、底引きの投索手腕章。拠点で開ける。 | cat=ind kg=1.32 2x2 parcel=cs_blade_006,cs_tile_00z,cs_band_01g
    cs_parcel_0eq | 水脈の手当て包み | 水手当て | cs_parcel.28 #353b45 #94cbc3 *paw | 25820 | 5 | 新しい包み紙の端に潮の跡。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.31 2x2 parcel=med_carkit,md_tk_joint,fd_t_shiso
    cs_parcel_0er | 丸石の旅食包み | 丸旅食包 | cs_parcel.39 #835245 #e9ce88 *paw | 10550 | 4 | 一年越しに注文主へ届いた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.77 2x2 parcel=fd_t_scallop,dr_tk_syrup,md_t_warm
    cs_parcel_0es | 舟番の夜間野営荷 | 舟野営荷 | cs_parcel.51 #88764a #fae59f *drop | 36800 | 5 | 夜番の腰袋に収まっていた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.86 3x2 parcel=th_tk_tide,cs_hold_01f,aux_tk_line
    cs_parcel_0et | 霧明けの現場用荷役包み | 霧荷役包 | cs_parcel.78 #6e627d #deadaf *wave | 26220 | 4 | 橋のたもとの工員が分けてくれた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.56 2x2 parcel=rig_nightguard,cs_band_020,cs_tile_022
    cs_parcel_0eu | 水脈の改造一式 | 水改造一 | cs_parcel.88 #667776 #d4e9f7 *wave | 64660 | 5 | 新しい包み紙の端に潮の跡。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=2.25 2x2 parcel=mz_l_hoozuki,brl_owl_octa,inr_tk_snow
    cs_parcel_0ev | 水先の朝番の整備一式 | 水整備一 | cs_parcel.99 #667776 #d9d5fe *tower | 6180 | 3 | 三つの島で持ち回りで作る。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.44 2x2 parcel=cs_blade_00p,cs_tile_01x,cs_band_015
    cs_parcel_0ew | 夕貝の手当て包み | 夕手当て | cs_parcel.23 #927053 #e5ae59 *star | 75620 | 5 | 夜市にだけ荷を出す職人の品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.56 2x2 parcel=md_tk_well,md_tk_turtle,dr_tk_plum
    cs_parcel_0ex | 岬風の旅食包み | 岬旅食包 | cs_parcel.39 #5a704e #96d0d4 *paw | 3040 | 3 | 船の整備帳に受領の印がある。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.63 2x1 parcel=food_jerky,drink_cupsake,md_tk_rail
    cs_parcel_0ey | 東浜の野営荷 | 東野営荷 | cs_parcel.56 #4d7569 #deadaf *gear | 27310 | 4 | 残光の閃光弾、銀笛の銃架箱、岸走りの風切り鏡。拠点で開ける。 | cat=ind kg=4.57 4x2 parcel=th_flash_twin,cs_hold_00d,aux_tk_line
    cs_parcel_0ez | 橋守の荷役包み | 橋荷役包 | cs_parcel.76 #353b45 #96d0d4 *crab | 10410 | 3 | 波をかぶる職場からの注文品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.62 3x2 parcel=rig_dock,aux_ski,cs_tile_00r
    cs_parcel_0f0 | 水車の予備の改造一式 | 水改造一 | cs_parcel.93 #417573 #eb886b *tri | 7960 | 3 | 大耳の遊底止め、天体望遠鏡の改造品、帆綱の小型金具。拠点で開ける。 | cat=ind kg=1.02 2x2 parcel=inr_t_lobe,st_sc_tentai,cs_tac_0i7
    cs_parcel_0f1 | 港外の整備一式 | 港整備一 | cs_parcel.107 #9c5549 #94cbc3 *crane | 19440 | 4 | 川を下って浜へ届く。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.22 2x1 parcel=cs_blade_00d,cs_tile_01i,cs_band_019
    cs_parcel_0f2 | 長浜の船医の手当て包み | 長手当て | cs_parcel.20 #477476 #fca34e *wave | 8350 | 3 | 係留索の切れ端で包んであった。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.48 2x1 parcel=med_iodine,med_in_tk_scab,fd_t_night
    cs_parcel_0f3 | 舟番の旅食包み | 舟旅食包 | cs_parcel.46 #7e7261 #c1e4be *wave | 2820 | 3 | 夜番の腰袋に収まっていた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.56 2x1 parcel=fd_t_roll,dr_tk_armor,md_t_breath
    cs_parcel_0f4 | 灰島の野営荷 | 灰野営荷 | cs_parcel.49 #935632 #82d3d5 *paw | 21290 | 4 | 木箱の内側に届け先の地図がある。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.89 3x2 parcel=th_tk_reed,cs_hold_028,aux_neckband
    cs_parcel_0f5 | 南岸の現場用荷役包み | 南荷役包 | cs_parcel.68 #717667 #f59465 *cat | 10760 | 4 | 荷札には入港の印が二つ。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.29 3x2 parcel=rig_t_watch,cs_band_00b,kit_tk_brush
    cs_parcel_0f6 | 麦舟の予備の改造一式 | 麦改造一 | cs_parcel.89 #353b45 #f59465 *drop | 56510 | 5 | 倉のはしご形銃床、夜通しの整圧棒、片帆の二階金具。拠点で開ける。 | cat=ind kg=0.89 2x1 parcel=stk_tk_loft,inr_t_watch,cs_tac_0p4
    cs_parcel_0f7 | 深瀬の整備一式 | 深整備一 | cs_parcel.103 #6a7180 #c1e4be *band | 10820 | 4 | 銀笛の潮かき、真鍮ブラシの缶、漁り火の捜索員腕章。拠点で開ける。 | cat=ind kg=1.38 2x1 parcel=cs_blade_01x,tool_gun_brush,cs_band_01l
    cs_parcel_0f8 | 南岸の船医の手当て包み | 南手当て | cs_parcel.30 #88764a #e5ae59 *bird | 9750 | 3 | 皮膚縫合器、砂丘の練り薬、折りたたみ水袋。拠点で開ける。 | cat=ind kg=2.06 2x1 parcel=med_stapler,md_tk_sand,drink_bag
    cs_parcel_0f9 | 灰波の旅食包み | 灰旅食包 | cs_parcel.41 #7e7261 #e9ce88 *wave | 3040 | 3 | 浜の組合が数をそろえた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.99 2x1 parcel=fd_tk_leaf,drink_spring,med_tq_tube
    cs_parcel_0fa | 西堤の夜間野営荷 | 西野営荷 | cs_parcel.57 #406498 #f59465 *arrow | 20000 | 4 | 船具屋の棚に長く置かれていた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.53 4x2 parcel=th_frag_tin,cs_hold_00y,cs_band_01p
    cs_parcel_0fb | 朝凪の荷役包み | 朝荷役包 | cs_parcel.70 #596985 #f59465 *ship | 9340 | 3 | 潮が引いた時だけ開く工房から来た。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.03 3x2 parcel=rig_t_drill,cs_band_005,cs_tile_02v
    cs_parcel_0fc | 明け浜の改造一式 | 明改造一 | cs_parcel.95 #967f64 #fae59f *bolt | 15150 | 4 | 船から船へと渡り歩いた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.37 2x1 parcel=mag_gul_usu,mz_tk_shore,st_t_clear
    cs_parcel_0fd | 藻浜の整備一式 | 藻整備一 | cs_parcel.102 #425262 #deadaf *ship | 13770 | 4 | 渡し舟で島から届く。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.96 2x2 parcel=cs_blade_00q,cs_tile_026,cs_band_02s
    cs_parcel_0fe | 明け浜の手当て包み | 明手当て | cs_parcel.27 #596985 #fca34e *quarter | 3360 | 3 | 船から船へと渡り歩いた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.02 2x1 parcel=hemostat,md_tk_lip,dr_tk_stew
    cs_parcel_0ff | 検潮の旅食包み | 検旅食包 | cs_parcel.34 #935632 #79bdf1 *helm | 12210 | 4 | 油紙に包んで船で送る。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.72 2x1 parcel=fd_t_rice,drink_melon,med_in_guard
    cs_parcel_0fg | 舟番の野営荷 | 舟野営荷 | cs_parcel.48 #417573 #c1e4be *band | 45190 | 5 | 油桟橋の閃光筒、水車の工具棚、頬骨の集音帯。拠点で開ける。 | cat=ind kg=1.77 4x2 parcel=cs_cast_00s,cs_hold_036,aux_t_rest
    cs_parcel_0fh | 麦舟の荷役包み | 麦荷役包 | cs_parcel.77 #497264 #82d3d5 *band | 66360 | 5 | 港の決める検査を通った品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.6 3x2 parcel=rig_t_tea,aux_tk_owl,kit_tk_chest
    cs_parcel_0fi | 底引きの改造一式 | 底改造一 | cs_parcel.85 #425262 #fae59f *tower | 62890 | 5 | 渡りの船が浜へ残した。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.3 2x1 parcel=inr_master,tac_t_dove,mag_gul_std
    cs_parcel_0fj | 潮待ちの整備一式 | 潮整備一 | cs_parcel.111 #4d7569 #c1e4be *sun | 8520 | 3 | 桟橋で拾った品書きにも載っていた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.67 2x2 parcel=cs_blade_01b,cs_tile_011,cs_band_01g
    cs_parcel_0fk | 沖針の船医の手当て包み | 沖手当て | cs_parcel.18 #346b77 #eae5ba *shield | 10040 | 3 | 見本市でひときわ目を引いた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.08 2x1 parcel=md_t_resin,med_burncream,fd_t_rail
    cs_parcel_0fl | 潮輪の旅食包み | 潮旅食包 | cs_parcel.45 #667776 #e5ae59 *crab | 8600 | 3 | 船頭が代金の代わりに置いていった。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.28 2x2 parcel=fd_tk_band,dr_tk_cast,md_t_twin
    cs_parcel_0fm | 水先の夜間野営荷 | 水野営荷 | cs_parcel.59 #667776 #f59465 *arrow | 32850 | 5 | 三つの島で持ち回りで作る。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.52 3x2 parcel=th_t_pool,cs_hold_03g,aux_t_bank
    cs_parcel_0fn | 潮輪の現場用荷役包み | 潮荷役包 | cs_parcel.67 #667776 #fca34e *gear | 16530 | 4 | 船頭が代金の代わりに置いていった。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=4.87 3x2 parcel=rig_portguard,cs_band_01x,cs_tile_02y
    cs_parcel_0fo | 舟渡しの改造一式 | 舟改造一 | cs_parcel.90 #935632 #82d3d5 *tower | 8220 | 3 | ミュール用の延長筒、ペンキ缶の消音器、砂舟の台座金具。拠点で開ける。 | cat=ind kg=1.54 2x2 parcel=mag_mul_tube,mz_g_paint,cs_tac_0r0
    cs_parcel_0fp | 帆綱の朝番の整備一式 | 帆整備一 | cs_parcel.96 #667776 #d4e9f7 *tri | 27850 | 4 | 保管箱には小さな潮だまりの跡。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=2.37 2x1 parcel=cs_blade_01h,tool_arm_torch,cs_band_02m
    cs_parcel_0fq | 織潮の船医の手当て包み | 織手当て | cs_parcel.17 #997050 #d9d5fe *anchor | 18630 | 4 | 救命いかだの手当て箱、夜勤の手早針、大波の実入り汁。拠点で開ける。 | cat=ind kg=2.14 2x2 parcel=md_t_raft,med_in_tk_rush,dr_tk_cast
    cs_parcel_0fr | 夕貝の旅食包み | 夕旅食包 | cs_parcel.39 #927053 #e5ae59 *fish | 13880 | 5 | 夜市にだけ荷を出す職人の品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=3.21 2x1 parcel=fd_tk_grass,drink_ginjo,md_tk_knot
    cs_parcel_0fs | 造船台の野営荷 | 造野営荷 | cs_parcel.53 #717667 #96d0d4 *ship | 45900 | 5 | 埠頭の仲買が押さえた品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.4 4x2 parcel=cs_cast_003,cs_hold_010,aux_monocular
    cs_parcel_0ft | 黒瀬の荷役包み | 黒荷役包 | cs_parcel.64 #88764a #79bdf1 *paw | 49270 | 5 | 浮き桟橋の定番品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=8.07 3x2 parcel=rig_t_watcher,aux_t_bun,tool_gun_grease
    cs_parcel_0fu | 南岸の予備の改造一式 | 南改造一 | cs_parcel.80 #997050 #eae5ba *tower | 20660 | 4 | 荷札には入港の印が二つ。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.43 2x2 parcel=stk_t_lumber,mag_t_cor_reed,grp_t_ring
    cs_parcel_0fv | 小潮の整備一式 | 小整備一 | cs_parcel.96 #6e627d #e5ae59 *flame | 11020 | 4 | 運び手は渡し賃をこれで払った。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.03 2x2 parcel=cs_blade_008,cs_tile_001,cs_band_023
    cs_parcel_0fw | 片帆の船医の手当て包み | 片手当て | cs_parcel.27 #784b43 #a5d4ad *band | 9310 | 3 | 船の道具部屋で手入れされていた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.39 2x2 parcel=md_tk_well,surgkit,dr_tk_ink
    cs_parcel_0fx | 明け浜の旅食包み | 明旅食包 | cs_parcel.39 #465c67 #c1e4be *ship | 3230 | 4 | 船から船へと渡り歩いた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.47 2x2 parcel=fd_tk_tide,dr_tk_barley,med_rag
    cs_parcel_0fy | 西堤の野営荷 | 西野営荷 | cs_parcel.63 #477392 #f59465 *crab | 49650 | 5 | 浜草の刺激玉、明け浜の救急包み、鋳型出しの返し面。拠点で開ける。 | cat=ind kg=3.52 4x2 parcel=th_t_eel,cs_hold_015,aux_tk_pour
    cs_parcel_0fz | 灰波の荷役包み | 灰荷役包 | cs_parcel.69 #546551 #e9ce88 *eye | 47740 | 5 | 浜の組合が数をそろえた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.15 3x2 parcel=rig_tk_silent,aux_t_cork,cs_tile_01f
    cs_parcel_0g0 | 舟番の改造一式 | 舟改造一 | cs_parcel.92 #7e7261 #d9d5fe *bars | 32800 | 5 | 夜番の腰袋に収まっていた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.84 2x2 parcel=mag_t_vul_reed,brl_vul_shot,stk_t_ship
    cs_parcel_0g1 | 浮き橋の朝番の整備一式 | 浮整備一 | cs_parcel.103 #7c5853 #fae59f *bolt | 28310 | 4 | 小潮の小刀、沖針の段差板、岩戸の休憩番腕章。拠点で開ける。 | cat=ind kg=0.91 2x2 parcel=cs_blade_00d,cs_tile_02g,cs_band_01h
    cs_parcel_0g2 | 名残浦の船医の手当て包み | 名手当て | cs_parcel.26 #887158 #96d0d4 *leaf | 6310 | 3 | 海沿いの作業場で仕上げた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.93 2x1 parcel=md_t_lantern,med_plasticbox,drink_water2l
    cs_parcel_0g3 | 小舟の旅食包み | 小旅食包 | cs_parcel.36 #717667 #d4e9f7 *paw | 3150 | 2 | 波打ち際の小さな店で売る。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.72 2x1 parcel=fd_t_mackerel,drink_melon,med_paincap
    cs_parcel_0g4 | 浮き橋の野営荷 | 浮野営荷 | cs_parcel.53 #667776 #deadaf *crane | 39580 | 5 | 小島の工場の最後の出荷品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.85 3x2 parcel=th_t_beacon,cs_hold_039,aux_tk_bat
    cs_parcel_0g5 | 深瀬の荷役包み | 深荷役包 | cs_parcel.68 #9c5549 #e5ae59 *arrow | 61400 | 5 | 油染みの荷札が古さを語る。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=3.58 3x2 parcel=rig_t_flare,aux_rebreath,kit_t_skin
    cs_parcel_0g6 | 潮輪の予備の改造一式 | 潮改造一 | cs_parcel.84 #60738a #fca34e *sun | 18380 | 4 | 削り出し骨組み銃床、帆上げの一引き輪、マンモスの即応弾帯。拠点で開ける。 | cat=ind kg=1.06 2x2 parcel=stk_b_ribs,grp_tk_sail,mag_t_mam_bay
    cs_parcel_0g7 | 夕映の整備一式 | 夕整備一 | cs_parcel.105 #997050 #96d0d4 *wave | 24790 | 4 | 引き揚げ船の整備班に好まれた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=2.56 2x1 parcel=cs_blade_017,tool_arm_torch,cs_band_01f
    cs_parcel_0g8 | 千鳥の船医の手当て包み | 千手当て | cs_parcel.24 #353b45 #deadaf *paw | 51540 | 5 | 白い腕章の救護液、ねじ押しの手術具、瓶ラムネ。拠点で開ける。 | cat=ind kg=1.91 2x2 parcel=md_t_ribbon,md_tk_press,drink_ramune
    cs_parcel_0g9 | 底引きの旅食包み | 底旅食包 | cs_parcel.33 #7e7261 #deadaf *paw | 10010 | 4 | 渡りの船が浜へ残した。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.68 2x2 parcel=food_bento,dr_tk_woody,md_tk_clinic
    cs_parcel_0ga | 港外の野営荷 | 港野営荷 | cs_parcel.52 #465c67 #94cbc3 *crab | 12950 | 4 | 川を下って浜へ届く。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.56 4x2 parcel=th_t_gull,cs_hold_02w,aux_dustcup
    cs_parcel_0gb | 沖針の荷役包み | 沖荷役包 | cs_parcel.64 #346b77 #e5ae59 *hex | 60910 | 5 | 見本市でひときわ目を引いた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.49 4x2 parcel=rig_t_wash,aux_commset,kit_t_swab
    cs_parcel_0gc | 霧明けの改造一式 | 霧改造一 | cs_parcel.80 #6e627d #d4e9f7 *key | 15660 | 4 | 橋のたもとの工員が分けてくれた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.15 2x2 parcel=stk_tk_sill,st_holo_kamaboko,inr_sr_polish
    cs_parcel_0gd | 水先の整備一式 | 水整備一 | cs_parcel.97 #a98557 #96d0d4 *wave | 4200 | 3 | 水先の錨鉤、麦舟の綿入り板、丸石の救護班腕章。拠点で開ける。 | cat=ind kg=0.88 2x2 parcel=cs_blade_00r,cs_tile_00z,cs_band_035
    cs_parcel_0ge | 夜波の手当て包み | 夜手当て | cs_parcel.16 #927053 #e9ce88 *flower | 3530 | 3 | 桟橋の朝市に並ぶ品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.1 2x1 parcel=med_carkit,md_t_pier,drink_milk
    cs_parcel_0gf | 網倉の旅食包み | 網旅食包 | cs_parcel.39 #935632 #e9ce88 *quarter | 4800 | 3 | 港の倉で整備した。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.62 2x2 parcel=fd_t_rope,dr_tk_stew,med_alusplint
    cs_parcel_0gg | 雨宿りのつばめ印野営荷 | 雨野営荷 | cs_parcel.49 #88764a #d4e9f7 *ship | 27770 | 4 | 入江の奥の工場で作られる。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.13 3x2 parcel=th_t_nook,cs_hold_017,aux_earpiece
    cs_parcel_0gh | 名残浦の現場用荷役包み | 名荷役包 | cs_parcel.72 #655446 #d9d5fe *bolt | 29380 | 4 | 海沿いの作業場で仕上げた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.93 4x2 parcel=rig_tk_cart,aux_tk_salt,cs_tile_008
    cs_parcel_0gi | 南岸の砂州印改造一式 | 南改造一 | cs_parcel.91 #997050 #e5ae59 *crab | 16430 | 4 | クマタカ用の長弾倉、くびれた縦握り、削り出し骨組み銃床。拠点で開ける。 | cat=ind kg=0.91 2x2 parcel=mag_kum_long,grp_v_waist,stk_b_ribs
    cs_parcel_0gj | 片帆の朝番の整備一式 | 片整備一 | cs_parcel.97 #497264 #e5ae59 *mount | 16480 | 4 | 舟渡しの潮かき、線路工の銃手入れ袋、白湾の休憩番腕章。拠点で開ける。 | cat=ind kg=0.86 2x1 parcel=cs_blade_00f,kit_tk_tin,cs_band_014
    cs_parcel_0gk | 小潮の船医の手当て包み | 小手当て | cs_parcel.21 #6e627d #c1e4be *key | 12810 | 4 | 運び手は渡し賃をこれで払った。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.76 2x2 parcel=md_tk_hinge,md_t_pine,fd_t_salt
    cs_parcel_0gl | 丸石の帆柱印旅食包み | 丸旅食包 | cs_parcel.32 #685b65 #e9ce88 *mount | 3130 | 2 | 雑穀の朝がゆ、琥珀の麦ソーダ、夜回りの診療包。拠点で開ける。 | cat=ind kg=0.89 2x1 parcel=fd_t_oats,fd_t_amber,md_t_lantern
    cs_parcel_0gm | 岬風の野営荷 | 岬野営荷 | cs_parcel.60 #5a704e #e5ae59 *crown | 28770 | 4 | 船の整備帳に受領の印がある。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.37 3x2 parcel=th_flare_long,cs_hold_03f,aux_t_salt
    cs_parcel_0gn | 麦舟の現場用荷役包み | 麦荷役包 | cs_parcel.67 #717667 #79bdf1 *cat | 9260 | 3 | 交代班の吊り袋、岸走りの風切り鏡、岩戸の当て板。拠点で開ける。 | cat=ind kg=2.75 2x2 parcel=rig_t_gear,aux_tk_line,cs_tile_00r
    cs_parcel_0go | 夕映の予備の改造一式 | 夕改造一 | cs_parcel.93 #425262 #82d3d5 *helm | 7550 | 3 | 引き揚げ船の整備班に好まれた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.21 2x2 parcel=st_tk_pier,stk_t_crate,grp_b_birch
    cs_parcel_0gp | 水脈の朝番の整備一式 | 水整備一 | cs_parcel.108 #a98557 #fca34e *gear | 6180 | 3 | 新しい包み紙の端に潮の跡。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.54 2x2 parcel=cs_blade_00j,cs_tile_00u,cs_band_022
    cs_parcel_0gq | 波頭の船医の手当て包み | 波手当て | cs_parcel.27 #4d7569 #f59465 *ship | 16760 | 4 | ヨモギのしびれ布、工場医の外科筒、強炭酸「夜明け前」。拠点で開ける。 | cat=ind kg=1.21 2x1 parcel=md_tk_herb,md_t_forge,drink_energy
    cs_parcel_0gr | 浜影の手製旅食包み | 浜旅食包 | cs_parcel.33 #60738a #e9ce88 *ring | 7250 | 3 | 船台の職人が選んだ。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.72 2x2 parcel=fd_t_patrol,dr_tk_press,md_tk_scale
    cs_parcel_0gs | 丸石の夜間野営荷 | 丸野営荷 | cs_parcel.54 #6d7b92 #eb886b *bars | 44940 | 5 | 一年越しに注文主へ届いた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.18 3x2 parcel=th_t_spine,cs_hold_03s,aux_tk_wire
    cs_parcel_0gt | 検潮の荷役包み | 検荷役包 | cs_parcel.64 #5a704e #a5d4ad *hex | 62940 | 5 | 油紙に包んで船で送る。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=6.23 3x2 parcel=rig_tk_deer,aux_meshgog,kit_tk_chest
    cs_parcel_0gu | 帆綱の港口印改造一式 | 帆改造一 | cs_parcel.84 #a98557 #e9ce88 *ship | 33210 | 5 | 制振材の短い当て、伸び止めの二重銃床、沖見プリズム照準器。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=inr_t_block,stk_t_lock,st_pr_oki
    cs_parcel_0gv | 帆綱の整備一式 | 帆整備一 | cs_parcel.111 #353b45 #deadaf *helm | 13930 | 4 | 夜波の錨鉤、長浜の重ね板、波頭の風待ち腕章。拠点で開ける。 | cat=ind kg=1.64 2x2 parcel=cs_blade_029,cs_tile_00w,cs_band_006
    cs_parcel_0gw | 黒瀬の手当て包み | 黒手当て | cs_parcel.23 #497264 #e9ce88 *cat | 19690 | 4 | 浮き桟橋の定番品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=5.08 2x2 parcel=med_rescuebag,md_tk_sand,dr_tk_spring
    cs_parcel_0gx | 水先のかもめ印旅食包み | 水旅食包 | cs_parcel.44 #667776 #96d0d4 *band | 3970 | 3 | 三つの島で持ち回りで作る。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.37 2x1 parcel=fd_t_tea,fd_t_yuzu,med_saline
    cs_parcel_0gy | 霧明けの夜間野営荷 | 霧野営荷 | cs_parcel.61 #546567 #fae59f *ship | 11340 | 4 | 橋のたもとの工員が分けてくれた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.88 3x2 parcel=th_t_pier,cs_hold_007,aux_torch
    cs_parcel_0gz | 長浜の桟橋印荷役包み | 長荷役包 | cs_parcel.79 #546567 #d4e9f7 *arrow | 54570 | 5 | 洗浄班の速応リグ、千鳥の荷役隊腕章、ドックの細長い銃台。拠点で開ける。 | cat=ind kg=2.36 4x2 parcel=rig_t_wash,cs_band_01w,kit_tk_jack
    cs_parcel_0h0 | 名残浦の改造一式 | 名改造一 | cs_parcel.91 #4d7569 #d9d5fe *gear | 14300 | 4 | 海沿いの作業場で仕上げた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.77 2x1 parcel=mag_t_mul_reed,grp_tk_tide,cs_tac_0ff
    cs_parcel_0h1 | 橋守の整備一式 | 橋整備一 | cs_parcel.108 #667776 #d9d5fe *sun | 6740 | 3 | 波をかぶる職場からの注文品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.37 2x2 parcel=cs_blade_00w,cs_tile_019,cs_band_02j
    cs_parcel_0h2 | 夜波の船医の手当て包み | 夜手当て | cs_parcel.20 #927053 #d4e9f7 *tower | 74240 | 5 | 救護艇の連続針、山越えの二頭針、近道の青竹水。拠点で開ける。 | cat=ind kg=0.9 2x2 parcel=med_in_tk_crew,med_in_tk_haul,dr_tk_path
    cs_parcel_0h3 | 潮待ちの旅食包み | 潮旅食包 | cs_parcel.45 #655446 #d9d5fe *moon | 9100 | 3 | 桟橋で拾った品書きにも載っていた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.25 2x1 parcel=food_bento,drink_corn,md_t_reserve
    cs_parcel_0h4 | 深瀬の夜間野営荷 | 深野営荷 | cs_parcel.50 #9c5549 #d9d5fe *ship | 60800 | 5 | 油染みの荷札が古さを語る。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=5.23 4x2 parcel=th_frag_heavy,cs_hold_00o,aux_t_liquid
    cs_parcel_0h5 | 名残浦の荷役包み | 名荷役包 | cs_parcel.64 #6a7180 #f59465 *drop | 71560 | 5 | 鴨撃ちの弾差し、遭難船の捜索眼、油桟橋の継ぎ板。拠点で開ける。 | cat=ind kg=1.78 2x2 parcel=rig_t_duck,aux_t_field,cs_tile_02j
    cs_parcel_0h6 | 砂舟の予備の改造一式 | 砂改造一 | cs_parcel.83 #835245 #79bdf1 *crane | 3570 | 3 | 機関銃の冷却金具、組み立て二脚、下折れの鉄銃床。拠点で開ける。 | cat=ind kg=1.01 2x2 parcel=inr_t_cool,grp_b_light,stk_b_under
    cs_parcel_0h7 | 白湾の整備一式 | 白整備一 | cs_parcel.99 #967f64 #94cbc3 *fish | 7910 | 3 | 故障した船の荷から回収した。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.48 2x1 parcel=cs_blade_022,cs_tile_01w,cs_band_005
    cs_parcel_0h8 | 舟番の船医の手当て包み | 舟手当て | cs_parcel.24 #417573 #fca34e *key | 5970 | 3 | 夜番の腰袋に収まっていた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.94 2x1 parcel=med_triangle,md_tk_cast,fd_t_slim
    cs_parcel_0h9 | 岬風の手製旅食包み | 岬旅食包 | cs_parcel.41 #967f64 #82d3d5 *arrow | 2100 | 2 | レトルトカレー、駅売りの角瓶水、止血パウダー。拠点で開ける。 | cat=ind kg=1 2x1 parcel=food_curry,fd_t_rail,med_styptic
    cs_parcel_0ha | 水先の野営荷 | 水野営荷 | cs_parcel.58 #406498 #82d3d5 *gear | 36250 | 5 | 湾口の夜間信号筒、灰波の弾納め、片耳の送受話器。拠点で開ける。 | cat=ind kg=3.33 3x2 parcel=th_t_bay,cs_hold_01e,aux_boom
    cs_parcel_0hb | 雨宿りの荷役包み | 雨荷役包 | cs_parcel.67 #425262 #e9ce88 *dot | 44780 | 5 | 入江の奥の工場で作られる。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=8.01 4x2 parcel=rig_t_watcher,aux_tk_rust,cs_tile_012
    cs_parcel_0hc | 貝殻の予備の改造一式 | 貝改造一 | cs_parcel.92 #655446 #fae59f *flame | 9590 | 3 | ウミツバメの夜番の替え筒、波頭の板重ね金具、ウミツバメ用の底布弾倉。拠点で開ける。 | cat=ind kg=0.76 2x1 parcel=brl_t_trn_bay,cs_tac_09y,mag_trn_tab
    cs_parcel_0hd | 小舟の朝番の整備一式 | 小整備一 | cs_parcel.105 #353b45 #d4e9f7 *tower | 18940 | 4 | 波打ち際の小さな店で売る。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.97 2x1 parcel=cs_blade_01p,kit_t_swab,cs_band_02c
    cs_parcel_0he | 銀笛の手当て包み | 銀手当て | cs_parcel.18 #5b7374 #96d0d4 *bars | 9430 | 4 | あの夜、波止場に残された一品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.36 2x1 parcel=med_tq_belt,md_tk_spool,fd_t_pearsoda
    cs_parcel_0hf | 砂時計の旅食包み | 砂旅食包 | cs_parcel.47 #6d7b92 #a5d4ad *bird | 4800 | 3 | 出荷の日に大雨が降った。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.67 2x1 parcel=food_hoshigaki,drink_tonic,md_tk_runner
    cs_parcel_0hg | 貝殻の野営荷 | 貝野営荷 | cs_parcel.61 #5b7374 #94cbc3 *note | 41910 | 5 | 積み荷には目印の白い糸が結ばれる。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.6 4x2 parcel=th_decoy_cracker,cs_hold_009,cs_band_020
    cs_parcel_0hh | 橋守の現場用荷役包み | 橋荷役包 | cs_parcel.68 #353b45 #d9d5fe *tri | 120870 | 5 | 封鎖隊のプレートリグ、波間の水中聴音器、油桟橋の継ぎ板。拠点で開ける。 | cat=ind kg=8.98 3x2 parcel=rig_blockade,aux_t_sea,cs_tile_02j
    cs_parcel_0hi | 東浜の満月印改造一式 | 東改造一 | cs_parcel.87 #887158 #fca34e *bars | 29400 | 4 | 沖合の船団から届いた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.79 2x2 parcel=mz_tk_vane,mag_kes_drum,st_holo_wa
    cs_parcel_0hj | 黒瀬の朝番の整備一式 | 黒整備一 | cs_parcel.101 #88764a #e9ce88 *dot | 44070 | 5 | 浮き桟橋の定番品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.19 2x1 parcel=cs_blade_01t,cs_tile_007,cs_band_00d
    cs_parcel_0hk | 小潮の手当て包み | 小手当て | cs_parcel.22 #596985 #96d0d4 *hex | 9070 | 3 | 温布入り救急かばん、弁当屋の油紙包帯、番茶の茶筒。拠点で開ける。 | cat=ind kg=1.14 2x1 parcel=md_t_warm,md_tk_hatch,drink_bancha
    cs_parcel_0hl | 千鳥の旅食包み | 千旅食包 | cs_parcel.44 #a98557 #e9ce88 *fish | 29790 | 5 | 時化で遅れていた荷の一つ。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.39 2x2 parcel=fd_t_bonito,dr_tk_woody,md_t_ribbon
    cs_parcel_0hm | 底引きの夜間野営荷 | 底野営荷 | cs_parcel.55 #997050 #94cbc3 *star4 | 27820 | 4 | 渡りの船が浜へ残した。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.75 4x2 parcel=th_t_tail,cs_hold_01w,cs_band_035
    cs_parcel_0hn | 鯨骨の荷役包み | 鯨荷役包 | cs_parcel.66 #546567 #79bdf1 *key | 23210 | 4 | 大橋の下の売店が取り寄せた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.86 3x2 parcel=rig_t_deck,cs_band_02g,cs_tile_01d
    cs_parcel_0ho | 銀笛の予備の改造一式 | 銀改造一 | cs_parcel.81 #655446 #eae5ba *sun | 6660 | 3 | 浜影の二股金具、ヴァルチャー用の矢印弾倉、海笛の補正器。拠点で開ける。 | cat=ind kg=0.75 2x1 parcel=cs_tac_0cy,mag_vul_loop,mz_t_flute
    cs_parcel_0hp | 残月の整備一式 | 残整備一 | cs_parcel.101 #657348 #79bdf1 *key | 15000 | 4 | 出港前の船へ運ぶはずの品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=2.7 2x1 parcel=cs_blade_01r,tool_gun_case,cs_band_001
    cs_parcel_0hq | 残月の手当て包み | 残手当て | cs_parcel.28 #935632 #94cbc3 *quarter | 25090 | 4 | 出港前の船へ運ぶはずの品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.73 2x1 parcel=med_ifak,med_in_tk_float,fd_t_tin
    cs_parcel_0hr | 黒瀬の手製旅食包み | 黒旅食包 | cs_parcel.39 #717667 #eb886b *star4 | 1230 | 2 | 波止の切り落とし弁当、鉄味のわき水、滅菌ガーゼ。拠点で開ける。 | cat=ind kg=0.91 2x1 parcel=fd_tk_edge,dr_tk_iron,med_gauze
    cs_parcel_0hs | 夕貝の帆柱印野営荷 | 夕野営荷 | cs_parcel.50 #655446 #e5ae59 *eye | 15660 | 4 | 造船台の煙打ち、波頭の防具箱、工場の耳当て。拠点で開ける。 | cat=ind kg=4.12 4x2 parcel=cs_cast_006,cs_hold_00z,aux_earmuff
    cs_parcel_0ht | 港外の荷役包み | 港荷役包 | cs_parcel.75 #6e627d #79bdf1 *leaf | 9240 | 3 | 川を下って浜へ届く。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=0.91 2x2 parcel=rig_t_salt,aux_tk_look,cs_tile_00p
    cs_parcel_0hu | 東浜の改造一式 | 東改造一 | cs_parcel.92 #685b65 #fca34e *star4 | 9490 | 3 | ウミウの荷札付き弾倉、夜光の照門と照星、ウミウの水路の防錆筒。拠点で開ける。 | cat=ind kg=0.9 2x2 parcel=mag_t_cor_bay,st_iron_yako,brl_t_cor_bay
    cs_parcel_0hv | 油桟橋の朝番の整備一式 | 油整備一 | cs_parcel.97 #835245 #deadaf *helm | 11120 | 4 | 藻浜の潮かき、明け浜の当て板、沖針の捜索員腕章。拠点で開ける。 | cat=ind kg=1.84 2x2 parcel=cs_blade_006,cs_tile_013,cs_band_031
    cs_parcel_0hw | 片帆の手当て包み | 片手当て | cs_parcel.17 #60738a #e5ae59 *flame | 9040 | 3 | 手縫いの救急袋、船医の薬箱、雨音のひと口水。拠点で開ける。 | cat=ind kg=1.61 2x1 parcel=med_homebag,med_shipbox,dr_tk_sound
    cs_parcel_0hx | 藻浜の手製旅食包み | 藻旅食包 | cs_parcel.34 #417573 #deadaf *hex | 9390 | 4 | 仕込み味噌の桶、魔法瓶のあら汁、アドレナリン注射。拠点で開ける。 | cat=ind kg=3.16 2x2 parcel=food_miso,drink_misosoup,adrenaline
    cs_parcel_0hy | 検潮の夜間野営荷 | 検野営荷 | cs_parcel.52 #596985 #a5d4ad *star | 22240 | 4 | 織潮の煙打ち、夜波の救急包み、網倉の荷役隊腕章。拠点で開ける。 | cat=ind kg=4.41 3x2 parcel=cs_cast_00i,cs_hold_00t,cs_band_029
    cs_parcel_0hz | 舟番の荷役包み | 舟荷役包 | cs_parcel.69 #425262 #c1e4be *key | 11840 | 4 | 夜番の腰袋に収まっていた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.87 3x2 parcel=rig_t_bat,aux_t_mask,cs_tile_02n
    cs_parcel_0i0 | 帆綱の予備の改造一式 | 帆改造一 | cs_parcel.88 #667776 #e9ce88 *crane | 25400 | 4 | カワズの漁網の引き輪弾倉、太陽電池サイト「陽だまり」、拳銃の競技撃発一式。拠点で開ける。 | cat=ind kg=0.29 2x1 parcel=mag_t_kwz_reed,st_dot_hidamari,inr_pis_match
    cs_parcel_0i1 | 片帆の波頭印整備一式 | 片整備一 | cs_parcel.108 #717667 #e5ae59 *bolt | 21120 | 4 | 岬風の割り棒、黒瀬の当て板、片帆の休憩番腕章。拠点で開ける。 | cat=ind kg=1.87 2x1 parcel=cs_blade_01h,cs_tile_00l,cs_band_001
    cs_parcel_0i2 | 雨宿りの手当て包み | 雨手当て | cs_parcel.24 #425262 #fae59f *maple | 16760 | 4 | 入江の奥の工場で作られる。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=4.05 2x2 parcel=med_tq_tube,med_rescuebag,dr_tk_iron
    cs_parcel_0i3 | 名残浦の旅食包み | 名旅食包 | cs_parcel.38 #4d7569 #e5ae59 *flame | 14340 | 5 | 海沿いの作業場で仕上げた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.31 2x2 parcel=fd_tk_sea,drink_thermos,md_t_foam
    cs_parcel_0i4 | 白湾の野営荷 | 白野営荷 | cs_parcel.50 #477476 #deadaf *tower | 18720 | 4 | 故障した船の荷から回収した。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.65 4x2 parcel=th_tk_tile,cs_hold_01y,aux_dustcup
    cs_parcel_0i5 | 白湾の波紋印荷役包み | 白荷役包 | cs_parcel.70 #477476 #eb886b *paw | 16480 | 4 | 故障した船の荷から回収した。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=3.12 3x2 parcel=rig_diver,cs_band_004,cs_tile_02d
    cs_parcel_0i6 | 夕映の改造一式 | 夕改造一 | cs_parcel.87 #88764a #c1e4be *band | 15920 | 4 | ミズナギの星打ち銃身、水目桜の握把、寸詰まりのゴム銃床。拠点で開ける。 | cat=ind kg=1.6 2x2 parcel=brl_she_stipple,grp_t_grain,stk_a_stub
    cs_parcel_0i7 | 飛沫の整備一式 | 飛整備一 | cs_parcel.102 #685b65 #94cbc3 *arrow | 19890 | 4 | 旧い型を直して作った。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.24 2x1 parcel=cs_blade_01o,cs_tile_01m,cs_band_00c
    cs_parcel_0i8 | 白湾の手当て包み | 白手当て | cs_parcel.26 #477476 #94cbc3 *mount | 22420 | 4 | 故障した船の荷から回収した。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=4.4 2x2 parcel=med_doctorbag,med_school,dr_tk_bean
    cs_parcel_0i9 | 砂時計の手製旅食包み | 砂旅食包 | cs_parcel.32 #7c5853 #f59465 *bird | 3700 | 3 | 白い貝がゆ、滋養強壮ドリンク、潮目の救急綿。拠点で開ける。 | cat=ind kg=0.56 2x1 parcel=fd_tk_milk,drink_tonic,md_t_salt
    cs_parcel_0ia | 飛沫の野営荷 | 飛野営荷 | cs_parcel.57 #6d7b92 #94cbc3 *note | 36060 | 5 | 空き缶の手製弾、潮待ちの胴巻き入れ、西堤の乗組員腕章。拠点で開ける。 | cat=ind kg=2.5 4x2 parcel=th_frag_tin,cs_hold_03j,cs_band_012
    cs_parcel_0ib | 潮待ちの満月印荷役包み | 潮荷役包 | cs_parcel.67 #887158 #fca34e *hex | 16170 | 4 | 鴨撃ちの弾差し、貝殻の退避係腕章、雲間の重ね板。拠点で開ける。 | cat=ind kg=1.57 2x2 parcel=rig_t_duck,cs_band_036,cs_tile_002
    cs_parcel_0ic | 浮き橋の予備の改造一式 | 浮改造一 | cs_parcel.92 #477392 #c1e4be *mount | 34480 | 5 | 小島の工場の最後の出荷品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=2.41 2x2 parcel=inr_tk_potter,stk_b_tube,mag_tk_reel
    cs_parcel_0id | 東浜の雨粒印整備一式 | 東整備一 | cs_parcel.96 #655446 #fca34e *hex | 15660 | 4 | 岩戸の魚包丁、雲間の重ね板、南岸の投索手腕章。拠点で開ける。 | cat=ind kg=1.64 2x1 parcel=cs_blade_022,cs_tile_002,cs_band_00d
    cs_parcel_0ie | 油桟橋の船医の手当て包み | 油手当て | cs_parcel.31 #835245 #d4e9f7 *wave | 21030 | 4 | 月に一便の小船で届く。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.95 2x1 parcel=md_tk_cradle,med_saline,fd_t_shiso
    cs_parcel_0if | 雨宿りの舟影印旅食包み | 雨旅食包 | cs_parcel.47 #417573 #94cbc3 *crown | 32700 | 5 | 入江の奥の工場で作られる。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=3 2x2 parcel=food_umeboshi,dr_tk_syrup,md_t_ribbon
    cs_parcel_0ig | 橋守の野営荷 | 橋野営荷 | cs_parcel.62 #7c5853 #d9d5fe *wave | 20860 | 4 | 波をかぶる職場からの注文品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.79 3x2 parcel=th_tk_sunset,cs_hold_007,cs_band_01a
    cs_parcel_0ih | 西堤の現場用荷役包み | 西荷役包 | cs_parcel.78 #835245 #e5ae59 *band | 43610 | 5 | 汽笛係の響き着、傾いた集音片、浮き橋の重ね板。拠点で開ける。 | cat=ind kg=3.06 3x2 parcel=rig_tk_call,aux_t_ear,cs_tile_01w
    cs_parcel_0ii | 黒瀬の改造一式 | 黒改造一 | cs_parcel.88 #497264 #a5d4ad *wave | 9440 | 3 | ペンキ缶の消音器、猟小屋の角付き台、ウミウの草分け口。拠点で開ける。 | cat=ind kg=2.15 2x2 parcel=mz_g_paint,stk_tk_horn,brl_tk_grass
    cs_parcel_0ij | 白湾の朝番の整備一式 | 白整備一 | cs_parcel.110 #465c67 #e9ce88 *helm | 5100 | 3 | 霧明けの割り棒、織潮の替え板、潮待ちの給水係腕章。拠点で開ける。 | cat=ind kg=1.37 2x2 parcel=cs_blade_028,cs_tile_026,cs_band_02d
    cs_parcel_0ik | 塩樽の手当て包み | 塩手当て | cs_parcel.18 #5b7374 #c1e4be *key | 9410 | 3 | 長旅の末に浜へ届いた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.65 2x1 parcel=med_tq_tube,md_t_lift,fd_t_jasmine
    cs_parcel_0il | 浜影の旅食包み | 浜旅食包 | cs_parcel.34 #784b43 #94cbc3 *key | 3840 | 3 | ごま塩おむすび、抹茶と麦の二層飲料、給水車の洗い桶。拠点で開ける。 | cat=ind kg=1 2x1 parcel=fd_t_boat,fd_t_matcha,md_tk_wash
    cs_parcel_0im | 朝凪の夜間野営荷 | 朝野営荷 | cs_parcel.49 #596985 #a5d4ad *maple | 14490 | 4 | 潮が引いた時だけ開く工房から来た。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.21 4x2 parcel=cs_cast_00c,cs_hold_02h,cs_band_00m
    cs_parcel_0in | 小潮の現場用荷役包み | 小荷役包 | cs_parcel.68 #596985 #e5ae59 *key | 42900 | 5 | 貝商いのすべり箱、厚層の精密保護眼鏡、片帆の綿入り板。拠点で開ける。 | cat=ind kg=2.08 2x2 parcel=rig_tk_slide,aux_t_press,cs_tile_02b
    cs_parcel_0io | 小舟の改造一式 | 小改造一 | cs_parcel.88 #717667 #e9ce88 *flame | 29530 | 4 | 波打ち際の小さな店で売る。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.55 2x1 parcel=grp_t_cut,st_t_scar,stk_t_wire
    cs_parcel_0ip | 雨宿りの整備一式 | 雨整備一 | cs_parcel.97 #546551 #d4e9f7 *flower | 13370 | 4 | 入江の奥の工場で作られる。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.7 2x2 parcel=cs_blade_00c,tool_gun_parts,cs_band_024
    cs_parcel_0iq | 水先の船医の手当て包み | 水手当て | cs_parcel.21 #7c5853 #d9d5fe *cat | 52590 | 5 | 巡回看護の携行鞄、救急船の外科鞄、汐尾の番茶袋。拠点で開ける。 | cat=ind kg=3.89 3x2 parcel=med_rollkit,md_t_bay,dr_tk_tea
    cs_parcel_0ir | 夕映の旅食包み | 夕旅食包 | cs_parcel.34 #425262 #e5ae59 *bars | 7290 | 3 | 引き揚げ船の整備班に好まれた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.91 2x1 parcel=food_cupudon,dr_tk_cast,md_tk_wick
    cs_parcel_0is | 岩戸の夜間野営荷 | 岩野営荷 | cs_parcel.53 #7c5853 #f59465 *shield | 13630 | 4 | 底引きの音寄せ筒、橋守の弾納め、底引きの休憩番腕章。拠点で開ける。 | cat=ind kg=3.57 4x2 parcel=cs_cast_00z,cs_hold_03e,cs_band_00e
    cs_parcel_0it | 南岸のつぼみ印荷役包み | 南荷役包 | cs_parcel.72 #88764a #82d3d5 *gear | 38410 | 5 | けが人運びの胴ひも、山鳥追いの風通し、甲板班の張り直し台。拠点で開ける。 | cat=ind kg=2.04 3x2 parcel=rig_tk_pull,aux_tk_haze,kit_tk_guard
    cs_parcel_0iu | 千鳥の予備の改造一式 | 千改造一 | cs_parcel.84 #60738a #deadaf *bars | 81300 | 5 | 名工の調整部品一式、ウミウの水路の防錆筒、ウミウ用の大円盤弾倉。拠点で開ける。 | cat=ind kg=2.26 2x2 parcel=inr_master,brl_t_cor_bay,mag_cor_drum
    cs_parcel_0iv | 沖針の朝番の整備一式 | 沖整備一 | cs_parcel.104 #346b77 #eae5ba *wave | 13010 | 4 | 見本市でひときわ目を引いた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.47 2x2 parcel=cs_blade_00u,cs_tile_01t,cs_band_010
    cs_parcel_0iw | 黒瀬の船医の手当て包み | 黒手当て | cs_parcel.24 #997050 #a5d4ad *quarter | 17640 | 4 | 船医の開き台、外科キット、船待ちのミルク珈琲。拠点で開ける。 | cat=ind kg=1.65 2x1 parcel=md_tk_swing,surgkit,fd_t_milk
    cs_parcel_0ix | 南岸の手製旅食包み | 南旅食包 | cs_parcel.39 #997050 #eae5ba *quarter | 5890 | 3 | 救命筏の固形食、節の内のくず湯、夜勤の鎮痛シート。拠点で開ける。 | cat=ind kg=0.93 2x1 parcel=food_raft,dr_tk_armor,md_t_ginger
    cs_parcel_0iy | 夜波の野営荷 | 夜野営荷 | cs_parcel.63 #9c5549 #e9ce88 *hex | 62890 | 5 | 桟橋の朝市に並ぶ品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=5.1 3x2 parcel=cs_cast_00t,cs_hold_01a,aux_t_field
    cs_parcel_0iz | 潮輪の雨粒印荷役包み | 潮荷役包 | cs_parcel.66 #667776 #fca34e *dot | 17770 | 4 | 大石投げの長差し、傷当ての霧よけ布、底引きの段差板。拠点で開ける。 | cat=ind kg=2.19 3x2 parcel=rig_tk_lob,aux_tk_band,cs_tile_01m
    cs_parcel_0j0 | 片帆の予備の改造一式 | 片改造一 | cs_parcel.91 #997050 #eae5ba *arrow | 3790 | 3 | 船の道具部屋で手入れされていた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.24 2x1 parcel=grp_h_alloy,mag_tk_tag,st_t_notch
    cs_parcel_0j1 | 砂時計の朝番の整備一式 | 砂整備一 | cs_parcel.110 #685b65 #eae5ba *drop | 16270 | 4 | 出荷の日に大雨が降った。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.98 2x2 parcel=cs_blade_01w,cs_tile_016,cs_band_023
    cs_parcel_0j2 | 沖針の手当て包み | 沖手当て | cs_parcel.21 #346b77 #e5ae59 *mount | 30960 | 5 | 巡回船の連結具、綱渡りの鎮痛筒、登り口の六節水。拠点で開ける。 | cat=ind kg=3.06 2x2 parcel=md_tk_joint,med_in_tk_scab,dr_tk_spring
    cs_parcel_0j3 | 白湾の手製旅食包み | 白旅食包 | cs_parcel.41 #477476 #d4e9f7 *ship | 6010 | 3 | 故障した船の荷から回収した。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.57 2x2 parcel=food_hoshiimo,dr_tk_cast,md_tk_brace
    cs_parcel_0j4 | 底引きの野営荷 | 底野営荷 | cs_parcel.51 #88764a #fca34e *gear | 36210 | 5 | 造船台の煙打ち、藍島のねじ棚、夜波の荷役隊腕章。拠点で開ける。 | cat=ind kg=2.74 3x2 parcel=cs_cast_006,cs_hold_03s,cs_band_00t
    cs_parcel_0j5 | 浜影の現場用荷役包み | 浜荷役包 | cs_parcel.72 #784b43 #a5d4ad *anchor | 54020 | 5 | 船台の職人が選んだ。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.18 4x2 parcel=rig_t_bay,aux_t_pipe,cs_tile_02w
    cs_parcel_0j6 | 織潮の改造一式 | 織改造一 | cs_parcel.92 #997050 #e5ae59 *helm | 28210 | 4 | 古い作業日誌の図案を起こした。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.17 2x2 parcel=st_tk_weft,stk_d_trap,inr_sg_knob
    cs_parcel_0j7 | 灰波の朝番の整備一式 | 灰整備一 | cs_parcel.104 #417573 #d4e9f7 *maple | 10000 | 3 | 夕映の綱切り、舟番の重ね板、黒瀬の手当番腕章。拠点で開ける。 | cat=ind kg=1.08 2x1 parcel=cs_blade_021,cs_tile_02k,cs_band_02h
    cs_parcel_0j8 | 岩戸の船医の手当て包み | 岩手当て | cs_parcel.17 #6d7b92 #e5ae59 *hex | 60750 | 5 | 救命いかだの手当て箱、全身外傷パック、ばら麦の湯割り。拠点で開ける。 | cat=ind kg=5.13 3x2 parcel=md_t_raft,med_trauma,dr_tk_barley
    cs_parcel_0j9 | 黒瀬の舟影印旅食包み | 黒旅食包 | cs_parcel.36 #784b43 #eae5ba *ship | 8880 | 4 | 岬の蜂蜜、滋養強壮ドリンク、アドレナリン注射。拠点で開ける。 | cat=ind kg=0.66 2x1 parcel=food_honey,drink_tonic,adrenaline
    cs_parcel_0ja | 渡り瀬の夜間野営荷 | 渡野営荷 | cs_parcel.57 #935632 #eae5ba *paw | 119450 | 5 | 黒崎の重破片弾、潮待ちの鉢かご、満潮の全頭面。拠点で開ける。 | cat=ind kg=4.97 3x2 parcel=th_frag_heavy,cs_hold_020,aux_tk_flow
    cs_parcel_0jb | 藻浜の現場用荷役包み | 藻荷役包 | cs_parcel.79 #7e7261 #deadaf *hex | 91190 | 5 | 渡し舟で島から届く。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.54 3x2 parcel=rig_tk_swab,aux_bino,cs_tile_00x
    cs_parcel_0jc | 浜影の改造一式 | 浜改造一 | cs_parcel.80 #497264 #eb886b *hex | 36830 | 5 | 船台の職人が選んだ。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=2.29 2x2 parcel=st_th_koba,brl_t_cor_bay,mz_g_yozuri
    cs_parcel_0jd | 長浜の朝番の整備一式 | 長整備一 | cs_parcel.98 #9c5549 #deadaf *tower | 17240 | 4 | 鯨骨の潮かき、沖針の重ね板、舟渡しの荷役隊腕章。拠点で開ける。 | cat=ind kg=0.81 2x1 parcel=cs_blade_016,cs_tile_01q,cs_band_003
    cs_parcel_0je | 灰波の船医の手当て包み | 灰手当て | cs_parcel.25 #657348 #94cbc3 *key | 19620 | 4 | 砂走りの止血針、砂丘の練り薬、常温保存の牛乳。拠点で開ける。 | cat=ind kg=0.98 2x1 parcel=med_in_tk_drift,md_tk_sand,drink_milk
    cs_parcel_0jf | 雨宿りの手製旅食包み | 雨旅食包 | cs_parcel.41 #88764a #d4e9f7 *ring | 8350 | 3 | 生姜の黒羊羹、山際の冷やし緑茶、水揚げの力針。拠点で開ける。 | cat=ind kg=1.27 2x1 parcel=fd_t_ginger,fd_t_leaf,med_in_tk_load
    cs_parcel_0jg | 砂舟の夜間野営荷 | 砂野営荷 | cs_parcel.51 #835245 #94cbc3 *cat | 23310 | 4 | 倉の床板の下から出てきた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2 3x2 parcel=cs_cast_00r,cs_hold_005,cs_band_02u
    cs_parcel_0jh | 浜影の荷役包み | 浜荷役包 | cs_parcel.67 #997050 #e9ce88 *bars | 5560 | 3 | はね橋の返し帯、夜波の炊事番腕章、雲間の綿入り板。拠点で開ける。 | cat=ind kg=1.56 2x2 parcel=rig_tk_snap,cs_band_01o,cs_tile_02h
    cs_parcel_0ji | 夜波の予備の改造一式 | 夜改造一 | cs_parcel.90 #927053 #fae59f *gear | 61200 | 5 | 桟橋の朝市に並ぶ品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.46 2x2 parcel=mag_cor_loop,grp_tk_keel,stk_d_trap
    cs_parcel_0jj | 水脈の帆柱印整備一式 | 水整備一 | cs_parcel.106 #477392 #fae59f *quarter | 47640 | 5 | 帆綱の魚包丁、船団付きの銃工箱、霧明けの救護班腕章。拠点で開ける。 | cat=ind kg=1.83 2x2 parcel=cs_blade_00b,kit_tk_chest,cs_band_00m
    cs_parcel_0jk | 小舟の舟影印手当て包み | 小手当て | cs_parcel.21 #717667 #94cbc3 *flame | 77550 | 5 | 帆柱の止血ひも、浜の厚皮軟膏、灯台坂の登坂飲料。拠点で開ける。 | cat=ind kg=1.44 2x1 parcel=md_t_clamp,md_tk_turtle,fd_t_walk
    cs_parcel_0jl | 西堤の旅食包み | 西旅食包 | cs_parcel.46 #406498 #a5d4ad *mount | 3150 | 3 | 船具屋の棚に長く置かれていた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.07 2x1 parcel=fd_tk_pick,dr_tk_leaf,bandage
    cs_parcel_0jm | 南岸の夜間野営荷 | 南野営荷 | cs_parcel.61 #88764a #82d3d5 *moon | 28360 | 4 | 荷札には入港の印が二つ。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.2 3x2 parcel=cs_cast_00s,cs_hold_017,cs_band_02m
    cs_parcel_0jn | 沖針の現場用荷役包み | 沖荷役包 | cs_parcel.64 #655446 #a5d4ad *drop | 57330 | 5 | タンク守の重リグ、水車の救護班腕章、潮見の装甲補修箱。拠点で開ける。 | cat=ind kg=11.33 4x2 parcel=rig_tankguard,cs_band_02s,kit_t_chest
    cs_parcel_0jo | 雲間の予備の改造一式 | 雲改造一 | cs_parcel.80 #406498 #fae59f *flower | 10760 | 4 | その昔、灯台行きの船に積まれた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.31 2x2 parcel=grp_b_heavy,stk_t_brush,cs_tac_0ny
    cs_parcel_0jp | 織潮の朝番の整備一式 | 織整備一 | cs_parcel.103 #997050 #c1e4be *flower | 23060 | 4 | 古い作業日誌の図案を起こした。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.34 2x2 parcel=cs_blade_018,kit_tk_guard,cs_band_02d
    cs_parcel_0jq | 網倉の船医の手当て包み | 網手当て | cs_parcel.28 #935632 #eae5ba *dot | 33270 | 5 | 骨接着キット、巡回船の連結具、赤しその炭酸水。拠点で開ける。 | cat=ind kg=2.16 2x2 parcel=med_boneglue,md_tk_joint,fd_t_shiso
    cs_parcel_0jr | 丸石の手製旅食包み | 丸旅食包 | cs_parcel.47 #4d7569 #79bdf1 *tri | 2420 | 2 | たまごの耳付きパン、引き継ぎの湯茶、巻き手の力粒。拠点で開ける。 | cat=ind kg=0.65 2x1 parcel=fd_t_toast,dr_tk_leaf,md_tk_winch
    cs_parcel_0js | 明け浜の夜間野営荷 | 明野営荷 | cs_parcel.60 #546567 #d9d5fe *crown | 14030 | 4 | 浜影の閃光筒、波頭の防具箱、舟大工の線引き筒。拠点で開ける。 | cat=ind kg=4.29 4x2 parcel=cs_cast_00o,cs_hold_00z,aux_tk_sight
    cs_parcel_0jt | 岬風の三日月印荷役包み | 岬荷役包 | cs_parcel.79 #6e627d #e5ae59 *mount | 5350 | 3 | はね橋の返し帯、貝殻の風待ち腕章、黒瀬の綿入り板。拠点で開ける。 | cat=ind kg=1.46 2x2 parcel=rig_tk_snap,cs_band_01z,cs_tile_00b
    cs_parcel_0ju | 渡り瀬の雨粒印改造一式 | 渡改造一 | cs_parcel.90 #596985 #79bdf1 *drop | 7620 | 3 | 操舵輪の照門、トビウオのすだれ弾倉、港電車のつり輪形。拠点で開ける。 | cat=ind kg=0.75 2x2 parcel=st_t_circle,mag_t_tob_reed,stk_tk_bend
    cs_parcel_0jv | 貝殻の整備一式 | 貝整備一 | cs_parcel.105 #4d7569 #fca34e *bird | 20350 | 4 | 塩樽の割り棒、片帆の綿入り板、飛沫の風待ち腕章。拠点で開ける。 | cat=ind kg=1.85 2x1 parcel=cs_blade_01q,cs_tile_02b,cs_band_02p
    cs_parcel_0jw | 塩樽の船医の手当て包み | 塩手当て | cs_parcel.16 #5b7374 #96d0d4 *hex | 12340 | 4 | 船医の開き台、救急キット、潜水班の吸い口水筒。拠点で開ける。 | cat=ind kg=1.42 2x1 parcel=md_tk_swing,medkit,fd_t_dive
    cs_parcel_0jx | 水鏡の旅食包み | 水旅食包 | cs_parcel.35 #927053 #79bdf1 *shield | 2650 | 2 | 塩大福、給水車の予備水、抗菌軟膏。拠点で開ける。 | cat=ind kg=1.99 2x1 parcel=food_daifuku,fd_t_tower,med_ointment
    cs_parcel_0jy | 浮き橋の夜間野営荷 | 浮野営荷 | cs_parcel.58 #353b45 #deadaf *bird | 33510 | 5 | 燃料缶の投げ火、水鏡の鉢かご、織潮の記録手腕章。拠点で開ける。 | cat=ind kg=3.66 3x2 parcel=th_fire_can,cs_hold_02o,cs_band_00f
    cs_parcel_0jz | 緑湾の現場用荷役包み | 緑荷役包 | cs_parcel.70 #477476 #fca34e *sun | 21840 | 4 | 窯出しの止血胴、渡し口の夜見窓、舟番の綿入り板。拠点で開ける。 | cat=ind kg=4.95 4x2 parcel=rig_tk_brick,aux_tk_watch,cs_tile_00h
    cs_parcel_0k0 | 夕貝の予備の改造一式 | 夕改造一 | cs_parcel.88 #927053 #d9d5fe *bars | 6890 | 3 | 石段の丸石握り、赤棒の拳銃照準具、カワズ用の薄型弾倉。拠点で開ける。 | cat=ind kg=0.34 2x1 parcel=grp_tk_stone,st_h_akabo,mag_kwz_std
    cs_parcel_0k1 | 水鏡の朝番の整備一式 | 水整備一 | cs_parcel.96 #346b77 #f59465 *note | 13470 | 4 | 北向きの工房で一つずつ仕上げる。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.74 2x2 parcel=cs_blade_023,cs_tile_00e,cs_band_02w
    cs_parcel_0k2 | 潮輪の船医の手当て包み | 潮手当て | cs_parcel.18 #60738a #fca34e *flower | 9270 | 3 | 皮膚縫合器、風穴の冷やし膏、折りたたみ水袋。拠点で開ける。 | cat=ind kg=2 2x1 parcel=med_stapler,md_tk_cool,drink_bag
    cs_parcel_0k3 | 雨宿りの旅食包み | 雨旅食包 | cs_parcel.44 #88764a #e9ce88 *maple | 12330 | 4 | ぶどうゼリー飲料、天然水のボトル、海藻の対霧錠。拠点で開ける。 | cat=ind kg=0.95 2x1 parcel=food_jelly,drink_water,md_tk_kelp
    cs_parcel_0k4 | 雨宿りの野営荷 | 雨野営荷 | cs_parcel.57 #88764a #94cbc3 *paw | 26880 | 4 | 長浜の合図筒、小舟の救急包み、洞穴の暗所用双眼鏡。拠点で開ける。 | cat=ind kg=2.2 3x2 parcel=cs_cast_005,cs_hold_005,aux_t_cave
    cs_parcel_0k5 | 南岸の荷役包み | 南荷役包 | cs_parcel.68 #997050 #82d3d5 *snow | 52840 | 5 | 汽笛係の響き着、白湾の休憩番腕章、検潮の段差板。拠点で開ける。 | cat=ind kg=3.18 3x2 parcel=rig_tk_call,cs_band_014,cs_tile_02s
    cs_parcel_0k6 | 小潮の改造一式 | 小改造一 | cs_parcel.83 #465c67 #d9d5fe *drop | 88440 | 5 | 運び手は渡し賃をこれで払った。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.66 2x1 parcel=brl_t_gul_reed,cs_tac_0rb,inr_tk_chalk
    cs_parcel_0k7 | 渡り瀬の朝番の整備一式 | 渡整備一 | cs_parcel.107 #5a704e #82d3d5 *anchor | 41310 | 5 | 箱に出荷の日だけを打った。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.25 2x2 parcel=cs_blade_01g,cs_tile_004,cs_band_01u
    cs_parcel_0k8 | 橋守の手当て包み | 橋手当て | cs_parcel.18 #667776 #e5ae59 *moon | 19690 | 4 | 波をかぶる職場からの注文品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=3 3x2 parcel=md_tk_rotor,md_t_lift,fd_t_glass
    cs_parcel_0k9 | 砂舟の旅食包み | 砂旅食包 | cs_parcel.44 #6d7b92 #94cbc3 *hex | 2370 | 2 | 倉の床板の下から出てきた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=fd_t_stew,fd_t_dive,bandage
    cs_parcel_0ka | 小舟の夜間野営荷 | 小野営荷 | cs_parcel.58 #717667 #eb886b *bird | 18520 | 4 | 沖針の合図筒、西堤の投具かご、橙色の広角ゴーグル。拠点で開ける。 | cat=ind kg=3.03 3x2 parcel=cs_cast_00t,cs_hold_03r,aux_ski
    cs_parcel_0kb | 白湾の荷役包み | 白荷役包 | cs_parcel.77 #546567 #e9ce88 *crane | 22910 | 4 | 沿岸航路の細帯、帆綱の炊事番腕章、浜影の重ね板。拠点で開ける。 | cat=ind kg=1.07 4x2 parcel=rig_t_skiff,cs_band_00y,cs_tile_02w
    cs_parcel_0kc | 藍島の改造一式 | 藍改造一 | cs_parcel.87 #9c5549 #a5d4ad *star4 | 24640 | 4 | 代金は港を出た時に払う約束だった。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.89 2x1 parcel=st_tk_heel,cs_tac_003,grp_tk_beam
    cs_parcel_0kd | 漁り火の整備一式 | 漁整備一 | cs_parcel.104 #9c5549 #eb886b *eye | 16890 | 4 | 埠頭の修理会に出た品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.6 2x2 parcel=cs_blade_00h,cs_tile_028,cs_band_01p
    cs_parcel_0ke | 港外の手当て包み | 港手当て | cs_parcel.26 #477476 #79bdf1 *drop | 20670 | 4 | 川を下って浜へ届く。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.46 2x1 parcel=med_boneglue,med_ifak_guard,dr_tk_line
    cs_parcel_0kf | 漁り火の旅食包み | 漁旅食包 | cs_parcel.39 #346b77 #eb886b *gear | 7740 | 4 | 埠頭の修理会に出た品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.84 2x1 parcel=fd_tk_lungs,drink_milk,md_tk_silk
    cs_parcel_0kg | 水鏡の夜間野営荷 | 水野営荷 | cs_parcel.50 #927053 #f59465 *cat | 86700 | 5 | 北向きの工房で一つずつ仕上げる。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.68 4x2 parcel=cs_cast_00u,cs_hold_030,aux_t_field
    cs_parcel_0kh | 塩樽の荷役包み | 塩荷役包 | cs_parcel.70 #927053 #d9d5fe *eye | 4390 | 3 | 長旅の末に浜へ届いた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.07 2x2 parcel=rig_fisher,aux_t_cone,cs_tile_018
    cs_parcel_0ki | 藻浜の改造一式 | 藻改造一 | cs_parcel.95 #425262 #fae59f *key | 28380 | 4 | 渡し舟で島から届く。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.22 2x2 parcel=mz_l_okitei,grp_w_cord,inr_t_drum
    cs_parcel_0kj | 明け浜の朝番の整備一式 | 明整備一 | cs_parcel.96 #546567 #fae59f *gear | 12820 | 4 | 船から船へと渡り歩いた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.32 2x1 parcel=cs_blade_029,kit_t_dove,cs_band_01x
    cs_parcel_0kk | 鯨骨の船医の手当て包み | 鯨手当て | cs_parcel.18 #346b77 #eb886b *dot | 5500 | 3 | 沿岸用の傷当て、速硬ギプス包帯、甘い米こうじ飲料。拠点で開ける。 | cat=ind kg=0.67 2x1 parcel=md_t_seal,med_cast,fd_t_palm
    cs_parcel_0kl | 帆綱の旅食包み | 帆旅食包 | cs_parcel.38 #667776 #e9ce88 *bars | 2530 | 2 | 保管箱には小さな潮だまりの跡。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.05 2x2 parcel=fd_t_sand,dr_tk_miso,md_tk_toe
    cs_parcel_0km | 検潮の砂州印野営荷 | 検野営荷 | cs_parcel.63 #657348 #eb886b *snow | 15430 | 4 | 火の尾の遠投筒、漁り火の工具棚、白湾の給水係腕章。拠点で開ける。 | cat=ind kg=4.11 3x2 parcel=th_t_tail,cs_hold_00i,cs_band_00x
    cs_parcel_0kn | 千鳥の荷役包み | 千荷役包 | cs_parcel.71 #60738a #d4e9f7 *arrow | 30910 | 5 | 時化で遅れていた荷の一つ。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.04 3x2 parcel=rig_t_wire,aux_t_alarm,kit_tk_belt
    cs_parcel_0ko | 岩戸の予備の改造一式 | 岩改造一 | cs_parcel.86 #406498 #e5ae59 *arrow | 18360 | 4 | 広がる脚の前握り、ウミツバメ用の長弾倉、船倉番の木銃床。拠点で開ける。 | cat=ind kg=1.25 2x2 parcel=grp_t_fan,mag_trn_long,stk_e_ship
    cs_parcel_0kp | 塩樽の朝番の整備一式 | 塩整備一 | cs_parcel.101 #655446 #fae59f *tri | 6000 | 3 | 潮待ちの魚包丁、葦の洗い具、雲間の捜索員腕章。拠点で開ける。 | cat=ind kg=1.28 2x2 parcel=cs_blade_01k,kit_t_reed,cs_band_01y
    cs_parcel_0kq | 織潮の潮位印手当て包み | 織手当て | cs_parcel.31 #546551 #d9d5fe *shield | 9790 | 4 | 埠頭の手当て袋、巻き上げ式救急帯、雨受けの丸やかん。拠点で開ける。 | cat=ind kg=1.69 2x2 parcel=md_t_pier,md_tk_spool,dr_tk_rain
    cs_parcel_0kr | 水先の旅食包み | 水旅食包 | cs_parcel.44 #a98557 #e5ae59 *crab | 6860 | 3 | 真夜中の星形ビスケ、夜航の苦い小瓶、係船班の小型医療缶。拠点で開ける。 | cat=ind kg=0.77 2x1 parcel=fd_t_star,fd_t_night,md_t_dock
    cs_parcel_0ks | 黒瀬の夜間野営荷 | 黒野営荷 | cs_parcel.49 #497264 #79bdf1 *fish | 33140 | 5 | 島道の道案内筒、潮輪の工具棚、給油場の紙マスク。拠点で開ける。 | cat=ind kg=2.08 3x2 parcel=th_tk_road,cs_hold_02i,aux_t_oil
    cs_parcel_0kt | 夜波の荷役包み | 夜荷役包 | cs_parcel.69 #9c5549 #94cbc3 *cat | 42540 | 5 | 桟橋の朝市に並ぶ品。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.61 2x2 parcel=rig_t_ice,aux_tk_haze,cs_tile_033
    cs_parcel_0ku | 検潮のかもめ印改造一式 | 検改造一 | cs_parcel.92 #935632 #a5d4ad *tri | 80640 | 5 | 油紙に包んで船で送る。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=2.19 2x2 parcel=brl_tk_oil,grp_tk_bell,st_th_iwana
    cs_parcel_0kv | 夜波の整備一式 | 夜整備一 | cs_parcel.99 #346b77 #fae59f *tower | 20860 | 4 | 桟橋の朝市に並ぶ品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.78 2x1 parcel=cs_blade_018,cs_tile_01q,cs_band_01f
    cs_parcel_0kw | 漁り火の満月印手当て包み | 漁手当て | cs_parcel.27 #477476 #79bdf1 *arrow | 13380 | 4 | 灯台守の白布、編み布の救命帯、缶ビール「北灯」。拠点で開ける。 | cat=ind kg=0.72 2x1 parcel=md_t_cloth,md_t_net,drink_beer
    cs_parcel_0kx | 片帆の旅食包み | 片旅食包 | cs_parcel.33 #497264 #e5ae59 *tower | 22270 | 4 | 船の道具部屋で手入れされていた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.75 2x2 parcel=food_cheese,dr_tk_plum,md_tk_cradle
    cs_parcel_0ky | 漁り火の桟橋印野営荷 | 漁野営荷 | cs_parcel.58 #9c5549 #a5d4ad *maple | 23010 | 4 | 埠頭の修理会に出た品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4 3x2 parcel=th_tk_fin,cs_hold_020,cs_band_009
    cs_parcel_0kz | 長浜の現場用荷役包み | 長荷役包 | cs_parcel.68 #477476 #d4e9f7 *band | 17400 | 4 | 綿入れの作業胴着、明け浜の警備係腕章、黒瀬の替え板。拠点で開ける。 | cat=ind kg=2 3x2 parcel=rig_winter,cs_band_02n,cs_tile_00c
    cs_parcel_0l0 | 雲間の改造一式 | 雲改造一 | cs_parcel.87 #7c5853 #d9d5fe *drop | 48250 | 5 | クマタカ用の赤茶弾倉、舟渡しの横溝金具、荷役場の重い引き金。拠点で開ける。 | cat=ind kg=0.51 2x1 parcel=mag_kum_std,cs_tac_00i,inr_tk_ox
    cs_parcel_0l1 | 織潮の整備一式 | 織整備一 | cs_parcel.111 #7e7261 #c1e4be *cat | 3640 | 3 | 水脈の綱切り、巻き布の掃除棒、舟渡しの荷役隊腕章。拠点で開ける。 | cat=ind kg=1.29 2x1 parcel=cs_blade_011,tool_gun_rods,cs_band_003
    cs_parcel_0l2 | 雨宿りの船医の手当て包み | 雨手当て | cs_parcel.24 #7e7261 #deadaf *eye | 27650 | 4 | 灯台守の白布、ねじ押しの手術具、天秤棒の黒豆湯。拠点で開ける。 | cat=ind kg=4.01 2x2 parcel=md_t_cloth,md_tk_press,dr_tk_carry
    cs_parcel_0l3 | 藍島の旅食包み | 藍旅食包 | cs_parcel.38 #477476 #79bdf1 *shield | 18530 | 4 | 代金は港を出た時に払う約束だった。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.51 2x2 parcel=fd_tk_knot,drink_corn,md_tk_lift
    cs_parcel_0l4 | 名残浦の野営荷 | 名野営荷 | cs_parcel.54 #4d7569 #f59465 *helm | 25890 | 4 | 海沿いの作業場で仕上げた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=1.74 4x2 parcel=th_tk_rush,cs_hold_03v,aux_t_signal
    cs_parcel_0l5 | 漁り火の満月印荷役包み | 漁荷役包 | cs_parcel.78 #927053 #a5d4ad *star4 | 37230 | 5 | 飛び綱の投げ着、霧明けの救護班腕章、東浜の替え板。拠点で開ける。 | cat=ind kg=6.94 3x2 parcel=rig_tk_hook,cs_band_00m,cs_tile_020
    cs_parcel_0l6 | 油桟橋の予備の改造一式 | 油改造一 | cs_parcel.93 #685b65 #94cbc3 *band | 25990 | 4 | カワズ用の継ぎ足し弾倉、真珠布の握り巻き、小径消炎器。拠点で開ける。 | cat=ind kg=0.32 2x1 parcel=mag_kwz_long,grp_t_pear,mz_s_kohitsu
    cs_parcel_0l7 | 織潮の潮位印整備一式 | 織整備一 | cs_parcel.101 #997050 #fca34e *eye | 16360 | 4 | 貝殻の小刀、防具の縁巻き台、水車の退避係腕章。拠点で開ける。 | cat=ind kg=2.41 2x2 parcel=cs_blade_01v,kit_t_band,cs_band_02g
    cs_parcel_0l8 | 名残浦の雨粒印手当て包み | 名手当て | cs_parcel.25 #5b7374 #d9d5fe *quarter | 10140 | 3 | 岸壁の簡易手術具、車載救急セット、船渠の塩ミルク。拠点で開ける。 | cat=ind kg=1.11 2x1 parcel=md_t_field,med_carkit,fd_t_cream
    cs_parcel_0l9 | 灰波の手製旅食包み | 灰旅食包 | cs_parcel.38 #657348 #deadaf *tower | 11650 | 4 | 塩漬け干し肉、水門守の平水袋、浜投げの回復筒。拠点で開ける。 | cat=ind kg=2.59 2x1 parcel=food_jerky,dr_tk_canal,med_in_tk_lob
    cs_parcel_0la | 藻浜のかもめ印野営荷 | 藻野営荷 | cs_parcel.62 #657348 #fae59f *wave | 57930 | 5 | 渡し舟で島から届く。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.62 4x2 parcel=th_tk_twig,cs_hold_02j,aux_monotube
    cs_parcel_0lb | 千鳥の現場用荷役包み | 千荷役包 | cs_parcel.69 #353b45 #d4e9f7 *drop | 78540 | 5 | 台車屋の六列棚、循環式の呼吸具、底引きの段差板。拠点で開ける。 | cat=ind kg=4.56 4x2 parcel=rig_tk_cart,aux_rebreath,cs_tile_01m
    cs_parcel_0lc | 舟番の予備の改造一式 | 舟改造一 | cs_parcel.95 #88764a #96d0d4 *crown | 12400 | 4 | 水管の伸縮銃床、耳付きの窓サイト、ひび入りの軍用握り。拠点で開ける。 | cat=ind kg=1.05 2x1 parcel=stk_t_pipe,st_holo_mimi,grp_t_old
    cs_parcel_0ld | 雲間の朝番の整備一式 | 雲整備一 | cs_parcel.111 #477392 #fae59f *helm | 12140 | 4 | 鯨骨の錨鉤、水車の継ぎ板、夕映の捜索員腕章。拠点で開ける。 | cat=ind kg=1.43 2x1 parcel=cs_blade_00i,cs_tile_00p,cs_band_018
    cs_parcel_0le | 夕映の手当て包み | 夕手当て | cs_parcel.31 #425262 #e5ae59 *tower | 17710 | 4 | 引き揚げ船の整備班に好まれた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.57 2x1 parcel=med_ifak_guard,md_t_coal,fd_t_walk
    cs_parcel_0lf | 飛沫のつぼみ印旅食包み | 飛旅食包 | cs_parcel.36 #4d7569 #d4e9f7 *note | 8410 | 3 | かめの子飴、給水所の運動飲料、沖見の鎮痛水。拠点で開ける。 | cat=ind kg=0.79 2x1 parcel=fd_tk_tortoise,drink_sports,md_tk_look
    cs_parcel_0lg | 港外の夜間野営荷 | 港野営荷 | cs_parcel.59 #546567 #e9ce88 *quarter | 42710 | 5 | 葦原のしみる小びん、朝凪の鉢かご、岬風の休憩番腕章。拠点で開ける。 | cat=ind kg=2.23 4x2 parcel=th_tk_reed,cs_hold_01c,cs_band_01u
    cs_parcel_0lh | 鯨骨の現場用荷役包み | 鯨荷役包 | cs_parcel.71 #465c67 #94cbc3 *maple | 16830 | 4 | 速射用チェストバンド、革縁の飛行眼鏡、岬風の当て板。拠点で開ける。 | cat=ind kg=1.05 2x2 parcel=rig_quick,aux_aviator,cs_tile_023
    cs_parcel_0li | 浮き橋の改造一式 | 浮改造一 | cs_parcel.83 #7c5853 #deadaf *eye | 14080 | 4 | クマタカの潮見の曲げ弾倉、クマタカの岩場の強化銃身、脚入りの樺の前握り。拠点で開ける。 | cat=ind kg=1.3 2x2 parcel=mag_t_kum_reed,brl_t_kum_reed,grp_b_birch
    cs_parcel_0lj | 雨宿りの朝番の整備一式 | 雨整備一 | cs_parcel.98 #417573 #e9ce88 *bolt | 5050 | 3 | 水先の小刀、東浜の替え板、水車の荷役隊腕章。拠点で開ける。 | cat=ind kg=2 2x1 parcel=cs_blade_00m,cs_tile_020,cs_band_02m
    cs_parcel_0lk | 麦舟の手当て包み | 麦手当て | cs_parcel.31 #784b43 #f59465 *dot | 1910 | 2 | 港の決める検査を通った品。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.53 2x1 parcel=med_triangle,md_tk_lip,drink_ramune
    cs_parcel_0ll | 岩戸の手製旅食包み | 岩旅食包 | cs_parcel.37 #667776 #82d3d5 *star4 | 10890 | 4 | 木型工の山菜折詰、給水車のポリタンク、製油所の熱傷セット。拠点で開ける。 | cat=ind kg=8.74 3x2 parcel=fd_t_timber,drink_tank,med_burnkit
    cs_parcel_0lm | 朝凪の野営荷 | 朝野営荷 | cs_parcel.62 #465c67 #e5ae59 *wave | 17540 | 4 | 炭火番の残り火つぼ、灰波の救急包み、炉前の二重防じん帯。拠点で開ける。 | cat=ind kg=3.2 4x2 parcel=th_tk_ember,cs_hold_01h,aux_t_dust
    cs_parcel_0ln | 夕映の荷役包み | 夕荷役包 | cs_parcel.64 #88764a #c1e4be *key | 25160 | 4 | 引き揚げ船の整備班に好まれた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.12 2x2 parcel=rig_dock,aux_tk_dawn,kit_t_wax
    cs_parcel_0lo | 緑湾の砂州印改造一式 | 緑改造一 | cs_parcel.91 #465c67 #fca34e *star | 21500 | 4 | 倉持ちの船主の特注品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.77 2x1 parcel=mag_tk_well,grp_p_marks,cs_tac_0r7
    cs_parcel_0lp | 麦舟の朝番の整備一式 | 麦整備一 | cs_parcel.103 #784b43 #79bdf1 *key | 16220 | 4 | 港の決める検査を通った品。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.23 2x1 parcel=cs_blade_01j,cs_tile_01i,cs_band_013
    cs_parcel_0lq | 夕映の満月印手当て包み | 夕手当て | cs_parcel.23 #997050 #c1e4be *paw | 12600 | 4 | 干潮便の船室救急箱、石こう入りの救急箱、島渡りの背負い水。拠点で開ける。 | cat=ind kg=3.68 3x2 parcel=md_t_cab,md_tk_chalk,dr_tk_hike
    cs_parcel_0lr | 砂舟の手製旅食包み | 砂旅食包 | cs_parcel.38 #7c5853 #d4e9f7 *bolt | 5570 | 3 | 潮だまりのたこ飯缶、ばら麦の湯割り、岸壁用てこ止め。拠点で開ける。 | cat=ind kg=1.51 2x1 parcel=fd_t_octopus,dr_tk_barley,md_tk_lever
    cs_parcel_0ls | 銀笛の野営荷 | 銀野営荷 | cs_parcel.55 #6a7180 #eae5ba *eye | 28770 | 4 | 東浜の閃光筒、水車の防具箱、西堤の乗組員腕章。拠点で開ける。 | cat=ind kg=4.51 4x2 parcel=cs_cast_00c,cs_hold_01z,cs_band_012
    cs_parcel_0lt | 水脈の荷役包み | 水荷役包 | cs_parcel.73 #60738a #fca34e *wave | 10060 | 3 | 新しい包み紙の端に潮の跡。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.81 2x2 parcel=rig_tk_hide,cs_band_01i,cs_tile_02o
    cs_parcel_0lu | 橋守の予備の改造一式 | 橋改造一 | cs_parcel.80 #477392 #82d3d5 *key | 22590 | 4 | ミュールの納屋口、切替式プリズム「汐見」、船釘の指受け。拠点で開ける。 | cat=ind kg=0.89 2x1 parcel=brl_tk_hook,st_pr_tebako,grp_t_nail
    cs_parcel_0lv | 潮待ちの朝番の整備一式 | 潮整備一 | cs_parcel.102 #6a7180 #fae59f *band | 38710 | 5 | 岬風の割り棒、渡り瀬の重ね板、帆綱の退避係腕章。拠点で開ける。 | cat=ind kg=1.97 2x1 parcel=cs_blade_01h,cs_tile_02q,cs_band_00a
    cs_parcel_0lw | 銀笛の船医の手当て包み | 銀手当て | cs_parcel.21 #927053 #f59465 *ship | 57040 | 5 | 二つ爪の固定具、潜水鐘の手術桶、朝しぼりの黒豆乳。拠点で開ける。 | cat=ind kg=3.3 2x2 parcel=md_tk_claw,md_tk_bell,fd_t_soy
    cs_parcel_0lx | 銀笛の旅食包み | 銀旅食包 | cs_parcel.37 #887158 #eae5ba *band | 27620 | 5 | あの夜、波止場に残された一品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.27 2x1 parcel=fd_tk_clinic,drink_black,md_t_watch
    cs_parcel_0ly | 鯨骨の満月印野営荷 | 鯨野営荷 | cs_parcel.57 #465c67 #94cbc3 *star | 62580 | 5 | 催涙筒、塩樽のねじ棚、浜影の手当番腕章。拠点で開ける。 | cat=ind kg=2.51 3x2 parcel=th_gas_tear,cs_hold_02s,cs_band_037
    cs_parcel_0lz | 水車の現場用荷役包み | 水荷役包 | cs_parcel.68 #5a704e #94cbc3 *tri | 10710 | 4 | 届け先の名だけ塩で消えた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.64 3x2 parcel=rig_tk_drink,cs_band_01n,cs_tile_003
    cs_parcel_0m0 | 浜影のつぼみ印改造一式 | 浜改造一 | cs_parcel.90 #997050 #e9ce88 *moon | 93330 | 5 | 長浜の小型金具、前握り「岩燕」、機関庫の半月金。拠点で開ける。 | cat=ind kg=1.35 2x2 parcel=cs_tac_0ea,grp_t_cape,stk_tk_arch
    cs_parcel_0m1 | 霧明けの朝番の整備一式 | 霧整備一 | cs_parcel.99 #6e627d #d4e9f7 *paw | 17170 | 4 | 貝殻の小刀、灰島の替え板、潮輪の救護班腕章。拠点で開ける。 | cat=ind kg=1.22 2x2 parcel=cs_blade_01v,cs_tile_00o,cs_band_022
    cs_parcel_0m2 | 深瀬の手当て包み | 深手当て | cs_parcel.30 #887158 #d9d5fe *key | 10140 | 4 | 油染みの荷札が古さを語る。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.17 2x2 parcel=md_tk_rotor,med_saline,fd_t_roof
    cs_parcel_0m3 | 浮き橋の手製旅食包み | 浮旅食包 | cs_parcel.41 #477392 #c1e4be *anchor | 10100 | 4 | 小島の工場の最後の出荷品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.7 2x2 parcel=food_jubako,fd_t_amber,md_t_hinge
    cs_parcel_0m4 | 浜影のかもめ印野営荷 | 浜野営荷 | cs_parcel.55 #784b43 #79bdf1 *ship | 62840 | 5 | 黒崎の重破片弾、鯨骨の食糧庫、目盛り付きの照準片。拠点で開ける。 | cat=ind kg=2.16 4x2 parcel=th_frag_heavy,cs_hold_01w,aux_reticle
    cs_parcel_0m5 | 霧明けの荷役包み | 霧荷役包 | cs_parcel.74 #6e627d #fae59f *bolt | 138320 | 5 | 山越えの四つ折り、四眼の熱融合装置、甲板班の張り直し台。拠点で開ける。 | cat=ind kg=4.08 4x2 parcel=rig_tk_ridge,aux_quad,kit_tk_guard
    cs_parcel_0m6 | 朝凪の港口印改造一式 | 朝改造一 | cs_parcel.92 #935632 #e5ae59 *star | 103480 | 5 | ヴァルチャー用の弾倉、斜め握り「順風」、雨宿りの台座金具。拠点で開ける。 | cat=ind kg=0.68 2x1 parcel=mag_vul_std,grp_t_sail,cs_tac_0ra
    cs_parcel_0m7 | 造船台の回廊印整備一式 | 造整備一 | cs_parcel.103 #997050 #d9d5fe *tri | 15100 | 4 | 砂時計の細なた、舟番の重ね板、検潮の捜索員腕章。拠点で開ける。 | cat=ind kg=1.03 2x1 parcel=cs_blade_003,cs_tile_02k,cs_band_02b
    cs_parcel_0m8 | 片帆の双葉印手当て包み | 片手当て | cs_parcel.24 #497264 #f59465 *leaf | 18900 | 4 | 救助隊の医療バッグ、波板の組み木、滋養強壮ドリンク。拠点で開ける。 | cat=ind kg=3.95 2x2 parcel=med_rescuebag,md_tk_slat,drink_tonic
    cs_parcel_0m9 | 網倉の手製旅食包み | 網旅食包 | cs_parcel.45 #417573 #e9ce88 *maple | 8750 | 4 | 即席麺の袋、抹茶と麦の二層飲料、診療車の給水槽。拠点で開ける。 | cat=ind kg=1.77 2x2 parcel=food_bagmen,fd_t_matcha,md_tk_clinic
    cs_parcel_0ma | 小舟の砂州印野営荷 | 小野営荷 | cs_parcel.54 #717667 #d4e9f7 *key | 22420 | 4 | 遅鳴りの時限箱、水車の防具箱、舟番の退避係腕章。拠点で開ける。 | cat=ind kg=4.06 4x2 parcel=th_t_delay,cs_hold_01z,cs_band_010
    cs_parcel_0mb | 片帆の現場用荷役包み | 片荷役包 | cs_parcel.73 #60738a #f59465 *drop | 19820 | 4 | 防潮服の板入りリグ、黒瀬の手当番腕章、銃油とぼろ布。拠点で開ける。 | cat=ind kg=6.89 3x2 parcel=rig_t_tide,cs_band_02h,tool_gun_oil
    cs_parcel_0mc | 岬風の行灯印改造一式 | 岬改造一 | cs_parcel.88 #935632 #82d3d5 *leaf | 33770 | 5 | シャチ用の大箱弾倉、シャチの旧式の太銃身、岩棚の浮き台尻。拠点で開ける。 | cat=ind kg=4.13 2x2 parcel=mag_orc_std,brl_t_orc_bay,stk_t_reef
    cs_parcel_0md | 丸石の朝番の整備一式 | 丸整備一 | cs_parcel.108 #685b65 #e9ce88 *crown | 9290 | 3 | 水先の小刀、漁り火の段差板、東浜の乗組員腕章。拠点で開ける。 | cat=ind kg=2.27 2x1 parcel=cs_blade_00m,cs_tile_00y,cs_band_00p
    cs_parcel_0me | 浮き橋の海星印手当て包み | 浮手当て | cs_parcel.30 #353b45 #d4e9f7 *sun | 2420 | 2 | 煮沸した布包帯、衝撃よけの軟膏、朝のおつゆ鉄瓶。拠点で開ける。 | cat=ind kg=0.82 2x1 parcel=med_rag,md_tk_pad,dr_tk_miso
    cs_parcel_0mf | 残月の旅食包み | 残旅食包 | cs_parcel.39 #657348 #a5d4ad *star | 6340 | 4 | 出港前の船へ運ぶはずの品。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=3.14 2x2 parcel=fd_t_boat,dr_tk_carry,md_tk_pad
    cs_parcel_0mg | 水鏡の野営荷 | 水野営荷 | cs_parcel.58 #927053 #a5d4ad *gear | 36370 | 5 | 黒煙つぼ、明け浜の救急包み、岩戸の休憩番腕章。拠点で開ける。 | cat=ind kg=4.21 3x2 parcel=th_smoke_black,cs_hold_015,cs_band_01h
    cs_parcel_0mh | 銀笛の港口印荷役包み | 銀荷役包 | cs_parcel.78 #927053 #e5ae59 *bird | 46980 | 5 | 反物屋の重ね差し、小舟の炊事番腕章、工房の精密整備台。拠点で開ける。 | cat=ind kg=6.44 3x2 parcel=rig_tk_sash,cs_band_008,kit_t_table
    cs_parcel_0mi | 浜影の予備の改造一式 | 浜改造一 | cs_parcel.83 #60738a #eb886b *ship | 38360 | 5 | 帆綱の小型金具、削り出し骨組み銃床、ヘロンの風見の精密銃身。拠点で開ける。 | cat=ind kg=1.48 2x2 parcel=cs_tac_0i7,stk_b_ribs,brl_t_her_reed
    cs_parcel_0mj | 砂舟の朝番の整備一式 | 砂整備一 | cs_parcel.104 #835245 #94cbc3 *tower | 16730 | 4 | 倉の床板の下から出てきた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.75 2x1 parcel=cs_blade_00t,kit_tk_patch,cs_band_02j
    cs_parcel_0mk | 長浜の手当て包み | 長手当て | cs_parcel.22 #346b77 #d4e9f7 *sun | 30370 | 5 | 往診鞄、封鎖部隊の衛生嚢、水路班の薄型水袋。拠点で開ける。 | cat=ind kg=3.71 2x2 parcel=med_doctorbag,med_ifak_guard,fd_t_slim
    cs_parcel_0ml | 明け浜の手製旅食包み | 明旅食包 | cs_parcel.44 #596985 #d9d5fe *anchor | 8800 | 4 | 船長の丸わっぱ、岩戸の軟水、夜番の点眼液。拠点で開ける。 | cat=ind kg=1.07 2x1 parcel=fd_t_round,fd_t_spring,md_t_owl
    cs_parcel_0mm | 橋守の三日月印野営荷 | 橋野営荷 | cs_parcel.58 #667776 #c1e4be *bars | 25610 | 4 | 西堤の音寄せ筒、東浜の食糧庫、朝凪の給水係腕章。拠点で開ける。 | cat=ind kg=2.2 3x2 parcel=cs_cast_00v,cs_hold_008,cs_band_01n
    cs_parcel_0mn | 水鏡の現場用荷役包み | 水荷役包 | cs_parcel.71 #9c5549 #82d3d5 *hex | 38250 | 5 | 荷揚げ班の作業装具、よし原の探り面、潮見の装甲補修箱。拠点で開ける。 | cat=ind kg=4.9 3x2 parcel=rig_stevedore,aux_tk_reed,kit_t_chest
    cs_parcel_0mo | 塩樽の予備の改造一式 | 塩改造一 | cs_parcel.92 #927053 #fca34e *mount | 79080 | 5 | スコープ「岬」、肉抜きの軽い遊底、ケストレルの官給銃身。拠点で開ける。 | cat=ind kg=1.69 2x2 parcel=st_sc_misaki,inr_rif_light,brl_kes_issue
    cs_parcel_0mp | 名残浦の朝番の整備一式 | 名整備一 | cs_parcel.105 #5b7374 #96d0d4 *flower | 8730 | 3 | 海沿いの作業場で仕上げた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=0.57 2x2 parcel=cs_blade_01m,cs_tile_01y,cs_band_038
    cs_parcel_0mq | 飛沫の船医の手当て包み | 飛手当て | cs_parcel.23 #406498 #d4e9f7 *band | 12750 | 4 | 旧い型を直して作った。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=3.62 2x2 parcel=med_rollkit,med_boatbox,drink_skittle
    cs_parcel_0mr | 織潮の手製旅食包み | 織旅食包 | cs_parcel.32 #425262 #c1e4be *moon | 2020 | 2 | あさりの白煮缶、常温保存の牛乳、抗菌軟膏。拠点で開ける。 | cat=ind kg=0.81 2x1 parcel=fd_t_clam,drink_milk,med_ointment
    cs_parcel_0ms | 漁り火の雨粒印野営荷 | 漁野営荷 | cs_parcel.61 #6a7180 #f59465 *tri | 32830 | 5 | 石蔵の煙だる、東浜の食糧庫、塩倉の探り眼鏡。拠点で開ける。 | cat=ind kg=2.39 3x2 parcel=th_tk_slate,cs_hold_008,aux_tk_salt
    cs_parcel_0mt | 塩樽の現場用荷役包み | 塩荷役包 | cs_parcel.65 #927053 #96d0d4 *leaf | 9900 | 3 | 夜警の防刃リグ、金網の防塵眼鏡、岬風の当て板。拠点で開ける。 | cat=ind kg=2.46 2x2 parcel=rig_nightguard,aux_meshgog,cs_tile_023
    cs_parcel_0mu | 雨宿りの舟影印改造一式 | 雨改造一 | cs_parcel.87 #417573 #94cbc3 *anchor | 6480 | 3 | 船具の遊底つまみ、昼窓の点照準器、羽目板の薄握り。拠点で開ける。 | cat=ind kg=0.2 2x1 parcel=inr_t_cap,st_t_clear,grp_t_feather
    cs_parcel_0mv | 銀笛のつばめ印整備一式 | 銀整備一 | cs_parcel.100 #5b7374 #f59465 *quarter | 4800 | 3 | 舟渡しの船大工の斧、小潮の替え板、波頭の風待ち腕章。拠点で開ける。 | cat=ind kg=1.48 2x2 parcel=cs_blade_01w,cs_tile_02u,cs_band_006
    cs_parcel_0mw | 雲間の船医の手当て包み | 雲手当て | cs_parcel.20 #7c5853 #d9d5fe *dot | 48500 | 5 | 波止場の切り傷札、救急船の外科鞄、塩ぬきの旅水。拠点で開ける。 | cat=ind kg=4.58 3x2 parcel=md_tk_lip,md_t_bay,dr_tk_salt
    cs_parcel_0mx | 長浜の旅食包み | 長旅食包 | cs_parcel.45 #477476 #deadaf *sun | 2820 | 2 | 係留索の切れ端で包んであった。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.19 2x1 parcel=food_daifuku,fd_t_carry,hemostat
    cs_parcel_0my | 油桟橋の野営荷 | 油野営荷 | cs_parcel.51 #4d7569 #94cbc3 *drop | 77730 | 5 | 月に一便の小船で届く。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.38 3x2 parcel=th_t_pool,cs_hold_004,cs_band_02y
    cs_parcel_0mz | 網倉の現場用荷役包み | 網荷役包 | cs_parcel.65 #657348 #a5d4ad *mount | 14690 | 4 | 港の倉で整備した。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.57 2x2 parcel=rig_t_coin,aux_t_bell,cs_tile_02o
    cs_parcel_0n0 | 藻浜の予備の改造一式 | 藻改造一 | cs_parcel.93 #657348 #d9d5fe *flame | 62840 | 5 | 深瀬の帯留め金具、巻き上げ式の送り輪、チタンの切り欠き二脚。拠点で開ける。 | cat=ind kg=0.57 2x1 parcel=cs_tac_0q9,inr_t_cycle,grp_b_titan
    cs_parcel_0n1 | 白湾の満月印整備一式 | 白整備一 | cs_parcel.106 #465c67 #94cbc3 *fish | 5100 | 3 | 舟番の割り棒、片帆の綿入り板、舟渡しの荷役隊腕章。拠点で開ける。 | cat=ind kg=1.9 2x1 parcel=cs_blade_008,cs_tile_02b,cs_band_003
    cs_parcel_0n2 | 夕映の帆柱印手当て包み | 夕手当て | cs_parcel.31 #425262 #82d3d5 *tri | 6360 | 3 | 結び目付きの包帯、綱渡りの鎮痛筒、山猫の水入れ。拠点で開ける。 | cat=ind kg=0.52 2x1 parcel=md_t_knot,med_in_tk_scab,dr_tk_cloud
    cs_parcel_0n3 | 藻浜の波紋印旅食包み | 藻旅食包 | cs_parcel.32 #417573 #deadaf *anchor | 41490 | 5 | ライ麦の行動パン、雨音のひと口水、巡回医の夜診鞄。拠点で開ける。 | cat=ind kg=2.93 2x2 parcel=fd_t_rye,dr_tk_sound,md_t_clinic
    cs_parcel_0n4 | 漁り火の夜間野営荷 | 漁野営荷 | cs_parcel.61 #9c5549 #eb886b *bird | 20330 | 4 | 河口の遠投煙筒、舟渡しの工具棚、浜影の記録手腕章。拠点で開ける。 | cat=ind kg=4.43 4x2 parcel=th_t_estuary,cs_hold_026,cs_band_02l
    cs_parcel_0n5 | 網倉の荷役包み | 網荷役包 | cs_parcel.77 #935632 #e9ce88 *crab | 20560 | 4 | 水門の夜番リグ、塩樽の投索手腕章、藍島の段差板。拠点で開ける。 | cat=ind kg=2.52 2x2 parcel=rig_t_bat,cs_band_02j,cs_tile_01a
    cs_parcel_0n6 | 織潮の潮位印改造一式 | 織改造一 | cs_parcel.82 #7e7261 #c1e4be *arrow | 70520 | 5 | ミュール用の炭素延長筒、名工の調整部品一式、船大工の節取り輪。拠点で開ける。 | cat=ind kg=0.71 2x2 parcel=mag_mul_tanso,inr_master,mz_tk_knot
    cs_parcel_0n7 | 浜影の朝番の整備一式 | 浜整備一 | cs_parcel.106 #497264 #79bdf1 *tri | 17960 | 4 | 船台の職人が選んだ。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=2.4 2x2 parcel=cs_blade_00n,kit_t_band,cs_band_02j
    cs_parcel_0n8 | 網倉のかもめ印手当て包み | 網手当て | cs_parcel.20 #935632 #79bdf1 *wave | 7340 | 3 | 救急キット、夜勤の手早針、帆布巻きの水瓶。拠点で開ける。 | cat=ind kg=1.43 2x1 parcel=medkit,med_in_tk_rush,fd_t_carry
    cs_parcel_0n9 | 漁り火の手製旅食包み | 漁旅食包 | cs_parcel.38 #9c5549 #a5d4ad *bird | 6400 | 3 | 介護用栄養ゼリー、水門守の平水袋、ラチェット止血帯。拠点で開ける。 | cat=ind kg=2.7 2x1 parcel=food_jellycare,dr_tk_canal,med_tq_ratchet
    cs_parcel_0na | 潮輪の夜間野営荷 | 潮野営荷 | cs_parcel.53 #477392 #fca34e *paw | 29840 | 5 | 海霧観測船の雲引き缶、白湾の胴巻き入れ、造船台の救護班腕章。拠点で開ける。 | cat=ind kg=4.47 3x2 parcel=th_tk_bank,cs_hold_02v,cs_band_009
    cs_parcel_0nb | 検潮の現場用荷役包み | 検荷役包 | cs_parcel.76 #5a704e #a5d4ad *star | 28000 | 4 | 水門飛脚の走り帯、底引きの手当番腕章、銀笛の替え板。拠点で開ける。 | cat=ind kg=2.99 4x2 parcel=rig_tk_rush,cs_band_01r,cs_tile_01o
    cs_parcel_0nc | 藻浜のつばめ印改造一式 | 藻改造一 | cs_parcel.94 #7e7261 #fca34e *sun | 11660 | 4 | ウミウの草分け口、柾目の猟師台尻、骨組み屋の受け手。拠点で開ける。 | cat=ind kg=1.44 2x2 parcel=brl_tk_grass,stk_t_lumber,grp_tk_rib
    cs_parcel_0nd | 浮き橋の潮位印整備一式 | 浮整備一 | cs_parcel.101 #a98557 #deadaf *bolt | 15460 | 4 | 沖針の鉄のくさび、麦舟の替え板、灰波の記録手腕章。拠点で開ける。 | cat=ind kg=1.79 2x1 parcel=cs_blade_007,cs_tile_02i,cs_band_01v
    cs_parcel_0ne | 帆綱の船医の手当て包み | 帆手当て | cs_parcel.22 #a98557 #fae59f *bars | 3310 | 3 | 帆柱の止血ひも、弁当屋の油紙包帯、異国便の花茶。拠点で開ける。 | cat=ind kg=0.87 2x1 parcel=md_t_clamp,md_tk_hatch,fd_t_jasmine
    cs_parcel_0nf | 千鳥の手製旅食包み | 千旅食包 | cs_parcel.44 #a98557 #d4e9f7 *ship | 9000 | 3 | 夜光包みの黒チョコ、大波の実入り汁、鼓動の安定剤。拠点で開ける。 | cat=ind kg=0.92 2x1 parcel=fd_t_cocoa,dr_tk_cast,md_t_pulse
    cs_parcel_0ng | 舟渡しの夜間野営荷 | 舟野営荷 | cs_parcel.49 #5a704e #f59465 *crab | 31570 | 5 | 催涙筒、鯨骨の食糧庫、雲間の乗組員腕章。拠点で開ける。 | cat=ind kg=1.54 4x2 parcel=th_gas_tear,cs_hold_01w,cs_band_01s
    cs_parcel_0nh | 鯨骨の星座印荷役包み | 鯨荷役包 | cs_parcel.67 #477476 #79bdf1 *note | 39050 | 5 | 電工の腰道具差し、指揮車の大型受話器、藻浜の綿入り板。拠点で開ける。 | cat=ind kg=2.46 2x2 parcel=rig_sparky,aux_commset,cs_tile_01b
    cs_parcel_0ni | 灰島の予備の改造一式 | 灰改造一 | cs_parcel.92 #967f64 #e5ae59 *note | 21580 | 4 | 潮止めの編み革、ひれ切り制退器、水門番のすべり板。拠点で開ける。 | cat=ind kg=1.26 2x2 parcel=grp_t_seal,mz_x_hire,stk_tk_sill
    cs_parcel_0nj | 砂舟の整備一式 | 砂整備一 | cs_parcel.108 #7c5853 #e9ce88 *band | 7510 | 3 | 夕映の鉄のくさび、灰波の段差板、銀笛の記録手腕章。拠点で開ける。 | cat=ind kg=1.5 2x2 parcel=cs_blade_00p,cs_tile_00m,cs_band_01i
    cs_parcel_0nk | 舟番の手当て包み | 舟手当て | cs_parcel.20 #546551 #96d0d4 *tri | 14710 | 4 | 巡回看護の携行鞄、巻き上げ式救急帯、抹茶と麦の二層飲料。拠点で開ける。 | cat=ind kg=1.82 2x2 parcel=med_rollkit,md_tk_spool,fd_t_matcha
    cs_parcel_0nl | 鯨骨の旅食包み | 鯨旅食包 | cs_parcel.41 #9c5549 #a5d4ad *crown | 30120 | 5 | 大橋の下の売店が取り寄せた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=0.67 2x1 parcel=fd_tk_song,drink_ramune,med_in_ng0
    cs_parcel_0nm | 麦舟の野営荷 | 麦野営荷 | cs_parcel.57 #353b45 #eae5ba *sun | 28890 | 4 | 港の決める検査を通った品。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=2.75 3x2 parcel=th_tk_mint,cs_hold_02x,cs_band_017
    cs_parcel_0nn | 千鳥の海星印荷役包み | 千荷役包 | cs_parcel.74 #497264 #deadaf *wave | 26730 | 4 | 旧式の吊り帯装具、双貝の集音具、水車の継ぎ板。拠点で開ける。 | cat=ind kg=2.96 3x2 parcel=rig_braces,aux_t_bun,cs_tile_00p
    cs_parcel_0no | 網倉の改造一式 | 網改造一 | cs_parcel.83 #5a704e #a5d4ad *sun | 8110 | 3 | 港の倉で整備した。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.25 2x1 parcel=mag_wsp_twin,cs_tac_0n7,stk_tk_reach
    cs_parcel_0np | 舟渡しの朝番の整備一式 | 舟整備一 | cs_parcel.109 #5a704e #82d3d5 *star | 8780 | 3 | 海辺で働く人に先に回された。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.87 2x1 parcel=cs_blade_027,cs_tile_02b,cs_band_027
    cs_parcel_0nq | 水鏡の船医の手当て包み | 水手当て | cs_parcel.24 #927053 #a5d4ad *wave | 6840 | 3 | 北向きの工房で一つずつ仕上げる。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.87 2x1 parcel=medkit,md_tk_pine,drink_bancha
    cs_parcel_0nr | 飛沫の手製旅食包み | 飛旅食包 | cs_parcel.39 #406498 #d4e9f7 *ship | 6670 | 3 | 木の実の棒菓子、岩戸の軟水、ヒンジ式膝装具。拠点で開ける。 | cat=ind kg=1.34 2x1 parcel=food_barnut,fd_t_spring,med_kneebrace
    cs_parcel_0ns | 渡り瀬の海星印野営荷 | 渡野営荷 | cs_parcel.59 #5a704e #eae5ba *note | 19780 | 4 | 沖波の投光筒、小舟の工具棚、水鴨の聞き鏡。拠点で開ける。 | cat=ind kg=3.12 4x2 parcel=th_t_surf,cs_hold_01u,aux_tk_duck
    cs_parcel_0nt | 造船台の荷役包み | 造荷役包 | cs_parcel.69 #88764a #82d3d5 *anchor | 19300 | 4 | 突入班の弾倉リグ、底引きの記録手腕章、古道具屋の銃みがき。拠点で開ける。 | cat=ind kg=2.96 3x2 parcel=rig_breacher,cs_band_00s,kit_tk_rag
    cs_parcel_0nu | 渡り瀬の予備の改造一式 | 渡改造一 | cs_parcel.95 #967f64 #82d3d5 *leaf | 3670 | 3 | 柵板の斜め当て、クマタカの払い下げ銃身、川下りの早瀬車。拠点で開ける。 | cat=ind kg=0.95 2x1 parcel=grp_t_fence,brl_kum_old,inr_tk_swirl
    cs_parcel_0nv | 舟渡しの整備一式 | 舟整備一 | cs_parcel.109 #417573 #96d0d4 *ring | 13930 | 4 | 油桟橋の割り棒、織潮の替え板、黒瀬の手当番腕章。拠点で開ける。 | cat=ind kg=0.82 2x2 parcel=cs_blade_00q,cs_tile_026,cs_band_02h
    cs_parcel_0nw | 西堤の船医の手当て包み | 西手当て | cs_parcel.22 #406498 #82d3d5 *anchor | 18420 | 4 | 船医の開き台、折れ戸の関節具、炉前の冷却水筒。拠点で開ける。 | cat=ind kg=2.31 2x2 parcel=md_tk_swing,md_tk_hinge,fd_t_boiler
    cs_parcel_0nx | 網倉の雨粒印旅食包み | 網旅食包 | cs_parcel.42 #657348 #eae5ba *star | 2110 | 2 | 山ぶどうの角寒天、常温保存の牛乳、塩風の目洗い。拠点で開ける。 | cat=ind kg=0.79 2x1 parcel=fd_t_grape,drink_milk,md_tk_brine
    cs_parcel_0ny | 南岸の舟影印野営荷 | 南野営荷 | cs_parcel.55 #784b43 #96d0d4 *paw | 35500 | 5 | 織潮の煙打ち、夕貝の弾納め、西堤の乗組員腕章。拠点で開ける。 | cat=ind kg=3.49 3x2 parcel=cs_cast_00i,cs_hold_002,cs_band_012
    cs_parcel_0nz | 水鏡の波紋印荷役包み | 水荷役包 | cs_parcel.77 #927053 #eae5ba *crab | 12960 | 4 | 距離計の胸吊り、黒瀬の手当番腕章、鯨骨の綿入り板。拠点で開ける。 | cat=ind kg=2.36 3x2 parcel=rig_t_range,cs_band_02h,cs_tile_01t
    cs_parcel_0o0 | 南岸の行灯印改造一式 | 南改造一 | cs_parcel.85 #997050 #96d0d4 *crown | 11100 | 4 | 屋内巡りの横木、静音の編みばね、ミズナギの船室銃身。拠点で開ける。 | cat=ind kg=1.07 2x1 parcel=st_tk_bar,inr_rif_quiet,brl_tk_pier
    cs_parcel_0o1 | 橋守の朝番の整備一式 | 橋整備一 | cs_parcel.105 #477392 #c1e4be *tower | 13320 | 4 | 潮待ちの割り棒、舟番の綿入り板、橋守の記録手腕章。拠点で開ける。 | cat=ind kg=0.95 2x2 parcel=cs_blade_018,cs_tile_00h,cs_band_015
    cs_parcel_0o2 | 灰島の手当て包み | 灰手当て | cs_parcel.24 #935632 #f59465 *crab | 13020 | 4 | 木箱の内側に届け先の地図がある。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.28 2x1 parcel=med_ifak_guard,md_tk_wash,drink_melon
    cs_parcel_0o3 | 藍島の港口印旅食包み | 藍旅食包 | cs_parcel.44 #546567 #eae5ba *band | 6980 | 4 | 鰹節のひと口包み、島渡りの背負い水、砂丘の練り薬。拠点で開ける。 | cat=ind kg=2.45 2x2 parcel=fd_t_bonito,dr_tk_hike,md_tk_sand
    cs_parcel_0o4 | 片帆の野営荷 | 片野営荷 | cs_parcel.51 #717667 #a5d4ad *fish | 20400 | 4 | 船の道具部屋で手入れされていた。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=5.31 3x2 parcel=th_t_bank,cs_hold_03u,cs_band_00y
    cs_parcel_0o5 | 塩樽の港口印荷役包み | 塩荷役包 | cs_parcel.71 #887158 #96d0d4 *hex | 6070 | 3 | 船茶屋の給仕前掛け、ガラス粉よけ眼鏡、小潮の段差板。拠点で開ける。 | cat=ind kg=1.81 2x2 parcel=rig_t_tea,aux_t_flake,cs_tile_01s
    cs_parcel_0o6 | 夜波の改造一式 | 夜改造一 | cs_parcel.88 #477476 #94cbc3 *key | 10580 | 3 | 柾目の猟師台尻、樹脂の縦握り、麦舟の段付き金具。拠点で開ける。 | cat=ind kg=1.02 2x1 parcel=stk_t_lumber,grp_v_plain,cs_tac_0el
    cs_parcel_0o7 | 港外の朝番の整備一式 | 港整備一 | cs_parcel.108 #6e627d #eb886b *snow | 15510 | 4 | 砂舟の潮かき、真鍮ブラシの缶、底引きの投索手腕章。拠点で開ける。 | cat=ind kg=1.44 2x1 parcel=cs_blade_01f,tool_gun_brush,cs_band_01g
    cs_parcel_0o8 | 港外の船医の手当て包み | 港手当て | cs_parcel.29 #6e627d #e9ce88 *bird | 6900 | 4 | 埠頭の手当て袋、生理食塩水パック、灯台坂の登坂飲料。拠点で開ける。 | cat=ind kg=1.29 2x1 parcel=md_t_pier,med_saline,fd_t_walk
    cs_parcel_0o9 | 波頭の満月印旅食包み | 波旅食包 | cs_parcel.42 #6d7b92 #a5d4ad *anchor | 4360 | 3 | 夜明けの船荷に紛れていた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.06 2x1 parcel=food_oden,fd_t_salt,md_tk_winch
    cs_parcel_0oa | 雲間の野営荷 | 雲野営荷 | cs_parcel.60 #477392 #deadaf *key | 29410 | 4 | 銀鱗の閃光弾、藻浜の銃架箱、白湾の休憩番腕章。拠点で開ける。 | cat=ind kg=3.86 4x2 parcel=th_t_silver,cs_hold_01p,cs_band_014
    cs_parcel_0ob | 片帆の桟橋印荷役包み | 片荷役包 | cs_parcel.69 #497264 #82d3d5 *flame | 74260 | 5 | 沿岸航路の細帯、星図室の深夜鏡、岩戸の段差板。拠点で開ける。 | cat=ind kg=2.3 4x2 parcel=rig_t_skiff,aux_tk_star,cs_tile_01g
    cs_parcel_0oc | 砂時計の改造一式 | 砂改造一 | cs_parcel.84 #685b65 #eae5ba *mount | 25100 | 4 | 出荷の日に大雨が降った。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.39 2x1 parcel=cs_tac_0ok,mz_t_sand,grp_h_pearl
    cs_parcel_0od | 網倉の朝番の整備一式 | 網整備一 | cs_parcel.104 #5a704e #e9ce88 *star | 5720 | 3 | 港外の魚包丁、小潮の段差板、藻浜の手当番腕章。拠点で開ける。 | cat=ind kg=1.66 2x1 parcel=cs_blade_012,cs_tile_01s,cs_band_00o
    cs_parcel_0oe | 漁り火の船医の手当て包み | 漁手当て | cs_parcel.25 #9c5549 #eae5ba *star4 | 26050 | 5 | 片引きの止血帯、救護艇の連続針、救難船の密封水。拠点で開ける。 | cat=ind kg=1.1 2x1 parcel=md_t_pull,med_in_tk_crew,fd_t_ship
    cs_parcel_0of | 名残浦の手製旅食包み | 名旅食包 | cs_parcel.32 #655446 #f59465 *quarter | 4640 | 4 | 段々畑の蜜柑、露払いの笛筒、共同水場の救急缶。拠点で開ける。 | cat=ind kg=2.08 2x2 parcel=food_mikan,dr_tk_mist,md_tk_well
    cs_parcel_0og | 漁り火の野営荷 | 漁野営荷 | cs_parcel.58 #6a7180 #79bdf1 *flame | 52790 | 5 | 野焼きの赤い花、鯨骨の工具棚、貝殻の退避係腕章。拠点で開ける。 | cat=ind kg=2.87 3x2 parcel=th_tk_grass,cs_hold_00u,cs_band_036
    cs_parcel_0oh | 深瀬の現場用荷役包み | 深荷役包 | cs_parcel.72 #6a7180 #c1e4be *moon | 39480 | 5 | クレーン組の大型装具、泡消火班の半面、防具の縁巻き台。拠点で開ける。 | cat=ind kg=5.12 4x2 parcel=rig_crane,aux_t_foam,kit_t_band
    cs_parcel_0oi | 水脈の予備の改造一式 | 水改造一 | cs_parcel.89 #667776 #94cbc3 *anchor | 41010 | 5 | 広場の両目サイト、浜影の肉抜き金具、間欠泉の早戻し棒。拠点で開ける。 | cat=ind kg=0.5 2x1 parcel=st_t_wide,cs_tac_053,inr_tk_spout
    cs_parcel_0oj | 灰波の波紋印整備一式 | 灰整備一 | cs_parcel.103 #7e7261 #94cbc3 *crab | 57630 | 5 | 検潮の船大工の斧、底引きの当て板、南岸の捜索員腕章。拠点で開ける。 | cat=ind kg=1.31 2x1 parcel=cs_blade_005,cs_tile_00x,cs_band_00v
    cs_parcel_0ok | 検潮の手当て包み | 検手当て | cs_parcel.18 #935632 #eae5ba *sun | 74760 | 5 | 油紙に包んで船で送る。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=2.98 2x2 parcel=md_t_clamp,md_tk_turtle,drink_water2l
    cs_parcel_0ol | 藍島の手製旅食包み | 藍旅食包 | cs_parcel.41 #546567 #e9ce88 *bars | 13650 | 4 | 白い貝がゆ、瓶入り柚子水、水門の底力剤。拠点で開ける。 | cat=ind kg=0.88 2x1 parcel=fd_tk_milk,fd_t_yuzu,md_t_hoist
    cs_parcel_0om | 織潮の夜間野営荷 | 織野営荷 | cs_parcel.57 #546551 #e5ae59 *moon | 20640 | 4 | 古い作業日誌の図案を起こした。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.58 4x2 parcel=th_t_buoy,cs_hold_01p,cs_band_037
    cs_parcel_0on | 舟渡しの波紋印荷役包み | 舟荷役包 | cs_parcel.66 #417573 #e5ae59 *paw | 26630 | 4 | 海辺で働く人に先に回された。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.27 4x2 parcel=rig_t_bay,cs_band_01c,cs_tile_01r
    cs_parcel_0oo | 明け浜のつぼみ印改造一式 | 明改造一 | cs_parcel.84 #465c67 #96d0d4 *moon | 12370 | 4 | ミズナギの星打ち銃身、両側から引ける引き手、水くみ場の押し下げ棒。拠点で開ける。 | cat=ind kg=1.35 2x2 parcel=brl_she_stipple,inr_rif_pull,grp_tk_pump
    cs_parcel_0op | 明け浜の帆柱印整備一式 | 明整備一 | cs_parcel.97 #546567 #96d0d4 *sun | 18930 | 4 | 造船台の割り棒、岩戸の段差板、貝殻の警備係腕章。拠点で開ける。 | cat=ind kg=1.85 2x2 parcel=cs_blade_00z,cs_tile_01g,cs_band_01k
    cs_parcel_0oq | 橋守の潮位印手当て包み | 橋手当て | cs_parcel.31 #667776 #82d3d5 *flame | 2960 | 3 | 袖口の救急片、共同水場の救急缶、岩塩の守り水。拠点で開ける。 | cat=ind kg=0.67 2x1 parcel=md_t_slim,md_tk_well,dr_tk_shell
    cs_parcel_0or | 水車の潮位印旅食包み | 水旅食包 | cs_parcel.35 #425262 #79bdf1 *bolt | 3760 | 3 | 根菜の長持ち包、船待ちのミルク珈琲、石灰色の止血材。拠点で開ける。 | cat=ind kg=0.94 2x1 parcel=fd_tk_root,fd_t_milk,md_t_stone
    cs_parcel_0os | 造船台の夜間野営荷 | 造野営荷 | cs_parcel.60 #88764a #e5ae59 *note | 30080 | 5 | 沖波の投光筒、残月の収集箱、溶断灯の厚い遮光面。拠点で開ける。 | cat=ind kg=3.33 4x2 parcel=th_t_surf,cs_hold_00y,aux_t_fire
    cs_parcel_0ot | 緑湾の潮目印荷役包み | 緑荷役包 | cs_parcel.69 #477476 #deadaf *quarter | 27140 | 4 | 管検査の前箱、樹皮巻きの受話具、黒瀬の替え板。拠点で開ける。 | cat=ind kg=3.08 3x2 parcel=rig_t_pipe,aux_t_cork,cs_tile_00c
    cs_parcel_0ou | 水先の予備の改造一式 | 水改造一 | cs_parcel.83 #7c5853 #e5ae59 *maple | 87370 | 5 | 三つの島で持ち回りで作る。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=2.52 2x2 parcel=mag_tk_hold,stk_t_hide,st_holo_shinkiro
    cs_parcel_0ov | 検潮の整備一式 | 検整備一 | cs_parcel.97 #5a704e #a5d4ad *anchor | 8060 | 3 | 油紙に包んで船で送る。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.36 2x2 parcel=cs_blade_018,cs_tile_00u,cs_band_00s
    cs_parcel_0ow | 水脈の双葉印手当て包み | 水手当て | cs_parcel.31 #667776 #fca34e *anchor | 26790 | 4 | 往診鞄、個人衛生嚢、氷の残る珈琲水筒。拠点で開ける。 | cat=ind kg=4.04 2x2 parcel=med_doctorbag,med_ifak,fd_t_iced
    cs_parcel_0ox | 水鏡の帆柱印旅食包み | 水旅食包 | cs_parcel.46 #9c5549 #eae5ba *crown | 17740 | 4 | かめの子飴、北窓の氷出し茶、炭素繊維副木。拠点で開ける。 | cat=ind kg=1.34 2x2 parcel=fd_tk_tortoise,fd_t_glass,med_carbon
    cs_parcel_0oy | 橋守の夜間野営荷 | 橋野営荷 | cs_parcel.53 #667776 #e5ae59 *cat | 41760 | 5 | 西堤の合図筒、砂舟の収集箱、長浜の退避係腕章。拠点で開ける。 | cat=ind kg=2.48 3x2 parcel=cs_cast_011,cs_hold_03m,cs_band_00n
    cs_parcel_0oz | 潮待ちの舟影印荷役包み | 潮荷役包 | cs_parcel.67 #5b7374 #c1e4be *crane | 51410 | 5 | 岩礁の突入リグ、傾いた集音片、西堤の継ぎ板。拠点で開ける。 | cat=ind kg=9.08 4x2 parcel=rig_t_reef,aux_t_ear,cs_tile_00v
    cs_parcel_0p0 | 検潮の予備の改造一式 | 検改造一 | cs_parcel.90 #935632 #eae5ba *cat | 28510 | 4 | 夜明けの増光筒、甲板の輪止め、マンモスの引き車。拠点で開ける。 | cat=ind kg=2.33 2x2 parcel=st_t_dawn,grp_t_ring,mag_tk_reel
    cs_parcel_0p1 | 東浜の朝番の整備一式 | 東整備一 | cs_parcel.96 #887158 #d4e9f7 *eye | 12450 | 4 | 明け浜の船大工の斧、水鏡の当て板、雲間の捜索員腕章。拠点で開ける。 | cat=ind kg=0.77 2x1 parcel=cs_blade_025,cs_tile_00f,cs_band_01y
    cs_parcel_0p2 | 舟渡しの船医の手当て包み | 舟手当て | cs_parcel.24 #935632 #96d0d4 *helm | 16670 | 4 | 携帯救急缶、救難服の補助骨、岩戸の軟水。拠点で開ける。 | cat=ind kg=1.62 2x1 parcel=med_tin,md_t_rib,fd_t_spring
    cs_parcel_0p3 | 貝殻の手製旅食包み | 貝旅食包 | cs_parcel.45 #4d7569 #94cbc3 *shield | 3510 | 3 | 積み荷には目印の白い糸が結ばれる。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=1.17 2x1 parcel=food_hoshiimo,fd_t_old,med_alusplint
    cs_parcel_0p4 | 灰島の夜間野営荷 | 灰野営荷 | cs_parcel.48 #596985 #e5ae59 *band | 72830 | 5 | 雲間の煙打ち、夕貝のねじ棚、泡消火班の半面。拠点で開ける。 | cat=ind kg=4.49 3x2 parcel=cs_cast_016,cs_hold_02g,aux_t_foam
    cs_parcel_0p5 | 底引きの現場用荷役包み | 底荷役包 | cs_parcel.66 #997050 #94cbc3 *hex | 47130 | 5 | 船大工の腰箱、風炉の熱読み筒、浮き橋の継ぎ板。拠点で開ける。 | cat=ind kg=2.15 3x2 parcel=rig_t_sheet,aux_tk_tin,cs_tile_00j
    cs_parcel_0p6 | 小舟の潮位印改造一式 | 小改造一 | cs_parcel.85 #717667 #79bdf1 *moon | 55510 | 5 | 前握り「岩燕」、深瀬の二枚足金具、マンモスの即応弾帯。拠点で開ける。 | cat=ind kg=1.23 2x2 parcel=grp_t_cape,cs_tac_0k1,mag_t_mam_bay
    cs_parcel_0p7 | 雲間の回廊印整備一式 | 雲整備一 | cs_parcel.105 #477392 #deadaf *wave | 8930 | 3 | 灰波の小刀、水鏡の当て板、浮き橋の捜索員腕章。拠点で開ける。 | cat=ind kg=1.49 2x2 parcel=cs_blade_004,cs_tile_00f,cs_band_02o
    cs_parcel_0p8 | 藻浜の双葉印手当て包み | 藻手当て | cs_parcel.31 #546551 #fae59f *crab | 38130 | 5 | 白い腕章の救護液、製油所の熱傷セット、灯台坂の登坂飲料。拠点で開ける。 | cat=ind kg=1.6 2x2 parcel=md_t_ribbon,med_burnkit,fd_t_walk
    cs_parcel_0p9 | 麦舟の手製旅食包み | 麦旅食包 | cs_parcel.44 #353b45 #eae5ba *wave | 12430 | 4 | くるみ衣の二段重、給水車のポリタンク、静手剤 SG-4。拠点で開ける。 | cat=ind kg=8.13 2x2 parcel=fd_tk_bark,drink_tank,med_in_sg4
    cs_parcel_0pa | 貝殻の波頭印野営荷 | 貝野営荷 | cs_parcel.56 #4d7569 #deadaf *wave | 18420 | 4 | 夜波の煙打ち、浮き橋の銃架箱、片帆の記録手腕章。拠点で開ける。 | cat=ind kg=4.57 4x2 parcel=cs_cast_00y,cs_hold_03p,cs_band_002
    cs_parcel_0pb | 織潮の荷役包み | 織荷役包 | cs_parcel.71 #997050 #fca34e *mount | 49510 | 5 | 古い作業日誌の図案を起こした。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=2.5 3x2 parcel=rig_t_roll,aux_rebreath,kit_t_balm
    cs_parcel_0pc | 鯨骨の潮目印改造一式 | 鯨改造一 | cs_parcel.95 #346b77 #e9ce88 *flower | 13110 | 4 | 大橋の下の売店が取り寄せた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.93 2x2 parcel=mag_tk_depth,cs_tac_0br,mz_tk_mat
    cs_parcel_0pd | 鯨骨の朝番の整備一式 | 鯨整備一 | cs_parcel.101 #346b77 #a5d4ad *arrow | 7850 | 3 | 鯨骨の割り棒、甲板用の充填紙、西堤の荷役隊腕章。拠点で開ける。 | cat=ind kg=1.32 2x1 parcel=cs_blade_01z,kit_t_skin,cs_band_02z
    cs_parcel_0pe | 千鳥の波頭印手当て包み | 千手当て | cs_parcel.25 #a98557 #eb886b *flame | 59160 | 5 | 止血パウダー、双胴船の外科組、岩塩の守り水。拠点で開ける。 | cat=ind kg=2.56 2x2 parcel=med_styptic,md_tk_twin,dr_tk_shell
    cs_parcel_0pf | 潮輪の手製旅食包み | 潮旅食包 | cs_parcel.44 #667776 #c1e4be *paw | 3730 | 3 | 消防隊の当直糧食、近道の青竹水、船床の三つ折り布。拠点で開ける。 | cat=ind kg=1.03 2x1 parcel=fd_t_patrol,dr_tk_path,md_tk_linen
    cs_parcel_0pg | 潮輪の波紋印野営荷 | 潮野営荷 | cs_parcel.60 #353b45 #c1e4be *arrow | 29840 | 4 | 波頭の音寄せ筒、貝殻の鍵納め、水鏡の炊事番腕章。拠点で開ける。 | cat=ind kg=2.56 4x2 parcel=cs_cast_00j,cs_hold_01x,cs_band_02e
    cs_parcel_0ph | 砂時計の潮位印荷役包み | 砂荷役包 | cs_parcel.65 #7c5853 #f59465 *shield | 38560 | 5 | かしめ班の大型胸箱、黄硝子の射撃眼鏡、かばん屋の当て帯。拠点で開ける。 | cat=ind kg=4.06 4x2 parcel=rig_t_bolt,aux_shooting,kit_tk_belt
    cs_parcel_0pi | 潮待ちの改造一式 | 潮改造一 | cs_parcel.88 #6a7180 #deadaf *helm | 14390 | 4 | 桟橋で拾った品書きにも載っていた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=1.34 2x2 parcel=brl_t_she_reed,tac_t_wing,stk_t_sheet
    cs_parcel_0pj | 浜影の整備一式 | 浜整備一 | cs_parcel.107 #784b43 #79bdf1 *crane | 26470 | 4 | 白湾の潮かき、夜波の段差板、塩樽の投索手腕章。拠点で開ける。 | cat=ind kg=1.01 2x1 parcel=cs_blade_00x,cs_tile_004,cs_band_02j
    cs_parcel_0pk | 橋守の回廊印手当て包み | 橋手当て | cs_parcel.22 #667776 #96d0d4 *paw | 8750 | 4 | 波止場の切り傷札、巡回看護の携行鞄、給水車のポリタンク。拠点で開ける。 | cat=ind kg=8.4 2x2 parcel=md_tk_lip,med_rollkit,drink_tank
    cs_parcel_0pl | 港外の手製旅食包み | 港旅食包 | cs_parcel.32 #465c67 #d4e9f7 *quarter | 7350 | 3 | 石切りのとろろ飯、水路班の薄型水袋、温布入り救急かばん。拠点で開ける。 | cat=ind kg=1.62 2x1 parcel=fd_tk_rice,fd_t_slim,md_t_warm
    cs_parcel_0pm | 砂時計のつぼみ印野営荷 | 砂野営荷 | cs_parcel.60 #406498 #eae5ba *moon | 12710 | 4 | 検潮の音寄せ筒、水先の収集箱、底引きの記録手腕章。拠点で開ける。 | cat=ind kg=2.88 4x2 parcel=cs_cast_00n,cs_hold_02m,cs_band_00s
    cs_parcel_0pn | 岩戸の現場用荷役包み | 岩荷役包 | cs_parcel.71 #667776 #82d3d5 *mount | 21070 | 4 | クレーン組の大型装具、造船台の投索手腕章、真鍮ブラシの缶。拠点で開ける。 | cat=ind kg=3.23 3x2 parcel=rig_crane,cs_band_013,tool_gun_brush
    cs_parcel_0po | 水鏡の予備の改造一式 | 水改造一 | cs_parcel.94 #9c5549 #82d3d5 *anchor | 40500 | 5 | 北向きの工房で一つずつ仕上げる。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.95 2x2 parcel=mag_mul_tanso,mz_t_run,grp_s_pair
    cs_parcel_0pp | 千鳥の帆柱印整備一式 | 千整備一 | cs_parcel.96 #60738a #94cbc3 *crown | 8270 | 3 | 小舟の鉄のくさび、防具用の継ぎ革、霧明けの投索手腕章。拠点で開ける。 | cat=ind kg=1.05 2x1 parcel=cs_blade_00g,kit_t_patch,cs_band_039
    cs_parcel_0pq | 片帆の潮位印手当て包み | 片手当て | cs_parcel.30 #60738a #eae5ba *tri | 3630 | 3 | ガーゼ包帯、船台の骨折道具、山際の冷やし緑茶。拠点で開ける。 | cat=ind kg=1.57 2x2 parcel=bandage,md_tk_slip,fd_t_leaf
    cs_parcel_0pr | 雲間の手製旅食包み | 雲旅食包 | cs_parcel.41 #667776 #deadaf *tri | 11880 | 4 | 花咲ガニの缶詰、白桃のとろみ飲料、折れ戸の関節具。拠点で開ける。 | cat=ind kg=1.41 2x1 parcel=fd_t_crab,fd_t_nectar,md_tk_hinge
    cs_parcel_0ps | 白湾の港口印野営荷 | 白野営荷 | cs_parcel.60 #477476 #eb886b *paw | 72310 | 5 | パン焼き窯の火持ち缶、岩戸の弾納め、雲間の乗組員腕章。拠点で開ける。 | cat=ind kg=2.46 4x2 parcel=th_tk_hearth,cs_hold_022,cs_band_01s
    cs_parcel_0pt | 貝殻の桟橋印荷役包み | 貝荷役包 | cs_parcel.64 #835245 #fae59f *dot | 7500 | 3 | 桟橋係のチェストリグ、雲間の捜索員腕章、東浜の替え板。拠点で開ける。 | cat=ind kg=2.54 2x2 parcel=rig_dock,cs_band_01y,cs_tile_020
    cs_parcel_0pu | 深瀬の改造一式 | 深改造一 | cs_parcel.86 #9c5549 #96d0d4 *paw | 14900 | 4 | 油染みの荷札が古さを語る。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.34 2x1 parcel=st_t_post,grp_h_walnut,inr_tk_boot
    cs_parcel_0pv | 岩戸の整備一式 | 岩整備一 | cs_parcel.102 #477392 #96d0d4 *flower | 17500 | 4 | 海霧の切れ間を縫って運び込んだ。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.45 2x2 parcel=cs_blade_023,cs_tile_00k,cs_band_00z
    cs_parcel_0pw | 油桟橋の手当て包み | 油手当て | cs_parcel.28 #6d7b92 #e9ce88 *ring | 32900 | 5 | 救助隊の医療バッグ、荷役班の補助巻、浜風の生姜湯。拠点で開ける。 | cat=ind kg=4.62 2x2 parcel=med_rescuebag,md_tk_lift,fd_t_ginbrew
    cs_parcel_0px | 水車の手製旅食包み | 水旅食包 | cs_parcel.35 #425262 #d4e9f7 *helm | 11190 | 4 | ごま塩おむすび、南瓜のポタージュ、封鎖部隊の衛生嚢。拠点で開ける。 | cat=ind kg=0.91 2x1 parcel=fd_t_boat,fd_t_pumpkin,med_ifak_guard
    cs_parcel_0py | 藻浜の雨粒印野営荷 | 藻野営荷 | cs_parcel.60 #657348 #deadaf *mount | 23770 | 4 | 白波の早い閃光、潮待ちの防具箱、白湾の休憩番腕章。拠点で開ける。 | cat=ind kg=1.98 3x2 parcel=th_tk_wave,cs_hold_00b,cs_band_014
    cs_parcel_0pz | 織潮の現場用荷役包み | 織荷役包 | cs_parcel.74 #7e7261 #e5ae59 *arrow | 84610 | 5 | ウォーデンの携行装具、帆綱の退避係腕章、底引きの当て板。拠点で開ける。 | cat=ind kg=4.19 4x2 parcel=rig_warden,cs_band_00a,cs_tile_00x
    cs_parcel_0q0 | 鯨骨の予備の改造一式 | 鯨改造一 | cs_parcel.86 #9c5549 #a5d4ad *crown | 9690 | 3 | 電池胴の窓サイト、高頬の胡桃銃床、全絞りチョーク。拠点で開ける。 | cat=ind kg=1.31 2x1 parcel=st_holo_denchi,stk_d_walnut,mz_g_zen
    cs_parcel_0q1 | 夜波の朝番の整備一式 | 夜整備一 | cs_parcel.100 #927053 #e9ce88 *moon | 5210 | 3 | 灰波の小刀、網倉の継ぎ板、浜影の手当番腕章。拠点で開ける。 | cat=ind kg=1.78 2x2 parcel=cs_blade_004,cs_tile_02v,cs_band_037
    cs_parcel_0q2 | 朝凪の行灯印手当て包み | 朝手当て | cs_parcel.25 #935632 #e5ae59 *drop | 79200 | 5 | 潮が引いた時だけ開く工房から来た。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.88 2x2 parcel=md_tk_turtle,med_in_tk_scab,fd_t_carry
    cs_parcel_0q3 | 検潮の三日月印旅食包み | 検旅食包 | cs_parcel.43 #657348 #f59465 *crab | 2790 | 2 | 曳き船の塩肉缶、天然水のボトル、船酔い用の静穏粒。拠点で開ける。 | cat=ind kg=1.02 2x1 parcel=fd_tk_tug,drink_water,md_t_calm
    cs_parcel_0q4 | 小潮の野営荷 | 小野営荷 | cs_parcel.60 #465c67 #d9d5fe *helm | 27940 | 4 | 運び手は渡し賃をこれで払った。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.74 4x2 parcel=th_tk_raft,cs_hold_026,aux_halfvisor
    cs_parcel_0q5 | 灰波の現場用荷役包み | 灰荷役包 | cs_parcel.70 #425262 #deadaf *crown | 41840 | 5 | 汽笛係の響き着、黒瀬の手当番腕章、浜影の重ね板。拠点で開ける。 | cat=ind kg=2.52 4x2 parcel=rig_tk_call,cs_band_02h,cs_tile_02w
    cs_parcel_0q6 | 残月の改造一式 | 残改造一 | cs_parcel.81 #5a704e #a5d4ad *anchor | 19790 | 4 | 出港前の船へ運ぶはずの品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.45 2x1 parcel=st_iron_yako,cs_tac_05p,inr_t_blast
    cs_parcel_0q7 | 雨宿りの双葉印整備一式 | 雨整備一 | cs_parcel.107 #546551 #e9ce88 *arrow | 5860 | 3 | 灰島の潮かき、渡り瀬の綿入り板、朝凪の投索手腕章。拠点で開ける。 | cat=ind kg=1.14 2x2 parcel=cs_blade_026,cs_tile_005,cs_band_026
    cs_parcel_0q8 | 織潮の行灯印手当て包み | 織手当て | cs_parcel.22 #7e7261 #96d0d4 *gear | 18310 | 4 | 巻き上げ式救急帯、遠出の二層丸、登り口の六節水。拠点で開ける。 | cat=ind kg=2.29 2x2 parcel=md_tk_spool,md_tk_day,dr_tk_spring
    cs_parcel_0q9 | 西堤の手製旅食包み | 西旅食包 | cs_parcel.35 #6d7b92 #a5d4ad *helm | 10970 | 4 | 網打ちのカツオ節、岩屋の八口袋、折れ戸の関節具。拠点で開ける。 | cat=ind kg=3.98 3x2 parcel=fd_tk_knot,dr_tk_tunnel,md_tk_hinge
    cs_parcel_0qa | 西堤の三日月印野営荷 | 西野営荷 | cs_parcel.56 #477392 #a5d4ad *flower | 13320 | 4 | 白湾の合図筒、水先の収集箱、漁り火の休憩番腕章。拠点で開ける。 | cat=ind kg=3.16 4x2 parcel=cs_cast_009,cs_hold_02m,cs_band_02x
    cs_parcel_0qb | 渡り瀬の荷役包み | 渡荷役包 | cs_parcel.67 #596985 #a5d4ad *shield | 9390 | 3 | 箱に出荷の日だけを打った。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.54 2x2 parcel=rig_cartbelt,cs_band_00a,cs_tile_003
    cs_parcel_0qc | 造船台の予備の改造一式 | 造改造一 | cs_parcel.86 #997050 #96d0d4 *helm | 5470 | 3 | 細線の連射ばね、油桟橋の縦溝金具、消音器「朝凪」。拠点で開ける。 | cat=ind kg=0.53 2x1 parcel=inr_t_flex,cs_tac_03c,mz_s_asanagi
    cs_parcel_0qd | 麦舟の整備一式 | 麦整備一 | cs_parcel.97 #717667 #a5d4ad *star4 | 51570 | 5 | 藍島の小刀、装具職人の圧着器、小潮の乗組員腕章。拠点で開ける。 | cat=ind kg=4.4 2x2 parcel=cs_blade_024,kit_t_smith,cs_band_02v
    cs_parcel_0qe | 夕貝のつぼみ印手当て包み | 夕手当て | cs_parcel.22 #6a7180 #e5ae59 *band | 23170 | 4 | 揺り台の外科箱、魚のうろこ膏、給水所の運動飲料。拠点で開ける。 | cat=ind kg=1.68 2x1 parcel=md_tk_cradle,md_tk_scale,drink_sports
    cs_parcel_0qf | 舟番の舟影印旅食包み | 舟旅食包 | cs_parcel.34 #546551 #96d0d4 *crane | 6910 | 4 | 潮追いの五色ずし、朝しぼりの黒豆乳、折り段の副木。拠点で開ける。 | cat=ind kg=1.77 2x2 parcel=fd_tk_tide,fd_t_soy,md_tk_brace
    cs_parcel_0qg | 浜影の夜間野営荷 | 浜野営荷 | cs_parcel.55 #784b43 #e9ce88 *quarter | 37960 | 5 | 炉扉の焼夷筒、舟番の胴巻き入れ、朝霧の救護窓。拠点で開ける。 | cat=ind kg=4.94 4x2 parcel=th_t_door,cs_hold_00v,aux_tk_dawn
    cs_parcel_0qh | 浜影の港口印荷役包み | 浜荷役包 | cs_parcel.66 #497264 #79bdf1 *arrow | 24150 | 4 | 速射用チェストバンド、貝殻の風待ち腕章、白潮用の分解袋。拠点で開ける。 | cat=ind kg=1.61 2x2 parcel=rig_quick,cs_band_01z,kit_t_snow
    cs_parcel_0qi | 織潮の予備の改造一式 | 織改造一 | cs_parcel.93 #546551 #fca34e *bird | 40910 | 5 | ウミウの草分け口、渡り鳥の薄羽銃床、鬼歯チョーク。拠点で開ける。 | cat=ind kg=1.34 2x2 parcel=brl_tk_grass,stk_tk_swift,mz_g_oniba
    cs_parcel_0qj | 潮輪の朝番の整備一式 | 潮整備一 | cs_parcel.106 #60738a #e5ae59 *cat | 13210 | 4 | 霧明けの潮かき、藻浜の当て板、織潮の警備係腕章。拠点で開ける。 | cat=ind kg=1.22 2x2 parcel=cs_blade_01o,cs_tile_01r,cs_band_00u
    cs_parcel_0qk | 浜影の潮位印手当て包み | 浜手当て | cs_parcel.24 #60738a #a5d4ad *bird | 3480 | 3 | 帆柱の止血ひも、携帯救急缶、うず潮の飲む雑炊。拠点で開ける。 | cat=ind kg=1.24 2x1 parcel=md_t_clamp,med_tin,dr_tk_stew
    cs_parcel_0ql | 灰島の砂州印旅食包み | 灰旅食包 | cs_parcel.42 #657348 #f59465 *cat | 21690 | 4 | 木箱の内側に届け先の地図がある。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.36 2x2 parcel=fd_tk_cargo,drink_ryokucha,md_t_light
    cs_parcel_0qm | 白湾の海星印野営荷 | 白野営荷 | cs_parcel.48 #967f64 #e9ce88 *anchor | 31890 | 5 | 桟橋の空鳴り箱、潮輪の工具棚、造船台の投索手腕章。拠点で開ける。 | cat=ind kg=2.13 3x2 parcel=th_t_pier,cs_hold_02i,cs_band_013
    cs_parcel_0qn | 南岸の舟影印荷役包み | 南荷役包 | cs_parcel.77 #997050 #f59465 *crab | 54420 | 5 | 狙い船の腕帯、藻浜の捜索員腕章、予備のセラミック片。拠点で開ける。 | cat=ind kg=7.53 3x2 parcel=rig_tk_turn,cs_band_00i,tool_arm_tile
    cs_parcel_0qo | 漁り火のかもめ印改造一式 | 漁改造一 | cs_parcel.89 #477476 #79bdf1 *eye | 12290 | 4 | 埠頭の修理会に出た品。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.66 2x1 parcel=inr_tk_cotton,cs_tac_0cf,stk_t_fork
    cs_parcel_0qp | 緑湾の朝番の整備一式 | 緑整備一 | cs_parcel.101 #477476 #fca34e *leaf | 33050 | 5 | 潮待ちの割り棒、白湾の重ね板、潮輪の救護班腕章。拠点で開ける。 | cat=ind kg=1.42 2x2 parcel=cs_blade_018,cs_tile_032,cs_band_022
    cs_parcel_0qq | 水脈のかもめ印手当て包み | 水手当て | cs_parcel.20 #a98557 #d4e9f7 *flame | 19100 | 4 | 救助隊の医療バッグ、圧迫包帯、救難船の密封水。拠点で開ける。 | cat=ind kg=4.16 2x2 parcel=med_rescuebag,med_press,fd_t_ship
    cs_parcel_0qr | 小舟の手製旅食包み | 小旅食包 | cs_parcel.36 #717667 #eb886b *bars | 33070 | 5 | 焼き貝の船頭巻、北窓の氷出し茶、白い腕章の救護液。拠点で開ける。 | cat=ind kg=1.48 2x2 parcel=fd_tk_row,fd_t_glass,md_t_ribbon
    cs_parcel_0qs | 水鏡の波紋印野営荷 | 水野営荷 | cs_parcel.54 #6a7180 #82d3d5 *tower | 62940 | 5 | 防潮壁の火筒、帆綱の工具棚、塩水槽の交換式マスク。拠点で開ける。 | cat=ind kg=5.67 3x2 parcel=th_t_bank,cs_hold_02u,aux_t_salt
    cs_parcel_0qt | 波頭の荷役包み | 波荷役包 | cs_parcel.66 #835245 #f59465 *paw | 35190 | 5 | 夜明けの船荷に紛れていた。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=4.95 4x2 parcel=rig_harpoon,aux_t_white,cs_tile_01o
    cs_parcel_0qu | 夜波の舟影印改造一式 | 夜改造一 | cs_parcel.93 #9c5549 #94cbc3 *quarter | 23920 | 4 | 測り屋の目盛り管、半割り放熱覆い、氷海の防滑握り。拠点で開ける。 | cat=ind kg=1.05 2x2 parcel=stk_tk_dowel,mz_m_hanwari,grp_t_ice
    cs_parcel_0qv | 水脈の潮目印整備一式 | 水整備一 | cs_parcel.105 #60738a #deadaf *ring | 51310 | 5 | 夕映の鉄のくさび、超音波の洗い槽、灰波の記録手腕章。拠点で開ける。 | cat=ind kg=2.77 2x1 parcel=cs_blade_00p,tool_gun_sonic,cs_band_01v
    cs_parcel_0qw | 貝殻の船医の手当て包み | 貝手当て | cs_parcel.20 #4d7569 #fca34e *arrow | 18980 | 4 | 積み荷には目印の白い糸が結ばれる。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=1.32 2x1 parcel=md_t_net,med_rollkit,drink_bancha
    cs_parcel_0qx | 鯨骨の桟橋印旅食包み | 鯨旅食包 | cs_parcel.43 #546567 #eb886b *helm | 6160 | 3 | 塩レモンの行動棒、冷たいあめ湯、夜勤の鎮痛シート。拠点で開ける。 | cat=ind kg=0.8 2x1 parcel=fd_t_lemon,fd_t_starch,md_t_ginger
    cs_parcel_0qy | 藻浜の野営荷 | 藻野営荷 | cs_parcel.54 #657348 #d9d5fe *sun | 51310 | 5 | 白湾の合図筒、銀笛の弾納め、目盛り付きの照準片。拠点で開ける。 | cat=ind kg=2.66 3x2 parcel=cs_cast_009,cs_hold_012,aux_reticle
    cs_parcel_0qz | 夕映の回廊印荷役包み | 夕荷役包 | cs_parcel.78 #7e7261 #c1e4be *sun | 22050 | 4 | 荷揚げ班の作業装具、虫送りの夜窓、麦舟の綿入り板。拠点で開ける。 | cat=ind kg=2.72 4x2 parcel=rig_stevedore,aux_tk_moth,cs_tile_00z
    cs_parcel_0r0 | 漁り火の改造一式 | 漁改造一 | cs_parcel.88 #9c5549 #a5d4ad *mount | 10070 | 3 | ケストレルの歩き箱、潮見の切り欠き握り、ケストレルの官給銃身。拠点で開ける。 | cat=ind kg=1.01 2x2 parcel=mag_tk_sling,grp_t_cut,brl_kes_issue
    cs_parcel_0r1 | 舟番の整備一式 | 舟整備一 | cs_parcel.100 #88764a #fca34e *snow | 21780 | 4 | 夜番の腰袋に収まっていた。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.01 2x1 parcel=cs_blade_01q,cs_tile_010,cs_band_031
    cs_parcel_0r2 | 朝凪の手当て包み | 朝手当て | cs_parcel.25 #935632 #eae5ba *moon | 6520 | 3 | 積み場の強圧救急袋、波止場の切り傷札、夜航の苦い小瓶。拠点で開ける。 | cat=ind kg=0.96 2x1 parcel=md_t_coal,md_tk_lip,fd_t_night
    cs_parcel_0r3 | 東浜の旅食包み | 東旅食包 | cs_parcel.42 #655446 #d4e9f7 *gear | 5860 | 3 | 沖合の船団から届いた。食べ物と飲み物、薬をひとまとめに。拠点で開ける。 | cat=ind kg=2.64 2x1 parcel=fd_t_plumjar,drink_water2l,md_tk_pine
    cs_parcel_0r4 | 水脈の野営荷 | 水野営荷 | cs_parcel.55 #477392 #fae59f *anchor | 44000 | 5 | 新しい包み紙の端に潮の跡。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=4.33 4x2 parcel=th_t_reek,cs_hold_02z,aux_reticle
    cs_parcel_0r5 | 橋守の回廊印荷役包み | 橋荷役包 | cs_parcel.70 #477392 #82d3d5 *bars | 21930 | 4 | 竿立ての縦袋、ゴム巻きの単眼鏡、名残浦の綿入り板。拠点で開ける。 | cat=ind kg=2.44 3x2 parcel=rig_tk_rest,aux_monocular,cs_tile_00n
    cs_parcel_0r6 | 朝凪の回廊印改造一式 | 朝改造一 | cs_parcel.81 #596985 #a5d4ad *gear | 6760 | 3 | 狭口の手形握り、強めの復座ばね、船底の小さなかじ。拠点で開ける。 | cat=ind kg=0.26 2x1 parcel=grp_t_kneel,inr_pis_spring,st_tk_rudder
    cs_parcel_0r7 | 渡り瀬の海星印整備一式 | 渡整備一 | cs_parcel.105 #967f64 #79bdf1 *star | 30600 | 5 | 舟渡しの潮かき、白湾の重ね板、舟渡しの荷役隊腕章。拠点で開ける。 | cat=ind kg=1.6 2x2 parcel=cs_blade_00f,cs_tile_032,cs_band_003
    cs_parcel_0r8 | 砂時計の船医の手当て包み | 砂手当て | cs_parcel.28 #835245 #f59465 *quarter | 29840 | 4 | 出荷の日に大雨が降った。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=5.56 3x2 parcel=med_boatbox,md_tk_press,drink_water2l
    cs_parcel_0r9 | 雲間の星座印旅食包み | 雲旅食包 | cs_parcel.43 #7c5853 #deadaf *fish | 21460 | 5 | 大潮の寄せ椀、南瓜のポタージュ、海藻の対霧錠。拠点で開ける。 | cat=ind kg=1.77 2x2 parcel=fd_tk_sea,fd_t_pumpkin,md_tk_kelp
    cs_parcel_0ra | 潮待ちの夜間野営荷 | 潮野営荷 | cs_parcel.60 #4d7569 #fae59f *ship | 43760 | 5 | 唐辛子玉、沖針の胴巻き入れ、丸石の救護班腕章。拠点で開ける。 | cat=ind kg=3.39 4x2 parcel=th_gas_pepper,cs_hold_02j,cs_band_035
    cs_parcel_0rb | 岬風の現場用荷役包み | 岬荷役包 | cs_parcel.73 #967f64 #96d0d4 *tri | 83950 | 5 | 渡し銭の腹帯、北方観測の循環面、具足師の道具箱。拠点で開ける。 | cat=ind kg=3.63 2x2 parcel=rig_t_coin,aux_t_north,tool_arm_chest
    cs_parcel_0rc | 麦舟のつばめ印改造一式 | 麦改造一 | cs_parcel.94 #784b43 #82d3d5 *maple | 4650 | 3 | 夜光三点照準、穴子の消炎口、藍染めのひも巻き。拠点で開ける。 | cat=ind kg=0.21 2x1 parcel=st_h_yako,mz_t_eel,grp_t_line
    cs_parcel_0rd | 港外の潮目印整備一式 | 港整備一 | cs_parcel.104 #477476 #e9ce88 *flame | 22440 | 4 | 潮待ちの魚包丁、甲板班の張り直し台、黒瀬の手当番腕章。拠点で開ける。 | cat=ind kg=1.83 2x2 parcel=cs_blade_01k,kit_tk_guard,cs_band_02h
    cs_parcel_0re | 夕映の船医の手当て包み | 夕手当て | cs_parcel.22 #717667 #c1e4be *star | 39480 | 5 | 救護艇の連続針、編み布の救命帯、島渡りの背負い水。拠点で開ける。 | cat=ind kg=2.76 2x2 parcel=med_in_tk_crew,md_t_net,dr_tk_hike
    cs_parcel_0rf | 夕映の手製旅食包み | 夕旅食包 | cs_parcel.45 #88764a #96d0d4 *snow | 1660 | 2 | 走り大根の寒干し、メロンソーダ、褐色の消毒液。拠点で開ける。 | cat=ind kg=0.68 2x1 parcel=fd_tk_rootrun,drink_melon,med_iodine
    cs_parcel_0rg | 網倉の野営荷 | 網野営荷 | cs_parcel.62 #5a704e #eb886b *arrow | 37270 | 5 | 港の倉で整備した。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=3.56 3x2 parcel=th_t_chorus,cs_hold_002,aux_tk_curve
    cs_parcel_0rh | 水車の荷役包み | 水荷役包 | cs_parcel.67 #5a704e #94cbc3 *shield | 36520 | 5 | 湾口の見張り胴着、底引きの休憩番腕章、西堤の継ぎ板。拠点で開ける。 | cat=ind kg=2.12 4x2 parcel=rig_t_bay,cs_band_00e,cs_tile_00v
    cs_parcel_0ri | 緑湾の双葉印改造一式 | 緑改造一 | cs_parcel.94 #6e627d #c1e4be *tower | 8040 | 3 | ワスプの羽音管、骨組み屋の受け手、架線工の二股金。拠点で開ける。 | cat=ind kg=1.44 2x2 parcel=brl_tk_wing,grp_tk_rib,stk_tk_fork
    cs_parcel_0rj | 朝凪の三日月印整備一式 | 朝整備一 | cs_parcel.103 #465c67 #a5d4ad *ring | 9980 | 3 | 鯨骨の小刀、明け浜の当て板、底引きの記録手腕章。拠点で開ける。 | cat=ind kg=1.74 2x2 parcel=cs_blade_01d,cs_tile_013,cs_band_00s
    cs_parcel_0rk | 潮待ちの船医の手当て包み | 潮手当て | cs_parcel.18 #6a7180 #fca34e *quarter | 4660 | 3 | 桟橋で拾った品書きにも載っていた。薬と飲み物で手当てに備える。拠点で開ける。 | cat=ind kg=0.68 2x1 parcel=md_t_clamp,md_tk_dockpain,fd_t_amber
    cs_parcel_0rl | 夕貝の手製旅食包み | 夕旅食包 | cs_parcel.46 #927053 #e5ae59 *eye | 2700 | 2 | 乾麺の束、紙箱の林檎ジュース、点検台のひとしずく。拠点で開ける。 | cat=ind kg=0.62 2x1 parcel=food_somen,drink_appleju,md_tk_mark
    cs_parcel_0rm | 千鳥の野営荷 | 千野営荷 | cs_parcel.58 #784b43 #94cbc3 *bars | 71200 | 5 | 時化で遅れていた荷の一つ。投げ物と背負い袋、補助装備を詰めた。拠点で開ける。 | cat=ind kg=5.51 4x2 parcel=cs_cast_00c,cs_hold_02u,aux_tk_owl
    cs_parcel_0rn | 油桟橋の三日月印荷役包み | 油荷役包 | cs_parcel.67 #835245 #d4e9f7 *hex | 9490 | 3 | 月に一便の小船で届く。リグに補助装備と手入れの道具を添えた。拠点で開ける。 | cat=ind kg=1.24 2x2 parcel=rig_t_salt,aux_tk_wave,cs_tile_01u
    cs_parcel_0ro | 灰波の予備の改造一式 | 灰改造一 | cs_parcel.87 #417573 #d4e9f7 *mount | 19890 | 4 | 浜の組合が数をそろえた。同じ銃で使える部品を三つ集めた。拠点で開ける。 | cat=ind kg=0.37 2x1 parcel=st_t_swallow,grp_t_curve,inr_tk_boot
    cs_parcel_0rp | 朝凪の整備一式 | 朝整備一 | cs_parcel.96 #6e627d #eae5ba *ring | 11630 | 4 | 霧明けの錨鉤、明け浜の当て板、東浜の乗組員腕章。拠点で開ける。 | cat=ind kg=1.44 2x2 parcel=cs_blade_020,cs_tile_013,cs_band_00p
    cs_parcel_0rq | 灰島の船医の手当て包み | 灰手当て | cs_parcel.17 #5a704e #96d0d4 *crown | 59910 | 5 | 海綿の強圧パッド、双胴船の外科組、近道の青竹水。拠点で開ける。 | cat=ind kg=2.57 2x2 parcel=md_t_foam,md_tk_twin,dr_tk_path
    cs_parcel_0rr | 底引きの潮位印旅食包み | 底旅食包 | cs_parcel.34 #7e7261 #fca34e *band | 2830 | 3 | 救命筏の固形食、塩ぬきの旅水、ゴム管止血帯。拠点で開ける。 | cat=ind kg=2.78 2x2 parcel=food_raft,dr_tk_salt,med_tq_tube
    cs_parcel_0rs | 検潮の行灯印野営荷 | 検野営荷 | cs_parcel.56 #596985 #eb886b *leaf | 21990 | 4 | 長浜の合図筒、残月の工具棚、骨伝導の通話具。拠点で開ける。 | cat=ind kg=1.65 3x2 parcel=cs_cast_005,cs_hold_01i,aux_bone
    cs_parcel_0rt | 片帆の海星印荷役包み | 片荷役包 | cs_parcel.75 #997050 #a5d4ad *tri | 21270 | 4 | ボイラー工の鉄胴着、漁り火の休憩番腕章、銀笛の段差板。拠点で開ける。 | cat=ind kg=5.3 2x2 parcel=rig_boiler,cs_band_02x,cs_tile_00s
    cs_parcel_0ru | 朝凪の予備の改造一式 | 朝改造一 | cs_parcel.80 #935632 #82d3d5 *eye | 12180 | 4 | 針金銃床、トビウオ用の短弾倉、六角消音器「蜂の巣」。拠点で開ける。 | cat=ind kg=0.65 2x2 parcel=stk_e_wire,mag_tob_short,mz_s_hachinosu
    cs_parcel_0rv | 水脈の整備一式 | 水整備一 | cs_parcel.100 #667776 #deadaf *bird | 25960 | 4 | 夜波の錨鉤、甲板班の張り直し台、岬風の手当番腕章。拠点で開ける。 | cat=ind kg=2.16 2x1 parcel=cs_blade_029,kit_tk_guard,cs_band_01e
    cs_parcel_0rw | 小舟の船医の手当て包み | 小手当て | cs_parcel.25 #60738a #79bdf1 *wave | 6370 | 3 | 救急キット、岸壁用てこ止め、船待ちのミルク珈琲。拠点で開ける。 | cat=ind kg=1.1 2x1 parcel=medkit,md_tk_lever,fd_t_milk
    cs_parcel_0rx | 舟渡しの手製旅食包み | 舟旅食包 | cs_parcel.37 #5a704e #96d0d4 *hex | 5880 | 3 | 塩大福、給水車の予備水、魚のうろこ膏。拠点で開ける。 | cat=ind kg=2.16 2x1 parcel=food_daifuku,fd_t_tower,md_tk_scale
    cs_parcel_0ry | 油桟橋の夜間野営荷 | 油野営荷 | cs_parcel.52 #6d7b92 #deadaf *quarter | 32550 | 5 | 種屋の風まかせ玉、水鏡の防具箱、水先の記録手腕章。拠点で開ける。 | cat=ind kg=2.36 4x2 parcel=th_tk_seed,cs_hold_02n,cs_band_028
    cs_parcel_0rz | 舟渡しの荷役包み | 舟荷役包 | cs_parcel.65 #417573 #eae5ba *bars | 24210 | 4 | 高投げの柱袋、油桟橋の給水係腕章、漁具油の小包。拠点で開ける。 | cat=ind kg=2.56 3x2 parcel=rig_tk_spire,cs_band_033,kit_t_balm
    cs_parcel_0s0 | 漁り火の予備の改造一式 | 漁改造一 | cs_parcel.94 #9c5549 #f59465 *crown | 33510 | 5 | 旅役者の舞台さばき、葦舟の軽い継ぎ管、ミズナギの鴨用の替え筒。拠点で開ける。 | cat=ind kg=1.32 2x2 parcel=grp_tk_stride,stk_tk_reed,brl_t_she_bay
    cs_parcel_0s1 | 底引きの整備一式 | 底整備一 | cs_parcel.105 #425262 #d4e9f7 *gear | 6020 | 3 | 渡りの船が浜へ残した。刃物か棒に修理具と腕章を添えた。拠点で開ける。 | cat=ind kg=1.85 2x2 parcel=cs_blade_01c,cs_tile_01v,cs_band_02m
    cs_parcel_0s2 | 藍島の海星印手当て包み | 藍手当て | cs_parcel.20 #346b77 #a5d4ad *snow | 11220 | 4 | 救急キット、診療車の給水槽、番茶の茶筒。拠点で開ける。 | cat=ind kg=1.87 2x2 parcel=medkit,md_tk_clinic,drink_bancha
    cs_parcel_0s3 | 潮待ちの手製旅食包み | 潮旅食包 | cs_parcel.45 #4d7569 #fae59f *anchor | 9460 | 3 | 救命筏の固形食、一周目の補給液、海峡の長息袋。拠点で開ける。 | cat=ind kg=1.41 2x1 parcel=food_raft,fd_t_race,md_t_reserve
  `),
];
