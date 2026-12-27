// 沿岸市 — 1011 items. See docs/CATALOG.md for columns and coast-specific fields.
import { coastTable } from '../coastrow.js';

export default [
  ...coastTable('part', `
    cs_tac_001 | 底引きのすそ広金具 | 底す金具 | cs_tac.12 #88764a #fae59f *crown | 3000 | 2 | 渡りの船が浜へ残した。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.07 rel=12 han=11 acc=-7 mount
    cs_tac_002 | 舟番の高台金具 | 舟高金具 | cs_tac.19 #7e7261 #c1e4be *snow | 1100 | 1 | 夜番の腰袋に収まっていた。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.15 rel=13 stl=12 rld=6 han=-11 acc=-10 mount
    cs_tac_003 | 雨宿りの小型金具 | 雨小金具 | cs_tac.22 #425262 #94cbc3 *bolt | 1700 | 2 | 入江の奥の工場で作られる。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.23 stl=12 mov=5 rel=-8 mount
    cs_tac_004 | 検潮の二階金具 | 検二金具 | cs_tac.48 #657348 #eb886b *sun | 2350 | 2 | 油紙に包んで船で送る。光点で狙う。撃った時の跳ねが浅いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.13 mov=7 rec=-12 acc=5 stl=-8 han=-12 laser=1 mount
    cs_tac_005 | 潮待ちの斜め金具 | 潮斜金具 | cs_tac.0 #6a7180 #fae59f *crab | 1950 | 2 | 桟橋で拾った品書きにも載っていた。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.22 mov=11 stl=8 han=7 rel=-8 rec=7 mount
    cs_tac_006 | 塩樽の平台金具 | 塩平金具 | cs_tac.24 #6a7180 #fca34e *maple | 5400 | 3 | 長旅の末に浜へ届いた。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.11 rel=16 stl=12 acc=-8 mount
    cs_tac_007 | 黒瀬の段付き金具 | 黒段金具 | cs_tac.13 #997050 #eae5ba *paw | 6800 | 3 | 浮き桟橋の定番品。撃った時の跳ねが浅いが、不調が出やすい。 | slot=tac fits=long kg=0.24 han=8 rec=-11 acc=5 rel=-9 mount
    cs_tac_008 | 岬風の細身金具 | 岬細金具 | cs_tac.57 #967f64 #96d0d4 *leaf | 3200 | 2 | 船の整備帳に受領の印がある。光点で狙う。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.21 han=13 mov=7 acc=-8 laser=1 mount
    cs_tac_009 | 残月の中空金具 | 残中金具 | cs_tac.29 #417573 #eb886b *hex | 960 | 1 | 出港前の船へ運ぶはずの品。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.21 rel=13 rec=-8 acc=-9 han=-5 mount
    cs_tac_00a | 砂舟の帯留め金具 | 砂帯金具 | cs_tac.19 #7c5853 #79bdf1 *crane | 2150 | 2 | 倉の床板の下から出てきた。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.21 rel=10 rld=8 mov=8 stl=-15 mount
    cs_tac_00b | 織潮の片持ち金具 | 織片金具 | cs_tac.17 #88764a #d9d5fe *gear | 6500 | 3 | 古い作業日誌の図案を起こした。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=hand kg=0.26 mov=12 acc=8 rel=-5 mount
    cs_tac_00c | 網倉の小型金具 | 網小金具 | cs_tac.59 #596985 #a5d4ad *helm | 16600 | 4 | 港の倉で整備した。光点で狙う。装填が速いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.11 rld=13 rec=-10 rel=5 mov=-7 laser=1 mount
    cs_tac_00d | 朝凪の肉抜き金具 | 朝肉金具 | cs_tac.5 #6e627d #f59465 *fish | 2500 | 2 | 潮が引いた時だけ開く工房から来た。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 rld=13 han=14 stl=12 mov=-9 rec=13 mount
    cs_tac_00e | 夜波の滑り止め金具 | 夜滑金具 | cs_tac.10 #546567 #e9ce88 *crab | 680 | 1 | 桟橋の朝市に並ぶ品。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.06 stl=12 rel=9 rld=11 rec=13 acc=-9 mount
    cs_tac_00f | 千鳥の細身金具 | 千細金具 | cs_tac.4 #353b45 #d4e9f7 *key | 7800 | 3 | 時化で遅れていた荷の一つ。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.15 mov=15 han=11 rld=-8 mount
    cs_tac_00g | 沖針の斜め金具 | 沖斜金具 | cs_tac.24 #655446 #a5d4ad *star | 59500 | 5 | 見本市でひときわ目を引いた。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.19 han=16 rel=9 acc=13 stl=-8 mount
    cs_tac_00h | 白湾の滑り止め金具 | 白滑金具 | cs_tac.30 #465c67 #eb886b *helm | 25300 | 4 | 故障した船の荷から回収した。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.16 stl=18 rel=7 rld=11 han=-8 mount
    cs_tac_00i | 舟渡しの横溝金具 | 舟横金具 | cs_tac.23 #935632 #e5ae59 *gear | 44300 | 5 | 海辺で働く人に先に回された。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.08 rel=13 stl=16 rld=11 han=-8 mount
    cs_tac_00j | 水車の高台金具 | 水高金具 | cs_tac.1 #425262 #79bdf1 *quarter | 550 | 1 | 届け先の名だけ塩で消えた。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.09 han=16 rld=7 rel=-7 mov=-12 mount
    cs_tac_00k | 南岸の折り返し金具 | 南折金具 | cs_tac.27 #88764a #96d0d4 *cat | 3100 | 2 | 荷札には入港の印が二つ。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.05 han=11 mov=8 rld=-6 mount
    cs_tac_00l | 藻浜の縦溝金具 | 藻縦金具 | cs_tac.23 #417573 #fae59f *leaf | 510 | 1 | 渡し舟で島から届く。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.16 rel=10 mov=10 rld=10 acc=-10 rec=13 mount
    cs_tac_00m | 藻浜の石畳金具 | 藻石金具 | cs_tac.15 #546551 #fca34e *leaf | 600 | 1 | 渡し舟で島から届く。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=long kg=0.1 rel=14 stl=8 rld=6 han=-12 mov=-11 mount
    cs_tac_00n | 東浜の格子金具 | 東格金具 | cs_tac.8 #655446 #fae59f *ring | 5700 | 3 | 沖合の船団から届いた。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.21 rld=15 rel=12 acc=7 rec=5 han=-11 mount
    cs_tac_00o | 渡り瀬の舟底金具 | 渡舟金具 | cs_tac.2 #6e627d #79bdf1 *flower | 6400 | 3 | 箱に出荷の日だけを打った。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.22 mov=11 rec=-10 stl=-6 mount
    cs_tac_00p | 東浜の滑り止め金具 | 東滑金具 | cs_tac.15 #5b7374 #d4e9f7 *ring | 2450 | 2 | 沖合の船団から届いた。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.15 stl=13 mov=5 acc=5 rec=10 mount
    cs_tac_00q | 明け浜の角脚金具 | 明角金具 | cs_tac.24 #6e627d #c1e4be *tri | 5700 | 3 | 船から船へと渡り歩いた。肩への響きが小さいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.2 rel=12 rec=-14 han=-11 mount
    cs_tac_00r | 水鏡の段付き金具 | 水段金具 | cs_tac.20 #887158 #82d3d5 *ship | 7600 | 3 | 北向きの工房で一つずつ仕上げる。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.26 rel=16 mov=9 acc=-5 mount
    cs_tac_00s | 水先のすそ広金具 | 水す金具 | cs_tac.20 #406498 #e5ae59 *eye | 420 | 1 | 三つの島で持ち回りで作る。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.24 rel=11 acc=7 rec=8 mov=-8 mount
    cs_tac_00t | 銀笛のすそ広金具 | 銀す金具 | cs_tac.8 #5b7374 #f59465 *wave | 4800 | 3 | あの夜、波止場に残された一品。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=hand kg=0.13 rld=11 han=11 rel=-5 mount
    cs_tac_00u | 千鳥の横溝金具 | 千横金具 | cs_tac.28 #497264 #e9ce88 *key | 2450 | 2 | 時化で遅れていた荷の一つ。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.04 rld=18 stl=10 han=-15 mount
    cs_tac_00v | 鯨骨の二股金具 | 鯨二金具 | cs_tac.47 #477476 #e9ce88 *flower | 5700 | 3 | 大橋の下の売店が取り寄せた。光点で狙う。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.07 stl=15 rel=14 rld=-14 laser=1 mount
    cs_tac_00w | 銀笛の伸び脚金具 | 銀伸金具 | cs_tac.0 #5b7374 #f59465 *wave | 5300 | 3 | あの夜、波止場に残された一品。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.14 han=16 stl=10 rld=5 rec=11 mount
    cs_tac_00x | 塩樽の丸窓金具 | 塩丸金具 | cs_tac.25 #887158 #c1e4be *maple | 660 | 1 | 長旅の末に浜へ届いた。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.12 han=14 acc=13 mov=-13 rld=-12 mount
    cs_tac_00y | 朝凪の板重ね金具 | 朝板金具 | cs_tac.30 #967f64 #eae5ba *fish | 1750 | 2 | 潮が引いた時だけ開く工房から来た。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.08 han=11 mov=9 stl=-11 mount
    cs_tac_00z | 水鏡の縦溝金具 | 水縦金具 | cs_tac.49 #346b77 #eae5ba *ship | 4000 | 3 | 北向きの工房で一つずつ仕上げる。光点で狙う。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.06 stl=14 rld=14 han=8 rel=-12 acc=-9 laser=1 mount
    cs_tac_010 | 沖針の台座金具 | 沖台金具 | cs_tac.6 #887158 #a5d4ad *star | 610 | 1 | 見本市でひときわ目を引いた。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.15 mov=9 stl=9 han=10 acc=-9 rel=-15 mount
    cs_tac_011 | 丸石の伸び脚金具 | 丸伸金具 | cs_tac.15 #685b65 #e9ce88 *star | 7700 | 3 | 一年越しに注文主へ届いた。肩への響きが小さいが、装填に時間がかかる。 | slot=tac fits=long kg=0.12 mov=9 rel=10 rec=-11 rld=-14 mount
    cs_tac_012 | 霧明けの肉抜き金具 | 霧肉金具 | cs_tac.11 #465c67 #deadaf *moon | 1500 | 2 | 橋のたもとの工員が分けてくれた。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.04 rld=7 han=6 mov=11 rec=13 mount
    cs_tac_013 | 鯨骨の舟底金具 | 鯨舟金具 | cs_tac.32 #465c67 #eb886b *flower | 650 | 1 | 大橋の下の売店が取り寄せた。光点で狙う。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.13 mov=13 rec=-6 han=5 stl=-9 acc=-14 laser=1 mount
    cs_tac_014 | 水先の伸び脚金具 | 水伸金具 | cs_tac.30 #a98557 #e5ae59 *eye | 550 | 1 | 三つの島で持ち回りで作る。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 han=13 rel=5 acc=-12 mount
    cs_tac_015 | 岩戸の穴あき金具 | 岩穴金具 | cs_tac.31 #6d7b92 #eae5ba *mount | 1250 | 1 | 海霧の切れ間を縫って運び込んだ。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.16 han=11 stl=5 mov=-7 mount
    cs_tac_016 | 織潮の滑り止め金具 | 織滑金具 | cs_tac.30 #997050 #e5ae59 *gear | 2250 | 2 | 古い作業日誌の図案を起こした。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.11 han=14 rec=-11 rel=-8 mov=-7 mount
    cs_tac_017 | 沖針の低床金具 | 沖低金具 | cs_tac.27 #346b77 #eae5ba *star | 480 | 1 | 見本市でひときわ目を引いた。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 stl=12 rec=-12 acc=-12 han=-10 mount
    cs_tac_018 | 水脈の三角座金具 | 水三金具 | cs_tac.14 #477392 #fae59f *crane | 12200 | 4 | 新しい包み紙の端に潮の跡。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.08 rld=13 acc=15 stl=16 mov=-12 rec=9 mount
    cs_tac_019 | 鯨骨の横溝金具 | 鯨横金具 | cs_tac.23 #9c5549 #a5d4ad *flower | 5900 | 3 | 大橋の下の売店が取り寄せた。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.14 rld=9 rec=-5 mov=11 stl=-9 mount
    cs_tac_01a | 雨宿りの格子金具 | 雨格金具 | cs_tac.13 #417573 #d4e9f7 *bolt | 320 | 1 | 入江の奥の工場で作られる。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.07 rld=15 han=11 rec=15 mov=-8 mount
    cs_tac_01b | 渡り瀬のすそ広金具 | 渡す金具 | cs_tac.12 #5a704e #eae5ba *flower | 36300 | 5 | 箱に出荷の日だけを打った。狙った点に集まるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.11 rel=11 acc=13 han=10 stl=-7 mount
    cs_tac_01c | 渡り瀬の二股金具 | 渡二金具 | cs_tac.17 #967f64 #eae5ba *flower | 350 | 1 | 箱に出荷の日だけを打った。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.07 mov=8 rel=5 rec=-6 acc=-10 rld=-9 mount
    cs_tac_01d | 残月の二階金具 | 残二金具 | cs_tac.21 #935632 #94cbc3 *hex | 7300 | 3 | 出港前の船へ運ぶはずの品。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 rel=11 rld=12 rec=-13 acc=-15 mount
    cs_tac_01e | 名残浦の低床金具 | 名低金具 | cs_tac.3 #6a7180 #96d0d4 *bird | 450 | 1 | 海沿いの作業場で仕上げた。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.23 stl=7 rec=-5 han=-12 mount
    cs_tac_01f | 銀笛の格子金具 | 銀格金具 | cs_tac.28 #927053 #e5ae59 *wave | 320 | 1 | あの夜、波止場に残された一品。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 stl=10 rld=5 acc=5 han=-12 rec=9 mount
    cs_tac_01g | 夕映の段付き金具 | 夕段金具 | cs_tac.14 #88764a #c1e4be *note | 1250 | 1 | 引き揚げ船の整備班に好まれた。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.09 rel=12 stl=5 rld=-9 mount
    cs_tac_01h | 麦舟の二階金具 | 麦二金具 | cs_tac.14 #353b45 #f59465 *eye | 990 | 1 | 港の決める検査を通った品。撃った時の跳ねが浅いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.25 rel=9 rec=-12 mov=-10 han=-6 mount
    cs_tac_01i | 灰島の二階金具 | 灰二金具 | cs_tac.30 #935632 #d9d5fe *snow | 17000 | 4 | 木箱の内側に届け先の地図がある。まとまりが良いが、不調が出やすい。 | slot=tac fits=long kg=0.06 rld=13 acc=17 rel=-9 mount
    cs_tac_01j | 灰島の低床金具 | 灰低金具 | cs_tac.3 #657348 #d9d5fe *snow | 5500 | 3 | 木箱の内側に届け先の地図がある。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=long kg=0.09 rld=11 rel=15 han=9 mov=-6 rec=8 mount
    cs_tac_01k | 明け浜の穴あき金具 | 明穴金具 | cs_tac.2 #6e627d #fae59f *tri | 19500 | 4 | 船から船へと渡り歩いた。装填が速いが、不調が出やすい。 | slot=tac fits=hand kg=0.12 rld=18 acc=13 rel=-8 mount
    cs_tac_01l | 千鳥の二階金具 | 千二金具 | cs_tac.2 #353b45 #deadaf *key | 2250 | 2 | 時化で遅れていた荷の一つ。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.16 han=16 rld=10 mov=8 rel=-7 rec=13 mount
    cs_tac_01m | 底引きの折り返し金具 | 底折金具 | cs_tac.54 #88764a #fae59f *crown | 4350 | 3 | 渡りの船が浜へ残した。光点で狙う。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.07 mov=12 rec=-7 stl=-9 laser=1 mount
    cs_tac_01n | 舟渡しの二股金具 | 舟二金具 | cs_tac.6 #5a704e #f59465 *gear | 4550 | 3 | 海辺で働く人に先に回された。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.07 han=14 mov=10 acc=-7 mount
    cs_tac_01o | 長浜の帯留め金具 | 長帯金具 | cs_tac.15 #546567 #fca34e *maple | 580 | 1 | 係留索の切れ端で包んであった。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 rld=11 mov=11 stl=12 acc=-14 rec=12 mount
    cs_tac_01p | 藻浜の三角座金具 | 藻三金具 | cs_tac.0 #546551 #d9d5fe *leaf | 590 | 1 | 渡し舟で島から届く。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.13 mov=11 rec=-11 rel=-12 stl=-11 mount
    cs_tac_01q | 名残浦の段付き金具 | 名段金具 | cs_tac.58 #887158 #d9d5fe *bird | 1600 | 2 | 海沿いの作業場で仕上げた。光点で狙う。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.23 mov=14 rld=6 acc=-12 laser=1 mount
    cs_tac_01r | 東浜の片持ち金具 | 東片金具 | cs_tac.14 #4d7569 #c1e4be *ring | 480 | 1 | 沖合の船団から届いた。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.22 han=16 stl=10 rld=10 mov=-15 rec=14 mount
    cs_tac_01s | 貝殻の三角座金具 | 貝三金具 | cs_tac.0 #4d7569 #94cbc3 *tower | 16700 | 4 | 積み荷には目印の白い糸が結ばれる。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 han=18 rel=14 rec=-6 acc=-11 mount
    cs_tac_01t | 深瀬の片持ち金具 | 深片金具 | cs_tac.22 #346b77 #82d3d5 *anchor | 2000 | 2 | 油染みの荷札が古さを語る。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.05 mov=11 stl=11 rec=10 mount
    cs_tac_01u | 灰島の中空金具 | 灰中金具 | cs_tac.53 #596985 #d9d5fe *snow | 10000 | 3 | 木箱の内側に届け先の地図がある。光点で狙う。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.14 stl=14 han=7 rec=-12 acc=-14 laser=1 mount
    cs_tac_01v | 鯨骨の二枚足金具 | 鯨二金具 | cs_tac.20 #477476 #a5d4ad *flower | 2300 | 2 | 大橋の下の売店が取り寄せた。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.23 stl=9 han=12 mov=-8 mount
    cs_tac_01w | 鯨骨の折り返し金具 | 鯨折金具 | cs_tac.12 #465c67 #79bdf1 *flower | 370 | 1 | 大橋の下の売店が取り寄せた。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.15 mov=7 rel=10 rld=-9 acc=-7 mount
    cs_tac_01x | 雲間の高台金具 | 雲高金具 | cs_tac.4 #406498 #c1e4be *star4 | 670 | 1 | その昔、灯台行きの船に積まれた。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.18 rld=17 stl=11 rec=12 han=-9 mount
    cs_tac_01y | 片帆の低床金具 | 片低金具 | cs_tac.1 #784b43 #e5ae59 *flame | 1100 | 1 | 船の道具部屋で手入れされていた。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.24 rld=18 mov=7 rec=15 mount
    cs_tac_01z | 残月の斜め金具 | 残斜金具 | cs_tac.9 #657348 #eb886b *hex | 630 | 1 | 出港前の船へ運ぶはずの品。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.17 mov=7 rec=-7 rel=5 acc=-8 han=-8 mount
    cs_tac_020 | 油桟橋の石畳金具 | 油石金具 | cs_tac.27 #4d7569 #deadaf *star4 | 730 | 1 | 月に一便の小船で届く。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.05 rld=12 acc=5 mov=-12 mount
    cs_tac_021 | 浜影の低床金具 | 浜低金具 | cs_tac.19 #60738a #a5d4ad *bolt | 1650 | 2 | 船台の職人が選んだ。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.06 stl=8 rld=9 han=-7 mount
    cs_tac_022 | 小舟の穴あき金具 | 小穴金具 | cs_tac.19 #60738a #d4e9f7 *crown | 3150 | 2 | 波打ち際の小さな店で売る。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.24 rel=18 acc=7 han=9 mov=-8 rec=10 mount
    cs_tac_023 | 潮輪の鉄橋金具 | 潮鉄金具 | cs_tac.19 #a98557 #c1e4be *cat | 4150 | 3 | 船頭が代金の代わりに置いていった。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.11 stl=16 acc=13 mov=-5 han=-11 mount
    cs_tac_024 | 東浜の低床金具 | 東低金具 | cs_tac.4 #4d7569 #fae59f *ring | 350 | 1 | 沖合の船団から届いた。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.16 rld=14 rel=6 stl=-10 acc=-8 mount
    cs_tac_025 | 岩戸の片持ち金具 | 岩片金具 | cs_tac.4 #6d7b92 #82d3d5 *mount | 1300 | 1 | 海霧の切れ間を縫って運び込んだ。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.06 stl=13 rel=10 mov=-13 mount
    cs_tac_026 | 緑湾の二階金具 | 緑二金具 | cs_tac.25 #546567 #fca34e *anchor | 8700 | 3 | 倉持ちの船主の特注品。撃った時の跳ねが浅いが、照準が戻りにくい。 | slot=tac fits=long kg=0.25 rel=11 rec=-15 acc=9 stl=-13 han=-7 mount
    cs_tac_027 | 舟渡しの縦溝金具 | 舟縦金具 | cs_tac.17 #417573 #e5ae59 *gear | 2250 | 2 | 海辺で働く人に先に回された。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.11 mov=16 han=12 acc=-6 rel=-11 mount
    cs_tac_028 | 渡り瀬の折り返し金具 | 渡折金具 | cs_tac.24 #6e627d #f59465 *flower | 380 | 1 | 箱に出荷の日だけを打った。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.23 mov=14 rld=6 han=-14 rec=6 mount
    cs_tac_029 | 岬風の丸窓金具 | 岬丸金具 | cs_tac.17 #935632 #e5ae59 *leaf | 1150 | 1 | 船の整備帳に受領の印がある。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.09 rel=9 acc=13 rec=8 rld=-8 mount
    cs_tac_02a | 潮待ちの高台金具 | 潮高金具 | cs_tac.28 #4d7569 #fae59f *crab | 1450 | 1 | 桟橋で拾った品書きにも載っていた。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.1 han=12 acc=7 stl=-12 mount
    cs_tac_02b | 灰島の伸び脚金具 | 灰伸金具 | cs_tac.16 #967f64 #d9d5fe *snow | 1550 | 2 | 木箱の内側に届け先の地図がある。動作が安定するが、照準が戻りにくい。 | slot=tac fits=hand kg=0.05 rel=10 rec=-7 stl=-9 mount
    cs_tac_02c | 沖針の板重ね金具 | 沖板金具 | cs_tac.5 #6a7180 #f59465 *star | 6300 | 3 | 見本市でひときわ目を引いた。まとまりが良いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.12 han=11 stl=5 acc=13 rec=11 mount
    cs_tac_02d | 検潮の細身金具 | 検細金具 | cs_tac.41 #5a704e #f59465 *sun | 14500 | 4 | 油紙に包んで船で送る。光点で狙う。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.26 rel=15 mov=9 acc=5 stl=-10 laser=1 mount
    cs_tac_02e | 残月の肉抜き金具 | 残肉金具 | cs_tac.21 #657348 #94cbc3 *hex | 1250 | 1 | 出港前の船へ運ぶはずの品。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.12 mov=11 stl=7 han=11 acc=-13 rld=-6 mount
    cs_tac_02f | 水先の鉄橋金具 | 水鉄金具 | cs_tac.30 #667776 #96d0d4 *eye | 1550 | 2 | 三つの島で持ち回りで作る。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.22 stl=12 rld=9 rel=6 acc=-14 mount
    cs_tac_02g | 浜影の二階金具 | 浜二金具 | cs_tac.2 #717667 #e9ce88 *bolt | 370 | 1 | 船台の職人が選んだ。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.06 stl=8 rld=9 acc=8 rel=-10 mov=-15 mount
    cs_tac_02h | 潮待ちの段付き金具 | 潮段金具 | cs_tac.43 #6a7180 #deadaf *crab | 10800 | 4 | 桟橋で拾った品書きにも載っていた。光点で狙う。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=hand kg=0.12 mov=14 han=14 rel=-11 laser=1 mount
    cs_tac_02i | 渡り瀬の台座金具 | 渡台金具 | cs_tac.2 #5a704e #79bdf1 *flower | 17500 | 4 | 箱に出荷の日だけを打った。肩への響きが小さいが、不調が出やすい。 | slot=tac fits=long kg=0.1 han=12 rec=-17 rel=-8 mount
    cs_tac_02j | 雨宿りのすそ広金具 | 雨す金具 | cs_tac.18 #425262 #e9ce88 *bolt | 74400 | 5 | 入江の奥の工場で作られる。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.19 rel=18 rld=11 mov=11 stl=-6 mount
    cs_tac_02k | 灰島の折り返し金具 | 灰折金具 | cs_tac.30 #657348 #d9d5fe *snow | 1050 | 1 | 灰島製。照準がすっと戻る。まとまりが良いが、不調が出やすい。 | slot=tac fits=hand kg=0.2 stl=10 acc=15 rel=-6 rec=13 mount
    cs_tac_02l | 麦舟の板重ね金具 | 麦板金具 | cs_tac.39 #497264 #f59465 *eye | 2100 | 2 | 港の決める検査を通った品。光点で狙う。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.24 stl=10 rld=12 mov=-12 laser=1 mount
    cs_tac_02m | 網倉の帯留め金具 | 網帯金具 | cs_tac.9 #935632 #a5d4ad *helm | 2850 | 2 | 港の倉で整備した。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 rld=12 stl=12 acc=-8 mount
    cs_tac_02n | 夕貝の舟底金具 | 夕舟金具 | cs_tac.16 #887158 #c1e4be *moon | 4800 | 3 | 夜市にだけ荷を出す職人の品。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.2 rel=11 han=14 mov=-7 mount
    cs_tac_02o | 港外の中空金具 | 港中金具 | cs_tac.20 #477476 #d4e9f7 *sun | 1350 | 1 | 川を下って浜へ届く。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.2 han=14 rld=7 mov=-11 mount
    cs_tac_02p | 明け浜の台座金具 | 明台金具 | cs_tac.9 #596985 #96d0d4 *tri | 3550 | 2 | 船から船へと渡り歩いた。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.22 rld=18 rec=-12 rel=13 acc=-14 han=-13 mount
    cs_tac_02q | 舟渡しの平台金具 | 舟平金具 | cs_tac.28 #5a704e #f59465 *gear | 6000 | 3 | 海辺で働く人に先に回された。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.25 han=13 mov=9 rel=6 rld=-11 mount
    cs_tac_02r | 灰島の台座金具 | 灰台金具 | cs_tac.16 #657348 #e5ae59 *snow | 4400 | 3 | 木箱の内側に届け先の地図がある。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.25 rel=11 rld=13 rec=6 mount
    cs_tac_02s | 黒瀬の高台金具 | 黒高金具 | cs_tac.0 #717667 #eae5ba *paw | 1250 | 1 | 浮き桟橋の定番品。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.11 han=8 rld=9 stl=5 acc=-7 rel=-5 mount
    cs_tac_02t | 夕貝の台座金具 | 夕台金具 | cs_tac.11 #6a7180 #96d0d4 *moon | 5500 | 3 | 夜市にだけ荷を出す職人の品。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.26 rld=14 rel=13 han=-9 mount
    cs_tac_02u | 港外の肉抜き金具 | 港肉金具 | cs_tac.17 #9c5549 #79bdf1 *sun | 490 | 1 | 川を下って浜へ届く。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.17 han=10 mov=5 rec=11 mount
    cs_tac_02v | 岩戸の二股金具 | 岩二金具 | cs_tac.24 #6d7b92 #82d3d5 *mount | 4350 | 3 | 海霧の切れ間を縫って運び込んだ。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 han=12 mov=7 acc=8 stl=-9 rld=-5 mount
    cs_tac_02w | 西堤の台座金具 | 西台金具 | cs_tac.9 #835245 #f59465 *dot | 320 | 1 | 船具屋の棚に長く置かれていた。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=hand kg=0.16 mov=15 rld=10 acc=-12 rel=-13 mount
    cs_tac_02x | 緑湾の横溝金具 | 緑横金具 | cs_tac.2 #546567 #fae59f *anchor | 540 | 1 | 倉持ちの船主の特注品。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.23 rel=16 stl=11 rld=6 han=-14 rec=13 mount
    cs_tac_02y | 小舟の丸窓金具 | 小丸金具 | cs_tac.24 #497264 #eb886b *crown | 560 | 1 | 波打ち際の小さな店で売る。まとまりが良いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.11 rld=10 acc=11 rel=-6 rec=12 mount
    cs_tac_02z | 漁り火の三角座金具 | 漁三金具 | cs_tac.14 #6a7180 #eae5ba *arrow | 16800 | 4 | 埠頭の修理会に出た品。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.19 rld=10 stl=10 acc=9 han=-6 mount
    cs_tac_030 | 藻浜のすそ広金具 | 藻す金具 | cs_tac.28 #546551 #c1e4be *leaf | 1350 | 1 | 渡し舟で島から届く。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.26 mov=10 rel=9 rec=-5 stl=-7 rld=-11 mount
    cs_tac_031 | 織潮の石畳金具 | 織石金具 | cs_tac.7 #546551 #c1e4be *gear | 2850 | 2 | 古い作業日誌の図案を起こした。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.23 han=17 acc=7 mov=-11 mount
    cs_tac_032 | 潮輪の片持ち金具 | 潮片金具 | cs_tac.1 #a98557 #d9d5fe *cat | 660 | 1 | 船頭が代金の代わりに置いていった。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.07 stl=14 rld=5 han=-7 mov=-7 mount
    cs_tac_033 | 緑湾の中空金具 | 緑中金具 | cs_tac.0 #465c67 #d9d5fe *anchor | 1250 | 1 | 倉持ちの船主の特注品。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.04 han=12 rld=7 mov=6 rec=14 mount
    cs_tac_034 | 長浜の肉抜き金具 | 長肉金具 | cs_tac.55 #465c67 #94cbc3 *maple | 1950 | 2 | 係留索の切れ端で包んであった。光点で狙う。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.07 mov=10 rec=-7 han=6 rld=-5 stl=-13 laser=1 mount
    cs_tac_035 | 麦舟の伸び脚金具 | 麦伸金具 | cs_tac.16 #784b43 #79bdf1 *eye | 1800 | 2 | 港の決める検査を通った品。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.05 stl=18 rel=10 acc=-14 mount
    cs_tac_036 | 底引きの丸窓金具 | 底丸金具 | cs_tac.12 #997050 #94cbc3 *crown | 2150 | 2 | 渡りの船が浜へ残した。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.16 han=15 rec=-10 mov=-6 stl=-9 mount
    cs_tac_037 | 底引きの横溝金具 | 底横金具 | cs_tac.20 #997050 #deadaf *crown | 9000 | 3 | 渡りの船が浜へ残した。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.14 stl=18 rld=12 rel=-9 mount
    cs_tac_038 | 夕貝の斜め金具 | 夕斜金具 | cs_tac.36 #6a7180 #c1e4be *moon | 2950 | 2 | 夜市にだけ荷を出す職人の品。光点で狙う。動作が安定するが、照準が戻りにくい。 | slot=tac fits=hand kg=0.1 rel=13 rld=6 stl=-8 laser=1 mount
    cs_tac_039 | 丸石の帯留め金具 | 丸帯金具 | cs_tac.15 #685b65 #eb886b *star | 6800 | 3 | 一年越しに注文主へ届いた。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.24 rld=10 han=6 acc=8 rel=-7 mount
    cs_tac_03a | 造船台の二股金具 | 造二金具 | cs_tac.26 #88764a #f59465 *band | 1200 | 1 | 埠頭の仲買が押さえた品。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.26 stl=16 acc=5 rel=-15 mount
    cs_tac_03b | 塩樽の鉄橋金具 | 塩鉄金具 | cs_tac.3 #927053 #96d0d4 *maple | 570 | 1 | 長旅の末に浜へ届いた。まとまりが良いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.19 rel=11 acc=11 stl=-15 mov=-6 mount
    cs_tac_03c | 油桟橋の縦溝金具 | 油縦金具 | cs_tac.36 #6d7b92 #deadaf *star4 | 560 | 1 | 月に一便の小船で届く。光点で狙う。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.14 rel=12 mov=12 han=-14 acc=-9 laser=1 mount
    cs_tac_03d | 明け浜の高台金具 | 明高金具 | cs_tac.6 #6e627d #fca34e *tri | 6300 | 3 | 船から船へと渡り歩いた。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.22 rel=18 rld=16 rec=12 mount
    cs_tac_03e | 夕貝の横付け金具 | 夕横金具 | cs_tac.22 #655446 #d9d5fe *moon | 700 | 1 | 夜市にだけ荷を出す職人の品。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.11 stl=12 han=11 rec=8 rld=-9 mount
    cs_tac_03f | 水鏡の角脚金具 | 水角金具 | cs_tac.18 #6a7180 #82d3d5 *ship | 19200 | 4 | 北向きの工房で一つずつ仕上げる。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.24 mov=16 rec=-12 rld=-7 mount
    cs_tac_03g | 残月の横溝金具 | 残横金具 | cs_tac.23 #546551 #94cbc3 *hex | 28300 | 5 | 残月製。不調を起こしにくい。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.22 rel=13 rec=-9 mov=13 han=-10 mount
    cs_tac_03h | 残月の格子金具 | 残格金具 | cs_tac.27 #657348 #e9ce88 *hex | 12200 | 4 | 出港前の船へ運ぶはずの品。まとまりが良いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.27 rld=13 acc=15 mov=-8 mount
    cs_tac_03i | 貝殻の平台金具 | 貝平金具 | cs_tac.8 #4d7569 #d4e9f7 *tower | 500 | 1 | 積み荷には目印の白い糸が結ばれる。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 rld=10 mov=11 rec=9 han=-9 mount
    cs_tac_03j | 沖針の二階金具 | 沖二金具 | cs_tac.27 #927053 #eae5ba *star | 71900 | 5 | 見本市でひときわ目を引いた。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.27 rel=17 stl=7 mov=15 han=-6 mount
    cs_tac_03k | 網倉の細身金具 | 網細金具 | cs_tac.23 #417573 #eae5ba *helm | 11100 | 4 | 港の倉で整備した。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.05 mov=11 han=10 rld=9 acc=-7 mount
    cs_tac_03l | 麦舟の二股金具 | 麦二金具 | cs_tac.9 #784b43 #f59465 *eye | 16200 | 4 | 港の決める検査を通った品。肩への響きが小さいが、装填に時間がかかる。 | slot=tac fits=long kg=0.24 rel=10 han=14 rec=-14 acc=-9 rld=-5 mount
    cs_tac_03m | 南岸の中空金具 | 南中金具 | cs_tac.26 #88764a #82d3d5 *cat | 53900 | 5 | 荷札には入港の印が二つ。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.11 stl=16 mov=11 acc=13 rel=-12 mount
    cs_tac_03n | 織潮の穴あき金具 | 織穴金具 | cs_tac.5 #425262 #e5ae59 *gear | 2800 | 2 | 古い作業日誌の図案を起こした。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.16 mov=15 han=7 rel=6 acc=-13 mount
    cs_tac_03o | 浜影の横付け金具 | 浜横金具 | cs_tac.19 #997050 #79bdf1 *bolt | 1700 | 2 | 船台の職人が選んだ。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.11 rld=11 rec=-8 rel=-11 mount
    cs_tac_03p | 織潮の平台金具 | 織平金具 | cs_tac.20 #88764a #d9d5fe *gear | 19100 | 4 | 古い作業日誌の図案を起こした。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.24 rld=18 mov=6 stl=13 rel=-12 mount
    cs_tac_03q | 丸石の低床金具 | 丸低金具 | cs_tac.23 #6d7b92 #a5d4ad *star | 14900 | 4 | 一年越しに注文主へ届いた。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.21 rel=18 acc=13 rec=8 mount
    cs_tac_03r | 雨宿りの高台金具 | 雨高金具 | cs_tac.18 #7e7261 #fae59f *bolt | 3400 | 2 | 入江の奥の工場で作られる。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.26 mov=16 han=14 rld=-5 acc=-10 mount
    cs_tac_03s | 舟番の伸び脚金具 | 舟伸金具 | cs_tac.28 #88764a #fca34e *snow | 2350 | 2 | 夜番の腰袋に収まっていた。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 han=18 rel=8 acc=-11 mount
    cs_tac_03t | 霧明けの片脚金具 | 霧片金具 | cs_tac.22 #9c5549 #d4e9f7 *moon | 3800 | 2 | 橋のたもとの工員が分けてくれた。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.09 han=11 mov=10 rld=12 rec=15 mount
    cs_tac_03u | 西堤の丸窓金具 | 西丸金具 | cs_tac.2 #406498 #82d3d5 *dot | 320 | 1 | 船具屋の棚に長く置かれていた。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.26 mov=12 acc=5 han=-14 rld=-7 mount
    cs_tac_03v | 片帆の角脚金具 | 片角金具 | cs_tac.55 #784b43 #eae5ba *flame | 2700 | 2 | 船の道具部屋で手入れされていた。光点で狙う。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.09 rel=13 stl=16 acc=-15 laser=1 mount
    cs_tac_03w | 東浜の二股金具 | 東二金具 | cs_tac.7 #685b65 #d4e9f7 *ring | 2750 | 2 | 沖合の船団から届いた。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.05 stl=18 mov=15 rld=-13 rel=-9 mount
    cs_tac_03x | 緑湾の片脚金具 | 緑片金具 | cs_tac.22 #465c67 #deadaf *anchor | 1950 | 2 | 倉持ちの船主の特注品。すぐに構えられるが、不調が出やすい。 | slot=tac fits=long kg=0.19 stl=10 han=13 rec=6 rel=-5 mount
    cs_tac_03y | 岬風の小型金具 | 岬小金具 | cs_tac.26 #935632 #82d3d5 *leaf | 3300 | 2 | 船の整備帳に受領の印がある。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.12 rld=14 mov=7 rel=6 stl=-7 han=-6 mount
    cs_tac_03z | 網倉のすそ広金具 | 網す金具 | cs_tac.57 #596985 #eae5ba *helm | 2300 | 2 | 港の倉で整備した。光点で狙う。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.11 rel=16 han=8 rec=12 laser=1 mount
    cs_tac_040 | 朝凪の二階金具 | 朝二金具 | cs_tac.15 #465c67 #eae5ba *fish | 5400 | 3 | 潮が引いた時だけ開く工房から来た。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.05 han=14 rld=13 rel=-9 mount
    cs_tac_041 | 水鏡の小型金具 | 水小金具 | cs_tac.24 #887158 #eae5ba *ship | 1150 | 1 | 北向きの工房で一つずつ仕上げる。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.18 mov=16 han=13 stl=-15 rec=7 mount
    cs_tac_042 | 浜影の斜め金具 | 浜斜金具 | cs_tac.26 #717667 #79bdf1 *bolt | 880 | 1 | 船台の職人が選んだ。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.24 han=10 stl=10 mov=-13 mount
    cs_tac_043 | 橋守の斜め金具 | 橋斜金具 | cs_tac.54 #353b45 #e5ae59 *flame | 2900 | 2 | 波をかぶる職場からの注文品。光点で狙う。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.22 rel=16 rld=6 acc=-9 laser=1 mount
    cs_tac_044 | 沖針の格子金具 | 沖格金具 | cs_tac.27 #6a7180 #e5ae59 *star | 15000 | 4 | 見本市でひときわ目を引いた。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.19 rel=15 acc=10 stl=13 rld=-6 rec=8 mount
    cs_tac_045 | 西堤の滑り止め金具 | 西滑金具 | cs_tac.20 #406498 #82d3d5 *dot | 1900 | 2 | 船具屋の棚に長く置かれていた。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.19 stl=13 acc=7 han=-11 mount
    cs_tac_046 | 朝凪の伸び脚金具 | 朝伸金具 | cs_tac.1 #596985 #e5ae59 *fish | 350 | 1 | 潮が引いた時だけ開く工房から来た。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.11 rld=9 mov=11 rec=8 rel=-12 mount
    cs_tac_047 | 港外の低床金具 | 港低金具 | cs_tac.12 #9c5549 #94cbc3 *sun | 1050 | 1 | 川を下って浜へ届く。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 han=14 mov=10 stl=-11 acc=-6 mount
    cs_tac_048 | 水脈の舟底金具 | 水舟金具 | cs_tac.9 #60738a #deadaf *crane | 6900 | 3 | 新しい包み紙の端に潮の跡。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.24 rld=13 mov=11 han=-6 mount
    cs_tac_049 | 明け浜のすそ広金具 | 明す金具 | cs_tac.31 #546567 #fae59f *tri | 2600 | 2 | 船から船へと渡り歩いた。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.22 rld=13 rel=11 han=-11 mount
    cs_tac_04a | 灰島の片持ち金具 | 灰片金具 | cs_tac.13 #967f64 #82d3d5 *snow | 1650 | 2 | 木箱の内側に届け先の地図がある。肩への響きが小さいが、装填に時間がかかる。 | slot=tac fits=long kg=0.08 mov=12 rec=-14 rld=-11 acc=-8 mount
    cs_tac_04b | 千鳥の台座金具 | 千台金具 | cs_tac.23 #60738a #eb886b *key | 12300 | 4 | 時化で遅れていた荷の一つ。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.22 han=13 rec=-12 stl=-5 mount
    cs_tac_04c | 藍島の平台金具 | 藍平金具 | cs_tac.0 #346b77 #eae5ba *fish | 1400 | 1 | 代金は港を出た時に払う約束だった。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.07 rel=13 rec=-8 acc=9 stl=-11 han=-14 mount
    cs_tac_04d | 底引きの角脚金具 | 底角金具 | cs_tac.8 #546551 #d4e9f7 *crown | 1650 | 2 | 渡りの船が浜へ残した。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 rel=12 han=15 mov=-7 acc=-7 mount
    cs_tac_04e | 小潮の横溝金具 | 小横金具 | cs_tac.4 #465c67 #d9d5fe *shield | 54700 | 5 | 運び手は渡し賃をこれで払った。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.08 rld=18 rec=-13 mov=9 han=-11 mount
    cs_tac_04f | 東浜の鉄橋金具 | 東鉄金具 | cs_tac.5 #5b7374 #deadaf *ring | 4150 | 3 | 沖合の船団から届いた。まとまりが良いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.14 rel=11 acc=12 mov=-9 mount
    cs_tac_04g | 灰波の穴あき金具 | 灰穴金具 | cs_tac.18 #417573 #e9ce88 *paw | 4450 | 3 | 浜の組合が数をそろえた。まとまりが良いが、装填に時間がかかる。 | slot=tac fits=long kg=0.15 stl=11 acc=12 rld=-10 mount
    cs_tac_04h | 舟渡しの斜め金具 | 舟斜金具 | cs_tac.13 #417573 #96d0d4 *gear | 3250 | 2 | 海辺で働く人に先に回された。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.11 han=9 acc=13 rec=9 mount
    cs_tac_04i | 名残浦の穴あき金具 | 名穴金具 | cs_tac.20 #4d7569 #f59465 *bird | 4600 | 3 | 海沿いの作業場で仕上げた。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 rel=17 mov=13 rec=12 mount
    cs_tac_04j | 千鳥の滑り止め金具 | 千滑金具 | cs_tac.10 #353b45 #eb886b *key | 1200 | 1 | 時化で遅れていた荷の一つ。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.14 mov=8 stl=10 acc=-9 mount
    cs_tac_04k | 夜波の二階金具 | 夜二金具 | cs_tac.26 #346b77 #e9ce88 *crab | 5700 | 3 | 桟橋の朝市に並ぶ品。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.11 mov=9 rld=9 rel=9 rec=8 mount
    cs_tac_04l | 銀笛の台座金具 | 銀台金具 | cs_tac.17 #5b7374 #eae5ba *wave | 16800 | 4 | 銀笛製。撃った時の跳ねが浅い。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.09 rld=10 stl=13 rec=-10 han=-10 mount
    cs_tac_04m | 渡り瀬の平台金具 | 渡平金具 | cs_tac.42 #5a704e #f59465 *flower | 1150 | 1 | 箱に出荷の日だけを打った。光点で狙う。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.2 mov=14 acc=8 rel=-8 rec=11 laser=1 mount
    cs_tac_04n | 飛沫の板重ね金具 | 飛板金具 | cs_tac.24 #406498 #eb886b *drop | 1850 | 2 | 旧い型を直して作った。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.13 stl=10 rld=8 rec=6 mount
    cs_tac_04o | 岬風の高台金具 | 岬高金具 | cs_tac.24 #596985 #c1e4be *leaf | 470 | 1 | 船の整備帳に受領の印がある。まとまりが良いが、装填に時間がかかる。 | slot=tac fits=long kg=0.22 stl=7 acc=7 mov=6 rld=-5 rec=13 mount
    cs_tac_04p | 緑湾の細身金具 | 緑細金具 | cs_tac.29 #465c67 #c1e4be *anchor | 3550 | 2 | 倉持ちの船主の特注品。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.1 mov=15 stl=5 han=-7 mount
    cs_tac_04q | 灰島の二股金具 | 灰二金具 | cs_tac.62 #596985 #e5ae59 *snow | 3700 | 2 | 木箱の内側に届け先の地図がある。光点で狙う。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.06 mov=7 han=5 acc=5 stl=-7 laser=1 mount
    cs_tac_04r | 千鳥の二股金具 | 千二金具 | cs_tac.6 #a98557 #94cbc3 *key | 470 | 1 | 時化で遅れていた荷の一つ。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.23 rld=9 acc=7 rel=-6 mov=-9 mount
    cs_tac_04s | 丸石の中空金具 | 丸中金具 | cs_tac.12 #4d7569 #eae5ba *star | 1450 | 1 | 一年越しに注文主へ届いた。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.25 rel=11 stl=10 han=-12 mount
    cs_tac_04t | 岬風の平台金具 | 岬平金具 | cs_tac.25 #935632 #82d3d5 *leaf | 360 | 1 | 船の整備帳に受領の印がある。動作が安定するが、装填に時間がかかる。 | slot=tac fits=hand kg=0.09 rel=7 han=5 rld=-12 mount
    cs_tac_04u | 織潮の角脚金具 | 織角金具 | cs_tac.57 #7e7261 #96d0d4 *gear | 8200 | 3 | 古い作業日誌の図案を起こした。光点で狙う。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 han=18 acc=13 rld=-6 mov=-10 laser=1 mount
    cs_tac_04v | 砂時計の低床金具 | 砂低金具 | cs_tac.1 #685b65 #82d3d5 *bird | 20200 | 4 | 出荷の日に大雨が降った。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.23 mov=10 stl=9 rld=11 han=-5 mount
    cs_tac_04w | 灰島の帯留め金具 | 灰帯金具 | cs_tac.6 #596985 #82d3d5 *snow | 3250 | 2 | 木箱の内側に届け先の地図がある。装填が速いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.12 rld=14 han=9 rec=-6 mov=-6 stl=-9 mount
    cs_tac_04x | 長浜の滑り止め金具 | 長滑金具 | cs_tac.21 #546567 #94cbc3 *maple | 430 | 1 | 係留索の切れ端で包んであった。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.21 stl=10 mov=8 rld=-7 rec=9 mount
    cs_tac_04y | 東浜の台座金具 | 東台金具 | cs_tac.15 #887158 #d4e9f7 *ring | 4400 | 3 | 沖合の船団から届いた。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.24 rel=18 rld=8 acc=7 stl=-6 han=-12 mount
    cs_tac_04z | 貝殻の片脚金具 | 貝片金具 | cs_tac.26 #655446 #d4e9f7 *tower | 66900 | 5 | 積み荷には目印の白い糸が結ばれる。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=hand kg=0.19 mov=17 stl=16 rec=-7 rel=-10 mount
    cs_tac_050 | 浮き橋の横付け金具 | 浮横金具 | cs_tac.1 #477392 #d4e9f7 *drop | 3000 | 2 | 小島の工場の最後の出荷品。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 han=14 acc=10 rld=-13 mount
    cs_tac_051 | 沖針の片持ち金具 | 沖片金具 | cs_tac.3 #887158 #e5ae59 *star | 2800 | 2 | 見本市でひときわ目を引いた。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.1 rel=12 mov=13 stl=-13 mount
    cs_tac_052 | 橋守の滑り止め金具 | 橋滑金具 | cs_tac.18 #a98557 #c1e4be *flame | 1800 | 2 | 波をかぶる職場からの注文品。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.07 mov=11 rec=-9 rld=14 acc=-14 han=-9 mount
    cs_tac_053 | 浜影の肉抜き金具 | 浜肉金具 | cs_tac.14 #497264 #e9ce88 *bolt | 1600 | 2 | 船台の職人が選んだ。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 han=13 rec=-10 rel=15 acc=-13 stl=-14 mount
    cs_tac_054 | 千鳥の斜め金具 | 千斜金具 | cs_tac.6 #784b43 #eb886b *key | 4850 | 3 | 時化で遅れていた荷の一つ。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 rld=16 stl=16 rel=-5 han=-10 mount
    cs_tac_055 | 朝凪のすそ広金具 | 朝す金具 | cs_tac.10 #967f64 #a5d4ad *fish | 820 | 1 | 潮が引いた時だけ開く工房から来た。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.05 mov=15 acc=5 rld=-8 han=-10 mount
    cs_tac_056 | 夜波の三角座金具 | 夜三金具 | cs_tac.29 #346b77 #e9ce88 *crab | 4000 | 3 | 桟橋の朝市に並ぶ品。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.15 han=13 acc=8 rec=6 mount
    cs_tac_057 | 夕貝の二階金具 | 夕二金具 | cs_tac.23 #655446 #96d0d4 *moon | 580 | 1 | 夜市にだけ荷を出す職人の品。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.13 rld=13 rel=7 mov=-15 mount
    cs_tac_058 | 深瀬の舟底金具 | 深舟金具 | cs_tac.5 #346b77 #82d3d5 *anchor | 1200 | 1 | 油染みの荷札が古さを語る。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.08 han=11 rel=9 stl=-6 rec=5 mount
    cs_tac_059 | 砂時計の鉄橋金具 | 砂鉄金具 | cs_tac.12 #7c5853 #f59465 *bird | 2450 | 2 | 出荷の日に大雨が降った。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.11 mov=17 stl=7 rld=-14 mount
    cs_tac_05a | 雲間の小型金具 | 雲小金具 | cs_tac.8 #7c5853 #deadaf *star4 | 1100 | 1 | その昔、灯台行きの船に積まれた。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.1 mov=11 rel=6 acc=9 stl=-5 rec=14 mount
    cs_tac_05b | 舟渡しの肉抜き金具 | 舟肉金具 | cs_tac.5 #417573 #82d3d5 *gear | 940 | 1 | 海辺で働く人に先に回された。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.17 mov=18 rld=12 stl=-13 han=-13 mount
    cs_tac_05c | 夜波の片持ち金具 | 夜片金具 | cs_tac.1 #477476 #fae59f *crab | 1300 | 1 | 桟橋の朝市に並ぶ品。肩への響きが小さいが、照準が戻りにくい。 | slot=tac fits=long kg=0.05 rld=9 rec=-10 stl=-5 han=-8 mount
    cs_tac_05d | 砂舟の二階金具 | 砂二金具 | cs_tac.55 #6d7b92 #79bdf1 *crane | 7200 | 3 | 倉の床板の下から出てきた。光点で狙う。まとまりが良いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.23 han=9 acc=9 rec=-6 mov=-10 laser=1 mount
    cs_tac_05e | 藍島のすそ広金具 | 藍す金具 | cs_tac.17 #546567 #eae5ba *fish | 580 | 1 | 代金は港を出た時に払う約束だった。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.23 stl=14 rld=10 han=-12 acc=-7 mount
    cs_tac_05f | 夜波の鉄橋金具 | 夜鉄金具 | cs_tac.20 #477476 #fae59f *crab | 19300 | 4 | 桟橋の朝市に並ぶ品。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 stl=18 acc=7 rld=7 mov=-7 mount
    cs_tac_05g | 砂時計の二股金具 | 砂二金具 | cs_tac.10 #685b65 #82d3d5 *bird | 770 | 1 | 出荷の日に大雨が降った。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.24 rel=9 han=9 stl=-13 mount
    cs_tac_05h | 浮き橋の二階金具 | 浮二金具 | cs_tac.58 #667776 #d4e9f7 *drop | 3350 | 2 | 小島の工場の最後の出荷品。光点で狙う。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.24 stl=8 mov=9 rel=8 rec=12 laser=1 mount
    cs_tac_05i | 波頭の台座金具 | 波台金具 | cs_tac.23 #406498 #a5d4ad *wave | 490 | 1 | 夜明けの船荷に紛れていた。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.16 rel=17 acc=5 rec=5 han=-15 mount
    cs_tac_05j | 港外の穴あき金具 | 港穴金具 | cs_tac.7 #546567 #94cbc3 *sun | 2650 | 2 | 川を下って浜へ届く。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.21 rel=12 rec=-11 acc=-5 stl=-6 mount
    cs_tac_05k | 検潮の小型金具 | 検小金具 | cs_tac.1 #935632 #79bdf1 *sun | 750 | 1 | 油紙に包んで船で送る。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.15 stl=12 acc=10 mov=-9 rld=-10 mount
    cs_tac_05l | 油桟橋の帯留め金具 | 油帯金具 | cs_tac.48 #835245 #deadaf *star4 | 460 | 1 | 月に一便の小船で届く。光点で狙う。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.04 stl=16 rel=9 rec=14 mov=-8 laser=1 mount
    cs_tac_05m | 底引きの片持ち金具 | 底片金具 | cs_tac.16 #546551 #deadaf *crown | 79000 | 5 | 渡りの船が浜へ残した。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.22 stl=18 rec=-11 acc=11 rel=-9 mount
    cs_tac_05n | 岬風の横付け金具 | 岬横金具 | cs_tac.29 #5a704e #e5ae59 *leaf | 2100 | 2 | 船の整備帳に受領の印がある。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.13 rld=11 rec=-9 rel=11 han=-8 mov=-12 mount
    cs_tac_05o | 麦舟の帯留め金具 | 麦帯金具 | cs_tac.30 #60738a #f59465 *eye | 1400 | 1 | 港の決める検査を通った品。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.05 rld=9 rel=9 acc=-7 mount
    cs_tac_05p | 長浜の片持ち金具 | 長片金具 | cs_tac.16 #346b77 #fca34e *maple | 1900 | 2 | 係留索の切れ端で包んであった。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 mov=12 rld=10 acc=-5 rec=5 mount
    cs_tac_05q | 潮輪の角脚金具 | 潮角金具 | cs_tac.1 #667776 #c1e4be *cat | 1950 | 2 | 船頭が代金の代わりに置いていった。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.14 rld=17 han=8 stl=-14 mount
    cs_tac_05r | 潮待ちの二階金具 | 潮二金具 | cs_tac.31 #5b7374 #d9d5fe *crab | 2150 | 2 | 桟橋で拾った品書きにも載っていた。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.18 rel=15 han=13 rld=13 stl=-10 acc=-15 mount
    cs_tac_05s | 底引きの細身金具 | 底細金具 | cs_tac.12 #88764a #d4e9f7 *crown | 520 | 1 | 渡りの船が浜へ残した。肩への響きが小さいが、装填に時間がかかる。 | slot=tac fits=long kg=0.22 rel=7 rec=-11 mov=5 han=-10 rld=-14 mount
    cs_tac_05t | 水車の角脚金具 | 水角金具 | cs_tac.17 #425262 #eb886b *quarter | 760 | 1 | 届け先の名だけ塩で消えた。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.26 mov=16 acc=12 rec=11 rel=-15 mount
    cs_tac_05u | 名残浦の板重ね金具 | 名板金具 | cs_tac.12 #5b7374 #d9d5fe *bird | 500 | 1 | 海沿いの作業場で仕上げた。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 stl=17 han=12 rec=10 rld=-15 mount
    cs_tac_05v | 潮待ちの丸窓金具 | 潮丸金具 | cs_tac.6 #6a7180 #fca34e *crab | 17400 | 4 | 桟橋で拾った品書きにも載っていた。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 stl=10 acc=13 rld=9 han=-10 mount
    cs_tac_05w | 水車の斜め金具 | 水斜金具 | cs_tac.19 #417573 #79bdf1 *quarter | 1250 | 1 | 届け先の名だけ塩で消えた。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.09 rel=16 rec=-12 acc=-14 han=-5 mount
    cs_tac_05x | 東浜の肉抜き金具 | 東肉金具 | cs_tac.0 #655446 #deadaf *ring | 1650 | 2 | 沖合の船団から届いた。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.09 mov=14 rld=6 stl=-12 mount
    cs_tac_05y | 水脈の段付き金具 | 水段金具 | cs_tac.26 #353b45 #fae59f *crane | 1900 | 2 | 新しい包み紙の端に潮の跡。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.05 rel=11 mov=9 stl=7 han=-7 rld=-10 mount
    cs_tac_05z | 夕映の格子金具 | 夕格金具 | cs_tac.16 #425262 #c1e4be *note | 55600 | 5 | 引き揚げ船の整備班に好まれた。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.08 mov=14 rec=-10 han=14 stl=-9 mount
    cs_tac_060 | 検潮の二枚足金具 | 検二金具 | cs_tac.31 #596985 #eb886b *sun | 35800 | 5 | 油紙に包んで船で送る。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 mov=11 rec=-15 stl=14 acc=-12 mount
    cs_tac_061 | 飛沫の片脚金具 | 飛片金具 | cs_tac.10 #6d7b92 #d4e9f7 *drop | 3250 | 2 | 旧い型を直して作った。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.13 rld=18 rec=-10 stl=-7 acc=-7 mount
    cs_tac_062 | 雨宿りの横付け金具 | 雨横金具 | cs_tac.25 #425262 #e9ce88 *bolt | 5000 | 3 | 入江の奥の工場で作られる。動作が安定するが、照準が戻りにくい。 | slot=tac fits=hand kg=0.22 rel=16 acc=13 stl=-15 mount
    cs_tac_063 | 塩樽の高台金具 | 塩高金具 | cs_tac.16 #655446 #fae59f *maple | 1250 | 1 | 長旅の末に浜へ届いた。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.21 rel=12 mov=12 acc=8 rec=14 han=-10 mount
    cs_tac_064 | 織潮の格子金具 | 織格金具 | cs_tac.47 #425262 #d9d5fe *gear | 22900 | 4 | 古い作業日誌の図案を起こした。光点で狙う。まとまりが良いが、装填に時間がかかる。 | slot=tac fits=long kg=0.15 stl=11 rec=-11 acc=16 han=-11 rld=-10 laser=1 mount
    cs_tac_065 | 岩戸の斜め金具 | 岩斜金具 | cs_tac.28 #667776 #96d0d4 *mount | 2400 | 2 | 海霧の切れ間を縫って運び込んだ。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.21 rld=13 rel=14 stl=-14 mount
    cs_tac_066 | 灰波の二階金具 | 灰二金具 | cs_tac.26 #657348 #d4e9f7 *paw | 1550 | 2 | 浜の組合が数をそろえた。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 stl=13 rel=9 rld=-7 mov=-5 mount
    cs_tac_067 | 南岸の石畳金具 | 南石金具 | cs_tac.5 #497264 #96d0d4 *cat | 930 | 1 | 荷札には入港の印が二つ。装填が速いが、照準が戻りにくい。 | slot=tac fits=long kg=0.26 rld=13 han=7 stl=-14 mount
    cs_tac_068 | 渡り瀬の細身金具 | 渡細金具 | cs_tac.56 #6e627d #eae5ba *flower | 11400 | 4 | 箱に出荷の日だけを打った。光点で狙う。装填が速いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.11 rel=11 acc=9 rld=12 mov=-13 laser=1 mount
    cs_tac_069 | 浜影の段付き金具 | 浜段金具 | cs_tac.21 #784b43 #e9ce88 *bolt | 18500 | 4 | 船台の職人が選んだ。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.13 stl=13 mov=13 han=5 rel=-7 mount
    cs_tac_06a | 岩戸の折り返し金具 | 岩折金具 | cs_tac.14 #667776 #e5ae59 *mount | 5600 | 3 | 海霧の切れ間を縫って運び込んだ。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.06 mov=17 rel=11 han=-12 mount
    cs_tac_06b | 沖針の舟底金具 | 沖舟金具 | cs_tac.6 #346b77 #f59465 *star | 4250 | 3 | 見本市でひときわ目を引いた。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.27 rld=15 rec=-11 acc=-10 mount
    cs_tac_06c | 灰波の舟底金具 | 灰舟金具 | cs_tac.43 #425262 #deadaf *paw | 22700 | 4 | 浜の組合が数をそろえた。光点で狙う。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.16 rel=10 stl=13 acc=12 mov=-6 han=-7 laser=1 mount
    cs_tac_06d | 朝凪の折り返し金具 | 朝折金具 | cs_tac.19 #596985 #e5ae59 *fish | 3150 | 2 | 潮が引いた時だけ開く工房から来た。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.06 rld=15 rel=8 stl=10 han=-6 acc=-10 mount
    cs_tac_06e | 夕映のすそ広金具 | 夕す金具 | cs_tac.24 #88764a #d9d5fe *note | 6100 | 3 | 引き揚げ船の整備班に好まれた。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.2 mov=15 stl=13 rec=-6 han=-11 rel=-8 mount
    cs_tac_06f | 水車の伸び脚金具 | 水伸金具 | cs_tac.15 #546551 #d4e9f7 *quarter | 1800 | 2 | 届け先の名だけ塩で消えた。まとまりが良いが、照準が戻りにくい。 | slot=tac fits=long kg=0.23 rld=11 han=8 acc=12 stl=-15 rec=7 mount
    cs_tac_06g | 小舟の斜め金具 | 小斜金具 | cs_tac.13 #784b43 #79bdf1 *crown | 24000 | 4 | 波打ち際の小さな店で売る。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 stl=10 rld=13 rel=10 han=-5 mount
    cs_tac_06h | 藍島の舟底金具 | 藍舟金具 | cs_tac.7 #9c5549 #a5d4ad *fish | 5900 | 3 | 藍島製。狙った点に集まる。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.18 rel=16 rec=-6 acc=9 han=-8 stl=-8 mount
    cs_tac_06i | 貝殻の高台金具 | 貝高金具 | cs_tac.28 #4d7569 #deadaf *tower | 3100 | 2 | 積み荷には目印の白い糸が結ばれる。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.08 stl=12 rel=7 rec=-10 acc=-5 han=-11 mount
    cs_tac_06j | 小潮の帯留め金具 | 小帯金具 | cs_tac.28 #596985 #d9d5fe *shield | 3000 | 2 | 運び手は渡し賃をこれで払った。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.23 rel=14 acc=11 stl=-14 mount
    cs_tac_06k | 黒瀬の丸窓金具 | 黒丸金具 | cs_tac.7 #997050 #a5d4ad *paw | 440 | 1 | 浮き桟橋の定番品。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.25 stl=11 rel=8 mov=-6 rec=9 mount
    cs_tac_06l | 浜影の穴あき金具 | 浜穴金具 | cs_tac.23 #784b43 #94cbc3 *bolt | 14700 | 4 | 船台の職人が選んだ。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.13 han=17 acc=12 rel=-8 mount
    cs_tac_06m | 名残浦の斜め金具 | 名斜金具 | cs_tac.21 #4d7569 #d9d5fe *bird | 8300 | 3 | 海沿いの作業場で仕上げた。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.14 han=18 stl=17 rel=7 mov=-9 acc=-9 mount
    cs_tac_06n | 検潮の横付け金具 | 検横金具 | cs_tac.19 #5a704e #eb886b *sun | 2000 | 2 | 油紙に包んで船で送る。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.16 han=16 rld=14 acc=-6 mov=-10 mount
    cs_tac_06o | 底引きの横付け金具 | 底横金具 | cs_tac.12 #425262 #d4e9f7 *crown | 960 | 1 | 渡りの船が浜へ残した。狙った点に集まるが、照準が戻りにくい。 | slot=tac fits=long kg=0.08 mov=12 acc=14 stl=-10 rld=-15 mount
    cs_tac_06p | 夜波の折り返し金具 | 夜折金具 | cs_tac.5 #346b77 #94cbc3 *crab | 8100 | 3 | 桟橋の朝市に並ぶ品。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.2 rld=14 stl=10 han=12 rec=8 mov=-5 mount
    cs_tac_06q | 舟渡しの高台金具 | 舟高金具 | cs_tac.17 #417573 #f59465 *gear | 14700 | 4 | 海辺で働く人に先に回された。動作が安定するが、装填に時間がかかる。 | slot=tac fits=hand kg=0.1 rel=18 mov=12 rld=-7 mount
    cs_tac_06r | 藻浜の角脚金具 | 藻角金具 | cs_tac.27 #657348 #fae59f *leaf | 3900 | 3 | 渡し舟で島から届く。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.18 stl=11 rld=13 mov=7 acc=-13 mount
    cs_tac_06s | 片帆の板重ね金具 | 片板金具 | cs_tac.3 #997050 #eae5ba *flame | 1400 | 1 | 船の道具部屋で手入れされていた。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.06 rel=12 rld=6 acc=5 stl=-15 mount
    cs_tac_06t | 雲間の舟底金具 | 雲舟金具 | cs_tac.9 #7c5853 #fca34e *star4 | 14800 | 4 | その昔、灯台行きの船に積まれた。肩への響きが小さいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.09 mov=10 rld=12 rec=-13 han=-15 mount
    cs_tac_06u | 浮き橋の台座金具 | 浮台金具 | cs_tac.4 #667776 #deadaf *drop | 9000 | 3 | 小島の工場の最後の出荷品。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.23 stl=18 rec=-12 han=-5 rld=-7 mount
    cs_tac_06v | 岩戸の横溝金具 | 岩横金具 | cs_tac.51 #406498 #82d3d5 *mount | 10600 | 4 | 海霧の切れ間を縫って運び込んだ。光点で狙う。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.11 mov=18 han=15 rec=13 laser=1 mount
    cs_tac_06w | 網倉の縦溝金具 | 網縦金具 | cs_tac.0 #596985 #eb886b *helm | 3600 | 2 | 港の倉で整備した。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.11 stl=13 rld=5 acc=13 han=-7 rec=10 mount
    cs_tac_06x | 潮輪の二枚足金具 | 潮二金具 | cs_tac.22 #a98557 #96d0d4 *cat | 1100 | 1 | 船頭が代金の代わりに置いていった。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.22 mov=11 acc=6 han=10 rel=-12 rec=9 mount
    cs_tac_06y | 渡り瀬の石畳金具 | 渡石金具 | cs_tac.25 #5a704e #a5d4ad *flower | 370 | 1 | 箱に出荷の日だけを打った。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 mov=12 rld=5 acc=7 han=-9 rec=15 mount
    cs_tac_06z | 鯨骨の小型金具 | 鯨小金具 | cs_tac.49 #346b77 #a5d4ad *flower | 490 | 1 | 大橋の下の売店が取り寄せた。光点で狙う。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.2 rld=12 rel=6 rec=9 han=-8 laser=1 mount
    cs_tac_070 | 渡り瀬の片持ち金具 | 渡片金具 | cs_tac.9 #935632 #a5d4ad *flower | 5300 | 3 | 渡り瀬製。すぐに構えられる。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 han=17 mov=17 rec=15 mount
    cs_tac_071 | 砂時計の台座金具 | 砂台金具 | cs_tac.8 #406498 #a5d4ad *bird | 420 | 1 | 出荷の日に大雨が降った。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.14 rel=14 mov=9 han=-14 rld=-9 mount
    cs_tac_072 | 雲間の帯留め金具 | 雲帯金具 | cs_tac.29 #667776 #d9d5fe *star4 | 670 | 1 | その昔、灯台行きの船に積まれた。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.13 mov=12 rel=10 han=5 acc=-13 stl=-8 mount
    cs_tac_073 | 潮待ちのすそ広金具 | 潮す金具 | cs_tac.60 #4d7569 #deadaf *crab | 16100 | 4 | 桟橋で拾った品書きにも載っていた。光点で狙う。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.23 rel=14 acc=11 rld=-6 laser=1 mount
    cs_tac_074 | 岩戸の二階金具 | 岩二金具 | cs_tac.9 #6d7b92 #96d0d4 *mount | 1250 | 1 | 海霧の切れ間を縫って運び込んだ。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=long kg=0.19 stl=15 rld=5 han=5 mov=-15 mount
    cs_tac_075 | 潮待ちの鉄橋金具 | 潮鉄金具 | cs_tac.15 #5b7374 #fca34e *crab | 700 | 1 | 桟橋で拾った品書きにも載っていた。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.18 rld=12 rel=11 rec=6 han=-11 mount
    cs_tac_076 | 明け浜の二階金具 | 明二金具 | cs_tac.4 #6e627d #fca34e *tri | 15200 | 4 | 船から船へと渡り歩いた。装填が速いが、照準が戻りにくい。 | slot=tac fits=long kg=0.21 mov=13 rld=16 stl=-6 mount
    cs_tac_077 | 水鏡の低床金具 | 水低金具 | cs_tac.22 #346b77 #79bdf1 *ship | 4800 | 3 | 北向きの工房で一つずつ仕上げる。肩への響きが小さいが、照準が戻りにくい。 | slot=tac fits=long kg=0.23 rld=12 rec=-16 acc=7 mov=-14 stl=-8 mount
    cs_tac_078 | 浜影の滑り止め金具 | 浜滑金具 | cs_tac.31 #784b43 #eb886b *bolt | 15200 | 4 | 船台の職人が選んだ。装填が速いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.09 rld=13 mov=12 rec=-10 stl=-14 mount
    cs_tac_079 | 沖針のすそ広金具 | 沖す金具 | cs_tac.25 #655446 #e5ae59 *star | 4750 | 3 | 見本市でひときわ目を引いた。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.23 rel=16 han=12 stl=-11 mount
    cs_tac_07a | 油桟橋の中空金具 | 油中金具 | cs_tac.23 #5b7374 #deadaf *star4 | 980 | 1 | 月に一便の小船で届く。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=long kg=0.26 rel=16 acc=11 rld=-11 mov=-11 mount
    cs_tac_07b | 波頭の段付き金具 | 波段金具 | cs_tac.20 #835245 #79bdf1 *wave | 3550 | 2 | 夜明けの船荷に紛れていた。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.25 han=16 rld=14 acc=-12 mount
    cs_tac_07c | 砂時計の二階金具 | 砂二金具 | cs_tac.10 #6d7b92 #79bdf1 *bird | 1150 | 1 | 出荷の日に大雨が降った。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.19 stl=14 mov=5 rld=-6 rec=5 mount
    cs_tac_07d | 舟渡しの片持ち金具 | 舟片金具 | cs_tac.26 #935632 #e5ae59 *gear | 1450 | 1 | 海辺で働く人に先に回された。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.24 rld=14 stl=8 rel=-13 mount
    cs_tac_07e | 浜影の丸窓金具 | 浜丸金具 | cs_tac.5 #717667 #e9ce88 *bolt | 320 | 1 | 船台の職人が選んだ。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.21 han=13 stl=9 rld=-12 rel=-12 mount
    cs_tac_07f | 水車の板重ね金具 | 水板金具 | cs_tac.10 #5a704e #94cbc3 *quarter | 1400 | 1 | 届け先の名だけ塩で消えた。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.04 stl=10 acc=8 rec=9 mount
    cs_tac_07g | 潮待ちの板重ね金具 | 潮板金具 | cs_tac.19 #887158 #c1e4be *crab | 8300 | 3 | 潮待ち製。不調を起こしにくい。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.24 rel=12 acc=14 han=-9 mount
    cs_tac_07h | 飛沫の斜め金具 | 飛斜金具 | cs_tac.31 #835245 #e9ce88 *drop | 16100 | 4 | 旧い型を直して作った。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.19 rel=16 acc=15 mov=10 han=-6 stl=-15 mount
    cs_tac_07i | 岬風の板重ね金具 | 岬板金具 | cs_tac.10 #967f64 #96d0d4 *leaf | 460 | 1 | 船の整備帳に受領の印がある。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.17 han=13 rld=10 rel=-8 acc=-11 mount
    cs_tac_07j | 水車の横付け金具 | 水横金具 | cs_tac.17 #5a704e #94cbc3 *quarter | 1400 | 1 | 届け先の名だけ塩で消えた。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 han=9 rec=-7 acc=-7 mount
    cs_tac_07k | 網倉の中空金具 | 網中金具 | cs_tac.29 #935632 #eae5ba *helm | 1250 | 1 | 港の倉で整備した。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.11 stl=15 acc=8 rel=8 mov=-10 rec=11 mount
    cs_tac_07l | 雲間の横溝金具 | 雲横金具 | cs_tac.16 #477392 #c1e4be *star4 | 53200 | 5 | その昔、灯台行きの船に積まれた。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.24 stl=18 rec=-8 acc=9 rld=-7 mount
    cs_tac_07m | 潮輪の片脚金具 | 潮片金具 | cs_tac.35 #477392 #e5ae59 *cat | 780 | 1 | 船頭が代金の代わりに置いていった。光点で狙う。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.08 han=13 mov=8 acc=-5 rel=-14 laser=1 mount
    cs_tac_07n | 西堤の縦溝金具 | 西縦金具 | cs_tac.19 #6d7b92 #f59465 *dot | 2300 | 2 | 船具屋の棚に長く置かれていた。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.27 rel=16 rld=10 acc=6 mov=-8 han=-12 mount
    cs_tac_07o | 波頭の角脚金具 | 波角金具 | cs_tac.26 #685b65 #79bdf1 *wave | 1700 | 2 | 夜明けの船荷に紛れていた。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.16 han=13 stl=7 acc=-8 mount
    cs_tac_07p | 東浜の帯留め金具 | 東帯金具 | cs_tac.17 #887158 #deadaf *ring | 800 | 1 | 沖合の船団から届いた。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 rel=11 rec=-7 acc=8 mov=-13 han=-10 mount
    cs_tac_07q | 小潮の丸窓金具 | 小丸金具 | cs_tac.32 #596985 #96d0d4 *shield | 1500 | 2 | 運び手は渡し賃をこれで払った。光点で狙う。装填が速いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.14 rld=14 acc=6 stl=-15 laser=1 mount
    cs_tac_07r | 霧明けの格子金具 | 霧格金具 | cs_tac.26 #546567 #d4e9f7 *moon | 11500 | 4 | 橋のたもとの工員が分けてくれた。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.25 rld=18 mov=8 stl=7 acc=-9 mount
    cs_tac_07s | 岩戸の滑り止め金具 | 岩滑金具 | cs_tac.29 #477392 #e5ae59 *mount | 1200 | 1 | 海霧の切れ間を縫って運び込んだ。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.13 stl=12 rec=-7 rel=-7 rld=-6 mount
    cs_tac_07t | 夜波の舟底金具 | 夜舟金具 | cs_tac.29 #927053 #e9ce88 *crab | 1400 | 1 | 桟橋の朝市に並ぶ品。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.1 han=16 acc=10 rec=-7 rel=-14 rld=-15 mount
    cs_tac_07u | 波頭の平台金具 | 波平金具 | cs_tac.42 #685b65 #f59465 *wave | 11500 | 4 | 夜明けの船荷に紛れていた。光点で狙う。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.17 rld=13 stl=8 acc=10 rec=11 laser=1 mount
    cs_tac_07v | 水先の横溝金具 | 水横金具 | cs_tac.1 #7c5853 #96d0d4 *eye | 12000 | 4 | 三つの島で持ち回りで作る。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.2 rel=16 mov=10 stl=7 rld=-5 han=-6 mount
    cs_tac_07w | 明け浜の斜め金具 | 明斜金具 | cs_tac.15 #465c67 #fca34e *tri | 1800 | 2 | 船から船へと渡り歩いた。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.23 han=12 acc=11 stl=-9 mov=-6 mount
    cs_tac_07x | 砂時計の横付け金具 | 砂横金具 | cs_tac.9 #835245 #f59465 *bird | 320 | 1 | 出荷の日に大雨が降った。狙った点に集まるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 stl=8 acc=10 rld=-5 mov=-15 mount
    cs_tac_07y | 水先の二枚足金具 | 水二金具 | cs_tac.22 #667776 #96d0d4 *eye | 500 | 1 | 三つの島で持ち回りで作る。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.14 mov=10 rld=7 acc=-13 mount
    cs_tac_07z | 黒瀬の帯留め金具 | 黒帯金具 | cs_tac.0 #997050 #79bdf1 *paw | 860 | 1 | 浮き桟橋の定番品。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.17 rel=14 mov=5 acc=-11 mount
    cs_tac_080 | 網倉の石畳金具 | 網石金具 | cs_tac.26 #657348 #eae5ba *helm | 11900 | 4 | 港の倉で整備した。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 rel=11 mov=5 acc=9 han=-5 mount
    cs_tac_081 | 黒瀬の横付け金具 | 黒横金具 | cs_tac.14 #784b43 #eb886b *paw | 5500 | 3 | 浮き桟橋の定番品。肩への響きが小さいが、装填に時間がかかる。 | slot=tac fits=long kg=0.12 han=14 rec=-14 rld=-14 mount
    cs_tac_082 | 水車の二階金具 | 水二金具 | cs_tac.27 #425262 #d4e9f7 *quarter | 1150 | 1 | 水車製。不調を起こしにくい。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.18 stl=18 rel=13 rec=15 rld=-5 mount
    cs_tac_083 | 潮待ちの滑り止め金具 | 潮滑金具 | cs_tac.0 #4d7569 #c1e4be *crab | 770 | 1 | 潮待ち製。撃った時の跳ねが浅い。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.07 han=14 rec=-7 stl=-8 rel=-10 mount
    cs_tac_084 | 緑湾の折り返し金具 | 緑折金具 | cs_tac.23 #546567 #d9d5fe *anchor | 11000 | 4 | 倉持ちの船主の特注品。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.17 han=17 acc=16 rec=12 mount
    cs_tac_085 | 舟渡しの石畳金具 | 舟石金具 | cs_tac.4 #5a704e #82d3d5 *gear | 3700 | 2 | 海辺で働く人に先に回された。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.18 rel=10 rec=-10 mov=11 acc=-6 rld=-12 mount
    cs_tac_086 | 片帆の二枚足金具 | 片二金具 | cs_tac.28 #784b43 #e5ae59 *flame | 14900 | 4 | 船の道具部屋で手入れされていた。撃った時の跳ねが浅いが、照準が戻りにくい。 | slot=tac fits=long kg=0.12 mov=11 rec=-17 stl=-9 mount
    cs_tac_087 | 千鳥の片持ち金具 | 千片金具 | cs_tac.15 #a98557 #94cbc3 *key | 15600 | 4 | 時化で遅れていた荷の一つ。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.14 stl=18 rld=13 han=-6 mount
    cs_tac_088 | 岬風の二股金具 | 岬二金具 | cs_tac.1 #6e627d #82d3d5 *leaf | 11400 | 4 | 船の整備帳に受領の印がある。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.23 rld=14 rec=-12 han=-6 mount
    cs_tac_089 | 南岸の斜め金具 | 南斜金具 | cs_tac.24 #88764a #e5ae59 *cat | 36700 | 5 | 荷札には入港の印が二つ。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.07 stl=14 acc=13 mov=6 han=-7 mount
    cs_tac_08a | 岩戸の低床金具 | 岩低金具 | cs_tac.11 #7c5853 #f59465 *mount | 2500 | 2 | 海霧の切れ間を縫って運び込んだ。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.19 mov=10 stl=8 rld=-7 mount
    cs_tac_08b | 南岸の二枚足金具 | 南二金具 | cs_tac.15 #997050 #82d3d5 *cat | 4650 | 3 | 荷札には入港の印が二つ。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.11 stl=15 rel=10 rec=-10 acc=-10 rld=-8 mount
    cs_tac_08c | 深瀬の石畳金具 | 深石金具 | cs_tac.1 #6a7180 #e5ae59 *anchor | 330 | 1 | 深瀬製。狙った点に集まる。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.21 mov=15 acc=6 stl=-15 rec=8 mount
    cs_tac_08d | 帆綱の板重ね金具 | 帆板金具 | cs_tac.54 #353b45 #e9ce88 *bars | 550 | 1 | 保管箱には小さな潮だまりの跡。光点で狙う。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.12 stl=16 rel=9 mov=-11 rld=-13 laser=1 mount
    cs_tac_08e | 夜波の帯留め金具 | 夜帯金具 | cs_tac.30 #546567 #94cbc3 *crab | 10500 | 4 | 桟橋の朝市に並ぶ品。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.16 han=13 acc=12 stl=-6 mount
    cs_tac_08f | 黒瀬の板重ね金具 | 黒板金具 | cs_tac.30 #717667 #eae5ba *paw | 320 | 1 | 浮き桟橋の定番品。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.14 rel=9 mov=10 han=-15 stl=-6 mount
    cs_tac_08g | 水車の細身金具 | 水細金具 | cs_tac.13 #425262 #79bdf1 *quarter | 1250 | 1 | 届け先の名だけ塩で消えた。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.19 rld=11 han=6 mov=-8 mount
    cs_tac_08h | 潮待ちの横溝金具 | 潮横金具 | cs_tac.45 #655446 #fae59f *crab | 9100 | 3 | 桟橋で拾った品書きにも載っていた。光点で狙う。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.05 han=15 rec=-7 rld=8 mov=-12 laser=1 mount
    cs_tac_08i | 朝凪の片持ち金具 | 朝片金具 | cs_tac.10 #935632 #eae5ba *fish | 780 | 1 | 潮が引いた時だけ開く工房から来た。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 rel=13 mov=9 han=-10 acc=-6 mount
    cs_tac_08j | 藻浜の高台金具 | 藻高金具 | cs_tac.29 #425262 #deadaf *leaf | 1600 | 2 | 渡し舟で島から届く。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.1 stl=11 mov=12 han=-15 mount
    cs_tac_08k | 朝凪の二枚足金具 | 朝二金具 | cs_tac.20 #465c67 #82d3d5 *fish | 4250 | 3 | 潮が引いた時だけ開く工房から来た。まとまりが良いが、不調が出やすい。 | slot=tac fits=hand kg=0.25 mov=15 acc=15 rld=-14 rel=-6 mount
    cs_tac_08l | 灰波の段付き金具 | 灰段金具 | cs_tac.34 #657348 #eb886b *paw | 37400 | 5 | 浜の組合が数をそろえた。光点で狙う。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.23 rel=15 acc=7 rec=-8 stl=-6 laser=1 mount
    cs_tac_08m | 油桟橋の格子金具 | 油格金具 | cs_tac.4 #5b7374 #fae59f *star4 | 11100 | 4 | 油桟橋製。撃った時の跳ねが浅い。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.09 rld=18 rec=-11 stl=8 mov=-15 mount
    cs_tac_08n | 黒瀬の伸び脚金具 | 黒伸金具 | cs_tac.14 #717667 #eae5ba *paw | 3000 | 2 | 浮き桟橋の定番品。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.26 stl=18 rel=16 rld=-13 acc=-6 mount
    cs_tac_08o | 網倉の穴あき金具 | 網穴金具 | cs_tac.24 #935632 #a5d4ad *helm | 2100 | 2 | 港の倉で整備した。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.15 rld=11 rel=10 stl=-9 mount
    cs_tac_08p | 水脈の片持ち金具 | 水片金具 | cs_tac.8 #a98557 #94cbc3 *crane | 3200 | 2 | 新しい包み紙の端に潮の跡。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 han=17 mov=6 rld=-10 mount
    cs_tac_08q | 霧明けの三角座金具 | 霧三金具 | cs_tac.8 #477476 #c1e4be *moon | 2000 | 2 | 橋のたもとの工員が分けてくれた。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.2 han=16 rel=13 mov=-8 rld=-9 mount
    cs_tac_08r | 橋守の穴あき金具 | 橋穴金具 | cs_tac.0 #a98557 #d9d5fe *flame | 600 | 1 | 波をかぶる職場からの注文品。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.06 rel=11 mov=8 rld=11 stl=-12 acc=-12 mount
    cs_tac_08s | 緑湾の高台金具 | 緑高金具 | cs_tac.25 #477476 #fca34e *anchor | 1650 | 2 | 倉持ちの船主の特注品。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.23 han=18 acc=10 mov=-14 rel=-5 mount
    cs_tac_08t | 岬風の斜め金具 | 岬斜金具 | cs_tac.5 #596985 #c1e4be *leaf | 2550 | 2 | 船の整備帳に受領の印がある。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.04 stl=10 mov=15 rel=10 han=-15 rec=7 mount
    cs_tac_08u | 水脈の二階金具 | 水二金具 | cs_tac.25 #667776 #94cbc3 *crane | 20500 | 4 | 新しい包み紙の端に潮の跡。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.18 han=15 rld=12 rel=13 stl=-13 mount
    cs_tac_08v | 潮輪の二階金具 | 潮二金具 | cs_tac.26 #477392 #e5ae59 *cat | 870 | 1 | 船頭が代金の代わりに置いていった。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.05 rld=16 rel=10 han=-5 rec=12 mount
    cs_tac_08w | 織潮の二階金具 | 織二金具 | cs_tac.20 #546551 #d9d5fe *gear | 3850 | 2 | 古い作業日誌の図案を起こした。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.23 rel=14 han=7 mov=-5 mount
    cs_tac_08x | 夕映の穴あき金具 | 夕穴金具 | cs_tac.19 #7e7261 #82d3d5 *note | 2950 | 2 | 引き揚げ船の整備班に好まれた。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=long kg=0.06 rel=12 rec=-6 rld=6 mov=-10 mount
    cs_tac_08y | 舟番のすそ広金具 | 舟す金具 | cs_tac.25 #7e7261 #c1e4be *snow | 1750 | 2 | 夜番の腰袋に収まっていた。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.2 mov=13 rec=-8 han=7 acc=-13 rld=-5 mount
    cs_tac_08z | 水鏡の平台金具 | 水平金具 | cs_tac.7 #346b77 #79bdf1 *ship | 3400 | 2 | 北向きの工房で一つずつ仕上げる。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.05 han=13 rld=7 stl=-5 mount
    cs_tac_090 | 白湾の高台金具 | 白高金具 | cs_tac.6 #477476 #deadaf *helm | 3600 | 2 | 故障した船の荷から回収した。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.13 stl=15 rld=6 rel=-6 mount
    cs_tac_091 | 緑湾の板重ね金具 | 緑板金具 | cs_tac.5 #6e627d #c1e4be *anchor | 4250 | 3 | 倉持ちの船主の特注品。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 rel=18 mov=17 rld=7 acc=-10 han=-15 mount
    cs_tac_092 | 貝殻の段付き金具 | 貝段金具 | cs_tac.5 #685b65 #fae59f *tower | 28200 | 4 | 積み荷には目印の白い糸が結ばれる。動作が安定するが、装填に時間がかかる。 | slot=tac fits=hand kg=0.26 stl=14 rel=15 mov=12 rld=-14 mount
    cs_tac_093 | 南岸の鉄橋金具 | 南鉄金具 | cs_tac.30 #88764a #82d3d5 *cat | 2300 | 2 | 荷札には入港の印が二つ。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.24 han=12 rel=8 mov=-7 mount
    cs_tac_094 | 舟番の小型金具 | 舟小金具 | cs_tac.38 #425262 #fca34e *snow | 5900 | 3 | 夜番の腰袋に収まっていた。光点で狙う。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.17 han=13 rel=7 acc=5 rec=9 laser=1 mount
    cs_tac_095 | 塩樽の中空金具 | 塩中金具 | cs_tac.15 #6a7180 #fae59f *maple | 540 | 1 | 長旅の末に浜へ届いた。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.1 rel=13 stl=8 rec=5 han=-12 mount
    cs_tac_096 | 油桟橋の折り返し金具 | 油折金具 | cs_tac.4 #835245 #e9ce88 *star4 | 50700 | 5 | 月に一便の小船で届く。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.04 stl=17 rel=8 acc=13 rld=-9 mount
    cs_tac_097 | 黒瀬の縦溝金具 | 黒縦金具 | cs_tac.4 #88764a #eae5ba *paw | 950 | 1 | 浮き桟橋の定番品。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 stl=7 rel=6 rld=7 rec=11 mount
    cs_tac_098 | 水鏡の二股金具 | 水二金具 | cs_tac.32 #927053 #a5d4ad *ship | 680 | 1 | 北向きの工房で一つずつ仕上げる。光点で狙う。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.23 rld=12 rel=11 acc=-7 stl=-13 laser=1 mount
    cs_tac_099 | 鯨骨の片持ち金具 | 鯨片金具 | cs_tac.11 #546567 #79bdf1 *flower | 39400 | 5 | 大橋の下の売店が取り寄せた。装填が速いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.13 rld=18 rec=-12 rel=12 mov=-12 mount
    cs_tac_09a | 水先の折り返し金具 | 水折金具 | cs_tac.23 #406498 #f59465 *eye | 1000 | 1 | 三つの島で持ち回りで作る。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 mov=9 rld=9 rec=10 mount
    cs_tac_09b | 潮輪の伸び脚金具 | 潮伸金具 | cs_tac.30 #667776 #c1e4be *cat | 5100 | 3 | 船頭が代金の代わりに置いていった。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.12 rel=16 rec=-12 rld=-8 mov=-5 mount
    cs_tac_09c | 油桟橋の肉抜き金具 | 油肉金具 | cs_tac.34 #5b7374 #deadaf *star4 | 3300 | 2 | 月に一便の小船で届く。光点で狙う。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.18 rld=15 han=12 stl=7 mov=-7 rel=-15 laser=1 mount
    cs_tac_09d | 塩樽の二枚足金具 | 塩二金具 | cs_tac.5 #6a7180 #fca34e *maple | 3250 | 2 | 長旅の末に浜へ届いた。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.25 rel=12 rld=8 rec=-6 stl=-13 mount
    cs_tac_09e | 明け浜の低床金具 | 明低金具 | cs_tac.31 #465c67 #c1e4be *tri | 370 | 1 | 船から船へと渡り歩いた。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.21 rld=13 mov=6 rel=-11 rec=7 mount
    cs_tac_09f | 水鏡の細身金具 | 水細金具 | cs_tac.12 #887158 #a5d4ad *ship | 760 | 1 | 北向きの工房で一つずつ仕上げる。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.04 stl=9 mov=5 han=5 rel=-15 mount
    cs_tac_09g | 水先の低床金具 | 水低金具 | cs_tac.18 #667776 #82d3d5 *eye | 500 | 1 | 三つの島で持ち回りで作る。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.13 han=10 stl=8 mov=-9 rel=-6 mount
    cs_tac_09h | 灰波の板重ね金具 | 灰板金具 | cs_tac.30 #657348 #94cbc3 *paw | 1800 | 2 | 浜の組合が数をそろえた。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.1 rld=13 rec=-7 han=-11 mount
    cs_tac_09i | 検潮の横溝金具 | 検横金具 | cs_tac.29 #935632 #f59465 *sun | 11100 | 4 | 油紙に包んで船で送る。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.12 mov=18 rec=-15 acc=-7 rel=-8 mount
    cs_tac_09j | 貝殻の格子金具 | 貝格金具 | cs_tac.22 #835245 #fae59f *tower | 510 | 1 | 積み荷には目印の白い糸が結ばれる。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=long kg=0.05 stl=15 rec=-9 mov=-10 rel=-13 mount
    cs_tac_09k | 銀笛の石畳金具 | 銀石金具 | cs_tac.1 #927053 #f59465 *wave | 7400 | 3 | あの夜、波止場に残された一品。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.27 rld=13 rel=10 rec=-6 mov=-5 stl=-5 mount
    cs_tac_09l | 浜影の小型金具 | 浜小金具 | cs_tac.3 #497264 #94cbc3 *bolt | 5700 | 3 | 船台の職人が選んだ。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.27 rel=16 han=17 acc=-12 mount
    cs_tac_09m | 砂舟の中空金具 | 砂中金具 | cs_tac.13 #7c5853 #d4e9f7 *crane | 2250 | 2 | 倉の床板の下から出てきた。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.27 mov=17 stl=9 acc=-13 mount
    cs_tac_09n | 鯨骨の平台金具 | 鯨平金具 | cs_tac.7 #546567 #79bdf1 *flower | 320 | 1 | 大橋の下の売店が取り寄せた。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=hand kg=0.18 rld=11 stl=13 rel=-11 han=-15 mount
    cs_tac_09o | 油桟橋の小型金具 | 油小金具 | cs_tac.11 #5b7374 #d4e9f7 *star4 | 590 | 1 | 月に一便の小船で届く。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.08 han=11 rld=5 stl=-6 rel=-7 mount
    cs_tac_09p | 片帆の片脚金具 | 片片金具 | cs_tac.10 #497264 #82d3d5 *flame | 2100 | 2 | 船の道具部屋で手入れされていた。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.2 rld=16 rec=-15 rel=-10 han=-13 mount
    cs_tac_09q | 検潮の折り返し金具 | 検折金具 | cs_tac.15 #5a704e #a5d4ad *sun | 480 | 1 | 油紙に包んで船で送る。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.04 han=12 rld=9 acc=-9 rec=6 mount
    cs_tac_09r | 漁り火の二階金具 | 漁二金具 | cs_tac.6 #6a7180 #f59465 *arrow | 4050 | 3 | 埠頭の修理会に出た品。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.1 han=8 rld=9 rel=5 rec=5 mount
    cs_tac_09s | 灰波の二枚足金具 | 灰二金具 | cs_tac.30 #425262 #e9ce88 *paw | 23400 | 4 | 浜の組合が数をそろえた。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.06 stl=17 rel=12 acc=15 mov=-9 rec=8 mount
    cs_tac_09t | 港外の二股金具 | 港二金具 | cs_tac.0 #465c67 #d4e9f7 *sun | 320 | 1 | 川を下って浜へ届く。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.27 rld=18 mov=6 rec=12 acc=-9 mount
    cs_tac_09u | 銀笛の斜め金具 | 銀斜金具 | cs_tac.16 #927053 #f59465 *wave | 34200 | 5 | あの夜、波止場に残された一品。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.22 mov=18 han=7 rec=-13 rel=-14 mount
    cs_tac_09v | 長浜の斜め金具 | 長斜金具 | cs_tac.57 #9c5549 #deadaf *maple | 2850 | 2 | 係留索の切れ端で包んであった。光点で狙う。すぐに構えられるが、不調が出やすい。 | slot=tac fits=long kg=0.14 han=12 rld=12 rel=-5 acc=-7 laser=1 mount
    cs_tac_09w | 橋守の伸び脚金具 | 橋伸金具 | cs_tac.29 #7c5853 #c1e4be *flame | 5900 | 3 | 波をかぶる職場からの注文品。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.16 rel=12 han=6 stl=9 rec=7 mount
    cs_tac_09x | 藍島の石畳金具 | 藍石金具 | cs_tac.7 #9c5549 #e9ce88 *fish | 1850 | 2 | 代金は港を出た時に払う約束だった。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.13 rld=11 han=11 acc=-9 mount
    cs_tac_09y | 波頭の板重ね金具 | 波板金具 | cs_tac.28 #6d7b92 #a5d4ad *wave | 3350 | 2 | 夜明けの船荷に紛れていた。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.26 han=12 rec=-9 mov=-8 mount
    cs_tac_09z | 朝凪の舟底金具 | 朝舟金具 | cs_tac.49 #596985 #eae5ba *fish | 5200 | 3 | 潮が引いた時だけ開く工房から来た。光点で狙う。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.26 rel=10 han=12 rec=6 laser=1 mount
    cs_tac_0a0 | 片帆の滑り止め金具 | 片滑金具 | cs_tac.24 #997050 #a5d4ad *flame | 2650 | 2 | 船の道具部屋で手入れされていた。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.08 mov=9 acc=5 han=9 rel=-5 rec=6 mount
    cs_tac_0a1 | 藻浜の片持ち金具 | 藻片金具 | cs_tac.1 #546551 #d9d5fe *leaf | 7100 | 3 | 渡し舟で島から届く。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.05 han=10 rel=16 rld=-6 mount
    cs_tac_0a2 | 西堤の片持ち金具 | 西片金具 | cs_tac.2 #835245 #e5ae59 *dot | 2950 | 2 | 船具屋の棚に長く置かれていた。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.09 rld=10 rec=-7 mov=6 acc=-9 mount
    cs_tac_0a3 | 朝凪の横溝金具 | 朝横金具 | cs_tac.39 #596985 #eae5ba *fish | 1100 | 1 | 潮が引いた時だけ開く工房から来た。光点で狙う。歩いても狙いがぶれにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.09 rel=11 han=7 mov=11 rld=-14 rec=10 laser=1 mount
    cs_tac_0a4 | 雨宿りの片持ち金具 | 雨片金具 | cs_tac.23 #7e7261 #d4e9f7 *bolt | 43900 | 5 | 入江の奥の工場で作られる。装填が速いが、照準が戻りにくい。 | slot=tac fits=long kg=0.12 rld=18 rel=10 rec=-16 han=-10 stl=-6 mount
    cs_tac_0a5 | 雨宿りの二階金具 | 雨二金具 | cs_tac.2 #417573 #deadaf *bolt | 860 | 1 | 入江の奥の工場で作られる。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.19 han=8 stl=5 rec=6 mount
    cs_tac_0a6 | 雲間の斜め金具 | 雲斜金具 | cs_tac.28 #7c5853 #d9d5fe *star4 | 4200 | 3 | その昔、灯台行きの船に積まれた。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 mov=12 rld=13 acc=-8 mount
    cs_tac_0a7 | 浮き橋の板重ね金具 | 浮板金具 | cs_tac.30 #7c5853 #fca34e *drop | 430 | 1 | 小島の工場の最後の出荷品。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.21 rld=12 mov=8 rec=7 stl=-11 mount
    cs_tac_0a8 | 麦舟の低床金具 | 麦低金具 | cs_tac.15 #717667 #79bdf1 *eye | 13800 | 4 | 港の決める検査を通った品。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.08 rld=18 rel=14 rec=6 mount
    cs_tac_0a9 | 灰波の滑り止め金具 | 灰滑金具 | cs_tac.11 #425262 #deadaf *paw | 36000 | 5 | 浜の組合が数をそろえた。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.2 rel=17 han=7 mov=11 stl=-6 mount
    cs_tac_0aa | 雨宿りの丸窓金具 | 雨丸金具 | cs_tac.6 #546551 #deadaf *bolt | 16100 | 4 | 入江の奥の工場で作られる。肩への響きが小さいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.11 rel=10 acc=6 rec=-10 han=-5 mount
    cs_tac_0ab | 浜影の片持ち金具 | 浜片金具 | cs_tac.13 #997050 #a5d4ad *bolt | 16000 | 4 | 浜影製。狙った点に集まる。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.07 han=18 rel=6 acc=13 rld=-8 rec=6 mount
    cs_tac_0ac | 明け浜の舟底金具 | 明舟金具 | cs_tac.16 #967f64 #c1e4be *tri | 760 | 1 | 船から船へと渡り歩いた。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.12 han=12 rel=8 rld=6 stl=-7 acc=-11 mount
    cs_tac_0ad | 水先の横付け金具 | 水横金具 | cs_tac.8 #7c5853 #82d3d5 *eye | 890 | 1 | 三つの島で持ち回りで作る。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.17 rel=16 stl=15 rec=-5 han=-15 acc=-13 mount
    cs_tac_0ae | 白湾の細身金具 | 白細金具 | cs_tac.7 #546567 #e9ce88 *helm | 1950 | 2 | 故障した船の荷から回収した。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.2 rld=10 stl=12 mov=-10 mount
    cs_tac_0af | 白湾の丸窓金具 | 白丸金具 | cs_tac.2 #546567 #94cbc3 *helm | 1300 | 1 | 故障した船の荷から回収した。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.18 stl=17 rld=13 rel=-12 han=-10 mount
    cs_tac_0ag | 残月の横付け金具 | 残横金具 | cs_tac.9 #5a704e #94cbc3 *hex | 320 | 1 | 出港前の船へ運ぶはずの品。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.23 rld=10 han=12 mov=-7 stl=-15 mount
    cs_tac_0ah | 橋守の中空金具 | 橋中金具 | cs_tac.13 #353b45 #d9d5fe *flame | 7400 | 3 | 波をかぶる職場からの注文品。撃った時の跳ねが浅いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.24 rld=13 rel=11 rec=-17 han=-10 stl=-15 mount
    cs_tac_0ai | 港外の格子金具 | 港格金具 | cs_tac.25 #477476 #94cbc3 *sun | 3400 | 2 | 川を下って浜へ届く。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.23 han=15 rel=8 stl=10 rld=-7 acc=-9 mount
    cs_tac_0aj | 黒瀬の二股金具 | 黒二金具 | cs_tac.28 #88764a #e9ce88 *paw | 4950 | 3 | 浮き桟橋の定番品。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.13 rld=9 rec=-6 rel=10 han=-9 mount
    cs_tac_0ak | 造船台の中空金具 | 造中金具 | cs_tac.20 #88764a #f59465 *band | 1900 | 2 | 埠頭の仲買が押さえた品。すぐに構えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.2 han=12 acc=5 rel=-8 mount
    cs_tac_0al | 塩樽の台座金具 | 塩台金具 | cs_tac.16 #927053 #fca34e *maple | 10200 | 3 | 長旅の末に浜へ届いた。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 han=13 stl=12 rel=8 acc=-9 mount
    cs_tac_0am | 飛沫の肉抜き金具 | 飛肉金具 | cs_tac.53 #685b65 #d4e9f7 *drop | 14100 | 4 | 旧い型を直して作った。光点で狙う。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=long kg=0.15 han=13 stl=5 rel=11 rld=-8 laser=1 mount
    cs_tac_0an | 岩戸の舟底金具 | 岩舟金具 | cs_tac.25 #667776 #82d3d5 *mount | 39100 | 5 | 海霧の切れ間を縫って運び込んだ。すぐに構えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.22 han=14 rec=-12 mov=12 rel=-12 mount
    cs_tac_0ao | 小舟の段付き金具 | 小段金具 | cs_tac.29 #784b43 #94cbc3 *crown | 6600 | 3 | 波打ち際の小さな店で売る。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 rel=9 stl=12 rld=12 acc=-11 mount
    cs_tac_0ap | 帆綱の斜め金具 | 帆斜金具 | cs_tac.5 #60738a #deadaf *bars | 340 | 1 | 保管箱には小さな潮だまりの跡。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.07 han=8 mov=8 acc=-14 mount
    cs_tac_0aq | 浮き橋の三角座金具 | 浮三金具 | cs_tac.46 #353b45 #fae59f *drop | 690 | 1 | 小島の工場の最後の出荷品。光点で狙う。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.04 mov=12 han=8 rel=-13 acc=-6 laser=1 mount
    cs_tac_0ar | 潮待ちの舟底金具 | 潮舟金具 | cs_tac.3 #655446 #deadaf *crab | 1050 | 1 | 桟橋で拾った品書きにも載っていた。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 mov=13 stl=14 rec=13 han=-6 mount
    cs_tac_0as | 小潮の角脚金具 | 小角金具 | cs_tac.29 #6e627d #d9d5fe *shield | 16600 | 4 | 運び手は渡し賃をこれで払った。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.07 stl=15 mov=11 acc=10 rld=-5 han=-10 mount
    cs_tac_0at | 塩樽の斜め金具 | 塩斜金具 | cs_tac.6 #6a7180 #c1e4be *maple | 8800 | 3 | 長旅の末に浜へ届いた。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.22 han=12 rel=5 acc=11 mov=-9 mount
    cs_tac_0au | 小舟の石畳金具 | 小石金具 | cs_tac.49 #784b43 #94cbc3 *crown | 6300 | 3 | 波打ち際の小さな店で売る。光点で狙う。肩への響きが小さいが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 rel=10 rec=-13 mov=-9 laser=1 mount
    cs_tac_0av | 麦舟の丸窓金具 | 麦丸金具 | cs_tac.19 #353b45 #82d3d5 *eye | 32500 | 5 | 港の決める検査を通った品。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.26 stl=11 han=7 rec=-14 acc=-5 mount
    cs_tac_0aw | 深瀬の小型金具 | 深小金具 | cs_tac.8 #346b77 #d9d5fe *anchor | 2350 | 2 | 油染みの荷札が古さを語る。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.12 rel=11 acc=5 han=-5 mount
    cs_tac_0ax | 油桟橋の段付き金具 | 油段金具 | cs_tac.2 #685b65 #94cbc3 *star4 | 3300 | 2 | 月に一便の小船で届く。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 rld=16 rel=13 acc=-11 mount
    cs_tac_0ay | 夜波の横溝金具 | 夜横金具 | cs_tac.13 #927053 #d4e9f7 *crab | 850 | 1 | 桟橋の朝市に並ぶ品。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 mov=10 acc=10 stl=9 rec=10 han=-15 mount
    cs_tac_0az | 東浜の細身金具 | 東細金具 | cs_tac.29 #5b7374 #d4e9f7 *ring | 3100 | 2 | 沖合の船団から届いた。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.14 stl=12 rec=-8 rld=7 acc=-12 mount
    cs_tac_0b0 | 西堤の鉄橋金具 | 西鉄金具 | cs_tac.30 #477392 #f59465 *dot | 12700 | 4 | 船具屋の棚に長く置かれていた。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.22 han=18 acc=13 stl=-11 mount
    cs_tac_0b1 | 鯨骨の丸窓金具 | 鯨丸金具 | cs_tac.14 #346b77 #79bdf1 *flower | 8800 | 3 | 大橋の下の売店が取り寄せた。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.21 rld=12 rel=5 stl=12 han=-8 mount
    cs_tac_0b2 | 残月の舟底金具 | 残舟金具 | cs_tac.13 #657348 #eb886b *hex | 990 | 1 | 出港前の船へ運ぶはずの品。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.25 rld=9 mov=5 rel=7 han=-15 mount
    cs_tac_0b3 | 水先の片持ち金具 | 水片金具 | cs_tac.28 #667776 #d9d5fe *eye | 1050 | 1 | 三つの島で持ち回りで作る。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.18 stl=13 han=8 mov=11 acc=-10 rld=-14 mount
    cs_tac_0b4 | 砂舟の二股金具 | 砂二金具 | cs_tac.19 #6d7b92 #e9ce88 *crane | 900 | 1 | 倉の床板の下から出てきた。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.05 mov=8 rel=5 acc=5 han=-7 stl=-7 mount
    cs_tac_0b5 | 雲間の丸窓金具 | 雲丸金具 | cs_tac.25 #667776 #d9d5fe *star4 | 1400 | 1 | その昔、灯台行きの船に積まれた。すぐに構えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.22 han=12 rec=-7 rel=-12 mount
    cs_tac_0b6 | 鯨骨の三角座金具 | 鯨三金具 | cs_tac.27 #346b77 #eb886b *flower | 400 | 1 | 大橋の下の売店が取り寄せた。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.13 han=9 acc=7 rec=14 mount
    cs_tac_0b7 | 浮き橋の角脚金具 | 浮角金具 | cs_tac.31 #353b45 #fae59f *drop | 2850 | 2 | 小島の工場の最後の出荷品。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.2 stl=16 rec=-11 acc=-9 rld=-5 mount
    cs_tac_0b8 | 岬風の折り返し金具 | 岬折金具 | cs_tac.18 #6e627d #c1e4be *leaf | 22100 | 4 | 船の整備帳に受領の印がある。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.06 han=14 mov=10 rec=-7 rld=-7 mount
    cs_tac_0b9 | 丸石の段付き金具 | 丸段金具 | cs_tac.14 #5b7374 #a5d4ad *star | 2500 | 2 | 一年越しに注文主へ届いた。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.2 mov=17 stl=14 rel=-12 rld=-9 mount
    cs_tac_0ba | 白湾の鉄橋金具 | 白鉄金具 | cs_tac.10 #465c67 #d4e9f7 *helm | 900 | 1 | 故障した船の荷から回収した。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 rel=15 han=6 rec=12 mount
    cs_tac_0bb | 貝殻の鉄橋金具 | 貝鉄金具 | cs_tac.1 #4d7569 #deadaf *tower | 1800 | 2 | 積み荷には目印の白い糸が結ばれる。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.23 stl=11 rec=-13 mov=7 acc=-14 han=-7 mount
    cs_tac_0bc | 藻浜の帯留め金具 | 藻帯金具 | cs_tac.21 #7e7261 #c1e4be *leaf | 770 | 1 | 渡し舟で島から届く。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.08 stl=16 rld=14 rec=11 mov=-10 mount
    cs_tac_0bd | 港外の小型金具 | 港小金具 | cs_tac.44 #9c5549 #79bdf1 *sun | 2900 | 2 | 川を下って浜へ届く。光点で狙う。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.18 rld=15 han=11 mov=10 stl=-13 rec=11 laser=1 mount
    cs_tac_0be | 塩樽の片持ち金具 | 塩片金具 | cs_tac.25 #5b7374 #fae59f *maple | 680 | 1 | 長旅の末に浜へ届いた。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.12 mov=11 rec=-9 stl=-8 acc=-9 mount
    cs_tac_0bf | 丸石の穴あき金具 | 丸穴金具 | cs_tac.27 #6d7b92 #eae5ba *star | 2600 | 2 | 一年越しに注文主へ届いた。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.23 rel=18 mov=11 rld=-10 rec=6 mount
    cs_tac_0bg | 小潮の段付き金具 | 小段金具 | cs_tac.21 #596985 #fca34e *shield | 370 | 1 | 運び手は渡し賃をこれで払った。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.2 stl=18 han=14 mov=-14 acc=-13 mount
    cs_tac_0bh | 舟番の段付き金具 | 舟段金具 | cs_tac.58 #88764a #96d0d4 *snow | 7800 | 3 | 舟番製。光点で狙う。装填が速い。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.09 rld=13 han=14 rec=8 laser=1 mount
    cs_tac_0bi | 灰島の丸窓金具 | 灰丸金具 | cs_tac.3 #935632 #d9d5fe *snow | 1100 | 1 | 木箱の内側に届け先の地図がある。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=long kg=0.17 stl=14 rel=8 mov=-13 mount
    cs_tac_0bj | 底引きの二枚足金具 | 底二金具 | cs_tac.20 #997050 #d4e9f7 *crown | 8500 | 3 | 渡りの船が浜へ残した。肩への響きが小さいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.21 rld=10 rec=-15 han=-8 mount
    cs_tac_0bk | 沖針の平台金具 | 沖平金具 | cs_tac.25 #927053 #e5ae59 *star | 4250 | 3 | 見本市でひときわ目を引いた。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.24 rel=10 stl=9 han=13 rec=13 mount
    cs_tac_0bl | 港外の石畳金具 | 港石金具 | cs_tac.47 #6e627d #94cbc3 *sun | 570 | 1 | 川を下って浜へ届く。光点で狙う。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.13 stl=15 han=6 rel=-15 mov=-6 laser=1 mount
    cs_tac_0bm | 岬風の低床金具 | 岬低金具 | cs_tac.15 #967f64 #c1e4be *leaf | 16900 | 4 | 船の整備帳に受領の印がある。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.11 stl=14 rel=8 rec=-8 rld=-7 mount
    cs_tac_0bn | 造船台の片持ち金具 | 造片金具 | cs_tac.8 #784b43 #82d3d5 *band | 79000 | 5 | 埠頭の仲買が押さえた品。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.22 rel=14 stl=15 mov=16 rec=9 mount
    cs_tac_0bo | 造船台の石畳金具 | 造石金具 | cs_tac.18 #7e7261 #82d3d5 *band | 1850 | 2 | 埠頭の仲買が押さえた品。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.05 rel=12 mov=7 han=-9 mount
    cs_tac_0bp | 検潮の舟底金具 | 検舟金具 | cs_tac.11 #5a704e #eb886b *sun | 4400 | 3 | 油紙に包んで船で送る。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.23 rld=12 mov=11 acc=5 han=-14 mount
    cs_tac_0bq | 名残浦の横付け金具 | 名横金具 | cs_tac.31 #4d7569 #96d0d4 *bird | 1250 | 1 | 海沿いの作業場で仕上げた。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.17 stl=11 rec=-9 acc=-5 han=-8 mount
    cs_tac_0br | 貝殻の帯留め金具 | 貝帯金具 | cs_tac.14 #4d7569 #fca34e *tower | 1950 | 2 | 積み荷には目印の白い糸が結ばれる。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 han=12 rec=-7 rld=-10 mount
    cs_tac_0bs | 白湾の二階金具 | 白二金具 | cs_tac.18 #6e627d #e9ce88 *helm | 2650 | 2 | 故障した船の荷から回収した。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.2 stl=13 rec=-8 han=10 acc=-8 rld=-10 mount
    cs_tac_0bt | 藍島の片持ち金具 | 藍片金具 | cs_tac.14 #346b77 #e9ce88 *fish | 6800 | 3 | 代金は港を出た時に払う約束だった。装填が速いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.2 rld=16 rec=-8 mov=-6 mount
    cs_tac_0bu | 沖針の折り返し金具 | 沖折金具 | cs_tac.28 #655446 #f59465 *star | 7000 | 3 | 見本市でひときわ目を引いた。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.18 han=17 stl=13 mov=13 rec=15 rld=-7 mount
    cs_tac_0bv | 黒瀬の斜め金具 | 黒斜金具 | cs_tac.3 #717667 #eae5ba *paw | 79000 | 5 | 浮き桟橋の定番品。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.24 rel=18 han=13 acc=16 stl=-8 rld=-7 mount
    cs_tac_0bw | 雨宿りの横溝金具 | 雨横金具 | cs_tac.12 #7e7261 #deadaf *bolt | 1400 | 1 | 雨宿り製。撃った時の跳ねが浅い。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=hand kg=0.26 stl=16 rec=-10 rel=-10 acc=-8 mount
    cs_tac_0bx | 水脈の高台金具 | 水高金具 | cs_tac.28 #667776 #fae59f *crane | 950 | 1 | 新しい包み紙の端に潮の跡。まとまりが良いが、不調が出やすい。 | slot=tac fits=long kg=0.21 rld=9 acc=12 han=8 stl=-14 rel=-12 mount
    cs_tac_0by | 浮き橋の縦溝金具 | 浮縦金具 | cs_tac.22 #a98557 #deadaf *drop | 1100 | 1 | 浮き橋製。歩きながら狙いやすい。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.26 stl=15 mov=9 han=8 rld=-9 rec=14 mount
    cs_tac_0bz | 灰島の三角座金具 | 灰三金具 | cs_tac.0 #935632 #d9d5fe *snow | 1800 | 2 | 木箱の内側に届け先の地図がある。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.19 mov=11 rel=6 acc=8 rec=9 rld=-7 mount
    cs_tac_0c0 | 砂舟の滑り止め金具 | 砂滑金具 | cs_tac.21 #7c5853 #79bdf1 *crane | 880 | 1 | 倉の床板の下から出てきた。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.16 rel=13 acc=12 rld=-15 rec=6 mount
    cs_tac_0c1 | 千鳥の高台金具 | 千高金具 | cs_tac.13 #353b45 #eb886b *key | 2000 | 2 | 時化で遅れていた荷の一つ。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.07 rel=12 mov=12 stl=-8 acc=-5 mount
    cs_tac_0c2 | 舟番の低床金具 | 舟低金具 | cs_tac.14 #546551 #96d0d4 *snow | 41500 | 5 | 舟番製。照準がすっと戻る。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.15 rel=18 han=7 stl=15 acc=-7 mount
    cs_tac_0c3 | 夕映の片脚金具 | 夕片金具 | cs_tac.21 #88764a #82d3d5 *note | 1600 | 2 | 引き揚げ船の整備班に好まれた。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.15 rel=16 acc=11 stl=-11 mov=-8 mount
    cs_tac_0c4 | 砂時計の斜め金具 | 砂斜金具 | cs_tac.60 #406498 #82d3d5 *bird | 510 | 1 | 出荷の日に大雨が降った。光点で狙う。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.18 rel=10 han=5 stl=-10 mov=-5 laser=1 mount
    cs_tac_0c5 | 雨宿りの段付き金具 | 雨段金具 | cs_tac.28 #7e7261 #d4e9f7 *bolt | 2400 | 2 | 入江の奥の工場で作られる。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.25 rel=12 rld=9 mov=9 rec=15 mount
    cs_tac_0c6 | 深瀬の片脚金具 | 深片金具 | cs_tac.13 #887158 #c1e4be *anchor | 3050 | 2 | 油染みの荷札が古さを語る。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.2 stl=13 rec=-10 rel=-12 mount
    cs_tac_0c7 | 舟渡しの板重ね金具 | 舟板金具 | cs_tac.16 #5a704e #96d0d4 *gear | 320 | 1 | 舟渡し製。歩きながら狙いやすい。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 mov=10 rec=-5 han=11 acc=-13 stl=-14 mount
    cs_tac_0c8 | 緑湾の角脚金具 | 緑角金具 | cs_tac.63 #6e627d #c1e4be *anchor | 2800 | 2 | 倉持ちの船主の特注品。光点で狙う。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.26 rld=13 han=10 rel=9 rec=7 acc=-10 laser=1 mount
    cs_tac_0c9 | 造船台の片脚金具 | 造片金具 | cs_tac.29 #88764a #82d3d5 *band | 3300 | 2 | 埠頭の仲買が押さえた品。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 stl=11 han=7 rec=-8 rld=-14 mount
    cs_tac_0ca | 東浜の丸窓金具 | 東丸金具 | cs_tac.23 #655446 #deadaf *ring | 1200 | 1 | 東浜製。撃った時の跳ねが浅い。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.21 stl=7 rel=9 rec=-7 han=-7 rld=-10 mount
    cs_tac_0cb | 港外の帯留め金具 | 港帯金具 | cs_tac.15 #9c5549 #eb886b *sun | 1150 | 1 | 川を下って浜へ届く。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.23 rel=12 han=13 mov=-5 rld=-12 mount
    cs_tac_0cc | 浮き橋の格子金具 | 浮格金具 | cs_tac.50 #a98557 #d4e9f7 *drop | 2450 | 2 | 小島の工場の最後の出荷品。光点で狙う。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.15 han=17 acc=6 stl=-15 laser=1 mount
    cs_tac_0cd | 織潮の二枚足金具 | 織二金具 | cs_tac.28 #997050 #fca34e *gear | 1400 | 1 | 古い作業日誌の図案を起こした。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.19 han=18 stl=6 rel=-7 acc=-7 mount
    cs_tac_0ce | 水脈の台座金具 | 水台金具 | cs_tac.25 #a98557 #94cbc3 *crane | 560 | 1 | 新しい包み紙の端に潮の跡。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.12 rel=18 acc=6 mov=-11 rld=-10 mount
    cs_tac_0cf | 南岸の段付き金具 | 南段金具 | cs_tac.20 #997050 #96d0d4 *cat | 340 | 1 | 荷札には入港の印が二つ。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.13 mov=8 han=6 rec=7 stl=-7 mount
    cs_tac_0cg | 朝凪の小型金具 | 朝小金具 | cs_tac.27 #935632 #a5d4ad *fish | 40700 | 5 | 朝凪製。狙った点に集まる。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.23 mov=18 acc=12 rld=11 rec=7 rel=-7 mount
    cs_tac_0ch | 浮き橋の鉄橋金具 | 浮鉄金具 | cs_tac.0 #a98557 #c1e4be *drop | 490 | 1 | 小島の工場の最後の出荷品。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.08 stl=14 rel=10 han=-13 acc=-7 mount
    cs_tac_0ci | 丸石の平台金具 | 丸平金具 | cs_tac.14 #6d7b92 #a5d4ad *star | 7300 | 3 | 一年越しに注文主へ届いた。肩への響きが小さいが、照準が戻りにくい。 | slot=tac fits=long kg=0.21 rld=14 rec=-15 stl=-8 rel=-5 mount
    cs_tac_0cj | 千鳥の肉抜き金具 | 千肉金具 | cs_tac.29 #60738a #d4e9f7 *key | 3100 | 2 | 時化で遅れていた荷の一つ。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.11 mov=13 rec=-8 rel=11 rld=-13 acc=-7 mount
    cs_tac_0ck | 長浜の中空金具 | 長中金具 | cs_tac.24 #477476 #94cbc3 *maple | 2100 | 2 | 係留索の切れ端で包んであった。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.17 stl=10 mov=9 rld=11 rec=11 han=-6 mount
    cs_tac_0cl | 藻浜の片脚金具 | 藻片金具 | cs_tac.7 #417573 #c1e4be *leaf | 5900 | 3 | 渡し舟で島から届く。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.25 stl=12 rel=8 mov=11 rld=-8 rec=5 mount
    cs_tac_0cm | 水鏡の高台金具 | 水高金具 | cs_tac.9 #6a7180 #82d3d5 *ship | 2000 | 2 | 北向きの工房で一つずつ仕上げる。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.2 rld=10 han=6 mov=10 rec=13 mount
    cs_tac_0cn | 砂舟の舟底金具 | 砂舟金具 | cs_tac.12 #406498 #79bdf1 *crane | 560 | 1 | 倉の床板の下から出てきた。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.18 mov=17 han=16 rec=12 acc=-14 mount
    cs_tac_0co | 小潮の低床金具 | 小低金具 | cs_tac.0 #465c67 #fca34e *shield | 10200 | 3 | 運び手は渡し賃をこれで払った。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.12 mov=17 rel=14 rec=9 mount
    cs_tac_0cp | 水脈の縦溝金具 | 水縦金具 | cs_tac.22 #60738a #deadaf *crane | 1450 | 1 | 新しい包み紙の端に潮の跡。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.08 rel=18 han=15 rec=9 acc=-10 mount
    cs_tac_0cq | 渡り瀬の板重ね金具 | 渡板金具 | cs_tac.22 #935632 #eae5ba *flower | 1750 | 2 | 箱に出荷の日だけを打った。すぐに構えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.1 han=12 acc=7 mov=11 stl=-9 rel=-14 mount
    cs_tac_0cr | 霧明けのすそ広金具 | 霧す金具 | cs_tac.12 #477476 #fca34e *moon | 320 | 1 | 橋のたもとの工員が分けてくれた。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.18 han=14 rel=6 mov=-13 rec=5 mount
    cs_tac_0cs | 浮き橋の中空金具 | 浮中金具 | cs_tac.0 #477392 #d4e9f7 *drop | 1550 | 2 | 小島の工場の最後の出荷品。肩への響きが小さいが、不調が出やすい。 | slot=tac fits=long kg=0.17 rld=10 rec=-10 mov=9 han=-10 rel=-13 mount
    cs_tac_0ct | 灰波の丸窓金具 | 灰丸金具 | cs_tac.30 #417573 #94cbc3 *paw | 74000 | 5 | 浜の組合が数をそろえた。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.21 han=17 mov=13 stl=13 rld=-10 mount
    cs_tac_0cu | 麦舟の角脚金具 | 麦角金具 | cs_tac.14 #717667 #79bdf1 *eye | 1150 | 1 | 港の決める検査を通った品。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.18 mov=12 rel=5 rec=9 mount
    cs_tac_0cv | 岩戸の横付け金具 | 岩横金具 | cs_tac.61 #406498 #96d0d4 *mount | 2700 | 2 | 海霧の切れ間を縫って運び込んだ。光点で狙う。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.08 rld=9 stl=13 han=-12 laser=1 mount
    cs_tac_0cw | 小潮の片持ち金具 | 小片金具 | cs_tac.8 #967f64 #e5ae59 *shield | 6000 | 3 | 運び手は渡し賃をこれで払った。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.14 mov=17 rld=12 acc=-10 mount
    cs_tac_0cx | 底引きの斜め金具 | 底斜金具 | cs_tac.24 #425262 #fae59f *crown | 1150 | 1 | 渡りの船が浜へ残した。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.04 mov=14 rec=-8 stl=-11 han=-7 mount
    cs_tac_0cy | 浜影の二股金具 | 浜二金具 | cs_tac.3 #717667 #94cbc3 *bolt | 720 | 1 | 船台の職人が選んだ。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.21 han=14 stl=5 rec=12 mount
    cs_tac_0cz | 白湾の格子金具 | 白格金具 | cs_tac.56 #967f64 #d4e9f7 *helm | 15600 | 4 | 故障した船の荷から回収した。光点で狙う。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.18 stl=17 han=12 acc=-6 laser=1 mount
    cs_tac_0d0 | 水車の中空金具 | 水中金具 | cs_tac.18 #5a704e #79bdf1 *quarter | 5000 | 3 | 届け先の名だけ塩で消えた。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=long kg=0.14 han=18 rel=10 rld=-11 mount
    cs_tac_0d1 | 舟番の舟底金具 | 舟舟金具 | cs_tac.15 #7e7261 #c1e4be *snow | 4200 | 3 | 舟番製。照準がすっと戻る。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.07 mov=12 han=9 stl=10 acc=-13 mount
    cs_tac_0d2 | 橋守の鉄橋金具 | 橋鉄金具 | cs_tac.22 #7c5853 #c1e4be *flame | 4650 | 3 | 波をかぶる職場からの注文品。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=hand kg=0.04 stl=11 rec=-8 rel=9 rld=-13 mount
    cs_tac_0d3 | 深瀬の横付け金具 | 深横金具 | cs_tac.61 #9c5549 #c1e4be *anchor | 660 | 1 | 油染みの荷札が古さを語る。光点で狙う。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=long kg=0.26 stl=8 rel=5 mov=-11 laser=1 mount
    cs_tac_0d4 | 波頭の縦溝金具 | 波縦金具 | cs_tac.25 #835245 #a5d4ad *wave | 27100 | 4 | 夜明けの船荷に紛れていた。まとまりが良いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.13 han=12 acc=12 rld=9 mov=-7 mount
    cs_tac_0d5 | 雨宿りの舟底金具 | 雨舟金具 | cs_tac.17 #425262 #fae59f *bolt | 3700 | 2 | 入江の奥の工場で作られる。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.16 stl=12 mov=8 rld=8 acc=-11 mount
    cs_tac_0d6 | 塩樽の小型金具 | 塩小金具 | cs_tac.16 #6a7180 #fca34e *maple | 1750 | 2 | 長旅の末に浜へ届いた。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.19 stl=15 rec=-13 rel=-5 acc=-13 mount
    cs_tac_0d7 | 白湾の三角座金具 | 白三金具 | cs_tac.18 #546567 #e9ce88 *helm | 5100 | 3 | 故障した船の荷から回収した。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.11 rld=15 rel=9 rec=-11 han=-6 acc=-11 mount
    cs_tac_0d8 | 小潮の肉抜き金具 | 小肉金具 | cs_tac.26 #967f64 #96d0d4 *shield | 4500 | 3 | 運び手は渡し賃をこれで払った。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.16 rld=11 han=10 stl=12 rec=7 mov=-7 mount
    cs_tac_0d9 | 白湾の二枚足金具 | 白二金具 | cs_tac.22 #465c67 #deadaf *helm | 430 | 1 | 故障した船の荷から回収した。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.2 rel=10 rec=-5 acc=-12 mount
    cs_tac_0da | 油桟橋の片脚金具 | 油片金具 | cs_tac.13 #6d7b92 #e9ce88 *star4 | 11700 | 4 | 月に一便の小船で届く。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.24 rld=13 han=14 rec=-13 mov=-11 rel=-8 mount
    cs_tac_0db | 東浜の平台金具 | 東平金具 | cs_tac.31 #4d7569 #fca34e *ring | 2550 | 2 | 沖合の船団から届いた。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.11 han=7 rld=10 mov=8 rec=5 rel=-7 mount
    cs_tac_0dc | 灰波の帯留め金具 | 灰帯金具 | cs_tac.11 #546551 #d4e9f7 *paw | 430 | 1 | 浜の組合が数をそろえた。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.16 rld=13 han=5 stl=6 acc=-12 mov=-7 mount
    cs_tac_0dd | 鯨骨の低床金具 | 鯨低金具 | cs_tac.29 #346b77 #94cbc3 *flower | 1500 | 2 | 大橋の下の売店が取り寄せた。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 stl=14 han=9 acc=-11 mount
    cs_tac_0de | 霧明けの板重ね金具 | 霧板金具 | cs_tac.24 #477476 #fca34e *moon | 2000 | 2 | 橋のたもとの工員が分けてくれた。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.24 stl=18 rec=-11 han=-12 rld=-9 mount
    cs_tac_0df | 橋守の帯留め金具 | 橋帯金具 | cs_tac.16 #353b45 #c1e4be *flame | 460 | 1 | 橋守製。狙った点に集まる。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.23 stl=9 acc=5 rld=-8 rec=5 mount
    cs_tac_0dg | 帆綱の丸窓金具 | 帆丸金具 | cs_tac.4 #497264 #deadaf *bars | 1000 | 1 | 保管箱には小さな潮だまりの跡。装填が速いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.2 han=8 rld=10 rel=8 rec=11 mov=-5 mount
    cs_tac_0dh | 小舟の小型金具 | 小小金具 | cs_tac.19 #60738a #94cbc3 *crown | 1500 | 2 | 波打ち際の小さな店で売る。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.22 rel=16 stl=8 han=-8 rld=-7 mount
    cs_tac_0di | 名残浦の中空金具 | 名中金具 | cs_tac.11 #5b7374 #e5ae59 *bird | 970 | 1 | 海沿いの作業場で仕上げた。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.16 rel=11 han=9 acc=6 rld=-11 stl=-10 mount
    cs_tac_0dj | 夕貝の二股金具 | 夕二金具 | cs_tac.30 #927053 #d9d5fe *moon | 4050 | 3 | 夜市にだけ荷を出す職人の品。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.18 rel=8 stl=11 acc=6 rld=-11 mount
    cs_tac_0dk | 麦舟の鉄橋金具 | 麦鉄金具 | cs_tac.21 #784b43 #82d3d5 *eye | 26600 | 4 | 港の決める検査を通った品。肩への響きが小さいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.05 rld=11 rec=-14 stl=13 acc=-5 rel=-7 mount
    cs_tac_0dl | 造船台の折り返し金具 | 造折金具 | cs_tac.9 #7e7261 #82d3d5 *band | 610 | 1 | 埠頭の仲買が押さえた品。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.07 mov=12 rec=-7 acc=-11 han=-5 mount
    cs_tac_0dm | 緑湾の縦溝金具 | 緑縦金具 | cs_tac.59 #6e627d #fae59f *anchor | 10600 | 4 | 倉持ちの船主の特注品。光点で狙う。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.08 stl=11 rld=14 mov=9 rel=-10 rec=5 laser=1 mount
    cs_tac_0dn | 舟渡しの滑り止め金具 | 舟滑金具 | cs_tac.31 #417573 #82d3d5 *gear | 3100 | 2 | 海辺で働く人に先に回された。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.21 rld=16 mov=9 rel=-12 mount
    cs_tac_0do | 造船台の平台金具 | 造平金具 | cs_tac.17 #7e7261 #e5ae59 *band | 1400 | 1 | 埠頭の仲買が押さえた品。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.11 stl=10 mov=12 rel=-15 mount
    cs_tac_0dp | 砂時計の片脚金具 | 砂片金具 | cs_tac.12 #685b65 #79bdf1 *bird | 3750 | 2 | 出荷の日に大雨が降った。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.05 han=16 acc=5 mov=7 rec=12 mount
    cs_tac_0dq | 南岸のすそ広金具 | 南す金具 | cs_tac.63 #784b43 #eae5ba *cat | 9100 | 3 | 荷札には入港の印が二つ。光点で狙う。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.13 mov=16 rec=-8 stl=-10 laser=1 mount
    cs_tac_0dr | 砂舟の折り返し金具 | 砂折金具 | cs_tac.11 #6d7b92 #d4e9f7 *crane | 9800 | 3 | 倉の床板の下から出てきた。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.17 han=10 rel=12 mov=10 acc=-9 mount
    cs_tac_0ds | 灰波の片持ち金具 | 灰片金具 | cs_tac.18 #425262 #e9ce88 *paw | 2400 | 2 | 浜の組合が数をそろえた。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.2 mov=12 rel=6 rld=8 acc=-12 mount
    cs_tac_0dt | 緑湾の肉抜き金具 | 緑肉金具 | cs_tac.10 #967f64 #c1e4be *anchor | 6600 | 3 | 倉持ちの船主の特注品。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.26 rel=14 rld=9 acc=10 rec=13 mount
    cs_tac_0du | 小潮のすそ広金具 | 小す金具 | cs_tac.61 #465c67 #fca34e *shield | 680 | 1 | 運び手は渡し賃をこれで払った。光点で狙う。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.07 han=7 rld=5 stl=-11 laser=1 mount
    cs_tac_0dv | 残月の二股金具 | 残二金具 | cs_tac.19 #417573 #94cbc3 *hex | 350 | 1 | 出港前の船へ運ぶはずの品。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.25 stl=11 rld=6 rel=-12 mov=-5 mount
    cs_tac_0dw | 貝殻の縦溝金具 | 貝縦金具 | cs_tac.30 #835245 #d4e9f7 *tower | 2600 | 2 | 積み荷には目印の白い糸が結ばれる。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.06 han=10 stl=14 rec=-7 acc=-8 rel=-10 mount
    cs_tac_0dx | 西堤の舟底金具 | 西舟金具 | cs_tac.28 #477392 #a5d4ad *dot | 2000 | 2 | 船具屋の棚に長く置かれていた。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.16 rld=16 acc=15 rel=-15 rec=7 mount
    cs_tac_0dy | 潮待ちの低床金具 | 潮低金具 | cs_tac.11 #5b7374 #fae59f *crab | 64700 | 5 | 桟橋で拾った品書きにも載っていた。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.19 rld=16 mov=15 rec=-6 han=-6 mount
    cs_tac_0dz | 波頭の舟底金具 | 波舟金具 | cs_tac.4 #6d7b92 #eb886b *wave | 3700 | 2 | 夜明けの船荷に紛れていた。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.23 han=16 acc=8 rec=5 rel=-5 mount
    cs_tac_0e0 | 緑湾の三角座金具 | 緑三金具 | cs_tac.9 #465c67 #deadaf *anchor | 400 | 1 | 倉持ちの船主の特注品。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.25 stl=11 rec=-9 rel=-13 acc=-7 mount
    cs_tac_0e1 | 水先の斜め金具 | 水斜金具 | cs_tac.24 #477392 #d9d5fe *eye | 610 | 1 | 三つの島で持ち回りで作る。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.25 stl=9 rld=11 mov=-15 mount
    cs_tac_0e2 | 名残浦の鉄橋金具 | 名鉄金具 | cs_tac.14 #887158 #96d0d4 *bird | 23900 | 4 | 海沿いの作業場で仕上げた。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.07 stl=18 rld=11 rec=-8 acc=-9 mount
    cs_tac_0e3 | 漁り火の格子金具 | 漁格金具 | cs_tac.7 #6a7180 #f59465 *arrow | 2900 | 2 | 埠頭の修理会に出た品。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.22 rld=12 acc=11 rec=10 mount
    cs_tac_0e4 | 麦舟の細身金具 | 麦細金具 | cs_tac.11 #353b45 #f59465 *eye | 320 | 1 | 港の決める検査を通った品。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.14 rel=13 rec=-12 acc=-11 rld=-15 mount
    cs_tac_0e5 | 渡り瀬の格子金具 | 渡格金具 | cs_tac.4 #596985 #a5d4ad *flower | 410 | 1 | 箱に出荷の日だけを打った。装填が速いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.05 rld=14 han=7 mov=-7 stl=-12 mount
    cs_tac_0e6 | 橋守の段付き金具 | 橋段金具 | cs_tac.28 #7c5853 #82d3d5 *flame | 620 | 1 | 波をかぶる職場からの注文品。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 han=18 rld=6 mov=-11 stl=-8 mount
    cs_tac_0e7 | 丸石の台座金具 | 丸台金具 | cs_tac.21 #685b65 #eb886b *star | 2450 | 2 | 丸石製。照準がすっと戻る。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.25 rel=11 stl=10 acc=8 rec=6 han=-11 mount
    cs_tac_0e8 | 砂舟の肉抜き金具 | 砂肉金具 | cs_tac.4 #406498 #d4e9f7 *crane | 860 | 1 | 倉の床板の下から出てきた。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.19 han=8 stl=10 acc=-10 mount
    cs_tac_0e9 | 灰島の鉄橋金具 | 灰鉄金具 | cs_tac.8 #657348 #f59465 *snow | 640 | 1 | 木箱の内側に届け先の地図がある。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.16 han=11 mov=5 rld=8 rec=11 acc=-6 mount
    cs_tac_0ea | 長浜の小型金具 | 長小金具 | cs_tac.31 #346b77 #94cbc3 *maple | 40800 | 5 | 係留索の切れ端で包んであった。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.25 rld=15 rec=-14 stl=15 rel=-9 acc=-6 mount
    cs_tac_0eb | 西堤の中空金具 | 西中金具 | cs_tac.2 #406498 #a5d4ad *dot | 730 | 1 | 船具屋の棚に長く置かれていた。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.27 rel=8 mov=5 stl=-9 mount
    cs_tac_0ec | 灰島のすそ広金具 | 灰す金具 | cs_tac.3 #657348 #f59465 *snow | 450 | 1 | 木箱の内側に届け先の地図がある。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.13 rel=15 mov=10 rld=-14 stl=-11 mount
    cs_tac_0ed | 夕映の小型金具 | 夕小金具 | cs_tac.49 #88764a #c1e4be *note | 630 | 1 | 引き揚げ船の整備班に好まれた。光点で狙う。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.23 han=15 rec=-11 rld=-15 rel=-14 laser=1 mount
    cs_tac_0ee | 夕映の角脚金具 | 夕角金具 | cs_tac.12 #717667 #e5ae59 *note | 1150 | 1 | 引き揚げ船の整備班に好まれた。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.19 han=17 rld=17 acc=-12 mov=-10 mount
    cs_tac_0ef | 白湾の伸び脚金具 | 白伸金具 | cs_tac.26 #546567 #d4e9f7 *helm | 8300 | 3 | 故障した船の荷から回収した。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.21 mov=12 rld=12 rel=-5 mount
    cs_tac_0eg | 帆綱の片脚金具 | 帆片金具 | cs_tac.31 #353b45 #e9ce88 *bars | 470 | 1 | 保管箱には小さな潮だまりの跡。狙った点に集まるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.13 stl=8 acc=12 mov=-7 rld=-14 mount
    cs_tac_0eh | 藍島の横付け金具 | 藍横金具 | cs_tac.48 #477476 #e9ce88 *fish | 900 | 1 | 代金は港を出た時に払う約束だった。光点で狙う。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.23 stl=9 mov=6 han=10 rel=-11 acc=-10 laser=1 mount
    cs_tac_0ei | 朝凪の平台金具 | 朝平金具 | cs_tac.22 #6e627d #eae5ba *fish | 470 | 1 | 潮が引いた時だけ開く工房から来た。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=long kg=0.14 stl=10 rec=-5 mov=-13 mount
    cs_tac_0ej | 砂時計のすそ広金具 | 砂す金具 | cs_tac.26 #835245 #eae5ba *bird | 320 | 1 | 出荷の日に大雨が降った。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.13 stl=16 rel=7 han=-9 rld=-15 mount
    cs_tac_0ek | 水脈の横溝金具 | 水横金具 | cs_tac.11 #477392 #fae59f *crane | 9000 | 3 | 新しい包み紙の端に潮の跡。撃った時の跳ねが浅いが、装填に時間がかかる。 | slot=tac fits=hand kg=0.15 stl=11 rel=11 rec=-11 acc=-7 rld=-6 mount
    cs_tac_0el | 麦舟の段付き金具 | 麦段金具 | cs_tac.63 #60738a #eae5ba *eye | 4250 | 3 | 港の決める検査を通った品。光点で狙う。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.16 rel=10 mov=11 han=6 stl=-15 laser=1 mount
    cs_tac_0em | 片帆の格子金具 | 片格金具 | cs_tac.31 #497264 #a5d4ad *flame | 5100 | 3 | 船の道具部屋で手入れされていた。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.14 han=9 mov=12 stl=11 rel=-9 rec=6 mount
    cs_tac_0en | 夕映の鉄橋金具 | 夕鉄金具 | cs_tac.19 #425262 #c1e4be *note | 550 | 1 | 引き揚げ船の整備班に好まれた。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.04 stl=7 rec=-6 han=5 mov=-15 mount
    cs_tac_0eo | 黒瀬のすそ広金具 | 黒す金具 | cs_tac.21 #717667 #a5d4ad *paw | 29600 | 5 | 浮き桟橋の定番品。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 stl=13 acc=10 han=10 mov=-6 mount
    cs_tac_0ep | 片帆の穴あき金具 | 片穴金具 | cs_tac.5 #784b43 #e5ae59 *flame | 1550 | 2 | 船の道具部屋で手入れされていた。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.24 han=16 rld=14 stl=-6 mov=-13 mount
    cs_tac_0eq | 浮き橋の石畳金具 | 浮石金具 | cs_tac.3 #353b45 #c1e4be *drop | 540 | 1 | 小島の工場の最後の出荷品。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.19 han=11 rec=-6 stl=-5 acc=-9 mount
    cs_tac_0er | 波頭の二階金具 | 波二金具 | cs_tac.13 #6d7b92 #79bdf1 *wave | 2150 | 2 | 夜明けの船荷に紛れていた。すぐに構えられるが、不調が出やすい。 | slot=tac fits=long kg=0.13 han=12 acc=9 rel=-7 stl=-5 mount
    cs_tac_0es | 灰波のすそ広金具 | 灰す金具 | cs_tac.27 #417573 #deadaf *paw | 3100 | 2 | 浜の組合が数をそろえた。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.2 rld=15 rec=-9 rel=10 acc=-5 mov=-14 mount
    cs_tac_0et | 名残浦の帯留め金具 | 名帯金具 | cs_tac.25 #655446 #82d3d5 *bird | 2000 | 2 | 海沿いの作業場で仕上げた。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=hand kg=0.16 stl=16 rld=16 rec=8 rel=-11 mount
    cs_tac_0eu | 千鳥の段付き金具 | 千段金具 | cs_tac.0 #784b43 #deadaf *key | 2850 | 2 | 時化で遅れていた荷の一つ。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.08 rel=15 rld=9 mov=9 han=-14 rec=5 mount
    cs_tac_0ev | 霧明けの低床金具 | 霧低金具 | cs_tac.9 #9c5549 #fca34e *moon | 20300 | 4 | 橋のたもとの工員が分けてくれた。肩への響きが小さいが、不調が出やすい。 | slot=tac fits=long kg=0.16 rld=11 stl=11 rec=-14 rel=-13 mount
    cs_tac_0ew | 千鳥の小型金具 | 千小金具 | cs_tac.8 #a98557 #deadaf *key | 2650 | 2 | 時化で遅れていた荷の一つ。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.05 han=16 mov=13 acc=-7 rec=7 mount
    cs_tac_0ex | 網倉の肉抜き金具 | 網肉金具 | cs_tac.26 #657348 #e9ce88 *helm | 350 | 1 | 港の倉で整備した。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.19 stl=11 rel=7 rld=-10 rec=7 mount
    cs_tac_0ey | 千鳥の三角座金具 | 千三金具 | cs_tac.6 #784b43 #94cbc3 *key | 1900 | 2 | 時化で遅れていた荷の一つ。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.22 mov=15 rel=5 stl=5 rec=13 mount
    cs_tac_0ez | 港外の片脚金具 | 港片金具 | cs_tac.2 #6e627d #e9ce88 *sun | 9800 | 3 | 川を下って浜へ届く。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.07 mov=15 rel=14 stl=-9 mount
    cs_tac_0f0 | 網倉の台座金具 | 網台金具 | cs_tac.24 #5a704e #eae5ba *helm | 1250 | 1 | 港の倉で整備した。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.2 mov=14 rld=8 acc=8 rel=-15 stl=-11 mount
    cs_tac_0f1 | 明け浜の横溝金具 | 明横金具 | cs_tac.5 #6e627d #d9d5fe *tri | 9200 | 3 | 船から船へと渡り歩いた。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.17 han=18 rld=13 rec=8 mount
    cs_tac_0f2 | 丸石の横付け金具 | 丸横金具 | cs_tac.19 #4d7569 #e9ce88 *star | 15000 | 4 | 一年越しに注文主へ届いた。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.19 rld=18 acc=16 rec=11 mount
    cs_tac_0f3 | 水鏡の台座金具 | 水台金具 | cs_tac.14 #9c5549 #82d3d5 *ship | 410 | 1 | 北向きの工房で一つずつ仕上げる。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.24 stl=13 mov=12 han=-13 rel=-13 mount
    cs_tac_0f4 | 藍島の二階金具 | 藍二金具 | cs_tac.51 #927053 #e9ce88 *fish | 2000 | 2 | 代金は港を出た時に払う約束だった。光点で狙う。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.25 han=9 stl=11 rec=-10 rel=-14 rld=-11 laser=1 mount
    cs_tac_0f5 | 長浜の二枚足金具 | 長二金具 | cs_tac.28 #9c5549 #fae59f *maple | 370 | 1 | 係留索の切れ端で包んであった。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.13 stl=9 mov=5 rld=-15 mount
    cs_tac_0f6 | 千鳥の角脚金具 | 千角金具 | cs_tac.10 #353b45 #94cbc3 *key | 9300 | 3 | 千鳥製。撃った時の跳ねが浅い。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.13 han=10 rec=-9 mov=8 rel=-9 mount
    cs_tac_0f7 | 水脈の石畳金具 | 水石金具 | cs_tac.31 #667776 #fae59f *crane | 2800 | 2 | 新しい包み紙の端に潮の跡。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.16 rld=10 mov=12 han=-10 mount
    cs_tac_0f8 | 東浜の斜め金具 | 東斜金具 | cs_tac.53 #5b7374 #c1e4be *ring | 5400 | 3 | 沖合の船団から届いた。光点で狙う。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.09 stl=11 rel=13 mov=-8 laser=1 mount
    cs_tac_0f9 | 雲間の鉄橋金具 | 雲鉄金具 | cs_tac.13 #a98557 #deadaf *star4 | 1300 | 1 | 雲間製。狙った点に集まる。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.06 rld=8 acc=6 han=-7 mount
    cs_tac_0fa | 造船台の格子金具 | 造格金具 | cs_tac.21 #7e7261 #96d0d4 *band | 3600 | 2 | 造船台製。撃った時の跳ねが浅い。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.09 stl=14 rec=-11 rld=-13 mount
    cs_tac_0fb | 深瀬の細身金具 | 深細金具 | cs_tac.6 #927053 #e5ae59 *anchor | 1050 | 1 | 油染みの荷札が古さを語る。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.2 stl=12 acc=10 rld=6 rel=-13 han=-11 mount
    cs_tac_0fc | 霧明けの片持ち金具 | 霧片金具 | cs_tac.52 #9c5549 #fca34e *moon | 970 | 1 | 橋のたもとの工員が分けてくれた。光点で狙う。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.17 mov=14 acc=11 han=-10 rec=13 laser=1 mount
    cs_tac_0fd | 水車のすそ広金具 | 水す金具 | cs_tac.23 #546551 #eb886b *quarter | 1650 | 2 | 届け先の名だけ塩で消えた。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.24 rel=15 acc=7 rec=11 mount
    cs_tac_0fe | 長浜の板重ね金具 | 長板金具 | cs_tac.25 #546567 #fca34e *maple | 400 | 1 | 係留索の切れ端で包んであった。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=hand kg=0.09 mov=18 stl=7 acc=-15 rel=-8 mount
    cs_tac_0ff | 名残浦の三角座金具 | 名三金具 | cs_tac.8 #4d7569 #96d0d4 *bird | 460 | 1 | 海沿いの作業場で仕上げた。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.16 mov=16 rel=8 han=-12 rec=10 mount
    cs_tac_0fg | 造船台の台座金具 | 造台金具 | cs_tac.6 #784b43 #d9d5fe *band | 1050 | 1 | 造船台製。装填が速い。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.22 mov=12 rld=8 rel=-15 mount
    cs_tac_0fh | 南岸の滑り止め金具 | 南滑金具 | cs_tac.15 #784b43 #e5ae59 *cat | 550 | 1 | 南岸製。装填が速い。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.24 stl=14 rld=6 acc=-14 mount
    cs_tac_0fi | 藍島の高台金具 | 藍高金具 | cs_tac.29 #546567 #79bdf1 *fish | 69800 | 5 | 代金は港を出た時に払う約束だった。動作が安定するが、装填に時間がかかる。 | slot=tac fits=long kg=0.13 rel=18 mov=10 rec=-10 rld=-7 mount
    cs_tac_0fj | 小舟の二階金具 | 小二金具 | cs_tac.9 #353b45 #94cbc3 *crown | 2750 | 2 | 小舟製。撃った時の跳ねが浅い。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.18 rel=13 rec=-10 rld=-12 mount
    cs_tac_0fk | 小舟の片脚金具 | 小片金具 | cs_tac.1 #353b45 #eb886b *crown | 520 | 1 | 波打ち際の小さな店で売る。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.24 mov=14 rec=-5 rld=-10 acc=-8 mount
    cs_tac_0fl | 名残浦の二枚足金具 | 名二金具 | cs_tac.24 #4d7569 #f59465 *bird | 5600 | 3 | 海沿いの作業場で仕上げた。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.1 rel=12 acc=16 rec=11 mount
    cs_tac_0fm | 朝凪の二股金具 | 朝二金具 | cs_tac.5 #935632 #82d3d5 *fish | 2850 | 2 | 潮が引いた時だけ開く工房から来た。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.17 rel=13 acc=13 rec=-5 rld=-14 han=-8 mount
    cs_tac_0fn | 残月の細身金具 | 残細金具 | cs_tac.6 #546551 #eb886b *hex | 320 | 1 | 出港前の船へ運ぶはずの品。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.08 rld=10 acc=8 rel=-11 han=-10 mount
    cs_tac_0fo | 明け浜の折り返し金具 | 明折金具 | cs_tac.18 #967f64 #96d0d4 *tri | 400 | 1 | 船から船へと渡り歩いた。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.13 mov=15 stl=11 rec=11 rel=-14 mount
    cs_tac_0fp | 雨宿りの滑り止め金具 | 雨滑金具 | cs_tac.10 #425262 #deadaf *bolt | 4800 | 3 | 入江の奥の工場で作られる。装填が速いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.17 rld=18 acc=8 han=11 mov=-13 rec=6 mount
    cs_tac_0fq | 藻浜の横付け金具 | 藻横金具 | cs_tac.1 #7e7261 #deadaf *leaf | 2050 | 2 | 渡し舟で島から届く。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.24 rld=15 han=8 rel=-12 mount
    cs_tac_0fr | 緑湾の格子金具 | 緑格金具 | cs_tac.23 #477476 #c1e4be *anchor | 10500 | 4 | 倉持ちの船主の特注品。まとまりが良いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.07 han=11 rec=-12 acc=12 stl=-11 mov=-7 mount
    cs_tac_0fs | 夕貝の鉄橋金具 | 夕鉄金具 | cs_tac.2 #655446 #e5ae59 *moon | 1350 | 1 | 夜市にだけ荷を出す職人の品。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.07 rld=11 han=14 rel=15 mov=-15 stl=-14 mount
    cs_tac_0ft | 貝殻の舟底金具 | 貝舟金具 | cs_tac.25 #5b7374 #fca34e *tower | 4900 | 3 | 積み荷には目印の白い糸が結ばれる。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.18 han=13 rec=-5 rld=11 stl=-5 mov=-7 mount
    cs_tac_0fu | 底引きの鉄橋金具 | 底鉄金具 | cs_tac.30 #7e7261 #deadaf *crown | 27900 | 4 | 底引き製。装填が速い。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.09 rel=9 mov=14 rld=11 han=-7 mount
    cs_tac_0fv | 検潮の片持ち金具 | 検片金具 | cs_tac.33 #657348 #eae5ba *sun | 7200 | 3 | 油紙に包んで船で送る。光点で狙う。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.08 rld=17 rel=11 mov=9 rec=9 acc=-8 laser=1 mount
    cs_tac_0fw | 水車の帯留め金具 | 水帯金具 | cs_tac.15 #417573 #94cbc3 *quarter | 570 | 1 | 届け先の名だけ塩で消えた。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.22 rel=12 rld=13 acc=-10 mov=-8 mount
    cs_tac_0fx | 白湾の石畳金具 | 白石金具 | cs_tac.8 #477476 #94cbc3 *helm | 1300 | 1 | 故障した船の荷から回収した。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.24 stl=7 rld=8 mov=-6 mount
    cs_tac_0fy | 小舟の角脚金具 | 小角金具 | cs_tac.26 #497264 #94cbc3 *crown | 8400 | 3 | 波打ち際の小さな店で売る。装填が速いが、照準が戻りにくい。 | slot=tac fits=long kg=0.19 rld=13 acc=11 stl=-6 mount
    cs_tac_0fz | 砂舟の角脚金具 | 砂角金具 | cs_tac.40 #406498 #e9ce88 *crane | 1350 | 1 | 倉の床板の下から出てきた。光点で狙う。まとまりが良いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.08 rel=12 acc=16 stl=-14 han=-12 laser=1 mount
    cs_tac_0g0 | 片帆のすそ広金具 | 片す金具 | cs_tac.14 #784b43 #eae5ba *flame | 320 | 1 | 船の道具部屋で手入れされていた。装填が速いが、照準が戻りにくい。 | slot=tac fits=long kg=0.2 rld=18 han=8 rec=12 stl=-12 mount
    cs_tac_0g1 | 漁り火の二股金具 | 漁二金具 | cs_tac.2 #927053 #eae5ba *arrow | 2200 | 2 | 埠頭の修理会に出た品。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.18 han=10 acc=7 rec=-8 mov=-9 stl=-7 mount
    cs_tac_0g2 | 白湾の低床金具 | 白低金具 | cs_tac.1 #967f64 #eb886b *helm | 540 | 1 | 故障した船の荷から回収した。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.05 mov=10 rld=9 acc=-14 mount
    cs_tac_0g3 | 水鏡の片脚金具 | 水片金具 | cs_tac.39 #9c5549 #82d3d5 *ship | 19600 | 4 | 北向きの工房で一つずつ仕上げる。光点で狙う。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.13 mov=16 acc=13 rec=-14 rel=-14 stl=-15 laser=1 mount
    cs_tac_0g4 | 塩樽の三角座金具 | 塩三金具 | cs_tac.4 #655446 #d9d5fe *maple | 430 | 1 | 長旅の末に浜へ届いた。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.13 rel=18 stl=9 rec=15 han=-7 mount
    cs_tac_0g5 | 名残浦の台座金具 | 名台金具 | cs_tac.12 #6a7180 #d9d5fe *bird | 1400 | 1 | 海沿いの作業場で仕上げた。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.19 rld=9 mov=12 rec=-10 rel=-12 stl=-14 mount
    cs_tac_0g6 | 残月の帯留め金具 | 残帯金具 | cs_tac.29 #657348 #79bdf1 *hex | 20200 | 4 | 残月製。照準がすっと戻る。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 stl=14 rec=-15 acc=-5 mount
    cs_tac_0g7 | 朝凪の斜め金具 | 朝斜金具 | cs_tac.16 #967f64 #eae5ba *fish | 880 | 1 | 潮が引いた時だけ開く工房から来た。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.07 rel=13 rld=5 stl=-12 mount
    cs_tac_0g8 | 水脈の角脚金具 | 水角金具 | cs_tac.26 #60738a #fae59f *crane | 2600 | 2 | 新しい包み紙の端に潮の跡。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.17 rel=16 acc=13 han=-9 rec=8 mount
    cs_tac_0g9 | 雨宿りの板重ね金具 | 雨板金具 | cs_tac.3 #425262 #e9ce88 *bolt | 320 | 1 | 入江の奥の工場で作られる。撃った時の跳ねが浅いが、不調が出やすい。 | slot=tac fits=long kg=0.24 mov=7 rec=-10 rel=-9 rld=-14 mount
    cs_tac_0ga | 小舟の二股金具 | 小二金具 | cs_tac.31 #717667 #e9ce88 *crown | 500 | 1 | 波打ち際の小さな店で売る。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.17 rld=7 rec=-5 han=-11 mount
    cs_tac_0gb | 藻浜の二股金具 | 藻二金具 | cs_tac.29 #657348 #d9d5fe *leaf | 1650 | 2 | 渡し舟で島から届く。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.15 han=12 mov=9 rec=10 mount
    cs_tac_0gc | 潮輪の中空金具 | 潮中金具 | cs_tac.20 #60738a #c1e4be *cat | 580 | 1 | 船頭が代金の代わりに置いていった。装填が速いが、照準が戻りにくい。 | slot=tac fits=long kg=0.11 rld=17 mov=10 acc=-15 stl=-6 mount
    cs_tac_0gd | 漁り火の横付け金具 | 漁横金具 | cs_tac.31 #477476 #a5d4ad *arrow | 22600 | 4 | 埠頭の修理会に出た品。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.16 han=15 mov=6 rec=-9 rel=-6 mount
    cs_tac_0ge | 沖針の横付け金具 | 沖横金具 | cs_tac.2 #887158 #82d3d5 *star | 1550 | 2 | 見本市でひときわ目を引いた。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.06 rld=9 mov=6 stl=5 acc=-9 mount
    cs_tac_0gf | 造船台の舟底金具 | 造舟金具 | cs_tac.1 #88764a #82d3d5 *band | 1300 | 1 | 埠頭の仲買が押さえた品。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.07 stl=13 acc=11 mov=6 rld=-12 rel=-14 mount
    cs_tac_0gg | 丸石の鉄橋金具 | 丸鉄金具 | cs_tac.30 #835245 #a5d4ad *star | 4500 | 3 | 一年越しに注文主へ届いた。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.06 mov=18 rel=14 acc=-9 rec=5 mount
    cs_tac_0gh | 白湾の片脚金具 | 白片金具 | cs_tac.28 #546567 #d4e9f7 *helm | 5000 | 3 | 故障した船の荷から回収した。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.12 stl=15 han=11 mov=-8 mount
    cs_tac_0gi | 小舟のすそ広金具 | 小す金具 | cs_tac.5 #60738a #d4e9f7 *crown | 1100 | 1 | 波打ち際の小さな店で売る。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.14 rel=14 stl=10 acc=-9 rld=-5 mount
    cs_tac_0gj | 水車の台座金具 | 水台金具 | cs_tac.28 #417573 #eb886b *quarter | 4900 | 3 | 届け先の名だけ塩で消えた。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=long kg=0.13 stl=13 rel=11 mov=-6 mount
    cs_tac_0gk | 橋守の小型金具 | 橋小金具 | cs_tac.23 #353b45 #96d0d4 *flame | 530 | 1 | 波をかぶる職場からの注文品。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.07 rld=11 rec=-6 rel=-6 stl=-10 mount
    cs_tac_0gl | 雲間の板重ね金具 | 雲板金具 | cs_tac.1 #667776 #deadaf *star4 | 720 | 1 | その昔、灯台行きの船に積まれた。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.23 rld=12 mov=8 acc=-6 stl=-9 mount
    cs_tac_0gm | 朝凪の横付け金具 | 朝横金具 | cs_tac.39 #465c67 #e5ae59 *fish | 39600 | 5 | 潮が引いた時だけ開く工房から来た。光点で狙う。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.24 stl=15 rld=12 acc=6 rel=-7 laser=1 mount
    cs_tac_0gn | 浮き橋の舟底金具 | 浮舟金具 | cs_tac.10 #353b45 #c1e4be *drop | 39100 | 5 | 小島の工場の最後の出荷品。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.23 rel=11 stl=15 han=12 rec=6 mount
    cs_tac_0go | 舟番の二枚足金具 | 舟二金具 | cs_tac.18 #417573 #fca34e *snow | 860 | 1 | 夜番の腰袋に収まっていた。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.17 mov=9 han=12 rel=-7 rld=-10 mount
    cs_tac_0gp | 造船台の二枚足金具 | 造二金具 | cs_tac.2 #717667 #82d3d5 *band | 540 | 1 | 埠頭の仲買が押さえた品。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.14 rel=9 mov=8 rld=11 stl=-13 han=-13 mount
    cs_tac_0gq | 波頭の肉抜き金具 | 波肉金具 | cs_tac.41 #406498 #eb886b *wave | 890 | 1 | 夜明けの船荷に紛れていた。光点で狙う。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.06 mov=9 rel=10 acc=-5 han=-11 laser=1 mount
    cs_tac_0gr | 長浜の石畳金具 | 長石金具 | cs_tac.8 #346b77 #d4e9f7 *maple | 430 | 1 | 係留索の切れ端で包んであった。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.05 rel=11 acc=13 rld=-13 han=-13 mount
    cs_tac_0gs | 底引きの二階金具 | 底二金具 | cs_tac.13 #7e7261 #d4e9f7 *crown | 2250 | 2 | 渡りの船が浜へ残した。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.21 rld=15 han=9 mov=16 rec=10 acc=-14 mount
    cs_tac_0gt | 沖針の石畳金具 | 沖石金具 | cs_tac.3 #927053 #82d3d5 *star | 15700 | 4 | 見本市でひときわ目を引いた。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.22 stl=18 rel=7 rld=6 rec=5 mount
    cs_tac_0gu | 貝殻の片持ち金具 | 貝片金具 | cs_tac.55 #5b7374 #fca34e *tower | 830 | 1 | 積み荷には目印の白い糸が結ばれる。光点で狙う。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 han=10 rel=5 rld=-13 laser=1 mount
    cs_tac_0gv | 砂時計の縦溝金具 | 砂縦金具 | cs_tac.29 #835245 #a5d4ad *bird | 570 | 1 | 出荷の日に大雨が降った。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.04 rld=16 mov=7 rel=7 han=-10 rec=14 mount
    cs_tac_0gw | 浜影の帯留め金具 | 浜帯金具 | cs_tac.11 #784b43 #eb886b *bolt | 350 | 1 | 船台の職人が選んだ。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.23 rld=13 han=11 mov=-6 rec=14 mount
    cs_tac_0gx | 南岸の角脚金具 | 南角金具 | cs_tac.21 #997050 #eae5ba *cat | 1250 | 1 | 荷札には入港の印が二つ。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.27 han=10 stl=12 rel=9 rec=14 mov=-5 mount
    cs_tac_0gy | 岬風の二枚足金具 | 岬二金具 | cs_tac.6 #967f64 #96d0d4 *leaf | 1300 | 1 | 船の整備帳に受領の印がある。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.26 han=11 rec=-5 stl=-9 mount
    cs_tac_0gz | 水先の縦溝金具 | 水縦金具 | cs_tac.22 #7c5853 #96d0d4 *eye | 2450 | 2 | 三つの島で持ち回りで作る。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.21 mov=8 rec=-13 acc=-10 mount
    cs_tac_0h0 | 朝凪の丸窓金具 | 朝丸金具 | cs_tac.25 #6e627d #e5ae59 *fish | 4700 | 3 | 潮が引いた時だけ開く工房から来た。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 han=18 rld=9 acc=-8 mount
    cs_tac_0h1 | 舟番の台座金具 | 舟台金具 | cs_tac.8 #546551 #96d0d4 *snow | 1350 | 1 | 舟番製。不調を起こしにくい。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.13 mov=16 rld=5 rel=6 acc=-9 stl=-9 mount
    cs_tac_0h2 | 橋守のすそ広金具 | 橋す金具 | cs_tac.23 #667776 #c1e4be *flame | 14200 | 4 | 波をかぶる職場からの注文品。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.12 rel=18 mov=6 rld=6 acc=-5 mount
    cs_tac_0h3 | 橋守の格子金具 | 橋格金具 | cs_tac.23 #477392 #c1e4be *flame | 1650 | 2 | 波をかぶる職場からの注文品。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.27 han=12 rec=-6 rel=-10 mount
    cs_tac_0h4 | 夜波の丸窓金具 | 夜丸金具 | cs_tac.16 #477476 #e9ce88 *crab | 710 | 1 | 桟橋の朝市に並ぶ品。撃った時の跳ねが浅いが、装填に時間がかかる。 | slot=tac fits=long kg=0.23 mov=11 rec=-12 han=-12 rld=-11 mount
    cs_tac_0h5 | 銀笛の丸窓金具 | 銀丸金具 | cs_tac.11 #927053 #eae5ba *wave | 1650 | 2 | あの夜、波止場に残された一品。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.05 stl=11 rec=-10 mov=-12 mount
    cs_tac_0h6 | 検潮の低床金具 | 検低金具 | cs_tac.20 #657348 #eb886b *sun | 7600 | 3 | 油紙に包んで船で送る。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.04 mov=14 rec=-13 han=-12 mount
    cs_tac_0h7 | 東浜の折り返し金具 | 東折金具 | cs_tac.2 #4d7569 #c1e4be *ring | 360 | 1 | 東浜製。すぐに構えられる。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.11 rld=10 han=9 acc=-8 stl=-9 mount
    cs_tac_0h8 | 検潮の板重ね金具 | 検板金具 | cs_tac.15 #5a704e #eb886b *sun | 3250 | 2 | 油紙に包んで船で送る。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.14 rel=13 rec=-12 mov=-12 mount
    cs_tac_0h9 | 鯨骨の角脚金具 | 鯨角金具 | cs_tac.8 #9c5549 #eb886b *flower | 4150 | 3 | 大橋の下の売店が取り寄せた。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.13 stl=13 han=13 mov=9 rld=-12 rec=7 mount
    cs_tac_0ha | 浜影の細身金具 | 浜細金具 | cs_tac.21 #997050 #79bdf1 *bolt | 1450 | 1 | 船台の職人が選んだ。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 rld=9 han=13 rel=-7 rec=5 mount
    cs_tac_0hb | 霧明けの舟底金具 | 霧舟金具 | cs_tac.22 #477476 #c1e4be *moon | 9600 | 3 | 霧明け製。歩きながら狙いやすい。肩への響きが小さいが、不調が出やすい。 | slot=tac fits=hand kg=0.16 mov=12 stl=8 rec=-15 rel=-13 han=-6 mount
    cs_tac_0hc | 港外の段付き金具 | 港段金具 | cs_tac.30 #6e627d #e9ce88 *sun | 6200 | 3 | 川を下って浜へ届く。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.23 rel=10 stl=10 mov=13 rec=13 mount
    cs_tac_0hd | 底引きの平台金具 | 底平金具 | cs_tac.60 #7e7261 #94cbc3 *crown | 820 | 1 | 底引き製。光点で狙う。装填が速い。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.14 rld=10 mov=10 rel=-12 stl=-7 laser=1 mount
    cs_tac_0he | 岩戸の小型金具 | 岩小金具 | cs_tac.8 #7c5853 #82d3d5 *mount | 3100 | 2 | 海霧の切れ間を縫って運び込んだ。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.07 rld=10 han=5 rec=-9 rel=-12 mount
    cs_tac_0hf | 織潮の片脚金具 | 織片金具 | cs_tac.2 #7e7261 #e5ae59 *gear | 380 | 1 | 古い作業日誌の図案を起こした。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.05 stl=12 rel=7 rec=15 mount
    cs_tac_0hg | 霧明けの横溝金具 | 霧横金具 | cs_tac.19 #477476 #fca34e *moon | 880 | 1 | 橋のたもとの工員が分けてくれた。まとまりが良いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.27 stl=8 acc=10 rec=-9 han=-14 mov=-11 mount
    cs_tac_0hh | 橋守の横溝金具 | 橋横金具 | cs_tac.41 #667776 #e5ae59 *flame | 11900 | 4 | 波をかぶる職場からの注文品。光点で狙う。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.23 mov=18 han=17 acc=-14 laser=1 mount
    cs_tac_0hi | 岬風の石畳金具 | 岬石金具 | cs_tac.23 #935632 #c1e4be *leaf | 840 | 1 | 岬風製。歩きながら狙いやすい。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.06 han=17 mov=9 rld=-13 stl=-9 mount
    cs_tac_0hj | 夕映の低床金具 | 夕低金具 | cs_tac.1 #717667 #96d0d4 *note | 1950 | 2 | 引き揚げ船の整備班に好まれた。まとまりが良いが、装填に時間がかかる。 | slot=tac fits=long kg=0.1 stl=10 acc=11 han=8 rld=-7 rel=-14 mount
    cs_tac_0hk | 砂時計の平台金具 | 砂平金具 | cs_tac.9 #406498 #79bdf1 *bird | 480 | 1 | 出荷の日に大雨が降った。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.05 mov=14 rel=9 rec=-5 rld=-15 stl=-14 mount
    cs_tac_0hl | 小舟の二枚足金具 | 小二金具 | cs_tac.33 #717667 #94cbc3 *crown | 2550 | 2 | 波打ち際の小さな店で売る。光点で狙う。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.09 rld=15 rec=-7 han=5 mov=-10 acc=-6 laser=1 mount
    cs_tac_0hm | 水脈のすそ広金具 | 水す金具 | cs_tac.27 #667776 #fae59f *crane | 7800 | 3 | 水脈製。装填が速い。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.15 stl=15 rld=14 rec=7 mount
    cs_tac_0hn | 造船台の伸び脚金具 | 造伸金具 | cs_tac.19 #88764a #f59465 *band | 6000 | 3 | 埠頭の仲買が押さえた品。肩への響きが小さいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.09 han=10 rec=-10 stl=6 rel=-5 rld=-5 mount
    cs_tac_0ho | 黒瀬の穴あき金具 | 黒穴金具 | cs_tac.15 #497264 #e9ce88 *paw | 530 | 1 | 浮き桟橋の定番品。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.15 mov=17 rel=8 han=-6 acc=-15 mount
    cs_tac_0hp | 舟渡しの鉄橋金具 | 舟鉄金具 | cs_tac.22 #417573 #eae5ba *gear | 1950 | 2 | 海辺で働く人に先に回された。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.22 mov=11 rld=11 rec=-7 acc=-8 rel=-11 mount
    cs_tac_0hq | 塩樽の帯留め金具 | 塩帯金具 | cs_tac.6 #927053 #fae59f *maple | 350 | 1 | 塩樽製。歩きながら狙いやすい。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.13 rel=7 mov=5 han=-5 rld=-8 mount
    cs_tac_0hr | 残月の三角座金具 | 残三金具 | cs_tac.11 #5a704e #eb886b *hex | 370 | 1 | 出港前の船へ運ぶはずの品。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.2 rld=12 han=8 rec=8 mov=-9 mount
    cs_tac_0hs | 潮輪の小型金具 | 潮小金具 | cs_tac.3 #60738a #96d0d4 *cat | 770 | 1 | 船頭が代金の代わりに置いていった。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 rld=14 rel=10 acc=-15 mount
    cs_tac_0ht | 銀笛の平台金具 | 銀平金具 | cs_tac.31 #887158 #96d0d4 *wave | 920 | 1 | あの夜、波止場に残された一品。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.18 han=11 rec=-10 stl=16 acc=-15 rld=-15 mount
    cs_tac_0hu | 雨宿りの角脚金具 | 雨角金具 | cs_tac.16 #425262 #fae59f *bolt | 11000 | 4 | 入江の奥の工場で作られる。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.22 rld=18 rel=14 han=-9 mount
    cs_tac_0hv | 造船台の穴あき金具 | 造穴金具 | cs_tac.16 #88764a #82d3d5 *band | 750 | 1 | 埠頭の仲買が押さえた品。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 stl=13 rel=11 rec=-5 rld=-8 acc=-14 mount
    cs_tac_0hw | 漁り火の石畳金具 | 漁石金具 | cs_tac.16 #346b77 #a5d4ad *arrow | 320 | 1 | 埠頭の修理会に出た品。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.1 mov=10 rel=8 rec=9 han=-9 mount
    cs_tac_0hx | 夕映の高台金具 | 夕高金具 | cs_tac.20 #7e7261 #96d0d4 *note | 660 | 1 | 引き揚げ船の整備班に好まれた。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.26 stl=12 acc=7 rec=8 han=-7 mount
    cs_tac_0hy | 底引きの片脚金具 | 底片金具 | cs_tac.11 #997050 #fca34e *crown | 800 | 1 | 渡りの船が浜へ残した。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.05 rel=10 mov=9 rec=12 mount
    cs_tac_0hz | 夜波の段付き金具 | 夜段金具 | cs_tac.11 #9c5549 #94cbc3 *crab | 2800 | 2 | 桟橋の朝市に並ぶ品。装填が速いが、不調が出やすい。 | slot=tac fits=hand kg=0.19 rld=16 acc=13 rec=11 rel=-5 mount
    cs_tac_0i0 | 漁り火の台座金具 | 漁台金具 | cs_tac.8 #346b77 #f59465 *arrow | 1350 | 1 | 漁り火製。照準がすっと戻る。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.07 stl=10 rld=11 rec=10 mount
    cs_tac_0i1 | 漁り火の縦溝金具 | 漁縦金具 | cs_tac.10 #6a7180 #eb886b *arrow | 15100 | 4 | 埠頭の修理会に出た品。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.08 rld=18 acc=11 han=-7 mount
    cs_tac_0i2 | 朝凪の段付き金具 | 朝段金具 | cs_tac.1 #465c67 #e5ae59 *fish | 3650 | 2 | 朝凪製。装填が速い。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.12 han=18 rld=6 acc=-7 mount
    cs_tac_0i3 | 麦舟のすそ広金具 | 麦す金具 | cs_tac.30 #60738a #eae5ba *eye | 570 | 1 | 港の決める検査を通った品。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.26 rld=17 stl=5 acc=-15 mount
    cs_tac_0i4 | 橋守の板重ね金具 | 橋板金具 | cs_tac.41 #667776 #82d3d5 *flame | 1300 | 1 | 波をかぶる職場からの注文品。光点で狙う。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=long kg=0.07 rel=18 rec=-12 mov=-11 rld=-15 laser=1 mount
    cs_tac_0i5 | 砂舟のすそ広金具 | 砂す金具 | cs_tac.11 #835245 #d4e9f7 *crane | 10400 | 4 | 砂舟製。撃った時の跳ねが浅い。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.07 mov=14 rec=-9 han=-5 mount
    cs_tac_0i6 | 雨宿りの細身金具 | 雨細金具 | cs_tac.31 #88764a #deadaf *bolt | 34700 | 5 | 入江の奥の工場で作られる。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.18 rel=11 han=14 stl=14 mov=-8 mount
    cs_tac_0i7 | 帆綱の小型金具 | 帆小金具 | cs_tac.26 #497264 #e9ce88 *bars | 2100 | 2 | 保管箱には小さな潮だまりの跡。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.07 mov=10 rec=-5 rel=12 acc=-14 mount
    cs_tac_0i8 | 小舟の平台金具 | 小平金具 | cs_tac.36 #784b43 #d4e9f7 *crown | 6100 | 3 | 波打ち際の小さな店で売る。光点で狙う。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.07 han=14 acc=6 stl=-6 laser=1 mount
    cs_tac_0i9 | 藍島の横溝金具 | 藍横金具 | cs_tac.19 #9c5549 #79bdf1 *fish | 1550 | 2 | 代金は港を出た時に払う約束だった。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.2 han=11 acc=9 stl=11 rel=-14 mov=-9 mount
    cs_tac_0ia | 油桟橋の穴あき金具 | 油穴金具 | cs_tac.30 #4d7569 #94cbc3 *star4 | 750 | 1 | 月に一便の小船で届く。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.06 mov=15 stl=13 acc=-10 rec=10 mount
    cs_tac_0ib | 潮輪のすそ広金具 | 潮す金具 | cs_tac.20 #667776 #fca34e *cat | 26400 | 4 | 船頭が代金の代わりに置いていった。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.25 han=18 stl=10 rec=-7 rld=-9 mount
    cs_tac_0ic | 砂舟の格子金具 | 砂格金具 | cs_tac.52 #406498 #79bdf1 *crane | 4050 | 3 | 倉の床板の下から出てきた。光点で狙う。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.17 mov=16 rec=-6 stl=12 han=-6 acc=-15 laser=1 mount
    cs_tac_0id | 飛沫の小型金具 | 飛小金具 | cs_tac.16 #6d7b92 #deadaf *drop | 2550 | 2 | 旧い型を直して作った。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.19 han=14 rld=10 rel=6 rec=14 mount
    cs_tac_0ie | 名残浦の片持ち金具 | 名片金具 | cs_tac.6 #4d7569 #82d3d5 *bird | 1000 | 1 | 海沿いの作業場で仕上げた。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.08 stl=12 han=13 rec=15 mount
    cs_tac_0if | 長浜の格子金具 | 長格金具 | cs_tac.5 #9c5549 #fae59f *maple | 2250 | 2 | 係留索の切れ端で包んであった。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.15 rel=7 stl=11 rld=5 han=-11 mount
    cs_tac_0ig | 検潮の鉄橋金具 | 検鉄金具 | cs_tac.15 #596985 #a5d4ad *sun | 1750 | 2 | 油紙に包んで船で送る。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.22 mov=18 rld=9 stl=-12 rel=-7 mount
    cs_tac_0ih | 丸石の板重ね金具 | 丸板金具 | cs_tac.15 #4d7569 #a5d4ad *star | 5300 | 3 | 一年越しに注文主へ届いた。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=hand kg=0.11 rld=12 stl=12 rec=-7 rel=-5 han=-10 mount
    cs_tac_0ii | 灰島の舟底金具 | 灰舟金具 | cs_tac.2 #5a704e #82d3d5 *snow | 2250 | 2 | 灰島製。歩きながら狙いやすい。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.06 mov=12 han=14 rel=8 rld=-5 rec=15 mount
    cs_tac_0ij | 岬風の二階金具 | 岬二金具 | cs_tac.27 #5a704e #e5ae59 *leaf | 560 | 1 | 船の整備帳に受領の印がある。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.07 han=10 stl=9 rec=5 rld=-10 mount
    cs_tac_0ik | 灰島の縦溝金具 | 灰縦金具 | cs_tac.2 #935632 #e5ae59 *snow | 2900 | 2 | 木箱の内側に届け先の地図がある。肩への響きが小さいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.13 rld=12 rec=-12 stl=-13 mount
    cs_tac_0il | 舟番の平台金具 | 舟平金具 | cs_tac.29 #417573 #96d0d4 *snow | 3450 | 2 | 夜番の腰袋に収まっていた。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.14 mov=10 rld=9 stl=12 rec=6 han=-10 mount
    cs_tac_0im | 深瀬の穴あき金具 | 深穴金具 | cs_tac.13 #927053 #d9d5fe *anchor | 580 | 1 | 油染みの荷札が古さを語る。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.27 rld=9 rec=-7 mov=-13 mount
    cs_tac_0in | 舟渡しの片脚金具 | 舟片金具 | cs_tac.3 #5a704e #96d0d4 *gear | 2150 | 2 | 海辺で働く人に先に回された。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.24 han=10 rel=5 stl=9 rec=10 mount
    cs_tac_0io | 舟渡しの折り返し金具 | 舟折金具 | cs_tac.14 #5a704e #96d0d4 *gear | 1250 | 1 | 海辺で働く人に先に回された。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.19 rel=14 stl=9 han=10 rec=9 mov=-12 mount
    cs_tac_0ip | 渡り瀬の斜め金具 | 渡斜金具 | cs_tac.16 #596985 #79bdf1 *flower | 1650 | 2 | 箱に出荷の日だけを打った。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.14 han=9 rel=13 mov=10 stl=-12 acc=-9 mount
    cs_tac_0iq | 潮待ちの片持ち金具 | 潮片金具 | cs_tac.24 #5b7374 #fae59f *crab | 3950 | 3 | 桟橋で拾った品書きにも載っていた。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.21 rld=11 han=12 mov=9 acc=-14 mount
    cs_tac_0ir | 片帆の二股金具 | 片二金具 | cs_tac.13 #784b43 #a5d4ad *flame | 760 | 1 | 船の道具部屋で手入れされていた。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.15 stl=14 rec=-10 rld=-9 han=-13 mount
    cs_tac_0is | 夜波の肉抜き金具 | 夜肉金具 | cs_tac.12 #346b77 #94cbc3 *crab | 7500 | 3 | 桟橋の朝市に並ぶ品。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 stl=18 rel=8 rec=5 mount
    cs_tac_0it | 霧明けの石畳金具 | 霧石金具 | cs_tac.19 #546567 #deadaf *moon | 1300 | 1 | 橋のたもとの工員が分けてくれた。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.23 rld=12 acc=9 han=-15 mount
    cs_tac_0iu | 砂舟の段付き金具 | 砂段金具 | cs_tac.20 #835245 #94cbc3 *crane | 2800 | 2 | 倉の床板の下から出てきた。歩いても狙いがぶれにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.06 rel=11 mov=11 rld=-10 mount
    cs_tac_0iv | 砂舟の高台金具 | 砂高金具 | cs_tac.44 #406498 #e9ce88 *crane | 6100 | 3 | 倉の床板の下から出てきた。光点で狙う。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 mov=13 stl=12 han=10 rec=7 acc=-10 laser=1 mount
    cs_tac_0iw | 雲間のすそ広金具 | 雲す金具 | cs_tac.31 #a98557 #fca34e *star4 | 620 | 1 | その昔、灯台行きの船に積まれた。動作が安定するが、照準が戻りにくい。 | slot=tac fits=hand kg=0.07 rel=15 rec=-7 rld=8 acc=-14 stl=-10 mount
    cs_tac_0ix | 小潮の鉄橋金具 | 小鉄金具 | cs_tac.14 #465c67 #c1e4be *shield | 3700 | 2 | 運び手は渡し賃をこれで払った。不調を起こしにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.21 rel=16 han=6 mov=14 acc=-10 rld=-10 mount
    cs_tac_0iy | 橋守の肉抜き金具 | 橋肉金具 | cs_tac.6 #477392 #d9d5fe *flame | 13200 | 4 | 波をかぶる職場からの注文品。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 mov=18 rec=-15 stl=16 rel=-14 acc=-14 mount
    cs_tac_0iz | 鯨骨の片脚金具 | 鯨片金具 | cs_tac.35 #546567 #79bdf1 *flower | 640 | 1 | 大橋の下の売店が取り寄せた。光点で狙う。装填が速いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.17 rld=15 rec=-9 acc=-15 mov=-6 laser=1 mount
    cs_tac_0j0 | 浜影の縦溝金具 | 浜縦金具 | cs_tac.9 #60738a #79bdf1 *bolt | 13300 | 4 | 船台の職人が選んだ。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.09 stl=14 acc=10 han=7 rld=-10 mount
    cs_tac_0j1 | 緑湾の片持ち金具 | 緑片金具 | cs_tac.3 #546567 #d9d5fe *anchor | 2150 | 2 | 倉持ちの船主の特注品。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.15 mov=11 rld=10 han=13 stl=-14 rel=-10 mount
    cs_tac_0j2 | 水車の折り返し金具 | 水折金具 | cs_tac.26 #546551 #94cbc3 *quarter | 3000 | 2 | 届け先の名だけ塩で消えた。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.06 han=10 rld=13 rec=7 mount
    cs_tac_0j3 | 砂時計の横溝金具 | 砂横金具 | cs_tac.62 #406498 #82d3d5 *bird | 1050 | 1 | 出荷の日に大雨が降った。光点で狙う。撃った時の跳ねが浅いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.21 stl=12 rel=7 rec=-12 rld=-14 acc=-13 laser=1 mount
    cs_tac_0j4 | 砂時計の段付き金具 | 砂段金具 | cs_tac.26 #685b65 #eae5ba *bird | 3850 | 2 | 出荷の日に大雨が降った。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.26 rld=9 stl=11 rec=-7 mov=-6 acc=-5 mount
    cs_tac_0j5 | 港外の角脚金具 | 港角金具 | cs_tac.16 #546567 #e9ce88 *sun | 3850 | 2 | 川を下って浜へ届く。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.12 rld=10 stl=9 rel=10 han=-13 mount
    cs_tac_0j6 | 底引きの台座金具 | 底台金具 | cs_tac.25 #425262 #d4e9f7 *crown | 330 | 1 | 底引き製。歩きながら狙いやすい。狙った点に集まるが、照準が戻りにくい。 | slot=tac fits=long kg=0.14 mov=8 acc=8 rec=7 stl=-11 mount
    cs_tac_0j7 | 灰島の段付き金具 | 灰段金具 | cs_tac.31 #967f64 #f59465 *snow | 3400 | 2 | 木箱の内側に届け先の地図がある。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.18 rld=13 acc=13 han=5 mov=-12 rec=5 mount
    cs_tac_0j8 | 潮待ちの格子金具 | 潮格金具 | cs_tac.20 #4d7569 #c1e4be *crab | 700 | 1 | 桟橋で拾った品書きにも載っていた。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.19 rld=15 mov=10 stl=-7 han=-15 mount
    cs_tac_0j9 | 岬風の縦溝金具 | 岬縦金具 | cs_tac.28 #596985 #d9d5fe *leaf | 11000 | 4 | 船の整備帳に受領の印がある。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 mov=12 rel=9 rld=15 acc=-7 stl=-6 mount
    cs_tac_0ja | 片帆の石畳金具 | 片石金具 | cs_tac.19 #784b43 #82d3d5 *flame | 3000 | 2 | 船の道具部屋で手入れされていた。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.24 han=13 rec=-6 stl=14 rel=-13 mov=-7 mount
    cs_tac_0jb | 貝殻の角脚金具 | 貝角金具 | cs_tac.31 #685b65 #94cbc3 *tower | 520 | 1 | 積み荷には目印の白い糸が結ばれる。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.04 mov=13 rel=11 acc=-12 han=-8 mount
    cs_tac_0jc | 潮待ちの中空金具 | 潮中金具 | cs_tac.13 #6a7180 #d9d5fe *crab | 540 | 1 | 桟橋で拾った品書きにも載っていた。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.15 rel=13 stl=6 rec=13 mount
    cs_tac_0jd | 浮き橋の横溝金具 | 浮横金具 | cs_tac.2 #a98557 #c1e4be *drop | 8300 | 3 | 小島の工場の最後の出荷品。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.06 mov=18 acc=10 stl=-12 mount
    cs_tac_0je | 夕映の平台金具 | 夕平金具 | cs_tac.7 #88764a #e5ae59 *note | 4550 | 3 | 夕映製。歩きながら狙いやすい。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.07 han=18 rel=6 mov=17 acc=-9 rec=12 mount
    cs_tac_0jf | 霧明けの角脚金具 | 霧角金具 | cs_tac.1 #9c5549 #deadaf *moon | 860 | 1 | 橋のたもとの工員が分けてくれた。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.05 mov=13 rld=10 rel=-7 han=-12 mount
    cs_tac_0jg | 小舟の縦溝金具 | 小縦金具 | cs_tac.24 #497264 #79bdf1 *crown | 2400 | 2 | 波打ち際の小さな店で売る。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.22 rld=8 han=12 rec=-6 stl=-15 mount
    cs_tac_0jh | 深瀬の横溝金具 | 深横金具 | cs_tac.10 #887158 #82d3d5 *anchor | 1700 | 2 | 油染みの荷札が古さを語る。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.14 stl=12 rel=11 han=11 rld=-14 mov=-9 mount
    cs_tac_0ji | 検潮の台座金具 | 検台金具 | cs_tac.26 #967f64 #79bdf1 *sun | 320 | 1 | 油紙に包んで船で送る。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.17 han=10 rel=8 rec=15 mount
    cs_tac_0jj | 黒瀬の二階金具 | 黒二金具 | cs_tac.27 #88764a #a5d4ad *paw | 940 | 1 | 浮き桟橋の定番品。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.07 stl=10 rec=-9 rel=-6 han=-9 mount
    cs_tac_0jk | 潮待ちの伸び脚金具 | 潮伸金具 | cs_tac.6 #5b7374 #fca34e *crab | 12800 | 4 | 桟橋で拾った品書きにも載っていた。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.19 stl=12 mov=10 rel=13 acc=-10 mount
    cs_tac_0jl | 岩戸の格子金具 | 岩格金具 | cs_tac.13 #6d7b92 #f59465 *mount | 19500 | 4 | 海霧の切れ間を縫って運び込んだ。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.26 han=16 rec=-8 rel=6 rld=-6 mount
    cs_tac_0jm | 水脈の穴あき金具 | 水穴金具 | cs_tac.63 #667776 #94cbc3 *crane | 8400 | 3 | 新しい包み紙の端に潮の跡。光点で狙う。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.19 rel=15 acc=6 stl=-5 laser=1 mount
    cs_tac_0jn | 貝殻の肉抜き金具 | 貝肉金具 | cs_tac.29 #655446 #deadaf *tower | 320 | 1 | 積み荷には目印の白い糸が結ばれる。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.12 rld=11 acc=7 rel=-12 mov=-8 mount
    cs_tac_0jo | 藍島の肉抜き金具 | 藍肉金具 | cs_tac.0 #9c5549 #eb886b *fish | 6900 | 3 | 代金は港を出た時に払う約束だった。まとまりが良いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.06 rld=11 acc=12 mov=9 stl=-9 rec=6 mount
    cs_tac_0jp | 油桟橋の鉄橋金具 | 油鉄金具 | cs_tac.25 #6d7b92 #fae59f *star4 | 1600 | 2 | 月に一便の小船で届く。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.07 rld=13 rec=-8 stl=5 han=-11 rel=-7 mount
    cs_tac_0jq | 浮き橋の斜め金具 | 浮斜金具 | cs_tac.43 #a98557 #fae59f *drop | 4400 | 3 | 小島の工場の最後の出荷品。光点で狙う。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.22 stl=17 rel=8 mov=13 acc=-10 rld=-14 laser=1 mount
    cs_tac_0jr | 砂舟の三角座金具 | 砂三金具 | cs_tac.20 #406498 #79bdf1 *crane | 500 | 1 | 倉の床板の下から出てきた。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.21 mov=9 rld=6 han=-14 mount
    cs_tac_0js | 残月の板重ね金具 | 残板金具 | cs_tac.20 #417573 #a5d4ad *hex | 8800 | 3 | 出港前の船へ運ぶはずの品。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.21 han=10 stl=12 rec=-7 rel=-10 mount
    cs_tac_0jt | 白湾の二股金具 | 白二金具 | cs_tac.16 #477476 #eb886b *helm | 320 | 1 | 故障した船の荷から回収した。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.05 mov=7 stl=5 acc=-11 mount
    cs_tac_0ju | 検潮の平台金具 | 検平金具 | cs_tac.36 #935632 #eb886b *sun | 950 | 1 | 油紙に包んで船で送る。光点で狙う。まとまりが良いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.23 han=13 acc=13 rec=13 mov=-9 laser=1 mount
    cs_tac_0jv | 織潮の伸び脚金具 | 織伸金具 | cs_tac.18 #546551 #c1e4be *gear | 2850 | 2 | 織潮製。歩きながら狙いやすい。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.05 rld=17 mov=6 rel=-10 mount
    cs_tac_0jw | 貝殻の丸窓金具 | 貝丸金具 | cs_tac.0 #5b7374 #fca34e *tower | 4200 | 3 | 積み荷には目印の白い糸が結ばれる。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.06 rld=15 stl=9 acc=-6 mount
    cs_tac_0jx | 南岸の横付け金具 | 南横金具 | cs_tac.6 #717667 #82d3d5 *cat | 740 | 1 | 荷札には入港の印が二つ。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.13 mov=12 rel=15 acc=-11 stl=-10 mount
    cs_tac_0jy | 舟番の縦溝金具 | 舟縦金具 | cs_tac.3 #417573 #fca34e *snow | 4950 | 3 | 夜番の腰袋に収まっていた。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.22 stl=12 acc=11 han=5 rec=11 mount
    cs_tac_0jz | 潮待ちの細身金具 | 潮細金具 | cs_tac.31 #4d7569 #fca34e *crab | 12300 | 4 | 潮待ち製。装填が速い。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.08 rld=12 acc=13 han=-5 mount
    cs_tac_0k0 | 橋守の舟底金具 | 橋舟金具 | cs_tac.29 #a98557 #d9d5fe *flame | 2450 | 2 | 波をかぶる職場からの注文品。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.13 rld=9 stl=13 mov=6 rec=13 mount
    cs_tac_0k1 | 深瀬の二枚足金具 | 深二金具 | cs_tac.11 #927053 #c1e4be *anchor | 320 | 1 | 油染みの荷札が古さを語る。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.16 han=18 rld=10 rec=15 stl=-11 mount
    cs_tac_0k2 | 雨宿りの肉抜き金具 | 雨肉金具 | cs_tac.22 #88764a #94cbc3 *bolt | 2000 | 2 | 入江の奥の工場で作られる。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.18 han=14 rel=6 rld=-9 mount
    cs_tac_0k3 | 砂時計の舟底金具 | 砂舟金具 | cs_tac.31 #7c5853 #eae5ba *bird | 4450 | 3 | 出荷の日に大雨が降った。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.12 stl=11 han=11 rel=-6 mount
    cs_tac_0k4 | 千鳥の低床金具 | 千低金具 | cs_tac.6 #60738a #eb886b *key | 1650 | 2 | 時化で遅れていた荷の一つ。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.21 han=18 rel=14 rec=13 mov=-5 mount
    cs_tac_0k5 | 白湾の段付き金具 | 白段金具 | cs_tac.14 #477476 #e9ce88 *helm | 5600 | 3 | 故障した船の荷から回収した。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.2 stl=12 han=9 mov=5 rec=7 mount
    cs_tac_0k6 | 波頭の二枚足金具 | 波二金具 | cs_tac.18 #685b65 #eae5ba *wave | 320 | 1 | 夜明けの船荷に紛れていた。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.25 han=18 stl=7 rec=9 mov=-14 mount
    cs_tac_0k7 | 鯨骨の板重ね金具 | 鯨板金具 | cs_tac.29 #465c67 #94cbc3 *flower | 330 | 1 | 鯨骨製。照準がすっと戻る。装填が速いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.09 rld=11 stl=10 han=9 rec=13 mov=-13 mount
    cs_tac_0k8 | 丸石の肉抜き金具 | 丸肉金具 | cs_tac.2 #6d7b92 #e9ce88 *star | 800 | 1 | 一年越しに注文主へ届いた。動作が安定するが、照準が戻りにくい。 | slot=tac fits=hand kg=0.17 rel=15 mov=5 stl=-15 mount
    cs_tac_0k9 | 帆綱の横付け金具 | 帆横金具 | cs_tac.13 #60738a #fae59f *bars | 4950 | 3 | 保管箱には小さな潮だまりの跡。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.25 rel=10 mov=6 rec=-5 stl=-6 mount
    cs_tac_0ka | 小潮の台座金具 | 小台金具 | cs_tac.14 #935632 #e5ae59 *shield | 3850 | 2 | 運び手は渡し賃をこれで払った。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 mov=15 rec=-10 acc=-11 mount
    cs_tac_0kb | 水鏡の石畳金具 | 水石金具 | cs_tac.29 #6a7180 #79bdf1 *ship | 26600 | 4 | 北向きの工房で一つずつ仕上げる。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.24 rel=14 han=16 rld=14 mov=-14 mount
    cs_tac_0kc | 銀笛の板重ね金具 | 銀板金具 | cs_tac.1 #887158 #e5ae59 *wave | 14000 | 4 | あの夜、波止場に残された一品。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.06 rld=11 rec=-10 han=7 acc=-5 mount
    cs_tac_0kd | 底引きの段付き金具 | 底段金具 | cs_tac.35 #425262 #94cbc3 *crown | 1050 | 1 | 渡りの船が浜へ残した。光点で狙う。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.17 stl=17 rec=-9 han=-12 acc=-10 laser=1 mount
    cs_tac_0ke | 水車の格子金具 | 水格金具 | cs_tac.21 #417573 #eb886b *quarter | 4700 | 3 | 水車製。照準がすっと戻る。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.1 stl=10 mov=11 rel=8 rec=11 mount
    cs_tac_0kf | 潮待ちの台座金具 | 潮台金具 | cs_tac.18 #4d7569 #fca34e *crab | 490 | 1 | 桟橋で拾った品書きにも載っていた。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.04 stl=18 rld=10 mov=-13 acc=-9 mount
    cs_tac_0kg | 潮待ちの穴あき金具 | 潮穴金具 | cs_tac.29 #655446 #c1e4be *crab | 450 | 1 | 桟橋で拾った品書きにも載っていた。まとまりが良いが、照準が戻りにくい。 | slot=tac fits=long kg=0.11 rld=9 acc=9 rel=-8 stl=-11 mount
    cs_tac_0kh | 潮輪の台座金具 | 潮台金具 | cs_tac.54 #60738a #d9d5fe *cat | 9000 | 3 | 船頭が代金の代わりに置いていった。光点で狙う。肩への響きが小さいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.06 rel=8 rld=8 rec=-12 acc=-10 laser=1 mount
    cs_tac_0ki | 岬風の中空金具 | 岬中金具 | cs_tac.31 #935632 #c1e4be *leaf | 1700 | 2 | 船の整備帳に受領の印がある。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.18 han=17 acc=12 rel=9 stl=-15 rec=13 mount
    cs_tac_0kj | 名残浦の二股金具 | 名二金具 | cs_tac.22 #6a7180 #82d3d5 *bird | 16000 | 4 | 海沿いの作業場で仕上げた。狙った点に集まるが、不調が出やすい。 | slot=tac fits=long kg=0.23 stl=11 rld=5 acc=11 rel=-5 mount
    cs_tac_0kk | 黒瀬の片脚金具 | 黒片金具 | cs_tac.31 #88764a #a5d4ad *paw | 610 | 1 | 浮き桟橋の定番品。狙った点に集まるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.24 rld=10 acc=12 mov=-13 rel=-7 mount
    cs_tac_0kl | 帆綱の中空金具 | 帆中金具 | cs_tac.48 #60738a #94cbc3 *bars | 1250 | 1 | 保管箱には小さな潮だまりの跡。光点で狙う。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.11 rld=11 rel=12 rec=6 han=-10 laser=1 mount
    cs_tac_0km | 沖針の中空金具 | 沖中金具 | cs_tac.20 #927053 #f59465 *star | 1500 | 2 | 見本市でひときわ目を引いた。肩への響きが小さいが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 stl=10 rec=-14 rel=-6 mov=-11 mount
    cs_tac_0kn | 水脈の細身金具 | 水細金具 | cs_tac.9 #353b45 #fae59f *crane | 7200 | 3 | 新しい包み紙の端に潮の跡。装填が速いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.18 rld=12 han=9 rel=11 mov=-11 mount
    cs_tac_0ko | 藍島の二枚足金具 | 藍二金具 | cs_tac.22 #346b77 #eae5ba *fish | 3550 | 2 | 代金は港を出た時に払う約束だった。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.07 han=10 mov=10 acc=9 rel=-7 rld=-11 mount
    cs_tac_0kp | 麦舟の肉抜き金具 | 麦肉金具 | cs_tac.23 #784b43 #a5d4ad *eye | 11800 | 4 | 港の決める検査を通った品。撃った時の跳ねが浅いが、装填に時間がかかる。 | slot=tac fits=long kg=0.08 rel=10 rec=-12 han=8 rld=-10 mount
    cs_tac_0kq | 丸石の小型金具 | 丸小金具 | cs_tac.6 #4d7569 #e9ce88 *star | 660 | 1 | 一年越しに注文主へ届いた。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.27 stl=11 rec=-9 mov=9 acc=-15 han=-10 mount
    cs_tac_0kr | 白湾の肉抜き金具 | 白肉金具 | cs_tac.15 #6e627d #eb886b *helm | 320 | 1 | 故障した船の荷から回収した。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.05 rld=9 han=11 stl=-7 rec=12 mount
    cs_tac_0ks | 黒瀬の小型金具 | 黒小金具 | cs_tac.27 #497264 #e9ce88 *paw | 500 | 1 | 黒瀬製。すぐに構えられる。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.11 mov=14 han=8 rld=-12 stl=-10 mount
    cs_tac_0kt | 麦舟の小型金具 | 麦小金具 | cs_tac.4 #717667 #82d3d5 *eye | 8500 | 3 | 麦舟製。歩きながら狙いやすい。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.25 stl=15 rld=5 mov=6 acc=-5 mount
    cs_tac_0ku | 雨宿りの二枚足金具 | 雨二金具 | cs_tac.31 #88764a #94cbc3 *bolt | 56900 | 5 | 入江の奥の工場で作られる。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.11 mov=14 han=13 stl=10 rel=-6 mount
    cs_tac_0kv | 橋守の二階金具 | 橋二金具 | cs_tac.9 #a98557 #c1e4be *flame | 6400 | 3 | 波をかぶる職場からの注文品。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.21 stl=13 rec=-11 mov=-7 mount
    cs_tac_0kw | 緑湾の二股金具 | 緑二金具 | cs_tac.1 #465c67 #fca34e *anchor | 320 | 1 | 倉持ちの船主の特注品。装填が速いが、不調が出やすい。 | slot=tac fits=hand kg=0.11 rld=12 rec=-5 han=-11 rel=-9 mount
    cs_tac_0kx | 深瀬の斜め金具 | 深斜金具 | cs_tac.24 #6a7180 #d9d5fe *anchor | 830 | 1 | 油染みの荷札が古さを語る。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.24 rld=15 stl=5 mov=9 han=-7 acc=-14 mount
    cs_tac_0ky | 灰波の折り返し金具 | 灰折金具 | cs_tac.16 #417573 #e9ce88 *paw | 470 | 1 | 浜の組合が数をそろえた。動作が安定するが、装填に時間がかかる。 | slot=tac fits=long kg=0.24 rel=9 han=7 rec=6 rld=-7 mount
    cs_tac_0kz | 舟番の二階金具 | 舟二金具 | cs_tac.16 #417573 #96d0d4 *snow | 1350 | 1 | 舟番製。撃った時の跳ねが浅い。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.08 han=14 stl=5 rec=-6 acc=-8 rld=-8 mount
    cs_tac_0l0 | 名残浦の高台金具 | 名高金具 | cs_tac.24 #655446 #f59465 *bird | 1600 | 2 | 名残浦製。不調を起こしにくい。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.25 han=17 rel=6 rec=11 mount
    cs_tac_0l1 | 造船台の段付き金具 | 造段金具 | cs_tac.30 #88764a #82d3d5 *band | 2400 | 2 | 埠頭の仲買が押さえた品。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.16 stl=18 rel=10 mov=-5 han=-10 mount
    cs_tac_0l2 | 藻浜の中空金具 | 藻中金具 | cs_tac.25 #657348 #fae59f *leaf | 3550 | 2 | 渡し舟で島から届く。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.24 rel=11 rld=12 mov=-7 mount
    cs_tac_0l3 | 銀笛の二階金具 | 銀二金具 | cs_tac.1 #927053 #96d0d4 *wave | 3750 | 2 | 銀笛製。歩きながら狙いやすい。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.19 han=18 rld=8 mov=14 rec=15 rel=-8 mount
    cs_tac_0l4 | 浜影のすそ広金具 | 浜す金具 | cs_tac.50 #784b43 #94cbc3 *bolt | 1350 | 1 | 船台の職人が選んだ。光点で狙う。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.12 rel=9 han=7 stl=11 rld=-14 acc=-6 laser=1 mount
    cs_tac_0l5 | 夕映の横付け金具 | 夕横金具 | cs_tac.30 #7e7261 #96d0d4 *note | 1150 | 1 | 引き揚げ船の整備班に好まれた。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=hand kg=0.22 rel=7 stl=9 han=6 mov=-7 rld=-7 mount
    cs_tac_0l6 | 雨宿りの石畳金具 | 雨石金具 | cs_tac.10 #88764a #fae59f *bolt | 5000 | 3 | 入江の奥の工場で作られる。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=long kg=0.24 rel=18 han=5 mov=-5 mount
    cs_tac_0l7 | 銀笛の折り返し金具 | 銀折金具 | cs_tac.12 #5b7374 #eae5ba *wave | 700 | 1 | あの夜、波止場に残された一品。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.07 stl=7 acc=7 rel=9 han=-10 mov=-9 mount
    cs_tac_0l8 | 水先の片脚金具 | 水片金具 | cs_tac.44 #667776 #f59465 *eye | 1950 | 2 | 三つの島で持ち回りで作る。光点で狙う。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=hand kg=0.23 mov=12 rld=12 han=7 stl=-13 acc=-9 laser=1 mount
    cs_tac_0l9 | 橋守の横付け金具 | 橋横金具 | cs_tac.6 #667776 #e5ae59 *flame | 1600 | 2 | 波をかぶる職場からの注文品。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.17 han=14 mov=13 rel=-9 stl=-10 mount
    cs_tac_0la | 雲間の伸び脚金具 | 雲伸金具 | cs_tac.6 #406498 #d9d5fe *star4 | 3700 | 2 | 雲間製。照準がすっと戻る。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.11 stl=11 rld=9 mov=13 acc=-9 rel=-8 mount
    cs_tac_0lb | 南岸の横溝金具 | 南横金具 | cs_tac.26 #784b43 #eae5ba *cat | 430 | 1 | 荷札には入港の印が二つ。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.09 rel=12 mov=6 rec=14 mount
    cs_tac_0lc | 浮き橋の片持ち金具 | 浮片金具 | cs_tac.55 #353b45 #deadaf *drop | 13700 | 4 | 小島の工場の最後の出荷品。光点で狙う。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.07 mov=8 stl=12 rld=6 acc=-5 laser=1 mount
    cs_tac_0ld | 舟番の帯留め金具 | 舟帯金具 | cs_tac.5 #88764a #fca34e *snow | 35700 | 5 | 夜番の腰袋に収まっていた。撃った時の跳ねが浅いが、装填に時間がかかる。 | slot=tac fits=long kg=0.2 han=16 mov=8 rec=-16 stl=-9 rld=-6 mount
    cs_tac_0le | 水車の鉄橋金具 | 水鉄金具 | cs_tac.26 #417573 #94cbc3 *quarter | 1050 | 1 | 届け先の名だけ塩で消えた。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.2 stl=12 rld=10 rec=12 mount
    cs_tac_0lf | 夜波の穴あき金具 | 夜穴金具 | cs_tac.3 #927053 #e9ce88 *crab | 1200 | 1 | 桟橋の朝市に並ぶ品。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.04 rld=16 acc=8 stl=-9 rel=-9 mount
    cs_tac_0lg | 塩樽の細身金具 | 塩細金具 | cs_tac.30 #927053 #c1e4be *maple | 5700 | 3 | 長旅の末に浜へ届いた。肩への響きが小さいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.23 rld=13 rec=-13 mov=7 acc=-15 mount
    cs_tac_0lh | 丸石の格子金具 | 丸格金具 | cs_tac.28 #835245 #eb886b *star | 14100 | 4 | 丸石製。歩きながら狙いやすい。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.09 stl=17 rld=10 mov=13 acc=-10 han=-5 mount
    cs_tac_0li | 飛沫の低床金具 | 飛低金具 | cs_tac.10 #4d7569 #d4e9f7 *drop | 410 | 1 | 旧い型を直して作った。撃った時の跳ねが浅いが、装填に時間がかかる。 | slot=tac fits=long kg=0.25 han=9 rec=-13 rel=-15 rld=-10 mount
    cs_tac_0lj | 水先の三角座金具 | 水三金具 | cs_tac.20 #477392 #82d3d5 *eye | 8100 | 3 | 三つの島で持ち回りで作る。狙った点に集まるが、不調が出やすい。 | slot=tac fits=long kg=0.04 rld=9 stl=9 acc=9 rel=-9 mount
    cs_tac_0lk | 水鏡の横付け金具 | 水横金具 | cs_tac.31 #6a7180 #eae5ba *ship | 7900 | 3 | 北向きの工房で一つずつ仕上げる。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.25 rld=8 rec=-8 stl=9 han=-7 mount
    cs_tac_0ll | 岩戸の段付き金具 | 岩段金具 | cs_tac.19 #7c5853 #f59465 *mount | 880 | 1 | 岩戸製。装填が速い。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.19 rel=17 rld=13 stl=-10 acc=-11 mount
    cs_tac_0lm | 雨宿りの斜め金具 | 雨斜金具 | cs_tac.25 #425262 #deadaf *bolt | 330 | 1 | 入江の奥の工場で作られる。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.24 han=12 rel=7 rld=8 stl=-13 mov=-13 mount
    cs_tac_0ln | 片帆の高台金具 | 片高金具 | cs_tac.17 #784b43 #a5d4ad *flame | 2600 | 2 | 船の道具部屋で手入れされていた。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.19 rel=12 stl=7 rld=-6 mount
    cs_tac_0lo | 明け浜の伸び脚金具 | 明伸金具 | cs_tac.25 #465c67 #d9d5fe *tri | 7200 | 3 | 船から船へと渡り歩いた。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.2 mov=13 stl=12 rec=6 mount
    cs_tac_0lp | 小潮の横付け金具 | 小横金具 | cs_tac.16 #6e627d #fca34e *shield | 8300 | 3 | 運び手は渡し賃をこれで払った。肩への響きが小さいが、歩くと狙いが散る。 | slot=tac fits=long kg=0.25 han=9 rec=-14 stl=11 mov=-10 rld=-6 mount
    cs_tac_0lq | 橋守の低床金具 | 橋低金具 | cs_tac.26 #a98557 #96d0d4 *flame | 5700 | 3 | 波をかぶる職場からの注文品。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.05 rld=18 han=7 rel=-7 mount
    cs_tac_0lr | 藍島の鉄橋金具 | 藍鉄金具 | cs_tac.8 #9c5549 #79bdf1 *fish | 3650 | 2 | 代金は港を出た時に払う約束だった。狙った点に集まるが、照準が戻りにくい。 | slot=tac fits=long kg=0.23 han=12 acc=14 rel=6 stl=-8 rec=10 mount
    cs_tac_0ls | 浜影の伸び脚金具 | 浜伸金具 | cs_tac.3 #60738a #a5d4ad *bolt | 320 | 1 | 船台の職人が選んだ。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.08 stl=8 han=7 rld=5 mov=-9 rel=-12 mount
    cs_tac_0lt | 砂時計の小型金具 | 砂小金具 | cs_tac.16 #835245 #a5d4ad *bird | 380 | 1 | 出荷の日に大雨が降った。狙った点に集まるが、不調が出やすい。 | slot=tac fits=hand kg=0.25 stl=12 acc=13 rel=-14 rld=-15 mount
    cs_tac_0lu | 油桟橋の横溝金具 | 油横金具 | cs_tac.30 #685b65 #e9ce88 *star4 | 890 | 1 | 月に一便の小船で届く。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.1 rld=14 rel=15 rec=11 mov=-8 mount
    cs_tac_0lv | 雲間の折り返し金具 | 雲折金具 | cs_tac.58 #406498 #fae59f *star4 | 7900 | 3 | その昔、灯台行きの船に積まれた。光点で狙う。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.16 rld=10 han=13 rel=-6 laser=1 mount
    cs_tac_0lw | 小舟の舟底金具 | 小舟金具 | cs_tac.27 #497264 #79bdf1 *crown | 2700 | 2 | 波打ち際の小さな店で売る。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.22 rld=12 stl=6 rel=-5 mount
    cs_tac_0lx | 織潮の中空金具 | 織中金具 | cs_tac.26 #546551 #c1e4be *gear | 39200 | 5 | 古い作業日誌の図案を起こした。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.26 mov=16 rld=13 han=7 rec=6 mount
    cs_tac_0ly | 貝殻の穴あき金具 | 貝穴金具 | cs_tac.15 #4d7569 #d4e9f7 *tower | 620 | 1 | 積み荷には目印の白い糸が結ばれる。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.06 mov=13 rel=5 rld=-7 han=-9 mount
    cs_tac_0lz | 長浜の舟底金具 | 長舟金具 | cs_tac.57 #346b77 #fae59f *maple | 550 | 1 | 係留索の切れ端で包んであった。光点で狙う。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.17 stl=9 mov=11 acc=6 rec=15 rld=-11 laser=1 mount
    cs_tac_0m0 | 港外の細身金具 | 港細金具 | cs_tac.29 #6e627d #d4e9f7 *sun | 570 | 1 | 川を下って浜へ届く。肩への響きが小さいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.25 stl=8 rec=-11 mov=6 acc=-11 rel=-12 mount
    cs_tac_0m1 | 造船台の斜め金具 | 造斜金具 | cs_tac.4 #717667 #f59465 *band | 480 | 1 | 埠頭の仲買が押さえた品。すばやく弾を替えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.15 rld=10 rec=-7 han=-9 mov=-7 mount
    cs_tac_0m2 | 西堤の格子金具 | 西格金具 | cs_tac.22 #477392 #82d3d5 *dot | 21500 | 4 | 船具屋の棚に長く置かれていた。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.08 rel=18 acc=12 han=11 mov=-15 mount
    cs_tac_0m3 | 丸石の横溝金具 | 丸横金具 | cs_tac.53 #6d7b92 #a5d4ad *star | 530 | 1 | 一年越しに注文主へ届いた。光点で狙う。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 mov=7 stl=10 acc=-15 laser=1 mount
    cs_tac_0m4 | 丸石の縦溝金具 | 丸縦金具 | cs_tac.24 #685b65 #eb886b *star | 3300 | 2 | 一年越しに注文主へ届いた。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.17 mov=18 rec=-14 stl=7 rel=-13 acc=-14 mount
    cs_tac_0m5 | 砂舟の斜め金具 | 砂斜金具 | cs_tac.23 #835245 #e9ce88 *crane | 320 | 1 | 倉の床板の下から出てきた。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.21 han=13 mov=6 rec=5 stl=-15 mount
    cs_tac_0m6 | 朝凪の三角座金具 | 朝三金具 | cs_tac.28 #935632 #f59465 *fish | 30800 | 5 | 潮が引いた時だけ開く工房から来た。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.06 rld=17 rec=-14 han=-5 mount
    cs_tac_0m7 | 網倉の平台金具 | 網平金具 | cs_tac.12 #596985 #a5d4ad *helm | 9600 | 3 | 港の倉で整備した。狙った点に集まるが、不調が出やすい。 | slot=tac fits=long kg=0.23 mov=13 acc=14 rel=-11 mount
    cs_tac_0m8 | 長浜の段付き金具 | 長段金具 | cs_tac.25 #346b77 #fca34e *maple | 30000 | 5 | 係留索の切れ端で包んであった。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.11 rld=18 mov=17 stl=9 rec=8 han=-7 mount
    cs_tac_0m9 | 水先の板重ね金具 | 水板金具 | cs_tac.5 #477392 #e5ae59 *eye | 24500 | 4 | 三つの島で持ち回りで作る。肩への響きが小さいが、照準が戻りにくい。 | slot=tac fits=long kg=0.13 rel=11 han=12 rec=-12 stl=-10 mount
    cs_tac_0ma | 飛沫の舟底金具 | 飛舟金具 | cs_tac.23 #406498 #eb886b *drop | 5500 | 3 | 旧い型を直して作った。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.05 han=10 mov=7 rel=9 rld=-9 mount
    cs_tac_0mb | 潮輪の格子金具 | 潮格金具 | cs_tac.30 #a98557 #fca34e *cat | 4950 | 3 | 船頭が代金の代わりに置いていった。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.07 han=11 rld=15 stl=5 rel=-14 mount
    cs_tac_0mc | 南岸の肉抜き金具 | 南肉金具 | cs_tac.2 #497264 #f59465 *cat | 1050 | 1 | 南岸製。装填が速い。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.14 mov=13 rld=8 acc=5 stl=-7 han=-15 mount
    cs_tac_0md | 長浜の鉄橋金具 | 長鉄金具 | cs_tac.12 #9c5549 #fca34e *maple | 8000 | 3 | 係留索の切れ端で包んであった。肩への響きが小さいが、不調が出やすい。 | slot=tac fits=long kg=0.19 stl=10 rec=-13 mov=7 rel=-14 mount
    cs_tac_0me | 潮輪の板重ね金具 | 潮板金具 | cs_tac.7 #353b45 #d9d5fe *cat | 19900 | 4 | 船頭が代金の代わりに置いていった。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.18 stl=11 han=13 rel=11 acc=-7 mount
    cs_tac_0mf | 小潮の中空金具 | 小中金具 | cs_tac.15 #596985 #fca34e *shield | 2000 | 2 | 運び手は渡し賃をこれで払った。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=long kg=0.09 rel=17 han=13 mov=-12 stl=-5 mount
    cs_tac_0mg | 小潮の二階金具 | 小二金具 | cs_tac.27 #596985 #d9d5fe *shield | 2850 | 2 | 運び手は渡し賃をこれで払った。まとまりが良いが、装填に時間がかかる。 | slot=tac fits=long kg=0.08 rel=8 acc=10 rld=-7 mount
    cs_tac_0mh | 長浜の二階金具 | 長二金具 | cs_tac.12 #477476 #d4e9f7 *maple | 450 | 1 | 係留索の切れ端で包んであった。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.11 mov=16 rec=-9 rel=-13 acc=-12 mount
    cs_tac_0mi | 貝殻の横付け金具 | 貝横金具 | cs_tac.8 #835245 #d4e9f7 *tower | 680 | 1 | 積み荷には目印の白い糸が結ばれる。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.25 rld=11 stl=10 acc=11 han=-12 rec=15 mount
    cs_tac_0mj | 緑湾の伸び脚金具 | 緑伸金具 | cs_tac.4 #477476 #fca34e *anchor | 2200 | 2 | 倉持ちの船主の特注品。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.18 rld=14 mov=15 stl=9 acc=-13 rel=-12 mount
    cs_tac_0mk | 小潮の滑り止め金具 | 小滑金具 | cs_tac.20 #596985 #c1e4be *shield | 35100 | 5 | 運び手は渡し賃をこれで払った。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.07 stl=18 rec=-15 mov=-6 mount
    cs_tac_0ml | 丸石の滑り止め金具 | 丸滑金具 | cs_tac.18 #685b65 #e9ce88 *star | 63300 | 5 | 一年越しに注文主へ届いた。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.24 mov=17 rel=14 stl=14 han=-13 mount
    cs_tac_0mm | 波頭の小型金具 | 波小金具 | cs_tac.49 #4d7569 #79bdf1 *wave | 320 | 1 | 夜明けの船荷に紛れていた。光点で狙う。歩いても狙いがぶれにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.19 mov=8 acc=7 stl=-8 rld=-15 laser=1 mount
    cs_tac_0mn | 舟渡しの二枚足金具 | 舟二金具 | cs_tac.29 #657348 #eae5ba *gear | 30500 | 5 | 舟渡し製。照準がすっと戻る。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.1 mov=15 han=9 stl=15 rel=-5 rld=-7 mount
    cs_tac_0mo | 舟渡しの穴あき金具 | 舟穴金具 | cs_tac.5 #935632 #f59465 *gear | 25100 | 4 | 海辺で働く人に先に回された。装填が速いが、照準が戻りにくい。 | slot=tac fits=long kg=0.25 rld=15 acc=10 mov=10 stl=-11 mount
    cs_tac_0mp | 帆綱の格子金具 | 帆格金具 | cs_tac.9 #353b45 #e9ce88 *bars | 1400 | 1 | 保管箱には小さな潮だまりの跡。撃った時の跳ねが浅いが、不調が出やすい。 | slot=tac fits=long kg=0.18 mov=10 rec=-14 rel=-11 rld=-9 mount
    cs_tac_0mq | 岩戸の平台金具 | 岩平金具 | cs_tac.43 #7c5853 #e5ae59 *mount | 3350 | 2 | 海霧の切れ間を縫って運び込んだ。光点で狙う。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.1 mov=11 acc=5 rel=12 han=-13 rld=-6 laser=1 mount
    cs_tac_0mr | 丸石の丸窓金具 | 丸丸金具 | cs_tac.8 #5b7374 #a5d4ad *star | 18200 | 4 | 一年越しに注文主へ届いた。装填が速いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.26 han=12 stl=12 rld=15 mov=-12 mount
    cs_tac_0ms | 夜波の板重ね金具 | 夜板金具 | cs_tac.14 #477476 #94cbc3 *crab | 19600 | 4 | 夜波製。狙った点に集まる。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.25 han=17 acc=15 rld=-10 mount
    cs_tac_0mt | 水先の小型金具 | 水小金具 | cs_tac.31 #477392 #96d0d4 *eye | 620 | 1 | 水先製。すぐに構えられる。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.22 rel=9 han=8 rec=11 mount
    cs_tac_0mu | 長浜の折り返し金具 | 長折金具 | cs_tac.50 #546567 #fae59f *maple | 8000 | 3 | 係留索の切れ端で包んであった。光点で狙う。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.05 han=18 stl=15 mov=-14 laser=1 mount
    cs_tac_0mv | 小潮の舟底金具 | 小舟金具 | cs_tac.9 #465c67 #96d0d4 *shield | 13100 | 4 | 運び手は渡し賃をこれで払った。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.25 rld=14 rec=-13 han=6 rel=-13 mount
    cs_tac_0mw | 南岸の低床金具 | 南低金具 | cs_tac.5 #88764a #e5ae59 *cat | 38800 | 5 | 荷札には入港の印が二つ。抜く手が速くなるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.08 rel=13 rld=13 han=15 rec=8 mount
    cs_tac_0mx | 東浜の小型金具 | 東小金具 | cs_tac.24 #685b65 #c1e4be *ring | 510 | 1 | 東浜製。不調を起こしにくい。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.26 stl=10 rel=10 acc=-14 mount
    cs_tac_0my | 灰波の横溝金具 | 灰横金具 | cs_tac.23 #417573 #d4e9f7 *paw | 2800 | 2 | 浜の組合が数をそろえた。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 rel=12 han=14 rld=-5 rec=6 mount
    cs_tac_0mz | 鯨骨の高台金具 | 鯨高金具 | cs_tac.22 #546567 #a5d4ad *flower | 1100 | 1 | 大橋の下の売店が取り寄せた。まとまりが良いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.17 mov=12 acc=13 rec=11 stl=-9 mount
    cs_tac_0n0 | 南岸の舟底金具 | 南舟金具 | cs_tac.7 #497264 #eae5ba *cat | 1000 | 1 | 南岸製。狙った点に集まる。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.23 han=16 acc=6 mov=-8 stl=-8 mount
    cs_tac_0n1 | 小潮の板重ね金具 | 小板金具 | cs_tac.20 #6e627d #d9d5fe *shield | 320 | 1 | 小潮製。装填が速い。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.11 stl=12 rld=9 acc=-13 rec=5 mount
    cs_tac_0n2 | 小舟の滑り止め金具 | 小滑金具 | cs_tac.27 #717667 #d4e9f7 *crown | 1350 | 1 | 波打ち際の小さな店で売る。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.18 han=12 rld=11 stl=-7 rec=6 mount
    cs_tac_0n3 | 網倉の滑り止め金具 | 網滑金具 | cs_tac.6 #417573 #79bdf1 *helm | 620 | 1 | 港の倉で整備した。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.16 rel=10 han=5 mov=11 rec=8 acc=-11 mount
    cs_tac_0n4 | 麦舟の舟底金具 | 麦舟金具 | cs_tac.25 #353b45 #82d3d5 *eye | 3850 | 2 | 港の決める検査を通った品。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=long kg=0.25 rld=18 mov=16 rel=-7 acc=-11 mount
    cs_tac_0n5 | 港外の三角座金具 | 港三金具 | cs_tac.18 #6e627d #eb886b *sun | 3700 | 2 | 川を下って浜へ届く。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.16 mov=18 han=9 rel=7 rec=10 rld=-9 mount
    cs_tac_0n6 | 水車の穴あき金具 | 水穴金具 | cs_tac.31 #657348 #eb886b *quarter | 32500 | 5 | 届け先の名だけ塩で消えた。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.26 mov=15 acc=10 rec=-11 rld=-14 mount
    cs_tac_0n7 | 明け浜の平台金具 | 明平金具 | cs_tac.23 #967f64 #96d0d4 *tri | 2050 | 2 | 船から船へと渡り歩いた。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.25 stl=9 han=13 rld=-11 mount
    cs_tac_0n8 | 水車の石畳金具 | 水石金具 | cs_tac.5 #657348 #94cbc3 *quarter | 28700 | 5 | 届け先の名だけ塩で消えた。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.24 rld=17 han=15 mov=16 rec=9 acc=-8 mount
    cs_tac_0n9 | 千鳥の平台金具 | 千平金具 | cs_tac.4 #784b43 #deadaf *key | 12500 | 4 | 時化で遅れていた荷の一つ。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=long kg=0.24 rel=18 rld=16 mov=-9 mount
    cs_tac_0na | 沖針の穴あき金具 | 沖穴金具 | cs_tac.13 #6a7180 #f59465 *star | 6200 | 3 | 見本市でひときわ目を引いた。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=long kg=0.15 rel=15 han=14 mov=-9 mount
    cs_tac_0nb | 残月の平台金具 | 残平金具 | cs_tac.17 #417573 #e9ce88 *hex | 64900 | 5 | 出港前の船へ運ぶはずの品。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.13 rld=11 acc=13 stl=15 han=-8 mount
    cs_tac_0nc | 銀笛の横付け金具 | 銀横金具 | cs_tac.20 #6a7180 #eae5ba *wave | 970 | 1 | あの夜、波止場に残された一品。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.04 mov=16 acc=8 rec=11 rld=-8 mount
    cs_tac_0nd | 西堤の段付き金具 | 西段金具 | cs_tac.35 #477392 #82d3d5 *dot | 960 | 1 | 船具屋の棚に長く置かれていた。光点で狙う。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.2 han=14 stl=11 rel=-11 mov=-10 laser=1 mount
    cs_tac_0ne | 岩戸の帯留め金具 | 岩帯金具 | cs_tac.24 #477392 #82d3d5 *mount | 19500 | 4 | 海霧の切れ間を縫って運び込んだ。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=hand kg=0.09 han=11 rec=-7 stl=14 rel=-8 mount
    cs_tac_0nf | 緑湾の台座金具 | 緑台金具 | cs_tac.8 #465c67 #d9d5fe *anchor | 38900 | 5 | 倉持ちの船主の特注品。狙った点に集まるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 han=11 acc=11 rec=-9 mov=-5 mount
    cs_tac_0ng | 飛沫の石畳金具 | 飛石金具 | cs_tac.19 #685b65 #eb886b *drop | 4400 | 3 | 旧い型を直して作った。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.06 han=13 acc=9 rec=-8 rld=-8 mov=-9 mount
    cs_tac_0nh | 南岸の平台金具 | 南平金具 | cs_tac.52 #717667 #82d3d5 *cat | 2400 | 2 | 荷札には入港の印が二つ。光点で狙う。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.09 han=14 stl=11 mov=-14 laser=1 mount
    cs_tac_0ni | 小舟の格子金具 | 小格金具 | cs_tac.28 #784b43 #eb886b *crown | 66100 | 5 | 波打ち際の小さな店で売る。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.22 rel=12 stl=14 rld=16 acc=-6 mount
    cs_tac_0nj | 西堤の石畳金具 | 西石金具 | cs_tac.18 #7c5853 #e5ae59 *dot | 920 | 1 | 船具屋の棚に長く置かれていた。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.24 rld=16 mov=13 rec=12 rel=-10 mount
    cs_tac_0nk | 浮き橋の平台金具 | 浮平金具 | cs_tac.24 #353b45 #fca34e *drop | 2300 | 2 | 小島の工場の最後の出荷品。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.24 rld=13 acc=6 han=12 mov=-12 stl=-7 mount
    cs_tac_0nl | 長浜の穴あき金具 | 長穴金具 | cs_tac.63 #477476 #94cbc3 *maple | 4700 | 3 | 係留索の切れ端で包んであった。光点で狙う。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.22 rld=13 rel=10 mov=10 han=-8 stl=-12 laser=1 mount
    cs_tac_0nm | 潮輪の三角座金具 | 潮三金具 | cs_tac.3 #667776 #e5ae59 *cat | 1100 | 1 | 船頭が代金の代わりに置いていった。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.12 han=12 stl=10 rel=-7 rld=-8 mount
    cs_tac_0nn | 網倉の横付け金具 | 網横金具 | cs_tac.21 #5a704e #79bdf1 *helm | 11200 | 4 | 港の倉で整備した。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.2 stl=18 rel=7 han=12 rld=-15 mount
    cs_tac_0no | 麦舟の石畳金具 | 麦石金具 | cs_tac.20 #353b45 #eae5ba *eye | 2700 | 2 | 麦舟製。狙った点に集まる。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.05 mov=17 acc=13 rec=6 rld=-15 mount
    cs_tac_0np | 深瀬の平台金具 | 深平金具 | cs_tac.29 #9c5549 #c1e4be *anchor | 7500 | 3 | 油染みの荷札が古さを語る。まとまりが良いが、照準が戻りにくい。 | slot=tac fits=long kg=0.21 rel=11 acc=15 mov=15 stl=-13 rld=-14 mount
    cs_tac_0nq | 霧明けの小型金具 | 霧小金具 | cs_tac.5 #6e627d #fae59f *moon | 990 | 1 | 橋のたもとの工員が分けてくれた。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.13 han=12 rel=7 acc=-10 mount
    cs_tac_0nr | 漁り火の低床金具 | 漁低金具 | cs_tac.0 #9c5549 #f59465 *arrow | 25900 | 4 | 埠頭の修理会に出た品。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.25 rld=14 han=9 rec=-9 stl=-6 mount
    cs_tac_0ns | 岩戸の肉抜き金具 | 岩肉金具 | cs_tac.1 #6d7b92 #f59465 *mount | 4100 | 3 | 海霧の切れ間を縫って運び込んだ。狙った点に集まるが、照準が戻りにくい。 | slot=tac fits=long kg=0.18 rel=12 acc=12 stl=-5 rld=-6 mount
    cs_tac_0nt | 舟番の格子金具 | 舟格金具 | cs_tac.14 #546551 #d9d5fe *snow | 370 | 1 | 夜番の腰袋に収まっていた。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.08 stl=9 rld=5 rel=5 rec=7 acc=-8 mount
    cs_tac_0nu | 渡り瀬の横付け金具 | 渡横金具 | cs_tac.6 #596985 #79bdf1 *flower | 3050 | 2 | 箱に出荷の日だけを打った。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 rel=13 han=9 stl=7 acc=-12 mount
    cs_tac_0nv | 浜影の板重ね金具 | 浜板金具 | cs_tac.22 #997050 #eb886b *bolt | 15600 | 4 | 船台の職人が選んだ。動作が安定するが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.04 rel=14 mov=5 rld=12 rec=5 mount
    cs_tac_0nw | 水脈の二股金具 | 水二金具 | cs_tac.20 #a98557 #fae59f *crane | 610 | 1 | 新しい包み紙の端に潮の跡。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.11 rel=7 acc=5 rec=8 mount
    cs_tac_0nx | 渡り瀬の縦溝金具 | 渡縦金具 | cs_tac.24 #967f64 #a5d4ad *flower | 12800 | 4 | 箱に出荷の日だけを打った。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.09 han=16 rel=15 rec=6 mount
    cs_tac_0ny | 塩樽の段付き金具 | 塩段金具 | cs_tac.1 #6a7180 #fae59f *maple | 490 | 1 | 塩樽製。すぐに構えられる。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.12 stl=16 han=14 mov=-13 rel=-14 mount
    cs_tac_0nz | 緑湾の鉄橋金具 | 緑鉄金具 | cs_tac.3 #477476 #deadaf *anchor | 4450 | 3 | 倉持ちの船主の特注品。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.17 rel=16 han=9 acc=15 rld=-15 mov=-11 mount
    cs_tac_0o0 | 朝凪の縦溝金具 | 朝縦金具 | cs_tac.26 #465c67 #f59465 *fish | 10200 | 3 | 潮が引いた時だけ開く工房から来た。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.18 mov=12 rel=12 rld=9 rec=6 han=-5 mount
    cs_tac_0o1 | 残月の伸び脚金具 | 残伸金具 | cs_tac.18 #657348 #eb886b *hex | 4800 | 3 | 出港前の船へ運ぶはずの品。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.13 stl=13 rel=16 mov=13 han=-9 acc=-14 mount
    cs_tac_0o2 | 水車の縦溝金具 | 水縦金具 | cs_tac.29 #425262 #79bdf1 *quarter | 1150 | 1 | 届け先の名だけ塩で消えた。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.13 stl=15 rel=8 mov=8 rld=-12 rec=10 mount
    cs_tac_0o3 | 砂時計の細身金具 | 砂細金具 | cs_tac.7 #406498 #82d3d5 *bird | 11500 | 4 | 砂時計製。歩きながら狙いやすい。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.19 stl=16 mov=14 han=-9 mount
    cs_tac_0o4 | 沖針の肉抜き金具 | 沖肉金具 | cs_tac.47 #927053 #82d3d5 *star | 7600 | 3 | 見本市でひときわ目を引いた。光点で狙う。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.06 han=14 stl=14 acc=-5 rld=-5 laser=1 mount
    cs_tac_0o5 | 砂時計の中空金具 | 砂中金具 | cs_tac.1 #406498 #eae5ba *bird | 14200 | 4 | 出荷の日に大雨が降った。歩いても狙いがぶれにくいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.19 mov=18 acc=10 rld=-9 mount
    cs_tac_0o6 | 検潮の格子金具 | 検格金具 | cs_tac.22 #935632 #eb886b *sun | 3550 | 2 | 油紙に包んで船で送る。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.19 rld=18 han=11 rel=-14 mount
    cs_tac_0o7 | 西堤の小型金具 | 西小金具 | cs_tac.18 #835245 #a5d4ad *dot | 2500 | 2 | 船具屋の棚に長く置かれていた。すばやく弾を替えられるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.09 rld=14 stl=12 rec=-10 mov=-12 han=-12 mount
    cs_tac_0o8 | 舟番の穴あき金具 | 舟穴金具 | cs_tac.51 #417573 #c1e4be *snow | 11400 | 4 | 夜番の腰袋に収まっていた。光点で狙う。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.04 rld=10 stl=6 rel=13 han=-9 laser=1 mount
    cs_tac_0o9 | 小舟の横溝金具 | 小横金具 | cs_tac.10 #497264 #e9ce88 *crown | 15400 | 4 | 波打ち際の小さな店で売る。まとまりが良いが、装填に時間がかかる。 | slot=tac fits=long kg=0.26 mov=9 acc=10 rel=9 rld=-7 mount
    cs_tac_0oa | 岩戸の角脚金具 | 岩角金具 | cs_tac.8 #477392 #eae5ba *mount | 17000 | 4 | 海霧の切れ間を縫って運び込んだ。肩への響きが小さいが、装填に時間がかかる。 | slot=tac fits=long kg=0.24 han=12 rec=-16 rld=-7 mount
    cs_tac_0ob | 銀笛の片脚金具 | 銀片金具 | cs_tac.21 #6a7180 #96d0d4 *wave | 4050 | 3 | あの夜、波止場に残された一品。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.05 stl=13 han=12 rel=9 rec=8 mov=-7 mount
    cs_tac_0oc | 朝凪の台座金具 | 朝台金具 | cs_tac.42 #935632 #82d3d5 *fish | 1900 | 2 | 潮が引いた時だけ開く工房から来た。光点で狙う。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.18 stl=14 rel=13 rld=7 han=-10 rec=13 laser=1 mount
    cs_tac_0od | 丸石の石畳金具 | 丸石金具 | cs_tac.26 #6d7b92 #eb886b *star | 4850 | 3 | 丸石製。狙った点に集まる。装填が速いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.18 rld=18 acc=12 mov=-14 mount
    cs_tac_0oe | 貝殻の滑り止め金具 | 貝滑金具 | cs_tac.14 #655446 #fca34e *tower | 4100 | 3 | 積み荷には目印の白い糸が結ばれる。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.12 rel=18 acc=8 han=-7 rld=-5 mount
    cs_tac_0of | 小舟の中空金具 | 小中金具 | cs_tac.19 #784b43 #e9ce88 *crown | 940 | 1 | 小舟製。照準がすっと戻る。歩きながら狙いやすいが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.14 mov=17 rel=5 stl=5 acc=-11 han=-9 mount
    cs_tac_0og | 水脈の小型金具 | 水小金具 | cs_tac.6 #667776 #94cbc3 *crane | 18300 | 4 | 新しい包み紙の端に潮の跡。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.09 mov=16 acc=10 rel=-5 mount
    cs_tac_0oh | 舟渡しの低床金具 | 舟低金具 | cs_tac.29 #935632 #eae5ba *gear | 1350 | 1 | 海辺で働く人に先に回された。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=hand kg=0.05 mov=15 rec=-6 rld=-6 rel=-10 mount
    cs_tac_0oi | 網倉の二股金具 | 網二金具 | cs_tac.24 #657348 #eb886b *helm | 800 | 1 | 港の倉で整備した。装填が速いが、不調が出やすい。 | slot=tac fits=long kg=0.07 rld=15 rec=-13 rel=-12 acc=-11 mount
    cs_tac_0oj | 夜波の高台金具 | 夜高金具 | cs_tac.14 #9c5549 #fae59f *crab | 740 | 1 | 桟橋の朝市に並ぶ品。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.06 rel=13 rec=-8 han=-8 rld=-10 mount
    cs_tac_0ok | 雲間の滑り止め金具 | 雲滑金具 | cs_tac.18 #a98557 #c1e4be *star4 | 1800 | 2 | その昔、灯台行きの船に積まれた。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=hand kg=0.12 rld=10 mov=11 stl=8 acc=-8 rel=-10 mount
    cs_tac_0ol | 東浜の伸び脚金具 | 東伸金具 | cs_tac.10 #655446 #c1e4be *ring | 420 | 1 | 沖合の船団から届いた。まとまりが良いが、不調が出やすい。 | slot=tac fits=long kg=0.21 han=9 acc=11 rld=7 rec=13 rel=-13 mount
    cs_tac_0om | 名残浦の平台金具 | 名平金具 | cs_tac.30 #887158 #e5ae59 *bird | 5700 | 3 | 海沿いの作業場で仕上げた。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.1 stl=12 rld=12 rec=-8 mov=-14 mount
    cs_tac_0on | 造船台のすそ広金具 | 造す金具 | cs_tac.22 #717667 #d9d5fe *band | 1300 | 1 | 埠頭の仲買が押さえた品。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=hand kg=0.22 han=18 rec=-7 stl=-9 rel=-10 mount
    cs_tac_0oo | 帆綱の肉抜き金具 | 帆肉金具 | cs_tac.25 #667776 #deadaf *bars | 540 | 1 | 保管箱には小さな潮だまりの跡。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.06 mov=14 rld=15 acc=-15 han=-9 mount
    cs_tac_0op | 漁り火の二枚足金具 | 漁二金具 | cs_tac.15 #927053 #a5d4ad *arrow | 2000 | 2 | 埠頭の修理会に出た品。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.12 han=11 rld=5 acc=6 mov=-11 mount
    cs_tac_0oq | 港外の高台金具 | 港高金具 | cs_tac.8 #6e627d #94cbc3 *sun | 510 | 1 | 港外製。照準がすっと戻る。すぐに構えられるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.19 han=11 stl=7 rec=13 mount
    cs_tac_0or | 飛沫の片持ち金具 | 飛片金具 | cs_tac.4 #6d7b92 #94cbc3 *drop | 610 | 1 | 旧い型を直して作った。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.14 stl=12 mov=8 acc=-6 han=-10 mount
    cs_tac_0os | 藍島の板重ね金具 | 藍板金具 | cs_tac.29 #9c5549 #eb886b *fish | 3950 | 3 | 代金は港を出た時に払う約束だった。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.15 rel=18 mov=6 rec=7 mount
    cs_tac_0ot | 雨宿りの帯留め金具 | 雨帯金具 | cs_tac.4 #425262 #d4e9f7 *bolt | 4650 | 3 | 雨宿り製。すぐに構えられる。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.09 rel=17 han=10 rec=8 mount
    cs_tac_0ou | 水先の中空金具 | 水中金具 | cs_tac.11 #406498 #82d3d5 *eye | 4100 | 3 | 三つの島で持ち回りで作る。狙った点に集まるが、装填に時間がかかる。 | slot=tac fits=long kg=0.21 han=9 acc=14 rld=-11 mount
    cs_tac_0ov | 砂時計の片持ち金具 | 砂片金具 | cs_tac.43 #685b65 #82d3d5 *bird | 520 | 1 | 出荷の日に大雨が降った。光点で狙う。狙った点に集まるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.23 rel=11 acc=11 mov=-13 stl=-11 laser=1 mount
    cs_tac_0ow | 水鏡の中空金具 | 水中金具 | cs_tac.28 #887158 #eae5ba *ship | 1000 | 1 | 北向きの工房で一つずつ仕上げる。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.07 mov=9 han=5 acc=7 rec=14 mount
    cs_tac_0ox | 沖針の伸び脚金具 | 沖伸金具 | cs_tac.8 #346b77 #f59465 *star | 470 | 1 | 見本市でひときわ目を引いた。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.21 han=13 rec=-8 rld=-6 mov=-14 mount
    cs_tac_0oy | 名残浦の肉抜き金具 | 名肉金具 | cs_tac.16 #6a7180 #e5ae59 *bird | 370 | 1 | 海沿いの作業場で仕上げた。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.17 han=13 rld=12 stl=5 rel=-15 acc=-12 mount
    cs_tac_0oz | 浜影の台座金具 | 浜台金具 | cs_tac.55 #997050 #eb886b *bolt | 23900 | 4 | 船台の職人が選んだ。光点で狙う。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.12 stl=15 rel=10 rld=12 mov=-11 laser=1 mount
    cs_tac_0p0 | 飛沫の平台金具 | 飛平金具 | cs_tac.6 #6d7b92 #eb886b *drop | 29200 | 5 | 旧い型を直して作った。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.09 rel=15 rld=9 rec=-9 stl=-6 mount
    cs_tac_0p1 | 織潮の肉抜き金具 | 織肉金具 | cs_tac.1 #88764a #96d0d4 *gear | 1100 | 1 | 古い作業日誌の図案を起こした。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.1 stl=14 rld=7 acc=-11 mount
    cs_tac_0p2 | 港外の横溝金具 | 港横金具 | cs_tac.31 #546567 #79bdf1 *sun | 7300 | 3 | 川を下って浜へ届く。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=hand kg=0.07 mov=16 acc=6 han=8 rel=-14 mount
    cs_tac_0p3 | 緑湾の滑り止め金具 | 緑滑金具 | cs_tac.52 #967f64 #fae59f *anchor | 600 | 1 | 倉持ちの船主の特注品。光点で狙う。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.08 han=13 acc=7 rec=8 rld=-12 laser=1 mount
    cs_tac_0p4 | 片帆の二階金具 | 片二金具 | cs_tac.26 #997050 #f59465 *flame | 4350 | 3 | 船の道具部屋で手入れされていた。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.15 rld=17 rel=6 han=15 stl=-9 rec=10 mount
    cs_tac_0p5 | 水脈の平台金具 | 水平金具 | cs_tac.25 #667776 #d4e9f7 *crane | 8800 | 3 | 新しい包み紙の端に潮の跡。次の狙いをすぐに定められるが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.05 stl=16 rec=-14 acc=-10 mount
    cs_tac_0p6 | 雨宿りの折り返し金具 | 雨折金具 | cs_tac.20 #546551 #deadaf *bolt | 320 | 1 | 入江の奥の工場で作られる。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.2 stl=14 rld=10 han=-9 acc=-13 mount
    cs_tac_0p7 | 波頭の丸窓金具 | 波丸金具 | cs_tac.2 #406498 #eae5ba *wave | 1150 | 1 | 夜明けの船荷に紛れていた。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.24 rel=18 han=14 acc=-14 rld=-7 mount
    cs_tac_0p8 | 水脈の鉄橋金具 | 水鉄金具 | cs_tac.26 #a98557 #fca34e *crane | 390 | 1 | 新しい包み紙の端に潮の跡。動作が安定するが、装填に時間がかかる。 | slot=tac fits=hand kg=0.17 rel=14 acc=5 mov=-7 rld=-12 mount
    cs_tac_0p9 | 砂時計の格子金具 | 砂格金具 | cs_tac.17 #835245 #79bdf1 *bird | 1150 | 1 | 出荷の日に大雨が降った。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.12 rld=14 rec=-7 acc=-12 mount
    cs_tac_0pa | 鯨骨の穴あき金具 | 鯨穴金具 | cs_tac.10 #9c5549 #a5d4ad *flower | 78800 | 5 | 大橋の下の売店が取り寄せた。狙った点に集まるが、不調が出やすい。 | slot=tac fits=long kg=0.25 han=11 rec=-11 acc=16 rel=-10 mount
    cs_tac_0pb | 造船台の細身金具 | 造細金具 | cs_tac.15 #7e7261 #d9d5fe *band | 1050 | 1 | 造船台製。装填が速い。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.21 stl=8 rld=6 han=-7 mount
    cs_tac_0pc | 造船台の縦溝金具 | 造縦金具 | cs_tac.14 #997050 #e5ae59 *band | 26700 | 4 | 埠頭の仲買が押さえた品。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.21 mov=15 rec=-14 han=7 stl=-13 mount
    cs_tac_0pd | 麦舟の三角座金具 | 麦三金具 | cs_tac.6 #784b43 #82d3d5 *eye | 3300 | 2 | 港の決める検査を通った品。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.15 han=16 rld=12 rel=14 mov=-15 acc=-8 mount
    cs_tac_0pe | 舟渡しの横付け金具 | 舟横金具 | cs_tac.19 #935632 #e5ae59 *gear | 3700 | 2 | 舟渡し製。歩きながら狙いやすい。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.07 mov=11 stl=11 acc=13 rec=15 han=-6 mount
    cs_tac_0pf | 黒瀬の細身金具 | 黒細金具 | cs_tac.21 #717667 #79bdf1 *paw | 420 | 1 | 浮き桟橋の定番品。すばやく弾を替えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.19 rel=8 rld=8 stl=5 mov=-10 acc=-7 mount
    cs_tac_0pg | 造船台の角脚金具 | 造角金具 | cs_tac.24 #88764a #f59465 *band | 18100 | 4 | 埠頭の仲買が押さえた品。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=long kg=0.24 han=18 acc=9 mov=9 rld=-14 mount
    cs_tac_0ph | 潮輪の細身金具 | 潮細金具 | cs_tac.0 #667776 #c1e4be *cat | 590 | 1 | 船頭が代金の代わりに置いていった。動作が安定するが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.25 rel=17 rec=-9 rld=-15 acc=-8 mount
    cs_tac_0pi | 油桟橋の滑り止め金具 | 油滑金具 | cs_tac.16 #5b7374 #d4e9f7 *star4 | 58700 | 5 | 月に一便の小船で届く。すぐに構えられるが、装填に時間がかかる。 | slot=tac fits=long kg=0.13 han=18 mov=11 rel=16 rld=-13 mount
    cs_tac_0pj | 水脈の滑り止め金具 | 水滑金具 | cs_tac.2 #667776 #d4e9f7 *crane | 920 | 1 | 新しい包み紙の端に潮の跡。すばやく弾を替えられるが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.08 han=13 rld=17 acc=-12 rec=7 mount
    cs_tac_0pk | 西堤の高台金具 | 西高金具 | cs_tac.11 #406498 #e5ae59 *dot | 340 | 1 | 船具屋の棚に長く置かれていた。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.18 han=12 rec=-7 mov=-10 acc=-8 mount
    cs_tac_0pl | 検潮の段付き金具 | 検段金具 | cs_tac.10 #5a704e #f59465 *sun | 13100 | 4 | 油紙に包んで船で送る。狙った点に集まるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.05 rld=14 acc=15 mov=-8 mount
    cs_tac_0pm | 水鏡の折り返し金具 | 水折金具 | cs_tac.45 #346b77 #f59465 *ship | 800 | 1 | 北向きの工房で一つずつ仕上げる。光点で狙う。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.25 han=10 acc=6 rld=-8 rel=-8 laser=1 mount
    cs_tac_0pn | 名残浦の二階金具 | 名二金具 | cs_tac.2 #887158 #82d3d5 *bird | 2050 | 2 | 海沿いの作業場で仕上げた。装填が速いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.26 han=9 rld=11 mov=-8 mount
    cs_tac_0po | 藻浜の小型金具 | 藻小金具 | cs_tac.11 #657348 #deadaf *leaf | 440 | 1 | 渡し舟で島から届く。装填が速いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.22 rld=15 stl=7 rel=5 acc=-9 han=-14 mount
    cs_tac_0pp | 灰島の板重ね金具 | 灰板金具 | cs_tac.29 #935632 #e5ae59 *snow | 1300 | 1 | 木箱の内側に届け先の地図がある。まとまりが良いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.22 rel=10 acc=13 han=-12 rec=5 mount
    cs_tac_0pq | 丸石の舟底金具 | 丸舟金具 | cs_tac.46 #835245 #79bdf1 *star | 2200 | 2 | 一年越しに注文主へ届いた。光点で狙う。装填が速いが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.14 rld=16 stl=9 acc=-13 laser=1 mount
    cs_tac_0pr | 名残浦の細身金具 | 名細金具 | cs_tac.19 #6a7180 #82d3d5 *bird | 710 | 1 | 海沿いの作業場で仕上げた。すぐに構えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.19 han=18 rec=-11 mov=-11 stl=-15 mount
    cs_tac_0ps | 西堤の片脚金具 | 西片金具 | cs_tac.15 #6d7b92 #a5d4ad *dot | 1750 | 2 | 船具屋の棚に長く置かれていた。すぐに構えられるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.23 mov=12 rld=5 han=14 acc=-14 rel=-5 mount
    cs_tac_0pt | 深瀬の台座金具 | 深台金具 | cs_tac.28 #887158 #d9d5fe *anchor | 6000 | 3 | 油染みの荷札が古さを語る。次の狙いをすぐに定められるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.04 rld=10 stl=11 mov=9 rec=5 acc=-5 mount
    cs_tac_0pu | 飛沫の横溝金具 | 飛横金具 | cs_tac.61 #406498 #deadaf *drop | 810 | 1 | 旧い型を直して作った。光点で狙う。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.1 mov=9 rel=9 han=-8 rec=7 laser=1 mount
    cs_tac_0pv | 砂時計の板重ね金具 | 砂板金具 | cs_tac.27 #685b65 #82d3d5 *bird | 770 | 1 | 出荷の日に大雨が降った。狙った点に集まるが、照準が戻りにくい。 | slot=tac fits=long kg=0.22 rel=8 rld=8 acc=11 stl=-10 mov=-13 mount
    cs_tac_0pw | 底引きの肉抜き金具 | 底肉金具 | cs_tac.27 #7e7261 #fae59f *crown | 440 | 1 | 渡りの船が浜へ残した。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.22 stl=15 rld=6 rel=-10 acc=-8 mount
    cs_tac_0px | 水脈の丸窓金具 | 水丸金具 | cs_tac.12 #477392 #94cbc3 *crane | 11900 | 4 | 新しい包み紙の端に潮の跡。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.23 stl=18 acc=14 han=-5 mov=-7 mount
    cs_tac_0py | 織潮の高台金具 | 織高金具 | cs_tac.11 #997050 #d9d5fe *gear | 26200 | 4 | 古い作業日誌の図案を起こした。抜く手が速くなるが、不調が出やすい。 | slot=tac fits=long kg=0.17 han=13 rld=7 acc=11 rel=-6 mount
    cs_tac_0pz | 残月のすそ広金具 | 残す金具 | cs_tac.15 #5a704e #94cbc3 *hex | 10400 | 4 | 出港前の船へ運ぶはずの品。照準がすっと戻るが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.25 rld=16 stl=16 han=-10 mount
    cs_tac_0q0 | 麦舟の片脚金具 | 麦片金具 | cs_tac.26 #497264 #eae5ba *eye | 4850 | 3 | 港の決める検査を通った品。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.1 mov=15 acc=6 han=9 rel=-8 rec=7 mount
    cs_tac_0q1 | 岩戸の高台金具 | 岩高金具 | cs_tac.18 #477392 #e5ae59 *mount | 1800 | 2 | 海霧の切れ間を縫って運び込んだ。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.18 mov=12 acc=14 han=-12 rec=7 mount
    cs_tac_0q2 | 帆綱の平台金具 | 帆平金具 | cs_tac.11 #a98557 #e9ce88 *bars | 1050 | 1 | 保管箱には小さな潮だまりの跡。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.08 stl=13 rel=9 han=-9 rec=5 mount
    cs_tac_0q3 | 砂舟の平台金具 | 砂平金具 | cs_tac.19 #406498 #79bdf1 *crane | 1700 | 2 | 倉の床板の下から出てきた。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.24 mov=9 rec=-5 acc=5 rel=-13 mount
    cs_tac_0q4 | 飛沫の穴あき金具 | 飛穴金具 | cs_tac.5 #835245 #e9ce88 *drop | 18400 | 4 | 旧い型を直して作った。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.22 rel=13 mov=16 han=-5 mount
    cs_tac_0q5 | 残月の鉄橋金具 | 残鉄金具 | cs_tac.30 #546551 #79bdf1 *hex | 22400 | 4 | 出港前の船へ運ぶはずの品。歩いても狙いがぶれにくいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.21 mov=12 han=12 acc=5 rld=-5 mount
    cs_tac_0q6 | 霧明けの穴あき金具 | 霧穴金具 | cs_tac.21 #6e627d #fca34e *moon | 360 | 1 | 橋のたもとの工員が分けてくれた。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.23 mov=7 rel=8 stl=8 rld=-10 han=-14 mount
    cs_tac_0q7 | 波頭の滑り止め金具 | 波滑金具 | cs_tac.28 #835245 #79bdf1 *wave | 320 | 1 | 夜明けの船荷に紛れていた。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.25 mov=10 han=7 rel=-9 rec=9 mount
    cs_tac_0q8 | 銀笛の片持ち金具 | 銀片金具 | cs_tac.4 #655446 #e5ae59 *wave | 33300 | 5 | 銀笛製。装填が速い。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.12 stl=13 rld=12 rec=-11 mov=-8 mount
    cs_tac_0q9 | 深瀬の帯留め金具 | 深帯金具 | cs_tac.12 #9c5549 #c1e4be *anchor | 15900 | 4 | 油染みの荷札が古さを語る。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.1 mov=15 acc=15 han=-11 mount
    cs_tac_0qa | 底引きの伸び脚金具 | 底伸金具 | cs_tac.28 #997050 #fca34e *crown | 1800 | 2 | 渡りの船が浜へ残した。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.15 rld=14 mov=5 rec=-12 acc=-11 stl=-10 mount
    cs_tac_0qb | 夕貝の角脚金具 | 夕角金具 | cs_tac.30 #6a7180 #d9d5fe *moon | 15400 | 4 | 夜市にだけ荷を出す職人の品。歩いても狙いがぶれにくいが、装填に時間がかかる。 | slot=tac fits=hand kg=0.21 mov=16 acc=9 stl=8 rld=-13 mount
    cs_tac_0qc | 造船台の鉄橋金具 | 造鉄金具 | cs_tac.26 #784b43 #f59465 *band | 20900 | 4 | 造船台製。不調を起こしにくい。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.08 rel=14 rec=-5 stl=14 acc=-6 mount
    cs_tac_0qd | 底引きの舟底金具 | 底舟金具 | cs_tac.52 #88764a #deadaf *crown | 4850 | 3 | 渡りの船が浜へ残した。光点で狙う。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=long kg=0.14 stl=16 mov=15 han=-13 rel=-6 laser=1 mount
    cs_tac_0qe | 銀笛の滑り止め金具 | 銀滑金具 | cs_tac.9 #5b7374 #96d0d4 *wave | 2400 | 2 | あの夜、波止場に残された一品。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.08 mov=16 rec=-15 acc=-13 rld=-8 mount
    cs_tac_0qf | 雲間の肉抜き金具 | 雲肉金具 | cs_tac.13 #477392 #deadaf *star4 | 1450 | 1 | その昔、灯台行きの船に積まれた。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.17 rel=15 rld=7 stl=9 han=-7 mov=-13 mount
    cs_tac_0qg | 南岸の帯留め金具 | 南帯金具 | cs_tac.8 #717667 #e5ae59 *cat | 370 | 1 | 南岸製。照準がすっと戻る。すぐに構えられるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.13 han=13 stl=5 mov=-9 rld=-8 mount
    cs_tac_0qh | 銀笛の細身金具 | 銀細金具 | cs_tac.63 #6a7180 #e5ae59 *wave | 5200 | 3 | あの夜、波止場に残された一品。光点で狙う。歩いても狙いがぶれにくいが、一発ごとに狙いが散る。 | slot=tac fits=hand kg=0.18 mov=14 rec=-6 acc=-7 laser=1 mount
    cs_tac_0qi | 浜影の横溝金具 | 浜横金具 | cs_tac.30 #784b43 #79bdf1 *bolt | 79000 | 5 | 船台の職人が選んだ。次の狙いをすぐに定められるが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.19 rld=12 stl=16 rec=-15 rel=-5 han=-6 mount
    cs_tac_0qj | 小潮の折り返し金具 | 小折金具 | cs_tac.18 #935632 #d9d5fe *shield | 22900 | 4 | 運び手は渡し賃をこれで払った。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.26 han=13 rec=-9 mov=13 rel=-12 mount
    cs_tac_0qk | 藻浜の台座金具 | 藻台金具 | cs_tac.18 #657348 #c1e4be *leaf | 610 | 1 | 渡し舟で島から届く。歩きながら狙いやすいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.27 mov=14 rel=10 rld=-10 rec=10 mount
    cs_tac_0ql | 港外の折り返し金具 | 港折金具 | cs_tac.33 #6e627d #e9ce88 *sun | 5400 | 3 | 港外製。光点で狙う。狙った点に集まる。照準がすっと戻るが、不調が出やすい。 | slot=tac fits=long kg=0.07 stl=14 acc=6 rel=-7 laser=1 mount
    cs_tac_0qm | 舟渡しの小型金具 | 舟小金具 | cs_tac.24 #596985 #f59465 *gear | 360 | 1 | 舟渡し製。装填が速い。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.16 rld=13 rel=5 han=14 stl=-13 acc=-15 mount
    cs_tac_0qn | 検潮の角脚金具 | 検角金具 | cs_tac.20 #657348 #79bdf1 *sun | 920 | 1 | 油紙に包んで船で送る。まとまりが良いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.13 mov=9 acc=11 rld=-5 stl=-13 mount
    cs_tac_0qo | 潮待ちの二股金具 | 潮二金具 | cs_tac.13 #887158 #fae59f *crab | 550 | 1 | 桟橋で拾った品書きにも載っていた。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 stl=12 rel=15 rec=9 rld=-13 mount
    cs_tac_0qp | 舟番の折り返し金具 | 舟折金具 | cs_tac.11 #7e7261 #fae59f *snow | 6100 | 3 | 夜番の腰袋に収まっていた。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.1 mov=17 rld=6 han=16 rec=12 rel=-8 mount
    cs_tac_0qq | 藍島の穴あき金具 | 藍穴金具 | cs_tac.7 #546567 #eae5ba *fish | 940 | 1 | 代金は港を出た時に払う約束だった。撃った時の跳ねが浅いが、照準が戻りにくい。 | slot=tac fits=hand kg=0.21 rld=8 rel=7 rec=-11 stl=-11 mov=-10 mount
    cs_tac_0qr | 小潮の細身金具 | 小細金具 | cs_tac.0 #596985 #96d0d4 *shield | 4300 | 3 | 運び手は渡し賃をこれで払った。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.12 rld=16 mov=6 rec=5 mount
    cs_tac_0qs | 夕映の板重ね金具 | 夕板金具 | cs_tac.10 #997050 #82d3d5 *note | 12000 | 4 | 引き揚げ船の整備班に好まれた。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.08 han=14 rld=8 rec=-9 mov=-9 mount
    cs_tac_0qt | 水車の二股金具 | 水二金具 | cs_tac.9 #546551 #eb886b *quarter | 8400 | 3 | 届け先の名だけ塩で消えた。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.24 rel=18 acc=9 mov=7 rec=6 rld=-9 mount
    cs_tac_0qu | 銀笛の三角座金具 | 銀三金具 | cs_tac.27 #887158 #96d0d4 *wave | 45100 | 5 | あの夜、波止場に残された一品。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.16 stl=18 han=11 mov=9 rld=-8 mount
    cs_tac_0qv | 鯨骨の二階金具 | 鯨二金具 | cs_tac.20 #477476 #e9ce88 *flower | 10300 | 4 | 大橋の下の売店が取り寄せた。動作が安定するが、照準が戻りにくい。 | slot=tac fits=long kg=0.08 rel=15 han=8 rld=14 stl=-8 mov=-6 mount
    cs_tac_0qw | 雲間の二股金具 | 雲二金具 | cs_tac.31 #667776 #fae59f *star4 | 680 | 1 | その昔、灯台行きの船に積まれた。狙った点に集まるが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.24 mov=12 acc=13 rec=9 rld=-15 mount
    cs_tac_0qx | 岩戸の板重ね金具 | 岩板金具 | cs_tac.28 #477392 #96d0d4 *mount | 3550 | 2 | 海霧の切れ間を縫って運び込んだ。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.08 mov=17 rec=-7 rel=-13 mount
    cs_tac_0qy | 潮輪の穴あき金具 | 潮穴金具 | cs_tac.10 #477392 #c1e4be *cat | 1500 | 2 | 船頭が代金の代わりに置いていった。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.22 han=11 rel=9 rld=-6 stl=-5 mount
    cs_tac_0qz | 港外の鉄橋金具 | 港鉄金具 | cs_tac.22 #6e627d #d4e9f7 *sun | 2600 | 2 | 川を下って浜へ届く。次の狙いをすぐに定められるが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.26 han=11 stl=15 rel=12 rec=15 mov=-6 mount
    cs_tac_0r0 | 砂舟の台座金具 | 砂台金具 | cs_tac.27 #6d7b92 #eb886b *crane | 4550 | 3 | 倉の床板の下から出てきた。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.18 stl=18 han=9 rld=-11 mount
    cs_tac_0r1 | 飛沫の横付け金具 | 飛横金具 | cs_tac.25 #6d7b92 #eb886b *drop | 690 | 1 | 旧い型を直して作った。抜く手が速くなるが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.21 stl=10 mov=8 han=11 rec=6 acc=-15 mount
    cs_tac_0r2 | 底引きの帯留め金具 | 底帯金具 | cs_tac.19 #88764a #deadaf *crown | 380 | 1 | 渡りの船が浜へ残した。撃った時の跳ねが浅いが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.25 rld=9 rec=-11 mov=-14 rel=-7 mount
    cs_tac_0r3 | 波頭の伸び脚金具 | 波伸金具 | cs_tac.25 #685b65 #eb886b *wave | 9000 | 3 | 夜明けの船荷に紛れていた。不調を起こしにくいが、照準が戻りにくい。 | slot=tac fits=long kg=0.06 rel=13 han=9 mov=11 stl=-13 mount
    cs_tac_0r4 | 南岸の細身金具 | 南細金具 | cs_tac.41 #784b43 #f59465 *cat | 3800 | 2 | 荷札には入港の印が二つ。光点で狙う。撃った時の跳ねが浅いが、歩くと狙いが散る。 | slot=tac fits=long kg=0.07 han=10 rec=-14 stl=5 rel=-10 mov=-9 laser=1 mount
    cs_tac_0r5 | 漁り火の丸窓金具 | 漁丸金具 | cs_tac.16 #477476 #f59465 *arrow | 31700 | 5 | 埠頭の修理会に出た品。動作が安定するが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.25 rel=17 rec=-14 han=-5 mount
    cs_tac_0r6 | 藍島の丸窓金具 | 藍丸金具 | cs_tac.28 #477476 #e9ce88 *fish | 8600 | 3 | 代金は港を出た時に払う約束だった。照準がすっと戻るが、一発ごとに狙いが散る。 | slot=tac fits=long kg=0.27 mov=11 stl=13 rec=-10 rel=-5 acc=-10 mount
    cs_tac_0r7 | 網倉の鉄橋金具 | 網鉄金具 | cs_tac.22 #596985 #eb886b *helm | 870 | 1 | 港の倉で整備した。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.22 rel=18 stl=6 mov=-9 rld=-8 mount
    cs_tac_0r8 | 小舟の鉄橋金具 | 小鉄金具 | cs_tac.43 #353b45 #eb886b *crown | 3000 | 2 | 波打ち際の小さな店で売る。光点で狙う。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.13 mov=15 stl=6 rec=10 laser=1 mount
    cs_tac_0r9 | 砂舟の横溝金具 | 砂横金具 | cs_tac.27 #406498 #eb886b *crane | 5100 | 3 | 倉の床板の下から出てきた。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.11 rel=16 acc=10 han=-11 mount
    cs_tac_0ra | 雨宿りの台座金具 | 雨台金具 | cs_tac.26 #417573 #e9ce88 *bolt | 50400 | 5 | 入江の奥の工場で作られる。抜く手が速くなるが、歩くと狙いが散る。 | slot=tac fits=long kg=0.16 han=17 stl=12 acc=7 mov=-5 mount
    cs_tac_0rb | 帆綱の石畳金具 | 帆石金具 | cs_tac.25 #353b45 #e9ce88 *bars | 50500 | 5 | 保管箱には小さな潮だまりの跡。すばやく弾を替えられるが、不調が出やすい。 | slot=tac fits=hand kg=0.21 rld=13 acc=10 han=12 rel=-5 mount
    cs_tac_0rc | 明け浜の片脚金具 | 明片金具 | cs_tac.51 #465c67 #96d0d4 *tri | 790 | 1 | 船から船へと渡り歩いた。光点で狙う。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.07 stl=7 rel=6 mov=8 han=-9 rld=-11 laser=1 mount
    cs_tac_0rd | 千鳥の格子金具 | 千格金具 | cs_tac.20 #497264 #deadaf *key | 320 | 1 | 時化で遅れていた荷の一つ。まとまりが良いが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.12 rel=9 acc=9 mov=5 han=-14 stl=-14 mount
    cs_tac_0re | 貝殻の斜め金具 | 貝斜金具 | cs_tac.21 #685b65 #deadaf *tower | 890 | 1 | 積み荷には目印の白い糸が結ばれる。次の狙いをすぐに定められるが、不調が出やすい。 | slot=tac fits=hand kg=0.06 mov=11 stl=16 han=-8 rel=-15 mount
    cs_tac_0rf | 緑湾の石畳金具 | 緑石金具 | cs_tac.15 #477476 #deadaf *anchor | 3650 | 2 | 倉持ちの船主の特注品。照準がすっと戻るが、装填に時間がかかる。 | slot=tac fits=long kg=0.13 stl=17 rec=-9 mov=9 acc=-10 rld=-11 mount
    cs_tac_0rg | 夕映の中空金具 | 夕中金具 | cs_tac.4 #425262 #96d0d4 *note | 1650 | 2 | 引き揚げ船の整備班に好まれた。すばやく弾を替えられるが、照準が戻りにくい。 | slot=tac fits=long kg=0.16 rld=10 han=9 rel=6 stl=-15 mount
    cs_tac_0rh | 千鳥の伸び脚金具 | 千伸金具 | cs_tac.31 #60738a #e9ce88 *key | 4000 | 3 | 時化で遅れていた荷の一つ。不調を起こしにくいが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.27 rel=18 rld=14 stl=-6 rec=8 mount
    cs_tac_0ri | 片帆の横付け金具 | 片横金具 | cs_tac.17 #60738a #a5d4ad *flame | 850 | 1 | 船の道具部屋で手入れされていた。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.08 mov=8 han=6 rec=-8 acc=-6 rld=-12 mount
    cs_tac_0rj | 夕貝の滑り止め金具 | 夕滑金具 | cs_tac.28 #927053 #d9d5fe *moon | 1050 | 1 | 夜市にだけ荷を出す職人の品。歩きながら狙いやすいが、不調が出やすい。 | slot=tac fits=long kg=0.09 mov=11 acc=8 rld=-7 rel=-9 mount
    cs_tac_0rk | 銀笛の二股金具 | 銀二金具 | cs_tac.21 #655446 #e5ae59 *wave | 4050 | 3 | あの夜、波止場に残された一品。照準がすっと戻るが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.24 stl=9 rel=9 han=8 mov=-9 mount
    cs_tac_0rl | 黒瀬の平台金具 | 黒平金具 | cs_tac.29 #497264 #79bdf1 *paw | 1500 | 2 | 浮き桟橋の定番品。抜く手が速くなるが、照準が戻りにくい。 | slot=tac fits=long kg=0.22 mov=13 han=15 acc=-10 stl=-8 mount
    cs_tac_0rm | 飛沫の段付き金具 | 飛段金具 | cs_tac.24 #4d7569 #d4e9f7 *drop | 12200 | 4 | 旧い型を直して作った。狙った点に集まるが、照準が戻りにくい。 | slot=tac fits=long kg=0.15 mov=16 acc=16 stl=-15 mount
    cs_tac_0rn | 油桟橋の板重ね金具 | 油板金具 | cs_tac.14 #5b7374 #fae59f *star4 | 53100 | 5 | 月に一便の小船で届く。まとまりが良いが、不調が出やすい。 | slot=tac fits=hand kg=0.21 han=13 mov=10 acc=16 rel=-12 mount
    cs_tac_0ro | 麦舟の横付け金具 | 麦横金具 | cs_tac.10 #784b43 #eae5ba *eye | 430 | 1 | 港の決める検査を通った品。動作が安定するが、装填に時間がかかる。 | slot=tac fits=long kg=0.11 han=11 rel=15 rec=15 rld=-6 mount
    cs_tac_0rp | 千鳥のすそ広金具 | 千す金具 | cs_tac.11 #784b43 #deadaf *key | 1350 | 1 | 時化で遅れていた荷の一つ。歩いても狙いがぶれにくいが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.13 rel=10 rld=5 mov=12 stl=-12 rec=6 mount
    cs_tac_0rq | 造船台の滑り止め金具 | 造滑金具 | cs_tac.14 #784b43 #e5ae59 *band | 320 | 1 | 埠頭の仲買が押さえた品。装填が速いが、撃つと強く跳ねる。 | slot=tac fits=hand kg=0.27 rld=15 mov=10 rec=14 rel=-10 mount
    cs_tac_0rr | 砂舟の片脚金具 | 砂片金具 | cs_tac.17 #6d7b92 #d4e9f7 *crane | 38200 | 5 | 倉の床板の下から出てきた。歩いても狙いがぶれにくいが、不調が出やすい。 | slot=tac fits=long kg=0.26 mov=16 acc=13 han=10 stl=-7 rel=-7 mount
    cs_tac_0rs | 千鳥の横付け金具 | 千横金具 | cs_tac.4 #60738a #94cbc3 *key | 4750 | 3 | 時化で遅れていた荷の一つ。歩いても狙いがぶれにくいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.15 mov=8 rel=7 rec=-8 han=-9 mount
    cs_tac_0rt | 銀笛の低床金具 | 銀低金具 | cs_tac.21 #927053 #f59465 *wave | 580 | 1 | あの夜、波止場に残された一品。抜く手が速くなるが、装填に時間がかかる。 | slot=tac fits=hand kg=0.12 han=9 rec=-7 rld=-15 mount
    cs_tac_0ru | 夜波の片脚金具 | 夜片金具 | cs_tac.17 #346b77 #94cbc3 *crab | 33000 | 5 | 桟橋の朝市に並ぶ品。歩きながら狙いやすいが、構えるまで一拍かかる。 | slot=tac fits=long kg=0.1 mov=15 rec=-11 rld=5 han=-6 mount
    cs_tac_0rv | 雲間の格子金具 | 雲格金具 | cs_tac.34 #7c5853 #c1e4be *star4 | 4050 | 3 | その昔、灯台行きの船に積まれた。光点で狙う。狙った点に集まるが、装填に時間がかかる。 | slot=tac fits=long kg=0.18 rel=10 acc=10 han=5 rld=-15 laser=1 mount
    cs_tac_0rw | 麦舟の穴あき金具 | 麦穴金具 | cs_tac.1 #60738a #a5d4ad *eye | 2250 | 2 | 港の決める検査を通った品。不調を起こしにくいが、構えるまで一拍かかる。 | slot=tac fits=hand kg=0.12 rel=16 rec=-9 han=-9 stl=-6 mount
    cs_tac_0rx | 緑湾の舟底金具 | 緑舟金具 | cs_tac.26 #546567 #fca34e *anchor | 2100 | 2 | 倉持ちの船主の特注品。次の狙いをすぐに定められるが、装填に時間がかかる。 | slot=tac fits=long kg=0.07 stl=14 acc=5 rld=-9 mount
    cs_tac_0ry | 砂舟の伸び脚金具 | 砂伸金具 | cs_tac.25 #406498 #79bdf1 *crane | 560 | 1 | 倉の床板の下から出てきた。不調を起こしにくいが、装填に時間がかかる。 | slot=tac fits=long kg=0.23 rel=11 rec=-8 rld=-8 stl=-10 mount
    cs_tac_0rz | 潮輪の石畳金具 | 潮石金具 | cs_tac.47 #60738a #e5ae59 *cat | 22200 | 4 | 船頭が代金の代わりに置いていった。光点で狙う。動作が安定するが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.21 rel=12 stl=11 rec=-9 mov=-9 laser=1 mount
    cs_tac_0s0 | 検潮の中空金具 | 検中金具 | cs_tac.25 #657348 #79bdf1 *sun | 3150 | 2 | 油紙に包んで船で送る。照準がすっと戻るが、撃つと強く跳ねる。 | slot=tac fits=long kg=0.14 han=9 stl=10 rld=10 rec=12 mount
    cs_tac_0s1 | 水鏡の斜め金具 | 水斜金具 | cs_tac.24 #927053 #82d3d5 *ship | 1500 | 2 | 水鏡製。撃った時の跳ねが浅い。歩きながら狙いやすいが、装填に時間がかかる。 | slot=tac fits=long kg=0.09 mov=11 rec=-8 rld=-13 mount
    cs_tac_0s2 | 浜影の角脚金具 | 浜角金具 | cs_tac.14 #784b43 #a5d4ad *bolt | 1950 | 2 | 船台の職人が選んだ。不調を起こしにくいが、歩くと狙いが散る。 | slot=tac fits=hand kg=0.18 rel=15 han=13 mov=-15 mount
    cs_tac_0s3 | 灰島の横溝金具 | 灰横金具 | cs_tac.51 #967f64 #96d0d4 *snow | 390 | 1 | 木箱の内側に届け先の地図がある。光点で狙う。歩きながら狙いやすいが、照準が戻りにくい。 | slot=tac fits=long kg=0.26 mov=16 rel=7 rec=15 stl=-9 laser=1 mount
  `),
];
