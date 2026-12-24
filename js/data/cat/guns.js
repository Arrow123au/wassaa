// FOGLINE — the catalogue: weapons and ammunition. Format and value ranges: docs/CATALOG.md, families: ../gunsys.js.
// Makers: Kirihama arsenal, Kurosaki precision works, Shioji workshop (sport and civil), Mitsuse gunsmiths (hunting).
import { table } from './row.js';

export default [
  // ----- pistols -----
  ...table('weapon', `
    @ cls=pistol fam=hnd
    pistol_terrier   | テリア T9        | テリア   | gun_hnd.0 #3c4347 #59625f | 1900  | 1 | 霧浜工廠の短い拳銃。私服の警備員が上着の下に入れていた。隠しやすいが、すぐ弾が尽きる。 | cal=9mm mag=8 rpm=440 acc=0.8 ctl=0.86 han=1.3 dmg=0.93 rng=0.74 rel=1 kg=0.62 eq=1.15 noi=0.9 tr=ambush
    pistol_setter    | セッター R22     | セッター | gun_hnd.1 #7a4a34 #4a5052 | 1450  | 1 | 射撃場の貸し出し用。銃把に番号札の跡が残る。練習にはなるが、人は止まらない。 | cal=22 mag=12 rpm=500 acc=0.95 ctl=1.4 han=1 dmg=0.8 rng=0.8 rel=0.76 noi=0.88 kg=0.88 tr=rest
    pistol_husky     | ハスキー N9      | ハスキー | gun_hnd.2 #6e7f86 #8d9997 | 3500  | 2 | 冷凍倉庫の夜警が選んだ拳銃。凍っても動くよう、すき間を広く取ってある。白い息の向こうでも相手を見失わない。 | cal=9mm mag=20 rpm=380 acc=0.76 ctl=0.95 han=0.9 dmg=1.07 rng=0.9 rel=1.45 kg=0.98 lamp=1 noi=1.05 tr=trace
    pistol_mastiff   | マスチフ N45     | マスチフ | gun_hnd.3 #33393b #6a706d | 3700  | 2 | 太い11.4mmを撃つ鋼の拳銃。重さが反動を吸うかわりに、抜くのは遅い。 | cal=45 mag=10 rpm=320 acc=1.1 ctl=1.25 han=0.68 dmg=1.2 rng=0.95 rel=1.15 kg=1.4 noi=1 tr=rest
    pistol_pointer   | ポインター G9    | ポインタ | gun_hnd.4 #8a7a58 #3e4648 | 6300  | 3 | 汐路製作所の競技用。長い遊底と照準器で遠くの的を拾う。腰の革袋に収まらず、狭い通路では持て余す。 | cal=9mm mag=14 rpm=380 acc=1.6 ctl=1.1 han=0.68 dmg=1.06 rng=1.42 rel=0.84 kg=1.22 noi=1 tr=far
    pistol_saluki    | サルーキ U9      | サルーキ | gun_hnd.5 #3a5a72 #9aa3a0 | 8900  | 4 | 早撃ち大会の優勝者が残した一丁。制退器のおかげで銃口が跳ねない。音だけは人一倍大きい。 | cal=9mm mag=20 rpm=640 acc=1.15 ctl=1.6 han=1.3 dmg=1 rng=1 rel=0.9 noi=1.3 kg=0.98 eq=1.1 tr=snap
    pistol_wolfhound | ウルフハウンド W45 | ウルフ | gun_hnd.6 #4a3a30 #2f3638 | 9800  | 4 | 黒崎精機が海務局の将校に納めた大型拳銃。オオカミも倒すという触れ込みで、手の小さい者には握れない。 | cal=45 mag=11 rpm=350 acc=1.3 ctl=1.1 han=0.68 dmg=1.36 rng=1.35 rel=1.1 kg=1.5 noi=1.1 tr=shove
    @ cls=pistol fam=kwz
    pistol_amagaeru  | アマガエル E22   | アマA22 | gun_kwz.0 #4f6b42 #7f8a86 | 1400  | 1 | 手のひらに隠れる護身用。潮見の両替商が引き出しに入れていた。痛い、としか言わせられない。 | cal=22 mag=8 rpm=460 acc=0.95 ctl=1.25 han=1.45 dmg=0.82 rng=0.9 rel=0.96 noi=0.8 kg=0.3 eq=1.2 tr=light
    pistol_tsuchi    | ツチガエル D9    | ツチD9 | gun_kwz.1 #6b5a42 #4b4f4c | 1750  | 1 | 角を落とした小型の9mm。ポケットの砂やほこりをかんでも撃てるが、手首によくこたえる。 | cal=9mm mag=7 rpm=400 acc=0.82 ctl=0.64 han=1.3 dmg=1 rng=0.72 rel=1.3 kg=0.5 tr=near
    pistol_hiki      | ヒキガエル H45   | ヒキH45 | gun_kwz.3 #57503e #3b4040 | 3300  | 2 | 11.4mmを六発だけ詰めた、ずんぐりした銃。二発目からは腕力の勝負になる。 | cal=45 mag=6 rpm=300 acc=1 ctl=0.65 han=1.15 dmg=1.32 rng=0.88 rel=1.15 kg=0.74 noi=1.05 tr=near
    pistol_moriao    | モリアオ F9      | モリアオ | gun_kwz.5 #3f6b58 #3d4548 | 2900  | 2 | 渡し船の切符係に配られた薄型の拳銃。揺れる甲板でも落とさないよう、握りの下が伸びている。 | cal=9mm mag=9 rpm=410 acc=1.05 ctl=1.1 han=1.4 dmg=1 rng=0.88 rel=1 kg=0.48 mv=1 noi=0.95 tr=stride
    pistol_kajika    | カジカ Q22       | カジカ   | gun_kwz.2 #4c5a60 #6f7a78 | 5700  | 3 | 消音器を作り付けにした小型拳銃。沢のカエルの声より静かだといわれる。威力は期待しないこと。 | cal=22 mag=12 rpm=450 sup=1 noi=0.45 no=mz acc=1.6 ctl=1.5 han=1.2 dmg=0.94 rng=1.1 rel=1.25 kg=0.7 tr=hush
    pistol_tonosama  | トノサマ B9      | トノサマ | gun_kwz.4 #7c6a3c #a89a6a | 5400  | 3 | 網元の家に代々伝わった骨の握りの銃。古いが手入れはよく、引き金の切れは今の品より上。 | cal=9mm mag=10 rpm=440 acc=1.6 ctl=1 han=1.12 dmg=1.2 rng=1.2 rel=0.9 kg=0.64 noi=1 tr=first
    @ cls=pistol fam=rvl
    pistol_kusagame  | クサガメ N22     | クサガメ | gun_rvl.1 #7d5a38 #59625f | 1600  | 1 | 三ツ瀬銃砲店が農家に売った八連発。畑のカラスを追うための銃で、弾代の安さだけが自慢だ。 | cal=22 mag=8 rpm=270 acc=1.05 ctl=1.2 han=0.75 dmg=0.95 rng=1 rel=1.36 noi=0.82 kg=0.9 tr=thrift
    pistol_ishigame  | イシガメ C5      | イシガメ | gun_rvl.0 #3b3f3c #6f7976 | 2200  | 1 | 五連発の短い回転式。不発でも引けば次が出る。桟橋の集金人が好んで持ち歩いた。 | cal=357 mag=5 rpm=250 acc=0.72 ctl=0.72 han=1.1 dmg=1 rng=0.74 rel=1.3 kg=0.6 tr=shell
    pistol_suppon    | スッポン K45     | スッポン | gun_rvl.2 #5b3a28 #4b5357 | 3600  | 2 | 八角の銃身に11.4mm。かみついたら離さないという名のとおり、当たれば大男でも座り込む。 | cal=45 mag=6 rpm=250 acc=1.1 ctl=1.25 han=0.72 dmg=1.34 rng=0.95 rel=1.3 kg=1.15 noi=0.95 tr=slow
    pistol_akaumi    | アカウミガメ N6  | アカウミ | gun_rvl.3 #7a3f2f #8a9391 | 5900  | 3 | 海難救助隊の回転式。塩水に浸かっても一拭きで撃てる。六発のあとの装填には覚悟がいる。 | cal=357 mag=6 rpm=270 acc=1.15 ctl=1.1 han=0.72 dmg=1.1 rng=1.05 rel=1.36 kg=1.12 rl=0.85 noi=1 tr=trace
    pistol_taimai    | タイマイ E6      | タイマイ | gun_rvl.4 #9a6428 #b0a88c | 9600  | 4 | べっ甲細工の握りに金線の象眼。船主どうしの贈り物だった。飾りに見えて、造りは真剣そのもの。 | cal=357 mag=6 rpm=300 acc=1.3 ctl=1.15 han=1.05 dmg=1.2 rng=1 rel=1.1 kg=1.02 noi=1 tr=last
    pistol_osagame   | オサガメ V7      | オサガメ | gun_rvl.5 #2f3536 #aab2ae | 12400 | 5 | 黒崎精機の試作に終わった七連発。長い銃身が小銃なみの距離を取る。片手で構えた者を見たことがない。 | cal=357 mag=7 rpm=270 acc=1.5 ctl=1.15 han=0.66 dmg=1.36 rng=1.42 rel=1.1 kg=1.8 noi=1.15 tr=bore
    @ cls=pistol fam=gul
    pistol_ajisashi  | アジサシ Y22     | アジサシ | gun_gul.0 #8b8f82 #5d6668 | 1800  | 1 | 岬の学校の射撃部にあった競技銃。まっすぐ飛ぶが、弾の軽さは腕でごまかせない。 | cal=22 mag=12 rpm=380 acc=1.15 ctl=1 han=0.66 dmg=0.92 rng=1 rel=0.72 noi=0.8 kg=0.98 tr=first
    pistol_umineko   | ウミネコ N57     | ウミネコ | gun_gul.1 #4d5e66 #8f9995 | 3900  | 2 | 5.7mmの針のような弾を撃つ細い拳銃。よく鳴き、軽く跳ねる。肉には浅く、防具には深い。 | cal=57 mag=16 rpm=520 acc=1.1 ctl=1.2 han=1 dmg=0.76 rng=1.05 rel=0.84 noi=1.3 kg=0.66 tr=shred
    pistol_seguro    | セグロカモメ P57 | セグロ   | gun_gul.2 #3f474a #2d3336 | 5900  | 3 | 港湾警察の交代式で配られるはずだった新型。箱のまま沈み、引き上げられた。塩で動きが少し渋い。 | cal=57 mag=22 rpm=420 acc=1.15 ctl=1.1 han=0.92 dmg=0.98 rng=1 rel=0.76 kg=0.82 rl=1.2 noi=1 tr=topup
    pistol_mitsuyubi | ミツユビ B57     | ミツユビ | gun_gul.3 #b0aa98 #4a5356 | 6300  | 3 | 引き金一回で三発出る、変わり種の5.7mm。慣れないうちは三発目が空へ飛ぶ。 | cal=57 mag=18 burst=3 rpm=590 acc=0.86 ctl=0.62 han=1.2 dmg=1 rng=0.9 rel=1 kg=0.72 noi=1.1 tr=gash
    pistol_tozoku    | トウゾクカモメ X57 | トウゾク | gun_gul.4 #23292b #b08a48 | 9900 | 4 | 密輸頭が金色の銃身を特注した一丁。他人の獲物を横取りする鳥の名は、本人がつけたらしい。 | cal=57 mag=24 rpm=520 acc=1.25 ctl=1.2 han=0.95 dmg=1 rng=1.2 rel=0.8 noi=1.2 kg=1.06 tr=bore
  `),
  // ----- submachine guns -----
  ...table('weapon', `
    @ cls=smg fam=wsp auto=1
    smg_ashinaga   | アシナガ A9      | アシナガ   | gun_wsp.0 #3d4442 #566060 | 6600  | 1 | 鉄管を曲げて溶接しただけの短機関銃。港の町工場が三日で百丁作った。狙うより、ばらまく道具だ。 | cal=9mm mag=36 rpm=600 acc=.62 ctl=.95 han=1 dmg=.95 rng=.8 rel=1.1 kg=2.9 tr=thrift
    smg_mitsubachi | ミツバチ U9      | ミツバチ   | gun_wsp.1 #8a7440 #474e4d | 7600  | 1 | 倉庫の警備員が使った入門機。小さな握りで誰でも扱えるが、古い弾倉ばねがよくへたる。 | cal=9mm mag=25 rpm=720 acc=.95 ctl=1.45 han=1.2 dmg=.78 rng=.85 rel=.74 kg=2.3 tr=first
    smg_kibachi    | キバチ W9        | キバチ    | gun_wsp.4 #7d5230 #424a4b | 9200  | 2 | 木の銃床がついた古い型。重くて長い分だけ反動は素直。虫食い穴は名前とは関係ない。 | cal=9mm mag=32 rpm=500 acc=1.25 ctl=1.2 han=.66 dmg=1.02 rng=1.35 rel=.82 kg=4 tr=rest
    smg_tsuchi     | ツチバチ D45     | ツチバチ   | gun_wsp.2 #57503f #60625a | 9900  | 2 | 11.4mmをゆっくり刻む角ばった銃。泥の岸壁を引きずっても詰まらない。遠くの相手には届かない。 | cal=45 mag=25 rpm=450 acc=.88 ctl=1 han=.92 dmg=1.25 rng=.7 rel=1.45 kg=3.4 tr=sure
    smg_kumabachi  | クマバチ K45     | クマバチ   | gun_wsp.3 #2f3335 #4d4a3c | 11600 | 2 | 円い弾倉に四十五発。羽音の低い大きな蜂で、持って走ると腰が痛くなる。 | cal=45 mag=45 rpm=550 acc=.82 ctl=1.2 han=.66 dmg=1 rng=.9 rel=.95 kg=4.4 tr=pin noi=.9
    smg_jigabachi  | ジガバチ J9      | ジガバチ   | gun_wsp.5 #4f5f62 #363d3f | 14600 | 3 | 銃身を伸ばした見張り用の型。9mmにしては遠くを刺すが、物陰で振り回すには長い。 | cal=9mm mag=28 rpm=600 acc=1.6 ctl=1.1 han=.7 dmg=1 rng=1.45 rel=.9 kg=3.4 4x2 tr=far
    smg_bekko      | ベッコウ B9      | ベッコウ   | gun_wsp.6 #a0692f #353c3e | 16200 | 3 | 速い回転を制退器で押さえ込んだ改造機。べっ甲色の樹脂は、汐路製作所の売れ残りだそうだ。 | cal=9mm mag=38 rpm=1290 acc=1.1 ctl=1.5 han=1.1 dmg=1.08 rng=.92 rel=.76 noi=1.25 kg=2.8 tr=spin
    smg_suzume     | スズメバチ S45   | スズメバチ  | gun_wsp.7 #c08a34 #2c3234 | 21500 | 4 | 霧浜工廠の突入隊用。二本つないだ弾倉で息切れを隠す。巣をつつくなら、これを持つ側でいたい。 | cal=45 mag=30 rpm=860 acc=1.1 ctl=1.45 han=1.2 dmg=1.06 rng=.9 rel=1.04 noi=1.15 kg=3.2 tr=topup eq=1.1 rl=1.25
    @ cls=smg fam=trn auto=1 sup=1 noi=0.5
    smg_hime       | ヒメウミツバメ D9 | ヒメツバメ  | gun_trn.1 #54646a #474f50 | 10800 | 2 | 夜釣り船に見せかけた巡視艇の備品。小さく静かで、弾倉も小さい。 | cal=9mm mag=16 rpm=640 acc=1 ctl=1.1 han=1.25 dmg=1.02 rng=1 rel=1.04 kg=1.7 tr=topup rl=1.3 noi=.5
    smg_koshijiro  | コシジロ C45     | コシジロ   | gun_trn.0 #5b6562 #3a4243 | 15200 | 3 | もともと音より遅い11.4mmを消音器に通した銃。聞こえるのは遊底の金属音くらいだ。 | cal=45 mag=20 rpm=450 acc=1.15 ctl=1 han=.82 dmg=1.32 rng=1.15 rel=1.2 kg=3.3 tr=ambush noi=.45
    smg_kurotsuba  | クロウミツバメ X9 | クロツバメ  | gun_trn.2 #262c2e #1f2527 | 16800 | 3 | つや消しの黒で塗り込めた潜入用。照準器の光まで外から見えない。手入れを怠ると消音器が目詰まりする。 | cal=9mm mag=26 rpm=700 acc=1.5 ctl=1.2 han=1.1 dmg=1.38 rng=1.35 rel=.68 kg=2.7 tr=first noi=.5
    smg_anadori    | アナドリ A76     | アナドリ   | gun_trn.3 #4b5540 #3b4244 | 23800 | 4 | 7.62mm短を撃つ消音銃。侮れない重さの弾が、せき払いほどの音で出る。肩への返りは、せき払いでは済まない。 | cal=762s mag=20 rpm=450 acc=1.15 ctl=.68 han=.82 dmg=1.18 rng=1.25 rel=.93 kg=3.8 tr=shove rl=.9 noi=.5
    smg_shirohara  | シロハラ N9      | シロハラ   | gun_trn.4 #a5a698 #495255 | 28500 | 5 | 黒崎精機が十二丁だけ組んだ特別品。通し番号の七番だけ行方が知れない。軽い弾しか使えないのが惜しい。 | cal=9mm mag=32 rpm=940 acc=1.6 ctl=1.5 han=1.25 dmg=1.02 rng=1.25 rel=1.2 kg=2.4 tr=stride mv=1.2 noi=.45
    @ cls=smg fam=tob auto=1
    smg_iwashi     | イワシ I9        | イワシ    | gun_tob.0 #4a5557 #7b8683 | 6700  | 1 | 銃床を省いた安物。群れで持たせるための銃で、一丁では心もとない。 | cal=9mm mag=22 rpm=900 acc=.66 ctl=.65 han=1.45 dmg=.85 rng=.74 rel=1.1 kg=1.5 tr=light
    smg_kibinago   | キビナゴ Q9      | キビナゴ   | gun_tob.1 #5b7078 #465053 | 7900  | 1 | 配達員のかばんに収まる折りたたみ銃。小骨のような部品が多く、分解したら戻すのに苦労する。 | cal=9mm mag=20 rpm=1120 acc=.8 ctl=.85 han=1.15 dmg=.82 rng=.78 rel=.88 kg=1.6 tr=snap eq=1.4 rl=.75
    smg_sayori     | サヨリ Y57       | サヨリ    | gun_tob.2 #7f8f8a #5c6766 | 10400 | 2 | 細長い銃口から5.7mm。静かな海面のように反動が平らだが、撃たれた相手も気づかず走ってくる。 | cal=57 mag=28 rpm=680 acc=1.25 ctl=1.6 han=1.08 dmg=.74 rng=1.2 rel=.7 kg=2 tr=gash
    smg_kamasu     | カマス Z9        | カマス    | gun_tob.3 #3f5a5e #394143 | 11800 | 2 | 操舵室の壁に掛けてあった船員用。口の大きな消炎器が目印で、狭い場所でもよく回る。 | cal=9mm mag=30 rpm=1000 acc=.85 ctl=.95 han=1.25 dmg=.94 rng=.8 rel=1.07 kg=2.3 tr=gash mv=1.15 noi=1.05
    smg_sanma      | サンマ V9        | サンマ    | gun_tob.4 #39505f #8b9594 | 14900 | 3 | 細い放熱筒が秋刀魚の背に似ている。汐路製作所の職人が、秋になると仕上げたという。連射は控えめ。 | cal=9mm mag=42 rpm=640 acc=1.35 ctl=1.15 han=.95 dmg=1.04 rng=1.12 rel=.72 kg=2.8 tr=groove
    smg_hamatobi   | ハマトビ H57     | ハマトビ   | gun_tob.5 #4f6d70 #3b4547 | 16800 | 3 | 弾倉を上に寝かせた5.7mm。五十発が一度に収まるが、詰め直しは一発ずつ、気の長い仕事だ。 | cal=57 mag=50 rpm=950 acc=1 ctl=1.3 han=.88 dmg=.92 rng=1.12 rel=1.1 kg=3 tr=shell rl=.7
    smg_datsu      | ダツ Z57         | ダツ     | gun_tob.6 #c2b48c #2f3739 | 22500 | 4 | 灯りに向かって突き刺さる魚の名。港湾警察の特別班が使い、班ごと霧に消えた。撃つと音で居場所が知れる。 | cal=57 mag=36 rpm=1250 acc=1.3 ctl=1.35 han=1.2 dmg=.9 rng=1.15 rel=.92 noi=1.3 kg=2.4 tr=shred
  `),
  // ----- shotguns -----
  ...table('weapon', `
    @ cls=shotgun fam=mul
    sg_roba       | ロバ D1          | ロバ     | gun_mul.0 #7a5233 #5f6864 | 3500  | 1 | 一発ずつ込める中折れ式。納屋の鍵がわりに置かれていた。壊れるところがないのが取り柄だ。 | cal=12g mag=1 rpm=45 acc=1.2 ctl=0.7 han=0.85 dmg=1.02 rng=1 rel=1.45 kg=2.7 no=mag rl=1.4 tr=last
    sg_yagi       | ヤギ D20         | ヤギ     | gun_mul.1 #8f6a40 #7e8680 | 4300  | 1 | 二本の銃身を横に並べた畑の番人。軽くて肩に優しく、二発撃てば黙る。革ひもは持ち主の手作り。 | cal=20g mag=2 rpm=170 acc=1 ctl=1.4 han=1.05 dmg=1.04 rng=0.9 rel=1.05 kg=2.3 no=mag rl=1.4 noi=0.9 tr=steady
    sg_rama       | ラマ P20         | ラマ     | gun_mul.4 #4d5b4a #454d4e | 4700  | 1 | 樹脂の銃床をつけた20ゲージのポンプ式。汐路製作所の通信販売で、説明書だけは立派だった。 | cal=20g mag=7 rpm=72 acc=0.95 ctl=1.1 han=1.1 dmg=0.9 rng=0.88 rel=0.85 kg=2.8 noi=1 tr=shell
    sg_dosanko    | ドサンコ E12     | ドサンコ   | gun_mul.3 #6a4a30 #4c5455 | 5200  | 1 | 雪の道でも荷を引く馬の名。寒さに強い鋼と厚い木で、とにかく重い。 | cal=12g mag=5 rpm=52 acc=0.92 ctl=1.1 han=0.66 dmg=1.15 rng=1.05 rel=1.4 kg=4.1 tr=sure
    sg_yaku       | ヤク R12         | ヤク     | gun_mul.5 #5e4330 #59605e | 6200  | 2 | 銃身も銃床も切り詰めた二連。上着に隠れ、戸口でだけ強い。撃ったあと手首を確かめること。 | cal=12g mag=2 rpm=330 acc=0.62 ctl=0.6 han=1.45 dmg=1.28 rng=0.68 rel=1.1 kg=1.8 3x2 no=mag noi=1.15 tr=near
    sg_kisouma    | キソウマ U12     | キソウマ   | gun_mul.2 #8a5a35 #8f938a | 7400  | 2 | 三ツ瀬銃砲店の上下二連。山鳥の彫りは先代の手による。遠くの一羽を、二発で決める銃だ。 | cal=12g mag=2 rpm=170 acc=1.45 ctl=0.8 han=0.72 dmg=1.02 rng=1.4 rel=0.75 kg=3.4 no=mag noi=1 tr=far
    sg_tonakai    | トナカイ L12     | トナカイ   | gun_mul.6 #4a4f45 #3c4446 | 10200 | 3 | 長い弾倉に八発、横腹にも予備を差せる。検問所で一晩立つ者の銃。長くて曲がり角には向かない。 | cal=12g mag=8 rpm=64 acc=1.15 ctl=1.18 han=0.7 dmg=1.17 rng=1.15 rel=1.15 kg=4.1 rl=1.2 tr=topup
    sg_rakuda     | ラクダ F20       | ラクダ    | gun_mul.7 #aa8a58 #4a5152 | 11400 | 3 | 銃床を畳める20ゲージ。車の座席の下に入る。こぶのような制退器が、軽い体の跳ねを抑える。 | cal=20g mag=6 rpm=100 acc=1.12 ctl=1.4 han=1.45 dmg=1.12 rng=1 rel=1 kg=2.4 eq=1.2 tr=snap
    sg_suigyu     | スイギュウ B12   | スイギュウ  | gun_mul.8 #353b3a #2b3133 | 17000 | 4 | 霧浜工廠が暴徒鎮圧に採用した重いポンプ式。泥水から引き上げてそのまま撃てる。走るには向かない。 | cal=12g mag=10 rpm=90 acc=1.2 ctl=1.45 han=0.7 dmg=1.22 rng=1.05 rel=1.4 kg=4.8 tr=shove
    @ cls=shotgun fam=cor
    sg_himeu      | ヒメウ H20       | ヒメウ    | gun_cor.0 #80593a #535c5c | 5900  | 1 | 小柄な20ゲージの半自動。湿地の猟師が使い込み、銃床の角が丸くなっている。湿気た弾で詰まりやすい。 | cal=20g mag=6 rpm=290 acc=0.96 ctl=1.05 han=1.08 dmg=0.88 rng=0.92 rel=0.7 kg=2.8 noi=0.86 tr=hush
    sg_kawau      | カワウ V12       | カワウ    | gun_cor.1 #40494a #333a3c | 9300  | 2 | 倉庫街の夜警が使った半自動。黒いばかりで愛想はないが、五発が途切れず出る。 | cal=12g mag=5 rpm=280 acc=1 ctl=0.92 han=0.88 dmg=1.05 rng=0.96 rel=1.28 kg=3.5 noi=0.84 tr=hush
    sg_abi        | アビ A20         | アビ     | gun_cor.2 #5d6f74 #3e4648 | 9600 | 2 | 弾倉を差し替えて使う20ゲージ。深く潜る鳥のように、十発撃つまで息が続く。 | cal=20g mag=10 rpm=290 acc=0.92 ctl=1.15 han=1.1 dmg=0.9 rng=0.9 rel=0.95 kg=3 rl=1.3 noi=1 tr=topup
    sg_katsuo     | カツオドリ C12   | カツオドリ  | gun_cor.3 #596043 #4b5354 | 16200 | 3 | 臨検班が船倉に飛び込むときの一丁。箱型弾倉に八発。重心が前にあり、腕がすぐ疲れる。 | cal=12g mag=8 rpm=250 acc=1.05 ctl=1.15 han=0.85 dmg=1.05 rng=1.1 rel=1.05 kg=4.5 rl=1.4 eq=0.75 mv=0.8 tr=bore
    sg_umigara    | ウミガラス G12   | ウミガラス  | gun_cor.4 #2c3233 #59625f | 17400 | 3 | 前後を詰めた黒い半自動。回転が速く、離れるほど粒が散る。扉の前に立つ役の銃だ。 | cal=12g mag=10 rpm=330 acc=0.8 ctl=1.15 han=1.3 dmg=1.12 rng=0.74 rel=1.15 kg=3.3 noi=1.1 rl=1.15 tr=near
    sg_pelican    | ペリカン D12     | ペリカン   | gun_cor.5 #6b6f62 #3f4749 | 24500 | 4 | 円筒弾倉に二十発を抱えた自動散弾銃。のど袋が空になるまで止まらない。運ぶ者には気の毒な重さ。 | cal=12g mag=20 rpm=220 auto=1 acc=0.9 ctl=1.3 han=0.65 dmg=1.12 rng=0.95 rel=1.15 kg=6.2 5x2 noi=1.15 tr=spin
    sg_etopirika  | エトピリカ E20   | エトピリカ  | gun_cor.6 #b5522f #2f3638 | 32500 | 5 | 北の島の警備隊だけが持っていた自動の20ゲージ。だいだい色の樹脂は雪原で見失わないため。隠れるには派手だ。 | cal=20g mag=16 rpm=330 auto=1 acc=1.35 ctl=1.5 han=1.4 dmg=0.98 rng=1.05 rel=1.15 noi=1.3 kg=3.1 tr=pin
  `),
  // ----- rifles -----
  ...table('weapon', `
    @ cls=rifle fam=kes auto=1
    ar_chougen   | チョウゲンボウ K56 | チョウゲン  | gun_kes.0 #4b5350 #59615f | 10600 | 1 | 予備役の倉庫に積まれていた旧式。持ち手つきの照準器が時代を語る。部品はまだ探せば出る。 | cal=556 mag=20 rpm=600 acc=0.95 ctl=1 han=0.95 dmg=0.94 rng=1.05 rel=0.95 kg=3.4 tr=topup rl=1.4 noi=1
    ar_tsumi     | ツミ S56         | ツミ     | gun_kes.1 #3b4143 #464e4f | 11900 | 1 | 装甲車の乗員に渡された短い小銃。取り回しは良いが、炎と音ばかりが大きい。 | cal=556 mag=30 rpm=900 acc=0.66 ctl=0.66 han=1.35 dmg=0.84 rng=0.65 rel=1 noi=1.3 kg=2.9 tr=pin rl=0.95
    ar_chigo     | チゴハヤブサ C56 | チゴハヤブサ | gun_kes.2 #6d6552 #414a4c | 14600 | 2 | 前床を肉抜きした小銃。沿岸警備の若手に人気があった。軽いので連射は暴れる。 | cal=556 mag=30 rpm=820 acc=0.92 ctl=0.66 han=1.4 dmg=0.94 rng=0.95 rel=0.95 kg=2.5 tr=light noi=1
    ar_sashiba   | サシバ B56       | サシバ    | gun_kes.3 #7b5f45 #5a6260 | 15800 | 2 | 三発ずつ区切って撃つ小銃。無駄撃ちを嫌った補給部の注文だという。引き金を引きっぱなしにする癖は直る。 | cal=556 mag=24 rpm=680 auto=0 burst=3 acc=1.05 ctl=1.3 han=0.85 dmg=1.32 rng=1.1 rel=0.9 kg=3.4 tr=thrift noi=1
    ar_haitaka   | ハイタカ H56     | ハイタカ   | gun_kes.4 #575f56 #353c3e | 17800 | 2 | 屋内用に銃身を切り、前に握りを足した型。黒崎の甲板下でよく見かける。外では射程が足りない。 | cal=556 mag=30 rpm=880 acc=0.92 ctl=1.2 han=1.4 dmg=1.04 rng=0.7 rel=1 kg=2.9 tr=snap noi=1.15
    ar_hayabusa  | ハヤブサ F56     | ハヤブサ   | gun_kes.6 #42585f #2f3638 | 25500 | 3 | 霧浜工廠の現用小銃。封鎖線の部隊が肩にかけていた。よくできているが、砂にだけは弱い。 | cal=556 mag=30 rpm=740 acc=1.2 ctl=1.2 han=1.15 dmg=1.14 rng=1.1 rel=0.68 kg=3.2 tr=trace noi=1
    ar_nosuri    | ノスリ N68       | ノスリ    | gun_kes.5 #8b7a55 #3f474a | 27800 | 3 | 口径を上げた強化型。一発の重さで中距離を押さえる。弾は高く、弾倉は浅い。 | cal=68 mag=16 rpm=560 acc=1.25 ctl=0.85 han=0.9 dmg=1.3 rng=1.2 rel=1 kg=3.9 tr=shove noi=1.1
    ar_akaashi   | アカアシ L56     | アカアシ   | gun_kes.7 #8f4a30 #6c7573 | 37500 | 4 | 射撃競技の選手団が置いていった長銃身。赤い銃床に大会の焼き印。素早い動きにはついてこない。 | cal=556 mag=20 rpm=560 acc=1.6 ctl=1.5 han=0.85 dmg=1.36 rng=1.4 rel=0.9 kg=4.3 tr=rest mv=0.7 noi=1
    ar_shirohaya | シロハヤブサ W68 | シロハヤブサ | gun_kes.8 #c3c2b4 #59646a | 52000 | 5 | 北方派遣隊のために組まれた白い小銃。消音器を通した重い弾が、雪の向こうから音もなく届く。 | cal=68 mag=22 rpm=600 sup=1 noi=0.5 acc=1.6 ctl=1.3 han=0.8 dmg=1.22 rng=1.42 rel=1.1 no=mz kg=4.5 tr=far
    @ cls=rifle fam=kum auto=1
    ar_tobi      | トビ K76         | トビ     | gun_kum.0 #7c4f2e #454c4c | 10500 | 1 | 木と鉄だけで作られた頑固な小銃。海に落としても振れば撃てる。狙いの甘さは近づいて補う。 | cal=762s mag=30 rpm=540 acc=0.62 ctl=0.72 han=0.92 dmg=1 rng=0.72 rel=1.39 kg=4 tr=near noi=1.1
    ar_chuhi     | チュウヒ V54     | チュウヒ   | gun_kum.1 #4d4438 #50585a | 11600 | 1 | 細い鉄線の銃床を畳める、降下部隊の払い下げ。弾は軽くて扱いやすいが、銃身が薄い。 | cal=545 mag=30 rpm=620 acc=0.78 ctl=1.3 han=1.15 dmg=0.85 rng=0.84 rel=0.95 kg=2.7 tr=light noi=1
    ar_hachikuma | ハチクマ H54     | ハチクマ   | gun_kum.2 #5a5e3e #474e4a | 15100 | 2 | 森林保護官に配られた小銃。蜂の巣を襲うタカの名で、細かい連射を得意とする。止める力は弱い。 | cal=545 mag=45 rpm=860 acc=0.95 ctl=1.5 han=0.92 dmg=0.76 rng=0.92 rel=1.05 kg=3.6 tr=gash noi=0.95
    ar_misago    | ミサゴ U76       | ミサゴ    | gun_kum.3 #446069 #3d4648 | 17300 | 2 | 海辺のタカの名をもらった船上型。塩に強い塗りの下は昔ながらの造り。波間の的には照準器が助けになる。 | cal=762s mag=30 rpm=500 acc=1.1 ctl=0.85 han=1 dmg=1 rng=1.08 rel=1.35 kg=3.7 tr=trace noi=1.05
    ar_otaka     | オオタカ G54     | オオタカ   | gun_kum.4 #3d443c #2f3536 | 24200 | 3 | 黒崎精機が古い機関部を今風に仕立て直した。前の握りで低く構えられる。直すには専用の工具がいる。 | cal=545 mag=40 rpm=900 acc=1.25 ctl=1.35 han=1.1 dmg=0.9 rng=1.1 rel=0.72 kg=3.5 tr=rest noi=1
    ar_inuwashi  | イヌワシ E76     | イヌワシ   | gun_kum.5 #6b4a32 #333a3b | 27200 | 3 | 大きな円筒弾倉をつけた支援型。山の部隊が尾根を押さえるのに使った。担いで登った者は無口になる。 | cal=762s mag=50 rpm=640 acc=0.9 ctl=1.25 han=0.65 dmg=1.02 rng=1.1 rel=1.2 kg=5.2 tr=pin mv=0.85 noi=1.15
    ar_kanmuri   | カンムリワシ C54 | カンムリワシ | gun_kum.6 #8d8a6c #39474c | 31500 | 3 | 南の離島で見つかった改良型。長い銃身と軽い前床で、まっすぐ飛ぶ細い弾をよく生かす。湿気でさびやすい。 | cal=545 mag=30 rpm=600 acc=1.6 ctl=1.25 han=1.1 dmg=1.05 rng=1.42 rel=0.66 kg=3.2 tr=far noi=0.9
    ar_owashi    | オオワシ X76     | オオワシ   | gun_kum.7 #23292a #4c5144 | 42500 | 4 | 流氷の海で働く隊の特注。弾倉を二つ束ね、消音器を固定してある。翼を広げたように幅をとる。 | cal=762s mag=30 rpm=620 sup=1 noi=0.52 no=mz acc=1.3 ctl=1.2 han=0.75 dmg=1.2 rng=0.95 rel=1.2 kg=4.9 tr=topup rl=1.4
    @ cls=rifle fam=vul
    ar_karakara  | カラカラ C76     | カラカラ   | gun_vul.0 #8a5c38 #4a5152 | 12800 | 1 | 長い木の銃床をつけた儀礼銃。式典で空砲を撃つのが仕事で、実戦の跡は少ない。取り回しは悪い。 | cal=762 mag=10 rpm=360 acc=1.3 ctl=0.86 han=0.65 dmg=1.03 rng=1.2 rel=1.1 kg=4.4 tr=shell noi=1.1
    ar_himecon   | ヒメコンドル H68 | ヒメコンドル | gun_vul.1 #5f5a48 #434b4c | 18200 | 2 | 重い弾を撃つ短い戦闘小銃。橋の検問に立つ分隊が持っていた。短い分、肩への当たりはきつい。 | cal=68 mag=20 rpm=560 auto=1 acc=0.92 ctl=0.62 han=1.2 dmg=1.15 rng=0.74 rel=1.05 kg=3.7 tr=slow noi=1.2
    ar_shiroeri  | シロエリ S76     | シロエリ   | gun_vul.2 #6e7466 #6d7672 | 20200 | 2 | 首の白い帯は、試し塗りが残ったもの。造りはまじめだが、連射すると天井を撃つ。 | cal=762 mag=20 rpm=520 auto=1 acc=1.05 ctl=0.6 han=0.8 dmg=1.12 rng=1.1 rel=1.25 kg=4.6 tr=shove noi=1.15
    ar_kurohage  | クロハゲワシ G76 | クロハゲワシ | gun_vul.3 #2b3031 #3f4646 | 29500 | 3 | 二脚と厚い銃身で伏せて使う重い小銃。撃ち続けても狙いが流れない。歩きながらでは半分も当たらない。 | cal=762 mag=30 rpm=520 auto=1 acc=1.1 ctl=1.45 han=0.65 dmg=1 rng=1.2 rel=1.05 kg=5.9 5x2 tr=rest mv=0.7 noi=1.1
    ar_higewashi | ヒゲワシ J68     | ヒゲワシ   | gun_vul.4 #a08a5e #454e50 | 32500 | 3 | 骨まで割って食べる鳥にちなむ。遮蔽の裏にいる相手を狙うための一丁。砂ぼこりには神経質だ。 | cal=68 mag=20 rpm=560 auto=1 acc=1.35 ctl=1 han=0.85 dmg=1.1 rng=1.18 rel=0.66 kg=4.4 5x2 tr=bore noi=1.1
    ar_condor    | コンドル A76     | コンドル   | gun_vul.5 #4b4a3e #2a3032 | 45500 | 4 | 山越えの護衛隊が使った、重い小銃の完成形。大きな翼に見合う風を必要とし、力のない者は振られる。 | cal=762 mag=26 rpm=480 auto=1 acc=1.35 ctl=0.72 han=0.65 dmg=1.2 rng=1.35 rel=1.3 kg=5.4 5x2 tr=bore noi=1.25
    @ cls=rifle fam=yad auto=1
    ar_isoyoko   | イソヨコバサミ Y56 | イソヨコ   | gun_yad.0 #5d6b52 #4a5253 | 11400 | 1 | 機関部を銃床に押し込んだ短い小銃の初期型。引き金が重く、耳のすぐ横で鳴る。 | cal=556 mag=25 rpm=650 acc=0.72 ctl=0.85 han=1 dmg=0.92 rng=1.05 rel=0.8 kg=3.7 tr=groove noi=1.25
    ar_honyado   | ホンヤドカリ H54 | ホンヤドカリ | gun_yad.1 #7a6048 #51595a | 14400 | 2 | 甲板員の寝棚に収まる長さで、銃身は普通の小銃と変わらない。装填は身をよじって行う。 | cal=545 mag=30 rpm=600 acc=0.98 ctl=1.1 han=0.95 dmg=0.93 rng=1.15 rel=1 kg=3.4 tr=hush rl=0.8 noi=0.9
    ar_koshiori  | コシオリ C54     | コシオリ   | gun_yad.3 #46626a #3a4244 | 15600 | 2 | 腰を折った海老のような形。港の作業艇で使われ、狭い機関室でよく働く。遠くを狙うには短い。 | cal=545 mag=30 rpm=920 acc=0.8 ctl=1 han=1.35 dmg=0.88 rng=0.7 rel=1 kg=2.9 tr=near noi=1.05
    ar_okayado   | オカヤドカリ L56 | オカヤドカリ | gun_yad.2 #9a8a64 #59605a | 16900 | 2 | 陸に上がった警備隊の制式。平らな胴が土のう代わりになると古参は言う。弾倉の交換は遅い。 | cal=556 mag=36 rpm=620 acc=0.95 ctl=1 han=0.9 dmg=0.97 rng=0.95 rel=1.4 kg=4.1 tr=rest rl=0.85 noi=1.05
    ar_oniyado   | オニヤドカリ O56 | オニヤドカリ | gun_yad.5 #7c3b2c #333a3b | 26500 | 3 | 弾倉二本と前握りで固めた突入用。赤い殻は所属部隊の色だったらしい。荷物としては丸くて持ちにくい。 | cal=556 mag=36 rpm=930 acc=1.1 ctl=1.3 han=1 dmg=0.98 rng=0.85 rel=1 kg=4.2 tr=topup rl=1.3 noi=1.15
    ar_hanasaki  | ハナサキ N68     | ハナサキ   | gun_yad.4 #a4523a #475052 | 28600 | 3 | とげのあるカニの名どおり、硬いものを割る。短いのに射程が落ちない。反動はまっすぐ頬に来る。 | cal=68 mag=20 rpm=640 acc=1 ctl=0.66 han=0.95 dmg=1.18 rng=1.35 rel=1.05 kg=3.9 tr=shred noi=1.2
    ar_yashi     | ヤシガニ G68     | ヤシガニ   | gun_yad.6 #3b4664 #2b3134 | 46500 | 4 | 夜に木を登る大ガニの名。消音器を胴に抱え込み、全長は短機関銃と変わらない。数が出回っていない。 | cal=68 mag=20 rpm=720 sup=1 noi=0.5 no=mz acc=1.15 ctl=1.2 han=1.3 dmg=1.12 rng=0.82 rel=0.85 kg=3.7 tr=ambush
  `),
  // ----- marksman rifles, sniper rifles, light machine guns -----
  ...table('weapon', `
    @ cls=dmr fam=she 4x2
    dmr_hashiboso | ハシボソ N56     | ハシボソ   | gun_she.0 #8a6844 #525b5b | 18300 | 1 | 三ツ瀬銃砲店の猟銃に弾倉をつけた品。鹿よけの柵を見回る老人の銃だった。連射すると狙いが戻らない。 | cal=556 mag=10 rpm=220 acc=1.3 ctl=0.6 han=1 dmg=1.05 rng=0.92 rel=1.05 kg=3.4 tr=first
    dmr_furuma    | フルマカモメ F56 | フルマカモメ | gun_she.1 #566669 #3e4648 | 25500 | 2 | 灯台の見張りが持った軽い精密銃。油を吐く海鳥の名は、いつも油じみていたから。 | cal=556 mag=20 rpm=420 acc=0.92 ctl=1.3 han=1.2 dmg=0.83 rng=0.86 rel=1 kg=3.6 tr=hush noi=0.88
    dmr_oomizu    | オオミズナギ S68 | オオミズナギ | gun_she.2 #7a8278 #3b4447 | 36500 | 3 | 風に乗って長く飛ぶ鳥のように、6.8mmの弾道が落ちない。汐路製作所の輸出見本で、替えの部品がない。 | cal=68 mag=12 rpm=270 acc=1.5 ctl=1.25 han=0.96 dmg=1.08 rng=1.45 rel=0.66 kg=4.2 tr=bore
    dmr_ahodori   | アホウドリ A68   | アホウドリ  | gun_she.3 #b8b7a4 #2f3739 | 53500 | 4 | 翼の長い海鳥の名をもつ6.8mm。いったん構えれば風を選ばない。走りながらでは本当に当たらない。 | cal=68 mag=15 rpm=350 acc=1.4 ctl=1.4 han=0.7 dmg=1.25 rng=1.38 rel=0.96 kg=5 5x2 tr=rest mv=0.7
    @ cls=dmr fam=her
    dmr_sasagoi   | ササゴイ G56     | ササゴイ   | gun_her.0 #6f4b30 #3f4748 | 19600 | 1 | 疑似餌で魚を釣る小さなサギの名。川べりの密猟者が使った木製の銃で、弾倉は浅い。 | cal=556 mag=6 rpm=210 acc=1.15 ctl=0.9 han=0.88 dmg=1.1 rng=0.88 rel=0.86 kg=4 tr=ambush noi=0.82
    dmr_goisagi   | ゴイサギ N76     | ゴイサギ   | gun_her.1 #39424a #4c5558 | 29000 | 2 | 夜に鳴く鳥の銃。暗所用の太い眼鏡を載せ、灯りの消えた埠頭を見張っていた。眼鏡の分だけ重い。 | cal=762 mag=10 rpm=175 acc=1.1 ctl=0.96 han=0.66 dmg=1 rng=1.06 rel=1.1 kg=5.8 nv=24 tr=ambush noi=0.92
    dmr_aosagi    | アオサギ B68     | アオサギ   | gun_her.2 #587184 #454e52 | 31500 | 2 | じっと待って一突きにする鳥。6.8mmで反動が軽く、二発目が早い。細い造りで乱暴な扱いを嫌う。 | cal=68 mag=14 rpm=400 acc=1.08 ctl=1.6 han=1.04 dmg=0.88 rng=1 rel=0.7 kg=4.4 tr=first
    dmr_kounotori | コウノトリ S86   | コウノトリ  | gun_her.3 #55594d #343b3c | 42500 | 3 | 8.6mmを半自動で送る大物。運んでくるのは赤ん坊ではない。五発しか入らず、二脚なしでは話にならない。 | cal=86 mag=5 rpm=115 acc=1.15 ctl=0.85 han=0.68 dmg=1.21 rng=1.38 rel=1.04 kg=8 6x2 tr=rest mv=0.8
    dmr_tancho    | タンチョウ T76   | タンチョウ  | gun_her.4 #c9c7ba #3a4245 | 70500 | 5 | 黒崎精機の最上位。白い銃床に朱の封印が一つ。千の試し撃ちに通った銃だけが世に出た。長くて重い。 | cal=762 mag=12 rpm=240 acc=1.6 ctl=1.3 han=0.66 dmg=1.36 rng=1.4 rel=1.25 kg=6.3 6x2 tr=first
    @ cls=sniper fam=owl
    sr_konoha     | コノハズク K56   | コノハズク  | gun_owl.0 #7b5c3e #6e7775 | 16200 | 1 | 5.56mmの軽い手動式。害鳥駆除の組合が貸し出していた。狙いは確かでも、一発で倒れる相手は少ない。 | cal=556 mag=5 rpm=74 acc=1.12 ctl=1.4 han=1.35 dmg=0.78 rng=0.7 rel=1 noi=0.8 kg=2.9 4x2 tr=thrift
    sr_aoba       | アオバズク S76   | アオバズク  | gun_owl.1 #4a5a48 #3f4748 | 20500 | 1 | 7.62mm短に太い消音器。青葉の頃に夜の倉庫番が使った。静かな分、距離は諦めること。 | cal=762s mag=5 rpm=48 sup=1 noi=0.45 no=mz acc=0.92 ctl=1.37 han=1 dmg=0.98 rng=0.66 rel=1 kg=4.6 tr=ambush
    sr_torafu     | トラフズク T76   | トラフズク  | gun_owl.2 #9a6a38 #5c6564 | 30500 | 2 | 虎斑の木目が美しい三ツ瀬の猟銃。革帯は何度も継がれている。五発込めの、急がない銃だ。 | cal=762 mag=5 rpm=36 acc=1.15 ctl=0.92 han=0.92 dmg=1.15 rng=1.08 rel=1 kg=4.5 tr=gash
    sr_mimizuku   | ミミズク Z76     | ミミズク   | gun_owl.3 #56604a #434b4c | 47000 | 3 | 工廠の狙撃手教育に使われた制式銃。生徒の刻んだ日付が銃床に並ぶ。遊底の動きは重い。 | cal=762 mag=10 rpm=34 acc=1.4 ctl=1.3 han=0.76 dmg=1.2 rng=1.2 rel=1.2 kg=5.6 tr=steady
    sr_shirofuku  | シロフクロウ W86 | シロフクロウ | gun_owl.4 #c8c7bb #4a5356 | 77000 | 4 | 雪原色の8.6mm。海を挟んだ岬から岬へ届いたという記録がある。置き場所と、弾代に困る。 | cal=86 mag=5 rpm=36 acc=1.5 ctl=1.1 han=0.68 dmg=1.15 rng=1.45 rel=1 kg=7 6x2 tr=far
    sr_shimafuku  | シマフクロウ X86 | シマフクロウ | gun_owl.5 #5a4a36 #23292b | 112000 | 5 | 魚を獲る大きなフクロウの名。黒崎精機が十年かけて五丁だけ削り出した。引き金が軽すぎて、素人には危ない。 | cal=86 mag=7 rpm=64 acc=1.6 ctl=1.35 han=0.9 dmg=1.36 rng=1.45 rel=0.75 kg=7.1 6x2 tr=snap
    @ cls=sniper fam=orc 6x2
    sr_makko      | マッコウ P127    | マッコウ   | gun_orc.0 #4b565a #394143 | 86000 | 4 | 12.7mmを五発抱えた鉄の塊。停泊中の船の機関を止めるために作られた。担ぐと走れない。 | cal=127 mag=5 rpm=30 acc=0.84 ctl=1.1 han=0.68 dmg=1.3 rng=1.35 rel=1.35 noi=1.24 kg=16 tr=bore
    sr_shachi     | シャチ O127      | シャチ    | gun_orc.1 #1f2527 #c4c4b8 | 124000 | 5 | 白黒に塗り分けた対物狙撃銃。撃てば地区じゅうが気づく。それでも構わない一発のためにある。 | cal=127 mag=4 rpm=34 acc=1.5 ctl=1.2 han=0.74 dmg=1.36 rng=1.45 rel=1.05 noi=1.3 kg=12 tr=last
    @ cls=lmg fam=wal auto=1
    lmg_todo      | トド D56         | トド     | gun_wal.0 #55604f #464e4f | 44500 | 2 | 小銃を太らせて円筒弾倉をつけた分隊用。岩場に寝そべり、低くほえるのが仕事だ。取り回しは最初から諦めてある。 | cal=556 mag=75 rpm=600 acc=1 ctl=.9 han=.72 dmg=1 rng=1.05 rel=1.05 kg=7.5 tr=rest noi=1.1
    lmg_seiuchi   | セイウチ W54     | セイウチ   | gun_wal.1 #6f5b45 #3a4141 | 61000 | 3 | 5.45mmの長い弾倉で粘る軽機。氷の港の守備隊が使った。軽いほうだが、連射が続くと銃身が鳴く。 | cal=545 mag=75 rpm=740 acc=1.05 ctl=1.2 han=1.2 dmg=.9 rng=.96 rel=.78 kg=5.9 tr=spin
    lmg_zouaza    | ゾウアザラシ E56 | ゾウアザラシ | gun_wal.2 #8d7f60 #333a3c | 87000 | 4 | 百発の箱と弾帯で通りを一本ふさぐ銃。照準器まで載せて、もはや軽機とは呼びにくい重さになった。 | cal=556 mag=100 rpm=920 acc=1.15 ctl=1.35 han=.68 dmg=.96 rng=1.05 rel=1.07 kg=10.6 tr=pin
    @ cls=lmg fam=mam auto=1 6x2
    lmg_nauman    | ナウマン N76     | ナウマン   | gun_mam.0 #734a2f #4d5553 | 67000 | 3 | 掘り出された化石のような7.62mm機関銃。木の銃床は船大工が付け直した。弾帯を替えるのは二人仕事だ。 | cal=762 mag=80 rpm=480 acc=.95 ctl=1 han=.72 dmg=1.25 rng=1.2 rel=1.3 kg=11 tr=bore rl=.75
    lmg_ootsuno   | オオツノ J68     | オオツノ   | gun_mam.1 #47555a #2f3638 | 94000 | 4 | 6.8mmの新型機関銃。大きな制退器が角に見える。肉抜きで軽くした分、撃ち続けると熱で狙いがずれる。 | cal=68 mag=90 rpm=820 acc=1.05 ctl=1 han=1.2 dmg=1.1 rng=1.2 rel=.84 kg=7.6 tr=shove noi=1.15
    lmg_mammoth   | マンモス J76     | マンモス   | gun_mam.2 #3a3630 #20272a | 128000 | 5 | 霧浜工廠の門を最後まで守っていた一丁。百二十発を吐き終えるまで誰も近づけない。背負う側も命がけだ。 | cal=762 mag=120 rpm=740 acc=1.1 ctl=1.3 han=.66 dmg=1.3 rng=1.3 rel=1.3 noi=1.2 kg=12.4 tr=slow
  `),
  // ----- pistol ammunition -----
  ...table('ammo', `
    @ cal=22 kg=0.0035
    a22_tr   | 5.6mm 練習弾          | 22練習 | am_pistol.7 #a9b0ab #5f9a6a | 6  | 1 | 緑の樹脂を先につけた射撃場の弾。紙の的なら破れる。五十発で缶詰一つより安い。 | dmg=12 pen=1 ad=5 rec=-32 noi=-15
    a22_fmj  | 5.6mm FMJ弾           | 22FMJ  | am_pistol.0 #c9a15b #b8693f | 8  | 1 | いちばん小さな実包。ポケットに一握り入り、鳥やネズミには足りる。 | dmg=20 pen=4 ad=20
    a22_sp   | 5.6mm 平頭弾          | 22平頭 | am_pistol.1 #c9a15b #8f9592 | 13 | 2 | 先を平たくつぶした鉛の弾。小さい口径なりに傷口を広げる工夫だ。 | dmg=30 pen=1 ad=8 frag=25 spd=-10
    a22_ap   | 5.6mm 鋼芯弾          | 22鋼芯 | am_pistol.2 #7b8f8a #262c2d | 28 | 3 | 縫い針ほどの鋼を芯にした変わり種。薄い防刃着なら通る。厚着の相手に見栄を張るための弾。 | dmg=18 pen=17 ad=36 tr=#ffb27a
    a22_sub  | 5.6mm 静音弾          | 22静音 | am_pistol.4 #b3bab5 #45606f | 16 | 2 | 火薬を減らし、弾頭を重くしてある。消音器を通せば、戸を閉める音のほうが大きい。 | dmg=23 pen=3 ad=18 noi=-55 spd=-28 rec=-12
    a22_mt   | 5.6mm 競技弾「細波」  | 22細波 | am_pistol.6 #d0ab60 #a9b0ac | 22 | 3 | 汐路製作所が選び抜いた弾の小箱。風のない日の的に、同じ穴を空ける。 | dmg=22 pen=5 ad=20 acc=38 rec=-15 jam=-60
    @ cal=9mm kg=0.008
    a9_tr    | 9mm 訓練弾            | 9訓練  | am_pistol.7 #a8aeaa #4f7fa0 | 15 | 1 | 青い樹脂の弾頭が目印。当たれば痛いが、砕けて壁の向こうへは抜けない。 | dmg=22 pen=3 ad=8 rec=-30 noi=-14 frag=-20
    a9_sp    | 9mm ホローポイント    | 9HP    | am_pistol.1 #c9a15b #a9683f | 42 | 2 | 先端のくぼみが体の中で花のように開く。布一枚の相手にだけ効く。 | dmg=49 pen=2 ad=10 frag=30
    a9_sub   | 9mm 亜音速弾          | 9亜音  | am_pistol.4 #b9c0bb #35424f | 36 | 2 | 音の壁を越えない重い弾頭。ウミツバメ系と組ませるために工廠が作った。 | dmg=36 pen=9 ad=32 noi=-48 spd=-28
    a9_tc    | 9mm 曳光弾            | 9曳光  | am_pistol.5 #b08a4c #e0653a | 34 | 2 | 尾に火薬を詰め、飛ぶ道筋が赤く見える。狙いは直しやすいが、撃った場所も教えてしまう。 | dmg=31 pen=12 ad=34 acc=12 tr=#ff6a45 noi=15 lit=1
    a9_mt    | 9mm 競技弾「真砂」    | 9真砂  | am_pistol.6 #d0ab60 #b7bdb8 | 62 | 3 | 重さを一粒ずつ量って組んだ大会用。同じ箱の弾は、同じ場所に集まる。 | dmg=35 pen=14 ad=36 acc=34 rec=-15 jam=-50
    a9_ap2   | 9mm 徹甲弾「錐」      | 9錐    | am_pistol.3 #394648 #9aa5a3 | 94 | 4 | 黒崎精機の削り出しの芯が、当たった瞬間に鞘を捨てて進む。拳銃で防弾板を抜きたい者へ。 | dmg=27 pen=33 ad=62 rec=12 tr=#ff9a6a
    @ cal=45 kg=0.015
    a45_tr   | 11.4mm 木製弾頭       | 45木弾 | am_pistol.7 #a07f4a #9a6a40 | 27 | 1 | 空砲がわりに木の栓を詰めた演習用。近くで撃てば木片が刺さる。教官は笑わなかった。 | dmg=33 pen=1 ad=6 rec=-34 acc=-20 frag=25 jam=80
    a45_fmj  | 11.4mm FMJ弾          | 45FMJ  | am_pistol.0 #b98d4b #a35c38 | 30 | 1 | 太く、遅く、重い。昔の港で使われた古い規格で、今も倉庫の奥から木箱ごと出てくる。 | dmg=44 pen=11 ad=36
    a45_sp   | 11.4mm 大口径HP弾     | 45HP   | am_pistol.1 #b98d4b #8a8f8b | 68 | 2 | 指先が入りそうな穴の空いた弾。当たった相手は立っていられないが、防弾着には平たくつぶれる。 | dmg=64 pen=2 ad=12 frag=20 rec=14 stop=1
    a45_sub  | 11.4mm 重頭消音弾     | 45消音 | am_pistol.4 #8f9894 #3b3f52 | 58 | 2 | もとから遅い弾をさらに重くした。コシジロの持ち主が、名前を書いた箱に隠していた。 | dmg=50 pen=10 ad=36 noi=-50 spd=-25 rec=12
    a45_tc   | 11.4mm 曳光弾         | 45曳光 | am_pistol.5 #9c7a45 #e58a35 | 52 | 2 | 橙色の光がゆっくり弧を描く。信号弾の代わりに撃たれたことも多い。 | dmg=43 pen=11 ad=36 tr=#ff9a3a spd=-18 lit=1
    a45_mt   | 11.4mm 競技弾「大筒」 | 45大筒 | am_pistol.6 #cfa65a #a3aaa6 | 88 | 3 | 三ツ瀬銃砲店が常連だけに分けた手詰め弾。火薬の量まで帳面につけてある。 | dmg=48 pen=14 ad=38 acc=32 rec=-14 jam=-50
    a45_ap   | 11.4mm 徹甲弾         | 45徹甲 | am_pistol.2 #56696a #20282a | 116 | 4 | 鈍い弾に硬い芯を与えた無理のある設計。軽い防具までなら、力ずくで押し通る。 | dmg=39 pen=27 ad=78 rec=20 tr=#ff9a6a jam=60
    @ cal=357 kg=0.012
    a357_tr  | 9.1mm 鉛平頭弾        | 357鉛  | am_pistol.7 #b58a48 #7c8482 | 34 | 1 | 薬きょうの口まで鉛を詰めた的撃ち用。きれいな丸い穴が空く。弱い火薬で、手首にも耳にも優しい。 | dmg=40 pen=4 ad=12 rec=-36 noi=-20 acc=10
    a357_fmj | 9.1mm FMJ弾           | 357FMJ | am_pistol.0 #c9a15b #b8693f | 38 | 1 | 回転式のための長い薬きょう。胴に巻いた弾帯から一発ずつ抜いて込める。 | dmg=50 pen=16 ad=42
    a357_sp  | 9.1mm 強装HP弾        | 357HP  | am_pistol.1 #b9bfb9 #a55f3a | 82 | 3 | 火薬をぎりぎりまで詰めた開く弾。銀色の薬きょうは強装の印。手のひらがしびれる。 | dmg=74 pen=4 ad=22 frag=28 rec=28 noi=18
    a357_tc  | 9.1mm 信号曳光弾      | 357曳  | am_pistol.5 #a98648 #d84f38 | 66 | 2 | 救助隊が漂流者に位置を知らせた赤い光。弾としても一人前の威力がある。 | dmg=50 pen=15 ad=40 tr=#ff5540 noi=12 lit=1
    a357_mt  | 9.1mm 選別弾「玄」    | 357玄  | am_pistol.6 #8d6b3c #2f3638 | 104 | 3 | 黒い被膜を焼きつけた狩猟用の上物。長い銃身で撃つほど差が出る。 | dmg=60 pen=20 ad=40 acc=10 spd=32
    a357_ap  | 9.1mm 徹甲弾          | 357徹甲 | am_pistol.2 #4f8a8b #232a2c | 138 | 4 | 車の扉を撃ち抜くために警察が頼んだ弾。書類の上では、一発も納品されていない。 | dmg=45 pen=32 ad=70 rec=12 tr=#ffa070
  `),
  // ----- small and intermediate rifle ammunition -----
  ...table('ammo', `
    @ cal=57 kg=0.006
    a57_tr   | 5.7mm 演習弾          | 57演習 | am_rifle.7 #a6adaa #5c93a8 | 38  | 1 | 水色の樹脂弾。工廠の屋内射場でだけ使われ、床には今も色つきの粉が残っている。 | dmg=21 pen=8 ad=10 rec=-36 noi=-18
    a57_fmj  | 5.7mm FMJ弾           | 57FMJ  | am_rifle.0 #c9a15b #b8693f | 44  | 1 | 拳銃に入る小さな小銃弾。細く速く、薄い防具なら気にせず抜ける。 | dmg=29 pen=24 ad=40
    a57_sp   | 5.7mm 軟頭弾          | 57軟頭 | am_rifle.1 #c9a15b #929996 | 72  | 2 | 先が鉛のままの弾。速さで崩れ、浅いところで広がる。カモメ系の弱点を補う一箱。 | dmg=43 pen=7 ad=18 frag=26
    a57_sub  | 5.7mm 亜音速弾        | 57亜音 | am_rifle.4 #aeb6b1 #3f5870 | 78  | 3 | 速さが命の弾をわざわざ遅くした。静かな仕事のためと割り切った者だけが買う。 | dmg=33 pen=15 ad=32 noi=-54 spd=-38 rec=-10 jam=70
    a57_tc   | 5.7mm 曳光弾          | 57曳光 | am_rifle.5 #a78446 #63a85c | 64  | 2 | 緑の光を引く。味方の赤い線と見分けるための色だったが、霧の中ではどちらも白い。 | dmg=28 pen=23 ad=40 tr=#9be08a lit=1
    a57_ap   | 5.7mm 徹甲弾「棘」    | 57棘   | am_rifle.3 #3c4a4c #8c9896 | 168 | 4 | 海務局の警護班だけに渡された硬い針。拳銃の大きさで小銃なみに貫く。 | dmg=27 pen=39 ad=62 rec=12 tr=#ff8a5a
    @ cal=545 kg=0.01
    a545_tr  | 5.45mm 訓練弾         | 545訓練 | am_rifle.7 #8f9a86 #c4a23c | 32  | 1 | 黄色い頭の弱装弾。新兵が最初に渡される三十発で、撃ち殻も数えて返す決まりだった。 | dmg=30 pen=13 ad=14 rec=-34 noi=-14
    a545_fmj | 5.45mm FMJ弾          | 545FMJ | am_rifle.0 #6f7a56 #b8693f | 36  | 1 | 緑のさび止めを塗った鉄の薬きょう。細い弾が体の中で横を向く。 | dmg=40 pen=24 ad=40
    a545_sp  | 5.45mm 軟頭弾         | 545軟頭 | am_rifle.1 #6f7a56 #9aa09c | 66  | 2 | 猪の駆除に許可された弾。森林保護官の詰め所に、期限切れの箱が積んであった。 | dmg=58 pen=10 ad=18 frag=26 jam=50
    a545_sub | 5.45mm 静音弾         | 545静音 | am_rifle.4 #59654e #2f3942 | 70  | 3 | 長く重い弾頭を遅く送り出す。銃の動きが鈍るので、二発目は祈りながら引く。 | dmg=44 pen=20 ad=34 noi=-52 spd=-38 rec=-12 jam=160 stop=1
    a545_tc  | 5.45mm 曳光弾         | 545曳光 | am_rifle.5 #6f7a56 #d8582e | 52  | 2 | 古参は弾倉の底から三発目に入れ、残りの合図にしていた。当てた相手も光るので、見失わずに済む。 | dmg=39 pen=24 ad=40 tr=#ff7048 lit=1
    a545_mt  | 5.45mm 選抜弾「千鳥」 | 545千鳥 | am_rifle.6 #7d7a4a #b0b6b0 | 108 | 3 | 工廠の検査官が良品だけを抜き、紙箱に千鳥の判を押した。遠くでも散らない。 | dmg=43 pen=27 ad=42 acc=32 spd=12 jam=-70
    a545_ap  | 5.45mm 鉄芯弾         | 545鉄芯 | am_rifle.2 #6b5a3c #252c2d | 98  | 3 | 焼きを入れた鉄の芯。値段のわりによく抜けるが、よく詰まり、狙いも少し散る。 | dmg=38 pen=39 ad=54 tr=#ff9a6a acc=-12 jam=80
    a545_ap2 | 5.45mm 徹甲弾「千枚」 | 545千枚 | am_rifle.3 #333d33 #a3aca8 | 188 | 4 | 千枚通しにちなむ重金属の針。厚い防弾板の裏まで届く。撃つたびに今夜の稼ぎが減る。 | dmg=37 pen=46 ad=72 rec=14 tr=#ff7a52
    @ cal=556 kg=0.012
    a556_tr  | 5.56mm 訓練弾         | 556訓練 | am_rifle.7 #a5aca8 #5b86b0 | 30  | 1 | 射場の備品と印刷された紙箱入り。軽い弾頭で、二百歩も飛べばよいほうだ。 | dmg=32 pen=14 ad=16 rec=-34 noi=-16 spd=-18
    a556_sp  | 5.56mm 軟頭弾         | 556軟頭 | am_rifle.1 #c9a15b #8f9693 | 72  | 2 | 狩猟用として売られた弾。軽装の相手には二発で足り、防弾板の前では無言になる。 | dmg=64 pen=11 ad=18 frag=26
    a556_fr  | 5.56mm 割裂弾「ざくろ」 | 556割裂 | am_rifle.8 #b9bfb9 #a8432f | 104 | 3 | 刻み目から割れて散る。傷は深くないが数が多く、血が止まりにくい。 | dmg=50 pen=14 ad=30 frag=60 acc=-12
    a556_sub | 5.56mm 亜音速弾       | 556亜音 | am_rifle.4 #aab2ad #34465a | 82  | 3 | 倍の重さの弾頭を、半分の速さで。消音器と組めば、霧の向こうで板を叩いたほどの音になる。 | dmg=49 pen=19 ad=36 noi=-54 spd=-40 rec=-12 jam=70 stop=1
    a556_tc  | 5.56mm 曳光弾         | 556曳光 | am_rifle.5 #c09a55 #e0512f | 56  | 2 | 封鎖線の夜は、この赤い線で縁取られていた。狙いを直すにも、恐れさせるにも使える。 | dmg=43 pen=26 ad=42 acc=12 tr=#ff5c3c noi=10 lit=1
    a556_mt  | 5.56mm 精密弾「夕凪」 | 556夕凪 | am_rifle.6 #d0ab60 #b9bfba | 122 | 3 | 風の止む時刻の名がついた汐路製作所の上級品。ミズナギの射手が指名買いしていた。 | dmg=48 pen=30 ad=44 acc=34 jam=-50
    a556_ap2 | 5.56mm 徹甲弾「金床」 | 556金床 | am_rifle.3 #2f3a40 #98a4a6 | 205 | 5 | 工廠が閉鎖の前夜に詰めた最後の生産分。番号の若い箱ほど高い。厚い装甲を紙のように通す。 | dmg=39 pen=53 ad=76 rec=12 tr=#ff7040
    @ cal=762s kg=0.016
    a762s_tr | 7.62mm短 教練弾       | 短教練 | am_rifle.7 #9d937e #8a5a38 | 38  | 1 | 茶色い木の弾頭がついた古い教材。撃てることは撃てるが、狙ったところには行かない。 | dmg=41 pen=15 ad=14 rec=-36 acc=-24 noi=-14 frag=20
    a762s_fmj | 7.62mm短 FMJ弾       | 短FMJ  | am_rifle.0 #7c7c70 #a8613a | 44  | 1 | 太く短い小銃弾。灰色の鉄薬きょうは落とすと鈍い音がする。トビの主食だ。 | dmg=52 pen=28 ad=46
    a762s_sp | 7.62mm短 軟頭弾       | 短軟頭 | am_rifle.1 #a8864a #939a96 | 78  | 2 | 熊除けに山小屋が常備した弾。近い距離なら、一発で足を止められる。 | dmg=72 pen=11 ad=26 frag=14 rec=12 stop=1
    a762s_sub | 7.62mm短 亜音速弾    | 短亜音 | am_rifle.4 #6d7470 #293a44 | 88  | 3 | 重い弾はもともと静かな仕事に向く。アナドリやアオバズクに込めるなら、まずこれを探す。 | dmg=60 pen=23 ad=42 noi=-54 spd=-38 rec=-12
    a762s_tc | 7.62mm短 曳光弾       | 短曳光 | am_rifle.5 #7c7c70 #56a062 | 62  | 2 | 薬きょうの底に緑の輪。海の上では着弾が見えないので、船乗りはこれを混ぜて撃つ。 | dmg=51 pen=28 ad=46 acc=10 tr=#8be07a lit=1
    a762s_mt | 7.62mm短 選別弾「ブリ」 | 短ブリ  | am_rifle.6 #ad8a50 #a7aeaa | 124 | 3 | 出世魚の名で格付けされた手詰め弾の、いちばん上。粗い銃でも、これだけは真面目に飛ぶ。 | dmg=55 pen=32 ad=48 acc=32 jam=-50
    a762s_ap | 7.62mm短 鉄芯弾       | 短鉄芯 | am_rifle.2 #6a4c38 #22292a | 118 | 3 | 赤茶の塗りに黒い頭。工場の刻印は削られている。中程度の防具を当たり前に抜く。 | dmg=49 pen=40 ad=60 tr=#ff9a6a jam=60
    a762s_ap2 | 7.62mm短 徹甲弾「楔」 | 短楔  | am_rifle.3 #40372e #9ba4a0 | 215 | 4 | 重い芯を打ち込むように送る。短い薬きょうの限界まで火薬を詰め、反動もそれなり。 | dmg=47 pen=47 ad=80 rec=18 tr=#ff7a52
  `),
  // ----- full-size rifle ammunition -----
  ...table('ammo', `
    @ cal=68 kg=0.017
    a68_fmj  | 6.8mm FMJ弾           | 68FMJ  | am_rifle.0 #c2a566 #b06a40 | 66  | 1 | 工廠が次の標準にするはずだった中口径。よくできた弾だが、値段までよくできている。 | dmg=53 pen=36 ad=50
    a68_sp   | 6.8mm 狩猟弾          | 68狩猟 | am_rifle.1 #c2a566 #858c8a | 118 | 2 | 大鹿を一発で倒すための弾。肉を傷めすぎると猟師には不評だった。 | dmg=80 pen=16 ad=22 frag=30 rec=12
    a68_sub  | 6.8mm 重頭静音弾      | 68静音 | am_rifle.4 #a3aba6 #4a4a5c | 126 | 3 | シロハヤブサのために調合された遅い弾。雪の積もった夜なら、足音のほうが目立つ。 | dmg=62 pen=25 ad=44 noi=-54 spd=-40 rec=-12 stop=1
    a68_tc   | 6.8mm 曳光弾          | 68曳光 | am_rifle.5 #b0935a #e07a34 | 96  | 2 | 長い弾道を橙の線で描く。射手の隣で、観測役が目を細めるための弾。 | dmg=52 pen=36 ad=50 acc=10 tr=#ff9444 lit=1
    a68_mt   | 6.8mm 長距離弾「沖」  | 68沖   | am_rifle.6 #d2b26a #b4bab5 | 178 | 3 | 遠くの沖に浮かぶ標的へ撃ち込む競技のための弾。薄い霧くらいなら押しのけて進む。 | dmg=58 pen=40 ad=52 acc=24 spd=22
    a68_ap   | 6.8mm 鋼芯弾          | 68鋼芯 | am_rifle.2 #5d7274 #21292b | 168 | 3 | 青みがかった薬きょうは工廠の検査済みの色。ウォーデンの胸当てを想定して作られた。 | dmg=51 pen=47 ad=62 tr=#ff9a6a jam=-40
    a68_ap2  | 6.8mm 徹甲弾「槍」    | 68槍   | am_rifle.3 #2d353d #a1abaa | 290 | 5 | 黒崎精機の削り屑まで回収して作ったという重金属弾。どんな防具も「あるだけまし」に変える。 | dmg=50 pen=59 ad=70 rec=12 tr=#ff6a40
    @ cal=762 kg=0.024
    a762_tr  | 7.62mm 演習弾         | 762演習 | am_big.7 #a4aba7 #6c9a58 | 50  | 1 | 大きな銃の扱いを覚えるための弱い弾。肩にあざを作らず一日撃てる。 | dmg=46 pen=21 ad=20 rec=-42 noi=-22
    a762_old | 7.62mm 旧式余剰弾     | 762余剰 | am_big.0 #7f6a3e #7d6a58 | 50  | 1 | 半世紀前の刻印が残る放出品。くすんだ薬きょうが十発に一発は遅れて鳴る。 | dmg=58 pen=33 ad=48 acc=-16 noi=10 jam=300
    a762_sp  | 7.62mm 軟頭弾         | 762軟頭 | am_big.1 #bd8c4c #969d99 | 112 | 2 | 三ツ瀬銃砲店の棚で一番売れた大物猟の弾。箱に獲物の絵が描いてある。 | dmg=84 pen=18 ad=22 frag=24 rec=12 stop=1
    a762_sub | 7.62mm 亜音速弾       | 762亜音 | am_big.4 #a9b1ac #2f3f55 | 128 | 3 | 大きな薬きょうの中身は半分が空。撃ち手は鳴らない銃に、最初は不安になる。 | dmg=66 pen=28 ad=44 noi=-56 spd=-42 rec=-20
    a762_tc  | 7.62mm 曳光弾         | 762曳光 | am_big.5 #b07a45 #e2482e | 82  | 2 | 機関銃の弾帯に五発おきに挟まれていた赤い目印。空に向けて撃てば、助けを呼ぶ声になる。 | dmg=55 pen=34 ad=50 tr=#ff4f36 noi=12 lit=1
    a762_mt  | 7.62mm 狙撃弾「一文字」 | 762一字 | am_big.6 #cda45a #bcc2bc | 198 | 4 | 工廠の狙撃手教育用。箱の内側に、作った工員の名が手書きしてある。 | dmg=62 pen=41 ad=54 acc=36 spd=10 jam=-60
    a762_ap2 | 7.62mm 徹甲弾「穿孔」   | 762穿孔 | am_big.3 #38312f #a6aeab | 320 | 5 | 船の外板に穴を空けるための芯をそのまま弾にした。鉄面でも、二発は受けたくないはずだ。 | dmg=54 pen=61 ad=78 rec=12 tr=#ff6038
    @ cal=86 kg=0.045
    a86_fmj  | 8.6mm FMJ弾           | 86FMJ  | am_big.0 #c4a05a #ad6a40 | 270 | 2 | 狙撃のためだけに生まれた長い弾。一発の値段で、9mmなら弾倉が埋まる。 | dmg=92 pen=42 ad=62
    a86_sp   | 8.6mm 大物猟弾        | 86猟弾 | am_big.1 #c4a05a #7f8785 | 420 | 3 | 北の島で大型の獣から身を守る弾。人に向けるには、ためらいのいる威力だ。 | dmg=128 pen=24 ad=36 frag=18 rec=16 stop=1
    a86_sub  | 8.6mm 亜音速弾        | 86亜音 | am_big.4 #9aa39f #37334a | 460 | 3 | 鉛の塊をゆっくり落とすように撃つ。近い屋根から屋根までなら、誰にも気づかれない。 | dmg=102 pen=31 ad=54 noi=-56 spd=-48 rec=-20 stop=1
    a86_mt   | 8.6mm 遠射弾「彼岸」  | 86彼岸 | am_big.6 #d6b465 #c0c5bf | 680 | 4 | 対岸の的を抜くために汐路製作所が調合した。一発ごとに綿で包まれている。 | dmg=99 pen=48 ad=64 acc=36 spd=12 jam=-60
    a86_ap   | 8.6mm 徹甲弾「錨」 | 86錨 | am_big.3 #3a4a4e #aab3b1 | 880 | 5 | 重装甲の兵を遠くから沈めるための弾。工廠の帳簿では、残り四十発となっている。 | dmg=88 pen=66 ad=95 rec=14 tr=#ff7a48
    @ cal=127 kg=0.115
    a127_fmj | 12.7mm FMJ弾          | 127FMJ | am_big.0 #b8924e #a5653e | 620 | 3 | 親指より太い実包。本来は船や車を撃つもので、人間は計算に入っていない。 | dmg=138 pen=50 ad=78
    a127_sp  | 12.7mm 火花弾「漁火」 | 127漁火 | am_big.5 #a3814a #f08a34 | 980 | 4 | 着弾すると橙の火花を散らす。燃料庫の近くで撃った者の話は、又聞きしか残っていない。 | dmg=174 pen=35 ad=70 frag=30 tr=#ffa040 lit=1
    a127_mt  | 12.7mm 精密弾「水平線」 | 127水平 | am_big.6 #cfab60 #b1b8b3 | 1350 | 4 | 旋盤で一発ずつ削った弾頭。見える限りの場所へ、見えたとおりに届く。 | dmg=145 pen=55 ad=80 acc=36 spd=12 jam=-60
    a127_ap  | 12.7mm 徹甲弾「砕氷」 | 127砕氷 | am_big.3 #3a3f3a #aeb6b2 | 1780 | 5 | 砕氷船の船首と同じ鋼を芯に使ったという。いちばん厚い胸当ても、薄い氷のような音で割れる。 | dmg=130 pen=75 ad=100 rec=12 tr=#ff6a3c
  `),
  // ----- shells -----
  ...table('ammo', `
    @ cal=12g kg=0.04 full=3 half=10 min=0.3
    a12_tr   | 12ga 7号散弾          | 7号弾  | am_shell.4 #5f8a55 #8b938f | 20  | 1 | 皿撃ち競技の細かい粒。近ければ目もくらむが、上着一枚で勢いが死ぬ。 | n=20 dmg=5 pen=1 ad=8 rec=-32 noi=-10 full=2 half=8 min=0.2
    a12_big  | 12ga 大粒散弾         | 大粒弾 | am_shell.5 #8c3b30 #7f8785 | 58  | 2 | 指先ほどの鉛玉が九つ。猪撃ちの弾で、防具のない相手なら一発で決まる。 | n=9 dmg=23 pen=2 ad=20 rec=14
    a12_sub  | 12ga 弱装散弾         | 弱装弾 | am_shell.7 #4a4f63 #c8bfa4 | 46  | 2 | ろうで口を封じた静かな散弾。倉庫の見回りが、眠る街に気を遣って使った。 | n=8 dmg=16 pen=3 ad=20 noi=-50 rec=-26 spd=-25
    a12_mag  | 12ga 強装散弾「荒波」 | 荒波   | am_shell.8 #2f4f6b #8b938f | 84  | 3 | 長い薬きょうに八粒と余分な火薬。金の帯は、肩を鍛えてから使えという印だ。 | n=8 dmg=23 pen=8 ad=28 rec=36 noi=20 full=5 half=15 stop=1
    a12_dart | 12ga 矢弾「針千本」   | 針千本 | am_shell.2 #6d3f63 #aab2af | 165 | 4 | 鋼の小さな矢が十本。散らばりながら軽い防具を縫い通す。抜くときのほうが痛い。 | n=10 dmg=11 pen=29 ad=36 full=6 half=16 min=0.4 tr=#ffc090
    @ cal=12g kg=0.04
    a12_rub  | 12ga ゴム弾           | ゴム弾 | am_shell.3 #7f8d92 #2f3334 | 26  | 1 | 暴徒鎮圧用の黒いゴム玉。息が止まるほど痛いが、たいていは立ち上がる。 | dmg=44 pen=1 ad=6 rec=-22 noi=-24 spd=-30 frag=-35 stop=1
    a12_sp   | 12ga 軟鉛スラッグ     | 軟鉛弾 | am_shell.1 #a8863c #8e9591 | 78  | 2 | 柔らかい鉛の一粒弾。当たると手のひらほどに広がる。金属板にはしみを残すだけ。 | dmg=108 pen=7 ad=26 frag=18 rec=14 stop=1
    a12_mt   | 12ga 有翼弾「飛魚」   | 飛魚   | am_shell.9 #c3bda8 #a5643c | 128 | 3 | 軽い鞘に包まれた細い一粒弾。散弾銃とは思えない距離まで素直に飛ぶ。 | dmg=76 pen=24 ad=40 acc=42 spd=32
    a12_ap   | 12ga 鋼杭弾           | 鋼杭弾 | am_shell.6 #3a4244 #a4adab | 188 | 4 | 造船所の鋲をまねた鋼の杭。扉の蝶番を外す道具だったが、防弾板にもよく刺さる。 | dmg=76 pen=40 ad=95 rec=22 tr=#ff9a6a
    @ cal=20g kg=0.03 full=3 half=9 min=0.3
    a20_tr   | 20ga 小鳥撃ち弾       | 小鳥弾 | am_shell.4 #cbb04a #8b938f | 16  | 1 | 黄色い薬きょうの細かい散弾。市場の裏で、鳩を追い払うのに使われていた。 | n=16 dmg=5 pen=1 ad=7 rec=-32 noi=-12 full=2 half=7 min=0.2
    a20_buck | 20ga バックショット   | 20散弾 | am_shell.0 #c39a3a #8b938f | 24  | 1 | 七粒を詰めた細身の散弾。12ゲージより肩が楽で、銃も軽くて済む。 | n=7 dmg=16 pen=3 ad=20
    a20_dart | 20ga 矢弾「松葉」     | 松葉   | am_shell.2 #4d6b4a #a9b1ae | 116 | 4 | 松葉のような鋼線を束ねてある。アビの射手が、防具の相手に会ったときだけ抜く。 | n=8 dmg=12 pen=26 ad=32 full=5 half=14 min=0.4 tr=#ffc090
    @ cal=20g kg=0.03
    a20_rub  | 20ga ゴム弾           | 20ゴム | am_shell.3 #b9b39c #7a3f30 | 22  | 1 | 赤茶のゴム玉。果樹園の番人が、泥棒を追うのに使った。弱い分だけ、使う側の気も楽だ。 | dmg=34 pen=1 ad=5 rec=-16 noi=-22 spd=-30 frag=-35 stop=1
    a20_slug | 20ga スラッグ         | 20一粒 | am_shell.1 #56748a #868e8b | 46  | 2 | 小さい口径でも一粒なら重い。軽い半自動が、少しだけ小銃の代わりになる。 | dmg=70 pen=18 ad=48
    a20_mt   | 20ga 競技スラッグ     | 20競技 | am_shell.9 #7c3f35 #b9bfba | 92  | 3 | 鹿撃ち大会の公認弾。箱の裏には、距離ごとの落ち幅が親切に刷ってある。 | dmg=66 pen=23 ad=44 acc=42 jam=-40
    a20_ap   | 20ga 鋼芯スラッグ     | 20鋼芯 | am_shell.6 #434a3c #a0a9a6 | 128 | 4 | 鋼の芯を鉛でくるんだ特注品。エトピリカの警備隊が、流氷割りと呼んでいた。 | dmg=64 pen=34 ad=88 rec=18 tr=#ff9a6a
  `),
];
