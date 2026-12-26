// 沿岸市 — 498 items. See docs/CATALOG.md for columns and coast-specific fields.
import { coastTable } from '../coastrow.js';

export default [
  ...coastTable('aux', `
    cs_band_001 | 片帆の休憩番腕章 | 片休腕章 | cs_band.5 #60738a #f59465 *flame | 3700 | 2 | 船の道具部屋で手入れされていた。息が戻りやすいが、投げる距離は短い。補助装備として使う。 | kg=0.2 fx=stam:19,hunger:8,toss:-9 band
    cs_band_002 | 片帆の記録手腕章 | 片記腕章 | cs_band.8 #497264 #f59465 *flame | 1250 | 1 | 船の道具部屋で手入れされていた。照準がぶれにくいが、息の戻りは遅い。補助装備として使う。 | kg=0.22 fx=aim:11,search:7,stam:-12 band
    cs_band_003 | 舟渡しの荷役隊腕章 | 舟荷腕章 | cs_band.18 #657348 #e5ae59 *gear | 1900 | 1 | 海辺で働く人に先に回された。荷を多く持てるが、傷は重くなりやすい。補助装備として使う。 | kg=0.26 fx=carry:4,hunger:13,res:-4 band
    cs_band_004 | 砂時計の警備係腕章 | 砂警腕章 | cs_band.28 #835245 #a5d4ad *bird | 1700 | 1 | 出荷の日に大雨が降った。負傷に強くなるが、腹が減りやすい。補助装備として使う。 | kg=0.13 fx=res:4,med:17,hunger:-14 band
    cs_band_005 | 砂時計の捜索員腕章 | 砂捜腕章 | cs_band.39 #7c5853 #82d3d5 *bird | 2350 | 1 | 出荷の日に大雨が降った。捜索が速くなるが、手当てには手間取る。補助装備として使う。 | kg=0.13 fx=search:8,quiet:13,med:-15 band
    cs_band_006 | 波頭の風待ち腕章 | 波風腕章 | cs_band.45 #835245 #eae5ba *wave | 2300 | 1 | 夜明けの船荷に紛れていた。足音が小さくなるが、腹が減りやすい。補助装備として使う。 | kg=0.24 fx=quiet:18,med:8,hunger:-14 band
    cs_band_007 | 渡り瀬の給水係腕章 | 渡給腕章 | cs_band.51 #5a704e #a5d4ad *flower | 2000 | 1 | 箱に出荷の日だけを打った。喉が渇きにくいが、腹が減りやすい。補助装備として使う。 | kg=0.17 fx=thirst:22,aim:4,hunger:-9 band
    cs_band_008 | 小舟の炊事番腕章 | 小炊腕章 | cs_band.59 #717667 #79bdf1 *crown | 3250 | 2 | 波打ち際の小さな店で売る。腹が減りにくいが、足音が響く。補助装備として使う。 | kg=0.24 fx=hunger:21,swap:11,quiet:-12 band
    cs_band_009 | 造船台の救護班腕章 | 造救腕章 | cs_band.70 #7e7261 #e5ae59 *band | 3750 | 2 | 埠頭の仲買が押さえた品。手当てが早まるが、傷は重くなりやすい。補助装備として使う。 | kg=0.23 fx=med:11,swap:22,res:-7 band
    cs_band_00a | 帆綱の退避係腕章 | 帆退腕章 | cs_band.75 #60738a #fae59f *bars | 3550 | 2 | 保管箱には小さな潮だまりの跡。爆風に強いが、照準はぶれやすい。補助装備として使う。 | kg=0.09 fx=blast:16,stam:11,aim:-5 band
    cs_band_00b | 藍島の手当番腕章 | 藍手腕章 | cs_band.80 #546567 #79bdf1 *fish | 930 | 1 | 代金は港を出た時に払う約束だった。血が止まりやすいが、傷は重くなりやすい。補助装備として使う。 | kg=0.05 fx=clot:30,aim:7,res:-6 band
    cs_band_00c | 潮輪の乗組員腕章 | 潮乗腕章 | cs_band.93 #a98557 #96d0d4 *cat | 2400 | 1 | 船頭が代金の代わりに置いていった。持ち替えが速いが、腹が減りやすい。補助装備として使う。 | kg=0.09 fx=swap:16,med:13,hunger:-15 band
    cs_band_00d | 南岸の投索手腕章 | 南投腕章 | cs_band.102 #88764a #96d0d4 *cat | 3000 | 2 | 荷札には入港の印が二つ。遠くに投げられるが、血が止まりにくい。補助装備として使う。 | kg=0.14 fx=toss:7,res:8,clot:-24 band
    cs_band_00e | 底引きの休憩番腕章 | 底休腕章 | cs_band.5 #425262 #d4e9f7 *crown | 2400 | 1 | 渡りの船が浜へ残した。息が戻りやすいが、投げる距離は短い。補助装備として使う。 | kg=0.1 fx=stam:15,aim:5,toss:-7 band
    cs_band_00f | 織潮の記録手腕章 | 織記腕章 | cs_band.9 #7e7261 #fca34e *gear | 1950 | 1 | 古い作業日誌の図案を起こした。照準がぶれにくいが、走るには向かない。補助装備として使う。 | kg=0.26 fx=aim:10,toss:13,run:-4 band
    cs_band_00g | 灰島の荷役隊腕章 | 灰荷腕章 | cs_band.19 #935632 #d9d5fe *snow | 900 | 1 | 木箱の内側に届け先の地図がある。荷を多く持てるが、捜索は遅くなる。補助装備として使う。 | kg=0.12 fx=carry:4,clot:15,search:-9 band
    cs_band_00h | 水先の警備係腕章 | 水警腕章 | cs_band.29 #477392 #96d0d4 *eye | 2550 | 1 | 三つの島で持ち回りで作る。負傷に強くなるが、足音が響く。補助装備として使う。 | kg=0.19 fx=res:8,hunger:20,quiet:-13 band
    cs_band_00i | 藻浜の捜索員腕章 | 藻捜腕章 | cs_band.35 #417573 #d9d5fe *leaf | 2750 | 1 | 渡し舟で島から届く。捜索が速くなるが、荷物は控えめに。補助装備として使う。 | kg=0.06 fx=search:15,aim:7,carry:-3 band
    cs_band_00j | 網倉の風待ち腕章 | 網風腕章 | cs_band.45 #657348 #79bdf1 *helm | 4200 | 2 | 港の倉で整備した。足音が小さくなるが、喉は渇きやすい。補助装備として使う。 | kg=0.23 fx=quiet:12,search:18,thirst:-11 band
    cs_band_00k | 舟番の給水係腕章 | 舟給腕章 | cs_band.52 #546551 #fae59f *snow | 3400 | 2 | 夜番の腰袋に収まっていた。喉が渇きにくいが、血が止まりにくい。補助装備として使う。 | kg=0.05 fx=thirst:22,res:9,clot:-25 band
    cs_band_00l | 明け浜の炊事番腕章 | 明炊腕章 | cs_band.56 #465c67 #d9d5fe *tri | 3900 | 2 | 船から船へと渡り歩いた。腹が減りにくいが、傷は重くなりやすい。補助装備として使う。 | kg=0.05 fx=hunger:16,swap:22,res:-6 band
    cs_band_00m | 霧明けの救護班腕章 | 霧救腕章 | cs_band.68 #6e627d #d4e9f7 *moon | 1600 | 1 | 橋のたもとの工員が分けてくれた。手当てが早まるが、足音が響く。補助装備として使う。 | kg=0.19 fx=med:22,clot:21,quiet:-10 band
    cs_band_00n | 長浜の退避係腕章 | 長退腕章 | cs_band.76 #465c67 #d4e9f7 *maple | 3050 | 2 | 係留索の切れ端で包んであった。爆風に強いが、走るには向かない。補助装備として使う。 | kg=0.09 fx=blast:30,hunger:12,run:-3 band
    cs_band_00o | 藻浜の手当番腕章 | 藻手腕章 | cs_band.82 #425262 #d9d5fe *leaf | 2150 | 1 | 渡し舟で島から届く。血が止まりやすいが、傷は重くなりやすい。補助装備として使う。 | kg=0.2 fx=clot:25,search:15,res:-7 band
    cs_band_00p | 東浜の乗組員腕章 | 東乗腕章 | cs_band.95 #4d7569 #c1e4be *ring | 2850 | 2 | 沖合の船団から届いた。持ち替えが速いが、投げる距離は短い。補助装備として使う。 | kg=0.24 fx=swap:18,aim:10,toss:-7 band
    cs_band_00q | 長浜の投索手腕章 | 長投腕章 | cs_band.103 #546567 #deadaf *maple | 3600 | 2 | 係留索の切れ端で包んであった。遠くに投げられるが、傷は重くなりやすい。補助装備として使う。 | kg=0.09 fx=toss:14,swap:16,res:-5 band
    cs_band_00r | 雨宿りの休憩番腕章 | 雨休腕章 | cs_band.7 #417573 #deadaf *bolt | 4500 | 2 | 入江の奥の工場で作られる。息が戻りやすいが、足音が響く。補助装備として使う。 | kg=0.25 fx=stam:19,thirst:22,quiet:-14 band
    cs_band_00s | 底引きの記録手腕章 | 底記腕章 | cs_band.15 #7e7261 #fca34e *crown | 2200 | 1 | 渡りの船が浜へ残した。照準がぶれにくいが、投げる距離は短い。補助装備として使う。 | kg=0.11 fx=aim:9,search:18,toss:-13 band
    cs_band_00t | 夜波の荷役隊腕章 | 夜荷腕章 | cs_band.18 #927053 #e9ce88 *crab | 1650 | 1 | 桟橋の朝市に並ぶ品。荷を多く持てるが、走るには向かない。補助装備として使う。 | kg=0.15 fx=carry:5,med:18,run:-3 band
    cs_band_00u | 織潮の警備係腕章 | 織警腕章 | cs_band.26 #997050 #e5ae59 *gear | 4550 | 2 | 古い作業日誌の図案を起こした。負傷に強くなるが、荷物は控えめに。補助装備として使う。 | kg=0.19 fx=res:8,stam:14,carry:-6 band
    cs_band_00v | 南岸の捜索員腕章 | 南捜腕章 | cs_band.39 #784b43 #f59465 *cat | 3300 | 2 | 荷札には入港の印が二つ。捜索が速くなるが、足音が響く。補助装備として使う。 | kg=0.24 fx=search:16,run:5,quiet:-14 band
    cs_band_00w | 織潮の風待ち腕章 | 織風腕章 | cs_band.40 #7e7261 #d9d5fe *gear | 1800 | 1 | 古い作業日誌の図案を起こした。足音が小さくなるが、捜索は遅くなる。補助装備として使う。 | kg=0.27 fx=quiet:7,res:6,search:-9 band
    cs_band_00x | 白湾の給水係腕章 | 白給腕章 | cs_band.55 #465c67 #e9ce88 *helm | 1850 | 1 | 故障した船の荷から回収した。喉が渇きにくいが、爆風には弱い。補助装備として使う。 | kg=0.15 fx=thirst:8,stam:12,blast:-23 band
    cs_band_00y | 帆綱の炊事番腕章 | 帆炊腕章 | cs_band.58 #60738a #d4e9f7 *bars | 3700 | 2 | 保管箱には小さな潮だまりの跡。腹が減りにくいが、血が止まりにくい。補助装備として使う。 | kg=0.12 fx=hunger:20,quiet:11,clot:-14 band
    cs_band_00z | 漁り火の救護班腕章 | 漁救腕章 | cs_band.67 #927053 #a5d4ad *arrow | 3050 | 2 | 埠頭の修理会に出た品。手当てが早まるが、持ち替えにもたつく。補助装備として使う。 | kg=0.11 fx=med:18,search:18,swap:-10 band
    cs_band_010 | 舟番の退避係腕章 | 舟退腕章 | cs_band.77 #546551 #fca34e *snow | 2200 | 1 | 夜番の腰袋に収まっていた。爆風に強いが、血が止まりにくい。補助装備として使う。 | kg=0.09 fx=blast:13,aim:7,clot:-26 band
    cs_band_011 | 渡り瀬の手当番腕章 | 渡手腕章 | cs_band.81 #935632 #a5d4ad *flower | 1900 | 1 | 箱に出荷の日だけを打った。血が止まりやすいが、走るには向かない。補助装備として使う。 | kg=0.11 fx=clot:14,toss:18,run:-3 band
    cs_band_012 | 西堤の乗組員腕章 | 西乗腕章 | cs_band.91 #835245 #eae5ba *dot | 6200 | 2 | 船具屋の棚に長く置かれていた。持ち替えが速いが、足音が響く。補助装備として使う。 | kg=0.13 fx=swap:21,stam:19,quiet:-12 band
    cs_band_013 | 造船台の投索手腕章 | 造投腕章 | cs_band.102 #88764a #d9d5fe *band | 1750 | 1 | 埠頭の仲買が押さえた品。遠くに投げられるが、持ち替えにもたつく。補助装備として使う。 | kg=0.12 fx=toss:12,med:14,swap:-11 band
    cs_band_014 | 白湾の休憩番腕章 | 白休腕章 | cs_band.2 #465c67 #deadaf *helm | 8500 | 3 | 故障した船の荷から回収した。息が戻りやすいが、荷物は控えめに。補助装備として使う。 | kg=0.12 fx=stam:18,search:18,carry:-6 band
    cs_band_015 | 橋守の記録手腕章 | 橋記腕章 | cs_band.9 #667776 #96d0d4 *flame | 1500 | 1 | 波をかぶる職場からの注文品。照準がぶれにくいが、荷物は控えめに。補助装備として使う。 | kg=0.19 fx=aim:9,clot:22,carry:-4 band
    cs_band_016 | 南岸の荷役隊腕章 | 南荷腕章 | cs_band.18 #997050 #eae5ba *cat | 1800 | 1 | 荷札には入港の印が二つ。荷を多く持てるが、走るには向かない。補助装備として使う。 | kg=0.23 fx=carry:5,toss:14,run:-4 band
    cs_band_017 | 名残浦の警備係腕章 | 名警腕章 | cs_band.31 #4d7569 #e5ae59 *bird | 1200 | 1 | 海沿いの作業場で仕上げた。負傷に強くなるが、腹が減りやすい。補助装備として使う。 | kg=0.1 fx=res:4,clot:22,hunger:-9 band
    cs_band_018 | 夕映の捜索員腕章 | 夕捜腕章 | cs_band.34 #7e7261 #c1e4be *note | 2950 | 2 | 引き揚げ船の整備班に好まれた。捜索が速くなるが、血が止まりにくい。補助装備として使う。 | kg=0.09 fx=search:14,aim:8,clot:-16 band
    cs_band_019 | 夜波の風待ち腕章 | 夜風腕章 | cs_band.41 #927053 #94cbc3 *crab | 2650 | 1 | 桟橋の朝市に並ぶ品。足音が小さくなるが、爆風には弱い。補助装備として使う。 | kg=0.27 fx=quiet:14,stam:10,blast:-19 band
    cs_band_01a | 織潮の給水係腕章 | 織給腕章 | cs_band.54 #425262 #e5ae59 *gear | 3150 | 2 | 古い作業日誌の図案を起こした。喉が渇きにくいが、荷物は控えめに。補助装備として使う。 | kg=0.08 fx=thirst:12,swap:12,carry:-4 band
    cs_band_01b | 織潮の炊事番腕章 | 織炊腕章 | cs_band.63 #997050 #fca34e *gear | 1850 | 1 | 古い作業日誌の図案を起こした。腹が減りにくいが、捜索は遅くなる。補助装備として使う。 | kg=0.08 fx=hunger:22,med:22,search:-15 band
    cs_band_01c | 雲間の救護班腕章 | 雲救腕章 | cs_band.68 #a98557 #fca34e *star4 | 1400 | 1 | その昔、灯台行きの船に積まれた。手当てが早まるが、持ち替えにもたつく。補助装備として使う。 | kg=0.15 fx=med:21,res:4,swap:-16 band
    cs_band_01d | 黒瀬の退避係腕章 | 黒退腕章 | cs_band.79 #997050 #e9ce88 *paw | 3050 | 2 | 浮き桟橋の定番品。爆風に強いが、喉は渇きやすい。補助装備として使う。 | kg=0.05 fx=blast:30,med:16,thirst:-9 band
    cs_band_01e | 岬風の手当番腕章 | 岬手腕章 | cs_band.81 #596985 #c1e4be *leaf | 1650 | 1 | 船の整備帳に受領の印がある。血が止まりやすいが、照準はぶれやすい。補助装備として使う。 | kg=0.22 fx=clot:28,run:2,aim:-7 band
    cs_band_01f | 帆綱の乗組員腕章 | 帆乗腕章 | cs_band.94 #60738a #fae59f *bars | 2600 | 1 | 保管箱には小さな潮だまりの跡。持ち替えが速いが、投げる距離は短い。補助装備として使う。 | kg=0.19 fx=swap:15,med:15,toss:-13 band
    cs_band_01g | 底引きの投索手腕章 | 底投腕章 | cs_band.98 #88764a #d4e9f7 *crown | 1200 | 1 | 渡りの船が浜へ残した。遠くに投げられるが、捜索は遅くなる。補助装備として使う。 | kg=0.19 fx=toss:13,aim:10,search:-15 band
    cs_band_01h | 岩戸の休憩番腕章 | 岩休腕章 | cs_band.4 #6d7b92 #f59465 *mount | 2950 | 2 | 海霧の切れ間を縫って運び込んだ。息が戻りやすいが、喉は渇きやすい。補助装備として使う。 | kg=0.09 fx=stam:15,run:3,thirst:-11 band
    cs_band_01i | 銀笛の記録手腕章 | 銀記腕章 | cs_band.11 #887158 #e5ae59 *wave | 960 | 1 | あの夜、波止場に残された一品。照準がぶれにくいが、持ち替えにもたつく。補助装備として使う。 | kg=0.24 fx=aim:10,carry:5,swap:-12 band
    cs_band_01j | 黒瀬の荷役隊腕章 | 黒荷腕章 | cs_band.18 #717667 #a5d4ad *paw | 2800 | 2 | 浮き桟橋の定番品。荷を多く持てるが、血が止まりにくい。補助装備として使う。 | kg=0.15 fx=carry:5,swap:14,clot:-13 band
    cs_band_01k | 貝殻の警備係腕章 | 貝警腕章 | cs_band.27 #655446 #fae59f *tower | 2350 | 1 | 積み荷には目印の白い糸が結ばれる。負傷に強くなるが、捜索は遅くなる。補助装備として使う。 | kg=0.18 fx=res:8,swap:10,search:-7 band
    cs_band_01l | 漁り火の捜索員腕章 | 漁捜腕章 | cs_band.36 #9c5549 #eb886b *arrow | 2900 | 2 | 埠頭の修理会に出た品。捜索が速くなるが、照準はぶれやすい。補助装備として使う。 | kg=0.07 fx=search:10,quiet:11,aim:-5 band
    cs_band_01m | 港外の風待ち腕章 | 港風腕章 | cs_band.43 #9c5549 #79bdf1 *sun | 1350 | 1 | 川を下って浜へ届く。足音が小さくなるが、持ち替えにもたつく。補助装備として使う。 | kg=0.21 fx=quiet:13,clot:30,swap:-9 band
    cs_band_01n | 朝凪の給水係腕章 | 朝給腕章 | cs_band.51 #6e627d #e5ae59 *fish | 1550 | 1 | 潮が引いた時だけ開く工房から来た。喉が渇きにくいが、傷は重くなりやすい。補助装備として使う。 | kg=0.25 fx=thirst:11,clot:16,res:-5 band
    cs_band_01o | 夜波の炊事番腕章 | 夜炊腕章 | cs_band.59 #546567 #d4e9f7 *crab | 1300 | 1 | 桟橋の朝市に並ぶ品。腹が減りにくいが、喉は渇きやすい。補助装備として使う。 | kg=0.09 fx=hunger:15,clot:18,thirst:-16 band
    cs_band_01p | 灰波の救護班腕章 | 灰救腕章 | cs_band.68 #546551 #e9ce88 *paw | 2250 | 1 | 浜の組合が数をそろえた。手当てが早まるが、照準はぶれやすい。補助装備として使う。 | kg=0.23 fx=med:22,carry:6,aim:-7 band
    cs_band_01q | 浜影の退避係腕章 | 浜退腕章 | cs_band.79 #717667 #a5d4ad *bolt | 2250 | 1 | 船台の職人が選んだ。爆風に強いが、走るには向かない。補助装備として使う。 | kg=0.09 fx=blast:18,swap:8,run:-4 band
    cs_band_01r | 底引きの手当番腕章 | 底手腕章 | cs_band.84 #88764a #d4e9f7 *crown | 1150 | 1 | 渡りの船が浜へ残した。血が止まりやすいが、傷は重くなりやすい。補助装備として使う。 | kg=0.19 fx=clot:30,carry:3,res:-4 band
    cs_band_01s | 雲間の乗組員腕章 | 雲乗腕章 | cs_band.93 #7c5853 #d9d5fe *star4 | 1450 | 1 | その昔、灯台行きの船に積まれた。持ち替えが速いが、足音が響く。補助装備として使う。 | kg=0.06 fx=swap:10,carry:6,quiet:-10 band
    cs_band_01t | 千鳥の投索手腕章 | 千投腕章 | cs_band.100 #60738a #eb886b *key | 1750 | 1 | 時化で遅れていた荷の一つ。遠くに投げられるが、息の戻りは遅い。補助装備として使う。 | kg=0.1 fx=toss:13,thirst:17,stam:-12 band
    cs_band_01u | 岬風の休憩番腕章 | 岬休腕章 | cs_band.7 #6e627d #96d0d4 *leaf | 5900 | 2 | 船の整備帳に受領の印がある。息が戻りやすいが、爆風には弱い。補助装備として使う。 | kg=0.18 fx=stam:17,swap:22,blast:-17 band
    cs_band_01v | 灰波の記録手腕章 | 灰記腕章 | cs_band.9 #417573 #d4e9f7 *paw | 1500 | 1 | 浜の組合が数をそろえた。照準がぶれにくいが、血が止まりにくい。補助装備として使う。 | kg=0.1 fx=aim:9,carry:6,clot:-16 band
    cs_band_01w | 千鳥の荷役隊腕章 | 千荷腕章 | cs_band.17 #353b45 #d4e9f7 *key | 1500 | 1 | 時化で遅れていた荷の一つ。荷を多く持てるが、捜索は遅くなる。補助装備として使う。 | kg=0.15 fx=carry:6,stam:10,search:-10 band
    cs_band_01x | 浮き橋の警備係腕章 | 浮警腕章 | cs_band.25 #a98557 #c1e4be *drop | 2200 | 1 | 小島の工場の最後の出荷品。負傷に強くなるが、走るには向かない。補助装備として使う。 | kg=0.09 fx=res:6,toss:14,run:-3 band
    cs_band_01y | 雲間の捜索員腕章 | 雲捜腕章 | cs_band.39 #477392 #d9d5fe *star4 | 1650 | 1 | その昔、灯台行きの船に積まれた。捜索が速くなるが、腹が減りやすい。補助装備として使う。 | kg=0.1 fx=search:8,run:3,hunger:-18 band
    cs_band_01z | 貝殻の風待ち腕章 | 貝風腕章 | cs_band.46 #685b65 #fca34e *tower | 970 | 1 | 積み荷には目印の白い糸が結ばれる。足音が小さくなるが、息の戻りは遅い。補助装備として使う。 | kg=0.06 fx=quiet:11,carry:4,stam:-13 band
    cs_band_020 | 造船台の給水係腕章 | 造給腕章 | cs_band.55 #997050 #82d3d5 *band | 1900 | 1 | 埠頭の仲買が押さえた品。喉が渇きにくいが、投げる距離は短い。補助装備として使う。 | kg=0.08 fx=thirst:19,med:17,toss:-12 band
    cs_band_021 | 緑湾の炊事番腕章 | 緑炊腕章 | cs_band.59 #477476 #fca34e *anchor | 1650 | 1 | 倉持ちの船主の特注品。腹が減りにくいが、爆風には弱い。補助装備として使う。 | kg=0.25 fx=hunger:15,toss:8,blast:-27 band
    cs_band_022 | 潮輪の救護班腕章 | 潮救腕章 | cs_band.65 #477392 #c1e4be *cat | 1850 | 1 | 船頭が代金の代わりに置いていった。手当てが早まるが、喉は渇きやすい。補助装備として使う。 | kg=0.17 fx=med:21,res:4,thirst:-17 band
    cs_band_023 | 網倉の退避係腕章 | 網退腕章 | cs_band.78 #417573 #eb886b *helm | 3950 | 2 | 港の倉で整備した。爆風に強いが、捜索は遅くなる。補助装備として使う。 | kg=0.06 fx=blast:23,swap:22,search:-9 band
    cs_band_024 | 飛沫の手当番腕章 | 飛手腕章 | cs_band.83 #685b65 #eb886b *drop | 900 | 1 | 旧い型を直して作った。血が止まりやすいが、持ち替えにもたつく。補助装備として使う。 | kg=0.05 fx=clot:30,toss:14,swap:-17 band
    cs_band_025 | 丸石の乗組員腕章 | 丸乗腕章 | cs_band.91 #6d7b92 #79bdf1 *star | 3750 | 2 | 一年越しに注文主へ届いた。持ち替えが速いが、腹が減りやすい。補助装備として使う。 | kg=0.24 fx=swap:15,thirst:21,hunger:-10 band
    cs_band_026 | 朝凪の投索手腕章 | 朝投腕章 | cs_band.97 #6e627d #f59465 *fish | 2000 | 1 | 潮が引いた時だけ開く工房から来た。遠くに投げられるが、手当てには手間取る。補助装備として使う。 | kg=0.27 fx=toss:17,clot:13,med:-17 band
    cs_band_027 | 小舟の休憩番腕章 | 小休腕章 | cs_band.0 #497264 #e9ce88 *crown | 2600 | 1 | 波打ち際の小さな店で売る。息が戻りやすいが、足音が響く。補助装備として使う。 | kg=0.21 fx=stam:19,aim:8,quiet:-14 band
    cs_band_028 | 水先の記録手腕章 | 水記腕章 | cs_band.10 #406498 #f59465 *eye | 1050 | 1 | 三つの島で持ち回りで作る。照準がぶれにくいが、足音が響く。補助装備として使う。 | kg=0.15 fx=aim:7,carry:5,quiet:-12 band
    cs_band_029 | 網倉の荷役隊腕章 | 網荷腕章 | cs_band.16 #935632 #a5d4ad *helm | 2000 | 1 | 港の倉で整備した。荷を多く持てるが、投げる距離は短い。補助装備として使う。 | kg=0.11 fx=carry:5,swap:19,toss:-12 band
    cs_band_02a | 水鏡の警備係腕章 | 水警腕章 | cs_band.29 #887158 #f59465 *ship | 3950 | 2 | 北向きの工房で一つずつ仕上げる。負傷に強くなるが、荷物は控えめに。補助装備として使う。 | kg=0.23 fx=res:7,search:13,carry:-4 band
    cs_band_02b | 検潮の捜索員腕章 | 検捜腕章 | cs_band.37 #5a704e #eae5ba *sun | 1700 | 1 | 油紙に包んで船で送る。捜索が速くなるが、爆風には弱い。補助装備として使う。 | kg=0.07 fx=search:11,med:11,blast:-21 band
    cs_band_02c | 水車の風待ち腕章 | 水風腕章 | cs_band.41 #417573 #eb886b *quarter | 3650 | 2 | 届け先の名だけ塩で消えた。足音が小さくなるが、荷物は控えめに。補助装備として使う。 | kg=0.13 fx=quiet:14,swap:10,carry:-5 band
    cs_band_02d | 潮待ちの給水係腕章 | 潮給腕章 | cs_band.52 #4d7569 #deadaf *crab | 1450 | 1 | 桟橋で拾った品書きにも載っていた。喉が渇きにくいが、捜索は遅くなる。補助装備として使う。 | kg=0.16 fx=thirst:12,toss:7,search:-13 band
    cs_band_02e | 水鏡の炊事番腕章 | 水炊腕章 | cs_band.56 #887158 #f59465 *ship | 4900 | 2 | 北向きの工房で一つずつ仕上げる。腹が減りにくいが、手当てには手間取る。補助装備として使う。 | kg=0.24 fx=hunger:19,search:17,med:-10 band
    cs_band_02f | 残月の救護班腕章 | 残救腕章 | cs_band.67 #935632 #a5d4ad *hex | 1300 | 1 | 出港前の船へ運ぶはずの品。手当てが早まるが、足音が響く。補助装備として使う。 | kg=0.06 fx=med:21,carry:4,quiet:-15 band
    cs_band_02g | 水車の退避係腕章 | 水退腕章 | cs_band.78 #417573 #79bdf1 *quarter | 3650 | 2 | 届け先の名だけ塩で消えた。爆風に強いが、息の戻りは遅い。補助装備として使う。 | kg=0.24 fx=blast:28,swap:17,stam:-12 band
    cs_band_02h | 黒瀬の手当番腕章 | 黒手腕章 | cs_band.85 #997050 #eb886b *paw | 2250 | 1 | 浮き桟橋の定番品。血が止まりやすいが、照準はぶれやすい。補助装備として使う。 | kg=0.13 fx=clot:24,swap:13,aim:-7 band
    cs_band_02i | 黒瀬の乗組員腕章 | 黒乗腕章 | cs_band.91 #717667 #e9ce88 *paw | 4900 | 2 | 浮き桟橋の定番品。持ち替えが速いが、荷物は控えめに。補助装備として使う。 | kg=0.12 fx=swap:18,hunger:17,carry:-3 band
    cs_band_02j | 塩樽の投索手腕章 | 塩投腕章 | cs_band.98 #887158 #fca34e *maple | 2950 | 2 | 長旅の末に浜へ届いた。遠くに投げられるが、荷物は控えめに。補助装備として使う。 | kg=0.2 fx=toss:8,thirst:13,carry:-5 band
    cs_band_02k | 藻浜の休憩番腕章 | 藻休腕章 | cs_band.5 #7e7261 #deadaf *leaf | 2050 | 1 | 渡し舟で島から届く。息が戻りやすいが、持ち替えにもたつく。補助装備として使う。 | kg=0.2 fx=stam:15,thirst:13,swap:-18 band
    cs_band_02l | 浜影の記録手腕章 | 浜記腕章 | cs_band.8 #60738a #94cbc3 *bolt | 1350 | 1 | 船台の職人が選んだ。照準がぶれにくいが、傷は重くなりやすい。補助装備として使う。 | kg=0.07 fx=aim:11,quiet:7,res:-5 band
    cs_band_02m | 水車の荷役隊腕章 | 水荷腕章 | cs_band.20 #657348 #79bdf1 *quarter | 1900 | 1 | 届け先の名だけ塩で消えた。荷を多く持てるが、照準はぶれやすい。補助装備として使う。 | kg=0.04 fx=carry:4,quiet:14,aim:-5 band
    cs_band_02n | 明け浜の警備係腕章 | 明警腕章 | cs_band.28 #967f64 #fae59f *tri | 1150 | 1 | 船から船へと渡り歩いた。負傷に強くなるが、捜索は遅くなる。補助装備として使う。 | kg=0.14 fx=res:4,quiet:10,search:-15 band
    cs_band_02o | 浮き橋の捜索員腕章 | 浮捜腕章 | cs_band.34 #477392 #fca34e *drop | 3550 | 2 | 小島の工場の最後の出荷品。捜索が速くなるが、腹が減りやすい。補助装備として使う。 | kg=0.22 fx=search:12,stam:12,hunger:-14 band
    cs_band_02p | 飛沫の風待ち腕章 | 飛風腕章 | cs_band.40 #6d7b92 #d4e9f7 *drop | 2000 | 1 | 旧い型を直して作った。足音が小さくなるが、息の戻りは遅い。補助装備として使う。 | kg=0.17 fx=quiet:10,swap:17,stam:-16 band
    cs_band_02q | 丸石の給水係腕章 | 丸給腕章 | cs_band.55 #5b7374 #a5d4ad *star | 4700 | 2 | 一年越しに注文主へ届いた。喉が渇きにくいが、照準はぶれやすい。補助装備として使う。 | kg=0.23 fx=thirst:15,search:17,aim:-7 band
    cs_band_02r | 沖針の炊事番腕章 | 沖炊腕章 | cs_band.61 #346b77 #e5ae59 *star | 2650 | 1 | 見本市でひときわ目を引いた。腹が減りにくいが、足音が響く。補助装備として使う。 | kg=0.08 fx=hunger:10,stam:16,quiet:-12 band
    cs_band_02s | 水車の救護班腕章 | 水救腕章 | cs_band.64 #657348 #d4e9f7 *quarter | 2100 | 1 | 届け先の名だけ塩で消えた。手当てが早まるが、捜索は遅くなる。補助装備として使う。 | kg=0.27 fx=med:17,quiet:11,search:-10 band
    cs_band_02t | 造船台の退避係腕章 | 造退腕章 | cs_band.72 #7e7261 #82d3d5 *band | 5600 | 2 | 埠頭の仲買が押さえた品。爆風に強いが、喉は渇きやすい。補助装備として使う。 | kg=0.2 fx=blast:30,swap:21,thirst:-13 band
    cs_band_02u | 夕貝の手当番腕章 | 夕手腕章 | cs_band.86 #927053 #c1e4be *moon | 1100 | 1 | 夜市にだけ荷を出す職人の品。血が止まりやすいが、捜索は遅くなる。補助装備として使う。 | kg=0.21 fx=clot:21,quiet:7,search:-10 band
    cs_band_02v | 小潮の乗組員腕章 | 小乗腕章 | cs_band.90 #935632 #96d0d4 *shield | 2850 | 2 | 運び手は渡し賃をこれで払った。持ち替えが速いが、傷は重くなりやすい。補助装備として使う。 | kg=0.22 fx=swap:21,carry:7,res:-7 band
    cs_band_02w | 帆綱の投索手腕章 | 帆投腕章 | cs_band.97 #497264 #deadaf *bars | 2700 | 1 | 保管箱には小さな潮だまりの跡。遠くに投げられるが、足音が響く。補助装備として使う。 | kg=0.19 fx=toss:11,stam:9,quiet:-8 band
    cs_band_02x | 漁り火の休憩番腕章 | 漁休腕章 | cs_band.6 #346b77 #a5d4ad *arrow | 1850 | 1 | 埠頭の修理会に出た品。息が戻りやすいが、腹が減りやすい。補助装備として使う。 | kg=0.04 fx=stam:17,clot:30,hunger:-13 band
    cs_band_02y | 丸石の記録手腕章 | 丸記腕章 | cs_band.15 #835245 #eae5ba *star | 1600 | 1 | 一年越しに注文主へ届いた。照準がぶれにくいが、手当てには手間取る。補助装備として使う。 | kg=0.13 fx=aim:5,toss:8,med:-11 band
    cs_band_02z | 西堤の荷役隊腕章 | 西荷腕章 | cs_band.18 #477392 #eae5ba *dot | 1450 | 1 | 船具屋の棚に長く置かれていた。荷を多く持てるが、手当てには手間取る。補助装備として使う。 | kg=0.06 fx=carry:5,hunger:16,med:-14 band
    cs_band_030 | 水車の警備係腕章 | 水警腕章 | cs_band.24 #546551 #d4e9f7 *quarter | 2300 | 1 | 届け先の名だけ塩で消えた。負傷に強くなるが、投げる距離は短い。補助装備として使う。 | kg=0.04 fx=res:7,search:12,toss:-9 band
    cs_band_031 | 沖針の捜索員腕章 | 沖捜腕章 | cs_band.37 #655446 #e5ae59 *star | 2100 | 1 | 見本市でひときわ目を引いた。捜索が速くなるが、息の戻りは遅い。補助装備として使う。 | kg=0.08 fx=search:11,run:5,stam:-10 band
    cs_band_032 | 丸石の風待ち腕章 | 丸風腕章 | cs_band.44 #4d7569 #79bdf1 *star | 1450 | 1 | 一年越しに注文主へ届いた。足音が小さくなるが、腹が減りやすい。補助装備として使う。 | kg=0.24 fx=quiet:8,aim:11,hunger:-14 band
    cs_band_033 | 油桟橋の給水係腕章 | 油給腕章 | cs_band.51 #835245 #deadaf *star4 | 1900 | 1 | 月に一便の小船で届く。喉が渇きにくいが、爆風には弱い。補助装備として使う。 | kg=0.25 fx=thirst:15,res:8,blast:-24 band
    cs_band_034 | 舟渡しの炊事番腕章 | 舟炊腕章 | cs_band.60 #935632 #82d3d5 *gear | 2150 | 1 | 海辺で働く人に先に回された。腹が減りにくいが、傷は重くなりやすい。補助装備として使う。 | kg=0.22 fx=hunger:10,quiet:11,res:-7 band
    cs_band_035 | 丸石の救護班腕章 | 丸救腕章 | cs_band.66 #4d7569 #79bdf1 *star | 2000 | 1 | 一年越しに注文主へ届いた。手当てが早まるが、息の戻りは遅い。補助装備として使う。 | kg=0.27 fx=med:11,swap:18,stam:-16 band
    cs_band_036 | 貝殻の退避係腕章 | 貝退腕章 | cs_band.73 #835245 #94cbc3 *tower | 5100 | 2 | 積み荷には目印の白い糸が結ばれる。爆風に強いが、血が止まりにくい。補助装備として使う。 | kg=0.16 fx=blast:28,quiet:18,clot:-15 band
    cs_band_037 | 浜影の手当番腕章 | 浜手腕章 | cs_band.84 #997050 #79bdf1 *bolt | 1450 | 1 | 船台の職人が選んだ。血が止まりやすいが、喉は渇きやすい。補助装備として使う。 | kg=0.22 fx=clot:21,res:8,thirst:-14 band
    cs_band_038 | 南岸の乗組員腕章 | 南乗腕章 | cs_band.95 #784b43 #f59465 *cat | 2100 | 1 | 荷札には入港の印が二つ。持ち替えが速いが、爆風には弱い。補助装備として使う。 | kg=0.05 fx=swap:17,run:4,blast:-25 band
    cs_band_039 | 霧明けの投索手腕章 | 霧投腕章 | cs_band.97 #465c67 #deadaf *moon | 1650 | 1 | 橋のたもとの工員が分けてくれた。遠くに投げられるが、足音が響く。補助装備として使う。 | kg=0.23 fx=toss:12,carry:5,quiet:-12 band
  `),
  ...coastTable('backpack', `
    cs_hold_001 | 漁り火の銃架箱 | 漁銃架 | cs_hold.4 #9c5549 #f59465 *arrow | 17600 | 4 | 埠頭の修理会に出た品。銃は中に収めるとさらに18％軽い。持ち替えが速い。 | kg=3.44 4x4 grid=7x4 load=-11 spd=-3 fx=swap:17,clot:30,carry:-3 cradle=weapon relief=18
    cs_hold_002 | 夕貝の弾納め | 夕弾納 | cs_hold.14 #927053 #e5ae59 *moon | 26100 | 4 | 夜市にだけ荷を出す職人の品。弾薬は中に収めるとさらに18％軽い。照準がぶれにくい。 | kg=2.96 2x3 grid=5x6 load=-14 spd=-1 fx=aim:7,med:14 cradle=ammo relief=18
    cs_hold_003 | 朝凪の投具かご | 朝投具 | cs_hold.23 #596985 #a5d4ad *fish | 8600 | 3 | 潮が引いた時だけ開く工房から来た。投げ物は中に収めるとさらに19％軽い。遠くに投げられる。 | kg=1.29 3x2 grid=4x5 load=-4 spd=-1 fx=toss:14,quiet:10,hunger:-14 cradle=throw relief=19
    cs_hold_004 | 油桟橋のねじ棚 | 油部品 | cs_hold.29 #5b7374 #deadaf *star4 | 58800 | 5 | 月に一便の小船で届く。部品は中に収めるとさらに14％軽い。捜索が速くなる。 | kg=1.39 2x3 grid=8x5 load=-2 spd=-1 fx=search:16,hunger:22 cradle=part relief=14
    cs_hold_005 | 小舟の救急包み | 小救急 | cs_hold.33 #497264 #79bdf1 *crown | 18000 | 4 | 波打ち際の小さな店で売る。薬は中に収めるとさらに18％軽い。手当てが早まる。 | kg=1.34 2x3 grid=7x4 load=-6 spd=-4 fx=med:13,search:10,stam:-11 cradle=med relief=18
    cs_hold_006 | 油桟橋の工具棚 | 油工具 | cs_hold.46 #6d7b92 #fae59f *star4 | 9500 | 3 | 月に一便の小船で届く。工具は中に収めるとさらに13％軽い。血が止まりやすい。 | kg=3.28 3x2 grid=4x5 load=-13 spd=-3 fx=clot:18,carry:4,stam:-16 cradle=tool relief=13
    cs_hold_007 | 長浜の胴巻き入れ | 長胴巻 | cs_hold.49 #9c5549 #94cbc3 *maple | 8800 | 3 | 係留索の切れ端で包んであった。リグは中に収めるとさらに22％軽い。息が戻りやすい。 | kg=1.27 3x2 grid=6x4 load=-3 spd=-3 fx=stam:14,swap:12,blast:-25 cradle=rig relief=22
    cs_hold_008 | 東浜の食糧庫 | 東食糧 | cs_hold.59 #5b7374 #c1e4be *ring | 21200 | 4 | 沖合の船団から届いた。食料は中に収めるとさらに22％軽い。喉が渇きにくい。 | kg=1.47 2x3 grid=7x4 load=-9 spd=-4 fx=thirst:11,run:5,toss:-12 cradle=food relief=22
    cs_hold_009 | 夕貝の鍵納め | 夕鍵箱 | cs_hold.66 #887158 #fca34e *moon | 38700 | 4 | 夜市にだけ荷を出す職人の品。鍵は中に収めるとさらに15％軽い。足音が小さくなる。 | kg=1.34 4x4 grid=6x6 load=-13 spd=-4 fx=quiet:17,swap:19,hunger:-9 cradle=key relief=15
    cs_hold_00a | 南岸の収集箱 | 南収集 | cs_hold.76 #784b43 #e5ae59 *cat | 16700 | 4 | 荷札には入港の印が二つ。売り物は中に収めるとさらに11％軽い。腹が減りにくい。 | kg=2.18 3x4 grid=7x4 load=-7 spd=-3 fx=hunger:10,run:4,search:-13 cradle=valuable relief=11
    cs_hold_00b | 潮待ちの防具箱 | 潮防具 | cs_hold.82 #887158 #d9d5fe *crab | 11200 | 3 | 桟橋で拾った品書きにも載っていた。防具は中に収めるとさらに11％軽い。爆風に強い。 | kg=1.41 3x3 grid=5x4 load=-6 spd=-3 fx=blast:21,res:9 cradle=armor relief=11
    cs_hold_00c | 造船台の鉢かご | 造頭具 | cs_hold.93 #7e7261 #96d0d4 *band | 31500 | 4 | 埠頭の仲買が押さえた品。頭部防具は中に収めるとさらに11％軽い。荷を多く持てる。 | kg=3.78 3x2 grid=5x6 load=-15 spd=-5 fx=carry:7,search:14,aim:-7 cradle=helmet relief=11
    cs_hold_00d | 銀笛の銃架箱 | 銀銃架 | cs_hold.0 #887158 #eae5ba *wave | 15100 | 3 | あの夜、波止場に残された一品。銃は中に収めるとさらに20％軽い。持ち替えが速い。 | kg=3.92 3x4 grid=8x4 load=-4 spd=-5 fx=swap:10,res:5,med:-15 cradle=weapon relief=20
    cs_hold_00e | 残月の弾納め | 残弾納 | cs_hold.14 #546551 #eb886b *hex | 16000 | 3 | 出港前の船へ運ぶはずの品。弾薬は中に収めるとさらに15％軽い。照準がぶれにくい。 | kg=2.62 3x4 grid=7x4 load=-7 spd=-2 fx=aim:11,thirst:12,quiet:-11 cradle=ammo relief=15
    cs_hold_00f | 灰島の投具かご | 灰投具 | cs_hold.20 #657348 #82d3d5 *snow | 42000 | 5 | 木箱の内側に届け先の地図がある。投げ物は中に収めるとさらに14％軽い。遠くに投げられる。 | kg=2.19 3x4 grid=8x5 load=-12 spd=-3 fx=toss:17,med:17,run:-2 cradle=throw relief=14
    cs_hold_00g | 残月のねじ棚 | 残部品 | cs_hold.28 #546551 #79bdf1 *hex | 20000 | 4 | 出港前の船へ運ぶはずの品。部品は中に収めるとさらに13％軽い。捜索が速くなる。 | kg=1.36 4x4 grid=5x6 load=-12 spd=-6 fx=search:14,toss:16,quiet:-13 cradle=part relief=13
    cs_hold_00h | 東浜の救急包み | 東救急 | cs_hold.34 #655446 #deadaf *ring | 17000 | 4 | 沖合の船団から届いた。薬は中に収めるとさらに22％軽い。手当てが早まる。 | kg=1.44 3x3 grid=6x4 load=-15 spd=-3 fx=med:17,search:14,hunger:-13 cradle=med relief=22
    cs_hold_00i | 漁り火の工具棚 | 漁工具 | cs_hold.46 #9c5549 #79bdf1 *arrow | 9100 | 3 | 埠頭の修理会に出た品。工具は中に収めるとさらに14％軽い。血が止まりやすい。 | kg=3.48 2x3 grid=6x4 load=-6 spd=-6 fx=clot:23,aim:6,quiet:-12 cradle=tool relief=14
    cs_hold_00j | 網倉の胴巻き入れ | 網胴巻 | cs_hold.54 #417573 #e9ce88 *helm | 11900 | 3 | 港の倉で整備した。リグは中に収めるとさらに22％軽い。息が戻りやすい。 | kg=1.68 3x3 grid=7x4 load=-2 spd=-6 fx=stam:15,thirst:14,res:-4 cradle=rig relief=22
    cs_hold_00k | 潮待ちの食糧庫 | 潮食糧 | cs_hold.61 #4d7569 #d9d5fe *crab | 8000 | 3 | 桟橋で拾った品書きにも載っていた。食料は中に収めるとさらに14％軽い。喉が渇きにくい。 | kg=1.44 3x2 grid=5x4 load=-12 spd=-3 fx=thirst:12,carry:4,blast:-25 cradle=food relief=14
    cs_hold_00l | 舟番の鍵納め | 舟鍵箱 | cs_hold.65 #88764a #d9d5fe *snow | 8400 | 3 | 夜番の腰袋に収まっていた。鍵は中に収めるとさらに19％軽い。足音が小さくなる。 | kg=1.59 4x4 grid=4x5 load=-10 spd=-2 fx=quiet:18,search:14,carry:-5 cradle=key relief=19
    cs_hold_00m | 漁り火の収集箱 | 漁収集 | cs_hold.72 #346b77 #79bdf1 *arrow | 33400 | 4 | 埠頭の修理会に出た品。売り物は中に収めるとさらに15％軽い。腹が減りにくい。 | kg=1.6 2x3 grid=8x5 load=-3 spd=-5 fx=hunger:12,clot:18,toss:-8 cradle=valuable relief=15
    cs_hold_00n | 網倉の防具箱 | 網防具 | cs_hold.81 #417573 #a5d4ad *helm | 13800 | 3 | 港の倉で整備した。防具は中に収めるとさらに11％軽い。爆風に強い。 | kg=3.76 3x2 grid=5x5 load=-12 spd=-5 fx=blast:15,med:15 cradle=armor relief=11
    cs_hold_00o | 波頭の鉢かご | 波頭具 | cs_hold.93 #4d7569 #a5d4ad *wave | 32300 | 4 | 夜明けの船荷に紛れていた。頭部防具は中に収めるとさらに18％軽い。荷を多く持てる。 | kg=4.14 3x4 grid=8x4 load=-14 spd=-2 fx=carry:7,blast:14,search:-14 cradle=helmet relief=18
    cs_hold_00p | 鯨骨の銃架箱 | 鯨銃架 | cs_hold.2 #477476 #79bdf1 *flower | 6400 | 2 | 大橋の下の売店が取り寄せた。銃は中に収めるとさらに19％軽い。持ち替えが速い。 | kg=2.96 4x4 grid=5x4 load=-5 spd=-5 fx=swap:10,clot:24,toss:-15 cradle=weapon relief=19
    cs_hold_00q | 水脈の弾納め | 水弾納 | cs_hold.12 #353b45 #fae59f *crane | 53600 | 5 | 新しい包み紙の端に潮の跡。弾薬は中に収めるとさらに12％軽い。照準がぶれにくい。 | kg=1.21 4x4 grid=7x5 load=-14 spd=-4 fx=aim:10,carry:6 cradle=ammo relief=12
    cs_hold_00r | 検潮の投具かご | 検投具 | cs_hold.22 #5a704e #eae5ba *sun | 10000 | 3 | 油紙に包んで船で送る。投げ物は中に収めるとさらに15％軽い。遠くに投げられる。 | kg=2.64 3x4 grid=5x4 load=-5 spd=-3 fx=toss:17,run:5,hunger:-14 cradle=throw relief=15
    cs_hold_00s | 麦舟のねじ棚 | 麦部品 | cs_hold.30 #60738a #eae5ba *eye | 20700 | 4 | 港の決める検査を通った品。部品は中に収めるとさらに20％軽い。捜索が速くなる。 | kg=1.47 3x2 grid=6x5 load=-15 spd=-6 fx=search:15,stam:9,aim:-9 cradle=part relief=20
    cs_hold_00t | 夜波の救急包み | 夜救急 | cs_hold.38 #927053 #deadaf *crab | 17300 | 4 | 桟橋の朝市に並ぶ品。薬は中に収めるとさらに12％軽い。手当てが早まる。 | kg=3.9 3x2 grid=7x4 load=-9 spd=-4 fx=med:9,swap:19 cradle=med relief=12
    cs_hold_00u | 鯨骨の工具棚 | 鯨工具 | cs_hold.44 #9c5549 #e9ce88 *flower | 42400 | 5 | 大橋の下の売店が取り寄せた。工具は中に収めるとさらに12％軽い。血が止まりやすい。 | kg=2.16 2x3 grid=7x5 load=-5 spd=-1 fx=clot:29,med:17 cradle=tool relief=12
    cs_hold_00v | 舟番の胴巻き入れ | 舟胴巻 | cs_hold.52 #7e7261 #fca34e *snow | 14400 | 3 | 夜番の腰袋に収まっていた。リグは中に収めるとさらに15％軽い。息が戻りやすい。 | kg=3.81 3x3 grid=5x6 load=-2 spd=-6 fx=stam:13,swap:13 cradle=rig relief=15
    cs_hold_00w | 藍島の食糧庫 | 藍食糧 | cs_hold.60 #546567 #eae5ba *fish | 23400 | 4 | 代金は港を出た時に払う約束だった。食料は中に収めるとさらに11％軽い。喉が渇きにくい。 | kg=1.58 4x4 grid=6x6 load=-6 spd=-3 fx=thirst:10,search:16,run:-4 cradle=food relief=11
    cs_hold_00x | 潮輪の鍵納め | 潮鍵箱 | cs_hold.65 #a98557 #d9d5fe *cat | 19900 | 4 | 船頭が代金の代わりに置いていった。鍵は中に収めるとさらに21％軽い。足音が小さくなる。 | kg=4.13 3x4 grid=6x6 load=-2 spd=-5 fx=quiet:8,blast:16,med:-15 cradle=key relief=21
    cs_hold_00y | 残月の収集箱 | 残収集 | cs_hold.76 #5a704e #a5d4ad *hex | 16500 | 4 | 出港前の船へ運ぶはずの品。売り物は中に収めるとさらに12％軽い。腹が減りにくい。 | kg=2.69 3x4 grid=5x5 load=-9 spd=-1 fx=hunger:16,carry:4,thirst:-17 cradle=valuable relief=12
    cs_hold_00z | 波頭の防具箱 | 波防具 | cs_hold.83 #4d7569 #eb886b *wave | 10300 | 3 | 夜明けの船荷に紛れていた。防具は中に収めるとさらに15％軽い。爆風に強い。 | kg=3.41 3x4 grid=5x5 load=-8 spd=-3 fx=blast:17,thirst:12,search:-15 cradle=armor relief=15
    cs_hold_010 | 橋守の鉢かご | 橋頭具 | cs_hold.89 #7c5853 #82d3d5 *flame | 39800 | 4 | 波をかぶる職場からの注文品。頭部防具は中に収めるとさらに21％軽い。荷を多く持てる。 | kg=1.31 4x4 grid=7x5 load=-8 spd=-4 fx=carry:7,toss:17,med:-15 cradle=helmet relief=21
    cs_hold_011 | 造船台の銃架箱 | 造銃架 | cs_hold.4 #7e7261 #e5ae59 *band | 26600 | 4 | 埠頭の仲買が押さえた品。銃は中に収めるとさらに13％軽い。持ち替えが速い。 | kg=1.46 3x3 grid=8x4 load=-10 spd=-5 fx=swap:17,quiet:18,med:-9 cradle=weapon relief=13
    cs_hold_012 | 銀笛の弾納め | 銀弾納 | cs_hold.11 #887158 #e5ae59 *wave | 21800 | 4 | あの夜、波止場に残された一品。弾薬は中に収めるとさらに22％軽い。照準がぶれにくい。 | kg=1.75 2x3 grid=5x6 load=-7 spd=-2 fx=aim:9,blast:14,med:-12 cradle=ammo relief=22
    cs_hold_013 | 緑湾の投具かご | 緑投具 | cs_hold.16 #967f64 #c1e4be *anchor | 8600 | 3 | 倉持ちの船主の特注品。投げ物は中に収めるとさらに18％軽い。遠くに投げられる。 | kg=1.42 4x4 grid=6x4 load=-9 spd=-6 fx=toss:13,stam:9,clot:-22 cradle=throw relief=18
    cs_hold_014 | 長浜のねじ棚 | 長部品 | cs_hold.26 #9c5549 #fca34e *maple | 16000 | 3 | 係留索の切れ端で包んであった。部品は中に収めるとさらに15％軽い。捜索が速くなる。 | kg=3.46 2x3 grid=6x4 load=-15 spd=-2 fx=search:13,aim:9,thirst:-11 cradle=part relief=15
    cs_hold_015 | 明け浜の救急包み | 明救急 | cs_hold.36 #596985 #96d0d4 *tri | 27500 | 4 | 船から船へと渡り歩いた。薬は中に収めるとさらに14％軽い。手当てが早まる。 | kg=3.06 3x3 grid=8x4 load=-7 spd=-2 fx=med:19,blast:22,swap:-13 cradle=med relief=14
    cs_hold_016 | 渡り瀬の工具棚 | 渡工具 | cs_hold.47 #596985 #f59465 *flower | 19100 | 4 | 箱に出荷の日だけを打った。工具は中に収めるとさらに18％軽い。血が止まりやすい。 | kg=3.58 4x4 grid=6x5 load=-8 spd=-4 fx=clot:26,search:18,carry:-4 cradle=tool relief=18
    cs_hold_017 | 岬風の胴巻き入れ | 岬胴巻 | cs_hold.49 #967f64 #c1e4be *leaf | 20400 | 4 | 船の整備帳に受領の印がある。リグは中に収めるとさらに18％軽い。息が戻りやすい。 | kg=3.74 2x3 grid=7x5 load=-11 spd=-5 fx=stam:16,med:9,blast:-18 cradle=rig relief=18
    cs_hold_018 | 油桟橋の食糧庫 | 油食糧 | cs_hold.63 #685b65 #deadaf *star4 | 6000 | 2 | 月に一便の小船で届く。食料は中に収めるとさらに14％軽い。喉が渇きにくい。 | kg=3.1 3x3 grid=4x5 load=-6 spd=-5 fx=thirst:11,stam:17,swap:-10 cradle=food relief=14
    cs_hold_019 | 片帆の鍵納め | 片鍵箱 | cs_hold.66 #497264 #eae5ba *flame | 30000 | 4 | 船の道具部屋で手入れされていた。鍵は中に収めるとさらに21％軽い。足音が小さくなる。 | kg=3.38 3x2 grid=6x6 load=-8 spd=-1 fx=quiet:10,aim:11,search:-13 cradle=key relief=21
    cs_hold_01a | 深瀬の収集箱 | 深収集 | cs_hold.75 #887158 #c1e4be *anchor | 7600 | 3 | 油染みの荷札が古さを語る。売り物は中に収めるとさらに14％軽い。腹が減りにくい。 | kg=3.61 2x3 grid=4x5 load=-13 spd=-4 fx=hunger:12,med:13,swap:-9 cradle=valuable relief=14
    cs_hold_01b | 渡り瀬の防具箱 | 渡防具 | cs_hold.82 #596985 #79bdf1 *flower | 23500 | 4 | 箱に出荷の日だけを打った。防具は中に収めるとさらに11％軽い。爆風に強い。 | kg=1.26 3x2 grid=7x4 load=-3 spd=-2 fx=blast:20,search:18,swap:-11 cradle=armor relief=11
    cs_hold_01c | 朝凪の鉢かご | 朝頭具 | cs_hold.91 #6e627d #e5ae59 *fish | 35300 | 4 | 潮が引いた時だけ開く工房から来た。頭部防具は中に収めるとさらに13％軽い。荷を多く持てる。 | kg=1.56 4x4 grid=7x5 load=-6 spd=-3 fx=carry:5,hunger:19,aim:-8 cradle=helmet relief=13
    cs_hold_01d | 片帆の銃架箱 | 片銃架 | cs_hold.6 #717667 #a5d4ad *flame | 9500 | 3 | 船の道具部屋で手入れされていた。銃は中に収めるとさらに14％軽い。持ち替えが速い。 | kg=1.26 2x3 grid=6x4 load=-12 spd=-5 fx=swap:15,toss:12,run:-4 cradle=weapon relief=14
    cs_hold_01e | 灰波の弾納め | 灰弾納 | cs_hold.14 #546551 #eb886b *paw | 26800 | 4 | 浜の組合が数をそろえた。弾薬は中に収めるとさらに20％軽い。照準がぶれにくい。 | kg=2.67 3x3 grid=7x5 load=-10 spd=-4 fx=aim:9,hunger:20,search:-10 cradle=ammo relief=20
    cs_hold_01f | 麦舟の投具かご | 麦投具 | cs_hold.21 #784b43 #eae5ba *eye | 18500 | 4 | 港の決める検査を通った品。投げ物は中に収めるとさらに19％軽い。遠くに投げられる。 | kg=4.07 2x3 grid=7x4 load=-7 spd=-3 fx=toss:18,clot:20 cradle=throw relief=19
    cs_hold_01g | 名残浦のねじ棚 | 名部品 | cs_hold.25 #4d7569 #e5ae59 *bird | 29600 | 4 | 海沿いの作業場で仕上げた。部品は中に収めるとさらに21％軽い。捜索が速くなる。 | kg=3.62 3x4 grid=6x6 load=-14 spd=-1 fx=search:15,toss:9,carry:-4 cradle=part relief=21
    cs_hold_01h | 灰波の救急包み | 灰救急 | cs_hold.36 #657348 #deadaf *paw | 13200 | 3 | 浜の組合が数をそろえた。薬は中に収めるとさらに19％軽い。手当てが早まる。 | kg=2.52 3x4 grid=5x5 load=-15 spd=-6 fx=med:16,clot:20,stam:-12 cradle=med relief=19
    cs_hold_01i | 残月の工具棚 | 残工具 | cs_hold.44 #657348 #a5d4ad *hex | 5400 | 2 | 出港前の船へ運ぶはずの品。工具は中に収めるとさらに15％軽い。血が止まりやすい。 | kg=1 2x3 grid=4x5 load=-7 spd=-5 fx=clot:17,stam:9,carry:-5 cradle=tool relief=15
    cs_hold_01j | 水鏡の胴巻き入れ | 水胴巻 | cs_hold.48 #346b77 #eae5ba *ship | 14300 | 3 | 北向きの工房で一つずつ仕上げる。リグは中に収めるとさらに18％軽い。息が戻りやすい。 | kg=2.71 2x3 grid=5x5 load=-11 spd=-2 fx=stam:9,res:8,quiet:-9 cradle=rig relief=18
    cs_hold_01k | 長浜の食糧庫 | 長食糧 | cs_hold.60 #546567 #fca34e *maple | 22700 | 4 | 係留索の切れ端で包んであった。食料は中に収めるとさらに16％軽い。喉が渇きにくい。 | kg=2.24 4x4 grid=6x6 load=-13 spd=-5 fx=thirst:10,swap:12,search:-12 cradle=food relief=16
    cs_hold_01l | 名残浦の鍵納め | 名鍵箱 | cs_hold.71 #4d7569 #f59465 *bird | 28300 | 4 | 海沿いの作業場で仕上げた。鍵は中に収めるとさらに19％軽い。足音が小さくなる。 | kg=3.78 2x3 grid=7x5 load=-12 spd=-4 fx=quiet:9,res:8,swap:-10 cradle=key relief=19
    cs_hold_01m | 舟渡しの収集箱 | 舟収集 | cs_hold.78 #417573 #f59465 *gear | 16000 | 3 | 海辺で働く人に先に回された。売り物は中に収めるとさらに16％軽い。腹が減りにくい。 | kg=2.15 3x3 grid=7x4 load=-9 spd=-1 fx=hunger:13,swap:22,carry:-4 cradle=valuable relief=16
    cs_hold_01n | 底引きの防具箱 | 底防具 | cs_hold.84 #546551 #94cbc3 *crown | 19600 | 4 | 渡りの船が浜へ残した。防具は中に収めるとさらに13％軽い。爆風に強い。 | kg=4.1 4x4 grid=6x5 load=-4 spd=-4 fx=blast:29,quiet:8,hunger:-11 cradle=armor relief=13
    cs_hold_01o | 藍島の鉢かご | 藍頭具 | cs_hold.89 #9c5549 #eb886b *fish | 36900 | 4 | 代金は港を出た時に払う約束だった。頭部防具は中に収めるとさらに19％軽い。荷を多く持てる。 | kg=3.58 2x3 grid=6x6 load=-9 spd=-4 fx=carry:6,swap:10,thirst:-12 cradle=helmet relief=19
    cs_hold_01p | 藻浜の銃架箱 | 藻銃架 | cs_hold.3 #417573 #deadaf *leaf | 17000 | 4 | 渡し舟で島から届く。銃は中に収めるとさらに18％軽い。持ち替えが速い。 | kg=3.45 4x4 grid=5x5 load=-4 spd=-2 fx=swap:22,clot:30 cradle=weapon relief=18
    cs_hold_01q | 渡り瀬の弾納め | 渡弾納 | cs_hold.8 #935632 #eae5ba *flower | 11900 | 3 | 箱に出荷の日だけを打った。弾薬は中に収めるとさらに16％軽い。照準がぶれにくい。 | kg=2.31 4x4 grid=5x5 load=-4 spd=-4 fx=aim:6,blast:25,med:-14 cradle=ammo relief=16
    cs_hold_01r | 水先の投具かご | 水投具 | cs_hold.16 #406498 #f59465 *eye | 11900 | 3 | 三つの島で持ち回りで作る。投げ物は中に収めるとさらに15％軽い。遠くに投げられる。 | kg=3.06 4x4 grid=5x5 load=-6 spd=-1 fx=toss:12,clot:16,quiet:-14 cradle=throw relief=15
    cs_hold_01s | 造船台のねじ棚 | 造部品 | cs_hold.24 #88764a #f59465 *band | 20800 | 4 | 埠頭の仲買が押さえた品。部品は中に収めるとさらに18％軽い。捜索が速くなる。 | kg=2.65 3x4 grid=6x5 load=-8 spd=-2 fx=search:16,res:6,clot:-26 cradle=part relief=18
    cs_hold_01t | 名残浦の救急包み | 名救急 | cs_hold.34 #655446 #f59465 *bird | 29000 | 4 | 海沿いの作業場で仕上げた。薬は中に収めるとさらに17％軽い。手当てが早まる。 | kg=2 3x2 grid=6x6 load=-3 spd=-1 fx=med:11,run:4,blast:-27 cradle=med relief=17
    cs_hold_01u | 小舟の工具棚 | 小工具 | cs_hold.46 #60738a #e9ce88 *crown | 10500 | 3 | 波打ち際の小さな店で売る。工具は中に収めるとさらに17％軽い。血が止まりやすい。 | kg=2.71 4x4 grid=5x4 load=-10 spd=-6 fx=clot:30,search:18 cradle=tool relief=17
    cs_hold_01v | 麦舟の胴巻き入れ | 麦胴巻 | cs_hold.52 #784b43 #82d3d5 *eye | 11500 | 3 | 港の決める検査を通った品。リグは中に収めるとさらに13％軽い。息が戻りやすい。 | kg=3.63 3x2 grid=6x4 load=-4 spd=-2 fx=stam:17,search:10,toss:-8 cradle=rig relief=13
    cs_hold_01w | 鯨骨の食糧庫 | 鯨食糧 | cs_hold.60 #546567 #94cbc3 *flower | 21100 | 4 | 大橋の下の売店が取り寄せた。食料は中に収めるとさらに18％軽い。喉が渇きにくい。 | kg=1 3x4 grid=6x5 load=-10 spd=-1 fx=thirst:18,med:13,clot:-24 cradle=food relief=18
    cs_hold_01x | 貝殻の鍵納め | 貝鍵箱 | cs_hold.65 #5b7374 #deadaf *tower | 21500 | 4 | 積み荷には目印の白い糸が結ばれる。鍵は中に収めるとさらに12％軽い。足音が小さくなる。 | kg=1.89 3x3 grid=8x4 load=-13 spd=-4 fx=quiet:10,stam:11,hunger:-16 cradle=key relief=12
    cs_hold_01y | 藻浜の収集箱 | 藻収集 | cs_hold.74 #425262 #d9d5fe *leaf | 12400 | 3 | 渡し舟で島から届く。売り物は中に収めるとさらに17％軽い。腹が減りにくい。 | kg=3.2 4x4 grid=5x5 load=-4 spd=-1 fx=hunger:13,clot:17,quiet:-9 cradle=valuable relief=17
    cs_hold_01z | 水車の防具箱 | 水防具 | cs_hold.83 #657348 #e9ce88 *quarter | 18200 | 4 | 届け先の名だけ塩で消えた。防具は中に収めるとさらに14％軽い。爆風に強い。 | kg=3.56 4x4 grid=6x5 load=-15 spd=-3 fx=blast:30,med:16,carry:-6 cradle=armor relief=14
    cs_hold_020 | 潮待ちの鉢かご | 潮頭具 | cs_hold.95 #4d7569 #c1e4be *crab | 9300 | 3 | 桟橋で拾った品書きにも載っていた。頭部防具は中に収めるとさらに15％軽い。荷を多く持てる。 | kg=3.04 2x3 grid=4x5 load=-8 spd=-4 fx=carry:6,res:9,run:-3 cradle=helmet relief=15
    cs_hold_021 | 水車の銃架箱 | 水銃架 | cs_hold.7 #657348 #d4e9f7 *quarter | 43300 | 5 | 届け先の名だけ塩で消えた。銃は中に収めるとさらに19％軽い。持ち替えが速い。 | kg=1.3 3x4 grid=6x6 load=-13 spd=-2 fx=swap:16,blast:26,thirst:-17 cradle=weapon relief=19
    cs_hold_022 | 岩戸の弾納め | 岩弾納 | cs_hold.15 #6d7b92 #eae5ba *mount | 66800 | 5 | 海霧の切れ間を縫って運び込んだ。弾薬は中に収めるとさらに19％軽い。照準がぶれにくい。 | kg=1.82 4x4 grid=8x5 load=-14 spd=-1 fx=aim:6,run:5,toss:-7 cradle=ammo relief=19
    cs_hold_023 | 渡り瀬の投具かご | 渡投具 | cs_hold.19 #6e627d #f59465 *flower | 9100 | 3 | 箱に出荷の日だけを打った。投げ物は中に収めるとさらに14％軽い。遠くに投げられる。 | kg=1.15 3x2 grid=5x4 load=-13 spd=-5 fx=toss:14,hunger:19,med:-9 cradle=throw relief=14
    cs_hold_024 | 橋守のねじ棚 | 橋部品 | cs_hold.26 #353b45 #96d0d4 *flame | 44700 | 5 | 波をかぶる職場からの注文品。部品は中に収めるとさらに12％軽い。捜索が速くなる。 | kg=2.26 3x3 grid=8x5 load=-3 spd=-4 fx=search:18,run:3,res:-5 cradle=part relief=12
    cs_hold_025 | 底引きの救急包み | 底救急 | cs_hold.36 #88764a #94cbc3 *crown | 14900 | 3 | 渡りの船が浜へ残した。薬は中に収めるとさらに12％軽い。手当てが早まる。 | kg=3.85 3x3 grid=7x4 load=-5 spd=-3 fx=med:17,stam:11,aim:-6 cradle=med relief=12
    cs_hold_026 | 舟渡しの工具棚 | 舟工具 | cs_hold.45 #596985 #f59465 *gear | 15300 | 3 | 海辺で働く人に先に回された。工具は中に収めるとさらに11％軽い。血が止まりやすい。 | kg=4.05 4x4 grid=5x6 load=-7 spd=-2 fx=clot:23,thirst:16,run:-4 cradle=tool relief=11
    cs_hold_027 | 砂時計の胴巻き入れ | 砂胴巻 | cs_hold.53 #835245 #eae5ba *bird | 26500 | 4 | 出荷の日に大雨が降った。リグは中に収めるとさらに17％軽い。息が戻りやすい。 | kg=3.2 4x4 grid=6x5 load=-11 spd=-2 fx=stam:13,carry:5,aim:-6 cradle=rig relief=17
    cs_hold_028 | 塩樽の食糧庫 | 塩食糧 | cs_hold.63 #655446 #fae59f *maple | 16800 | 4 | 長旅の末に浜へ届いた。食料は中に収めるとさらに17％軽い。喉が渇きにくい。 | kg=3.16 2x3 grid=5x6 load=-9 spd=-4 fx=thirst:12,carry:3,run:-2 cradle=food relief=17
    cs_hold_029 | 夕映の鍵納め | 夕鍵箱 | cs_hold.64 #88764a #82d3d5 *note | 23900 | 4 | 引き揚げ船の整備班に好まれた。鍵は中に収めるとさらに13％軽い。足音が小さくなる。 | kg=1.49 3x3 grid=5x6 load=-13 spd=-5 fx=quiet:16,thirst:11 cradle=key relief=13
    cs_hold_02a | 渡り瀬の収集箱 | 渡収集 | cs_hold.72 #5a704e #79bdf1 *flower | 10700 | 3 | 箱に出荷の日だけを打った。売り物は中に収めるとさらに16％軽い。腹が減りにくい。 | kg=2.37 2x3 grid=4x5 load=-10 spd=-5 fx=hunger:13,carry:5 cradle=valuable relief=16
    cs_hold_02b | 岩戸の防具箱 | 岩防具 | cs_hold.81 #406498 #96d0d4 *mount | 24600 | 4 | 海霧の切れ間を縫って運び込んだ。防具は中に収めるとさらに17％軽い。爆風に強い。 | kg=3.48 3x4 grid=6x5 load=-4 spd=-4 fx=blast:22,run:5,hunger:-15 cradle=armor relief=17
    cs_hold_02c | 織潮の鉢かご | 織頭具 | cs_hold.92 #88764a #e5ae59 *gear | 14200 | 3 | 古い作業日誌の図案を起こした。頭部防具は中に収めるとさらに11％軽い。荷を多く持てる。 | kg=3.29 3x2 grid=6x4 load=-12 spd=-6 fx=carry:6,med:11,quiet:-8 cradle=helmet relief=11
    cs_hold_02d | 小舟の銃架箱 | 小銃架 | cs_hold.7 #60738a #79bdf1 *crown | 10000 | 3 | 波打ち際の小さな店で売る。銃は中に収めるとさらに12％軽い。持ち替えが速い。 | kg=3.57 2x3 grid=5x5 load=-13 spd=-6 fx=swap:11,thirst:9,res:-4 cradle=weapon relief=12
    cs_hold_02e | 水車の弾納め | 水弾納 | cs_hold.10 #417573 #e9ce88 *quarter | 41800 | 5 | 届け先の名だけ塩で消えた。弾薬は中に収めるとさらに20％軽い。照準がぶれにくい。 | kg=1.46 3x3 grid=8x5 load=-9 spd=-3 fx=aim:4,quiet:9 cradle=ammo relief=20
    cs_hold_02f | 残月の投具かご | 残投具 | cs_hold.22 #417573 #94cbc3 *hex | 7400 | 3 | 出港前の船へ運ぶはずの品。投げ物は中に収めるとさらに15％軽い。遠くに投げられる。 | kg=2 3x4 grid=4x5 load=-11 spd=-6 fx=toss:14,thirst:11 cradle=throw relief=15
    cs_hold_02g | 夕貝のねじ棚 | 夕部品 | cs_hold.28 #6a7180 #d9d5fe *moon | 51100 | 5 | 夜市にだけ荷を出す職人の品。部品は中に収めるとさらに12％軽い。捜索が速くなる。 | kg=3.28 2x3 grid=8x5 load=-3 spd=-1 fx=search:9,carry:6,res:-6 cradle=part relief=12
    cs_hold_02h | 藻浜の救急包み | 藻救急 | cs_hold.37 #7e7261 #c1e4be *leaf | 8800 | 3 | 渡し舟で島から届く。薬は中に収めるとさらに21％軽い。手当てが早まる。 | kg=1.19 3x4 grid=5x4 load=-12 spd=-6 fx=med:17,hunger:10 cradle=med relief=21
    cs_hold_02i | 潮輪の工具棚 | 潮工具 | cs_hold.44 #667776 #e5ae59 *cat | 29000 | 4 | 船頭が代金の代わりに置いていった。工具は中に収めるとさらに19％軽い。血が止まりやすい。 | kg=1.65 3x2 grid=6x5 load=-11 spd=-3 fx=clot:30,thirst:19 cradle=tool relief=19
    cs_hold_02j | 沖針の胴巻き入れ | 沖胴巻 | cs_hold.50 #887158 #e5ae59 *star | 37600 | 4 | 見本市でひときわ目を引いた。リグは中に収めるとさらに13％軽い。息が戻りやすい。 | kg=2.93 4x4 grid=8x5 load=-2 spd=-2 fx=stam:12,carry:4,swap:-15 cradle=rig relief=13
    cs_hold_02k | 夕貝の食糧庫 | 夕食糧 | cs_hold.61 #927053 #96d0d4 *moon | 28300 | 4 | 夜市にだけ荷を出す職人の品。食料は中に収めるとさらに13％軽い。喉が渇きにくい。 | kg=4.07 4x4 grid=6x6 load=-11 spd=-1 fx=thirst:8,quiet:16,blast:-18 cradle=food relief=13
    cs_hold_02l | 水脈の鍵納め | 水鍵箱 | cs_hold.64 #477392 #deadaf *crane | 6300 | 2 | 新しい包み紙の端に潮の跡。鍵は中に収めるとさらに18％軽い。足音が小さくなる。 | kg=3.6 3x4 grid=4x5 load=-4 spd=-5 fx=quiet:8,hunger:20,thirst:-13 cradle=key relief=18
    cs_hold_02m | 水先の収集箱 | 水収集 | cs_hold.73 #667776 #d9d5fe *eye | 9700 | 3 | 三つの島で持ち回りで作る。売り物は中に収めるとさらに14％軽い。腹が減りにくい。 | kg=2.36 3x3 grid=5x5 load=-5 spd=-6 fx=hunger:11,swap:19,res:-7 cradle=valuable relief=14
    cs_hold_02n | 水鏡の防具箱 | 水防具 | cs_hold.85 #6a7180 #eae5ba *ship | 28500 | 4 | 北向きの工房で一つずつ仕上げる。防具は中に収めるとさらに18％軽い。爆風に強い。 | kg=1.89 3x4 grid=5x5 load=-15 spd=-1 fx=blast:20,carry:5 cradle=armor relief=18
    cs_hold_02o | 水鏡の鉢かご | 水頭具 | cs_hold.89 #6a7180 #82d3d5 *ship | 28200 | 4 | 北向きの工房で一つずつ仕上げる。頭部防具は中に収めるとさらに11％軽い。荷を多く持てる。 | kg=1.94 2x3 grid=8x4 load=-10 spd=-5 fx=carry:6,stam:13,search:-8 cradle=helmet relief=11
    cs_hold_02p | 潮待ちの銃架箱 | 潮銃架 | cs_hold.2 #887158 #deadaf *crab | 8800 | 3 | 桟橋で拾った品書きにも載っていた。銃は中に収めるとさらに17％軽い。持ち替えが速い。 | kg=2.87 3x4 grid=5x4 load=-4 spd=-1 fx=swap:21,carry:4,clot:-22 cradle=weapon relief=17
    cs_hold_02q | 東浜の弾納め | 東弾納 | cs_hold.14 #655446 #fca34e *ring | 26500 | 4 | 沖合の船団から届いた。弾薬は中に収めるとさらに11％軽い。照準がぶれにくい。 | kg=1.59 4x4 grid=8x4 load=-15 spd=-4 fx=aim:10,quiet:12,search:-8 cradle=ammo relief=11
    cs_hold_02r | 砂舟の投具かご | 砂投具 | cs_hold.18 #685b65 #d4e9f7 *crane | 47100 | 5 | 倉の床板の下から出てきた。投げ物は中に収めるとさらに20％軽い。遠くに投げられる。 | kg=2.77 2x3 grid=8x5 load=-6 spd=-4 fx=toss:18,run:5,thirst:-17 cradle=throw relief=20
    cs_hold_02s | 塩樽のねじ棚 | 塩部品 | cs_hold.30 #655446 #c1e4be *maple | 51500 | 5 | 長旅の末に浜へ届いた。部品は中に収めるとさらに15％軽い。捜索が速くなる。 | kg=1.8 3x2 grid=8x5 load=-9 spd=-5 fx=search:17,quiet:13 cradle=part relief=15
    cs_hold_02t | 検潮の救急包み | 検救急 | cs_hold.39 #5a704e #f59465 *sun | 12500 | 3 | 油紙に包んで船で送る。薬は中に収めるとさらに11％軽い。手当てが早まる。 | kg=3.42 2x3 grid=5x5 load=-15 spd=-4 fx=med:11,stam:13,aim:-7 cradle=med relief=11
    cs_hold_02u | 帆綱の工具棚 | 帆工具 | cs_hold.40 #667776 #fae59f *bars | 45300 | 5 | 保管箱には小さな潮だまりの跡。工具は中に収めるとさらに16％軽い。血が止まりやすい。 | kg=3.93 3x2 grid=8x5 load=-14 spd=-1 fx=clot:24,blast:17,run:-3 cradle=tool relief=16
    cs_hold_02v | 白湾の胴巻き入れ | 白胴巻 | cs_hold.55 #967f64 #eb886b *helm | 10600 | 3 | 故障した船の荷から回収した。リグは中に収めるとさらに16％軽い。息が戻りやすい。 | kg=3.53 2x3 grid=6x4 load=-11 spd=-1 fx=stam:12,swap:9,quiet:-13 cradle=rig relief=16
    cs_hold_02w | 検潮の食糧庫 | 検食糧 | cs_hold.62 #657348 #eae5ba *sun | 10700 | 3 | 油紙に包んで船で送る。食料は中に収めるとさらに13％軽い。喉が渇きにくい。 | kg=2.35 4x4 grid=6x4 load=-8 spd=-2 fx=thirst:12,search:7,aim:-7 cradle=food relief=13
    cs_hold_02x | 渡り瀬の鍵納め | 渡鍵箱 | cs_hold.71 #6e627d #79bdf1 *flower | 25000 | 4 | 箱に出荷の日だけを打った。鍵は中に収めるとさらに19％軽い。足音が小さくなる。 | kg=2.36 2x3 grid=7x4 load=-9 spd=-2 fx=quiet:9,search:17 cradle=key relief=19
    cs_hold_02y | 灰波の収集箱 | 灰収集 | cs_hold.73 #657348 #eb886b *paw | 7300 | 3 | 浜の組合が数をそろえた。売り物は中に収めるとさらに15％軽い。腹が減りにくい。 | kg=3.99 3x4 grid=5x4 load=-11 spd=-6 fx=hunger:14,quiet:13 cradle=valuable relief=15
    cs_hold_02z | 夕映の防具箱 | 夕防具 | cs_hold.82 #425262 #c1e4be *note | 11300 | 3 | 引き揚げ船の整備班に好まれた。防具は中に収めるとさらに19％軽い。爆風に強い。 | kg=3.67 4x4 grid=6x4 load=-8 spd=-6 fx=blast:30,thirst:20,hunger:-15 cradle=armor relief=19
    cs_hold_030 | 灰波の鉢かご | 灰頭具 | cs_hold.89 #417573 #d4e9f7 *paw | 28500 | 4 | 浜の組合が数をそろえた。頭部防具は中に収めるとさらに20％軽い。荷を多く持てる。 | kg=1.29 4x4 grid=5x6 load=-4 spd=-3 fx=carry:7,search:10,aim:-8 cradle=helmet relief=20
    cs_hold_031 | 塩樽の銃架箱 | 塩銃架 | cs_hold.5 #887158 #d9d5fe *maple | 36700 | 4 | 長旅の末に浜へ届いた。銃は中に収めるとさらに18％軽い。持ち替えが速い。 | kg=1.3 2x3 grid=7x5 load=-8 spd=-5 fx=swap:15,blast:23 cradle=weapon relief=18
    cs_hold_032 | 造船台の弾納め | 造弾納 | cs_hold.15 #88764a #e5ae59 *band | 23300 | 4 | 埠頭の仲買が押さえた品。弾薬は中に収めるとさらに12％軽い。照準がぶれにくい。 | kg=2.54 4x4 grid=5x6 load=-11 spd=-2 fx=aim:6,blast:30,res:-7 cradle=ammo relief=12
    cs_hold_033 | 砂時計の投具かご | 砂投具 | cs_hold.20 #835245 #a5d4ad *bird | 11800 | 3 | 出荷の日に大雨が降った。投げ物は中に収めるとさらに13％軽い。遠くに投げられる。 | kg=1.5 3x3 grid=5x5 load=-13 spd=-5 fx=toss:10,thirst:19,clot:-19 cradle=throw relief=13
    cs_hold_034 | 霧明けのねじ棚 | 霧部品 | cs_hold.30 #9c5549 #c1e4be *moon | 39600 | 4 | 橋のたもとの工員が分けてくれた。部品は中に収めるとさらに17％軽い。捜索が速くなる。 | kg=2.49 3x4 grid=7x5 load=-13 spd=-2 fx=search:13,blast:19,swap:-10 cradle=part relief=17
    cs_hold_035 | 潮輪の救急包み | 潮救急 | cs_hold.37 #477392 #96d0d4 *cat | 9700 | 3 | 船頭が代金の代わりに置いていった。薬は中に収めるとさらに20％軽い。手当てが早まる。 | kg=3.75 3x3 grid=6x4 load=-3 spd=-5 fx=med:11,run:3,thirst:-18 cradle=med relief=20
    cs_hold_036 | 水車の工具棚 | 水工具 | cs_hold.40 #425262 #eb886b *quarter | 35200 | 4 | 届け先の名だけ塩で消えた。工具は中に収めるとさらに22％軽い。血が止まりやすい。 | kg=1.17 3x3 grid=6x6 load=-13 spd=-5 fx=clot:25,hunger:15,toss:-12 cradle=tool relief=22
    cs_hold_037 | 夕貝の胴巻き入れ | 夕胴巻 | cs_hold.52 #927053 #e5ae59 *moon | 25200 | 4 | 夜市にだけ荷を出す職人の品。リグは中に収めるとさらに20％軽い。息が戻りやすい。 | kg=3.94 3x2 grid=7x5 load=-3 spd=-2 fx=stam:21,swap:15,search:-10 cradle=rig relief=20
    cs_hold_038 | 岩戸の食糧庫 | 岩食糧 | cs_hold.56 #477392 #e5ae59 *mount | 21200 | 4 | 海霧の切れ間を縫って運び込んだ。食料は中に収めるとさらに17％軽い。喉が渇きにくい。 | kg=2.13 4x4 grid=7x4 load=-13 spd=-2 fx=thirst:18,blast:21,med:-10 cradle=food relief=17
    cs_hold_039 | 砂時計の鍵納め | 砂鍵箱 | cs_hold.64 #7c5853 #79bdf1 *bird | 8700 | 3 | 出荷の日に大雨が降った。鍵は中に収めるとさらに22％軽い。足音が小さくなる。 | kg=1.6 2x3 grid=5x4 load=-9 spd=-2 fx=quiet:8,med:14,res:-5 cradle=key relief=22
    cs_hold_03a | 岩戸の収集箱 | 岩収集 | cs_hold.74 #7c5853 #f59465 *mount | 6500 | 2 | 海霧の切れ間を縫って運び込んだ。売り物は中に収めるとさらに13％軽い。腹が減りにくい。 | kg=2.58 4x4 grid=5x4 load=-13 spd=-4 fx=hunger:14,toss:13,carry:-3 cradle=valuable relief=13
    cs_hold_03b | 漁り火の防具箱 | 漁防具 | cs_hold.85 #477476 #79bdf1 *arrow | 24400 | 4 | 埠頭の修理会に出た品。防具は中に収めるとさらに15％軽い。爆風に強い。 | kg=3 4x4 grid=8x4 load=-13 spd=-3 fx=blast:30,thirst:12,search:-14 cradle=armor relief=15
    cs_hold_03c | 浮き橋の鉢かご | 浮頭具 | cs_hold.90 #353b45 #deadaf *drop | 15200 | 3 | 小島の工場の最後の出荷品。頭部防具は中に収めるとさらに13％軽い。荷を多く持てる。 | kg=2.82 4x4 grid=5x4 load=-10 spd=-1 fx=carry:7,search:15,thirst:-17 cradle=helmet relief=13
    cs_hold_03d | 水鏡の銃架箱 | 水銃架 | cs_hold.5 #9c5549 #f59465 *ship | 9100 | 3 | 北向きの工房で一つずつ仕上げる。銃は中に収めるとさらに21％軽い。持ち替えが速い。 | kg=2.14 3x3 grid=5x5 load=-7 spd=-3 fx=swap:20,thirst:10,carry:-5 cradle=weapon relief=21
    cs_hold_03e | 橋守の弾納め | 橋弾納 | cs_hold.10 #7c5853 #e5ae59 *flame | 10000 | 3 | 波をかぶる職場からの注文品。弾薬は中に収めるとさらに11％軽い。照準がぶれにくい。 | kg=2.88 3x3 grid=6x4 load=-10 spd=-4 fx=aim:9,stam:15,blast:-16 cradle=ammo relief=11
    cs_hold_03f | 南岸の投具かご | 南投具 | cs_hold.23 #88764a #eae5ba *cat | 17100 | 4 | 荷札には入港の印が二つ。投げ物は中に収めるとさらに21％軽い。遠くに投げられる。 | kg=2.61 2x3 grid=5x5 load=-12 spd=-3 fx=toss:13,blast:21 cradle=throw relief=21
    cs_hold_03g | 岩戸のねじ棚 | 岩部品 | cs_hold.26 #667776 #96d0d4 *mount | 14300 | 3 | 海霧の切れ間を縫って運び込んだ。部品は中に収めるとさらに19％軽い。捜索が速くなる。 | kg=2.54 3x3 grid=5x5 load=-9 spd=-3 fx=search:18,aim:6,hunger:-17 cradle=part relief=19
    cs_hold_03h | 舟渡しの救急包み | 舟救急 | cs_hold.37 #935632 #96d0d4 *gear | 9200 | 3 | 海辺で働く人に先に回された。薬は中に収めるとさらに11％軽い。手当てが早まる。 | kg=1.86 3x4 grid=6x4 load=-8 spd=-6 fx=med:17,swap:14,run:-3 cradle=med relief=11
    cs_hold_03i | 水脈の工具棚 | 水工具 | cs_hold.43 #a98557 #fae59f *crane | 32500 | 4 | 新しい包み紙の端に潮の跡。工具は中に収めるとさらに20％軽い。血が止まりやすい。 | kg=3.85 2x3 grid=8x5 load=-9 spd=-5 fx=clot:21,stam:9,toss:-11 cradle=tool relief=20
    cs_hold_03j | 潮待ちの胴巻き入れ | 潮胴巻 | cs_hold.48 #4d7569 #c1e4be *crab | 28300 | 4 | 桟橋で拾った品書きにも載っていた。リグは中に収めるとさらに11％軽い。息が戻りやすい。 | kg=1.76 3x4 grid=8x5 load=-6 spd=-2 fx=stam:18,clot:20,carry:-6 cradle=rig relief=11
    cs_hold_03k | 港外の食糧庫 | 港食糧 | cs_hold.58 #9c5549 #79bdf1 *sun | 12000 | 3 | 川を下って浜へ届く。食料は中に収めるとさらに11％軽い。喉が渇きにくい。 | kg=3.69 3x3 grid=6x5 load=-2 spd=-2 fx=thirst:13,aim:9,carry:-5 cradle=food relief=11
    cs_hold_03l | 油桟橋の鍵納め | 油鍵箱 | cs_hold.66 #5b7374 #d4e9f7 *star4 | 18700 | 4 | 月に一便の小船で届く。鍵は中に収めるとさらに22％軽い。足音が小さくなる。 | kg=3.45 2x3 grid=7x4 load=-3 spd=-2 fx=quiet:15,res:7,aim:-4 cradle=key relief=22
    cs_hold_03m | 砂舟の収集箱 | 砂収集 | cs_hold.79 #406498 #79bdf1 *crane | 37000 | 4 | 倉の床板の下から出てきた。売り物は中に収めるとさらに15％軽い。腹が減りにくい。 | kg=1.73 3x2 grid=8x5 load=-13 spd=-4 fx=hunger:9,run:2,quiet:-11 cradle=valuable relief=15
    cs_hold_03n | 東浜の防具箱 | 東防具 | cs_hold.84 #887158 #deadaf *ring | 32200 | 4 | 沖合の船団から届いた。防具は中に収めるとさらに12％軽い。爆風に強い。 | kg=0.89 3x2 grid=7x5 load=-3 spd=-5 fx=blast:25,med:9 cradle=armor relief=12
    cs_hold_03o | 飛沫の鉢かご | 飛頭具 | cs_hold.89 #685b65 #deadaf *drop | 23500 | 4 | 旧い型を直して作った。頭部防具は中に収めるとさらに17％軽い。荷を多く持てる。 | kg=2.5 3x3 grid=7x4 load=-5 spd=-2 fx=carry:5,toss:14 cradle=helmet relief=17
    cs_hold_03p | 浮き橋の銃架箱 | 浮銃架 | cs_hold.6 #a98557 #d4e9f7 *drop | 14200 | 3 | 小島の工場の最後の出荷品。銃は中に収めるとさらに14％軽い。持ち替えが速い。 | kg=3.44 4x4 grid=5x5 load=-13 spd=-6 fx=swap:19,quiet:15 cradle=weapon relief=14
    cs_hold_03q | 浮き橋の弾納め | 浮弾納 | cs_hold.8 #477392 #d4e9f7 *drop | 15700 | 3 | 小島の工場の最後の出荷品。弾薬は中に収めるとさらに18％軽い。照準がぶれにくい。 | kg=3.01 2x3 grid=6x4 load=-15 spd=-3 fx=aim:6,quiet:15 cradle=ammo relief=18
    cs_hold_03r | 西堤の投具かご | 西投具 | cs_hold.17 #7c5853 #eae5ba *dot | 12900 | 3 | 船具屋の棚に長く置かれていた。投げ物は中に収めるとさらに14％軽い。遠くに投げられる。 | kg=2 2x3 grid=7x4 load=-8 spd=-5 fx=toss:14,hunger:11,search:-12 cradle=throw relief=14
    cs_hold_03s | 藍島のねじ棚 | 藍部品 | cs_hold.31 #9c5549 #eae5ba *fish | 30000 | 4 | 代金は港を出た時に払う約束だった。部品は中に収めるとさらに20％軽い。捜索が速くなる。 | kg=2.18 3x2 grid=6x6 load=-13 spd=-6 fx=search:8,res:8,toss:-8 cradle=part relief=20
    cs_hold_03t | 織潮の救急包み | 織救急 | cs_hold.37 #546551 #d9d5fe *gear | 23500 | 4 | 古い作業日誌の図案を起こした。薬は中に収めるとさらに19％軽い。手当てが早まる。 | kg=3.92 3x2 grid=7x5 load=-4 spd=-5 fx=med:16,hunger:16,toss:-8 cradle=med relief=19
    cs_hold_03u | 水先の工具棚 | 水工具 | cs_hold.45 #a98557 #e5ae59 *eye | 8100 | 3 | 三つの島で持ち回りで作る。工具は中に収めるとさらに18％軽い。血が止まりやすい。 | kg=3.93 3x3 grid=5x4 load=-7 spd=-2 fx=clot:30,run:2,search:-10 cradle=tool relief=18
    cs_hold_03v | 深瀬の胴巻き入れ | 深胴巻 | cs_hold.55 #927053 #96d0d4 *anchor | 17400 | 4 | 油染みの荷札が古さを語る。リグは中に収めるとさらに20％軽い。息が戻りやすい。 | kg=0.97 4x4 grid=5x6 load=-4 spd=-4 fx=stam:21,hunger:11,swap:-18 cradle=rig relief=20
    cs_hold_03w | 舟渡しの食糧庫 | 舟食糧 | cs_hold.60 #657348 #f59465 *gear | 41200 | 5 | 海辺で働く人に先に回された。食料は中に収めるとさらに20％軽い。喉が渇きにくい。 | kg=1.11 2x3 grid=8x5 load=-7 spd=-1 fx=thirst:11,stam:10,swap:-9 cradle=food relief=20
    cs_hold_03x | 灰島の鍵納め | 灰鍵箱 | cs_hold.64 #657348 #e5ae59 *snow | 8900 | 3 | 木箱の内側に届け先の地図がある。鍵は中に収めるとさらに14％軽い。足音が小さくなる。 | kg=2.94 3x3 grid=5x5 load=-4 spd=-6 fx=quiet:11,search:8,clot:-19 cradle=key relief=14
    cs_hold_03y | 潮輪の収集箱 | 潮収集 | cs_hold.79 #60738a #d9d5fe *cat | 7500 | 3 | 船頭が代金の代わりに置いていった。売り物は中に収めるとさらに20％軽い。腹が減りにくい。 | kg=2.67 3x4 grid=5x4 load=-3 spd=-5 fx=hunger:18,carry:5,quiet:-14 cradle=valuable relief=20
    cs_hold_03z | 明け浜の防具箱 | 明防具 | cs_hold.81 #967f64 #d9d5fe *tri | 16400 | 4 | 船から船へと渡り歩いた。防具は中に収めるとさらに15％軽い。爆風に強い。 | kg=1.38 3x3 grid=6x4 load=-4 spd=-1 fx=blast:22,hunger:21,thirst:-13 cradle=armor relief=15
    cs_hold_040 | 長浜の鉢かご | 長頭具 | cs_hold.90 #465c67 #deadaf *maple | 8700 | 3 | 係留索の切れ端で包んであった。頭部防具は中に収めるとさらに18％軽い。荷を多く持てる。 | kg=3.21 3x3 grid=4x5 load=-12 spd=-5 fx=carry:4,search:15,blast:-17 cradle=helmet relief=18
  `),
  ...coastTable('tool', `
    cs_tile_001 | 沖針の継ぎ板 | 沖継ぎ板 | cs_tile.2 #655446 #eae5ba *star | 5600 | 3 | 見本市でひときわ目を引いた。リグで胴の防具を守る。補修なら耐久を最大13戻す。5回使える。 | fix=armor n=5 amt=13 loss=1.1 kg=0.29 1x2 plate
    cs_tile_002 | 雲間の重ね板 | 雲重ね板 | cs_tile.14 #7c5853 #fca34e *star4 | 8700 | 3 | その昔、灯台行きの船に積まれた。リグで胴の防具を守る。補修なら耐久を最大16戻す。4回使える。 | fix=armor n=4 amt=16 loss=1 kg=0.95 1x1 plate
    cs_tile_003 | 貝殻の当て板 | 貝当て板 | cs_tile.23 #835245 #d4e9f7 *tower | 4150 | 2 | 積み荷には目印の白い糸が結ばれる。リグで胴の防具を守る。補修なら耐久を最大34戻す。4回使える。 | fix=armor n=4 amt=34 loss=6.6 kg=0.39 2x1 plate
    cs_tile_004 | 夜波の段差板 | 夜段差板 | cs_tile.27 #346b77 #e9ce88 *crab | 20800 | 4 | 桟橋の朝市に並ぶ品。リグで胴の防具を守る。補修なら耐久を最大71戻す。5回使える。 | fix=armor n=5 amt=71 loss=3.8 kg=0.36 2x1 plate
    cs_tile_005 | 渡り瀬の綿入り板 | 渡綿入り | cs_tile.38 #5a704e #eae5ba *flower | 2750 | 2 | 箱に出荷の日だけを打った。リグで胴の防具を守る。補修なら耐久を最大53戻す。1回使える。 | fix=armor n=1 amt=53 loss=3.3 kg=0.62 2x1 plate
    cs_tile_006 | 白湾の替え板 | 白替え板 | cs_tile.47 #546567 #deadaf *helm | 6400 | 3 | 故障した船の荷から回収した。リグで胴の防具を守る。補修なら耐久を最大57戻す。4回使える。 | fix=armor n=4 amt=57 loss=6.6 kg=0.24 2x1 plate
    cs_tile_007 | 朝凪の継ぎ板 | 朝継ぎ板 | cs_tile.4 #967f64 #82d3d5 *fish | 36500 | 5 | 潮が引いた時だけ開く工房から来た。リグで胴の防具を守る。補修なら耐久を最大49戻す。5回使える。 | fix=armor n=5 amt=49 loss=0.2 kg=0.46 1x1 plate
    cs_tile_008 | 明け浜の重ね板 | 明重ね板 | cs_tile.10 #967f64 #96d0d4 *tri | 2700 | 2 | 船から船へと渡り歩いた。リグで胴の防具を守る。補修なら耐久を最大67戻す。1回使える。 | fix=armor n=1 amt=67 loss=4.6 kg=0.67 2x1 plate
    cs_tile_009 | 水脈の当て板 | 水当て板 | cs_tile.21 #a98557 #deadaf *crane | 6700 | 3 | 新しい包み紙の端に潮の跡。リグで胴の防具を守る。補修なら耐久を最大67戻す。2回使える。 | fix=armor n=2 amt=67 loss=3.3 kg=0.67 2x2 plate
    cs_tile_00a | 波頭の段差板 | 波段差板 | cs_tile.26 #406498 #79bdf1 *wave | 12800 | 3 | 夜明けの船荷に紛れていた。リグで胴の防具を守る。補修なら耐久を最大69戻す。2回使える。 | fix=armor n=2 amt=69 loss=1.2 kg=0.7 2x1 plate
    cs_tile_00b | 黒瀬の綿入り板 | 黒綿入り | cs_tile.35 #997050 #e9ce88 *paw | 920 | 1 | 浮き桟橋の定番品。リグで胴の防具を守る。補修なら耐久を最大10戻す。1回使える。 | fix=armor n=1 amt=10 loss=0.3 kg=0.8 2x1 plate
    cs_tile_00c | 黒瀬の替え板 | 黒替え板 | cs_tile.42 #784b43 #79bdf1 *paw | 11300 | 3 | 浮き桟橋の定番品。リグで胴の防具を守る。補修なら耐久を最大55戻す。5回使える。 | fix=armor n=5 amt=55 loss=4.8 kg=0.5 2x2 plate
    cs_tile_00d | 砂舟の継ぎ板 | 砂継ぎ板 | cs_tile.1 #7c5853 #79bdf1 *crane | 10200 | 3 | 倉の床板の下から出てきた。リグで胴の防具を守る。補修なら耐久を最大41戻す。3回使える。 | fix=armor n=3 amt=41 loss=3.4 kg=0.94 1x1 plate
    cs_tile_00e | 名残浦の重ね板 | 名重ね板 | cs_tile.15 #4d7569 #82d3d5 *bird | 2400 | 2 | 海沿いの作業場で仕上げた。リグで胴の防具を守る。補修なら耐久を最大13戻す。5回使える。 | fix=armor n=5 amt=13 loss=5.1 kg=0.53 2x2 plate
    cs_tile_00f | 水鏡の当て板 | 水当て板 | cs_tile.17 #6a7180 #f59465 *ship | 2850 | 2 | 北向きの工房で一つずつ仕上げる。リグで胴の防具を守る。補修なら耐久を最大23戻す。2回使える。 | fix=armor n=2 amt=23 loss=2.6 kg=0.45 1x2 plate
    cs_tile_00g | 舟番の段差板 | 舟段差板 | cs_tile.29 #425262 #fca34e *snow | 2100 | 2 | 夜番の腰袋に収まっていた。リグで胴の防具を守る。補修なら耐久を最大22戻す。2回使える。 | fix=armor n=2 amt=22 loss=4.1 kg=0.22 1x1 plate
    cs_tile_00h | 舟番の綿入り板 | 舟綿入り | cs_tile.39 #546551 #96d0d4 *snow | 7600 | 3 | 夜番の腰袋に収まっていた。リグで胴の防具を守る。補修なら耐久を最大27戻す。3回使える。 | fix=armor n=3 amt=27 loss=0.6 kg=0.42 2x1 plate
    cs_tile_00i | 潮輪の替え板 | 潮替え板 | cs_tile.42 #a98557 #d9d5fe *cat | 550 | 1 | 船頭が代金の代わりに置いていった。リグで胴の防具を守る。補修なら耐久を最大20戻す。1回使える。 | fix=armor n=1 amt=20 loss=6.3 kg=0.56 2x1 plate
    cs_tile_00j | 浮き橋の継ぎ板 | 浮継ぎ板 | cs_tile.4 #667776 #c1e4be *drop | 2100 | 2 | 小島の工場の最後の出荷品。リグで胴の防具を守る。補修なら耐久を最大27戻す。3回使える。 | fix=armor n=3 amt=27 loss=6.3 kg=0.48 2x2 plate
    cs_tile_00k | 潮待ちの重ね板 | 潮重ね板 | cs_tile.8 #4d7569 #d9d5fe *crab | 6000 | 3 | 桟橋で拾った品書きにも載っていた。リグで胴の防具を守る。補修なら耐久を最大40戻す。5回使える。 | fix=armor n=5 amt=40 loss=5.8 kg=0.31 2x2 plate
    cs_tile_00l | 黒瀬の当て板 | 黒当て板 | cs_tile.19 #997050 #eae5ba *paw | 8100 | 3 | 浮き桟橋の定番品。リグで胴の防具を守る。補修なら耐久を最大26戻す。4回使える。 | fix=armor n=4 amt=26 loss=3.7 kg=0.74 1x1 plate
    cs_tile_00m | 灰波の段差板 | 灰段差板 | cs_tile.26 #546551 #deadaf *paw | 3600 | 2 | 浜の組合が数をそろえた。リグで胴の防具を守る。補修なら耐久を最大16戻す。4回使える。 | fix=armor n=4 amt=16 loss=3.6 kg=0.49 2x1 plate
    cs_tile_00n | 名残浦の綿入り板 | 名綿入り | cs_tile.35 #655446 #d9d5fe *bird | 7000 | 3 | 海沿いの作業場で仕上げた。リグで胴の防具を守る。補修なら耐久を最大18戻す。5回使える。 | fix=armor n=5 amt=18 loss=3.9 kg=0.89 1x1 plate
    cs_tile_00o | 灰島の替え板 | 灰替え板 | cs_tile.44 #5a704e #96d0d4 *snow | 14300 | 3 | 木箱の内側に届け先の地図がある。リグで胴の防具を守る。補修なら耐久を最大35戻す。5回使える。 | fix=armor n=5 amt=35 loss=1.8 kg=0.78 2x2 plate
    cs_tile_00p | 水車の継ぎ板 | 水継ぎ板 | cs_tile.7 #657348 #e9ce88 *quarter | 4400 | 2 | 届け先の名だけ塩で消えた。リグで胴の防具を守る。補修なら耐久を最大56戻す。1回使える。 | fix=armor n=1 amt=56 loss=0.9 kg=0.44 2x1 plate
    cs_tile_00q | 西堤の重ね板 | 西重ね板 | cs_tile.14 #7c5853 #eae5ba *dot | 1550 | 1 | 船具屋の棚に長く置かれていた。リグで胴の防具を守る。補修なら耐久を最大49戻す。1回使える。 | fix=armor n=1 amt=49 loss=5.7 kg=0.2 1x1 plate
    cs_tile_00r | 岩戸の当て板 | 岩当て板 | cs_tile.18 #477392 #e5ae59 *mount | 1400 | 1 | 海霧の切れ間を縫って運び込んだ。リグで胴の防具を守る。補修なら耐久を最大13戻す。2回使える。 | fix=armor n=2 amt=13 loss=3.9 kg=0.86 1x2 plate
    cs_tile_00s | 銀笛の段差板 | 銀段差板 | cs_tile.25 #887158 #96d0d4 *wave | 9200 | 3 | あの夜、波止場に残された一品。リグで胴の防具を守る。補修なら耐久を最大53戻す。5回使える。 | fix=armor n=5 amt=53 loss=6.5 kg=0.2 1x1 plate
    cs_tile_00t | 底引きの綿入り板 | 底綿入り | cs_tile.35 #7e7261 #d4e9f7 *crown | 3050 | 2 | 渡りの船が浜へ残した。リグで胴の防具を守る。補修なら耐久を最大32戻す。1回使える。 | fix=armor n=1 amt=32 loss=0.5 kg=0.84 1x2 plate
    cs_tile_00u | 岩戸の替え板 | 岩替え板 | cs_tile.40 #6d7b92 #96d0d4 *mount | 1750 | 2 | 海霧の切れ間を縫って運び込んだ。リグで胴の防具を守る。補修なら耐久を最大25戻す。2回使える。 | fix=armor n=2 amt=25 loss=6.3 kg=0.9 2x1 plate
    cs_tile_00v | 西堤の継ぎ板 | 西継ぎ板 | cs_tile.2 #477392 #82d3d5 *dot | 12200 | 3 | 船具屋の棚に長く置かれていた。リグで胴の防具を守る。補修なら耐久を最大51戻す。3回使える。 | fix=armor n=3 amt=51 loss=0.9 kg=0.45 2x2 plate
    cs_tile_00w | 長浜の重ね板 | 長重ね板 | cs_tile.11 #9c5549 #94cbc3 *maple | 4750 | 2 | 係留索の切れ端で包んであった。リグで胴の防具を守る。補修なら耐久を最大30戻す。3回使える。 | fix=armor n=3 amt=30 loss=2.5 kg=0.31 2x2 plate
    cs_tile_00x | 底引きの当て板 | 底当て板 | cs_tile.18 #7e7261 #94cbc3 *crown | 51400 | 5 | 渡りの船が浜へ残した。リグで胴の防具を守る。補修なら耐久を最大70戻す。5回使える。 | fix=armor n=5 amt=70 loss=0.9 kg=0.84 1x1 plate
    cs_tile_00y | 漁り火の段差板 | 漁段差板 | cs_tile.29 #6a7180 #79bdf1 *arrow | 4700 | 2 | 埠頭の修理会に出た品。リグで胴の防具を守る。補修なら耐久を最大62戻す。1回使える。 | fix=armor n=1 amt=62 loss=3 kg=0.95 1x1 plate
    cs_tile_00z | 麦舟の綿入り板 | 麦綿入り | cs_tile.35 #497264 #f59465 *eye | 610 | 1 | 港の決める検査を通った品。リグで胴の防具を守る。補修なら耐久を最大12戻す。2回使える。 | fix=armor n=2 amt=12 loss=5.5 kg=0.32 2x2 plate
    cs_tile_010 | 検潮の替え板 | 検替え板 | cs_tile.46 #596985 #eae5ba *sun | 3150 | 2 | 油紙に包んで船で送る。リグで胴の防具を守る。補修なら耐久を最大46戻す。1回使える。 | fix=armor n=1 amt=46 loss=1.8 kg=0.21 1x1 plate
    cs_tile_011 | 残月の継ぎ板 | 残継ぎ板 | cs_tile.0 #546551 #79bdf1 *hex | 6300 | 3 | 出港前の船へ運ぶはずの品。リグで胴の防具を守る。補修なら耐久を最大23戻す。5回使える。 | fix=armor n=5 amt=23 loss=3.2 kg=0.43 2x2 plate
    cs_tile_012 | 藻浜の重ね板 | 藻重ね板 | cs_tile.11 #546551 #fca34e *leaf | 9100 | 3 | 渡し舟で島から届く。リグで胴の防具を守る。補修なら耐久を最大62戻す。3回使える。 | fix=armor n=3 amt=62 loss=3 kg=0.29 2x2 plate
    cs_tile_013 | 明け浜の当て板 | 明当て板 | cs_tile.21 #6e627d #fae59f *tri | 6800 | 3 | 船から船へと渡り歩いた。リグで胴の防具を守る。補修なら耐久を最大38戻す。3回使える。 | fix=armor n=3 amt=38 loss=3.2 kg=0.95 2x2 plate
    cs_tile_014 | 油桟橋の段差板 | 油段差板 | cs_tile.30 #4d7569 #d4e9f7 *star4 | 8800 | 3 | 月に一便の小船で届く。リグで胴の防具を守る。補修なら耐久を最大66戻す。5回使える。 | fix=armor n=5 amt=66 loss=6.5 kg=0.29 2x2 plate
    cs_tile_015 | 水脈の綿入り板 | 水綿入り | cs_tile.32 #353b45 #deadaf *crane | 1550 | 1 | 新しい包み紙の端に潮の跡。リグで胴の防具を守る。補修なら耐久を最大59戻す。1回使える。 | fix=armor n=1 amt=59 loss=4.8 kg=0.3 2x2 plate
    cs_tile_016 | 長浜の替え板 | 長替え板 | cs_tile.44 #477476 #d4e9f7 *maple | 10500 | 3 | 係留索の切れ端で包んであった。リグで胴の防具を守る。補修なら耐久を最大35戻す。3回使える。 | fix=armor n=3 amt=35 loss=0.5 kg=0.97 2x2 plate
    cs_tile_017 | 麦舟の継ぎ板 | 麦継ぎ板 | cs_tile.5 #717667 #eae5ba *eye | 4500 | 2 | 港の決める検査を通った品。リグで胴の防具を守る。補修なら耐久を最大45戻す。2回使える。 | fix=armor n=2 amt=45 loss=4.5 kg=0.91 1x2 plate
    cs_tile_018 | 油桟橋の重ね板 | 油重ね板 | cs_tile.9 #835245 #d4e9f7 *star4 | 1550 | 1 | 月に一便の小船で届く。リグで胴の防具を守る。補修なら耐久を最大28戻す。1回使える。 | fix=armor n=1 amt=28 loss=1.5 kg=0.54 2x2 plate
    cs_tile_019 | 鯨骨の当て板 | 鯨当て板 | cs_tile.21 #546567 #a5d4ad *flower | 2500 | 2 | 大橋の下の売店が取り寄せた。リグで胴の防具を守る。補修なら耐久を最大39戻す。2回使える。 | fix=armor n=2 amt=39 loss=6.6 kg=0.91 1x2 plate
    cs_tile_01a | 藍島の段差板 | 藍段差板 | cs_tile.25 #477476 #79bdf1 *fish | 13200 | 3 | 代金は港を出た時に払う約束だった。リグで胴の防具を守る。補修なら耐久を最大55戻す。4回使える。 | fix=armor n=4 amt=55 loss=2.9 kg=0.26 1x2 plate
    cs_tile_01b | 藻浜の綿入り板 | 藻綿入り | cs_tile.37 #546551 #deadaf *leaf | 14300 | 3 | 渡し舟で島から届く。リグで胴の防具を守る。補修なら耐久を最大69戻す。4回使える。 | fix=armor n=4 amt=69 loss=5.8 kg=0.79 1x1 plate
    cs_tile_01c | 残月の替え板 | 残替え板 | cs_tile.43 #546551 #79bdf1 *hex | 1500 | 1 | 出港前の船へ運ぶはずの品。リグで胴の防具を守る。補修なら耐久を最大20戻す。2回使える。 | fix=armor n=2 amt=20 loss=5 kg=0.9 2x2 plate
    cs_tile_01d | 灰波の継ぎ板 | 灰継ぎ板 | cs_tile.7 #546551 #eb886b *paw | 6300 | 3 | 浜の組合が数をそろえた。リグで胴の防具を守る。補修なら耐久を最大58戻す。3回使える。 | fix=armor n=3 amt=58 loss=4.9 kg=0.56 2x2 plate
    cs_tile_01e | 岩戸の重ね板 | 岩重ね板 | cs_tile.13 #667776 #eae5ba *mount | 4600 | 2 | 海霧の切れ間を縫って運び込んだ。リグで胴の防具を守る。補修なら耐久を最大39戻す。3回使える。 | fix=armor n=3 amt=39 loss=4.8 kg=0.29 1x2 plate
    cs_tile_01f | 砂時計の当て板 | 砂当て板 | cs_tile.19 #835245 #f59465 *bird | 23000 | 4 | 出荷の日に大雨が降った。リグで胴の防具を守る。補修なら耐久を最大39戻す。5回使える。 | fix=armor n=5 amt=39 loss=1.4 kg=0.6 1x1 plate
    cs_tile_01g | 岩戸の段差板 | 岩段差板 | cs_tile.27 #7c5853 #82d3d5 *mount | 7300 | 3 | 海霧の切れ間を縫って運び込んだ。リグで胴の防具を守る。補修なら耐久を最大53戻す。2回使える。 | fix=armor n=2 amt=53 loss=2 kg=0.83 2x2 plate
    cs_tile_01h | 潮待ちの綿入り板 | 潮綿入り | cs_tile.33 #5b7374 #d9d5fe *crab | 1550 | 1 | 桟橋で拾った品書きにも載っていた。リグで胴の防具を守る。補修なら耐久を最大10戻す。3回使える。 | fix=armor n=3 amt=10 loss=2.9 kg=0.6 2x2 plate
    cs_tile_01i | 舟渡しの替え板 | 舟替え板 | cs_tile.47 #5a704e #e5ae59 *gear | 10500 | 3 | 海辺で働く人に先に回された。リグで胴の防具を守る。補修なら耐久を最大35戻す。4回使える。 | fix=armor n=4 amt=35 loss=2.1 kg=0.33 2x1 plate
    cs_tile_01j | 浜影の継ぎ板 | 浜継ぎ板 | cs_tile.1 #717667 #e9ce88 *bolt | 6900 | 3 | 船台の職人が選んだ。リグで胴の防具を守る。補修なら耐久を最大69戻す。1回使える。 | fix=armor n=1 amt=69 loss=1.3 kg=0.74 1x1 plate
    cs_tile_01k | 深瀬の重ね板 | 深重ね板 | cs_tile.14 #9c5549 #e5ae59 *anchor | 500 | 1 | 油染みの荷札が古さを語る。リグで胴の防具を守る。補修なら耐久を最大15戻す。1回使える。 | fix=armor n=1 amt=15 loss=5 kg=0.3 1x2 plate
    cs_tile_01l | 千鳥の当て板 | 千当て板 | cs_tile.20 #784b43 #e9ce88 *key | 2200 | 2 | 時化で遅れていた荷の一つ。リグで胴の防具を守る。補修なら耐久を最大25戻す。1回使える。 | fix=armor n=1 amt=25 loss=1.6 kg=0.75 1x1 plate
    cs_tile_01m | 底引きの段差板 | 底段差板 | cs_tile.24 #7e7261 #fca34e *crown | 12200 | 3 | 渡りの船が浜へ残した。リグで胴の防具を守る。補修なら耐久を最大50戻す。4回使える。 | fix=armor n=4 amt=50 loss=4.7 kg=0.68 1x1 plate
    cs_tile_01n | 漁り火の綿入り板 | 漁綿入り | cs_tile.34 #477476 #eae5ba *arrow | 7500 | 3 | 埠頭の修理会に出た品。リグで胴の防具を守る。補修なら耐久を最大41戻す。2回使える。 | fix=armor n=2 amt=41 loss=0.4 kg=0.38 2x1 plate
    cs_tile_01o | 銀笛の替え板 | 銀替え板 | cs_tile.47 #5b7374 #eae5ba *wave | 5100 | 3 | あの夜、波止場に残された一品。リグで胴の防具を守る。補修なら耐久を最大23戻す。5回使える。 | fix=armor n=5 amt=23 loss=5.1 kg=0.94 2x2 plate
    cs_tile_01p | 港外の継ぎ板 | 港継ぎ板 | cs_tile.4 #9c5549 #79bdf1 *sun | 2200 | 2 | 川を下って浜へ届く。リグで胴の防具を守る。補修なら耐久を最大34戻す。2回使える。 | fix=armor n=2 amt=34 loss=4.8 kg=0.44 2x2 plate
    cs_tile_01q | 沖針の重ね板 | 沖重ね板 | cs_tile.8 #346b77 #f59465 *star | 13900 | 3 | 見本市でひときわ目を引いた。リグで胴の防具を守る。補修なら耐久を最大42戻す。3回使える。 | fix=armor n=3 amt=42 loss=0.4 kg=0.25 1x1 plate
    cs_tile_01r | 藻浜の当て板 | 藻当て板 | cs_tile.17 #7e7261 #fae59f *leaf | 3500 | 2 | 渡し舟で島から届く。リグで胴の防具を守る。補修なら耐久を最大24戻す。2回使える。 | fix=armor n=2 amt=24 loss=0.9 kg=0.56 2x2 plate
    cs_tile_01s | 小潮の段差板 | 小段差板 | cs_tile.25 #596985 #d9d5fe *shield | 2200 | 2 | 運び手は渡し賃をこれで払った。リグで胴の防具を守る。補修なら耐久を最大69戻す。1回使える。 | fix=armor n=1 amt=69 loss=6.7 kg=0.76 1x1 plate
    cs_tile_01t | 鯨骨の綿入り板 | 鯨綿入り | cs_tile.36 #465c67 #eb886b *flower | 4050 | 2 | 大橋の下の売店が取り寄せた。リグで胴の防具を守る。補修なら耐久を最大16戻す。4回使える。 | fix=armor n=4 amt=16 loss=1.4 kg=0.27 2x2 plate
    cs_tile_01u | 片帆の替え板 | 片替え板 | cs_tile.45 #997050 #e5ae59 *flame | 4850 | 2 | 船の道具部屋で手入れされていた。リグで胴の防具を守る。補修なら耐久を最大21戻す。3回使える。 | fix=armor n=3 amt=21 loss=3.2 kg=0.74 1x1 plate
    cs_tile_01v | 明け浜の継ぎ板 | 明継ぎ板 | cs_tile.5 #465c67 #c1e4be *tri | 1750 | 2 | 船から船へと渡り歩いた。リグで胴の防具を守る。補修なら耐久を最大10戻す。2回使える。 | fix=armor n=2 amt=10 loss=0.7 kg=0.94 2x2 plate
    cs_tile_01w | 浮き橋の重ね板 | 浮重ね板 | cs_tile.13 #667776 #fca34e *drop | 1750 | 2 | 小島の工場の最後の出荷品。リグで胴の防具を守る。補修なら耐久を最大10戻す。2回使える。 | fix=armor n=2 amt=10 loss=2.2 kg=0.79 1x1 plate
    cs_tile_01x | 雨宿りの当て板 | 雨当て板 | cs_tile.18 #546551 #d4e9f7 *bolt | 1750 | 2 | 入江の奥の工場で作られる。リグで胴の防具を守る。補修なら耐久を最大16戻す。2回使える。 | fix=armor n=2 amt=16 loss=2.3 kg=0.48 2x2 plate
    cs_tile_01y | 飛沫の段差板 | 飛段差板 | cs_tile.31 #406498 #e9ce88 *drop | 4000 | 2 | 旧い型を直して作った。リグで胴の防具を守る。補修なら耐久を最大39戻す。2回使える。 | fix=armor n=2 amt=39 loss=1.8 kg=0.2 2x2 plate
    cs_tile_01z | 波頭の綿入り板 | 波綿入り | cs_tile.35 #406498 #a5d4ad *wave | 1200 | 1 | 夜明けの船荷に紛れていた。リグで胴の防具を守る。補修なら耐久を最大31戻す。1回使える。 | fix=armor n=1 amt=31 loss=3.8 kg=0.26 2x1 plate
    cs_tile_020 | 東浜の替え板 | 東替え板 | cs_tile.44 #4d7569 #fca34e *ring | 1500 | 1 | 沖合の船団から届いた。リグで胴の防具を守る。補修なら耐久を最大14戻す。1回使える。 | fix=armor n=1 amt=14 loss=0.7 kg=0.87 1x1 plate
    cs_tile_021 | 底引きの継ぎ板 | 底継ぎ板 | cs_tile.3 #7e7261 #fca34e *crown | 800 | 1 | 渡りの船が浜へ残した。リグで胴の防具を守る。補修なら耐久を最大34戻す。1回使える。 | fix=armor n=1 amt=34 loss=6.2 kg=0.29 1x2 plate
    cs_tile_022 | 漁り火の重ね板 | 漁重ね板 | cs_tile.11 #9c5549 #a5d4ad *arrow | 18900 | 4 | 埠頭の修理会に出た品。リグで胴の防具を守る。補修なら耐久を最大61戻す。3回使える。 | fix=armor n=3 amt=61 loss=1.8 kg=0.62 1x1 plate
    cs_tile_023 | 岬風の当て板 | 岬当て板 | cs_tile.16 #6e627d #d9d5fe *leaf | 3500 | 2 | 船の整備帳に受領の印がある。リグで胴の防具を守る。補修なら耐久を最大46戻す。2回使える。 | fix=armor n=2 amt=46 loss=6.1 kg=0.44 1x1 plate
    cs_tile_024 | 深瀬の段差板 | 深段差板 | cs_tile.26 #887158 #c1e4be *anchor | 8100 | 3 | 油染みの荷札が古さを語る。リグで胴の防具を守る。補修なら耐久を最大19戻す。5回使える。 | fix=armor n=5 amt=19 loss=0.8 kg=0.51 2x2 plate
    cs_tile_025 | 藍島の綿入り板 | 藍綿入り | cs_tile.37 #477476 #eb886b *fish | 7000 | 3 | 代金は港を出た時に払う約束だった。リグで胴の防具を守る。補修なら耐久を最大54戻す。3回使える。 | fix=armor n=3 amt=54 loss=5.3 kg=0.26 1x1 plate
    cs_tile_026 | 織潮の替え板 | 織替え板 | cs_tile.44 #425262 #e5ae59 *gear | 2400 | 2 | 古い作業日誌の図案を起こした。リグで胴の防具を守る。補修なら耐久を最大56戻す。2回使える。 | fix=armor n=2 amt=56 loss=6.3 kg=0.19 2x2 plate
    cs_tile_027 | 深瀬の継ぎ板 | 深継ぎ板 | cs_tile.5 #346b77 #d9d5fe *anchor | 3250 | 2 | 油染みの荷札が古さを語る。リグで胴の防具を守る。補修なら耐久を最大15戻す。4回使える。 | fix=armor n=4 amt=15 loss=5.1 kg=0.73 1x1 plate
    cs_tile_028 | 潮輪の重ね板 | 潮重ね板 | cs_tile.13 #667776 #fca34e *cat | 2700 | 2 | 船頭が代金の代わりに置いていった。リグで胴の防具を守る。補修なら耐久を最大24戻す。3回使える。 | fix=armor n=3 amt=24 loss=4.2 kg=0.38 2x2 plate
    cs_tile_029 | 漁り火の当て板 | 漁当て板 | cs_tile.23 #346b77 #eae5ba *arrow | 1150 | 1 | 埠頭の修理会に出た品。リグで胴の防具を守る。補修なら耐久を最大46戻す。1回使える。 | fix=armor n=1 amt=46 loss=6.5 kg=0.92 2x2 plate
    cs_tile_02a | 水先の段差板 | 水段差板 | cs_tile.27 #667776 #96d0d4 *eye | 1300 | 1 | 三つの島で持ち回りで作る。リグで胴の防具を守る。補修なら耐久を最大12戻す。4回使える。 | fix=armor n=4 amt=12 loss=6.6 kg=0.67 2x2 plate
    cs_tile_02b | 片帆の綿入り板 | 片綿入り | cs_tile.32 #784b43 #a5d4ad *flame | 1850 | 2 | 船の道具部屋で手入れされていた。リグで胴の防具を守る。補修なら耐久を最大33戻す。1回使える。 | fix=armor n=1 amt=33 loss=4.2 kg=0.96 1x1 plate
    cs_tile_02c | 夕貝の替え板 | 夕替え板 | cs_tile.46 #655446 #96d0d4 *moon | 3900 | 2 | 夜市にだけ荷を出す職人の品。リグで胴の防具を守る。補修なら耐久を最大10戻す。3回使える。 | fix=armor n=3 amt=10 loss=0.8 kg=0.8 1x1 plate
    cs_tile_02d | 水鏡の継ぎ板 | 水継ぎ板 | cs_tile.6 #927053 #79bdf1 *ship | 2450 | 2 | 北向きの工房で一つずつ仕上げる。リグで胴の防具を守る。補修なら耐久を最大16戻す。2回使える。 | fix=armor n=2 amt=16 loss=3.1 kg=0.93 1x1 plate
    cs_tile_02e | 水鏡の重ね板 | 水重ね板 | cs_tile.14 #9c5549 #eae5ba *ship | 8900 | 3 | 北向きの工房で一つずつ仕上げる。リグで胴の防具を守る。補修なら耐久を最大67戻す。2回使える。 | fix=armor n=2 amt=67 loss=4.2 kg=0.85 1x1 plate
    cs_tile_02f | 夕貝の当て板 | 夕当て板 | cs_tile.16 #927053 #96d0d4 *moon | 20200 | 4 | 夜市にだけ荷を出す職人の品。リグで胴の防具を守る。補修なら耐久を最大49戻す。5回使える。 | fix=armor n=5 amt=49 loss=2.9 kg=0.39 1x1 plate
    cs_tile_02g | 沖針の段差板 | 沖段差板 | cs_tile.29 #927053 #e5ae59 *star | 18900 | 4 | 見本市でひときわ目を引いた。リグで胴の防具を守る。補修なら耐久を最大69戻す。4回使える。 | fix=armor n=4 amt=69 loss=1.3 kg=0.21 2x2 plate
    cs_tile_02h | 雲間の綿入り板 | 雲綿入り | cs_tile.36 #667776 #fca34e *star4 | 800 | 1 | その昔、灯台行きの船に積まれた。リグで胴の防具を守る。補修なら耐久を最大15戻す。1回使える。 | fix=armor n=1 amt=15 loss=3.2 kg=0.88 2x1 plate
    cs_tile_02i | 麦舟の替え板 | 麦替え板 | cs_tile.46 #784b43 #79bdf1 *eye | 3250 | 2 | 港の決める検査を通った品。リグで胴の防具を守る。補修なら耐久を最大15戻す。2回使える。 | fix=armor n=2 amt=15 loss=0.3 kg=0.82 2x1 plate
    cs_tile_02j | 油桟橋の継ぎ板 | 油継ぎ板 | cs_tile.2 #4d7569 #fae59f *star4 | 14700 | 3 | 月に一便の小船で届く。リグで胴の防具を守る。補修なら耐久を最大29戻す。5回使える。 | fix=armor n=5 amt=29 loss=2.5 kg=0.66 1x1 plate
    cs_tile_02k | 舟番の重ね板 | 舟重ね板 | cs_tile.8 #88764a #d9d5fe *snow | 3100 | 2 | 夜番の腰袋に収まっていた。リグで胴の防具を守る。補修なら耐久を最大11戻す。4回使える。 | fix=armor n=4 amt=11 loss=2.8 kg=0.67 1x2 plate
    cs_tile_02l | 夜波の当て板 | 夜当て板 | cs_tile.22 #546567 #e9ce88 *crab | 940 | 1 | 桟橋の朝市に並ぶ品。リグで胴の防具を守る。補修なら耐久を最大15戻す。3回使える。 | fix=armor n=3 amt=15 loss=6.7 kg=0.28 2x2 plate
    cs_tile_02m | 残月の段差板 | 残段差板 | cs_tile.24 #5a704e #94cbc3 *hex | 4550 | 2 | 出港前の船へ運ぶはずの品。リグで胴の防具を守る。補修なら耐久を最大19戻す。2回使える。 | fix=armor n=2 amt=19 loss=0.5 kg=0.66 1x1 plate
    cs_tile_02n | 霧明けの綿入り板 | 霧綿入り | cs_tile.38 #477476 #fca34e *moon | 1900 | 2 | 橋のたもとの工員が分けてくれた。リグで胴の防具を守る。補修なら耐久を最大44戻す。1回使える。 | fix=armor n=1 amt=44 loss=3 kg=0.59 2x2 plate
    cs_tile_02o | 橋守の替え板 | 橋替え板 | cs_tile.42 #353b45 #e5ae59 *flame | 2000 | 2 | 波をかぶる職場からの注文品。リグで胴の防具を守る。補修なら耐久を最大16戻す。3回使える。 | fix=armor n=3 amt=16 loss=5.4 kg=0.82 1x2 plate
    cs_tile_02p | 鯨骨の継ぎ板 | 鯨継ぎ板 | cs_tile.3 #9c5549 #94cbc3 *flower | 9100 | 3 | 大橋の下の売店が取り寄せた。リグで胴の防具を守る。補修なら耐久を最大57戻す。2回使える。 | fix=armor n=2 amt=57 loss=0.2 kg=0.39 2x2 plate
    cs_tile_02q | 渡り瀬の重ね板 | 渡重ね板 | cs_tile.14 #967f64 #a5d4ad *flower | 25500 | 4 | 箱に出荷の日だけを打った。リグで胴の防具を守る。補修なら耐久を最大71戻す。4回使える。 | fix=armor n=4 amt=71 loss=2.3 kg=0.94 2x1 plate
    cs_tile_02r | 水車の当て板 | 水当て板 | cs_tile.23 #425262 #eb886b *quarter | 2750 | 2 | 届け先の名だけ塩で消えた。リグで胴の防具を守る。補修なら耐久を最大10戻す。5回使える。 | fix=armor n=5 amt=10 loss=4.7 kg=0.4 1x1 plate
    cs_tile_02s | 検潮の段差板 | 検段差板 | cs_tile.28 #596985 #79bdf1 *sun | 5100 | 3 | 油紙に包んで船で送る。リグで胴の防具を守る。補修なら耐久を最大11戻す。5回使える。 | fix=armor n=5 amt=11 loss=3 kg=0.86 1x1 plate
    cs_tile_02t | 千鳥の綿入り板 | 千綿入り | cs_tile.32 #353b45 #eb886b *key | 730 | 1 | 時化で遅れていた荷の一つ。リグで胴の防具を守る。補修なら耐久を最大10戻す。2回使える。 | fix=armor n=2 amt=10 loss=4.1 kg=0.48 2x2 plate
    cs_tile_02u | 小潮の替え板 | 小替え板 | cs_tile.41 #935632 #e5ae59 *shield | 900 | 1 | 運び手は渡し賃をこれで払った。リグで胴の防具を守る。補修なら耐久を最大22戻す。1回使える。 | fix=armor n=1 amt=22 loss=2.7 kg=0.3 2x2 plate
    cs_tile_02v | 網倉の継ぎ板 | 網継ぎ板 | cs_tile.6 #596985 #a5d4ad *helm | 1300 | 1 | 港の倉で整備した。リグで胴の防具を守る。補修なら耐久を最大17戻す。1回使える。 | fix=armor n=1 amt=17 loss=0.4 kg=0.74 2x2 plate
    cs_tile_02w | 浜影の重ね板 | 浜重ね板 | cs_tile.10 #717667 #a5d4ad *bolt | 560 | 1 | 船台の職人が選んだ。リグで胴の防具を守る。補修なら耐久を最大12戻す。1回使える。 | fix=armor n=1 amt=12 loss=1.5 kg=0.19 2x2 plate
    cs_tile_02x | 潮待ちの当て板 | 潮当て板 | cs_tile.18 #655446 #c1e4be *crab | 3100 | 2 | 桟橋で拾った品書きにも載っていた。リグで胴の防具を守る。補修なら耐久を最大32戻す。2回使える。 | fix=armor n=2 amt=32 loss=3.7 kg=0.39 1x2 plate
    cs_tile_02y | 潮輪の段差板 | 潮段差板 | cs_tile.25 #667776 #fca34e *cat | 1500 | 1 | 船頭が代金の代わりに置いていった。リグで胴の防具を守る。補修なら耐久を最大10戻す。4回使える。 | fix=armor n=4 amt=10 loss=6.5 kg=0.52 1x1 plate
    cs_tile_02z | 長浜の綿入り板 | 長綿入り | cs_tile.34 #477476 #fca34e *maple | 860 | 1 | 係留索の切れ端で包んであった。リグで胴の防具を守る。補修なら耐久を最大30戻す。1回使える。 | fix=armor n=1 amt=30 loss=4.8 kg=0.45 2x2 plate
    cs_tile_030 | 渡り瀬の替え板 | 渡替え板 | cs_tile.40 #6e627d #eae5ba *flower | 3800 | 2 | 箱に出荷の日だけを打った。リグで胴の防具を守る。補修なら耐久を最大48戻す。3回使える。 | fix=armor n=3 amt=48 loss=6.1 kg=0.3 2x2 plate
    cs_tile_031 | 飛沫の継ぎ板 | 飛継ぎ板 | cs_tile.5 #406498 #eb886b *drop | 1650 | 1 | 旧い型を直して作った。リグで胴の防具を守る。補修なら耐久を最大11戻す。3回使える。 | fix=armor n=3 amt=11 loss=4.3 kg=0.71 1x2 plate
    cs_tile_032 | 白湾の重ね板 | 白重ね板 | cs_tile.15 #6e627d #94cbc3 *helm | 26600 | 4 | 故障した船の荷から回収した。リグで胴の防具を守る。補修なら耐久を最大66戻す。3回使える。 | fix=armor n=3 amt=66 loss=0.2 kg=0.91 1x2 plate
    cs_tile_033 | 舟番の当て板 | 舟当て板 | cs_tile.17 #88764a #d9d5fe *snow | 18900 | 4 | 夜番の腰袋に収まっていた。リグで胴の防具を守る。補修なら耐久を最大66戻す。2回使える。 | fix=armor n=2 amt=66 loss=0.2 kg=0.87 1x1 plate
    cs_tile_034 | 水鏡の段差板 | 水段差板 | cs_tile.28 #887158 #82d3d5 *ship | 680 | 1 | 北向きの工房で一つずつ仕上げる。リグで胴の防具を守る。補修なら耐久を最大11戻す。1回使える。 | fix=armor n=1 amt=11 loss=1.9 kg=0.22 1x1 plate
    cs_tile_035 | 潮輪の綿入り板 | 潮綿入り | cs_tile.33 #a98557 #fca34e *cat | 6000 | 3 | 船頭が代金の代わりに置いていった。リグで胴の防具を守る。補修なら耐久を最大29戻す。2回使える。 | fix=armor n=2 amt=29 loss=1.4 kg=0.73 1x1 plate
    cs_tile_036 | 藍島の替え板 | 藍替え板 | cs_tile.45 #927053 #eb886b *fish | 1850 | 2 | 代金は港を出た時に払う約束だった。リグで胴の防具を守る。補修なら耐久を最大10戻す。3回使える。 | fix=armor n=3 amt=10 loss=2.9 kg=0.21 1x1 plate

    cs_blade_001 | 千鳥の綱切り | 千綱切り | cs_blade.7 #a98557 #e9ce88 *key | 3350 | 2 | 時化で遅れていた荷の一つ。すぐそばの敵に使う。箱をこじ開けるなら6.8秒。18回使える。 | pick=1 t=6.8 noi=52 n=18 kg=0.34 1x2 blade=38,1.38,0.95
    cs_blade_002 | 橋守の魚包丁 | 橋魚包丁 | cs_blade.11 #7c5853 #e5ae59 *flame | 4150 | 2 | 波をかぶる職場からの注文品。すぐそばの敵に使う。箱をこじ開けるなら2.4秒。12回使える。 | pick=1 t=2.4 noi=60 n=12 kg=0.73 1x2 blade=41,1.1,0.84
    cs_blade_003 | 砂時計の細なた | 砂細なた | cs_blade.20 #406498 #a5d4ad *bird | 10000 | 3 | 出荷の日に大雨が降った。すぐそばの敵に使う。箱をこじ開けるなら2.4秒。13回使える。 | pick=1 t=2.4 noi=27 n=13 kg=0.23 1x1 blade=38,1.4,1.07
    cs_blade_004 | 灰波の小刀 | 灰小刀 | cs_blade.24 #657348 #deadaf *paw | 2350 | 2 | 浜の組合が数をそろえた。すぐそばの敵に使う。箱をこじ開けるなら4.5秒。11回使える。 | pick=1 t=4.5 noi=64 n=11 kg=0.76 1x2 blade=37,1.17,0.93
    cs_blade_005 | 検潮の船大工の斧 | 検船大工 | cs_blade.37 #596985 #f59465 *sun | 1800 | 2 | 油紙に包んで船で送る。すぐそばの敵に使う。箱をこじ開けるなら2.2秒。8回使える。 | pick=1 t=2.2 noi=66 n=8 kg=0.17 2x1 blade=30,1.21,0.76
    cs_blade_006 | 藻浜の潮かき | 藻潮かき | cs_blade.41 #417573 #fca34e *leaf | 2000 | 2 | 渡し舟で島から届く。すぐそばの敵に使う。箱をこじ開けるなら7.2秒。10回使える。 | pick=1 t=7.2 noi=52 n=10 kg=0.75 1x2 blade=43,1.41,0.99
    cs_blade_007 | 沖針の鉄のくさび | 沖鉄のく | cs_blade.53 #6a7180 #f59465 *star | 10400 | 3 | 見本市でひときわ目を引いた。すぐそばの敵に使う。箱をこじ開けるなら2.8秒。19回使える。 | pick=1 t=2.8 noi=50 n=19 kg=0.81 1x1 blade=40,1.11,1
    cs_blade_008 | 舟番の割り棒 | 舟割り棒 | cs_blade.57 #7e7261 #d9d5fe *snow | 1250 | 2 | 夜番の腰袋に収まっていた。すぐそばの敵に使う。箱をこじ開けるなら3.3秒。4回使える。 | pick=1 t=3.3 noi=47 n=4 kg=0.62 2x1 blade=37,1.21,0.98
    cs_blade_009 | 東浜の錨鉤 | 東錨鉤 | cs_blade.68 #887158 #deadaf *ring | 1350 | 2 | 沖合の船団から届いた。すぐそばの敵に使う。箱をこじ開けるなら7.1秒。6回使える。 | pick=1 t=7.1 noi=42 n=6 kg=0.29 1x1 blade=26,1.2,0.9
    cs_blade_00a | 朝凪の綱切り | 朝綱切り | cs_blade.2 #935632 #eae5ba *fish | 18000 | 4 | 潮が引いた時だけ開く工房から来た。すぐそばの敵に使う。箱をこじ開けるなら2.7秒。20回使える。 | pick=1 t=2.7 noi=22 n=20 kg=0.31 1x1 blade=27,1.35,0.9
    cs_blade_00b | 帆綱の魚包丁 | 帆魚包丁 | cs_blade.13 #a98557 #e9ce88 *bars | 2700 | 2 | 保管箱には小さな潮だまりの跡。すぐそばの敵に使う。箱をこじ開けるなら4.5秒。5回使える。 | pick=1 t=4.5 noi=18 n=5 kg=0.71 2x1 blade=25,1.21,0.77
    cs_blade_00c | 港外の細なた | 港細なた | cs_blade.19 #9c5549 #94cbc3 *sun | 6100 | 3 | 川を下って浜へ届く。すぐそばの敵に使う。箱をこじ開けるなら2.9秒。17回使える。 | pick=1 t=2.9 noi=58 n=17 kg=0.78 2x1 blade=41,1.16,1.01
    cs_blade_00d | 小潮の小刀 | 小小刀 | cs_blade.29 #967f64 #fca34e *shield | 5900 | 3 | 運び手は渡し賃をこれで払った。すぐそばの敵に使う。箱をこじ開けるなら5.7秒。18回使える。 | pick=1 t=5.7 noi=47 n=18 kg=0.55 1x1 blade=37,1.41,0.99
    cs_blade_00e | 灰島の船大工の斧 | 灰船大工 | cs_blade.36 #967f64 #e5ae59 *snow | 1050 | 1 | 木箱の内側に届け先の地図がある。すぐそばの敵に使う。箱をこじ開けるなら7秒。10回使える。 | pick=1 t=7 noi=68 n=10 kg=0.22 1x2 blade=33,1.52,0.96
    cs_blade_00f | 舟渡しの潮かき | 舟潮かき | cs_blade.42 #935632 #96d0d4 *gear | 1500 | 2 | 海辺で働く人に先に回された。すぐそばの敵に使う。箱をこじ開けるなら3.4秒。6回使える。 | pick=1 t=3.4 noi=52 n=6 kg=0.37 2x1 blade=35,1.38,1.05
    cs_blade_00g | 小舟の鉄のくさび | 小鉄のく | cs_blade.48 #784b43 #d4e9f7 *crown | 5700 | 3 | 波打ち際の小さな店で売る。すぐそばの敵に使う。箱をこじ開けるなら3.9秒。14回使える。 | pick=1 t=3.9 noi=41 n=14 kg=0.61 2x1 blade=42,1.24,1.02
    cs_blade_00h | 千鳥の割り棒 | 千割り棒 | cs_blade.63 #784b43 #e9ce88 *key | 11600 | 3 | 時化で遅れていた荷の一つ。すぐそばの敵に使う。箱をこじ開けるなら3秒。19回使える。 | pick=1 t=3 noi=37 n=19 kg=0.93 2x1 blade=21,1.44,0.8
    cs_blade_00i | 鯨骨の錨鉤 | 鯨錨鉤 | cs_blade.65 #9c5549 #79bdf1 *flower | 4550 | 2 | 大橋の下の売店が取り寄せた。すぐそばの敵に使う。箱をこじ開けるなら3.4秒。9回使える。 | pick=1 t=3.4 noi=42 n=9 kg=0.83 1x1 blade=34,1.27,0.92
    cs_blade_00j | 灰波の綱切り | 灰綱切り | cs_blade.2 #417573 #e9ce88 *paw | 2450 | 2 | 浜の組合が数をそろえた。すぐそばの敵に使う。箱をこじ開けるなら3.2秒。4回使える。 | pick=1 t=3.2 noi=16 n=4 kg=0.41 2x1 blade=21,1.43,0.95
    cs_blade_00k | 夜波の魚包丁 | 夜魚包丁 | cs_blade.12 #477476 #94cbc3 *crab | 4450 | 2 | 桟橋の朝市に並ぶ品。すぐそばの敵に使う。箱をこじ開けるなら6.5秒。11回使える。 | pick=1 t=6.5 noi=19 n=11 kg=0.38 1x2 blade=31,1.24,0.83
    cs_blade_00l | 片帆の細なた | 片細なた | cs_blade.16 #60738a #eae5ba *flame | 7400 | 3 | 船の道具部屋で手入れされていた。すぐそばの敵に使う。箱をこじ開けるなら2.6秒。12回使える。 | pick=1 t=2.6 noi=39 n=12 kg=0.96 1x2 blade=43,1.32,0.96
    cs_blade_00m | 水先の小刀 | 水小刀 | cs_blade.26 #667776 #d9d5fe *eye | 1550 | 2 | 三つの島で持ち回りで作る。すぐそばの敵に使う。箱をこじ開けるなら3.4秒。6回使える。 | pick=1 t=3.4 noi=70 n=6 kg=1.02 1x1 blade=33,1.34,0.86
    cs_blade_00n | 雲間の船大工の斧 | 雲船大工 | cs_blade.33 #406498 #fca34e *star4 | 2950 | 2 | その昔、灯台行きの船に積まれた。すぐそばの敵に使う。箱をこじ開けるなら2.8秒。8回使える。 | pick=1 t=2.8 noi=41 n=8 kg=0.24 1x2 blade=28,1.4,0.94
    cs_blade_00o | 造船台の潮かき | 造潮かき | cs_blade.40 #997050 #96d0d4 *band | 2900 | 2 | 埠頭の仲買が押さえた品。すぐそばの敵に使う。箱をこじ開けるなら4.7秒。18回使える。 | pick=1 t=4.7 noi=72 n=18 kg=0.48 2x1 blade=32,1.45,0.93
    cs_blade_00p | 夕映の鉄のくさび | 夕鉄のく | cs_blade.51 #7e7261 #c1e4be *note | 2800 | 2 | 引き揚げ船の整備班に好まれた。すぐそばの敵に使う。箱をこじ開けるなら6.5秒。7回使える。 | pick=1 t=6.5 noi=21 n=7 kg=0.71 2x1 blade=38,1.42,1.07
    cs_blade_00q | 油桟橋の割り棒 | 油割り棒 | cs_blade.63 #835245 #94cbc3 *star4 | 9000 | 3 | 月に一便の小船で届く。すぐそばの敵に使う。箱をこじ開けるなら6.6秒。16回使える。 | pick=1 t=6.6 noi=17 n=16 kg=0.44 1x1 blade=31,1.48,1.04
    cs_blade_00r | 水先の錨鉤 | 水錨鉤 | cs_blade.65 #406498 #96d0d4 *eye | 1500 | 2 | 三つの島で持ち回りで作る。すぐそばの敵に使う。箱をこじ開けるなら4.8秒。7回使える。 | pick=1 t=4.8 noi=54 n=7 kg=0.22 1x1 blade=44,1.12,0.93
    cs_blade_00s | 水先の綱切り | 水綱切り | cs_blade.6 #667776 #f59465 *eye | 24600 | 4 | 三つの島で持ち回りで作る。すぐそばの敵に使う。箱をこじ開けるなら2.2秒。20回使える。 | pick=1 t=2.2 noi=15 n=20 kg=0.72 2x1 blade=38,1.29,0.94
    cs_blade_00t | 緑湾の魚包丁 | 緑魚包丁 | cs_blade.14 #465c67 #fca34e *anchor | 7300 | 3 | 倉持ちの船主の特注品。すぐそばの敵に使う。箱をこじ開けるなら2.6秒。8回使える。 | pick=1 t=2.6 noi=25 n=8 kg=0.77 1x1 blade=37,1.17,0.85
    cs_blade_00u | 灰波の細なた | 灰細なた | cs_blade.17 #7e7261 #deadaf *paw | 6500 | 3 | 浜の組合が数をそろえた。すぐそばの敵に使う。箱をこじ開けるなら4.7秒。12回使える。 | pick=1 t=4.7 noi=28 n=12 kg=1.04 2x1 blade=40,1.29,1.06
    cs_blade_00v | 深瀬の小刀 | 深小刀 | cs_blade.29 #9c5549 #e5ae59 *anchor | 4450 | 2 | 油染みの荷札が古さを語る。すぐそばの敵に使う。箱をこじ開けるなら3.4秒。17回使える。 | pick=1 t=3.4 noi=70 n=17 kg=0.61 1x1 blade=33,1.45,1.05
    cs_blade_00w | 南岸の船大工の斧 | 南船大工 | cs_blade.32 #88764a #e5ae59 *cat | 1150 | 2 | 荷札には入港の印が二つ。すぐそばの敵に使う。箱をこじ開けるなら4.4秒。9回使える。 | pick=1 t=4.4 noi=72 n=9 kg=0.2 2x1 blade=23,1.48,0.83
    cs_blade_00x | 白湾の潮かき | 白潮かき | cs_blade.43 #465c67 #deadaf *helm | 2200 | 2 | 故障した船の荷から回収した。すぐそばの敵に使う。箱をこじ開けるなら7秒。14回使える。 | pick=1 t=7 noi=65 n=14 kg=0.39 1x1 blade=38,1.14,0.82
    cs_blade_00y | 帆綱の鉄のくさび | 帆鉄のく | cs_blade.52 #a98557 #94cbc3 *bars | 15500 | 4 | 保管箱には小さな潮だまりの跡。すぐそばの敵に使う。箱をこじ開けるなら3.8秒。20回使える。 | pick=1 t=3.8 noi=15 n=20 kg=0.16 1x1 blade=29,1.38,0.98
    cs_blade_00z | 造船台の割り棒 | 造割り棒 | cs_blade.62 #997050 #f59465 *band | 8900 | 3 | 埠頭の仲買が押さえた品。すぐそばの敵に使う。箱をこじ開けるなら3.8秒。12回使える。 | pick=1 t=3.8 noi=26 n=12 kg=0.78 1x1 blade=39,1.41,1
    cs_blade_010 | 潮待ちの錨鉤 | 潮錨鉤 | cs_blade.65 #4d7569 #d9d5fe *crab | 2450 | 2 | 桟橋で拾った品書きにも載っていた。すぐそばの敵に使う。箱をこじ開けるなら2.3秒。7回使える。 | pick=1 t=2.3 noi=64 n=7 kg=0.6 1x1 blade=41,1.35,1.06
    cs_blade_011 | 水脈の綱切り | 水綱切り | cs_blade.6 #60738a #d4e9f7 *crane | 710 | 1 | 新しい包み紙の端に潮の跡。すぐそばの敵に使う。箱をこじ開けるなら7秒。5回使える。 | pick=1 t=7 noi=66 n=5 kg=0.57 1x1 blade=39,1.54,1.14
    cs_blade_012 | 港外の魚包丁 | 港魚包丁 | cs_blade.8 #465c67 #d4e9f7 *sun | 1250 | 2 | 川を下って浜へ届く。すぐそばの敵に使う。箱をこじ開けるなら2.2秒。5回使える。 | pick=1 t=2.2 noi=67 n=5 kg=0.64 1x2 blade=38,1.36,1.04
    cs_blade_013 | 潮待ちの細なた | 潮細なた | cs_blade.19 #887158 #c1e4be *crab | 2300 | 2 | 桟橋で拾った品書きにも載っていた。すぐそばの敵に使う。箱をこじ開けるなら3秒。12回使える。 | pick=1 t=3 noi=72 n=12 kg=0.36 1x2 blade=35,1.41,1.02
    cs_blade_014 | 塩樽の小刀 | 塩小刀 | cs_blade.24 #5b7374 #fca34e *maple | 5900 | 3 | 長旅の末に浜へ届いた。すぐそばの敵に使う。箱をこじ開けるなら6.6秒。18回使える。 | pick=1 t=6.6 noi=32 n=18 kg=0.45 2x1 blade=36,1.31,0.89
    cs_blade_015 | 浮き橋の船大工の斧 | 浮船大工 | cs_blade.39 #7c5853 #fae59f *drop | 1500 | 2 | 小島の工場の最後の出荷品。すぐそばの敵に使う。箱をこじ開けるなら2.2秒。4回使える。 | pick=1 t=2.2 noi=48 n=4 kg=0.22 1x1 blade=35,1.46,0.93
    cs_blade_016 | 鯨骨の潮かき | 鯨潮かき | cs_blade.47 #546567 #79bdf1 *flower | 1100 | 1 | 大橋の下の売店が取り寄せた。すぐそばの敵に使う。箱をこじ開けるなら5.4秒。4回使える。 | pick=1 t=5.4 noi=30 n=4 kg=0.24 1x2 blade=31,1.45,1.03
    cs_blade_017 | 千鳥の鉄のくさび | 千鉄のく | cs_blade.49 #a98557 #eb886b *key | 5200 | 3 | 時化で遅れていた荷の一つ。すぐそばの敵に使う。箱をこじ開けるなら4秒。7回使える。 | pick=1 t=4 noi=21 n=7 kg=0.91 1x1 blade=31,1.29,0.87
    cs_blade_018 | 潮待ちの割り棒 | 潮割り棒 | cs_blade.59 #5b7374 #deadaf *crab | 3950 | 2 | 桟橋で拾った品書きにも載っていた。すぐそばの敵に使う。箱をこじ開けるなら4.3秒。17回使える。 | pick=1 t=4.3 noi=55 n=17 kg=0.28 2x1 blade=34,1.4,0.88
    cs_blade_019 | 網倉の錨鉤 | 網錨鉤 | cs_blade.67 #657348 #a5d4ad *helm | 3300 | 2 | 港の倉で整備した。すぐそばの敵に使う。箱をこじ開けるなら2.3秒。4回使える。 | pick=1 t=2.3 noi=28 n=4 kg=1.03 1x1 blade=33,1.19,0.96
    cs_blade_01a | 造船台の綱切り | 造綱切り | cs_blade.7 #7e7261 #d9d5fe *band | 2300 | 2 | 埠頭の仲買が押さえた品。すぐそばの敵に使う。箱をこじ開けるなら5.4秒。7回使える。 | pick=1 t=5.4 noi=37 n=7 kg=0.41 1x1 blade=36,1.54,1.08
    cs_blade_01b | 雨宿りの魚包丁 | 雨魚包丁 | cs_blade.14 #425262 #e9ce88 *bolt | 850 | 1 | 入江の奥の工場で作られる。すぐそばの敵に使う。箱をこじ開けるなら3秒。4回使える。 | pick=1 t=3 noi=68 n=4 kg=0.99 1x2 blade=28,1.31,0.8
    cs_blade_01c | 深瀬の細なた | 深細なた | cs_blade.19 #346b77 #d9d5fe *anchor | 2250 | 2 | 油染みの荷札が古さを語る。すぐそばの敵に使う。箱をこじ開けるなら4.2秒。8回使える。 | pick=1 t=4.2 noi=51 n=8 kg=0.81 2x1 blade=41,1.23,1.06
    cs_blade_01d | 鯨骨の小刀 | 鯨小刀 | cs_blade.30 #9c5549 #94cbc3 *flower | 780 | 1 | 大橋の下の売店が取り寄せた。すぐそばの敵に使う。箱をこじ開けるなら7.1秒。4回使える。 | pick=1 t=7.1 noi=44 n=4 kg=0.61 2x1 blade=32,1.28,0.91
    cs_blade_01e | 丸石の船大工の斧 | 丸船大工 | cs_blade.33 #4d7569 #79bdf1 *star | 5400 | 3 | 一年越しに注文主へ届いた。すぐそばの敵に使う。箱をこじ開けるなら2.3秒。10回使える。 | pick=1 t=2.3 noi=32 n=10 kg=0.19 2x1 blade=23,1.13,0.77
    cs_blade_01f | 砂舟の潮かき | 砂潮かき | cs_blade.47 #6d7b92 #79bdf1 *crane | 12100 | 4 | 倉の床板の下から出てきた。すぐそばの敵に使う。箱をこじ開けるなら4.6秒。20回使える。 | pick=1 t=4.6 noi=35 n=20 kg=0.94 1x1 blade=43,1.35,0.98
    cs_blade_01g | 舟番の鉄のくさび | 舟鉄のく | cs_blade.50 #546551 #fca34e *snow | 13800 | 4 | 夜番の腰袋に収まっていた。すぐそばの敵に使う。箱をこじ開けるなら2.8秒。14回使える。 | pick=1 t=2.8 noi=15 n=14 kg=0.65 2x1 blade=30,1.42,0.92
    cs_blade_01h | 岬風の割り棒 | 岬割り棒 | cs_blade.58 #6e627d #82d3d5 *leaf | 8900 | 3 | 船の整備帳に受領の印がある。すぐそばの敵に使う。箱をこじ開けるなら2.2秒。20回使える。 | pick=1 t=2.2 noi=66 n=20 kg=0.87 1x1 blade=41,1.37,0.94
    cs_blade_01i | 帆綱の錨鉤 | 帆錨鉤 | cs_blade.68 #497264 #deadaf *bars | 1250 | 2 | 保管箱には小さな潮だまりの跡。すぐそばの敵に使う。箱をこじ開けるなら5.3秒。4回使える。 | pick=1 t=5.3 noi=43 n=4 kg=0.87 1x1 blade=42,1.23,0.92
    cs_blade_01j | 渡り瀬の綱切り | 渡綱切り | cs_blade.3 #967f64 #eae5ba *flower | 3650 | 2 | 箱に出荷の日だけを打った。すぐそばの敵に使う。箱をこじ開けるなら3.6秒。12回使える。 | pick=1 t=3.6 noi=63 n=12 kg=0.72 1x1 blade=42,1.23,1
    cs_blade_01k | 潮待ちの魚包丁 | 潮魚包丁 | cs_blade.12 #655446 #d9d5fe *crab | 2550 | 2 | 桟橋で拾った品書きにも載っていた。すぐそばの敵に使う。箱をこじ開けるなら3.3秒。5回使える。 | pick=1 t=3.3 noi=31 n=5 kg=0.8 1x2 blade=42,1.53,1.11
    cs_blade_01l | 織潮の細なた | 織細なた | cs_blade.17 #425262 #fca34e *gear | 1600 | 2 | 古い作業日誌の図案を起こした。すぐそばの敵に使う。箱をこじ開けるなら5.2秒。9回使える。 | pick=1 t=5.2 noi=72 n=9 kg=0.78 1x1 blade=30,1.37,0.97
    cs_blade_01m | 黒瀬の小刀 | 黒小刀 | cs_blade.24 #717667 #a5d4ad *paw | 2450 | 2 | 浮き桟橋の定番品。すぐそばの敵に使う。箱をこじ開けるなら6.8秒。20回使える。 | pick=1 t=6.8 noi=69 n=20 kg=0.25 1x2 blade=41,1.4,1
    cs_blade_01n | 銀笛の船大工の斧 | 銀船大工 | cs_blade.37 #655446 #eae5ba *wave | 2550 | 2 | あの夜、波止場に残された一品。すぐそばの敵に使う。箱をこじ開けるなら2.6秒。5回使える。 | pick=1 t=2.6 noi=48 n=5 kg=1.02 1x1 blade=40,1.21,0.95
    cs_blade_01o | 霧明けの潮かき | 霧潮かき | cs_blade.46 #465c67 #d4e9f7 *moon | 4900 | 3 | 橋のたもとの工員が分けてくれた。すぐそばの敵に使う。箱をこじ開けるなら2.3秒。19回使える。 | pick=1 t=2.3 noi=71 n=19 kg=0.4 2x1 blade=39,1.52,1
    cs_blade_01p | 雨宿りの鉄のくさび | 雨鉄のく | cs_blade.53 #7e7261 #e9ce88 *bolt | 12300 | 4 | 入江の奥の工場で作られる。すぐそばの敵に使う。箱をこじ開けるなら5.4秒。20回使える。 | pick=1 t=5.4 noi=15 n=20 kg=0.45 2x1 blade=35,1.19,0.8
    cs_blade_01q | 塩樽の割り棒 | 塩割り棒 | cs_blade.58 #927053 #c1e4be *maple | 16100 | 4 | 長旅の末に浜へ届いた。すぐそばの敵に使う。箱をこじ開けるなら2.2秒。19回使える。 | pick=1 t=2.2 noi=36 n=19 kg=0.66 1x1 blade=27,1.21,0.88
    cs_blade_01r | 造船台の錨鉤 | 造錨鉤 | cs_blade.71 #88764a #82d3d5 *band | 3200 | 2 | 埠頭の仲買が押さえた品。すぐそばの敵に使う。箱をこじ開けるなら5.4秒。12回使える。 | pick=1 t=5.4 noi=57 n=12 kg=0.83 1x1 blade=27,1.11,0.79
    cs_blade_01s | 浜影の綱切り | 浜綱切り | cs_blade.4 #497264 #a5d4ad *bolt | 4350 | 2 | 船台の職人が選んだ。すぐそばの敵に使う。箱をこじ開けるなら6.6秒。13回使える。 | pick=1 t=6.6 noi=38 n=13 kg=0.94 2x1 blade=25,1.46,0.87
    cs_blade_01t | 麦舟の魚包丁 | 麦魚包丁 | cs_blade.10 #353b45 #82d3d5 *eye | 3700 | 2 | 港の決める検査を通った品。すぐそばの敵に使う。箱をこじ開けるなら2.5秒。6回使える。 | pick=1 t=2.5 noi=28 n=6 kg=0.52 2x1 blade=32,1.27,0.9
    cs_blade_01u | 黒瀬の細なた | 黒細なた | cs_blade.19 #784b43 #e9ce88 *paw | 3450 | 2 | 浮き桟橋の定番品。すぐそばの敵に使う。箱をこじ開けるなら4.4秒。8回使える。 | pick=1 t=4.4 noi=26 n=8 kg=0.46 1x2 blade=33,1.48,0.96
    cs_blade_01v | 貝殻の小刀 | 貝小刀 | cs_blade.26 #835245 #fca34e *tower | 680 | 1 | 積み荷には目印の白い糸が結ばれる。すぐそばの敵に使う。箱をこじ開けるなら4.6秒。4回使える。 | pick=1 t=4.6 noi=53 n=4 kg=0.21 2x1 blade=26,1.28,0.86
    cs_blade_01w | 舟渡しの船大工の斧 | 舟船大工 | cs_blade.38 #596985 #eae5ba *gear | 1500 | 2 | 海辺で働く人に先に回された。すぐそばの敵に使う。箱をこじ開けるなら6.9秒。7回使える。 | pick=1 t=6.9 noi=56 n=7 kg=0.88 1x1 blade=21,1.42,0.84
    cs_blade_01x | 銀笛の潮かき | 銀潮かき | cs_blade.40 #655446 #96d0d4 *wave | 5800 | 3 | あの夜、波止場に残された一品。すぐそばの敵に使う。箱をこじ開けるなら5.4秒。20回使える。 | pick=1 t=5.4 noi=61 n=20 kg=1 1x1 blade=24,1.52,0.96
    cs_blade_01y | 水鏡の鉄のくさび | 水鉄のく | cs_blade.52 #346b77 #a5d4ad *ship | 12000 | 3 | 北向きの工房で一つずつ仕上げる。すぐそばの敵に使う。箱をこじ開けるなら4.7秒。14回使える。 | pick=1 t=4.7 noi=17 n=14 kg=0.99 1x1 blade=31,1.25,0.8
    cs_blade_01z | 鯨骨の割り棒 | 鯨割り棒 | cs_blade.56 #346b77 #e9ce88 *flower | 3450 | 2 | 大橋の下の売店が取り寄せた。すぐそばの敵に使う。箱をこじ開けるなら6.8秒。19回使える。 | pick=1 t=6.8 noi=72 n=19 kg=0.88 1x1 blade=42,1.11,1
    cs_blade_020 | 霧明けの錨鉤 | 霧錨鉤 | cs_blade.70 #477476 #deadaf *moon | 1750 | 2 | 橋のたもとの工員が分けてくれた。すぐそばの敵に使う。箱をこじ開けるなら3.8秒。5回使える。 | pick=1 t=3.8 noi=38 n=5 kg=0.19 1x1 blade=39,1.25,0.92
    cs_blade_021 | 夕映の綱切り | 夕綱切り | cs_blade.7 #997050 #82d3d5 *note | 4450 | 2 | 引き揚げ船の整備班に好まれた。すぐそばの敵に使う。箱をこじ開けるなら2.4秒。10回使える。 | pick=1 t=2.4 noi=46 n=10 kg=0.22 1x1 blade=40,1.33,0.94
    cs_blade_022 | 岩戸の魚包丁 | 岩魚包丁 | cs_blade.15 #7c5853 #82d3d5 *mount | 3650 | 2 | 海霧の切れ間を縫って運び込んだ。すぐそばの敵に使う。箱をこじ開けるなら3.8秒。5回使える。 | pick=1 t=3.8 noi=15 n=5 kg=0.49 1x1 blade=40,1.26,0.9
    cs_blade_023 | 夕映の細なた | 夕細なた | cs_blade.16 #425262 #e5ae59 *note | 8100 | 3 | 引き揚げ船の整備班に好まれた。すぐそばの敵に使う。箱をこじ開けるなら4.1秒。20回使える。 | pick=1 t=4.1 noi=47 n=20 kg=0.96 2x1 blade=34,1.37,0.95
    cs_blade_024 | 藍島の小刀 | 藍小刀 | cs_blade.25 #346b77 #e9ce88 *fish | 800 | 1 | 代金は港を出た時に払う約束だった。すぐそばの敵に使う。箱をこじ開けるなら3.6秒。6回使える。 | pick=1 t=3.6 noi=72 n=6 kg=0.22 2x1 blade=42,1.34,1.06
    cs_blade_025 | 明け浜の船大工の斧 | 明船大工 | cs_blade.33 #596985 #fae59f *tri | 7700 | 3 | 船から船へと渡り歩いた。すぐそばの敵に使う。箱をこじ開けるなら2.9秒。17回使える。 | pick=1 t=2.9 noi=41 n=17 kg=0.16 1x1 blade=31,1.55,0.99
    cs_blade_026 | 灰島の潮かき | 灰潮かき | cs_blade.40 #657348 #82d3d5 *snow | 990 | 1 | 木箱の内側に届け先の地図がある。すぐそばの敵に使う。箱をこじ開けるなら5.9秒。6回使える。 | pick=1 t=5.9 noi=47 n=6 kg=0.18 1x2 blade=44,1.12,0.88
    cs_blade_027 | 底引きの鉄のくさび | 底鉄のく | cs_blade.53 #88764a #deadaf *crown | 4150 | 2 | 渡りの船が浜へ残した。すぐそばの敵に使う。箱をこじ開けるなら2.3秒。7回使える。 | pick=1 t=2.3 noi=41 n=7 kg=0.64 1x1 blade=44,1.22,1.02
    cs_blade_028 | 霧明けの割り棒 | 霧割り棒 | cs_blade.56 #465c67 #fae59f *moon | 1150 | 2 | 橋のたもとの工員が分けてくれた。すぐそばの敵に使う。箱をこじ開けるなら3.4秒。4回使える。 | pick=1 t=3.4 noi=61 n=4 kg=0.96 1x1 blade=44,1.49,1.2
    cs_blade_029 | 夜波の錨鉤 | 夜錨鉤 | cs_blade.68 #9c5549 #d4e9f7 *crab | 6600 | 3 | 桟橋の朝市に並ぶ品。すぐそばの敵に使う。箱をこじ開けるなら6.9秒。12回使える。 | pick=1 t=6.9 noi=24 n=12 kg=1.03 1x1 blade=28,1.14,0.79
  `),
  ...coastTable('throw', `
    cs_cast_001 | 緑湾の合図筒 | 緑合図筒 | cs_cast.2 #465c67 #deadaf *anchor | 760 | 1 | 倉持ちの船主の特注品。素早く打ち出して辺りを照らす。1.5秒で作動する。 | kind=flare thr=14 fuse=1.5 rad=3.6 dur=22 2x1 kg=0.56 cast
    cs_cast_002 | 夕貝の煙打ち | 夕煙打ち | cs_cast.11 #887158 #e5ae59 *moon | 4200 | 3 | 夜市にだけ荷を出す職人の品。素早く打ち出して視界を煙で覆う。2.8秒で作動する。 | kind=smoke thr=13 fuse=2.8 rad=5.4 dur=35 2x1 kg=0.48 cast
    cs_cast_003 | 銀笛の音寄せ筒 | 銀音寄せ | cs_cast.21 #6a7180 #f59465 *wave | 1300 | 2 | あの夜、波止場に残された一品。素早く打ち出して音を立てて敵を誘う。0.7秒で作動する。 | kind=decoy thr=17 fuse=0.7 rad=3.2 dur=34 2x1 kg=0.78 cast
    cs_cast_004 | 夜波の閃光筒 | 夜閃光筒 | cs_cast.26 #927053 #e9ce88 *crab | 5500 | 3 | 桟橋の朝市に並ぶ品。素早く打ち出して一瞬の光で目をくらます。0.7秒で作動する。 | kind=flash thr=17 fuse=0.7 rad=4.1 dur=5.7 2x1 kg=0.41 cast
    cs_cast_005 | 長浜の合図筒 | 長合図筒 | cs_cast.7 #9c5549 #fca34e *maple | 1650 | 2 | 係留索の切れ端で包んであった。素早く打ち出して辺りを照らす。1秒で作動する。 | kind=flare thr=16 fuse=1 rad=6.6 dur=13 2x1 kg=0.44 cast
    cs_cast_006 | 造船台の煙打ち | 造煙打ち | cs_cast.12 #784b43 #f59465 *band | 3850 | 3 | 埠頭の仲買が押さえた品。素早く打ち出して視界を煙で覆う。3.5秒で作動する。 | kind=smoke thr=18 fuse=3.5 rad=5.5 dur=20 2x1 kg=0.35 cast
    cs_cast_007 | 漁り火の音寄せ筒 | 漁音寄せ | cs_cast.23 #927053 #79bdf1 *arrow | 1700 | 2 | 埠頭の修理会に出た品。素早く打ち出して音を立てて敵を誘う。1.4秒で作動する。 | kind=decoy thr=17 fuse=1.4 rad=5.7 dur=19 2x1 kg=0.87 cast
    cs_cast_008 | 底引きの閃光筒 | 底閃光筒 | cs_cast.27 #546551 #d4e9f7 *crown | 4900 | 3 | 渡りの船が浜へ残した。素早く打ち出して一瞬の光で目をくらます。3秒で作動する。 | kind=flash thr=16 fuse=3 rad=5.5 dur=5.2 2x1 kg=0.44 cast
    cs_cast_009 | 白湾の合図筒 | 白合図筒 | cs_cast.5 #546567 #eb886b *helm | 1500 | 2 | 故障した船の荷から回収した。素早く打ち出して辺りを照らす。1.5秒で作動する。 | kind=flare thr=13 fuse=1.5 rad=6.5 dur=19 2x1 kg=0.7 cast
    cs_cast_00a | 浮き橋の煙打ち | 浮煙打ち | cs_cast.9 #7c5853 #deadaf *drop | 5000 | 3 | 小島の工場の最後の出荷品。素早く打ち出して視界を煙で覆う。1.2秒で作動する。 | kind=smoke thr=18 fuse=1.2 rad=4.1 dur=34 2x1 kg=0.75 cast
    cs_cast_00b | 塩樽の音寄せ筒 | 塩音寄せ | cs_cast.17 #655446 #fca34e *maple | 3750 | 3 | 長旅の末に浜へ届いた。素早く打ち出して音を立てて敵を誘う。3.1秒で作動する。 | kind=decoy thr=16 fuse=3.1 rad=9.8 dur=34 2x1 kg=0.66 cast
    cs_cast_00c | 東浜の閃光筒 | 東閃光筒 | cs_cast.24 #887158 #deadaf *ring | 3800 | 3 | 沖合の船団から届いた。素早く打ち出して一瞬の光で目をくらます。0.6秒で作動する。 | kind=flash thr=18 fuse=0.6 rad=3.1 dur=4.7 2x1 kg=0.76 cast
    cs_cast_00d | 水脈の合図筒 | 水合図筒 | cs_cast.5 #a98557 #d4e9f7 *crane | 1050 | 2 | 新しい包み紙の端に潮の跡。素早く打ち出して辺りを照らす。1.1秒で作動する。 | kind=flare thr=15 fuse=1.1 rad=3.3 dur=37 2x1 kg=0.33 cast
    cs_cast_00e | 油桟橋の煙打ち | 油煙打ち | cs_cast.9 #4d7569 #d4e9f7 *star4 | 5300 | 3 | 月に一便の小船で届く。素早く打ち出して視界を煙で覆う。2秒で作動する。 | kind=smoke thr=16 fuse=2 rad=6.3 dur=23 2x1 kg=0.33 cast
    cs_cast_00f | 夜波の音寄せ筒 | 夜音寄せ | cs_cast.19 #346b77 #e9ce88 *crab | 1150 | 1 | 桟橋の朝市に並ぶ品。素早く打ち出して音を立てて敵を誘う。2.6秒で作動する。 | kind=decoy thr=15 fuse=2.6 rad=4.2 dur=35 2x1 kg=0.77 cast
    cs_cast_00g | 潮待ちの閃光筒 | 潮閃光筒 | cs_cast.31 #4d7569 #c1e4be *crab | 2950 | 3 | 桟橋で拾った品書きにも載っていた。素早く打ち出して一瞬の光で目をくらます。1.6秒で作動する。 | kind=flash thr=16 fuse=1.6 rad=4.8 dur=2.6 2x1 kg=0.41 cast
    cs_cast_00h | 帆綱の合図筒 | 帆合図筒 | cs_cast.4 #a98557 #e9ce88 *bars | 1950 | 2 | 保管箱には小さな潮だまりの跡。素早く打ち出して辺りを照らす。0.8秒で作動する。 | kind=flare thr=13 fuse=0.8 rad=5.3 dur=29 2x1 kg=0.86 cast
    cs_cast_00i | 織潮の煙打ち | 織煙打ち | cs_cast.12 #88764a #c1e4be *gear | 2500 | 2 | 古い作業日誌の図案を起こした。素早く打ち出して視界を煙で覆う。1.9秒で作動する。 | kind=smoke thr=16 fuse=1.9 rad=3.2 dur=33 2x1 kg=0.34 cast
    cs_cast_00j | 波頭の音寄せ筒 | 波音寄せ | cs_cast.17 #6d7b92 #eae5ba *wave | 2850 | 2 | 夜明けの船荷に紛れていた。素早く打ち出して音を立てて敵を誘う。2.2秒で作動する。 | kind=decoy thr=16 fuse=2.2 rad=8.9 dur=24 2x1 kg=0.36 cast
    cs_cast_00k | 水先の閃光筒 | 水閃光筒 | cs_cast.29 #667776 #e5ae59 *eye | 2950 | 3 | 三つの島で持ち回りで作る。素早く打ち出して一瞬の光で目をくらます。3.5秒で作動する。 | kind=flash thr=13 fuse=3.5 rad=6.8 dur=2.2 2x1 kg=0.55 cast
    cs_cast_00l | 砂時計の合図筒 | 砂合図筒 | cs_cast.5 #7c5853 #eae5ba *bird | 1500 | 2 | 出荷の日に大雨が降った。素早く打ち出して辺りを照らす。2.7秒で作動する。 | kind=flare thr=16 fuse=2.7 rad=4.9 dur=36 2x1 kg=0.45 cast
    cs_cast_00m | 検潮の煙打ち | 検煙打ち | cs_cast.11 #657348 #a5d4ad *sun | 4400 | 3 | 油紙に包んで船で送る。素早く打ち出して視界を煙で覆う。0.6秒で作動する。 | kind=smoke thr=15 fuse=0.6 rad=5.9 dur=12 2x1 kg=0.59 cast
    cs_cast_00n | 検潮の音寄せ筒 | 検音寄せ | cs_cast.22 #967f64 #79bdf1 *sun | 560 | 1 | 油紙に包んで船で送る。素早く打ち出して音を立てて敵を誘う。3.4秒で作動する。 | kind=decoy thr=17 fuse=3.4 rad=2.7 dur=31 2x1 kg=0.35 cast
    cs_cast_00o | 浜影の閃光筒 | 浜閃光筒 | cs_cast.28 #497264 #79bdf1 *bolt | 1400 | 2 | 船台の職人が選んだ。素早く打ち出して一瞬の光で目をくらます。3.1秒で作動する。 | kind=flash thr=16 fuse=3.1 rad=2.9 dur=3 2x1 kg=0.69 cast
    cs_cast_00p | 雲間の合図筒 | 雲合図筒 | cs_cast.2 #406498 #d9d5fe *star4 | 590 | 1 | その昔、灯台行きの船に積まれた。素早く打ち出して辺りを照らす。2.6秒で作動する。 | kind=flare thr=14 fuse=2.6 rad=3.2 dur=22 2x1 kg=0.75 cast
    cs_cast_00q | 水車の煙打ち | 水煙打ち | cs_cast.13 #5a704e #79bdf1 *quarter | 2000 | 2 | 届け先の名だけ塩で消えた。素早く打ち出して視界を煙で覆う。3秒で作動する。 | kind=smoke thr=16 fuse=3 rad=4.6 dur=12 2x1 kg=0.42 cast
    cs_cast_00r | 灰島の音寄せ筒 | 灰音寄せ | cs_cast.16 #935632 #96d0d4 *snow | 3750 | 3 | 木箱の内側に届け先の地図がある。素早く打ち出して音を立てて敵を誘う。1.3秒で作動する。 | kind=decoy thr=17 fuse=1.3 rad=7.6 dur=38 2x1 kg=0.38 cast
    cs_cast_00s | 油桟橋の閃光筒 | 油閃光筒 | cs_cast.28 #5b7374 #d4e9f7 *star4 | 5500 | 3 | 月に一便の小船で届く。素早く打ち出して一瞬の光で目をくらます。0.9秒で作動する。 | kind=flash thr=15 fuse=0.9 rad=5.5 dur=4.4 2x1 kg=0.36 cast
    cs_cast_00t | 沖針の合図筒 | 沖合図筒 | cs_cast.7 #655446 #e5ae59 *star | 650 | 1 | 見本市でひときわ目を引いた。素早く打ち出して辺りを照らす。1.2秒で作動する。 | kind=flare thr=18 fuse=1.2 rad=3.2 dur=12 2x1 kg=0.77 cast
    cs_cast_00u | 丸石の煙打ち | 丸煙打ち | cs_cast.14 #4d7569 #a5d4ad *star | 3100 | 3 | 一年越しに注文主へ届いた。素早く打ち出して視界を煙で覆う。1.1秒で作動する。 | kind=smoke thr=13 fuse=1.1 rad=4.7 dur=18 2x1 kg=0.67 cast
    cs_cast_00v | 西堤の音寄せ筒 | 西音寄せ | cs_cast.23 #406498 #eae5ba *dot | 2350 | 2 | 船具屋の棚に長く置かれていた。素早く打ち出して音を立てて敵を誘う。2.6秒で作動する。 | kind=decoy thr=18 fuse=2.6 rad=9.5 dur=14 2x1 kg=0.42 cast
    cs_cast_00w | 網倉の閃光筒 | 網閃光筒 | cs_cast.30 #5a704e #eae5ba *helm | 7400 | 4 | 港の倉で整備した。素早く打ち出して一瞬の光で目をくらます。3.5秒で作動する。 | kind=flash thr=18 fuse=3.5 rad=6.8 dur=5.5 2x1 kg=0.54 cast
    cs_cast_00x | 千鳥の合図筒 | 千合図筒 | cs_cast.6 #60738a #94cbc3 *key | 1100 | 2 | 時化で遅れていた荷の一つ。素早く打ち出して辺りを照らす。1.1秒で作動する。 | kind=flare thr=18 fuse=1.1 rad=4.1 dur=18 2x1 kg=0.43 cast
    cs_cast_00y | 夜波の煙打ち | 夜煙打ち | cs_cast.13 #9c5549 #94cbc3 *crab | 2600 | 2 | 桟橋の朝市に並ぶ品。素早く打ち出して視界を煙で覆う。1.9秒で作動する。 | kind=smoke thr=13 fuse=1.9 rad=4.9 dur=15 2x1 kg=0.85 cast
    cs_cast_00z | 底引きの音寄せ筒 | 底音寄せ | cs_cast.20 #425262 #d4e9f7 *crown | 960 | 1 | 渡りの船が浜へ残した。素早く打ち出して音を立てて敵を誘う。3.5秒で作動する。 | kind=decoy thr=16 fuse=3.5 rad=5.9 dur=14 2x1 kg=0.53 cast
    cs_cast_010 | 朝凪の閃光筒 | 朝閃光筒 | cs_cast.26 #935632 #f59465 *fish | 2050 | 2 | 潮が引いた時だけ開く工房から来た。素早く打ち出して一瞬の光で目をくらます。3.3秒で作動する。 | kind=flash thr=16 fuse=3.3 rad=3.1 dur=4.8 2x1 kg=0.84 cast
    cs_cast_011 | 西堤の合図筒 | 西合図筒 | cs_cast.5 #835245 #e5ae59 *dot | 890 | 1 | 船具屋の棚に長く置かれていた。素早く打ち出して辺りを照らす。2.1秒で作動する。 | kind=flare thr=13 fuse=2.1 rad=4.8 dur=19 2x1 kg=0.6 cast
    cs_cast_012 | 鯨骨の煙打ち | 鯨煙打ち | cs_cast.15 #465c67 #a5d4ad *flower | 2150 | 2 | 大橋の下の売店が取り寄せた。素早く打ち出して視界を煙で覆う。0.6秒で作動する。 | kind=smoke thr=18 fuse=0.6 rad=2.9 dur=15 2x1 kg=0.35 cast
    cs_cast_013 | 砂舟の音寄せ筒 | 砂音寄せ | cs_cast.19 #7c5853 #79bdf1 *crane | 1650 | 2 | 倉の床板の下から出てきた。素早く打ち出して音を立てて敵を誘う。1.2秒で作動する。 | kind=decoy thr=18 fuse=1.2 rad=4 dur=36 2x1 kg=0.82 cast
    cs_cast_014 | 港外の閃光筒 | 港閃光筒 | cs_cast.27 #477476 #94cbc3 *sun | 5000 | 3 | 川を下って浜へ届く。素早く打ち出して一瞬の光で目をくらます。2秒で作動する。 | kind=flash thr=16 fuse=2 rad=6.4 dur=2.8 2x1 kg=0.85 cast
    cs_cast_015 | 検潮の合図筒 | 検合図筒 | cs_cast.3 #596985 #f59465 *sun | 1100 | 2 | 油紙に包んで船で送る。素早く打ち出して辺りを照らす。0.6秒で作動する。 | kind=flare thr=17 fuse=0.6 rad=2.7 dur=33 2x1 kg=0.84 cast
    cs_cast_016 | 雲間の煙打ち | 雲煙打ち | cs_cast.8 #667776 #fae59f *star4 | 10300 | 4 | その昔、灯台行きの船に積まれた。素早く打ち出して視界を煙で覆う。0.9秒で作動する。 | kind=smoke thr=16 fuse=0.9 rad=6.8 dur=33 2x1 kg=0.79 cast
  `),
];
