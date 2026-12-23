// FOGLINE — Tide collection, 112 weapons across the 19 families and 56 loads. See docs/CATALOG.md.
import { table } from './row.js';

export default [
  ...table('weapon', `
    @ cls=pistol fam=hnd
    pistol_mikawa | ミカワ 潮9 | ミカワ | tg_hnd #86674c #495867 *bird | 1700 | 1 | 渡し舟の船頭が腰に差した。小ぶりで抜く手を選ばない。 | kg=0.8 cal=9mm mag=11 rpm=350 acc=0.86 ctl=0.8 han=1.2 dmg=0.92 rng=0.8 rel=0.86 noi=1 mv=1.05 tr=snap
    pistol_mutsugoro | ムツゴロウ 潮56 | ムツゴロ | tg_hnd.1 #77867c #473b36 *crab | 1700 | 1 | 泥をかぶっても動くよう、遊びを大きく取った小口径。 | kg=0.78 cal=22 mag=18 rpm=430 acc=0.8 ctl=1.05 han=0.82 dmg=0.86 rng=0.86 rel=1.42 noi=0.95 tr=sure
    pistol_isoumi | イソウミウシ 潮114 | ウミウシ | tg_hnd.2 #8d704c #443f3f *flame | 3500 | 2 | 小さな角が左右に二本。握りを固めないと銃口が大きく跳ねる。 | kg=1.13 cal=45 mag=10 rpm=340 acc=0.92 ctl=0.62 han=0.95 dmg=1.14 rng=1.05 rel=0.98 noi=1.2 tr=rico
    pistol_ishimochi | イシモチ 潮9 | イシモチ | tg_hnd.3 #687372 #364a4b *wave | 3300 | 2 | 握りの底に鉛を仕込み、次の一発に備える。 | kg=1.12 cal=9mm mag=16 rpm=400 acc=1 ctl=1.55 han=0.8 dmg=1 rng=0.92 rel=0.95 noi=1 rl=1.4 tr=topup
    pistol_shirogisu | シロギス 潮56 | シロギス | tg_hnd.4 #40595c #9ca69a *fish | 5100 | 3 | 砂浜の射的場で、板に跳ねた弾まで景品に当て、持ち込みを断られた一丁。 | kg=0.81 cal=22 mag=20 rpm=620 acc=1.4 ctl=1.35 han=1 dmg=1.08 rng=1.1 rel=0.9 noi=0.95 tr=rico
    pistol_gazami | ガザミ 潮114 | ガザミ | tg_hnd.5 #82734c #4d5e63 *crab | 7700 | 4 | 黒崎の岸壁に残るのと同じカニの印。厚い手袋をしたまま扱える。 | kg=1.15 cal=45 mag=14 rpm=360 acc=1.08 ctl=1.2 han=0.9 dmg=1.16 rng=1 rel=1.45 noi=1 tr=sure

    @ cls=pistol fam=kwz
    pistol_himedaka | ヒメダカ 潮56 | ヒメダカ | tg_kwz #5b3f36 #657479 *bird | 1700 | 1 | 救命胴衣の胸に縫い込める。波止場の用心に。 | kg=0.4 cal=22 mag=8 rpm=440 acc=1.1 ctl=1.05 han=1.2 dmg=0.9 rng=1 rel=0.95 noi=0.95 rl=1.35 tr=trace
    pistol_haze | ハゼ 潮9 | ハゼ | tg_kwz.1 #414445 #7c8d83 *wave | 3900 | 2 | 手のひらに張りつくゴムの背。片手でも暴れにくい。 | kg=0.52 cal=9mm mag=9 rpm=410 acc=1.35 ctl=1.5 han=1.1 dmg=1.04 rng=1.15 rel=1.05 noi=0.85 tr=steady
    pistol_amenbo | アメンボ 潮56 | アメンボ | tg_kwz.2 #445664 #86584b *drop | 5300 | 3 | 釣り堀で水をはねるより小さな音。筒まで含めて帽子に隠れる。 | kg=0.47 cal=22 mag=13 rpm=560 acc=1.4 ctl=1.35 han=1.15 dmg=1.07 rng=1.15 rel=1.15 noi=0.5 sup=1 no=mz tr=ambush
    pistol_shirasu | シラス 潮114 | シラス | tg_kwz.3 #86674c #495867 *bird | 7700 | 4 | 漁師の内ポケットから出た。短い銃身で大粒の弾を送る。 | kg=0.75 cal=45 mag=10 rpm=380 acc=1.3 ctl=1 han=1.45 dmg=1.22 rng=1.2 rel=1.1 noi=0.9 tr=ambush

    @ cls=pistol fam=rvl
    pistol_wakame | ワカメ 潮56 | ワカメ | tg_rvl #834937 #424d52 *wave | 1600 | 1 | 指に沿って曲げた木の握り。潮を吸って少し膨らんだ。 | kg=0.69 cal=22 mag=8 rpm=320 acc=1.05 ctl=1.45 han=0.84 dmg=1.12 rng=0.92 rel=0.95 noi=1.1 tr=steady
    pistol_yanagi | ヤナギ 潮91 | ヤナギ | tg_rvl.1 #4a4940 #869893 *bird | 3900 | 2 | 角を落とした五連発。袖から引き抜くときに布をかまない。 | kg=0.7 cal=357 mag=5 rpm=300 acc=1.05 ctl=0.88 han=1.35 dmg=1.02 rng=0.86 rel=1.05 noi=0.94 eq=1.25 rl=1.15 tr=snap
    pistol_shijimi | シジミ 潮114 | シジミ | tg_rvl.2 #374b4f #85867d *flame | 5600 | 3 | 川底の貝のような黒い筒。重い弾に見合う手応えがある。 | kg=1.14 cal=45 mag=6 rpm=300 acc=1.1 ctl=0.75 han=1 dmg=1.36 rng=1.05 rel=1.15 noi=1.15 tr=shell
    pistol_akoya | アコヤ 潮91 | アコヤ | tg_rvl.3 #5b3f36 #657479 *fish | 8500 | 4 | 貝を埋めた照星が夕日に光る。三ツ瀬の老猟師の注文品。 | kg=1.19 cal=357 mag=7 rpm=300 acc=1.45 ctl=0.95 han=0.85 dmg=1.12 rng=1.2 rel=1.1 noi=0.91 tr=first
    pistol_suzume | スズメダイ 潮91 | スズメ | tg_rvl.4 #414445 #7c8d83 *crane | 11400 | 5 | 島の灯台守に渡した長銃身。離れ岩の標的にも届く。 | kg=1.36 cal=357 mag=8 rpm=330 acc=1.4 ctl=1.1 han=0.75 dmg=1.12 rng=1.45 rel=1.04 noi=1.1 tr=far

    @ cls=pistol fam=gul
    pistol_shiira | シイラ 潮56 | シイラ | tg_gul #385664 #777664 *crane | 1700 | 1 | 潮目を走る青い影。旧式の長い銃身に新しい握りを合わせた。 | kg=0.95 cal=22 mag=10 rpm=380 acc=0.88 ctl=0.95 han=0.72 dmg=0.95 rng=1.12 rel=0.82 noi=1.12 tr=far
    pistol_gima | ギマ 潮57 | ギマ | tg_gul.1 #5b6043 #3d4346 *bird | 3500 | 2 | 護岸の巡察用。波消しの隙間を抜ける間も邪魔にならない。 | kg=0.58 cal=57 mag=14 rpm=420 acc=0.86 ctl=0.95 han=1.25 dmg=0.92 rng=0.8 rel=1.05 noi=1 tr=light
    pistol_ararek | アラレ 潮57 | アラレ | tg_gul.2 #556050 #636969 *wave | 5100 | 3 | 反動を逃がす刻みが、港の石畳のように並ぶ。 | kg=0.93 cal=57 mag=18 rpm=500 acc=1 ctl=1.5 han=0.98 dmg=0.95 rng=0.88 rel=0.95 noi=1.15 tr=rest
    pistol_isohiyo | イソヒヨ 潮57 | イソヒヨ | tg_gul.3 #834937 #424d52 *fish | 8600 | 4 | 競技場の最後列から中心を射抜いた記録が残る。 | kg=0.98 cal=57 mag=18 rpm=400 acc=1.55 ctl=1 han=0.8 dmg=1.04 rng=1.35 rel=1 noi=1 tr=far
    pistol_kawasemi | カワセミ 潮57 | カワセミ | tg_gul.4 #4a4940 #869893 *fish | 11000 | 5 | 霧浜工廠の試験品。ひらりと構え、水面の小さな的を拾う。 | kg=0.6 cal=57 mag=15 rpm=560 acc=1.45 ctl=1.15 han=1.3 dmg=1.07 rng=1.05 rel=1 noi=0.91 eq=1.15 tr=snap

    @ cls=smg fam=wsp
    smg_irako | イラコ 流9 | イラコ | tg_wsp #70432c #434440 *crab | 6700 | 1 | 網小屋にまとめて配られた旧型。湿気た古い弾でも機嫌を損ねない。 | kg=2.8 cal=9mm mag=24 rpm=580 auto=1 acc=.9 ctl=1.05 han=.72 dmg=.92 rng=.88 rel=1.42 noi=.95 tr=sure
    smg_hasami | ハサミムシ 流114 | ハサミ | tg_wsp.1 #564338 #788079 *flame | 8400 | 1 | 銃床を畳むときに指を挟んだ工員が名付けた。 | kg=2.7 cal=45 mag=20 rpm=540 auto=1 acc=.9 ctl=.62 han=.85 dmg=1.12 rng=.9 rel=1 noi=1.2 tr=shove eq=1.25 rl=.85
    smg_benishiji | ベニシジミ 流9 | ベニシジ | tg_wsp.2 #68625b #343d41 *bird | 9700 | 2 | 細い階段の踊り場で向きを変えるのにちょうどいい。 | kg=1.6 cal=9mm mag=20 rpm=800 auto=1 acc=.95 ctl=.9 han=1.25 dmg=1 rng=.66 rel=1.05 noi=.95 tr=near eq=1.1 mv=1.25
    smg_kumo | アシダカ 流114 | アシダカ | tg_wsp.3 #385664 #777664 *wave | 14400 | 3 | 桟橋の詰所に残っていた。肩付けが浅くても狙いが戻る。 | kg=2.5 cal=45 mag=26 rpm=700 auto=1 acc=1.05 ctl=1.5 han=1 dmg=1.02 rng=.92 rel=1.07 noi=1.05 tr=stride mv=1.25
    smg_gin | イシガケ 流57 | イシガケ | tg_wsp.4 #5b6043 #3d4346 *fish | 13900 | 3 | 三発で止まる。酒場の柱の三角の穴はこれで開いた。 | kg=2.3 cal=57 mag=33 rpm=800 burst=3 acc=1.35 ctl=1.3 han=.95 dmg=1.2 rng=1.15 rel=1.05 noi=.9 tr=thrift
    smg_umibou | ウミボタル 流9 | 海ボタル | tg_wsp.5 #556050 #636969 *wave | 18400 | 4 | 港を包囲した夜の装備。弾倉を替えずに長く撃てる。 | kg=3.1 cal=9mm mag=50 rpm=940 auto=1 acc=1.1 ctl=1.25 han=.85 dmg=1.02 rng=1.1 rel=1.15 noi=1.05 tr=trace
    smg_eri | エリマキ 流57 | エリマキ | tg_wsp.6 #834937 #424d52 *crane | 24000 | 5 | 一筋先の通りまで弾が伸びる。筒の先が襟のように広がる。 | kg=2.6 cal=57 mag=36 rpm=960 auto=1 acc=1.35 ctl=1.1 han=.9 dmg=1.08 rng=1.45 rel=1.09 noi=1.1 tr=far

    @ cls=smg fam=trn
    smg_shiosai | ウミスズメ 流9 | ウミ雀 | tg_trn #687372 #364a4b *drop | 10800 | 2 | 木造の船を回る夜警用。銃声が船内に響きにくい。 | kg=1.8 cal=9mm mag=24 rpm=540 auto=1 acc=1.05 ctl=1.2 han=.95 dmg=1.06 rng=1.05 rel=1.09 noi=.45 sup=1 tr=light
    smg_sayo | ヨタカ 流114 | ヨタカ | tg_trn.1 #40595c #9ca69a *drop | 11000 | 2 | 沖の密漁船で見つかった。太い筒に麻縄を巻いてある。 | kg=3.2 cal=45 mag=22 rpm=640 auto=1 acc=.9 ctl=1.3 han=.9 dmg=1.1 rng=.8 rel=.95 noi=.52 sup=1 tr=hush
    smg_koori | コオリガモ 流9 | 氷ガモ | tg_trn.2 #82734c #4d5e63 *drop | 14300 | 3 | 寒い海で使う消音銃。短く三発、霧の向こうに消える。 | kg=2.3 cal=9mm mag=30 rpm=900 burst=3 acc=1.1 ctl=1.4 han=1.1 dmg=1.27 rng=1.1 rel=1.3 noi=.55 sup=1 tr=hush
    smg_nagi | ハイイロ 流短 | ハイイロ | tg_trn.3 #70432c #434440 *drop | 18700 | 4 | 短い小銃弾を飲む。木箱の陰に隠れた相手にも、そっと届く。 | kg=3 cal=762s mag=24 rpm=620 auto=1 acc=1.05 ctl=1.2 han=1.1 dmg=.98 rng=1 rel=.84 noi=.55 sup=1 tr=bore
    smg_tsuki | ツキヒガイ 流114 | ツキヒ | tg_trn.4 #564338 #788079 *drop | 24400 | 5 | 音の反響を測る船にあった。筒を替えずに十年使ったという。 | kg=2.8 cal=45 mag=32 rpm=820 auto=1 acc=1.25 ctl=1.55 han=1 dmg=1.14 rng=1.25 rel=1.4 noi=.5 sup=1 tr=trace

    @ cls=smg fam=tob
    smg_anago | アナゴ 流9 | アナゴ | tg_tob #86674c #495867 *bird | 6800 | 1 | 穴子筒にかかって上がった。刻印はさびて読めず、筒の名で呼ばれている。 | kg=2 cal=9mm mag=21 rpm=700 auto=1 acc=1.1 ctl=.9 han=1.1 dmg=.95 rng=.85 rel=.66 noi=1 tr=slow
    smg_katakuchi | カタクチ 流9 | カタクチ | tg_tob.1 #77867c #473b36 *wave | 11100 | 2 | 船大工が削った肩当ては、濡れた上着の上でも滑りにくい。 | kg=2.7 cal=9mm mag=34 rpm=760 auto=1 acc=1.05 ctl=1.6 han=.68 dmg=1.02 rng=1 rel=.98 noi=1 tr=steady mv=1.1
    smg_mezashi | メザシ 流57 | メザシ | tg_tob.2 #8d704c #443f3f *fish | 10300 | 2 | 三発の弾痕を串で刺したように並べる競技用。 | kg=2.2 cal=57 mag=21 rpm=660 burst=3 acc=1.45 ctl=1.2 han=.88 dmg=1.12 rng=1.1 rel=.72 noi=1.08 tr=bore
    smg_urume | ウルメ 流57 | ウルメ | tg_tob.3 #687372 #364a4b *flame | 14800 | 3 | 丸いのぞき穴を備える。一発が重く、撃つたびに肩と耳へ返ってくる。 | kg=2.6 cal=57 mag=32 rpm=780 auto=1 acc=1.2 ctl=.75 han=.88 dmg=1.24 rng=1.15 rel=1 noi=1.3 tr=rico
    smg_bora | ボラ 流9 | ボラ | tg_tob.4 #40595c #9ca69a *crab | 19300 | 4 | 水揚げ場の自警団が使った。浜に放り出しても動く。 | kg=2.4 cal=9mm mag=35 rpm=1000 auto=1 acc=1 ctl=1 han=1 dmg=1.04 rng=1.12 rel=1.45 noi=1.08 tr=sure
    smg_akakaji | アカカジキ 流57 | アカカジ | tg_tob.5 #82734c #4d5e63 *bird | 24500 | 5 | 黒崎の高速艇に固定していた銃。ひと息で弾倉が空になる。 | kg=3.2 cal=57 mag=44 rpm=1130 auto=1 acc=1.2 ctl=1.1 han=1.3 dmg=1.08 rng=1 rel=1.1 noi=.95 tr=spin eq=.8

    @ cls=shotgun fam=mul
    sg_kiji | キジ 波20 | キジ | tg_mul #5b3f36 #657479 *bird | 6200 | 1 | 山で軽い二連発を担いだまま、港の船に乗った者がいた。 | kg=2.2 cal=20g mag=2 rpm=210 acc=1.2 ctl=0.8 han=1.35 dmg=1.05 rng=1.05 rel=0.95 noi=1.08 no=mag rl=1.2 tr=light
    sg_tanuki | タヌキ 波12 | タヌキ | tg_mul.1 #414445 #7c8d83 *crab | 4800 | 1 | 木目がすり切れた古い猟銃。泥を落とすと工廠の印が出た。 | kg=3.25 cal=12g mag=4 rpm=58 acc=0.84 ctl=0.75 han=0.92 dmg=1 rng=1.12 rel=1.15 noi=1.08 tr=thrift
    sg_kamoshi | カモシカ 波20 | カモシカ | tg_mul.2 #445664 #86584b *fish | 8300 | 2 | 斜面で構えやすい細い銃床。小粒の弾を狙って集める。 | kg=2.7 cal=20g mag=5 rpm=80 acc=1.35 ctl=0.9 han=0.9 dmg=1.15 rng=1.25 rel=0.98 noi=1 tr=first
    sg_iwana | イワナ 波12 | イワナ | tg_mul.3 #86674c #495867 *wave | 9600 | 2 | 川漁の番小屋で見つけた。厚い肩当てが衝撃を吸う。 | kg=3.8 cal=12g mag=5 rpm=58 acc=1.1 ctl=1.5 han=0.8 dmg=1.28 rng=1.05 rel=1.1 noi=0.95 tr=steady
    sg_marten | テン 波12 | テン | tg_mul.4 #77867c #473b36 *bird | 14000 | 3 | 筒先を切り詰めた作業船向け。箱の陰からすっと出せる。 | kg=2.8 cal=12g mag=7 rpm=95 acc=1 ctl=0.9 han=1.38 dmg=1.1 rng=0.92 rel=1.17 noi=0.85 tr=ambush
    sg_shika | ニホンジカ 波20 | シカ | tg_mul.5 #8d704c #443f3f *crane | 13600 | 3 | 遠くの鳥をねらう長い一本。潮見の山の古い猟友会章が残る。 | kg=3.4 cal=20g mag=7 rpm=62 acc=1.5 ctl=0.92 han=0.78 dmg=1.15 rng=1.45 rel=1.05 noi=1.08 tr=far
    sg_hiruma | ヒグマ 波12 | ヒグマ | tg_mul.6 #687372 #364a4b *flame | 20700 | 4 | 太い台尻に刻まれた爪の跡。重い一撃を受け止める。 | kg=4.2 cal=12g mag=8 rpm=56 acc=1.3 ctl=0.85 han=0.95 dmg=1.36 rng=1.4 rel=1.2 noi=1.25 tr=gash

    @ cls=shotgun fam=cor
    sg_kuina | クイナ 波20 | クイナ | tg_cor #834937 #424d52 *bird | 3900 | 1 | 狭い船室でよく回る。装填口を小さくまとめた。 | kg=2.6 cal=20g mag=4 rpm=205 acc=0.92 ctl=0.95 han=1.3 dmg=0.98 rng=0.85 rel=0.95 noi=0.9 mv=0.95 tr=stride
    sg_ban | バン 波12 | バン | tg_cor.1 #4a4940 #869893 *wave | 8100 | 2 | 波の高い日に使う連発式。足元が揺れても二発目を拾える。 | kg=3.35 cal=12g mag=6 rpm=240 acc=0.98 ctl=1.3 han=1 dmg=0.95 rng=0.92 rel=0.95 noi=1.08 mv=1.05 tr=stride
    sg_kaitsuburi | カイツブリ 波20 | 潜り | tg_cor.2 #374b4f #85867d *crab | 9300 | 2 | 海に落とした一丁が、翌朝網にかかった。そのまま撃てた。 | kg=3.2 cal=20g mag=7 rpm=245 acc=1 ctl=1.06 han=0.8 dmg=1.06 rng=1.08 rel=1.45 noi=0.95 tr=sure
    sg_ooban | オオバン 波12 | オオバン | tg_cor.3 #5b3f36 #657479 *flame | 14400 | 3 | 警備艇の艇首に据えていた。近くでは鉄板までへこます。 | kg=4.6 cal=12g mag=9 rpm=160 acc=1 ctl=0.72 han=0.72 dmg=1.36 rng=1.05 rel=1.05 noi=1.25 tr=shred
    sg_shigi | キアシシギ 波20 | キアシ | tg_cor.4 #414445 #7c8d83 *fish | 15000 | 3 | 浅瀬での追い撃ち用。弾がまとまって飛ぶ。 | kg=3 cal=20g mag=10 rpm=310 acc=1.55 ctl=1.04 han=1 dmg=0.95 rng=1.05 rel=0.92 noi=0.96 mv=1.2 tr=slow
    sg_magen | マガン 波12 | マガン | tg_cor.5 #445664 #86584b *crane | 19400 | 4 | 沖の浮標を撃って競う秋祭りの優勝銃。重い銃身は、待つほどに静まる。 | kg=4.7 cal=12g mag=10 rpm=200 acc=1.4 ctl=1 han=0.74 dmg=0.98 rng=1.4 rel=0.95 noi=1 tr=first
    sg_hakucho | コハクチョウ 波12 | コハク | tg_cor.6 #86674c #495867 *wave | 28500 | 5 | 元の持ち主の手ぬぐいが結んであった。跳ねを抑えて撃ち続けられる。 | kg=4.4 cal=12g mag=14 rpm=290 acc=1.2 ctl=1.4 han=0.88 dmg=1.1 rng=1.12 rel=1.1 noi=1 tr=rest

    @ cls=rifle fam=kes
    ar_uzura | ウズラ 沖56 | ウズラ | tg_kes #385664 #777664 *bird | 14200 | 1 | 練習場の貸し出し銃。片付ける前に封鎖が始まった。 | kg=3 cal=556 mag=16 rpm=480 acc=1.15 ctl=1.5 han=1.15 dmg=1.3 rng=0.9 rel=1 noi=0.85 tr=thrift
    ar_yamadori | ヤマドリ 沖56 | ヤマドリ | tg_kes.1 #5b6043 #3d4346 *wave | 14200 | 1 | 古い船板を削った銃床。肩に収めると軽く感じる。 | kg=3.5 cal=556 mag=20 rpm=560 auto=1 acc=1.05 ctl=1.5 han=0.95 dmg=1.03 rng=0.9 rel=0.75 noi=0.95 tr=steady mv=1.2
    ar_hato | キジバト 沖56 | キジバト | tg_kes.2 #556050 #636969 *crab | 19100 | 2 | 訓練用の色が半分残る。使い込まれても動きが滑らかだ。 | kg=3.3 cal=556 mag=34 rpm=640 auto=1 acc=1.02 ctl=1.2 han=1 dmg=0.92 rng=1.1 rel=1.45 noi=0.96 tr=spin
    ar_hototogi | ホトトギス 沖56 | ホトトギ | tg_kes.3 #834937 #424d52 *fish | 19700 | 2 | 三声だけ鳴いて止まる。次の引き金は落ち着いてから。 | kg=3.1 cal=556 mag=27 rpm=640 burst=3 acc=1.3 ctl=1.2 han=1 dmg=1.25 rng=1.1 rel=1.05 noi=0.82 tr=first
    ar_hayate | コジュケイ 沖68 | コジュ | tg_kes.4 #4a4940 #869893 *flame | 27000 | 3 | 沖の監視塔に残る単発式。厚いガラスにも大きな穴をあける。 | kg=3.9 cal=68 mag=18 rpm=450 acc=1.25 ctl=0.7 han=0.85 dmg=1.36 rng=1.25 rel=1.05 noi=1.25 tr=gash
    ar_yamasemi | ヤマセミ 沖56 | ヤマセミ | tg_kes.5 #374b4f #85867d *crane | 38600 | 4 | 霧浜の水門から向こう岸まで、遮る物のない日に頼れる。 | kg=3.6 cal=556 mag=32 rpm=820 auto=1 acc=1.2 ctl=0.9 han=0.78 dmg=1.07 rng=1.45 rel=1.05 noi=1 tr=far
    ar_akashobin | アカショウビン 沖68 | 赤翡翠 | tg_kes.6 #5b3f36 #657479 *fish | 48800 | 5 | 赤い帯を巻いた選抜銃。一番遠くの的にはまだこの銃の名がある。 | kg=4 cal=68 mag=22 rpm=740 auto=1 acc=1.6 ctl=1 han=0.95 dmg=1.12 rng=1.45 rel=1.1 noi=1 tr=first

    @ cls=rifle fam=kum
    ar_shirako | シラコバト 沖短 | シラコ | tg_kum #70432c #434440 *crab | 10700 | 1 | 砂の入り込む貨物駅に長く置かれていた。油が切れても、動きだけは止まらない。 | kg=3.6 cal=762s mag=20 rpm=480 auto=1 acc=0.9 ctl=1.4 han=0.85 dmg=0.92 rng=0.86 rel=1.15 noi=0.88 tr=sure
    ar_sekirei | セキレイ 沖54 | セキレイ | tg_kum.1 #564338 #788079 *bird | 11400 | 1 | 長い通路で何度も振り返る巡回員のために軽くした。 | kg=2.95 cal=545 mag=25 rpm=680 auto=1 acc=0.92 ctl=0.92 han=1.3 dmg=0.92 rng=0.74 rel=1 noi=0.88 tr=snap eq=1.2 rl=0.95
    ar_ikaru | イカル 沖短 | イカル | tg_kum.2 #68625b #343d41 *flame | 18400 | 2 | くちばしのような先端。音も手応えも大きい。 | kg=3.9 cal=762s mag=30 rpm=680 auto=1 acc=0.84 ctl=0.66 han=0.92 dmg=1.12 rng=1 rel=1 noi=1.3 tr=shred
    ar_isoshigi | イソシギ 沖54 | イソシギ | tg_kum.3 #385664 #777664 *wave | 17300 | 2 | 腰の高さでも跳ね上がらない。漁船の舷側が定位置だった。 | kg=3.2 cal=545 mag=30 rpm=780 auto=1 acc=1 ctl=1.6 han=1.15 dmg=0.92 rng=0.86 rel=0.95 noi=0.9 tr=stride
    ar_hibari | ヒバリ 沖54 | ヒバリ | tg_kum.4 #5b6043 #3d4346 *bird | 28200 | 3 | 舟屋の中を飛び交う小鳥から名を取った短い小銃。 | kg=3 cal=545 mag=34 rpm=960 auto=1 acc=1.35 ctl=1.3 han=1.4 dmg=1.08 rng=0.85 rel=1.05 noi=0.95 tr=rico
    ar_ochidori | オオチドリ 沖68 | 大千鳥 | tg_kum.5 #556050 #636969 *crab | 38500 | 4 | 冬の試験場で最後まで動いた。畳んだ銃床の裏に雪の印がある。 | kg=3.9 cal=68 mag=25 rpm=700 auto=1 acc=1.2 ctl=1.1 han=1.1 dmg=1.08 rng=1.05 rel=1.39 noi=1 tr=last
    ar_koajisa | コアジサシ 沖短 | コアジ | tg_kum.6 #834937 #424d52 *wave | 50400 | 5 | 細い翼を張ったような肩当てが銃身を水平に保つ。 | kg=3.9 cal=762s mag=40 rpm=800 auto=1 acc=1.5 ctl=1.6 han=1.1 dmg=1.15 rng=1.08 rel=1.15 noi=1.1 tr=stride

    @ cls=rifle fam=vul
    ar_hotaro | ホオアカ 沖76 | ホオアカ | tg_vul #687372 #364a4b *flame | 10800 | 1 | 物見やぐらの単発銃。銃声が湾を渡って返った。 | kg=4.7 cal=762 mag=8 rpm=320 acc=1 ctl=0.66 han=0.72 dmg=1.12 rng=1.3 rel=0.9 noi=1.3 tr=far
    ar_hoji | ホオジロ 沖76 | ホオジロ | tg_vul.1 #40595c #9ca69a *fish | 17900 | 2 | 鳥撃ちから転じた教官の私物。狙いを急ぐ者には貸さなかった。 | kg=4.2 cal=762 mag=14 rpm=400 acc=1.6 ctl=0.9 han=0.8 dmg=1.1 rng=1.2 rel=0.95 noi=1 tr=first
    ar_hiyodo | ヒヨドリ 沖68 | ヒヨドリ | tg_vul.2 #82734c #4d5e63 *bird | 16900 | 2 | 袋小路の多い旧市街を巡るため、外せる重りは外した。 | kg=3.1 cal=68 mag=20 rpm=580 auto=1 acc=0.95 ctl=0.72 han=1.4 dmg=0.9 rng=0.75 rel=1.05 noi=1.08 tr=light
    ar_kawara | カワラヒワ 沖76 | カワラ | tg_vul.3 #70432c #434440 *wave | 26300 | 3 | 硬い木で台尻を補強した。手がしびれにくい。 | kg=4.7 cal=762 mag=22 rpm=600 auto=1 acc=1.1 ctl=1.6 han=0.95 dmg=1.02 rng=0.95 rel=1.15 noi=1 tr=steady
    ar_hibarihi | ヒレンジャク 沖68 | ヒレン | tg_vul.4 #564338 #788079 *crane | 37800 | 4 | 大きく削った放熱口が尾羽のように見える。沖の目標に強い。 | kg=4.3 cal=68 mag=28 rpm=500 auto=1 acc=1.25 ctl=1.15 han=0.8 dmg=0.95 rng=1.45 rel=1 noi=1.15 tr=spin
    ar_kijiha | キレンジャク 沖76 | キレン | tg_vul.5 #68625b #343d41 *crab | 48900 | 5 | 砂倉の備蓄庫に一丁だけ残っていた。封を切った油紙は乾いていた。 | kg=4.6 cal=762 mag=20 rpm=680 auto=1 acc=1.1 ctl=1.1 han=1.05 dmg=1.18 rng=1.15 rel=1.4 noi=1.05 tr=last

    @ cls=rifle fam=yad
    ar_mokuzu | モクズガニ 沖56 | モクズ | tg_yad #86674c #495867 *fish | 10800 | 1 | 照準を合わせてから一発ずつ。銃床のない分を後ろの弾倉が支える。 | kg=3.5 cal=556 mag=20 rpm=460 acc=1.1 ctl=0.95 han=0.92 dmg=1.2 rng=1.02 rel=0.86 noi=1 tr=first
    ar_sawagani | サワガニ 沖54 | サワガニ | tg_yad.1 #77867c #473b36 *bird | 20100 | 2 | 潮見の配管をくぐる点検班向け。腕に収まる。 | kg=2.6 cal=545 mag=26 rpm=740 auto=1 acc=1.05 ctl=1.1 han=1.45 dmg=1.12 rng=0.85 rel=1.1 noi=0.9 tr=steady
    ar_shako | シャコ 沖56 | シャコ | tg_yad.2 #8d704c #443f3f *flame | 16700 | 2 | 三発をひとかたまりで送り出す。狭い所で鳴らすと耳に残る。 | kg=3.5 cal=556 mag=30 rpm=980 burst=3 acc=0.86 ctl=0.72 han=1.1 dmg=1.22 rng=0.8 rel=1 noi=1.3 tr=near
    ar_asahi | アサヒガニ 沖68 | アサヒ | tg_yad.3 #687372 #364a4b *wave | 26100 | 3 | 早朝の警備に回された。後ろに重心があり、跳ねを止めやすい。 | kg=4 cal=68 mag=24 rpm=600 auto=1 acc=1.05 ctl=1.3 han=0.92 dmg=0.98 rng=1 rel=0.95 noi=1.08 tr=groove rl=0.85
    ar_watari | ワタリガニ 沖54 | ワタリ | tg_yad.4 #40595c #9ca69a *crab | 37800 | 4 | 作動部を深く覆った小銃。塩気を含んだ風に長く耐える。 | kg=3.6 cal=545 mag=40 rpm=900 auto=1 acc=1.15 ctl=1.3 han=1.05 dmg=1.07 rng=1.1 rel=1.4 noi=0.95 tr=sure
    ar_hako | ハコフグ 沖56 | ハコフグ | tg_yad.5 #82734c #4d5e63 *drop | 49100 | 5 | 一体の消音筒まで角張っている。見た目より静かだ。 | kg=3.3 cal=556 mag=32 rpm=880 auto=1 acc=1.25 ctl=1.5 han=1.15 dmg=1.25 rng=0.92 rel=1.15 noi=0.45 sup=1 no=mz tr=hush

    @ cls=dmr fam=she
    dmr_kiri | キリアイ 崎56 | キリアイ | tg_she #5b3f36 #657479 *crab | 19300 | 1 | 競り場の屋根から干潟を見張った。冬でも引き金が軽い。 | kg=3.86 cal=556 mag=14 rpm=380 acc=0.8 ctl=0.8 han=0.7 dmg=0.92 rng=0.98 rel=1.42 noi=0.96 tr=sure
    dmr_oohashi | オオハシシギ 崎56 | オオハシ | tg_she.1 #414445 #7c8d83 *crane | 26000 | 2 | 長いくちばしで知られる鳥の名を取った。海峡の警戒用。 | kg=4.06 cal=556 mag=15 rpm=300 acc=1.12 ctl=0.9 han=0.7 dmg=0.92 rng=1.45 rel=1.02 noi=1.05 tr=far
    dmr_seitaka | セイタカ 崎68 | セイタカ | tg_she.2 #445664 #86584b *flame | 26300 | 2 | 脚の長い鳥に似た銃。重い弾を一発ずつ確かめて送る。 | kg=4.21 cal=68 mag=9 rpm=200 acc=1.1 ctl=0.7 han=0.88 dmg=1.32 rng=1.15 rel=1.1 noi=1.24 tr=shell
    dmr_budai | ブダイ 崎56 | ブダイ | tg_she.3 #86674c #495867 *wave | 38200 | 3 | 太い頬当てで目線がぶれない。撃ったあとも的が見える。 | kg=4.4 cal=556 mag=25 rpm=420 acc=1.2 ctl=1.6 han=0.94 dmg=1.05 rng=1 rel=0.92 noi=1.1 tr=steady
    dmr_ginmoku | ギンムクドリ 崎68 | ギンムク | tg_she.4 #77867c #473b36 *fish | 49500 | 4 | 相手の肩幅を測る刻みがある。沖での距離感を補うためだ。 | kg=4.53 cal=68 mag=16 rpm=320 acc=1.55 ctl=1.1 han=0.9 dmg=1 rng=1.22 rel=1.05 noi=1 tr=far
    dmr_hinode | キョクアジサシ 崎68 | 極アジ | tg_she.5 #8d704c #443f3f *crane | 65300 | 5 | 渡り鳥を追う船から戻った一丁。遠くの浮きまで弾道が素直だ。 | kg=3.5 cal=68 mag=22 rpm=370 acc=1.2 ctl=1.15 han=1.2 dmg=1.04 rng=1.45 rel=1.15 noi=1 tr=light

    @ cls=dmr fam=her
    dmr_koi | コサギ 崎56 | コサギ | tg_her #834937 #424d52 *bird | 19900 | 1 | 脚立を上がっても背中に当たらない。小柄な監視員の指定品。 | kg=2.9 cal=556 mag=11 rpm=320 acc=0.84 ctl=0.78 han=1.45 dmg=0.82 rng=0.7 rel=1.1 noi=0.9 tr=light
    dmr_sagi | ダイサギ 崎76 | ダイサギ | tg_her.1 #4a4940 #869893 *crane | 29600 | 2 | 沖の防波堤から白い鳥が飛び立てば、弾がそこまで届いた合図だった。 | kg=4.46 cal=762 mag=8 rpm=240 acc=1.15 ctl=0.92 han=0.86 dmg=0.86 rng=1.45 rel=1 noi=0.86 tr=trace
    dmr_bura | ムラサキサギ 崎76 | ムラサキ | tg_her.2 #374b4f #85867d *crab | 38000 | 3 | 長雨の野営に強い。湿った布袋に包まれていた。 | kg=4.85 cal=762 mag=16 rpm=300 acc=0.82 ctl=1.02 han=0.96 dmg=0.98 rng=1.02 rel=1.45 noi=1.1 tr=sure
    dmr_yoshi | ヨシゴイ 崎68 | ヨシゴイ | tg_her.3 #5b3f36 #657479 *bird | 35300 | 3 | 水路沿いの藪をかき分けて進む。細い茎が絡みにくい。 | kg=3.9 cal=68 mag=18 rpm=360 acc=0.92 ctl=0.78 han=1.45 dmg=0.94 rng=0.76 rel=1.1 noi=1.1 tr=stride
    dmr_sanka | サンカノゴイ 崎86 | サンカ | tg_her.4 #414445 #7c8d83 *flame | 49600 | 4 | 霧の朝に低い音が尾を引く。肩の力を抜くと、一発で的を見失う。 | kg=5.72 cal=86 mag=7 rpm=190 acc=1.08 ctl=0.62 han=1.02 dmg=1.1 rng=1.16 rel=1.2 noi=1.3 tr=shove
    dmr_kurotsu | クロツラヘラサギ 崎76 | クロツラ | tg_her.5 #445664 #86584b *fish | 65100 | 5 | 平たい先端に細い照星。距離を読める者が使えば的がひとつに重なる。 | kg=4.66 cal=762 mag=18 rpm=320 acc=1.6 ctl=0.98 han=1.05 dmg=1 rng=1.28 rel=1.17 noi=0.9 tr=bore

    @ cls=sniper fam=owl
    sr_owasi | オオコノハ 遠56 | オオコノ | tg_owl #385664 #777664 *crab | 18600 | 1 | 冬だけ開く猟師小屋にあった。夏じゅうほうっておかれても、一発目からきちんと鳴る。 | kg=3.98 cal=556 mag=4 rpm=38 acc=0.86 ctl=0.9 han=0.82 dmg=1.06 rng=1 rel=1.45 noi=1.08 tr=sure
    sr_hinako | ヒナフクロウ 遠短 | ヒナ | tg_owl.1 #5b6043 #3d4346 *bird | 18700 | 1 | 汐路の入門銃。軽い分だけよく跳ねるので、肩の当て方から覚えさせられる。 | kg=4.2 cal=762s mag=5 rpm=56 acc=0.95 ctl=0.78 han=1.2 dmg=0.95 rng=0.84 rel=0.95 noi=1 tr=shell
    sr_aobato | アオバト 遠76 | アオバト | tg_owl.2 #556050 #636969 *crane | 38100 | 2 | 長い滑り台を思わせる銃身。給水塔の上で見つかった。 | kg=4.21 cal=762 mag=5 rpm=38 acc=1.1 ctl=1 han=0.78 dmg=1.14 rng=1.45 rel=0.93 noi=1 tr=far
    sr_suzuku | スズメフクロウ 遠56 | スズフク | tg_owl.3 #834937 #424d52 *wave | 31400 | 2 | 反動を抑えた軽い銃。初めて獲物を狙う日に借りる。 | kg=3.4 cal=556 mag=10 rpm=78 acc=1 ctl=1.45 han=1.2 dmg=1.02 rng=0.95 rel=1 noi=1 tr=stride
    sr_waki | ワシミミズク 遠86 | ワシミミ | tg_owl.4 #4a4940 #869893 *flame | 49800 | 3 | 銃床の革に、遠征した山の数だけ穴が開いている。 | kg=5 cal=86 mag=6 rpm=42 acc=1 ctl=0.75 han=1.1 dmg=1.12 rng=1.08 rel=1.2 noi=1.24 tr=light
    sr_menta | メンフクロウ 遠76 | メン | tg_owl.5 #374b4f #85867d *fish | 73800 | 4 | 風向きの変わる造船台の上で、試射を何度も繰り返した。 | kg=4.92 cal=762 mag=12 rpm=78 acc=1.6 ctl=1.2 han=1.15 dmg=1.02 rng=1.25 rel=1.05 noi=0.82 tr=topup
    sr_owlfish | ウオミミズク 遠86 | 魚ミミ | tg_owl.6 #5b3f36 #657479 *crane | 99300 | 5 | 霧の切れ間に対岸の時計を読み取った射手が使っていた。 | kg=6.6 cal=86 mag=8 rpm=50 acc=1.45 ctl=1.15 han=0.82 dmg=1.06 rng=1.4 rel=1.1 noi=0.9 tr=trace

    @ cls=sniper fam=orc
    sr_sei | セミクジラ 遠127 | セミ | tg_orc #70432c #434440 *flame | 50600 | 3 | 潮を吹くように煙を上げた。装弾は三発だけだ。 | kg=12.8 cal=127 mag=3 rpm=29 acc=1.06 ctl=0.7 han=0.95 dmg=1.3 rng=1.12 rel=1.07 noi=1.24 tr=shell
    sr_gama | コククジラ 遠127 | コク | tg_orc.1 #564338 #788079 *crab | 50300 | 3 | 荒天を見込んで仕上げた。船が沈んだあとも引き上げて使えた。 | kg=11.6 cal=127 mag=4 rpm=36 acc=0.8 ctl=1 han=1 dmg=1.02 rng=1 rel=1.45 noi=1 tr=sure
    sr_zaton | ザトウクジラ 遠127 | ザトウ | tg_orc.2 #68625b #343d41 *wave | 71800 | 4 | 背を丸く盛り上げた肩当て。大きな衝撃を穏やかにする。 | kg=13.8 cal=127 mag=5 rpm=44 acc=1.1 ctl=1.6 han=0.84 dmg=1.1 rng=1.1 rel=1.1 noi=1.1 tr=shove
    sr_suji | スジイルカ 遠127 | スジ | tg_orc.3 #385664 #777664 *bird | 78100 | 4 | 重量のある部品を見直し、桟橋の端まで一人で運べるようにした。 | kg=8.6 cal=127 mag=4 rpm=46 acc=1 ctl=0.9 han=1.45 dmg=1.02 rng=0.86 rel=1.15 noi=1.08 tr=light
    sr_hakutou | シロナガス 遠127 | ナガス | tg_orc.4 #5b6043 #3d4346 *crane | 103600 | 5 | 黒崎の試験場では奥行きが足りず、沖向きの砲座で試した。 | kg=14.2 cal=127 mag=7 rpm=36 acc=1.3 ctl=1.3 han=0.92 dmg=1.1 rng=1.45 rel=1.1 noi=1 tr=far

    @ cls=lmg fam=wal
    lmg_kamo | カモノハシ 護54 | カモノ | tg_wal #687372 #364a4b *crab | 38700 | 1 | 弾を送るくちばしは分厚い鋼。過酷な扱いに耐える旧型。 | kg=6.4 cal=545 mag=45 rpm=600 auto=1 acc=.88 ctl=.9 han=.95 dmg=.92 rng=.95 rel=1.42 noi=1 tr=topup
    lmg_ottosei | オットセイ 護56 | オット | tg_wal.1 #40595c #9ca69a *bird | 48500 | 2 | 警戒線を動き回る班から、運ぶ人数を減らしてくれと頼まれた。 | kg=5.6 cal=556 mag=60 rpm=720 auto=1 acc=.95 ctl=.85 han=1.2 dmg=.92 rng=.76 rel=1.05 noi=.95 tr=stride mv=1.25
    lmg_dugong | ジュゴン 護54 | ジュゴン | tg_wal.2 #82734c #4d5e63 *wave | 71800 | 3 | 水底に腹をつけたような安定感。腰だめでは持て余す。 | kg=8 cal=545 mag=90 rpm=820 auto=1 acc=1.2 ctl=1.5 han=1 dmg=.98 rng=.95 rel=1.05 noi=.96 tr=steady mv=.7
    lmg_manatee | マナティー 護56 | マナ | tg_wal.3 #70432c #434440 *fish | 84800 | 4 | 遠い岸壁の切れ目を狙う支援銃。初弾を大事にする兵が使う。 | kg=7.3 cal=556 mag=80 rpm=620 auto=1 acc=1.5 ctl=1.05 han=.88 dmg=1.1 rng=1.2 rel=1.07 noi=.96 tr=first
    lmg_gomafu | ゴマフ 護54 | ゴマフ | tg_wal.4 #564338 #788079 *crane | 117500 | 5 | 埠頭の倉庫の屋上に残っていた。封鎖線の端から端まで目が届いた頃の物。 | kg=7.6 cal=545 mag=100 rpm=900 auto=1 acc=1.45 ctl=1.1 han=.85 dmg=1.04 rng=1.45 rel=1.15 noi=1 tr=far

    @ cls=lmg fam=mam
    lmg_eleph | マルミミ 護68 | マルミミ | tg_mam #86674c #495867 *bird | 48300 | 2 | 甲板から甲板へ担いで渡れるよう、運び手の側に取っ手をつけた。 | kg=7 cal=68 mag=50 rpm=560 auto=1 acc=.95 ctl=.8 han=1.25 dmg=.92 rng=.9 rel=1.05 noi=.91 tr=light
    lmg_kesai | ケサイ 護76 | ケサイ | tg_mam.1 #77867c #473b36 *flame | 67600 | 3 | 鉱石を積む岸壁の備品。空の倉庫で撃つと、銃声が長く残る。 | kg=9.2 cal=762 mag=60 rpm=680 auto=1 acc=1 ctl=.75 han=1 dmg=1.1 rng=1.05 rel=1.1 noi=1.3 tr=rico
    lmg_koba | コビトカバ 護68 | コビト | tg_mam.2 #8d704c #443f3f *wave | 66900 | 3 | 伏せて撃つと構えが乱れない。川筋での迎え撃ちに向く。 | kg=8.9 cal=68 mag=70 rpm=620 auto=1 acc=1.1 ctl=1.35 han=.8 dmg=1.02 rng=1 rel=1.04 noi=.8 tr=ambush mv=.75
    lmg_kenaga | ケナガゾウ 護76 | ケナガ | tg_mam.3 #687372 #364a4b *crab | 91600 | 4 | 連日の潮風にも止まらなかったと、旧警備隊の整備日誌にある。 | kg=10 cal=762 mag=90 rpm=680 auto=1 acc=1 ctl=1.05 han=1 dmg=1.06 rng=1.15 rel=1.45 noi=.91 tr=sure
    lmg_triton | アケボノゾウ 護76 | アケボノ | tg_mam.4 #40595c #9ca69a *wave | 115000 | 5 | 明け方の封鎖線を支えた銃。撃ち続けるほど狙いが落ち着き、射手は交代を断った。 | kg=10.6 cal=762 mag=115 rpm=760 auto=1 acc=1.2 ctl=1.5 han=.95 dmg=1.1 rng=1.1 rel=1.1 noi=.91 tr=groove
  `),
  ...table('ammo', `
    // Small lots marked with the name of the shore
    a22_shore | 5.6mm 弾「淡雪」 | 小淡雪 | tg_am_pistol #9b8246 #8eb8a5 | 8 | 1 | 河口の射的小屋で子供用の小さな的を倒した。反動が軽い。 | kg=0.0035 cal=22 dmg=17 pen=3 ad=12 tr=#f8dfbe rec=-36 spd=-20
    a22_sail | 5.6mm 弾「藻場」 | 小藻場 | tg_am_pistol.1 #9b8246 #81b6cb | 13 | 2 | 海藻色の細い線が目印。装甲の薄い相手向け。 | kg=0.0035 cal=22 dmg=24 pen=7 ad=24 tr=#c2ded7 rec=12 spd=24
    a22_cove | 5.6mm 弾「朝露」 | 小朝露 | tg_am_pistol.2 #9b8246 #dc875c | 19 | 3 | 早朝の大会に持ち込む試合用。遠い的でも弾が寄る。 | kg=0.0035 cal=22 dmg=21 pen=7 ad=25 tr=#ffc698 acc=18 spd=25
    a22_offing | 5.6mm 弾「砂粒」 | 小砂粒 | tg_am_pistol.3 #9b8246 #e7ca85 | 28 | 4 | ひと粒だけ硬い芯を抱えた。小口径でも軽い防具なら通す。 | kg=0.0035 cal=22 dmg=17 pen=13 ad=65 tr=#ede3b2 rec=18 acc=14
    a9mm_shore | 9mm 弾「凪足」 | 9凪足 | tg_am_pistol #847f6c #8eb8a5 | 17 | 1 | 足場の悪い岸壁で扱いやすい。狙いの細かさには欠ける。 | kg=0.008 cal=9mm dmg=29 pen=10 ad=20 tr=#f8dfbe rec=-34 acc=-18
    a9mm_sail | 9mm 弾「白帯」 | 9白帯 | tg_am_pistol.1 #847f6c #81b6cb | 35 | 2 | 蓋を開けると、白い帯がまっすぐ並んでいる。検査を二度通した品だ。 | kg=0.008 cal=9mm dmg=34 pen=15 ad=32 tr=#c2ded7 acc=10 jam=-70
    a9mm_cove | 9mm 弾「砂嘴」 | 9砂嘴 | tg_am_pistol.2 #847f6c #dc875c | 54 | 3 | 砂倉の岸に似た弧を持つ。傷口は広いが防具に止められる。 | kg=0.008 cal=9mm dmg=40 pen=6 ad=27 tr=#ffc698 frag=55 spd=-15
    a9mm_offing | 9mm 弾「海針」 | 9海針 | tg_am_pistol.3 #847f6c #e7ca85 | 87 | 4 | 針を通すように硬い面を抜ける。次の一発まで少し待つ。 | kg=0.008 cal=9mm dmg=27 pen=31 ad=34 tr=#ede3b2 spd=28 rec=32
    a45_shore | 11.4mm 弾「浮木」 | 11浮木 | tg_am_pistol #91724f #8eb8a5 | 27 | 1 | 水に落とした箱が桟橋まで流れてきた。手に優しい弱装。 | kg=0.015 cal=45 dmg=41 pen=9 ad=28 tr=#f8dfbe rec=-28 spd=-12 jam=120
    a45_sail | 11.4mm 弾「早潮」 | 11早潮 | tg_am_pistol.1 #91724f #81b6cb | 52 | 2 | 短い銃身でも速く飛ぶ。港中に響くのが難点。 | kg=0.015 cal=45 dmg=44 pen=17 ad=31 tr=#c2ded7 spd=30 noi=25 rec=12
    a45_cove | 11.4mm 弾「藤壺」 | 11藤壺 | tg_am_pistol.2 #91724f #dc875c | 74 | 3 | フジツボの口のように開き、傷を広げる。防具の上では殻がつぶれるだけだ。 | kg=0.015 cal=45 dmg=55 pen=6 ad=36 tr=#ffc698 frag=50 rec=12
    a45_offing | 11.4mm 弾「沈石」 | 11沈石 | tg_am_pistol.3 #91724f #e7ca85 | 112 | 4 | 海底の石のように重い。低く響いて軽い防具を抜く。 | kg=0.015 cal=45 dmg=44 pen=24 ad=50 tr=#ede3b2 noi=-26 spd=-22 stop=1
    a357_shore | 9.1mm 弾「雨宿」 | 輪雨宿 | tg_am_pistol #5f7777 #8eb8a5 | 36 | 1 | 雨で大会が流れた日の残り。練習を長く続けられる。 | kg=0.012 cal=357 dmg=47 pen=13 ad=32 tr=#f8dfbe rec=-28
    a357_sail | 9.1mm 弾「瀬音」 | 輪瀬音 | tg_am_pistol.1 #5f7777 #81b6cb | 61 | 2 | 川べりで撃てば、瀬の音に紛れるほど小さく鳴る。 | kg=0.012 cal=357 dmg=50 pen=14 ad=27 tr=#c2ded7 noi=-48 spd=-30
    a357_cove | 9.1mm 弾「灯芯」 | 輪灯芯 | tg_am_pistol.2 #5f7777 #dc875c | 94 | 3 | 灯りの芯を射抜いたという競技弾。狙いは堅い。 | kg=0.012 cal=357 dmg=47 pen=24 ad=46 tr=#ffc698 acc=32
    a357_offing | 9.1mm 弾「赤潮」 | 輪赤潮 | tg_am_pistol.3 #5f7777 #e7ca85 | 135 | 4 | 漁が休みの日に試された大粒。扱いには強い腕が要る。 | kg=0.012 cal=357 dmg=78 pen=9 ad=41 tr=#ede3b2 rec=44 stop=1
    a57_shore | 5.7mm 弾「糸雨」 | 細糸雨 | tg_am_rifle #ad8456 #8eb8a5 | 40 | 1 | 糸のように細い雨の中で使う練習弾。軽く続けて撃てる。 | kg=0.006 cal=57 dmg=26 pen=20 ad=22 tr=#f8dfbe rec=-28 spd=-14
    a57_sail | 5.7mm 弾「潮風」 | 細潮風 | tg_am_rifle.1 #ad8456 #81b6cb | 66 | 2 | 横風を読む選手が好む。空気を切る小さな音が残る。 | kg=0.006 cal=57 dmg=31 pen=18 ad=28 tr=#c2ded7 acc=20 noi=-26
    a57_cove | 5.7mm 弾「荒磯」 | 細荒磯 | tg_am_rifle.2 #ad8456 #dc875c | 103 | 3 | 泡のような跡が装甲に残る。潮見の試験部が求めた一発。 | kg=0.006 cal=57 dmg=30 pen=26 ad=90 tr=#ffc698 rec=18
    a57_offing | 5.7mm 弾「羽針」 | 細羽針 | tg_am_rifle.3 #ad8456 #e7ca85 | 161 | 4 | 一発ずつ重さをそろえた細身の貫通弾。薄い羽の刻印がある。 | kg=0.006 cal=57 dmg=27 pen=35 ad=36 tr=#ede3b2 acc=26 jam=-50
    a545_shore | 5.45mm 弾「青波」 | 54青波 | tg_am_rifle #727f73 #8eb8a5 | 34 | 1 | 港の演習で青い帯だけが残った。続けて撃っても手が浮かない。 | kg=0.01 cal=545 dmg=37 pen=20 ad=24 tr=#f8dfbe rec=-32 acc=-12
    a545_sail | 5.45mm 弾「夜霧」 | 54夜霧 | tg_am_rifle.1 #727f73 #81b6cb | 72 | 2 | 沖の夜霧に沈む鈍い音。遠い相手には遅れて届く。 | kg=0.01 cal=545 dmg=42 pen=24 ad=33 tr=#c2ded7 noi=-32 spd=-26
    a545_cove | 5.45mm 弾「砕貝」 | 54砕貝 | tg_am_rifle.2 #727f73 #dc875c | 115 | 3 | 貝を割ったような跡を作る。固い板にははじかれやすい。 | kg=0.01 cal=545 dmg=52 pen=16 ad=88 tr=#ffc698 frag=30
    a545_offing | 5.45mm 弾「雁列」 | 54雁列 | tg_am_rifle.3 #727f73 #e7ca85 | 174 | 4 | 同じ重さの弾が列を作る。遠くの硬い的に使われた。 | kg=0.01 cal=545 dmg=39 pen=42 ad=44 tr=#ede3b2 acc=24 spd=14
    a556_shore | 5.56mm 弾「砂浜」 | 56砂浜 | tg_am_rifle #826652 #8eb8a5 | 31 | 1 | 浜の射場に積まれた使い切りの箱。肩が疲れにくい。 | kg=0.012 cal=556 dmg=39 pen=21 ad=26 tr=#f8dfbe rec=-32 noi=-12
    a556_sail | 5.56mm 弾「夜光」 | 56夜光 | tg_am_rifle.1 #826652 #81b6cb | 64 | 2 | 波打ち際の小さな光を思わせる。弾道が青白く見える。 | kg=0.012 cal=556 dmg=42 pen=25 ad=35 tr=#b6eaff spd=32 lit=1
    a556_cove | 5.56mm 弾「石切」 | 56石切 | tg_am_rifle.2 #826652 #dc875c | 110 | 3 | 石切り場の試験で防具を削った弾。まとまりは今ひとつ。 | kg=0.012 cal=556 dmg=44 pen=33 ad=95 tr=#ffc698 rec=12 acc=-16
    a556_offing | 5.56mm 弾「雲間」 | 56雲間 | tg_am_rifle.3 #826652 #e7ca85 | 189 | 4 | 雲の合間に届くと言われた選別弾。風を待つ射手が好む。 | kg=0.012 cal=556 dmg=41 pen=43 ad=44 tr=#ede3b2 acc=24 spd=30
    a762s_shore | 7.62mm短 弾「岸辺」 | 短岸辺 | tg_am_rifle #9b8246 #8eb8a5 | 42 | 1 | 波が返るまでに三発当てる競技用。反動を抑えてある。 | kg=0.016 cal=762s dmg=48 pen=20 ad=30 tr=#f8dfbe rec=-34 acc=12
    a762s_sail | 7.62mm短 弾「船底」 | 短船底 | tg_am_rifle.1 #9b8246 #81b6cb | 79 | 2 | 船室の奥で聞くようなくぐもった音。弾も遅い。 | kg=0.016 cal=762s dmg=52 pen=26 ad=40 tr=#c2ded7 noi=-34 spd=-22
    a762s_cove | 7.62mm短 弾「蜂巣」 | 短蜂巣 | tg_am_rifle.2 #9b8246 #dc875c | 131 | 3 | 荷札には蜂の巣の焼き印。柔らかい標的に向く。 | kg=0.016 cal=762s dmg=62 pen=17 ad=34 tr=#ffc698 frag=52
    a762s_offing | 7.62mm短 弾「灯標」 | 短灯標 | tg_am_rifle.3 #9b8246 #e7ca85 | 199 | 4 | 遠い鉄の板で試した貫通弾。夕日の色をした光を引いて飛ぶ。 | kg=0.016 cal=762s dmg=50 pen=45 ad=55 tr=#ffae58 spd=26 rec=12 lit=1
    a68_shore | 6.8mm 弾「青鷺」 | 68青鷺 | tg_am_rifle #847f6c #8eb8a5 | 66 | 2 | 射場の隅に立つ鳥も逃げない。反動は静かに肩へ返る。 | kg=0.017 cal=68 dmg=50 pen=31 ad=32 tr=#f8dfbe rec=-30 noi=-12
    a68_sail | 6.8mm 弾「刃潮」 | 68刃潮 | tg_am_rifle.1 #847f6c #81b6cb | 126 | 3 | 水を切る短い音。駆ける標的を追いやすい高速弾。 | kg=0.017 cal=68 dmg=56 pen=32 ad=44 tr=#c2ded7 spd=36 rec=14
    a68_cove | 6.8mm 弾「薄明」 | 68薄明 | tg_am_rifle.2 #847f6c #dc875c | 194 | 4 | 日の出前の射撃試験に持ち込まれた。狙いどおりに飛ぶ。 | kg=0.017 cal=68 dmg=60 pen=36 ad=46 tr=#ffc698 acc=34 noi=-24
    a68_offing | 6.8mm 弾「玄武」 | 68玄武 | tg_am_rifle.3 #847f6c #e7ca85 | 289 | 5 | 試験後の装甲板に黒い穴が並んだ。支給は少数に限られた。 | kg=0.017 cal=68 dmg=52 pen=50 ad=98 tr=#ede3b2 rec=22
    a762_shore | 7.62mm 弾「瀬戸」 | 76瀬戸 | tg_am_rifle #91724f #8eb8a5 | 57 | 2 | 岬を挟んだ村に配慮した弱装弾。音の返りが小さい。 | kg=0.02 cal=762 dmg=52 pen=29 ad=33 tr=#f8dfbe rec=-20 noi=-26
    a762_sail | 7.62mm 弾「水鳥」 | 76水鳥 | tg_am_rifle.1 #91724f #81b6cb | 134 | 3 | 川辺の猟場で余った箱。防具のない部分を狙いたい。 | kg=0.02 cal=762 dmg=69 pen=25 ad=36 tr=#c2ded7 frag=48 spd=12
    a762_cove | 7.62mm 弾「銀線」 | 76銀線 | tg_am_rifle.2 #91724f #dc875c | 216 | 4 | 銀の筋が一瞬、空に残る。精密な射撃に向く。 | kg=0.02 cal=762 dmg=58 pen=45 ad=54 tr=#ccd8dc acc=18 spd=14 lit=1
    a762_offing | 7.62mm 弾「岩戸」 | 76岩戸 | tg_am_rifle.3 #91724f #e7ca85 | 318 | 5 | 岩戸を開くような音から名がついた。厚い装甲を試せる。 | kg=0.02 cal=762 dmg=56 pen=57 ad=98 tr=#ede3b2 rec=26 noi=24 stop=1
    a86_shore | 8.6mm 弾「初霜」 | 86初霜 | tg_am_big #5f7777 #8eb8a5 | 275 | 2 | 霜の降りる時期の慣らし撃ちに。肩へ来る反動が、ひと回り小さい。 | kg=0.045 cal=86 dmg=88 pen=37 ad=40 tr=#f8dfbe rec=-32
    a86_sail | 8.6mm 弾「潮路」 | 86潮路 | tg_am_big.1 #5f7777 #81b6cb | 480 | 3 | 沖を通る小舟を目印に、弾道を測ったという。 | kg=0.045 cal=86 dmg=92 pen=44 ad=51 tr=#c2ded7 acc=12 spd=22 lit=1
    a86_cove | 8.6mm 弾「紅葉」 | 86紅葉 | tg_am_big.2 #5f7777 #dc875c | 670 | 4 | 赤い葉の刻印。大きな獲物を追う猟師の特注品。 | kg=0.045 cal=86 dmg=114 pen=32 ad=45 tr=#ffc698 frag=58 acc=12
    a86_offing | 8.6mm 弾「北窓」 | 86北窓 | tg_am_big.3 #5f7777 #e7ca85 | 880 | 5 | 北を向く塔の窓から放たれた。遠い装甲を貫く。 | kg=0.045 cal=86 dmg=92 pen=57 ad=58 tr=#ede3b2 acc=24 spd=24
    a127_shore | 12.7mm 弾「大潮」 | 127大潮 | tg_am_big #ad8456 #8eb8a5 | 620 | 3 | 繰り返し照準を確かめるための弾。ひと箱で相当な重さ。 | kg=0.115 cal=127 dmg=126 pen=42 ad=50 tr=#f8dfbe rec=-32 acc=12
    a127_sail | 12.7mm 弾「岬角」 | 127岬角 | tg_am_big.1 #ad8456 #81b6cb | 840 | 3 | 岬を越えて波音をかき消す。狙いは大きく外れない。 | kg=0.115 cal=127 dmg=140 pen=50 ad=61 tr=#c2ded7 acc=22 noi=24
    a127_cove | 12.7mm 弾「碇綱」 | 127碇綱 | tg_am_big.2 #ad8456 #dc875c | 1280 | 4 | 古い鋼板を試すための重い一発。大きく防具を傷める。 | kg=0.115 cal=127 dmg=155 pen=46 ad=100 tr=#ffc698 rec=36 acc=-12 stop=1
    a127_offing | 12.7mm 弾「海溝」 | 127海溝 | tg_am_big.3 #ad8456 #e7ca85 | 1780 | 5 | 海溝の底まで沈みそうな黒い芯。分厚い板を貫く。 | kg=0.115 cal=127 dmg=140 pen=65 ad=72 tr=#ede3b2 spd=32 rec=12
    a12g_shore | 12ga 散弾「岩塩」 | 12岩塩 | tg_am_shell #727f73 #8eb8a5 | 22 | 1 | 粗い塩に似た粒が広がる。手近な相手に。 | kg=0.04 cal=12g dmg=16 pen=3 ad=17 tr=#f8dfbe n=9 rec=-22 full=2 half=7 min=.25 acc=-15
    a12g_sail | 12ga 散弾「白泡」 | 12白泡 | tg_am_shell.1 #727f73 #81b6cb | 58 | 2 | 白い泡を固めた印。七粒があまり散らずに届く。 | kg=0.04 cal=12g dmg=19 pen=6 ad=26 tr=#c2ded7 n=7 acc=34 full=6 half=15 min=.3
    a12g_cove | 12ga 弾「渡船」 | 12渡船 | tg_am_shell.2 #727f73 #dc875c | 113 | 3 | 乗り場に置かれた一発弾。向こう岸を見通せる日に使う。 | kg=0.04 cal=12g dmg=84 pen=30 ad=60 tr=#ffc698 acc=18 rec=24
    a12g_offing | 12ga 散弾「海胆」 | 12海胆 | tg_am_shell.3 #727f73 #e7ca85 | 181 | 4 | 九本の小さな棘が広がる。厚手の作業着でも安心できない。 | kg=0.04 cal=12g dmg=15 pen=20 ad=28 tr=#ede3b2 n=9 full=3 half=12 min=.32 frag=40
    a20g_shore | 20ga 散弾「黒砂」 | 20黒砂 | tg_am_shell #826652 #8eb8a5 | 19 | 1 | 黒い砂をまいたように散る。近くの的に数で当てる。 | kg=0.03 cal=20g dmg=9 pen=2 ad=19 tr=#f8dfbe n=12 rec=-16 full=2.5 half=7 min=.3
    a20g_sail | 20ga 散弾「潮干」 | 20潮干 | tg_am_shell.1 #826652 #81b6cb | 47 | 2 | 潮干狩りの浜で拾われた六粒入り。広がりを抑えた散弾。 | kg=0.03 cal=20g dmg=19 pen=6 ad=24 tr=#c2ded7 n=6 acc=34 full=6 half=14 min=.3
    a20g_cove | 20ga 弾「小舟」 | 20小舟 | tg_am_shell.2 #826652 #dc875c | 83 | 3 | 舟にひと箱だけ残っていた一粒弾。向かいの船べりまで、まっすぐ届く。 | kg=0.03 cal=20g dmg=72 pen=20 ad=35 tr=#ffc698 acc=20 spd=34
    a20g_offing | 20ga 散弾「汐矢」 | 20汐矢 | tg_am_shell.3 #826652 #e7ca85 | 125 | 4 | 砂倉で使った小さな矢の束。薄い装甲を抜けることがある。 | kg=0.03 cal=20g dmg=8 pen=20 ad=42 tr=#ede3b2 n=14 full=4 half=12 min=.35 frag=15
  `),
];
