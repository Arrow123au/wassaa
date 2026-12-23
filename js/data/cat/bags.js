// FOGLINE — the catalogue: rigs, backpacks and the keys of the locked containers (js/data/locks.js). Format: docs/CATALOG.md.
import { table } from './row.js';

export default [
  ...table('rig', `
    // 4 cells: on the belt
    @ 2x1 grid=2x2 spd=0
    rig_fisher     | 漁師の腰袋           | 腰袋     | bg_belt.0 #7a5636 #3b2a1e *fish    | 650   | 1 | 網針と煙草入れが入っていた革の袋。四つ入れば御の字だが、動きの邪魔はしない。 | kg=0.35 rld=-5 fx=stam:10
    rig_cashier    | 集金係の腰ポーチ     | 集金係   | bg_belt.1 #3f5c6b #262d30          | 780   | 1 | 魚市場の売上を運んだ薄手のポーチ。上着の下に巻けば外からは分からない。 | kg=0.12 rld=-6 fx=quiet:12
    rig_sparky     | 電工の腰道具差し     | 腰道具   | bg_belt.2 #8a5a35 #4a3425          | 980   | 1 | 道具を抜くための革の差し袋。弾倉を差しても、手は迷わない。 | kg=0.9 rld=5 spd=-2 fx=swap:15
    rig_floatbelt  | 流し網の浮き帯       | 浮き帯   | bg_belt.4 #54603f #c8692e          | 700   | 1 | 浮きを通す輪に小物を差せる帯。沖で拾われた漁師が巻いていた。 | kg=0.45 fx=fog:15,quiet:-8
    rig_cartbelt   | 三つ箱の弾帯         | 弾帯     | bg_belt.3 #5a3a28 #33241b          | 1500  | 2 | 硬い革箱が三つと、裏に隠し袋が一つ。蓋が跳ね上がり、弾を取り出すのが早い。 | kg=1.0 rld=18
    // 6 cells
    @ 2x2 grid=3x2 spd=0
    rig_apron      | 市場の革前掛け       | 前掛け   | bg_vest.4 #6f4631 #3a2a20          | 1400  | 1 | 魚を下ろす人の前掛け。濡れても平気だが、しゃがむと膝に当たる。 | kg=1.4 spd=-2 fx=clot:18,quiet:-8
    rig_angler     | 毛鉤釣りのベスト      | 毛鉤    | bg_vest.0 #8f8a5e #d9cfb4          | 1900  | 1 | 胸の毛皮に毛鉤が刺さったまま。小さなポケットは六つきりだが、竿を振る肩は軽い。 | kg=0.5 rld=-8 fx=search:12,toss:12
    rig_hivis      | 荷役班の反射ベスト   | 反射     | bg_vest.1 #c4622c #d6c65a *3       | 1500  | 1 | 三番班の印が残る作業着。軽いが、灯りを当てられるとよく光る。 | kg=0.2 fx=run:3,quiet:-15
    rig_bib        | 手縫いの胸当て       | 胸当て   | bg_chest.4 #7d8468 #8b4a37         | 1600  | 1 | 帆布の端切れを縫い合わせた胸当て。縫い目のそろい方に人柄が出ている。 | kg=0.8 spd=-2 rld=-6 fx=quiet:12
    rig_quick      | 速射用チェストバンド | 速射用   | bg_chest.0 #39413f #ff4d3a         | 4600  | 3 | 引き手の付いた弾倉入れが三つだけ。余分を削ったぶん、装填は誰より早い。 | kg=0.35 rld=22 fx=run:3
    // 8 cells
    @ 2x2 grid=4x2 spd=0
    rig_dock       | 桟橋係のチェストリグ | 桟橋係   | bg_chest.1 #55696f #333e42 *anchor | 4200  | 1 | 係船索を扱う者が使った胸掛け。大きなポケットは軍手をしたまま開く。 | kg=1.5 spd=-3 rld=5 fx=med:12
    rig_life       | 救命胴衣の改造品     | 改造胴衣 | bg_vest.3 #c8602f #2f3a3e          | 3600  | 1 | 浮力材を半分抜いて物入れにした胴衣。もう浮かないので海には入らないこと。 | 2x3 kg=1.4 spd=-3 fx=blast:22
    rig_press      | 記者のポケットベスト | 記者     | bg_vest.2 #a3936b #e4ddcc *eye     | 5200  | 2 | フィルムと予備電池のためのベスト。持ち主の取材手帳は見つかっていない。 | kg=0.6 rld=-5 fx=search:12,sight:5
    rig_scout      | 片掛けの斥候リグ     | 片掛け   | bg_chest.3 #4b5a4a #2f3633         | 6200  | 2 | 肩ひも一本で提げる身軽なリグ。伏せるときは背中へ回せばいい。 | kg=0.3 rld=-6 fx=run:3,quiet:12
    rig_winter     | 綿入れの作業胴着     | 綿入れ   | bg_vest.5 #4a5a78 #8a5f43          | 4600  | 2 | 冬の夜勤に配られた綿入れ。左右の深いポケットが、物も手も温めてくれる。 | kg=1.3 spd=-2 fx=aim:6,thirst:-12
    // 10 cells
    @ 2x3 grid=5x2 spd=-1
    rig_braces     | 旧式の吊り帯装具     | 吊り帯   | bg_lbv.0 #6b6a4a #4b4632           | 6200  | 1 | 帯と吊りひもだけの古い装具。金具は重いが、壊れても縄で直せる。 | kg=2.2 spd=-2 fx=carry:5
    rig_net        | 封鎖隊の網地ベスト   | 網地     | bg_lbv.1 #5c6b4c                   | 7600  | 2 | 夏の検問で着られた風通しのいいベスト。背中に汗の塩が白く残る。 | kg=0.5 spd=0 fx=stam:15,fog:-12
    rig_medic      | 救護員の装具         | 救護リグ  | bg_vest.2 #35615c #d9e0d6 *cross   | 8200  | 2 | 包帯と副木がすぐ取り出せるように仕切ってある。青緑の印は味方の目印だった。 | kg=1.0 rld=-8 fx=med:25
    rig_pilot      | 水先案内人の胴着     | 水先案内 | bg_vest.3 #2f4a63 #c9a13b *anchor  | 8000  | 2 | 大きな船を港へ導いた人の紺の胴着。潮の表を入れる細長い物入れが十ある。 | kg=0.9 spd=0 rld=-5 fx=hear:10,fog:12
    rig_courier    | 密輸便のチェストリグ | 密輸便   | bg_chest.2 #2f3a3f #23292b *moon   | 10500 | 3 | 地図入れと四つのポーチを胸に集めた運び屋の仕立て。畳めば小さい。 | 2x2 kg=0.6 rld=8 spd=0 fx=quiet:12,carry:-3
    // 12 cells
    @ 2x3 grid=4x3 spd=-2
    rig_stevedore  | 荷揚げ班の作業装具   | 荷揚げ   | bg_lbv.1 #a0663a #d6c65a *7        | 9800  | 2 | 手かぎと軍手と弁当を入れて働くためのベスト。縫い目はどこも二重だ。 | kg=2.0 spd=-3 fx=carry:5,hunger:15
    rig_patrol     | 巡視員の負革装具     | 負革     | bg_lbv.0 #3e6470 #30281f *helm     | 11000 | 2 | 港の巡視員が警笛と灯りを下げた装具。革が体に沿うまで三年かかるという。 | kg=1.9 fx=hear:8,sight:5,stam:-10
    rig_breacher   | 突入班の弾倉リグ     | 突入班   | bg_lbv.2 #3a4043 #a8412f *2        | 14500 | 3 | 無線機の差し込みと四連の弾倉入れ。先頭で扉をくぐる者の道具立てだ。 | kg=2.6 rld=14 spd=-4 fx=swap:18
    rig_diver      | 潜水士のハーネス     | 潜水士   | bg_lbv.4 #2f5a63 #22292b *drop     | 12000 | 3 | 命綱の輪が胸に付いた作業用ハーネス。帯が荷の重さを腰へ逃がす。 | kg=2.0 spd=-2 fx=carry:6,fog:12,stam:-8
    // 15 cells and more
    @ 3x3 grid=5x3 spd=-3
    rig_crane      | クレーン組の大型装具 | クレーン | bg_lbv.3 #b0862f #3a3f40 *gear     | 17000 | 3 | 高所へ一度で道具を上げるための装具。両脇の水筒入れがありがたい。 | kg=2.8 spd=-4 fx=thirst:22
    rig_gunner     | 弾薬手の大型ベスト   | 弾薬手   | bg_lbv.2 #5a6340 #8c7655 *5        | 19500 | 3 | 他人の弾まで運ばされる係のベスト。抜きやすさより、入る量を選んだ。 | 2x4 kg=3.2 rld=-8 spd=-5 grid=6x3
    rig_hidden     | 運び屋の隠しベスト   | 隠し     | bg_vest.5 #3d3733 #6b2f2f          | 26000 | 4 | 裏地に十五の物入れを縫い込んだ上等な胴着。検問で怪しまれたことはない。 | 2x2 kg=0.8 spd=0 rld=-8 fx=quiet:18
    @ 3x4 grid=6x3 spd=-5
    rig_warden     | ウォーデンの携行装具 | 携行装具 | bg_lbv.2 #4d5b66 #c9a13b *shield   | 28000 | 4 | 封鎖線で三日立つための装具一式。胸の盾章だけ、誰かが剥がしかけた跡がある。 | kg=3.2 rld=5 fx=thirst:15,hunger:15
    rig_harpoon    | 銛打ちの大装具       | 銛打ち   | bg_lbv.4 #7a4a30 #2d2520 *fish     | 26500 | 4 | 沖の船で銛打ちが締めた革帯。胸の鉄輪は、大物に引かれても切れなかった。 | 3x3 kg=3.8 spd=-6 fx=toss:25
    rig_longhaul   | 沖渡しの総合装具     | 沖渡し   | bg_lbv.3 #56614f #1f2a2c *star4    | 64000 | 5 | 船なしで三つの港を回った運び屋の特注品。背負い袋がなくても商売になる。 | kg=3.4 grid=6x4 spd=-6 rld=5 fx=carry:8,stam:12
    // armoured rigs: worn instead of a vest
    @ 2x2 grid=3x2 mat=aramid
    rig_nightguard | 夜警の防刃リグ       | 夜警     | bg_plate.2 #46505a #d9cfb4 *13     | 4900  | 2 | 倉庫番に貸し出された薄い防護胴着。刃物には強いが、弾には気休めだ。 | kg=1.8 tier=1 dur=34 spd=0 fx=clot:25
    rig_boiler     | ボイラー工の鉄胴着   | 鉄胴着   | bg_plate.1 #6a4630 #7d8788         | 9800  | 2 | 古いボイラーの鉄板を革に留めた手製の胴着。重いが、腹まで守る。 | kg=5.0 tier=2 dur=72 spd=-4 mat=steel cov=belly grid=4x2
    @ 2x3 grid=4x2 mat=aramid
    rig_portguard  | 港湾警備の防弾リグ   | 警備リグ | bg_plate.2 #2f4a63 #d6c65a *K-4    | 12500 | 2 | 正門の警備員が着ていた紺の防弾着。名札の縫い跡が四番の下に残る。 | kg=4.2 tier=2 dur=70 spd=-3 fx=aim:6
    rig_blockade   | 封鎖隊のプレートリグ | 封鎖隊   | bg_plate.0 #59634a #828c8a *21     | 20500 | 3 | むき出しの鋼板に隊番号を刷った標準装備。直しながら何度でも使われた。 | kg=7.8 tier=3 dur=95 spd=-6 mat=steel grid=5x2
    @ 3x3 grid=5x2 mat=alu
    rig_alloy      | 軽合金の鱗胴着       | 鱗胴着   | bg_plate.4 #3e5d6b #a9b2b0         | 23000 | 3 | 六角の軽合金板を並べた胴着。鋼より軽いが、へこんだ所から弱くなる。 | kg=4.8 tier=3 dur=50 spd=-3
    rig_tankguard  | タンク守の重リグ     | タンク守 | bg_plate.3 #a07a33 #58625f *flame  | 29000 | 3 | 製油所の守衛が破片よけに着た胴着。首と腹に当て物があり、夏はひどく蒸れる。 | grid=4x3 kg=8.4 tier=3 dur=72 spd=-6 mat=poly cov=belly,neck fx=blast:35,thirst:-15
    rig_porcelain  | 白磁板の胸甲リグ     | 白磁板   | bg_plate.0 #3a3f45 #d8d3c4 *hex    | 38500 | 4 | 白い焼き物の板が大口径も受け止める。ただし割れたら、ほとんど直らない。 | kg=9.5 tier=5 dur=48 spd=-6 mat=ceramic
    rig_ram        | 突入班の重装甲リグ   | 重装甲   | bg_plate.3 #3d443f #76807f *1      | 47000 | 4 | 最初に入る一人のための鋼の胸板。着ていれば倒れにくいが、走っても人より遅い。 | grid=4x3 kg=13 tier=4 dur=112 spd=-11 mat=steel cov=belly,neck fx=res:3
    rig_titan      | 深海艇の耐圧板リグ   | 耐圧板   | bg_plate.1 #2c3f45 #8fa3a4 *wave   | 78000 | 5 | 潜水艇の外板から切り出したチタン板を留めてある。船の名は削られていた。 | grid=4x3 kg=9.5 tier=5 dur=100 spd=-6 mat=titan cov=belly fx=fog:25,blast:25
    rig_keel       | 竜骨の複合装甲リグ   | 竜骨     | bg_plate.4 #5b3a35 #3f4a4e *anchor | 104000 | 5 | 造船所の職人が船底材を重ねて作り、物入れを十五付けた胴着。同じ物は三着しかない。 | grid=5x3 kg=14 tier=5 dur=125 spd=-9 mat=comp cov=belly,neck fx=res:4
  `),

  ...table('backpack', `
    // 6 cells
    @ 2x2 grid=3x2 spd=0
    bp_net         | 網の買い物袋         | 網袋     | bg_sack.1 #c8b98d #c8692e          | 380   | 1 | 団地の勝手口に掛かっていた網袋。畳めば拳ほどだが、中身は丸見えだ。 | 1x2 kg=0.06 fx=quiet:-15
    bp_gym         | 体操着の巾着         | 巾着     | bg_sack.0 #3f6680 #d9cfb4 *2-3     | 450   | 1 | 二年三組の誰かの体操着入れ。ひもが肩に食い込むので長くは担げない。 | 1x2 kg=0.12 fx=run:2,stam:-12
    bp_furoshiki   | 藍染めの風呂敷包み   | 風呂敷   | bg_sack.3 #34506e #d9cfb4          | 560   | 1 | 結び方しだいで何でも包める一枚の布。角にほつれを繕った跡がある。 | 1x2 kg=0.1 fx=clot:18,search:-10
    bp_maskbag     | 防毒面の布かばん     | 布かばん | bg_sling.3 #7c7a56 #2c3326 *A-6    | 820   | 1 | 白潮の警報が出るたびに配られた面のかばん。面だけがどこにもない。 | kg=0.4 fx=fog:15
    bp_tube        | 図面筒の肩掛け       | 図面筒   | bg_sling.2 #2f4f57 #a8412f *R-7    | 1300  | 2 | 設計室の図面を濡らさず運ぶ筒。細長いなりに、荷の重みをよく殺してくれる。 | kg=0.6 load=-20 grid=4x2 fx=fog:12
    // 9 cells
    @ 2x2 grid=3x3 spd=0
    bp_rice        | 米袋の背負い袋       | 米袋     | bg_sack.2 #cfc4a4 #3f5a72 *crane   | 950   | 1 | 空の米袋に荒縄を通しただけの品。作った人は今も市場の裏で寝起きしている。 | kg=0.3 spd=-2 fx=swap:-12
    bp_paperboy    | 新聞配達のかばん     | 新聞     | bg_sling.0 #8c7655 #3a332a *note   | 1200  | 1 | 最後の朝刊が一部、底に残っている。口が広く、放り込むだけで済む。 | kg=0.7 fx=toss:15,fog:-10
    bp_school      | 革の通学かばん       | 通学     | bg_day.1 #8a3b30 #4a2a22           | 1400  | 1 | 蓋の裏に時間割が貼られた通学かばん。小さいのに、革のぶんだけ重い。 | kg=1.5 spd=-2 fx=blast:18
    bp_cooler      | 釣り場の保冷袋       | 保冷袋   | bg_case.2 #4c8a80 #e4ddcc *fish    | 1500  | 1 | 釣果を冷やすための四角い袋。拭いても生臭さが抜けないので安い。 | kg=1.0 spd=-2 fx=thirst:20
    bp_post        | 郵便局の肩掛け鞄     | 郵便     | bg_sling.0 #6b3a33 #2c2320 *bird   | 2100  | 2 | 配られなかった手紙の束ごと見つかった鞄。帯が太く、荷が軽く感じる。 | kg=0.9 load=-18
    bp_bike        | 自転車便のスリング   | 自転車便 | bg_sling.1 #2d3336 #c9a13b *bolt   | 2500  | 2 | 背中に張り付くように作られた斜め掛け。坂を全力で下っても、走ってもずれない。 | kg=0.3 fx=run:3,stam:10
    bp_dry         | 小型の防水ロール袋   | 防水袋   | bg_day.2 #c9a13b #2c3436 *drop     | 2300  | 2 | 口を三度巻いて留める防水袋。川に落とした日の跡が底に一本ついている。 | kg=0.35 fx=fog:25,search:-10
    bp_firstaid    | 救護員の斜め掛け     | 救護員   | bg_sling.1 #d0cab8 #238474 *cross  | 2700  | 2 | 走りながら片手で開けられる救護かばん。中の包帯は使い切ってあった。 | kg=0.4 fx=med:22,run:2
    // 12 cells
    @ 2x3 grid=4x3 spd=0
    bp_hike        | 遠足のリュック       | 遠足     | bg_day.0 #a8412f #d6b45a *sun      | 1900  | 1 | 名札の読めない小さなリュック。底から菓子の包み紙が一枚だけ出てきた。 | kg=0.25 fx=carry:-3
    bp_basket      | 行商の背負い籠       | 背負い籠 | bg_case.0 #a98a55 #6f4631          | 1700  | 1 | 浜の女たちが干物を売り歩いた籠。硬くて潰れないが、揺れるときしむ。 | kg=1.4 spd=-2 load=-10 fx=quiet:-15
    bp_kitbag      | 水夫の円筒袋         | 水夫     | bg_duffel.2 #40566a #d9cfb4 *14    | 2000  | 1 | 十四番の寝台に吊られていた私物袋。底の物を取るには、中身をすべて出すしかない。 | 3x2 kg=0.8 spd=0 fx=quiet:12,search:-15
    bp_ferry       | 連絡船の手荷物袋     | 手荷物   | bg_duffel.0 #6a7f4e #33402c        | 2100  | 1 | 桟橋の遺失物棚で三年待っていた旅行袋。荷札には行き先だけが書いてある。 | 3x2 kg=1.5 grid=5x3 spd=-5
    bp_canvas      | 帆布の山リュック     | 帆布     | bg_day.3 #9a8a5c #6f4631           | 2700  | 2 | 帆の余り布で縫われた丈夫なリュック。濡れると重いが、破れた話は聞かない。 | kg=1.3 fx=carry:5,fog:-12
    bp_toolbag     | 工具用ボストン       | 工具用   | bg_duffel.1 #8a5a2f #2e3335 *gear  | 3000  | 2 | 鉄の道具を入れて投げても底が抜けない。帯が幅広く、重い物ほど楽に感じる。 | 3x2 kg=1.7 load=-20 spd=-3
    bp_stream      | 沢歩きの小型ザック   | 沢歩き   | bg_ruck.0 #3f7a6e #263c3c          | 3400  | 2 | 腰まで水に浸かる人のためのザック。下の穴から水が抜け、いつも軽い。 | kg=0.3 fx=fog:18
    bp_slim        | 薄型の通勤パック     | 通勤     | bg_day.4 #3b4248 #5d8780           | 4400  | 3 | 混んだ電車のための薄い鞄。背中から出っ張らず、しまう場所も取らない。 | 2x2 kg=0.5 fx=run:3,quiet:8
    // 16 cells
    @ 2x3 grid=4x4 spd=-1
    bp_kissling    | 横長の帆布ザック     | 横長     | bg_ruck.2 #87805a #5a3c28          | 3600  | 1 | 両脇が大きく張り出した昔の山のザック。狭い戸口では必ず引っかかる。 | 4x3 kg=1.9 spd=-3 load=-12 fx=swap:-12
    bp_courierbox  | 出前の保温箱         | 保温箱   | bg_case.2 #a8412f #e4ddcc *flame   | 3900  | 2 | 団地と埠頭を往復した四角い箱。冷めた汁の匂いがまだ残っている。 | 3x3 kg=1.8 spd=-3 fx=hunger:20
    bp_warehouse   | 倉庫番のデイパック   | 倉庫番   | bg_day.0 #4b5a63 #a0663a *K        | 4200  | 2 | 倉庫番が弁当と替えの靴下を入れていた鞄。何の変哲もなく、そこがいい。 | kg=1.3 spd=0 load=-10
    bp_rockfish    | 磯釣りの背負い鞄     | 磯釣り   | bg_ruck.0 #7a4f35 #2f3a40 *fish    | 4800  | 2 | 岩場で手を空けるための鞄。横の筒には釣りざおの代わりに何を差してもいい。 | kg=1.5 spd=-3 fx=swap:20
    bp_patrol      | 巡視隊の小型背嚢     | 巡視隊   | bg_tac.0 #54613f #8c7655 *07       | 5600  | 2 | 七号車に積まれていた支給品。どの物入れに何を入れるか、裏に書いてある。 | kg=1.4 load=0 spd=-2 fx=search:18
    bp_rolltop     | 荷揚げ用ロールパック | ロール袋  | bg_day.2 #33617a #d6803a          | 7200  | 3 | 船から船へ放り投げるための厚い防水袋。角が丸く、走っても背で暴れない。 | kg=1.2 load=0 spd=0 fx=fog:15,run:3
    bp_quiet       | 黒布の忍びパック     | 忍び     | bg_day.4 #22272a #6b2f2f *moon     | 8200  | 3 | 金具をすべて布に替えた黒いパック。擦れる音がせず、霧の夜によく売れる。 | kg=0.5 spd=0 fx=quiet:20,hear:8
    bp_seachest    | 船員のボストンバッグ  | 船員     | bg_duffel.0 #7a3b35 #d9cfb4 *helm  | 5000  | 2 | 半年の航海ぶんの着替えが入る旅行袋。持ち手の片方は細引きで直してある。 | 3x2 kg=1.4 spd=-2 fx=carry:5,swap:-10
    // 20 cells
    @ 3x3 grid=5x4 spd=-2
    bp_lifeboat    | 救命艇の持出袋       | 持出袋   | bg_day.2 #c8602f #e4ddcc *SOS      | 5900  | 2 | 救命艇の座席の下に括られていた大袋。水には浮くが、かさばって走りにくい。 | 4x3 kg=1.8 spd=-5 fx=fog:22
    bp_survey      | 測量隊のザック       | 測量隊   | bg_ruck.0 #b0862f #54483a *tri     | 6700  | 2 | 三脚と図面を背負って港中を歩いた隊の品。色が派手なのは事故よけだ。 | kg=2.0 spd=-3 fx=aim:6,quiet:-12
    bp_shell       | 樹脂殻の背負い箱     | 樹脂殻   | bg_case.1 #4a5558 #c9a13b *warn    | 9800  | 3 | 計測器を守るための硬い殻。背当てが厚く、重い荷でも腰にこたえない。 | kg=3.4 load=-16 spd=-4 fx=blast:30
    bp_threeday    | 突入班の三日背嚢     | 三日     | bg_tac.1 #3c4346 #a8412f *3        | 9000  | 3 | 三日ぶんの弾と水を入れて走るための背嚢。帯で締めれば中身が動かない。 | kg=1.5 spd=0 fx=run:3,thirst:15
    bp_falsefloor  | 二重底の密輸パック   | 二重底   | bg_tac.2 #5a4a3c #33291f *x        | 14500 | 4 | 底板の下にもう一つ物入れがある。見つかりにくいうえ、棚でも場所を取らない。 | 2x3 kg=1.6 spd=-2 grid=5x5 fx=quiet:12
    // 25 cells
    @ 3x4 grid=5x5 spd=-3
    bp_ironframe   | 鉄枠の旧式背嚢       | 鉄枠     | bg_ruck.1 #6b6a4a #7d8582          | 8900  | 2 | 祖父の代の鉄枠に帆布を張った背嚢。枠は重いが、荷は軽く感じる。 | kg=4.2 load=-24 spd=-5
    bp_shoiko      | 炭焼きの背負子       | 背負子   | bg_ruck.3 #9a7a4a #5d6b48 *mount   | 9600  | 3 | 木枠に縄で荷を括る昔ながらの道具。背負い方さえ覚えれば、荷の重さが消える。 | kg=2.4 load=-32 spd=-6 fx=search:-12
    bp_coast       | 海岸縦走のザック     | 縦走     | bg_ruck.4 #3e6470 #d6b45a          | 12500 | 3 | 岬から岬へ三日歩く人のためのザック。背が高く幅が細いので、やぶに強い。 | 2x4 kg=1.8 spd=-4 fx=stam:15,quiet:10
    bp_ambulance   | 救護隊の大型背嚢     | 救護隊   | bg_tac.0 #2f6f66 #d9e0d6 *cross    | 11000 | 3 | 担架の入れない路地へ薬を運んだ背嚢。中の仕切りはすべて外せる。 | 3x3 kg=2.2 spd=-4 fx=med:25,clot:15
    // 30 cells
    @ 3x4 grid=5x6 spd=-4
    bp_frogman     | 潜水班の大型ダッフル | 潜水班   | bg_duffel.1 #2f4f57 #c8692e *drop  | 14000 | 3 | 足ひれと重りを入れて船縁から落とす袋。横に長く、担ぐと半身がふさがる。 | 4x3 kg=2.4 grid=6x5 spd=-5 fx=fog:22,swap:-15
    bp_winterer    | 観測隊の越冬ザック   | 越冬     | bg_ruck.4 #8a3b30 #4a5a78 *snow    | 17500 | 3 | 灯台の観測員が冬ごもりに使った赤いザック。吹雪でも見失わない。 | kg=2.6 fx=hunger:20,fog:15,quiet:-12
    bp_transport   | 封鎖隊の輸送背嚢     | 輸送     | bg_tac.1 #6d7550 #d9cfb4 *W-3      | 21000 | 4 | 検問所へ弾薬を担ぎ上げるための背嚢。腰帯が太く、三割の荷は腰が持つ。 | kg=3.4 load=-30 spd=-5
    // 35 cells and more
    @ 3x4 grid=5x7 spd=-6
    bp_alloyframe  | 軽合金の枠付きパック | 軽合金   | bg_ruck.1 #3f5a4e #c0c6c0 *star4   | 32000 | 4 | 航空機の廃材で枠を組んだ背負い具。空なら指二本で持ち上がる。 | kg=0.9 load=-20 spd=-3 fx=quiet:-12
    bp_rigger      | 高所作業の荷揚げ袋   | 高所     | bg_tac.2 #b5652f #2d3336 *arrow    | 25500 | 4 | 塔の上まで綱で引き上げられた作業袋。帯という帯が二重に縫われている。 | 4x4 kg=3.2 load=0 fx=carry:6
    bp_overwinter  | 長期滞在の大背嚢     | 長期     | bg_ruck.2 #4f5c66 #2c2a28 *moon    | 46000 | 5 | ひと冬を霧の中で越した男の背嚢。脇の袋には種芋が三つ残っていた。 | 4x4 grid=6x7 kg=3.4 spd=-7 fx=fog:25,hunger:22
    bp_whaleback   | 沖渡しの遠征パック   | 遠征     | bg_ruck.4 #2f3f4a #a8412f *wave    | 76000 | 5 | 船を一隻空にするつもりで作られた最大の背嚢。満杯なら、走ろうと思わないこと。 | 4x5 grid=6x8 kg=3.8 load=-14 spd=-9 fx=carry:8,stam:-15
  `),

  ...table('key', `
    // ---- port: apartments (tier 1)
    @ kg=0.02
    key_port_01 | 団地北棟102号室の鍵 | 102号 | key_flat.0 #bf9343 *102           | 1300  | 1 | 霧浜団地の北棟、西から二部屋目。玄関脇のロッカーに、置いていった上着がある。 | lock=port_01 n=30
    key_port_02 | 北棟104号室の押入れの鍵 | 104号 | key_flat.1 #4f7350 *104        | 1400  | 1 | 北棟の東の端の部屋。押入れの木箱に、運びきれなかった暮らしが詰まっている。 | lock=port_02 n=28
    key_port_03 | 団地自治会の書類棚の鍵 | 自治会 | key_tag.0 #a9784a *会         | 2300  | 1 | 団地の東棟、南側の集会室の隅。帳簿と古い図面、たまに会費の残り。 | lock=port_03 n=24 kg=0.06
    key_port_04 | 南棟配管工の工具箱の鍵 | 南棟 | key_tube.0 #c8692e *S4          | 1800  | 1 | 団地の南棟、東端の部屋に住んだ配管工のもの。工具箱だけは鍵をかけて出た。 | lock=port_04 n=26
    // port: old quarantine headquarters (tier 3)
    key_port_05 | 検疫本部 更衣小屋の鍵 | 更衣 | key_brass.0 #8b9493 #2f4a63 *31  | 13500 | 3 | 旧検疫本部の敷地、北東の角の小屋。三十一番の札が付いた当直員のロッカーが開く。 | lock=port_05 n=10 kg=0.04
    key_port_06 | 北西詰所の銃器カード  | 北西詰所 | key_card.3 #c9a13b #a8412f *G1 | 34000 | 4 | 本部の西柵を入ってすぐ北の詰所。壁際の武器ケースはこのカードしか受けつけない。 | lock=port_06 n=5 kg=0.01
    key_port_07 | 検疫記録室 第一書架の鍵 | 記録室 | key_ward.0 #5d6461 #ddd5bf *一 | 17000 | 3 | 本部本棟の南西、記録室の北の壁。封鎖が決まった週の書類がそろっているという。 | lock=port_07 n=9 kg=0.05
    key_port_08 | 隔離室の薬品棚カード  | 隔離室 | key_card.0 #238474 #e4ddcc *隔  | 21000 | 4 | 本棟の南側、縦に細長い隔離室。入って右上の医療棚に、使われなかった薬が残る。 | lock=port_08 n=7 kg=0.01
    key_port_09 | 検疫本部長の金庫番号  | 本部長 | key_note.0 #d8bd55 *4718         | 45000 | 5 | 記録室の南東の隅にある金庫の番号。本部長は、最後まで自分の字で残していた。 | lock=port_09 n=4 kg=0.01
    key_port_10 | 検体室の試薬庫カード  | 検体室 | key_card.2 #5d8780 #2f3434 *B2  | 23000 | 4 | 本棟の南東の端、検体室のいちばん奥。白潮を調べた薬品と器具が眠っている。 | lock=port_10 n=6 kg=0.01
    key_port_11 | 押収品箱の封印鍵      | 押収品 | key_safe.1 #7a6a4a #a8412f *封   | 12500 | 3 | 本部の東柵に寄せて置かれた木箱。検問で取り上げた品が、仕分けも済まずに入っている。 | lock=port_11 n=8 kg=0.06
    key_port_12 | 本部車両係の工具箱の鍵 | 車両係 | key_flat.4 #2f3434 #bf9343 *V    | 14500 | 3 | 旧検疫本部の南西、西柵の内側に出しっぱなしの工具箱。巡回車の部品も混じる。 | lock=port_12 n=10
    key_port_13 | 南警備棟の武器庫証    | 南警備 | key_card.1 #2f4a63 #c9a13b *SEC  | 36000 | 4 | 本棟の南に離れて立つ小さな警備棟。写真の男の顔は、霧の湿気で消えかけている。 | lock=port_13 n=4 kg=0.02
    // port: rail yard (tier 2)
    key_port_14 | 保線班の工具箱の鍵    | 保線班 | key_valve.0 #c9a13b *14          | 5400  | 2 | 貨物ヤードの北寄り、コンテナの列に挟まれた空き地。枕木用の重い道具が入る。 | lock=port_14 n=18 kg=0.4
    key_port_15 | 荷札なし貨物の鍵      | 荷札なし | key_punch.0 #cdb27c #3f6680 *N0 | 4600  | 2 | 貨物ヤードの中ほど、西のコンテナ列の脇。送り主も宛先も書かれていない木箱だ。 | lock=port_15 n=16 kg=0.01
    key_port_16 | 操車係詰所のロッカー鍵 | 操車係 | key_ring.0 #3f6680 #bf9343 *22   | 5200  | 2 | 貨物ヤードの南東の詰所、北東の角。防寒着と呼び笛、それに誰かの給料袋。 | lock=port_16 n=20 kg=0.08
    // port: clinic (tier 2)
    key_port_17 | 診療所薬局の戸棚の鍵  | 薬局 | key_flat.3 #bf9343 #238474 *薬     | 8200  | 3 | 霧浜診療所の本館、東端の薬局。入って左上の戸棚に、よく出る薬がしまってある。 | lock=port_17 n=14
    key_port_18 | 診療所別館の備蓄箱の鍵 | 別館 | key_fob.0 #e4ddcc #238474 *別     | 4900  | 2 | 診療所の東に建つ別館の南東の角。毛布と水と、数え間違えた缶詰の木箱。 | lock=port_18 n=18
    key_port_19 | 診療所の夜間金庫の鍵  | 夜間金庫 | key_safe.0 #bf9343 #3e6470 *夜 | 13500 | 3 | 薬局の奥、南東の隅にある小さな金庫。往診の現金と、預かり物の貴金属が入る。 | lock=port_19 n=8 kg=0.06
    key_port_20 | 霧浜診療所 カルテ庫の鍵 | カルテ | key_tag.1 #d2c39c #238474 *カ   | 6600  | 2 | 本館の西、広い待合室の南西の隅の棚。名前の欄だけ切り抜かれたカルテがある。 | lock=port_20 n=16 kg=0.05
    // port: seaside park, container yard
    key_port_21 | 公園管理小屋の物置の鍵 | 公園 | key_tag.2 #7d8a5a #c9a13b *池     | 1500  | 1 | 臨海公園の池の北東にある管理小屋。木箱には売れ残りの花火と貸しボートの備品。 | lock=port_21 n=30 kg=0.08
    key_port_22 | 検数事務所の台帳棚の鍵 | 検数 | key_punch.1 #b9c0a8 #a8412f *C22  | 6200  | 2 | コンテナヤード北西の小さな事務所。どの箱に何が入っていたか、台帳は知っている。 | lock=port_22 n=15 kg=0.01
    key_port_23 | 荷役六班の工具箱の札  | 六班 | key_brass.2 #b8693f *六            | 5700  | 2 | コンテナヤードの南、西から二列目の箱の中の細い通路。北の口から入って突き当たり。 | lock=port_23 n=18 kg=0.05
    // port: harbour office (tier 2)
    key_port_24 | 港湾総務課の棚の鍵    | 総務課 | key_flat.2 #98a19d *総           | 6000  | 2 | 港湾管理事務所の北西の部屋、入って左上の棚。判子の押された申請書の山。 | lock=port_24 n=18
    key_port_25 | 入出港記録棚のカード  | 入出港 | key_card.0 #2f4a63 #c9a13b *P25   | 7400  | 3 | 管理事務所の北東の部屋。封鎖の夜に港を出た船の名が、ここにだけ残っている。 | lock=port_25 n=12 kg=0.01
    key_port_26 | 港湾会計の金庫の鍵    | 会計 | key_safe.2 #6a7371 #7a2f2a *会計   | 14000 | 4 | 管理事務所の南側、西から二つ目の部屋。係留料は最後の月まで集金されていた。 | lock=port_26 n=7 kg=0.09
    key_port_27 | 落とし物保管箱の鍵    | 落とし物 | key_note.1 #ded8c4 #7a2f2a *319 | 4300  | 2 | 管理事務所の南側、東から二つ目の部屋。持ち主の現れなかった品が木箱に積まれている。 | lock=port_27 n=14 kg=0.01
    key_port_28 | 港湾局 夜勤ロッカーの鍵 | 夜勤 | key_ring.2 #5d8780 #bf9343 *N8    | 5000  | 2 | 管理事務所の南東の角部屋。夜勤明けに着替えるはずだった服が掛かっている。 | lock=port_28 n=18 kg=0.07
    // port: fish market (tier 1)
    key_port_29 | 仲買人の木箱の鍵      | 仲買 | key_tag.3 #b28a54 *丸              | 1700  | 1 | 旧魚市場の競り場、北西の角。秤と札束を入れたという木箱は、今は半分空だ。 | lock=port_29 n=28 kg=0.07
    key_port_30 | 市場組合の書類棚の鍵  | 組合 | key_ward.1 #7a5a3a #d9cfb4 *組     | 2500  | 1 | 旧魚市場の南東にある別棟、西側の部屋。水揚げの帳面に、妙な数字が混じる。 | lock=port_30 n=22 kg=0.05
    key_port_31 | 市場の売上金庫の番号  | 売上 | key_note.2 #9f7d52 *0830           | 4900  | 2 | 市場の南東の別棟、東側の部屋。番号は初競りの日付だと、皆が知っていた。 | lock=port_31 n=10 kg=0.02
    key_port_32 | 製氷係の工具箱の鍵    | 製氷 | key_tube.2 #4c7f96 #d9cfb4 *氷     | 1900  | 1 | 競り場の南西の角、氷を割っていた場所。錆びた手鉤の下に、まともな工具がある。 | lock=port_32 n=26
    key_port_33 | 競り人のロッカー札    | 競り人 | key_brass.1 #bf9343 *88          | 1600  | 1 | 競り場の南の壁、西寄りに立つロッカー。八十八番は声のいちばん大きな男だった。 | lock=port_33 n=30 kg=0.04
    // port: quays and the ship Chidori-maru
    key_port_34 | 中央埠頭 荷役係の鍵束 | 荷役係 | key_ring.1 #c8692e #5d6461 *Q    | 2000  | 1 | 中央埠頭の西にある倉庫、北の壁の中央。どの鍵が合うかは試すしかない。 | lock=port_34 n=25 kg=0.15
    key_port_35 | 千鳥丸 海図棚の鍵     | 海図棚 | key_ship.0 #b98a55 #2f4a63 *千鳥  | 8800  | 3 | 東岸壁に着いたままの貨物船、千鳥丸。西端の船室に、沖の抜け道を記した海図がある。 | lock=port_35 n=12 kg=0.08
    key_port_36 | 千鳥丸 船員室の鍵     | 千鳥丸 | key_ship.1 #2f5a63 #d6b45a *5     | 5600  | 2 | 千鳥丸の海図棚と同じ船室、南西の角のロッカー。甲板員五人で一つを使っていた。 | lock=port_36 n=16 kg=0.07

    // ---- refinery: tank farm (tier 1)
    key_refinery_01 | 検尺係の木箱の鍵      | 検尺係 | key_tag.0 #8a6a45 #a8412f *20 | 1500  | 1 | 貯蔵タンク群の北、東側のタンクの裏手に置かれた木箱。油の深さを測る縄が入る。 | lock=refinery_01 n=30 kg=0.06
    key_refinery_02 | 西塀配管の保守箱の鍵  | 西塀 | key_valve.1 #4f7350 *W2         | 1700  | 1 | 貯蔵タンク群の西塀沿い、北西のタンクの足もと。継ぎ手と漏れ止めの道具がある。 | lock=refinery_02 n=30 kg=0.5
    key_refinery_03 | バルブ点検箱の鍵      | 点検箱 | key_valve.2 #3f6680 #d9cfb4 *3 | 1900  | 1 | 北東のタンクの南、寝かせた配管のすぐ下。点検は三日おきと蓋に書いてある。 | lock=refinery_03 n=26 kg=0.5
    // refinery: flare tower (tier 2)
    key_refinery_04 | フレア塔 火傷薬の棚の鍵 | 火傷薬 | key_flat.1 #238474 *F4       | 7800  | 3 | フレア塔の北東にある監視小屋、東の壁の医療棚。火の番には火傷がつきものだ。 | lock=refinery_04 n=14
    key_refinery_05 | 点火装置の工具箱の鍵  | 点火 | key_tube.1 #bf9343 *flame       | 6000  | 2 | フレア塔の北西、柵の角の内側。消えた火を点け直すための道具がそろう。 | lock=refinery_05 n=18
    key_refinery_06 | 火の番のロッカー札    | 火の番 | key_brass.3 #b8693f #2f3434 *6 | 5000  | 2 | フレア塔の監視小屋、南東の角。火の番は交代のたびに煙草を一本入れていった。 | lock=refinery_06 n=20 kg=0.05
    // refinery: dispatch (tier 1)
    key_refinery_07 | 出荷伝票棚の鍵        | 伝票棚 | key_flat.2 #bf9343 *出       | 2400  | 1 | 出荷場の東の事務所、北の壁際。どの油がどこへ消えたか、控えだけは正直だ。 | lock=refinery_07 n=24
    key_refinery_08 | 計量係のロッカーの鍵  | 計量係 | key_tube.0 #4f7350 *kg       | 1600  | 1 | 出荷場の東の事務所、北東の角。計量係は自分の弁当まで量っていたという。 | lock=refinery_08 n=30
    key_refinery_09 | 運転手休憩所の薬箱の鍵 | 休憩所 | key_ring.0 #238474 #98a19d *休 | 3000  | 2 | 出荷場の西にある細長い小屋、東の壁。眠気覚ましと腰の湿布がよく減った。 | lock=refinery_09 n=20 kg=0.08
    key_refinery_10 | 北搬出門の積み残しの鍵 | 積み残し | key_punch.0 #d6cbb0 #4f7350 *18 | 1400 | 1 | 北搬出門から南へ下る道の東脇。最後の便に載らなかった木箱が一つある。 | lock=refinery_10 n=28 kg=0.01
    // refinery: control building (tier 3)
    key_refinery_11 | 制御棟 東翼のロッカー鍵 | 東翼 | key_fob.1 #2f3434 #a8412f *E11 | 14000 | 3 | 中央制御棟の東翼、北の部屋の北東の角。制御員の私物は、急いで出た形のままだ。 | lock=refinery_11 n=10 kg=0.04
    key_refinery_12 | 計器室の薬品棚カード  | 計器室 | key_card.4 #4c7f96 #e4ddcc *M12 | 19500 | 3 | 制御棟の西翼、北西の部屋の奥。角の欠けたカードだが、読み取り機は通る。 | lock=refinery_12 n=6 kg=0.01
    key_refinery_13 | 制御盤裏の銃器ケース証 | 盤裏 | key_card.3 #a8412f #d9cfb4 *13  | 40000 | 5 | 制御棟の中央広間、保管庫の扉の南東。盤の裏にあるので、知らなければ通り過ぎる。 | lock=refinery_13 n=4 kg=0.01
    key_refinery_14 | 非常電源室の救護棚の鍵 | 電源室 | key_flat.3 #98a19d #c9a13b *bolt | 20000 | 3 | 制御棟の南東寄り、非常電源の西隣の小部屋。感電の手当てに使う薬が残る。 | lock=refinery_14 n=8
    key_refinery_15 | 運転日誌の書庫の鍵    | 日誌 | key_ward.3 #6a4630 #d9cfb4 *誌   | 16500 | 3 | 制御棟の西翼、南西の角の棚。止まる直前の三日ぶんだけ、頁が破り取られている。 | lock=refinery_15 n=9 kg=0.05
    key_refinery_16 | 夜勤班長の暗証メモ    | 班長 | key_note.3 #6e929b *2214         | 13000 | 3 | 制御棟の南中央の部屋、南東の角のロッカー。家族写真の余白に番号が書いてある。 | lock=refinery_16 n=9 kg=0.01
    // refinery: cooling ponds (tier 2)
    key_refinery_17 | 冷却槽 岸番の銃箱の鍵 | 岸番 | key_safe.1 #98a19d #2f4a63 *17   | 12500 | 4 | 冷却槽の北東、海に落ちる縁のすぐ手前。岸番は泳いでくる者を見張っていた。 | lock=refinery_17 n=7 kg=0.06
    key_refinery_18 | 循環ポンプの工具箱の鍵 | 循環 | key_valve.0 #3f6680 #98a19d *P1 | 5500  | 2 | 冷却槽の北の丸い槽、その西側の配管沿い。羽根車を外すための鍵を兼ねている。 | lock=refinery_18 n=18 kg=0.45
    key_refinery_19 | 水質検査の薬品箱の鍵  | 水質 | key_tube.2 #238474 #c9a13b *pH   | 7200  | 2 | 冷却槽の南東、海寄りの角に置かれた医療棚。試薬と一緒に、飲める水の表がある。 | lock=refinery_19 n=15
    // refinery: pump house (tier 1)
    key_refinery_20 | ポンプ室運転員の鍵    | 運転員 | key_brass.0 #bf9343 *P7        | 1700  | 1 | 送油ポンプ室の東の部屋、北の壁のロッカー。耳栓だけは箱いっぱいある。 | lock=refinery_20 n=30 kg=0.04
    key_refinery_21 | 放水路の水番箱の鍵  | 放水路 | key_tag.1 #7f6b4a *水          | 1300  | 1 | 西放水路から北東へ少し。貯水池の南の空き地に、水番の木箱だけが残った。 | lock=refinery_21 n=32 kg=0.05
    key_refinery_22 | ポンプ室警備の銃箱の鍵 | 送油警備 | key_ward.2 #4a5452 #a8412f *22 | 4900 | 2 | 送油ポンプ室の東の部屋、南西の角。油泥棒が増えた冬に据えられた。 | lock=refinery_22 n=12 kg=0.05
    key_refinery_23 | 南貯水池の堰番の鍵    | 堰番 | key_valve.1 #c8692e *5          | 2100  | 1 | 送油ポンプ室の南西、塀と貯水池に挟まれた隅の工具箱。堰を上げる道具が入る。 | lock=refinery_23 n=24 kg=0.5
    // refinery: tanker jetty (tier 2)
    key_refinery_24 | 桟橋見張り台の銃箱の鍵 | 見張り | key_fob.3 #3a4146 #c9a13b *24  | 13000 | 4 | タンカー桟橋の北東、板敷きの中央。見張りは海ではなく、陸のほうを向いていた。 | lock=refinery_24 n=6 kg=0.04
    key_refinery_25 | 荷主事務所の金庫番号  | 荷主 | key_note.4 #7a2f2a *7-31         | 14000 | 4 | タンカー桟橋の付け根の事務所、北東の角の金庫。飲み屋の紙マッチに番号がある。 | lock=refinery_25 n=6 kg=0.01
    key_refinery_26 | 桟橋作業員のロッカー鍵 | 桟橋員 | key_ship.2 #3e6470 #c8692e *26 | 4800  | 2 | 桟橋の事務所、西の部屋の南東の角。救命具と、塩で固まった手袋が入っている。 | lock=refinery_26 n=18 kg=0.08
    key_refinery_27 | 船積書類の棚のカード  | 船積 | key_card.2 #7a5a3a #c9a13b *B/L  | 7600  | 3 | 桟橋の事務所、東の部屋の南端。積み荷の行き先に、この港の名が一度も出てこない。 | lock=refinery_27 n=12 kg=0.01
    key_refinery_28 | 係船具の木箱の鍵      | 係船具 | key_ship.0 #a07848 #c9a13b *綱 | 4500  | 2 | タンカー桟橋の南東の端、海に突き出た一角。太い索と滑車が木箱に収まっている。 | lock=refinery_28 n=18 kg=0.08
    // refinery: repair shop (tier 2)
    key_refinery_29 | 整備一番台の工具箱の鍵 | 一番台 | key_flat.4 #a8412f #98a19d *1  | 6200  | 2 | 整備工場の車庫、北西の角。工具は形どおりに並べて返すのが決まりだった。 | lock=refinery_29 n=18
    key_refinery_30 | 整備工場長の金庫の鍵  | 工場長 | key_safe.0 #5d6461 #c9a13b *長 | 13800 | 4 | 整備工場の北東の部屋、奥の角の金庫。部品代の釣り銭を、妙に貯め込んでいた。 | lock=refinery_30 n=7 kg=0.07
    key_refinery_31 | 整備工場の救急棚の鍵  | 工場救急 | key_flat.0 #98a19d *救       | 7000  | 3 | 整備工場の南東の部屋、北東の角。指を挟んだ者から順に使った包帯の残り。 | lock=refinery_31 n=14
    key_refinery_32 | 整備士九番のロッカー札 | 九番 | key_brass.2 #8b9493 #a8412f *九 | 4700  | 2 | 整備工場の車庫、南西の角のロッカー。九番の整備士は、いい革靴を持っていた。 | lock=refinery_32 n=20 kg=0.05
    key_refinery_33 | 整備台帳の棚の鍵      | 台帳 | key_punch.2 #8b9493 #3e6470 *台  | 6400  | 2 | 整備工場の南東の部屋、南の壁際。直した車の持ち主が、番号で記されている。 | lock=refinery_33 n=16 kg=0.05
    // refinery: pipe gallery (tier 1)
    key_refinery_34 | 配管継手の木箱の鍵    | 継手 | key_ring.2 #a8412f #98a19d *継   | 1600  | 1 | 配管回廊の東端、大通りに出る手前。箱の中身は継手ばかりだが、真鍮は売れる。 | lock=refinery_34 n=30 kg=0.07
    key_refinery_35 | 漏洩点検員の工具箱の鍵 | 漏洩 | key_fob.2 #c9a13b #2f3434 *35   | 2000  | 1 | 配管回廊の西、積まれたコンテナのすぐ東。手首に巻く札が、そのまま鍵になる。 | lock=refinery_35 n=25 kg=0.04
    key_refinery_36 | 回廊夜警の銃箱の鍵    | 回廊 | key_ward.0 #8a6a35 #2f4a63 *36   | 5000  | 2 | 配管回廊の南西、二段積みのコンテナの東脇。夜警は猫にだけ優しかったらしい。 | lock=refinery_36 n=12 kg=0.05

    // ---- shipyard: steel yard (tier 1)
    key_shipyard_01 | 番線置場の木箱の鍵    | 番線 | key_brass.1 #98a19d #4f7350 *17  | 1200  | 1 | 鋼材置場の北側、鋼材の山と山のあいだ。束ねるための針金と、忘れられた手袋。 | lock=shipyard_01 n=34 kg=0.04
    key_shipyard_02 | 玉掛け班のロッカーの鍵 | 玉掛け | key_tag.0 #6d5a3f #c9a13b *玉   | 1600  | 1 | 鋼材置場の事務所、北東の角のロッカー。合図の笛は今もよく鳴る。 | lock=shipyard_02 n=30 kg=0.06
    key_shipyard_03 | 鋼材検査成績の棚の鍵  | 検査 | key_flat.1 #3f6680 *Fe          | 2300  | 1 | 鋼材置場の事務所、南東の角。書き換えられた成績書の束は、今も誰かが欲しがる。 | lock=shipyard_03 n=24
    // shipyard: goods entrance (tier 1)
    key_shipyard_04 | 搬入口守衛のロッカー鍵 | 守衛 | key_tube.0 #7a2f2a *守          | 1700  | 1 | 資材搬入区の西の建物、北東の角。守衛の外套は厚く、ポケットは深い。 | lock=shipyard_04 n=28
    key_shipyard_05 | 搬入伝票の棚の鍵      | 搬入 | key_punch.1 #c7b48c #3f6680 *5   | 2200  | 1 | 資材搬入区の東の建物、北西の角の棚。資材搬出門のすぐ東なので帰りに寄れる。 | lock=shipyard_05 n=22 kg=0.01
    key_shipyard_06 | 搬入区の救急棚の鍵    | 搬入救急 | key_fob.0 #238474 #e4ddcc *急 | 3100  | 2 | 資材搬入区の西の建物、南東の角の医療棚。足に物を落とす者が多かった。 | lock=shipyard_06 n=20
    // shipyard: outfitting shop (tier 2)
    key_shipyard_07 | 艤装工場 洗眼室の棚の鍵 | 洗眼室 | key_flat.2 #5d8780 *eye       | 7600  | 3 | 艤装工場の西の棟、北西の角。切り粉の入った目を洗う水と、薬の棚がある。 | lock=shipyard_07 n=14
    key_shipyard_08 | 精密部品庫の金庫の鍵  | 精密部品 | key_safe.2 #bf9343 #2f3434 *N08 | 14000 | 4 | 艤装工場の東の棟、北西の角の金庫。羅針盤の部品は、同じ重さの銀より高い。 | lock=shipyard_08 n=7 kg=0.09
    key_shipyard_09 | 工場警備の銃箱のカード | 工場警備 | key_card.4 #4b5a4a #c8692e *G9 | 12800 | 4 | 艤装工場の東の棟、北東の角。割れたカードをテープで継いで使っていたらしい。 | lock=shipyard_09 n=6 kg=0.01
    key_shipyard_10 | 電装班のロッカー鍵    | 電装班 | key_ring.0 #c9a13b #b8693f *電 | 5100  | 2 | 艤装工場の東の棟、南西の角。銅線の切れ端をこっそり溜めた者がいる。 | lock=shipyard_10 n=20 kg=0.08
    // shipyard: assembly hall (tier 3)
    key_shipyard_11 | 組立棟 医務室の棚カード | 医務室 | key_card.1 #238474 #a8412f *MED | 22000 | 4 | 船体組立棟の北西の部屋、入ってすぐの医療棚。写真の船医は、少し笑っている。 | lock=shipyard_11 n=6 kg=0.02
    key_shipyard_12 | 組立棟 警備主任の鍵   | 警備主任 | key_safe.0 #4a5452 #a8412f *主 | 42000 | 5 | 船体組立棟の北東の部屋、奥の角の武器ケース。主任は鍵を首から離さなかった。 | lock=shipyard_12 n=4 kg=0.08
    key_shipyard_13 | 溶接工十二番の札      | 十二番 | key_brass.3 #bf9343 *12        | 12500 | 3 | 船体組立棟の南西の部屋、北西の角のロッカー。面と革手袋に、溶接の跡が残る。 | lock=shipyard_13 n=12 kg=0.05
    key_shipyard_14 | 組立棟 南救護棚の鍵   | 南救護 | key_ward.1 #98a19d #238474 *南  | 18500 | 3 | 船体組立棟の南西の部屋、南東の隅。溶接で焼けた目のための薬が、まだ冷たい。 | lock=shipyard_14 n=8 kg=0.05
    key_shipyard_15 | 船体線図の保管棚の鍵  | 線図 | key_punch.2 #b8693f #2f4a63 *L15 | 17500 | 3 | 船体組立棟の南東の部屋、南西の角。最後の船の線図は、途中で引くのをやめている。 | lock=shipyard_15 n=8 kg=0.05
    // shipyard: crane tracks (tier 2)
    key_shipyard_16 | 一号クレーンの銃箱の鍵 | 一号 | key_ward.3 #c9a13b #2f3434 *C1  | 11500 | 3 | クレーン軌道の北、輪になった一号の脚の内側。上から狙うために置かれた箱だ。 | lock=shipyard_16 n=8 kg=0.05
    key_shipyard_17 | 西塀の軌条部品箱の鍵  | 軌条 | key_tag.2 #8f6b48 *31           | 4200  | 2 | クレーン軌道の西の端、塀ぎわの木箱。軌条を留める犬釘がぎっしり入る。 | lock=shipyard_17 n=20 kg=0.08
    key_shipyard_18 | クレーン運転士の鍵    | 運転士 | key_fob.1 #c9a13b #2f3434 *RUN | 5300  | 2 | クレーン軌道の東、組立棟の西壁の手前。運転士は茶筒を二つも置いていた。 | lock=shipyard_18 n=18 kg=0.04
    // shipyard: dry dock (tier 2)
    key_shipyard_19 | ドック門扉の工具箱の鍵 | 門扉 | key_valve.2 #a8412f *19         | 6100  | 2 | 第一乾ドックの東の縁、北寄りの角。門扉を手で動かすための工具がそろっている。 | lock=shipyard_19 n=16 kg=0.6
    key_shipyard_20 | 渠底の救急棚の鍵      | 渠底 | key_tube.1 #238474 *底          | 7000  | 3 | 第一乾ドックの底、西寄り。造りかけの船のすぐ南に、足場番の救急棚がある。 | lock=shipyard_20 n=14
    key_shipyard_21 | 乾ドック警備の銃箱番号 | 乾ドック | key_note.0 #a9c08a #7a2f2a *9035 | 12000 | 4 | 第一乾ドックの底、南東の角。潮が入れば沈む場所なので、誰も長居しなかった。 | lock=shipyard_21 n=6 kg=0.01
    // shipyard: outfitting quay (tier 2)
    key_shipyard_22 | 岸壁先端の銃箱カード  | 岸壁先端 | key_card.2 #a8412f #2f3434 *Q9 | 12600 | 4 | 艤装岸壁の東の突端、起重機船のすぐ北。霧の晴れ間に沖まで見通せる場所だ。 | lock=shipyard_22 n=6 kg=0.01
    key_shipyard_23 | 艤装詰所の銃箱の鍵    | 艤装詰所 | key_flat.3 #5d6461 #a8412f *23 | 11800 | 3 | 艤装岸壁の建物、西の広間の北東の角。窓に近く、見張りの椅子がまだそばにある。 | lock=shipyard_23 n=8
    key_shipyard_24 | 船主監督の金庫番号    | 監督 | key_note.3 #a58a5c #6b2f2f *5-06 | 14000 | 4 | 艤装岸壁の建物、東の部屋の北東寄り。監督は進水の日の写真に番号を書き残した。 | lock=shipyard_24 n=6 kg=0.01
    key_shipyard_25 | 艤装員三班の鍵束      | 三班 | key_ring.1 #4f7350 #8b9493 *三  | 5200  | 2 | 艤装岸壁の建物、西の広間の南西の角。三班のロッカーには合鍵が多すぎた。 | lock=shipyard_25 n=20 kg=0.15
    key_shipyard_26 | 船医の薬品棚の鍵      | 船医 | key_ship.1 #238474 #e4ddcc *医   | 8400  | 3 | 艤装岸壁の建物、東の部屋の南の壁。乗る船ができず、船医は棚だけを整えていた。 | lock=shipyard_26 n=12 kg=0.07
    key_shipyard_27 | 係船機の工具箱の鍵    | 係船機 | key_ship.2 #2f4a63 #4f7350 *102 | 5800  | 2 | 艤装岸壁の南東の端、鋼材の山の北東。ウインチの歯車と油差しが入っている。 | lock=shipyard_27 n=16 kg=0.08
    // shipyard: paint and welding (tier 2)
    key_shipyard_28 | 塗装工のロッカー鍵    | 塗装工 | key_flat.1 #c8692e *28         | 4900  | 2 | 塗装・溶接棟の西の工場、北東の角。取っ手に七色の指の跡が付いている。 | lock=shipyard_28 n=20
    key_shipyard_29 | 色見本帳の棚の鍵      | 色見本 | key_fob.3 #7a4f63 #d9cfb4 *色   | 5900  | 2 | 塗装・溶接棟の東の工場、北の壁の書類棚。船の色の配合は、会社ごとの秘密だった。 | lock=shipyard_29 n=16 kg=0.04
    key_shipyard_30 | 材料費の金庫の鍵      | 材料費 | key_safe.1 #bf9343 #2f3434 *材  | 13500 | 3 | 塗装・溶接棟の東の工場、北東の角の金庫。塗料の代金より多い現金があったという。 | lock=shipyard_30 n=8 kg=0.07
    key_shipyard_31 | 溶剤中毒の手当棚の鍵  | 溶剤 | key_tube.2 #c9a13b #a8412f *warn | 6800  | 3 | 塗装・溶接棟の西の工場、南西の角の医療棚。気分が悪くなる前に使えとある。 | lock=shipyard_31 n=14
    key_shipyard_32 | 防食亜鉛の木箱の鍵    | 亜鉛 | key_brass.0 #6a7371 #c8692e *Zn  | 4400  | 2 | 塗装・溶接棟の南の屋外、鋼材の東隣の木箱。船底に付ける亜鉛の塊は地金になる。 | lock=shipyard_32 n=18 kg=0.05
    // shipyard: south slipway (tier 1)
    key_shipyard_33 | 進水係の救急棚の鍵    | 進水係 | key_tag.3 #6f8f88 #c9a13b *進   | 3200  | 2 | 南船台の東にある小屋、北東の角。進水の日は必ず誰かが転んだものだ。 | lock=shipyard_33 n=20 kg=0.07
    key_shipyard_34 | 盤木番の工具箱の鍵    | 盤木 | key_tag.1 #5a4433 #d9cfb4 *盤    | 1800  | 1 | 南船台の西、盤木で囲まれた枠の中。船を支える木を締める楔と槌が入る。 | lock=shipyard_34 n=28 kg=0.06
    key_shipyard_35 | 進水式の記念品棚の鍵  | 進水式 | key_ward.2 #bf9343 #3e6470 *式 | 2600  | 1 | 南船台の小屋、南西の角の書類棚。招待状の束の下に、配られなかった記念品。 | lock=shipyard_35 n=20 kg=0.05
    key_shipyard_36 | 綱取り係のロッカー鍵  | 綱取り | key_ship.0 #c0a070 #4f7350 *36  | 1500  | 1 | 南船台の南西、塀ぎわに一つだけ立つロッカー。濡れた綱の匂いがしみついている。 | lock=shipyard_36 n=30 kg=0.08
    // ---- cape: Kamomezaki Quarantine Cape (36 keys)
    key_cape_01     | 検疫受付の救急棚の鍵       | 受付救急   | key_fob.0 #2b7a69 #e6dfd0 *受     | 2900  | 2 | 検疫検査場の西の棟、北西の角の医療棚。上陸者の熱を測った体温計と、消毒薬が並ぶ。 | lock=cape_01 n=20
    key_cape_02     | 上陸名簿の保管棚の鍵       | 上陸名簿   | key_flat.1 #4c6b82 *名            | 2400  | 1 | 検疫検査場の西の棟、北東の角の書類棚。検疫済みの印が途中で止まっている。 | lock=cape_02 n=24
    key_cape_03     | 消毒班の更衣ロッカー鍵      | 消毒班    | key_tag.0 #5f6e52 #d8c79a *消     | 1800  | 1 | 検疫検査場の東の棟、北西の角。ゴム手袋と防毒面の匂いが残る。 | lock=cape_03 n=28 kg=0.06
    key_cape_04     | 検疫門衛の銃箱カード       | 門衛銃箱   | key_card.0 #3e5266 #c9963e *G1   | 6400  | 3 | 検疫検査場の東の棟、北東の角。封鎖の夜に門を閉めた守衛の予備銃が入る。 | lock=cape_04 n=10 kg=0.01
    key_cape_05     | 測候所の手当棚の鍵        | 測候手当   | key_tube.1 #2c8073 *測            | 6900  | 3 | 測候・無線棟の西室、北西の角。凍傷と風邪の薬が小瓶で揃っている。 | lock=cape_05 n=14
    key_cape_06     | 気象通報記録の棚の鍵       | 気象記録   | key_punch.1 #b89c6e #2d4c63 *W6  | 5800  | 2 | 測候・無線棟の西室、北東の角。白潮の夜の気圧計の紙が束ねてある。 | lock=cape_06 n=16 kg=0.02
    key_cape_07     | 無線局長の金庫の鍵        | 無線局長   | key_safe.1 #c49a45 #232b2b *68   | 14200 | 4 | 測候・無線棟の東室、北東の角の金庫。暗号表と一緒に私物の時計も眠る。 | lock=cape_07 n=7 kg=0.08
    key_cape_08     | 風向計整備の工具箱の鍵      | 風向計    | key_brass.1 #7d8a84 #c46835 *風   | 5400  | 2 | 測候・無線棟の東の屋外、鉄塔の南。高所作業の工具と油差しが入る。 | lock=cape_08 n=18 kg=0.05
    key_cape_09     | 灯台当直の救急棚カード      | 当直救急   | key_card.1 #1f786c #c74b36 *LH   | 21000 | 4 | 鴎崎灯台の詰所東室、北西の角。嵐の夜に階段で転んだ者を手当てした棚。 | lock=cape_09 n=6 kg=0.02
    key_cape_10     | 灯台守の私物金庫の鍵       | 灯台金庫   | key_safe.0 #3e4847 #c9973e *灯    | 38000 | 5 | 鴎崎灯台の詰所東室、北東の角。代々の灯台守が引き継いだ金庫だ。 | lock=cape_10 n=4 kg=0.09
    key_cape_11     | 沿岸警戒の銃箱の鍵        | 沿岸銃箱   | key_safe.2 #566360 #a83d2d *C9   | 36000 | 5 | 鴎崎灯台の詰所東室、南東の角の武器ケース。沖の密航船に備えた一丁が眠る。 | lock=cape_11 n=4 kg=0.08
    key_cape_12     | 霧笛機関の日誌棚の鍵       | 霧笛日誌   | key_ward.1 #8e9894 #2d5e6e *笛    | 17800 | 3 | 鴎崎灯台の詰所西室、南西の角。霧笛を鳴らした時刻が分単位で残る。 | lock=cape_12 n=8 kg=0.05
    key_cape_13     | 回転灯整備の工具箱の鍵      | 回転灯    | key_valve.1 #b86a35 *L5          | 16500 | 3 | 鴎崎灯台の塔の南東、霧笛室の脇。水銀槽とレンズを磨く道具が揃う。 | lock=cape_13 n=9 kg=0.45
    key_cape_14     | 汽罐室の作業ロッカー鍵      | 汽罐室    | key_tube.0 #6e352c *汽            | 1900  | 1 | 消毒倉庫区の西室、北西の角。石炭と蒸気で汚れた作業着が掛かっている。 | lock=cape_14 n=28
    key_cape_15     | 倉庫警備の銃箱の鍵        | 倉庫銃箱   | key_flat.2 #4f5856 #b85c34 *15   | 6800  | 3 | 消毒倉庫区の東室、北東の角。薬品泥棒を追い払うための散弾銃が入っていた。 | lock=cape_15 n=10
    key_cape_16     | 蒸気弁の予備工具箱の鍵      | 蒸気弁    | key_valve.0 #8c6b3f *弁           | 2200  | 1 | 消毒倉庫区の東室、南西の角の工具箱。圧力弁のパッキンとレンチが入る。 | lock=cape_16 n=24 kg=0.5
    key_cape_17     | 薬液タンク脇の工具箱鍵      | 薬液工具   | key_tag.2 #7a5c3e #3b6e63 *薬     | 2100  | 1 | 消毒倉庫区の東の屋外、タンクの南。配管を締める真鍮工具が入っている。 | lock=cape_17 n=25 kg=0.07
    key_cape_18     | 第一病棟の薬品棚の鍵       | 第一薬棚   | key_ship.1 #1f7d70 #dfd7c5 *一    | 8200  | 3 | 旧検疫病棟の西棟北室、北西の角。封鎖の夜にお産で使われた棚の隣だ。 | lock=cape_18 n=12 kg=0.07
    key_cape_19     | 院長室の金庫番号メモ       | 院長金庫   | key_note.0 #b5c49a #6e2b2b *3190 | 14500 | 4 | 旧検疫病棟の西棟北室、北東の角の金庫。預かり品の貴金属が、封筒に入ったまま眠る。 | lock=cape_19 n=6 kg=0.01
    key_cape_20     | 隔離病室の処置棚の鍵       | 隔離処置   | key_fob.1 #2c7a6c #2d3333 *隔     | 7800  | 3 | 旧検疫病棟の西棟南室、南西の角。強い鎮痛剤と清潔なガーゼが残る。 | lock=cape_20 n=13 kg=0.04
    key_cape_21     | 検体記録室の書類棚の鍵      | 検体記録   | key_punch.2 #6e4f63 #d9cfb8 *K21 | 6200  | 2 | 旧検疫病棟の東棟北室、北東の角。白潮を吸った患者の経過が綴じてある。 | lock=cape_21 n=16 kg=0.04
    key_cape_22     | 当直看護師のロッカー鍵      | 看護師    | key_ring.0 #b88e42 #3e6b66 *看    | 5400  | 2 | 旧検疫病棟の東棟南室、南西の角。懐中時計と乾パンが丁寧にしまってある。 | lock=cape_22 n=18 kg=0.09
    key_cape_23     | 索道警備の銃箱カード       | 索道銃箱   | key_card.2 #9e3d2d #283030 *CW   | 12400 | 4 | 断崖索道駅の西棟、北東の角。荷揚げ場を見張る警備員の銃ケースが開く。 | lock=cape_23 n=6 kg=0.01
    key_cape_24     | 荷揚げ場の救急箱の鍵       | 荷揚救急   | key_tag.3 #55827b #d4a647 *荷     | 7200  | 3 | 断崖索道駅の西棟、北西の角の医療棚。ワイヤーで手を切った者のための包帯と消毒薬。 | lock=cape_24 n=14 kg=0.06
    key_cape_25     | 巻揚機室の整備箱の鍵       | 巻揚整備   | key_ship.2 #355066 #c47a35 *W25  | 6100  | 2 | 断崖索道駅の巻揚機室、北西の角。重い工具箱で、制御盤からは少し離れている。 | lock=cape_25 n=16 kg=0.08
    key_cape_26     | 断崖桟橋の工具箱の鍵       | 断崖桟橋   | key_brass.2 #5f6966 #d49b3d *崖   | 5900  | 2 | 断崖索道駅の東端、荷揚げ籠の乗り場の北。滑車のピンとグリースが入る。 | lock=cape_26 n=16 kg=0.05
    key_cape_27     | 舟小屋の護身銃箱の鍵       | 舟小屋銃   | key_ward.3 #8c6a3e #2b3332 *B27  | 6600  | 3 | 海食洞の浜の舟小屋、北西の角。密かに船を出す者が隠していた武器ケース。 | lock=cape_27 n=9 kg=0.05
    key_cape_28     | 船外機修理の工具箱の鍵      | 船外機    | key_flat.0 #6b7572 #c26430 *舟    | 2100  | 1 | 海食洞の浜の舟小屋、北東の角。点火プラグとプロペラピンが揃っている。 | lock=cape_28 n=25
    key_cape_29     | 漂着荷の木箱の南京錠鍵      | 漂着木箱   | key_brass.0 #8a734c #2f544d *浜   | 1600  | 1 | 海食洞の浜の南、舟の着く岸の手前。波が打ち上げた木箱に、後から錠を掛けた。 | lock=cape_29 n=30 kg=0.05
    key_cape_30     | 潮位渠の救護棚の鍵        | 潮位救護   | key_tube.2 #238073 #d6c8a8 *渠    | 7400  | 3 | 地下潮位渠の北西の隅の医療棚。冷たい水で冷えた体を温める薬が入る。 | lock=cape_30 n=14
    key_cape_31     | 水門点検の工具箱の鍵       | 水門点検   | key_valve.2 #3e6473 *31          | 5700  | 2 | 地下潮位渠の北東の隅の工具箱。錆びた格子を外すためのバールと油が入る。 | lock=cape_31 n=16 kg=0.55
    key_cape_32     | 暗渠の防水木箱の鍵        | 暗渠木箱   | key_tag.1 #4e5c58 #c99b42 *暗     | 4600  | 2 | 地下潮位渠の北西、柱の近く。潮が満ちても浮かないよう、鉛で重しをしてある。 | lock=cape_32 n=18 kg=0.06
    key_cape_33     | 渠底の密輸木箱の番号札      | 渠底木箱   | key_note.2 #9ab08c #3d4a5c *68-4 | 5200  | 2 | 地下潮位渠、南の階段のすぐ東。検疫を逃れた荷を夜のうちに引き上げた箱だ。 | lock=cape_33 n=16 kg=0.01
    key_cape_34     | 防潮詰所の救急棚の鍵       | 防潮救急   | key_fob.2 #2f7d70 #e0d6c2 *潮     | 3200  | 2 | 南防潮堤の詰所、北西の角。高波にさらわれた者を介抱した毛布と薬。 | lock=cape_34 n=20 kg=0.04
    key_cape_35     | 見張り台の銃箱の鍵        | 見張銃箱   | key_card.3 #4c5956 #b85d32 *S35  | 7000  | 3 | 南防潮堤の北東、資材箱の東の武器ケース。湾口を見張る哨兵の銃が入る。 | lock=cape_35 n=9 kg=0.01
    key_cape_36     | 防潮門番のロッカーの鍵      | 防潮門番   | key_ship.0 #8c7853 #2f5c66 *36   | 1700  | 1 | 南防潮堤の詰所、南東の角。油合羽のポケットに小銭と鍵が残っている。 | lock=cape_36 n=28 kg=0.08
  `),
];
