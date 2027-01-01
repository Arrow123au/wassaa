// 霧が晴れる日 — 工房の装備一式：24 の組が作った 25 点ずつ（防具・兜・リグ・背負い袋・頭と手の道具）
// Colours, the sign and the bonuses of a crew are in js/data/gearsets.js: `@ crew=` says whose the lines below are.
import { CREW } from '../gearsets.js';
import { table } from './row.js';

const by = (x) => { const c = CREW[x.crew]; return { crew: c.id, tint: c.tint, tint2: c.tint2, mark: c.mark }; };

export default [
  // ---------------------------------------------------------------- 防具
  ...table('armor', `
    @ crew=minasoko
    dg_minasoko_a1 | 桟橋下の革前掛け | 桟橋革 | dga_bib | 1700 | 1 | 杭の牡蠣殻で擦れても破れない。濡れると重い。 | tier=1 dur=28 mat=poly spd=-1 fx=res:4,run:-1 2x2 kg=0.9
    dg_minasoko_a2 | 息継ぎ番の浮き胴 | 浮き胴 | dga_cork | 7400 | 2 | 水面で相棒を待つ役の胴。軽くて息が上がらない。 | tier=2 dur=65 mat=aramid cov=legs spd=-1 fx=stam:11,plate:-9 2x3 kg=3
    dg_minasoko_a3 | 浅瀬潜りの真鍮胸 | 真鍮胸 | dga_dive | 14200 | 3 | 肩で重りを受ける造り。胸の弾はここで止まる。 | tier=3 dur=62 mat=steel cov=belly,neck spd=-6 fx=blast:21,toss:-5 3x3 kg=7.4
    dg_minasoko_a4 | 送気管つき深場胸甲 | 深場胸 | dga_dive.1 | 30000 | 4 | 管は切れているが、鋼はまだ深さを覚えている。 | tier=4 dur=102 mat=steel cov=arms,neck spd=-12 fx=res:4,fog:11,run:-2 3x3 kg=12.5
    dg_minasoko_a5 | 潜り手の湯上がり綿胴 | 湯上胴 | dga_quilt | 7600 | 2 | 冷えた体を戻すための綿入れ。血の止まりが早い。 | tier=2 dur=61 mat=aramid cov=arms,neck,belly spd=-3 fx=clot:14,quiet:-7 3x3 kg=3.8
    @ crew=takaento
    dg_takaento_a1 | すす払いの道具前掛け | すす前掛 | dga_bib.1 | 2500 | 1 | ブラシの代わりに板を挿した。腰まで届く。 | tier=1 dur=43 mat=poly cov=belly spd=-3 fx=search:9,run:-1 2x3 kg=3.1
    dg_takaento_a2 | 煙突登りの綿はっぴ | 綿はっぴ | dga_quilt | 9900 | 2 | 膝と肘で壁を押して登る。布が厚いので痛まない。 | tier=2 dur=62 mat=aramid cov=arms,neck spd=-2 fx=stam:13 3x3 kg=3.7
    dg_takaento_a3 | 鉄はしごの鋲胴 | はしご胴 | dga_rivet | 19500 | 3 | 段の鉄を切って叩いた胴。角は丸めてある。 | tier=4 dur=60 mat=steel cov=belly,legs spd=-11 fx=metal:21,run:-2 3x3 kg=13.7
    dg_takaento_a4 | 頂上組の段板胴 | 段板胴 | dga_rivet.1 | 48500 | 4 | 板が蛇腹に動く。高い所でも身をかがめられる。 | tier=5 dur=66 mat=titan spd=-6 fx=metal:24,blast:13,quiet:-6 2x3 kg=9.4
    dg_takaento_a5 | すす避けの肩合羽 | すす合羽 | dga_cape | 21000 | 3 | 肩から落ちる灰も水もはじく。袖がないので腕が早い。 | tier=4 dur=79 mat=aramid cov=belly,legs spd=-9 fx=swap:10,thirst:-7 3x3 kg=11.6
    @ crew=isaribi
    dg_isaribi_a1 | 夜網の刺し子 | 夜刺子 | dga_quilt.1 | 1700 | 1 | 潮で固くなった刺し子。布なのに刃が滑る。 | tier=1 dur=24 mat=aramid fx=quiet:7,thirst:-7 2x2 kg=1.4
    dg_isaribi_a2 | 網元見習いの網胴 | 網胴 | dga_rope.1 | 9200 | 2 | 重ねた網が破片をからめ取る。 | tier=3 dur=42 mat=aramid cov=arms,belly spd=-3 fx=blast:17,search:-6 3x3 kg=4.3
    dg_isaribi_a3 | 舟べりの浮き襟胴 | 浮き襟 | dga_cork.1 | 15300 | 3 | 首の輪が浮きになる。水も食べ物もよくもつ。 | tier=3 dur=75 mat=comp cov=arms spd=-2 fx=hunger:12,run:-2 2x3 kg=3.8
    dg_isaribi_a4 | 鰯うろこの小札胴 | 鰯小札 | dga_scale | 32000 | 4 | 月のない夜に光らないよう、うろこを燻してある。 | tier=4 dur=117 mat=steel spd=-9 fx=mist:16,plate:-14 2x3 kg=13.1
    dg_isaribi_a5 | 大漁頭の黒小札 | 黒小札 | dga_scale.1 | 120000 | 5 | 肩まで小札を下げた頭の胴。灯の外ではもう見えない。 | tier=6 dur=110 mat=titan cov=neck,belly,arms spd=-11 fx=mist:16,res:4,stam:-11 3x4 kg=16.5
    @ crew=tebata
    dg_tebata_a1 | 信号手の二列ボタン服 | 二列服 | dga_uni | 2500 | 1 | 遠くからでも誰だか分かる服。目立つのが難。 | tier=1 dur=33 mat=poly cov=legs fx=aim:5,quiet:-5 2x2 kg=1.7
    dg_tebata_a2 | 旗差しの十字胴 | 旗差胴 | dga_cross | 9600 | 2 | 背に旗を二本差せる。今は弾倉が二本入る。 | tier=2 dur=53 mat=titan cov=legs fx=swap:8 2x2 kg=1.9
    dg_tebata_a3 | 旗竿編みの竹胴 | 旗竿胴 | dga_stave | 23500 | 3 | 折れた旗竿を並べて編んだ。割れても軽い。 | tier=4 dur=57 mat=poly cov=neck,legs spd=-4 fx=run:3,plate:-13,blast:-16 2x3 kg=5.6
    dg_tebata_a4 | 通信所長の胸板服 | 所長服 | dga_uni.1 | 47500 | 4 | 服の下に鋼を一枚。背筋を伸ばすと照準が止まる。 | tier=5 dur=59 mat=comp cov=belly,neck spd=-7 fx=aim:7,way:32,run:-2 2x3 kg=7.3
    dg_tebata_a5 | 信号塔の丸盾胴 | 信号丸 | dga_cross.1 | 135000 | 5 | 丸い板は反射鏡だった。光より弾をよく返す。 | tier=6 dur=92 mat=comp cov=belly,neck spd=-8 fx=res:4,still:7,toss:-9 2x3 kg=9.8
    @ crew=kujira
    dg_kujira_a1 | 鯨さばきの油前掛け | 油前掛 | dga_bib | 2100 | 1 | 油が染みて水も刃も滑る。匂いだけは覚悟がいる。 | tier=1 dur=24 mat=aramid cov=neck spd=-1 fx=res:4,mist:8 2x3 kg=1.1
    dg_kujira_a2 | 銛綱巻きの胴 | 銛綱胴 | dga_rope | 6200 | 2 | 余った綱を胴に巻いた。ほどけば命綱になる。 | tier=2 dur=61 mat=aramid cov=legs,belly spd=-2 fx=toss:9,run:-2 2x3 kg=2.9
    dg_kujira_a3 | 背骨石の一枚胴 | 背骨胴 | dga_slate.1 | 22500 | 3 | 浜に上がった骨の化石という。鉄より響かない。 | tier=4 dur=73 mat=ceramic cov=arms,legs spd=-7 fx=quiet:12,run:-2 3x3 kg=9.4
    dg_kujira_a4 | 鯨舟の真鍮肩当て | 鯨舟肩 | dga_dive | 33000 | 4 | 大波を肩で割る。投げる腕は空いている。 | tier=4 dur=88 mat=alu spd=-4 fx=toss:13,hear:-4,blast:13 2x3 kg=6.9
    dg_kujira_a5 | 見張り番の厚外套 | 見張外套 | dga_uni | 7300 | 2 | 半日立っても冷えない。ポケットに双眼鏡の跡。 | tier=2 dur=57 mat=aramid cov=legs,belly,arms spd=-2 fx=hunger:11,run:-2 2x3 kg=2.8
    @ crew=shiraiwa
    dg_shiraiwa_a1 | 屋根石の四段胴 | 四段胴 | dga_slate | 2700 | 1 | 薄い石を重ねて綴じた。割れた所だけ替えられる。 | tier=1 dur=47 mat=ceramic cov=belly fx=blast:16,quiet:-4 2x2 kg=1.5
    dg_shiraiwa_a2 | 石割りの二つ袋前掛け | 石割前 | dga_bib.1 | 7300 | 2 | のみと楔の袋。腹に当たる石片は痛くない。 | tier=2 dur=62 mat=aramid cov=legs spd=-1 fx=blast:15,search:7,run:-2 2x3 kg=2.7
    dg_shiraiwa_a3 | 崖切りの一枚石胴 | 一枚石 | dga_slate.1 | 27500 | 3 | ひびは古い。弾の跡は新しい。 | tier=4 dur=102 mat=ceramic cov=belly,arms,neck spd=-7 fx=res:4,run:-2 3x3 kg=10.5
    dg_shiraiwa_a4 | 発破係の鉄胸 | 発破鉄 | dga_rivet | 39000 | 4 | 火薬のそばに立つ係の胸当て。衝撃をよく知る。 | tier=5 dur=58 mat=titan spd=-6 fx=blast:24,quiet:-9 2x3 kg=7.2
    dg_shiraiwa_a5 | 岩つりの十字帯胴 | 岩つり | dga_cross | 9500 | 2 | 岩をつる帯に板をはさんだ。 | tier=3 dur=54 mat=alu cov=legs,belly spd=-5 fx=carry:3,stam:-9 2x3 kg=7.1
    @ crew=tokei
    dg_tokei_a1 | 時計番の礼装上着 | 時計礼装 | dga_uni | 2050 | 1 | ボタンは十二個。一つずつ時を打つ。 | tier=1 dur=23 mat=poly cov=belly,legs spd=-2 fx=aim:4,carry:-1 2x3 kg=1.5
    dg_tokei_a2 | 歯車磨きの油前掛け | 歯車前掛 | dga_bib | 6200 | 2 | 油を差した手をここで拭く。機械の匂いがする。 | tier=2 dur=44 mat=aramid cov=arms,neck spd=-3 fx=jam:23,hunger:-8 3x3 kg=3.1
    dg_tokei_a3 | 文字盤打ちの鋲胸 | 文字盤胸 | dga_rivet | 14300 | 3 | 数字の跡が残る銅板の胸当て。裏は鋼。 | tier=3 dur=56 mat=titan cov=arms spd=-3 fx=swap:13,run:-3 3x3 kg=6.5
    dg_tokei_a4 | 大歯車の丸胴 | 大歯車胴 | dga_cross.1 | 51500 | 4 | 塔の歯車を一枚いただいた。弾は歯の間で止まる。 | tier=5 dur=77 mat=comp cov=arms spd=-7 fx=plate:19,quiet:-8 3x3 kg=6.8
    dg_tokei_a5 | 振り子箱の木胴 | 振り子胴 | dga_stave.1 | 24500 | 3 | 箱の板は百年物。響かないよう中に布を張った。 | tier=3 dur=75 mat=comp cov=arms spd=-1 fx=still:10,quiet:9 2x3 kg=4.8
    @ crew=watashi
    dg_watashi_a1 | 乗客用の四角胴衣 | 乗客胴 | dga_cork | 3100 | 1 | どの座席の下にもあった胴衣。一着だけ残っていた。 | tier=1 dur=39 mat=poly cov=legs,belly,arms spd=-2 fx=hunger:10,run:-2 2x3 kg=2.9
    dg_watashi_a2 | 渡船係の金ボタン服 | 渡船服 | dga_uni | 10400 | 2 | 切符を切る手が速い人の服。 | tier=3 dur=45 mat=aramid cov=belly spd=-3 fx=swap:10,thirst:-10 2x3 kg=4.6
    dg_watashi_a3 | 護衛船の小札着 | 護衛小札 | dga_scale | 27500 | 3 | 船べりから撃たれるのに慣れた者の小札。 | tier=4 dur=90 mat=steel spd=-8 fx=first:27,run:-1 3x3 kg=13.2
    dg_watashi_a4 | 舳先番の三段胴 | 舳先胴 | dga_rivet.1 | 43500 | 4 | 最初の一発はいつも舳先が受ける。 | tier=4 dur=125 mat=steel spd=-7 fx=first:34,blast:18,stam:-6 2x3 kg=16.4
    dg_watashi_a5 | 船長席の守り胴 | 船長胴 | dga_cross | 73000 | 5 | 船長を最後まで立たせておくための胴。 | tier=5 dur=93 mat=titan cov=belly,arms,legs spd=-10 fx=first:25,aim:4,hunger:-8 3x3 kg=10
    @ crew=bidoro
    dg_bidoro_a1 | 硝子吹きの火前掛け | 火前掛 | dga_bib | 2950 | 1 | 溶けた硝子が落ちても焦げるだけ。 | tier=1 dur=36 mat=poly cov=belly,legs spd=-1 fx=clot:15,blast:-6 2x3 kg=1.7
    dg_bidoro_a2 | 徐冷窯の綿胴 | 徐冷胴 | dga_quilt | 7300 | 2 | 熱をゆっくり逃がす綿入れ。息も落ち着く。 | tier=2 dur=60 mat=aramid cov=legs spd=-2 fx=still:9,run:-1 2x3 kg=3.4
    dg_bidoro_a3 | 色板硝子の小札 | 色板胴 | dga_slate | 27500 | 3 | 割れ方まで決めてある板。破片は外へ飛ぶ。 | tier=4 dur=115 mat=ceramic cov=arms,neck spd=-7 fx=clot:21,quiet:-6 3x3 kg=8.9
    dg_bidoro_a4 | ふいご胴の真鍮輪 | ふいご胴 | dga_dive | 47500 | 4 | 首の輪は炉の口だった。胸が冷えない。 | tier=5 dur=70 mat=titan spd=-6 fx=res:4,thirst:-8 2x3 kg=8.7
    dg_bidoro_a5 | 大窯頭の二重合羽 | 大窯合羽 | dga_cape.1 | 77500 | 5 | 頭巾と肩で二重。火の粉も刃も肩で滑る。 | tier=5 dur=125 mat=comp cov=belly,arms spd=-6 fx=clot:27,still:7,stam:-14 3x3 kg=8.7
    @ crew=todai
    dg_todai_a1 | 灯台坂の雨合羽 | 灯台合羽 | dga_cape | 2600 | 1 | 坂の風でもめくれない。肩が二重。 | tier=1 dur=42 mat=poly cov=belly spd=-1 fx=rain:12,run:-2 2x3 kg=1.6
    dg_todai_a2 | 岩場番の浮き胴着 | 岩場胴 | dga_cork | 10300 | 2 | 落ちたら灯の方へ泳げ、と襟に書いてある。 | tier=3 dur=47 mat=poly spd=-4 fx=fog:16,search:-7 2x3 kg=4.4
    dg_todai_a3 | 灯室長の胸板上着 | 灯室上着 | dga_uni.1 | 15200 | 3 | 胸の板は磨いた反射鏡。今も少し光を返す。 | tier=3 dur=55 mat=titan cov=arms,legs spd=-4 fx=sight:5,first:-13 3x3 kg=6
    dg_todai_a4 | レンズ片の小札胴 | レンズ小札 | dga_scale | 33000 | 4 | 厚い硝子と鋼を互い違いに編んだ。 | tier=4 dur=95 mat=steel cov=arms,neck spd=-11 fx=fog:14,still:7,run:-2 3x3 kg=15.2
    dg_todai_a5 | 命綱巻きの岩胴 | 岩綱胴 | dga_rope | 26500 | 3 | 波をかぶる岩で、自分を灯台に縛った綱。 | tier=3 dur=76 mat=comp fx=res:4,stam:10 2x3 kg=5.3
    @ crew=yubin
    dg_yubin_a1 | 浜回りの赤上着 | 赤上着 | dga_uni | 2750 | 1 | 遠くから赤が見えると、皆が戸口に出た。 | tier=1 dur=40 mat=poly cov=belly spd=-3 fx=stam:10,mist:8 2x3 kg=3.4
    dg_yubin_a2 | 冬便の綿上着 | 冬便着 | dga_quilt | 7200 | 2 | 内袋に手紙、外袋に弾。どちらも濡らさない。 | tier=2 dur=48 mat=aramid cov=arms,neck spd=-2 fx=rain:20,search:-5 3x3 kg=2.7
    dg_yubin_a3 | 仕分け台の大前掛け | 仕分前掛 | dga_bib.1 | 24000 | 3 | 腰の袋が宛先の数だけある。 | tier=4 dur=61 mat=poly cov=neck,legs,arms spd=-4 fx=search:10,stam:-9 2x3 kg=5.4
    dg_yubin_a4 | 嵐便の二枚合羽 | 嵐合羽 | dga_cape | 52500 | 4 | 嵐の日も休まなかった人の合羽。重いが走れる。 | tier=4 dur=110 mat=comp cov=belly spd=-4 fx=rain:26,stam:9,blast:-10 3x3 kg=7.2
    dg_yubin_a5 | 消印胴の網当て | 消印胴 | dga_rope.1 | 7200 | 2 | 最後の便の消印が胸の板に押してある。 | tier=2 dur=44 mat=poly cov=belly,legs spd=-1 fx=run:3,quiet:-8 2x3 kg=3.1
    @ crew=hachi
    dg_hachi_a1 | 蜂守りの白帯着 | 蜂守り着 | dga_quilt.1 | 2100 | 1 | 蜂は白を怒らない。縫い目も塞いである。 | tier=1 dur=28 mat=aramid fx=clot:16,run:-1 2x3 kg=1.1
    dg_hachi_a2 | 巣箱番の頭巾合羽 | 巣箱合羽 | dga_cape.1 | 9200 | 2 | 顔まで覆う合羽。動きはゆっくりになる。 | tier=3 dur=44 mat=poly spd=-3 fx=quiet:9,stam:-7 2x3 kg=4.7
    dg_hachi_a3 | 巣枠の丸木胴 | 巣枠胴 | dga_stave.1 | 19500 | 3 | 枠を並べた丸い胴。蜜ろうで音を殺してある。 | tier=3 dur=86 mat=comp cov=arms spd=-2 fx=quiet:9,blast:-8 2x3 kg=4.3
    dg_hachi_a4 | 六角小札の肩胴 | 六角小札 | dga_scale.1 | 31000 | 4 | 六角は隙間なく並ぶ。蜂に教わった。 | tier=4 dur=106 mat=steel cov=arms,neck spd=-12 fx=res:4,search:-7,plate:13 3x3 kg=12.4
    dg_hachi_a5 | 女王箱の丸盾胴 | 女王胴 | dga_cross.1 | 110000 | 5 | 一番大事な箱を抱えるための胴。 | tier=6 dur=95 mat=comp cov=belly,arms,legs spd=-12 fx=quiet:16,reg:2,run:-2 3x3 kg=11.6
    @ crew=himuro
    dg_himuro_a1 | 氷切りの重ね綿胴 | 重ね綿 | dga_quilt | 1700 | 1 | 氷の上で一日。汗をかかない厚さに決まった。 | tier=1 dur=23 mat=aramid fx=thirst:8,run:-2 2x3 kg=1.5
    dg_himuro_a2 | おがくず運びの肩布 | 肩布 | dga_cape | 9300 | 2 | 肩に載せた氷がすべらない。弾もすべらない。 | tier=3 dur=46 mat=poly cov=neck spd=-4 fx=carry:3,clot:-7 2x3 kg=4.8
    dg_himuro_a3 | 厚氷の一枚胴 | 厚氷胴 | dga_slate.1 | 14900 | 3 | 氷ではない。青い硬石だ。触ると冷たい。 | tier=3 dur=87 mat=ceramic cov=legs,arms,belly spd=-4 fx=plate:17,quiet:-5 3x3 kg=7.2
    dg_himuro_a4 | 氷室戸の鉄胸 | 氷室戸 | dga_rivet | 33000 | 4 | 二重戸の外側を切り出した。内は木で裏打ち。 | tier=4 dur=53 mat=titan spd=-1 fx=plate:18,hunger:13,run:-2 2x2 kg=4.6
    dg_himuro_a5 | 氷ばさみの板胴 | 氷板胴 | dga_stave | 9000 | 2 | はさみの跡が残る板。熱い所で冷たく感じる。 | tier=2 dur=61 mat=poly cov=belly,arms spd=-3 fx=thirst:9,plate:8 3x3 kg=3.5
    @ crew=shioya
    dg_shioya_a1 | 釜焚きの塩前掛け | 塩前掛 | dga_bib | 5600 | 1 | 塩を吹いて固くなった前掛け。刃が止まる。 | tier=2 dur=42 mat=aramid cov=arms,belly,legs spd=-4 fx=clot:16,thirst:-10 3x3 kg=4.5
    dg_shioya_a2 | 浜子の藍着 | 藍着 | dga_quilt.1 | 10800 | 2 | 汗と潮で色が抜けた。体によくなじむ。 | tier=3 dur=41 mat=aramid cov=belly spd=-2 fx=hunger:10,quiet:5 2x3 kg=3.8
    dg_shioya_a3 | 塩俵の竹胴 | 塩俵胴 | dga_stave | 14000 | 3 | 俵を縛る竹で編んだ。塩がまだ挟まっている。 | tier=3 dur=54 mat=comp fx=clot:21,run:-2 2x3 kg=3.7
    dg_shioya_a4 | 大釜の底板胴 | 大釜胴 | dga_rivet.1 | 37000 | 4 | 百年炊いた釜の底。焦げが鋼を守っている。 | tier=4 dur=102 mat=steel cov=belly,legs spd=-9 fx=clot:21,plate:10,thirst:-13 3x3 kg=15.5
    dg_shioya_a5 | 岩塩板の重ね胴 | 岩塩胴 | dga_slate | 110000 | 5 | 弾が当たると白い粉が舞う。傷はすぐ締まる。 | tier=6 dur=156 mat=ceramic cov=legs,neck spd=-8 fx=clot:26,res:4,stam:-12 3x3 kg=14
    @ crew=amimoto
    dg_amimoto_a1 | 破れ網の重ね胴 | 破れ網胴 | dga_rope.1 | 1700 | 1 | 直せない網を十枚重ねた。まだ役に立つ。 | tier=1 dur=22 mat=poly cov=belly,legs spd=-1 fx=search:7,quiet:-6 2x3 kg=1.8
    dg_amimoto_a2 | 底引き組の木浮き胴 | 底引き胴 | dga_cork | 7500 | 2 | 木の浮きは割れても浮く。 | tier=3 dur=38 mat=poly cov=belly spd=-3 fx=carry:4,run:-2 2x3 kg=5.5
    dg_amimoto_a3 | 網目数えの小札胴 | 網目小札 | dga_scale | 14200 | 3 | 一枚ずつ数えながら編んだ。九百枚ある。 | tier=3 dur=68 mat=steel cov=belly,neck spd=-6 fx=search:11,blast:-16 3x3 kg=6.6
    dg_amimoto_a4 | 親綱巻きの太胴 | 親綱胴 | dga_rope | 34000 | 4 | 網の親綱を巻いた。引かれても倒れない。 | tier=4 dur=85 mat=comp cov=belly,arms,neck spd=-6 fx=carry:6,search:11,run:-3 3x3 kg=9.2
    dg_amimoto_a5 | 網元の紋付き胸板 | 紋付胸 | dga_uni.1 | 110000 | 5 | 紋は三つの網。浜でこの紋に逆らう者はいない。 | tier=5 dur=114 mat=titan cov=arms,neck spd=-5 fx=search:12,purse:4,quiet:-10 2x3 kg=8.2
    @ crew=hikibune
    dg_hikibune_a1 | 曳船の当て物胴 | 当て物胴 | dga_cork.1 | 2900 | 1 | 船べりの当て物を着たようなもの。ぶつかっても痛くない。 | tier=1 dur=49 mat=aramid cov=belly,legs spd=-2 fx=blast:13,run:-2 2x3 kg=2.8
    dg_hikibune_a2 | もやい引きの綱胴 | もやい胴 | dga_rope | 9200 | 2 | 太い綱を引く腹を守る。 | tier=3 dur=46 mat=poly spd=-3 fx=carry:3,stam:-7 2x3 kg=4.9
    dg_hikibune_a3 | 機関室の鋲打ち胸 | 機関胸 | dga_rivet | 22500 | 3 | ボイラーの鋲と同じ鋲。熱にも弾にも強い。 | tier=4 dur=68 mat=steel cov=belly,legs spd=-10 fx=metal:18,carry:3,run:-2 3x3 kg=12.6
    dg_hikibune_a4 | 錨受けの厚板胴 | 錨受け胴 | dga_slate.1 | 33500 | 4 | 錨がかすった跡が自慢だ。 | tier=4 dur=112 mat=ceramic cov=arms,belly,legs spd=-7 fx=plate:13,run:-2,metal:16 3x3 kg=11.5
    dg_hikibune_a5 | 曳き帯の胸板 | 曳き帯胸 | dga_cross | 17400 | 3 | 船を引く帯を人に合わせた。重さが全身に散る。 | tier=3 dur=54 mat=titan spd=-1 fx=carry:4,blast:14 2x3 kg=4.9
    @ crew=kuraban
    dg_kuraban_a1 | 夜回り番の黒詰襟 | 黒詰襟 | dga_uni | 1800 | 1 | 猫の毛がいつも付いている。 | tier=1 dur=24 mat=aramid cov=belly fx=quiet:8,stam:-6 2x3 kg=1.4
    dg_kuraban_a2 | ねずみ番の綿着 | ねずみ番着 | dga_quilt.1 | 9700 | 2 | しゃがむ時間が長いので、膝まで厚い。 | tier=2 dur=60 mat=aramid cov=legs,arms spd=-1 fx=quiet:10,search:6,run:-2 2x3 kg=2.6
    dg_kuraban_a3 | 樽板の倉胴 | 倉胴 | dga_stave | 14500 | 3 | 酒樽の板。木は鉄より小さく鳴る。 | tier=3 dur=66 mat=poly cov=belly,arms,legs spd=-6 fx=quiet:12,blast:-10 3x3 kg=7.5
    dg_kuraban_a4 | 錠前片の小札胴 | 錠前小札 | dga_scale.1 | 37500 | 4 | 壊れた錠を三百個つぶして編んだ。 | tier=4 dur=89 mat=comp cov=belly,arms,legs spd=-6 fx=pry:19,search:6,run:-2 3x3 kg=9.5
    dg_kuraban_a5 | 大倉の丸扉胴 | 丸扉胴 | dga_cross.1 | 130000 | 5 | 金庫の丸扉の蓋。開け方はもう誰も知らない。 | tier=5 dur=120 mat=comp cov=belly,arms spd=-4 fx=plate:21,pry:18,run:-2 3x3 kg=9.2
    @ crew=shiosai
    dg_shiosai_a1 | 端役の借り衣装 | 借り衣装 | dga_uni | 4200 | 1 | 兵士三番の衣装。弾は本物が飛んでくる。 | tier=2 dur=39 mat=aramid spd=-1 fx=mist:12,res:-2 2x2 kg=1.6
    dg_shiosai_a2 | 黒子の肩布 | 黒子肩 | dga_cape | 10900 | 2 | 舞台にいるのに誰も見ない人の布。 | tier=3 dur=57 mat=poly spd=-4 fx=mist:17,carry:-2 2x3 kg=4.3
    dg_shiosai_a3 | 張りぼて隠しの小札 | 張りぼて | dga_scale | 18300 | 3 | 外は紙、中は鋼。客席からは分からない。 | tier=4 dur=65 mat=steel cov=belly,legs spd=-12 fx=swap:11,plate:-12 3x3 kg=12.6
    dg_shiosai_a4 | 月役の銀胴 | 月役胴 | dga_cross.1 | 39000 | 4 | 満月の役者が着た胴。光る面は裏返した。 | tier=4 dur=119 mat=alu cov=belly,neck spd=-5 fx=mist:18,swap:10,run:-2 2x3 kg=7.2
    dg_shiosai_a5 | 千秋楽の緞帳着 | 緞帳着 | dga_quilt.1 | 97500 | 5 | 厚い緞帳を仕立て直した。拍手の音がしみている。 | tier=5 dur=113 mat=aramid cov=arms,neck,legs spd=-4 fx=quiet:15,mist:13,stam:-9 2x3 kg=7.8
    @ crew=kazami
    dg_kazami_a1 | 雨読みの羽根合羽 | 羽根合羽 | dga_cape | 3000 | 1 | 雨粒の音を聞くための薄い布。自分の音は消える。 | tier=1 dur=50 mat=aramid cov=belly,legs spd=-3 fx=rain:19,blast:-7 2x3 kg=3.2
    dg_kazami_a2 | 塾生の空色上着 | 空色着 | dga_quilt | 9600 | 2 | 雲の形が裏地に十種描いてある。 | tier=3 dur=56 mat=aramid cov=belly spd=-3 fx=hear:6,quiet:-8 2x3 kg=4.9
    dg_kazami_a3 | 風車羽根の板胴 | 風車胴 | dga_stave.1 | 18100 | 3 | 折れた羽根を削って並べた。風は通し、弾は通さない。 | tier=3 dur=67 mat=comp cov=arms spd=-1 fx=run:3,plate:-10 2x3 kg=3.4
    dg_kazami_a4 | 気球係の革留め服 | 気球服 | dga_uni | 46500 | 4 | 高い所は寒い。だから内側は毛だ。 | tier=4 dur=124 mat=comp cov=neck spd=-3 fx=hunger:14,sight:5,quiet:-10 3x3 kg=8.5
    dg_kazami_a5 | 風見鶏の丸胴 | 鶏丸胴 | dga_cross.1 | 73500 | 5 | 鶏は北を向いたまま。弾はその下で止まる。 | tier=5 dur=93 mat=titan cov=belly,arms,legs spd=-10 fx=rain:28,hear:9,carry:-4 3x3 kg=9.7
    @ crew=tatara
    dg_tatara_a1 | 火の粉止めの革前掛け | 火の粉革 | dga_bib | 1700 | 1 | 穴が多いほど腕がいいと言われた。 | tier=1 dur=26 mat=aramid cov=neck fx=blast:13,quiet:-4 2x2 kg=0.45
    dg_tatara_a2 | 湯口番の鉄胸 | 湯口鉄 | dga_rivet | 11500 | 2 | 溶けた鉄の隣で着る胸当て。 | tier=3 dur=66 mat=steel cov=neck spd=-8 fx=blast:17,thirst:-7 2x3 kg=9.5
    dg_tatara_a3 | 鋳型の三段胴 | 鋳型胴 | dga_rivet.1 | 14400 | 3 | 鋳型の蓋を曲げて三段に重ねた。 | tier=3 dur=69 mat=titan cov=arms,neck spd=-7 fx=res:4,quiet:-6,plate:8 3x3 kg=9.3
    dg_tatara_a4 | るつぼ番の銅肩胴 | るつぼ胴 | dga_dive | 31000 | 4 | 銅の肩が熱を散らす。胸は冷たいままだ。 | tier=4 dur=79 mat=steel cov=belly,neck spd=-11 fx=blast:19,res:4,hunger:-7 3x3 kg=10.4
    dg_tatara_a5 | 玉鋼の黒小札胴 | 玉鋼胴 | dga_scale.1 | 505000 | 6 | 三日三晩の火でとれた一番いい鋼だけを編んだ。 | tier=6 dur=156 mat=titan cov=belly spd=-7 fx=res:4,blast:19,run:-2 2x3 kg=11.8
    @ crew=ohashi
    dg_ohashi_a1 | 橋げた渡りの安全帯胴 | 安全帯胴 | dga_cross | 2600 | 1 | 落ちても帯が止める。だから下を見ない。 | tier=1 dur=34 mat=alu cov=neck fx=metal:13,search:-4 2x3 kg=2
    dg_ohashi_a2 | 鋲運びの二つ袋掛け | 鋲運び掛 | dga_bib.1 | 7200 | 2 | 片方に赤い鋲、片方に黒い鋲。今は弾が二種。 | tier=2 dur=46 mat=poly cov=legs spd=-2 fx=swap:12,metal:14,hunger:-8 2x2 kg=2.8
    dg_ohashi_a3 | 主げたの鋲胴 | 主げた胴 | dga_rivet | 16100 | 3 | 橋と同じ鋼、同じ鋲。つまり橋くらい強い。 | tier=3 dur=60 mat=steel cov=belly,neck spd=-5 fx=plate:13,quiet:-6 3x3 kg=7
    dg_ohashi_a4 | 支承の丸板胴 | 支承胴 | dga_cross.1 | 37500 | 4 | 橋の重さを受けていた丸板。弾の重さなど知れている。 | tier=5 dur=60 mat=comp cov=belly spd=-8 fx=plate:17,metal:13,run:-2 2x3 kg=7.6
    dg_ohashi_a5 | 足場板の荒胴 | 足場胴 | dga_stave | 10400 | 2 | 余った足場板を縄で編んだ。軽くて鳴らない。 | tier=3 dur=50 mat=poly spd=-4 fx=metal:18,plate:-6 2x3 kg=3.3
    @ crew=yomawari
    dg_yomawari_a1 | 往診医の綿上着 | 往診着 | dga_quilt | 2800 | 1 | 夜の道は冷える。脈をとる指は温めておく。 | tier=1 dur=42 mat=aramid cov=arms spd=-2 fx=med:7,aim:-2 3x3 kg=2.1
    dg_yomawari_a2 | 救護所の洗い替え前掛け | 救護前掛 | dga_bib.1 | 8800 | 2 | 二つの袋に包帯と鋏。洗うほど白くなる。 | tier=2 dur=61 mat=aramid cov=belly,arms spd=-2 fx=med:13,clot:8,carry:-2 2x3 kg=2.5
    dg_yomawari_a3 | 担架番の丸襟胴 | 担架胴 | dga_cork.1 | 15000 | 3 | 二人で運ぶとき、前を歩く者の胴。 | tier=3 dur=69 mat=poly spd=-2 fx=carry:4,hear:-5 2x2 kg=3.3
    dg_yomawari_a4 | 当番医の長い上着 | 当番医着 | dga_uni | 37500 | 4 | 袖をまくる前に、もう手が動いている。 | tier=4 dur=92 mat=titan spd=-5 fx=med:13,grit:10,run:-3 2x3 kg=5.8
    dg_yomawari_a5 | 添え木板の重ね胴 | 添え木胴 | dga_slate | 25000 | 3 | 添え木を並べた胴。足りなくなれば一枚抜く。 | tier=4 dur=86 mat=ceramic cov=belly spd=-4 fx=grit:13,med:9,quiet:-5 2x3 kg=8.2
    @ crew=hatogoya
    dg_hatogoya_a1 | 鳩係の羽根入れ着 | 羽根着 | dga_quilt | 2650 | 1 | 抜けた羽根を集めて詰めた。軽くて暖かい。 | tier=1 dur=26 mat=aramid cov=neck,belly fx=stam:10,blast:-8 2x3 kg=0.9
    dg_hatogoya_a2 | 屋上番の風合羽 | 屋上合羽 | dga_cape | 7200 | 2 | 風上に背を向けて餌をやる。 | tier=2 dur=67 mat=comp cov=neck spd=-2 fx=hear:7,carry:-2 2x3 kg=4.2
    dg_hatogoya_a3 | 巣箱板の横胴 | 巣箱板胴 | dga_stave | 16800 | 3 | 薄い板を重ねた。丸い出入り口がひとつ残る。 | tier=3 dur=80 mat=comp spd=-2 fx=learn:5,run:-1 2x3 kg=4
    dg_hatogoya_a4 | 伝書局の二列上着 | 伝書着 | dga_uni | 37500 | 4 | 鳩より先に着いたことが三度ある人の服。 | tier=4 dur=58 mat=titan spd=-2 fx=run:4,hear:9,plate:-15 2x2 kg=3.9
    dg_hatogoya_a5 | 脚環編みの環胴 | 脚環胴 | dga_rope | 72000 | 5 | 役目を終えた脚環を四千個つないだ。 | tier=5 dur=102 mat=aramid cov=arms,neck,legs spd=-4 fx=hear:10,learn:3,stam:-12 2x3 kg=7.7
    @ crew=kurotan
    dg_kurotan_a1 | 石炭かつぎの腹当て | 炭腹当 | dga_bib | 4200 | 1 | かごの縁が当たる所だけ革が厚い。 | tier=2 dur=44 mat=aramid spd=-3 fx=carry:3,quiet:-5 2x3 kg=3.1
    dg_kurotan_a2 | 坑木の荒板胴 | 坑木胴 | dga_stave | 7500 | 2 | 天井を支えた木。きしむ前に教えてくれる。 | tier=2 dur=40 mat=poly cov=belly,legs,arms fx=blast:13,hear:6,run:-1 2x3 kg=3
    dg_kurotan_a3 | 発破穴の鋲胸 | 発破穴胸 | dga_rivet | 17800 | 3 | 最初の石が一番痛い。そのための胸当て。 | tier=4 dur=65 mat=steel cov=belly spd=-10 fx=first:18,thirst:-7 3x3 kg=12.5
    dg_kurotan_a4 | 黒岩の一枚胴 | 黒岩胴 | dga_slate.1 | 38500 | 4 | 炭のように黒いが、燃えない。 | tier=5 dur=109 mat=ceramic cov=arms,belly,legs spd=-11 fx=first:26,blast:11,run:-3 3x3 kg=12.1
    dg_kurotan_a5 | 坑夫頭の炭小札 | 炭小札 | dga_scale | 71500 | 5 | 小札の一枚ごとに坑道の番号がある。 | tier=5 dur=112 mat=titan cov=arms,legs,neck spd=-9 fx=first:25,search:9,stam:-9 3x3 kg=10.9
  `, by),
  // ---------------------------------------------------------------- ヘルメット
  ...table('helmet', `
    @ crew=minasoko
    dg_minasoko_h1 | 水切りの毛織り頭巾 | 毛織頭 | dgh_hood | 3000 | 1 | 兜の下にかぶる頭巾。耳をふさがず、蒸れもしない。 | tier=2 dur=30 mat=aramid fx=stam:8 2x2 kg=1.1
    dg_minasoko_h2 | 一つ窓の丸兜 | 一つ窓 | dgh_dive | 6800 | 2 | 窓は一つ、音はこもる。けれど額の傷は増えない。 | tier=3 dur=30 mat=steel spd=-3 hear=-6 face=1 fx=plate:15 2x2 kg=1.7
    dg_minasoko_h3 | 桟橋打ちの鋲兜 | 桟橋兜 | dgh_bowl | 14400 | 3 | 落ちてくる板に備えた兜。頭を振っても鳴らない。 | tier=4 dur=57 mat=alu spd=-3 noaux=1 fx=quiet:8 2x2 kg=2.2
    dg_minasoko_h4 | 格子窓の深場兜 | 格子窓 | dgh_dive.1 | 32500 | 4 | 格子の奥から見る海は狭い。毒の風も通りにくい。 | tier=5 dur=59 mat=steel spd=-5 hear=-17 sight=-5 face=1 fx=fog:21 2x2 kg=3.4
    dg_minasoko_h5 | 二つ窓の半潜り面 | 二つ窓 | dgh_mask.1 | 7900 | 3 | 沈んだ倉庫を歩くための面。濁った息を吸わずに済む。 | tier=3 dur=38 mat=comp hear=-8 sight=-8 face=1 fx=fog:13,res:3 2x2 kg=1.3
    @ crew=takaento
    dg_takaento_h1 | 見習いのすす帽 | すす帽 | dgh_cap | 1200 | 1 | 色はもう誰にも分からない。つばだけは新しい。 | tier=1 dur=21 mat=poly fx=stam:8 2x2 kg=0.4
    dg_takaento_h2 | 口布つきのすす頭巾 | 口布頭巾 | dgh_hood.1 | 5800 | 2 | 口まで覆うので、灰の中でも咳をしない。 | tier=3 dur=43 mat=aramid spd=-1 hear=-6 fx=fog:12 2x2 kg=1.9
    dg_takaento_h3 | 炉さらいの灯り兜 | 炉さらい | dgh_mine | 9100 | 3 | 炉の底に潜る兜。灯りは弱いが手が空く。 | tier=4 dur=39 mat=comp spd=-1 lamp=1 fx=thirst:-10 2x2 kg=1.5
    dg_takaento_h4 | 高所組の鶏冠兜 | 鶏冠兜 | dgh_crest | 21300 | 4 | 落ちてくる工具は鶏冠が受ける。首は疲れる。 | tier=4 dur=61 mat=steel spd=-5 fx=blast:22,stam:-10 2x2 kg=3
    dg_takaento_h5 | 煙突頭の釣鐘兜 | 釣鐘兜 | dgh_bell.1 | 60000 | 5 | 頭だけがかぶる鋼の鐘。中はひどく静かだ。 | tier=5 dur=66 mat=titan hear=-7 sight=-4 face=1 noaux=1 fx=res:4,plate:10 2x2 kg=2.2
    @ crew=isaribi
    dg_isaribi_h1 | 漁り火よけの三角笠 | 三角笠 | dgh_kasa | 1250 | 1 | 自分の灯に目をやられないための笠。 | tier=1 dur=21 mat=poly sight=+5 2x2 kg=0.35
    dg_isaribi_h2 | 夜風の耳隠し帽 | 耳隠し | dgh_flap.1 | 6400 | 2 | 毛皮の耳当て。下ろすと波の音だけになる。 | tier=3 dur=36 mat=aramid hear=-7 fx=res:4 2x2 kg=1.3
    dg_isaribi_h3 | 鉄骨入りの伏せ笠 | 伏せ笠 | dgh_kasa.1 | 9600 | 3 | 骨に鉄を通した笠。うつむけば顔も隠れる。 | tier=3 dur=49 mat=comp fx=mist:19,aim:-3 2x2 kg=1.6
    dg_isaribi_h4 | 網船の一つ目兜 | 一つ目 | dgh_mine.1 | 28000 | 4 | 灯りは標準装備。管の中を風が通り、蒸れない。 | tier=5 dur=60 mat=comp hear=-6 sight=-8 lamp=2 fx=stam:16,quiet:-5 2x2 kg=2.3
    dg_isaribi_h5 | 火守りの黒面兜 | 黒面兜 | dgh_mask | 91500 | 5 | 目の穴だけが細く開く。火のそばでも影にしか見えない。 | tier=6 dur=78 mat=titan spd=-2 sight=-5 face=1 noaux=1 fx=mist:20 2x2 kg=3.5
    @ crew=tebata
    dg_tebata_h1 | 手旗生の日よけ帽 | 日よけ帽 | dgh_cap.1 | 1000 | 1 | 後ろの布が首を守る。一日振っても焼けない。 | tier=1 dur=17 mat=aramid spd=-1 fx=stam:10 2x2 kg=0.5
    dg_tebata_h2 | 塔番の眼鏡帽 | 塔番帽 | dgh_flap | 5600 | 2 | 眼鏡を下ろすと、遠くの旗の色が分かる。 | tier=3 dur=42 mat=aramid spd=-2 hear=-6 sight=+4 fx=thirst:-11 2x2 kg=1.6
    dg_tebata_h3 | 旗手の白帯兜 | 白帯兜 | dgh_bowl | 8600 | 3 | 白い帯は味方への目印。敵にもそうだ。 | tier=3 dur=34 mat=steel spd=-1 hear=+12 sight=-5 fx=mist:12 2x2 kg=1.8
    dg_tebata_h4 | 合図角の前立て兜 | 合図角 | dgh_crest.1 | 20500 | 4 | 角は旗を掛ける台。頭の向きで味方に伝わる。 | tier=5 dur=51 mat=alu spd=-3 noaux=1 fx=way:47,stam:-8 2x2 kg=3.1
    dg_tebata_h5 | 灯号室の縦窓兜 | 灯号兜 | dgh_bell | 340000 | 6 | 一寸の窓ごしに、百の灯号を一晩で読んだ人の兜。 | tier=6 dur=78 mat=steel spd=-2 hear=-4 sight=+8 face=1 fx=way:40,quiet:-5 2x2 kg=2.7
    @ crew=kujira
    dg_kujira_h1 | 見張り台の風防帽 | 風防帽 | dgh_flap | 1400 | 1 | 風の音を消し、潮吹きの音だけ残す。 | tier=1 dur=22 mat=poly hear=+9 2x2 kg=0.35
    dg_kujira_h2 | 鯨見の高笠 | 鯨見笠 | dgh_kasa | 3550 | 2 | 反射を切ると、遠い背中がよく見える。 | tier=2 dur=35 mat=poly sight=+8 fx=run:-3 2x2 kg=1.1
    dg_kujira_h3 | 銛打ちの鉄面格子 | 鉄面格 | dgh_cage | 15500 | 3 | 跳ねた綱から顔を守る格子。 | tier=4 dur=53 mat=steel spd=-3 hear=-14 sight=-15 face=1 fx=toss:10 2x2 kg=2
    dg_kujira_h4 | 大銛組の鼻当て兜 | 鼻当て | dgh_bowl.1 | 26500 | 4 | 鼻筋の鋼が弾を割る。視界も二つに割れる。 | tier=4 dur=58 mat=steel spd=-2 hear=-9 sight=-6 fx=toss:11,res:4 2x2 kg=2.2
    dg_kujira_h5 | 甲板番の縞なし帽 | 甲板帽 | dgh_cap | 3000 | 2 | 鉢に薄鋼を一枚。弾の音だけで向きが分かる。 | tier=2 dur=29 mat=poly hear=+10 fx=thirst:-6 2x2 kg=0.65
    @ crew=shiraiwa
    dg_shiraiwa_h1 | 石粉よけの麻頭巾 | 麻頭巾 | dgh_hood | 1250 | 1 | 白い粉をかぶっても、払えば元どおり。 | tier=1 dur=22 mat=aramid fx=fog:13 2x2 kg=0.4
    dg_shiraiwa_h2 | 落石受けの鉢兜 | 落石鉢 | dgh_bowl | 5600 | 2 | へこみの数だけ石を受けた。 | tier=3 dur=32 mat=steel spd=-4 hear=-5 sight=-4 noaux=1 fx=blast:14 2x2 kg=2.3
    dg_shiraiwa_h3 | 石切り場の四角覆い | 四角覆い | dgh_veil.1 | 14400 | 3 | 金網が破片を止める。視界は格子になる。 | tier=4 dur=53 mat=poly spd=-3 sight=-5 face=1 fx=blast:19 2x2 kg=2.2
    dg_shiraiwa_h4 | 石切り頭の稜線兜 | 稜線兜 | dgh_crest | 22500 | 4 | てっぺんの稜が石を左右へ流す。 | tier=4 dur=55 mat=steel spd=-4 fx=plate:17,stam:-6,blast:16 2x2 kg=3
    dg_shiraiwa_h5 | 割り師の三本格子 | 三本格 | dgh_cage.1 | 10800 | 3 | 鏨の先が跳ねても、目だけは守れる。 | tier=3 dur=42 mat=titan spd=-2 hear=-12 sight=+5 face=1 fx=res:3 2x2 kg=2.2
    @ crew=tokei
    dg_tokei_h1 | 時計番の銀帯帽 | 銀帯帽 | dgh_cap | 1550 | 1 | 時報の前に必ずかぶり直した帽子。 | tier=1 dur=20 mat=poly fx=swap:10 2x2 kg=0.55
    dg_tokei_h2 | 歯車見習いの拡大鏡帽 | 拡大鏡帽 | dgh_flap | 5900 | 2 | 細かい傷がよく見える。遠くは見えない。 | tier=3 dur=49 mat=aramid spd=-2 sight=-4 fx=search:8 2x2 kg=1.3
    dg_tokei_h3 | 尖塔屋根の鋼兜 | 尖塔兜 | dgh_crest | 9600 | 3 | 屋根の形をそのまま小さくした兜。 | tier=3 dur=50 mat=steel spd=-2 fx=aim:5,stam:-7 2x2 kg=2.5
    dg_tokei_h4 | からくり人形の面兜 | からくり | dgh_mask | 22500 | 4 | 表情は動かない。中の人の息も聞こえない。 | tier=5 dur=68 mat=ceramic spd=-4 hear=-8 sight=-5 face=1 fx=still:9,quiet:9 2x2 kg=3.5
    dg_tokei_h5 | 時打ち人形の窓兜 | 時打兜 | dgh_dive.1 | 45000 | 5 | 正午に窓が開いた人形の頭。今は閉じたまま。 | tier=5 dur=64 mat=titan spd=-1 hear=-8 sight=-7 face=1 fx=jam:30,swap:12 2x2 kg=2
    @ crew=watashi
    dg_watashi_h1 | 改札口の庇帽 | 改札帽 | dgh_cap | 2100 | 1 | 庇の下の目は、乗る人の手を見ている。 | tier=2 dur=22 mat=aramid spd=-1 fx=first:17 2x2 kg=0.7
    dg_watashi_h2 | もやい番の帯兜 | もやい兜 | dgh_bowl | 2950 | 2 | 綱がはじけても頭は残る。 | tier=2 dur=32 mat=alu fx=blast:15,search:-7 2x2 kg=1.3
    dg_watashi_h3 | 船首像の兜 | 船首兜 | dgh_crest | 15500 | 3 | 女神は削れて、とさかだけが残った。 | tier=4 dur=62 mat=alu spd=-2 hear=-8 noaux=1 fx=aim:7 2x2 kg=2
    dg_watashi_h4 | 渡し守の五本格子 | 五本格子 | dgh_cage | 19300 | 4 | 格子の影で、どこを見ているか悟られない。 | tier=4 dur=64 mat=steel spd=-3 hear=-10 sight=-15 face=1 fx=first:34,aim:-5 2x2 kg=2.4
    dg_watashi_h5 | 護衛頭の波角兜 | 波角兜 | dgh_crest.1 | 86500 | 5 | 岸に着くまで脱がない決まりの兜。 | tier=6 dur=78 mat=titan spd=-3 noaux=1 fx=first:33,stam:11,quiet:-6 2x2 kg=3.6
    @ crew=bidoro
    dg_bidoro_h1 | 炉前の口布頭巾 | 炉前頭巾 | dgh_hood.1 | 2950 | 1 | 熱い風を吸わずに済む。 | tier=2 dur=29 mat=aramid fx=clot:16 2x2 kg=0.75
    dg_bidoro_h2 | 火除けの伏せ笠 | 火除け笠 | dgh_kasa.1 | 5600 | 2 | 炉の照り返しを切る笠。手元だけが明るい。 | tier=3 dur=37 mat=poly spd=-1 fx=still:8,run:-2 2x2 kg=1.1
    dg_bidoro_h3 | 窯のぞきの色眼面 | 窯のぞき | dgh_mask.1 | 14100 | 3 | 色硝子ごしに千度の炎を見る面。 | tier=4 dur=39 mat=comp sight=-5 face=1 fx=clot:15 2x2 kg=1.7
    dg_bidoro_h4 | 吹き竿頭の釣鐘兜 | 吹き竿兜 | dgh_bell | 31500 | 4 | 中で息を止めると、自分の脈だけが鳴る。 | tier=4 dur=61 mat=steel spd=-3 hear=-7 face=1 fx=still:11 2x2 kg=2.7
    dg_bidoro_h5 | 砕き場の粉除け笠 | 粉除け笠 | dgh_veil | 3000 | 2 | 細かい硝子を網が受ける。目の前が少し白い。 | tier=2 dur=29 mat=poly sight=-4 fx=clot:13,fog:8 2x2 kg=0.9
    @ crew=todai
    dg_todai_h1 | 灯番の首布帽 | 灯番帽 | dgh_cap.1 | 2000 | 1 | 夜じゅう灯を見上げる首を温める布。 | tier=2 dur=18 mat=aramid fx=fog:11 2x2 kg=0.9
    dg_todai_h2 | 霧笛番の毛頭巾 | 霧笛頭巾 | dgh_hood | 3000 | 2 | 笛の真横で眠れるほど厚い。 | tier=2 dur=25 mat=aramid hear=-6 fx=res:4 2x2 kg=0.9
    dg_todai_h3 | 階段番の額灯兜 | 階段灯 | dgh_mine | 12400 | 3 | 二百段を照らす。灯りは弱い。足元だけでいい。 | tier=4 dur=54 mat=poly spd=-2 sight=-7 lamp=1 fx=stam:10 2x2 kg=2
    dg_todai_h4 | 灯室の丸窓兜 | 丸窓兜 | dgh_dive | 26500 | 4 | 灯室の窓を前に付けた。霧が薄く見える。 | tier=5 dur=57 mat=alu spd=-4 hear=-8 sight=+6 face=1 noaux=1 2x2 kg=2.8
    dg_todai_h5 | 霧払いの紗笠 | 紗笠 | dgh_veil | 5800 | 2 | 紗の目が霧の粒を止める。息が楽になる。 | tier=3 dur=39 mat=aramid spd=-1 sight=-3 fx=fog:12 2x2 kg=1.1
    @ crew=yubin
    dg_yubin_h1 | 配達員の徽章帽 | 徽章帽 | dgh_cap | 1700 | 1 | 脱いであいさつするので、つばが擦れている。 | tier=1 dur=24 mat=poly spd=-1 fx=stam:14 2x2 kg=0.55
    dg_yubin_h2 | 砂浜回りの日笠 | 砂浜笠 | dgh_kasa | 5300 | 2 | 照り返しの強い浜を一日歩ける。 | tier=3 dur=41 mat=aramid spd=-1 fx=thirst:10,quiet:-5 2x2 kg=1.2
    dg_yubin_h3 | 雪便の毛折り帽 | 雪便帽 | dgh_flap.1 | 12500 | 3 | 耳を折れば音が戻る。歩きながら選べる。 | tier=4 dur=45 mat=aramid spd=-2 hear=+9 fx=stam:11 2x2 kg=1.9
    dg_yubin_h4 | 崖道便の帯鉢兜 | 崖道兜 | dgh_bowl | 28200 | 4 | 小石の降る道を通う者に局が支給した。 | tier=4 dur=63 mat=steel spd=-5 fx=blast:25,stam:13,aim:-5 2x2 kg=3.2
    dg_yubin_h5 | 無人局の格子兜 | 無人局兜 | dgh_cage.1 | 12300 | 3 | 窓口の鉄格子を曲げて作った。切手は買えない。 | tier=3 dur=48 mat=titan spd=-3 hear=-12 face=1 fx=res:4,search:-6,plate:12 2x2 kg=2.1
    @ crew=hachi
    dg_hachi_h1 | 蜂よけの紗かぶり | 紗かぶり | dgh_veil | 1000 | 1 | 網の内側だけ静かな庭になる。 | tier=1 dur=15 mat=aramid fx=quiet:8 2x2 kg=0.5
    dg_hachi_h2 | 燻し係の箱網笠 | 箱網笠 | dgh_veil.1 | 3600 | 2 | 煙がこもらない四角い網。息が楽だ。 | tier=2 dur=31 mat=poly sight=-3 fx=fog:15 2x2 kg=1.1
    dg_hachi_h3 | 蜜しぼりの布兜 | 蜜布兜 | dgh_hood | 15400 | 3 | ろうを引いた布の内側に薄鋼。 | tier=4 dur=58 mat=aramid spd=-1 fx=quiet:11,run:-2 2x2 kg=2.1
    dg_hachi_h4 | 分蜂狩りの黄面 | 黄面 | dgh_mask | 30500 | 4 | 群れが来ても動かない者の面。 | tier=4 dur=48 mat=titan spd=-1 sight=-6 face=1 fx=res:4,quiet:10 2x2 kg=1.4
    dg_hachi_h5 | 藁巣形の鋼兜 | 藁巣兜 | dgh_bell | 82000 | 5 | 昔の藁の巣の形。中で羽音が回る。 | tier=6 dur=78 mat=steel spd=-5 hear=-10 sight=-8 face=1 noaux=1 fx=quiet:16,clot:17 2x2 kg=4
    @ crew=himuro
    dg_himuro_h1 | 室番の息よけ頭巾 | 室番頭巾 | dgh_hood.1 | 2000 | 1 | 吐く息が凍らないよう口を覆う。 | tier=2 dur=20 mat=aramid fx=thirst:9 2x2 kg=0.75
    dg_himuro_h2 | 氷原の毛耳帽 | 毛耳帽 | dgh_flap.1 | 4700 | 2 | 耳だけは誰にも貸すな、という帽子。 | tier=2 dur=34 mat=poly hear=-7 fx=res:4 2x2 kg=1.2
    dg_himuro_h3 | 氷下潜りの窓兜 | 氷下兜 | dgh_dive | 7800 | 3 | 氷の穴から潜った人の兜。窓が曇らない。 | tier=3 dur=31 mat=steel spd=-2 hear=-9 sight=-7 face=1 fx=fog:17,thirst:11 2x2 kg=1.7
    dg_himuro_h4 | つらら割りの鼻筋兜 | つらら兜 | dgh_bowl.1 | 27400 | 4 | 落ちるつららを鼻筋で割った。 | tier=4 dur=62 mat=steel spd=-4 fx=plate:22,blast:12,stam:-9 2x2 kg=2.5
    dg_himuro_h5 | 吹雪番の丸窓面 | 吹雪面 | dgh_mask.1 | 12300 | 3 | 真っ白な中で、二つの窓だけが黒い。 | tier=3 dur=49 mat=comp spd=-1 sight=-3 face=1 fx=fog:18,plate:8 2x2 kg=1.5
    @ crew=shioya
    dg_shioya_h1 | 塩田の伏せ笠 | 塩田笠 | dgh_kasa.1 | 1900 | 1 | 日も塩も上から来る。 | tier=1 dur=26 mat=poly fx=thirst:15,hear:-3 2x2 kg=0.6
    dg_shioya_h2 | 塩煙よけの紗笠 | 塩煙笠 | dgh_veil | 5600 | 2 | 煮つめる煙は目にしみる。網で散らす。 | tier=3 dur=36 mat=poly spd=-1 sight=-3 fx=clot:17 2x2 kg=1.4
    dg_shioya_h3 | 釜場の後ろ垂れ帽 | 釜場帽 | dgh_cap.1 | 10800 | 3 | 首の後ろの汗が塩になる前に拭いてくれる。 | tier=4 dur=51 mat=aramid spd=-2 hear=-6 fx=hunger:12 2x2 kg=2.4
    dg_shioya_h4 | 塩壺形の鉄兜 | 塩壺兜 | dgh_bell.1 | 28000 | 4 | 壺の口から外を見る。中は乾いている。 | tier=4 dur=52 mat=steel spd=-3 hear=-9 face=1 fx=clot:25,plate:14 2x2 kg=2.9
    dg_shioya_h5 | にがり番の麻頭巾 | にがり頭巾 | dgh_hood | 8000 | 3 | にがい湯気を吸っても平気になる布。 | tier=3 dur=50 mat=aramid spd=-1 fx=clot:14,fog:11,run:-2 2x2 kg=1.3
    @ crew=amimoto
    dg_amimoto_h1 | 網つくろいの日笠 | 網日笠 | dgh_kasa | 1650 | 1 | 一日座って針を動かす人の笠。 | tier=2 dur=20 mat=aramid fx=search:8 2x2 kg=0.7
    dg_amimoto_h2 | 引き綱番の耳帽 | 引き綱帽 | dgh_flap | 2900 | 2 | 綱の鳴る音で魚の重さが分かる。 | tier=2 dur=29 mat=poly hear=+7 fx=run:-1 2x2 kg=1.1
    dg_amimoto_h3 | 網目の鉄覆い兜 | 網目兜 | dgh_cage | 13500 | 3 | 網と同じ目の鉄。魚も弾も抜けない。 | tier=3 dur=37 mat=steel sight=-3 face=1 fx=res:4,search:9 2x2 kg=1.6
    dg_amimoto_h4 | 網元の鉤角兜 | 鉤角兜 | dgh_crest.1 | 19200 | 4 | 二本の鉤は網を引き寄せる形。 | tier=4 dur=60 mat=steel spd=-3 fx=search:12,stam:-8 2x2 kg=3
    dg_amimoto_h5 | 大漁頭の塗り笠 | 塗り笠 | dgh_kasa.1 | 60000 | 5 | 漆を七度塗った。雨も刃も玉になって落ちる。 | tier=6 dur=78 mat=comp spd=-3 hear=-11 fx=purse:3,search:13 2x2 kg=3.2
    @ crew=hikibune
    dg_hikibune_h1 | 機関番の鉢灯兜 | 機関灯兜 | dgh_mine | 1000 | 1 | 油の海でも消えない。灯りは弱い。 | tier=1 dur=19 mat=poly spd=-1 hear=-12 lamp=1 fx=metal:15 2x2 kg=0.4
    dg_hikibune_h2 | 曳船長の耳当て帽 | 曳船帽 | dgh_flap | 3300 | 2 | 汽笛の真下でも耳がつぶれない。 | tier=2 dur=28 mat=aramid fx=res:3,search:-5 2x2 kg=0.9
    dg_hikibune_h3 | 綱はじけの帯兜 | 綱はじけ | dgh_bowl | 8000 | 3 | はじけた綱が一度だけ帯に当たった。 | tier=3 dur=35 mat=steel sight=-5 fx=blast:20,carry:3,quiet:-7 2x2 kg=1.4
    dg_hikibune_h4 | 汽笛頭の鉄兜 | 汽笛兜 | dgh_bell | 26500 | 4 | 短く三度は後進の合図。 | tier=4 dur=56 mat=steel spd=-2 hear=-9 sight=-10 face=1 noaux=1 fx=metal:19,plate:15 2x2 kg=2.3
    dg_hikibune_h5 | 甲板長の垂れ布帽 | 甲板長帽 | dgh_cap.1 | 5600 | 2 | 怒鳴らなくても声が通る人の帽子。 | tier=3 dur=36 mat=aramid spd=-1 hear=-7 fx=stam:8,carry:3 2x2 kg=1.1
    @ crew=kuraban
    dg_kuraban_h1 | 倉番の猫徽章帽 | 猫徽章帽 | dgh_cap | 1250 | 1 | 徽章の猫は片目をつぶっている。 | tier=1 dur=19 mat=poly spd=-1 fx=quiet:6 2x2 kg=0.35
    dg_kuraban_h2 | 鍵穴照らしの兜 | 鍵穴兜 | dgh_mine | 3000 | 2 | 額の下だけ照らす。灯りは弱い。 | tier=2 dur=29 mat=poly lamp=1 noaux=1 fx=pry:15 2x2 kg=1.3
    dg_kuraban_h3 | 忍び番の口隠し | 口隠し | dgh_hood.1 | 14300 | 3 | くしゃみを三回分、吸い取る。 | tier=4 dur=50 mat=aramid spd=-2 hear=-6 fx=quiet:9,fog:11 2x2 kg=1.8
    dg_kuraban_h4 | 猫目の面兜 | 猫目面 | dgh_mask | 30500 | 4 | 細い穴が闇に慣れた目を助ける。 | tier=5 dur=61 mat=comp spd=-1 hear=-4 sight=+6 face=1 fx=quiet:14,res:-4 2x2 kg=2.1
    dg_kuraban_h5 | 倉頭の耳立て兜 | 耳立て兜 | dgh_crest | 85500 | 5 | 猫の耳のように二つ立っていたが、一つ欠けた。 | tier=6 dur=78 mat=steel spd=-4 hear=+15 fx=quiet:8,stam:-11 2x2 kg=3.8
    @ crew=shiosai
    dg_shiosai_h1 | 旅役者の深編み笠 | 深編み笠 | dgh_kasa.1 | 2000 | 1 | 顔を見せるのは幕が上がってから。 | tier=2 dur=21 mat=aramid fx=mist:12 2x2 kg=0.65
    dg_shiosai_h2 | 二枚目の木面 | 二枚目面 | dgh_mask | 2950 | 2 | いつも笑っている面。中の顔は知らない。 | tier=2 dur=28 mat=poly spd=-1 hear=-7 face=1 fx=swap:9 2x2 kg=1.2
    dg_shiosai_h3 | 黒子の前垂れ頭巾 | 前垂れ | dgh_hood.1 | 8100 | 3 | 前だけ見える薄布。誰とも目が合わない。 | tier=3 dur=49 mat=aramid sight=-4 fx=mist:16 2x2 kg=1.5
    dg_shiosai_h4 | 悪役の大角兜 | 悪役兜 | dgh_crest.1 | 31500 | 4 | 最後に必ず負ける役の兜。よくできている。 | tier=5 dur=58 mat=alu spd=-4 noaux=1 fx=res:4,swap:10,quiet:-10 2x2 kg=3.1
    dg_shiosai_h5 | 幽霊役の垂れ衣 | 垂れ衣 | dgh_veil.1 | 55000 | 5 | 輪郭が消える。足もないように歩く。 | tier=6 dur=76 mat=comp spd=-4 sight=-6 fx=mist:22,quiet:8 2x2 kg=4.1
    @ crew=kazami
    dg_kazami_h1 | 雨聞きの尖り笠 | 雨聞き笠 | dgh_kasa | 3000 | 1 | 笠に当たる音で、あと何分降るか分かる。 | tier=2 dur=26 mat=poly spd=-1 fx=rain:17 2x2 kg=0.6
    dg_kazami_h2 | 屋上観測の布垂れ帽 | 観測帽 | dgh_cap.1 | 2900 | 2 | 日と風のどちらからも首を守る。 | tier=2 dur=30 mat=aramid spd=-1 sight=+5 fx=stam:-6 2x2 kg=0.95
    dg_kazami_h3 | 凧揚げの風眼鏡帽 | 風眼鏡帽 | dgh_flap | 15300 | 3 | 目を細めずに風上を見られる。 | tier=4 dur=57 mat=aramid spd=-4 hear=-7 sight=+6 fx=run:2 2x2 kg=2.4
    dg_kazami_h4 | 風向羽の鋼兜 | 風向兜 | dgh_crest | 30500 | 4 | てっぺんの羽が回る。自分だけには見えない。 | tier=5 dur=54 mat=steel spd=-5 hear=+13 sight=-4 fx=rain:22,plate:-12 2x2 kg=3.7
    dg_kazami_h5 | 気圧室の丸窓兜 | 気圧兜 | dgh_dive | 100000 | 5 | 嵐の目に入る実験で使った兜。 | tier=6 dur=78 mat=titan spd=-5 hear=-6 sight=-7 face=1 fx=rain:32,res:4 2x2 kg=3.8
    @ crew=tatara
    dg_tatara_h1 | 炭焼きの黒頭巾 | 黒頭巾 | dgh_hood | 1850 | 1 | 煙で目が痛まないよう、額に折り返しがある。 | tier=1 dur=23 mat=aramid fx=res:4 2x2 kg=0.45
    dg_tatara_h2 | 火花受けの四角網 | 四角網 | dgh_veil.1 | 6300 | 2 | 四方の網が火花を落とす。 | tier=3 dur=46 mat=aramid spd=-1 sight=-4 fx=blast:16 2x2 kg=2.2
    dg_tatara_h3 | 湯汲みの鼻当て鉢 | 湯汲み鉢 | dgh_bowl.1 | 11000 | 3 | はねた鉄が鼻筋で割れた跡がある。 | tier=4 dur=45 mat=steel spd=-5 hear=-17 sight=-12 noaux=1 fx=res:4,search:-5 2x2 kg=2.6
    dg_tatara_h4 | ふいご頭の鉄鐘兜 | 鉄鐘兜 | dgh_bell.1 | 32000 | 4 | 鋳そこねた鐘を兜にした。叩くと低く鳴る。 | tier=4 dur=50 mat=steel spd=-4 face=1 fx=res:4,blast:12,quiet:-9 2x2 kg=3.4
    dg_tatara_h5 | 鍛冶番の鉄面 | 鍛冶面 | dgh_mask | 3800 | 2 | 炉の赤で焼けた色が残る面。 | tier=2 dur=29 mat=poly face=1 fx=blast:18,thirst:-8 2x2 kg=0.95
    @ crew=ohashi
    dg_ohashi_h1 | 夜組の顎灯兜 | 顎灯兜 | dgh_mine.1 | 2300 | 1 | 灯りは標準装備。真下の川がよく見える。 | tier=2 dur=19 mat=comp hear=-4 lamp=2 fx=metal:11 2x2 kg=0.55
    dg_ohashi_h2 | 鋲受けの鉢金兜 | 鋲受け兜 | dgh_bowl | 3800 | 2 | 飛んだ鋲を拾う係の兜。時々、頭で拾う。 | tier=3 dur=38 mat=alu spd=-3 hear=-8 fx=plate:10,stam:-7 2x2 kg=1.6
    dg_ohashi_h3 | 風除けの格子兜 | 風除け兜 | dgh_cage | 12300 | 3 | 橋の上の風は横から来る。 | tier=3 dur=50 mat=steel spd=-2 hear=-9 sight=-3 fx=metal:24,run:2 2x2 kg=2.5
    dg_ohashi_h4 | 橋塔の尖り兜 | 橋塔兜 | dgh_crest | 31500 | 4 | 塔の先と同じ形。風を二つに割る。 | tier=5 dur=59 mat=steel spd=-5 hear=-18 noaux=1 fx=plate:17,metal:18,hunger:-8 2x2 kg=3.1
    dg_ohashi_h5 | 架橋係の眼鏡帽 | 架橋帽 | dgh_flap | 8700 | 3 | 向こう岸の合図を読むための眼鏡。 | tier=3 dur=50 mat=poly spd=-1 sight=+5 fx=metal:16,thirst:-7 2x2 kg=1.7
    @ crew=yomawari
    dg_yomawari_h1 | 夜回り看護の丸帽 | 看護丸帽 | dgh_cap | 1800 | 1 | 髪をすっかりしまう帽子。手元が暗くならない。 | tier=1 dur=25 mat=poly fx=med:13,run:-1 2x2 kg=0.65
    dg_yomawari_h2 | 消毒係の口布頭巾 | 消毒頭巾 | dgh_hood.1 | 3800 | 2 | 息も咳も布の中に置いていく。 | tier=2 dur=31 mat=aramid fx=fog:12,med:9,hunger:-9 2x2 kg=0.9
    dg_yomawari_h3 | 夜往診の灯り鉢 | 夜往診鉢 | dgh_mine | 11100 | 3 | 喉の奥を見るための灯。灯りは弱い。 | tier=4 dur=58 mat=alu spd=-4 hear=-14 sight=-6 lamp=1 fx=med:11 2x2 kg=2.8
    dg_yomawari_h4 | 隔離棟の紗かぶり兜 | 隔離紗兜 | dgh_veil | 20500 | 4 | 中と外を分ける紗。息苦しいが安全だ。 | tier=4 dur=49 mat=comp spd=-3 face=1 fx=fog:17,med:8,run:-2 2x2 kg=1.9
    dg_yomawari_h5 | 最前線の救護兜 | 前線兜 | dgh_bowl.1 | 87500 | 5 | 倒れた人の上にかがむ者の兜。 | tier=6 dur=78 mat=titan spd=-3 face=1 noaux=1 fx=grit:16,med:9,toss:-11 2x2 kg=3.4
    @ crew=hatogoya
    dg_hatogoya_h1 | 鳩番の羽飾り帽 | 羽飾り帽 | dgh_cap | 2000 | 1 | 羽は一番速かった一羽のもの。 | tier=2 dur=18 mat=aramid hear=+9 2x2 kg=0.8
    dg_hatogoya_h2 | 卵温めの毛頭巾 | 毛頭巾 | dgh_hood | 3800 | 2 | 冬は卵を中に入れて温めた。 | tier=3 dur=35 mat=aramid spd=-2 sight=-4 fx=stam:11 2x2 kg=1.1
    dg_hatogoya_h3 | 屋根上の平笠 | 屋根平笠 | dgh_kasa | 8100 | 3 | まぶしい空から帰る点を探す。 | tier=3 dur=48 mat=comp spd=-1 hear=+7 sight=+7 fx=run:-3 2x2 kg=1.3
    dg_hatogoya_h4 | 遠飛び調べの眼鏡帽 | 遠飛び帽 | dgh_flap | 21500 | 4 | どこまで飛んだか、目で追い切る。 | tier=5 dur=58 mat=poly spd=-4 sight=+7 fx=learn:2,toss:-8 2x2 kg=3.5
    dg_hatogoya_h5 | 鷹役の双窓面 | 鷹役面 | dgh_mask.1 | 87500 | 5 | 鳩に鷹を教えるための面。一番の先生だ。 | tier=6 dur=72 mat=titan spd=-3 hear=+11 sight=-5 face=1 fx=learn:6,quiet:-6 2x2 kg=2.9
    @ crew=kurotan
    dg_kurotan_h1 | 炭塵よけの首頭巾 | 炭塵頭巾 | dgh_hood | 1000 | 1 | 洗っても水が黒い。 | tier=1 dur=15 mat=aramid fx=fog:9 2x2 kg=0.25
    dg_kurotan_h2 | 一番坑の丸灯兜 | 一番坑兜 | dgh_mine | 3800 | 2 | 灯りは弱い。昔の油灯を電球にしただけだ。 | tier=2 dur=35 mat=alu lamp=1 fx=first:24 2x2 kg=1.3
    dg_kurotan_h3 | 導線つきの坑夫兜 | 導線兜 | dgh_mine.1 | 12200 | 3 | 灯りは標準装備。線は背中の電池へ伸びる。 | tier=4 dur=43 mat=comp spd=-3 hear=-9 lamp=2 fx=first:29,stam:-8 2x2 kg=2
    dg_kurotan_h4 | 落盤よけの厚鉢 | 落盤鉢 | dgh_bowl | 26500 | 4 | 天井が落ちた日、この鉢だけ残った。 | tier=5 dur=76 mat=alu spd=-5 hear=-8 sight=-7 noaux=1 fx=first:27,blast:17 2x2 kg=3.3
    dg_kurotan_h5 | 開かずの坑の双灯兜 | 双灯兜 | dgh_mine.2 | 59500 | 5 | 灯りは標準装備。埋まった坑から、二つとも点いたまま出た。 | tier=6 dur=78 mat=comp spd=-4 hear=-9 lamp=3 fx=first:36,search:12 2x2 kg=3.2
  `, by),
  // ---------------------------------------------------------------- リグ
  ...table('rig', `
    @ crew=minasoko
    dg_minasoko_r1 | 鉛玉の腰帯 | 鉛帯 | dgr_belt | 4700 | 1 | もとは沈むための重り。今は弾で沈む。 | grid=4x2 rld=-2 fx=carry:-2,swap:9 2x1 kg=0.75
    dg_minasoko_r2 | 命綱の胸環 | 胸環 | dgr_hook | 12200 | 2 | 輪に指をかければ、次の一歩が軽い。 | grid=3x4 spd=-2 rld=+6 fx=stam:8,search:-6 2x3 kg=1.4
    dg_minasoko_r3 | 二本挿しの気瓶胴 | 気瓶胴 | dgr_flask | 23500 | 3 | 空の気瓶を抜き、薬と水を挿した。 | grid=6x3 spd=-5 rld=+4 fx=thirst:13,quiet:-7 3x3 kg=2.9
    dg_minasoko_r4 | 潜り手の長袋ベスト | 長袋着 | dgr_long | 38000 | 4 | 長い袋は銛のため。弾倉なら三つ重なる。 | grid=5x4 spd=-5 rld=+11 fx=swap:14,run:-2 3x3 kg=3.9
    dg_minasoko_r5 | 三本立ての主任胴 | 三本立 | dgr_flask.1 | 90000 | 5 | 組の頭が着た胴。息も弾も、人より長くもつ。 | grid=6x4 spd=-4 rld=+18 fx=stam:20,carry:4,thirst:11 3x4 kg=2.5
    @ crew=takaento
    dg_takaento_r1 | 四つ鉤の登り帯 | 四つ鉤 | dgr_hook.1 | 2000 | 1 | 鉤を鉄に掛けて両手を空ける。物を探すのも早い。 | grid=6x1 spd=-1 rld=+4 fx=search:8,quiet:-4 2x2 kg=0.35
    dg_takaento_r2 | 煙道掃除の道具巻き | 煙道巻 | dgr_roll | 8600 | 2 | 筒ブラシの穴に弾倉が合う。偶然にしては良い。 | grid=5x2 spd=-1 rld=+12 fx=swap:8,carry:-2 2x3 kg=0.85
    dg_takaento_r3 | 縄ばしごの襷袋 | 縄襷 | dgr_sash | 23500 | 3 | 片掛けなので登る足を邪魔しない。 | grid=5x3 spd=-1 rld=+2 fx=run:3,thirst:-10 2x3 kg=1.5
    dg_takaento_r4 | 高所の十字襷 | 高所襷 | dgr_sash.1 | 38500 | 4 | 袋が体に張りつく。風にも鉄の音にも強い。 | grid=6x3 spd=-2 rld=+13 fx=metal:19,swap:9 3x3 kg=1.4
    dg_takaento_r5 | 頂上の命環 | 頂上環 | dgr_hook | 76500 | 5 | ここまで登った者だけが使える環。足が先に動く。 | grid=6x4 spd=-7 rld=+11 fx=run:5,metal:25,thirst:-8 3x4 kg=3.8
    @ crew=isaribi
    dg_isaribi_r1 | 手網の胸袋 | 手網袋 | dgr_net | 1550 | 1 | 指が入ればすぐ取れる。走ると揺れる。 | grid=3x2 spd=-2 rld=-6 fx=search:6,quiet:-6 2x2 kg=0.9
    dg_isaribi_r2 | 浮き玉の網胴着 | 浮き網着 | dgr_net.1 | 7600 | 2 | 浮き玉を五つ付けた。川に落ちても弾は沈まない。 | grid=5x2 rld=-3 fx=hunger:9 2x3 kg=0.9
    dg_isaribi_r3 | 餌樽の腰提げ | 餌樽提 | dgr_keg.1 | 18200 | 3 | 栓を抜けば水が出る。餌の匂いはもう取れない。 | grid=6x3 spd=-5 rld=-8 fx=thirst:11,quiet:-8,hunger:6 2x4 kg=3.4
    dg_isaribi_r4 | 夜食の両提げ袋 | 夜食袋 | dgr_twin | 38500 | 4 | 右に握り飯、左に弾。暗くても間違えない。 | grid=6x3 spd=-1 rld=+7 fx=hunger:12,swap:13 3x3 kg=1.8
    dg_isaribi_r5 | 漁り火頭の板入り胴 | 漁火胴 | dgr_plate.1 | 105000 | 5 | 板を一枚しのばせた胴。灯を消して一番に上がる。 | tier=6 dur=100 mat=ceramic cov=belly,legs grid=5x3 spd=-11 rld=+9 fx=mist:25,swap:9,thirst:-12 3x4 kg=11.2
    @ crew=tebata
    dg_tebata_r1 | 五色旗の小袋帯 | 五色帯 | dgr_belt.1 | 2050 | 1 | 旗を色ごとに分ける袋。探し物が早くなる。 | grid=3x2 rld=-7 fx=search:7 2x1 kg=0.6
    dg_tebata_r2 | 電鍵手の道具巻き | 電鍵巻 | dgr_roll.1 | 12100 | 2 | 七つの穴に七つの道具。一つも鳴らない。 | grid=3x4 spd=-2 rld=+6 fx=quiet:7,carry:-2 2x3 kg=1.4
    dg_tebata_r3 | 旗縫いの三つ袋 | 旗縫袋 | dgr_apron.1 | 18100 | 3 | 糸巻きの場所に弾倉。取り出すときに引っかからない。 | grid=5x3 spd=-2 fx=swap:13,stam:-10 3x3 kg=1.8
    dg_tebata_r4 | 伝令の胸板胴 | 伝令胴 | dgr_plate | 34500 | 4 | 走りながら旗を読む人の胴。薄い板が入る。 | tier=5 dur=49 mat=ceramic grid=5x2 spd=-7 fx=way:41,run:2,thirst:-9 3x3 kg=8.6
    dg_tebata_r5 | 電報配りの蓋袋 | 電報袋 | dgr_twin.1 | 11000 | 2 | 二重の蓋が雨を通さない。走る足も速い。 | grid=4x3 rld=-3 fx=rain:15,carry:-2 3x2 kg=1.5
    @ crew=kujira
    dg_kujira_r1 | 骨針の腰袋 | 骨針袋 | dgr_belt | 3900 | 1 | 針と糸と、投げる物をひとつ。 | grid=4x2 rld=-3 fx=toss:8 2x1 kg=0.7
    dg_kujira_r2 | 銛受けの腰環 | 銛受環 | dgr_hook | 5500 | 2 | 重い物を輪に預け、腕は休ませる。 | grid=4x2 spd=-1 rld=+14 fx=toss:10,search:-7 2x2 kg=0.8
    dg_kujira_r3 | 鯨油の双瓶胴 | 鯨油胴 | dgr_flask | 17300 | 3 | 油の瓶に水を入れた。少し虹色に光る。 | grid=5x3 spd=-2 rld=+1 fx=thirst:12,hunger:9 3x3 kg=1.8
    dg_kujira_r4 | 潮吹き印の水樽 | 潮吹樽 | dgr_keg | 38500 | 4 | 二日分の水。揺れるたびに海の音がする。 | grid=4x5 spd=-2 rld=+9 fx=thirst:17,quiet:-10,carry:4 3x4 kg=2.3
    dg_kujira_r5 | 銛綱かごの胸網 | 銛綱網 | dgr_net | 24000 | 3 | 綱がからまない編み方。投げ物もからまない。 | grid=6x3 spd=-5 rld=+4 fx=toss:9,swap:7 3x3 kg=2.8
    @ crew=shiraiwa
    dg_shiraiwa_r1 | のみ五本の胸巻き | のみ五本 | dgr_roll | 4700 | 1 | 一番細いのみは錠前にも効く。 | grid=4x2 rld=-2 fx=pry:12,thirst:-5 2x2 kg=0.75
    dg_shiraiwa_r2 | 石工の二枚袋 | 石工袋 | dgr_apron | 6200 | 2 | 底が二重で、とがった石でも破れない。 | grid=5x2 spd=-3 rld=+9 fx=carry:4,run:-2 2x3 kg=0.95
    dg_shiraiwa_r3 | 滑車係の四つ鉤 | 滑車鉤 | dgr_hook.1 | 20500 | 3 | 滑車の数だけ荷が軽くなる。 | grid=4x4 spd=-3 rld=+6 fx=carry:5,quiet:-8 3x3 kg=2.6
    dg_shiraiwa_r4 | 岸壁組の石板胴 | 岸壁胴 | dgr_plate | 38000 | 4 | 内側に薄石を一枚。冷たくて、よく止まる。 | tier=3 dur=46 mat=comp cov=belly grid=5x3 spd=-6 fx=blast:26,run:-3 3x3 kg=8.6
    dg_shiraiwa_r5 | 石切り頭の小引き出し | 石引出 | dgr_chest | 89000 | 5 | 楔も弾も大きさで分ける。探す手が迷わない。 | grid=6x4 spd=-4 rld=+15 fx=search:15,pry:16,carry:4 3x4 kg=2.7
    @ crew=tokei
    dg_tokei_r1 | ねじ回しの胸巻き | ねじ回し | dgr_roll | 1500 | 1 | どのねじにも合う一本が必ずある。 | grid=3x2 spd=-3 rld=-8 fx=jam:20 2x2 kg=0.8
    dg_tokei_r2 | 歯車小分けの腰帯 | 小分け帯 | dgr_belt.1 | 6300 | 2 | 小さな歯車をなくさない袋。弾もなくさない。 | grid=2x4 rld=+14 fx=search:8,carry:-2 2x1 kg=0.95
    dg_tokei_r3 | 時計師の九つ引き出し | 九つ引き | dgr_chest.1 | 23500 | 3 | 九つの中身を見ないで言える人の胴。 | grid=4x4 spd=-4 rld=+11 fx=search:12,swap:8,run:-3 2x4 kg=2.1
    dg_tokei_r4 | 塔守りの四つ袋板胴 | 塔守り胴 | dgr_plate.1 | 52000 | 4 | 袋の大きさが弾倉の大きさと同じ。作った人は黙っていた。 | tier=4 dur=95 mat=comp cov=legs grid=4x3 spd=-5 rld=+7 fx=swap:15,toss:-9 3x3 kg=7.3
    dg_tokei_r5 | 親方の工具だんす胴 | 工具だんす | dgr_chest | 76000 | 5 | 引けば工具、押せば弾。どちらも油が差してある。 | grid=6x4 spd=-1 rld=-8 fx=jam:40,swap:15,thirst:-10 3x4 kg=2.8
    @ crew=watashi
    dg_watashi_r1 | 切符切りの肩帯 | 切符帯 | dgr_sash | 4900 | 1 | 切符の束の代わりに弾を五つ。 | grid=4x2 spd=-3 rld=+14 fx=swap:9 3x2 kg=1
    dg_watashi_r2 | 桟橋係の四つ袋 | 桟橋袋 | dgr_belt | 6800 | 2 | 釣り銭の袋は今もじゃらりと鳴る。 | grid=4x2 spd=-1 rld=+16 fx=aim:6,quiet:-7 2x1 kg=0.8
    dg_watashi_r3 | 渡船護衛の三袋胴 | 三袋胴 | dgr_plate | 23500 | 3 | 板は薄いが、最初の一撃を外へ流す角度だ。 | tier=2 dur=63 mat=steel cov=belly,legs grid=4x3 spd=-6 rld=+9 fx=first:19,thirst:-9 3x3 kg=5.8
    dg_watashi_r4 | 船室水の小樽提げ | 船室樽 | dgr_keg | 45000 | 4 | 揺れてもこぼれない栓。乗客にも分けた。 | grid=5x4 spd=-5 rld=+9 fx=thirst:15,aim:6 3x3 kg=4.7
    dg_watashi_r5 | 終便の六つ袋ベスト | 終便着 | dgr_long.1 | 570000 | 6 | 最後の便の護衛だけが着た。すべての袋に手が届く。 | grid=6x4 rld=+20 fx=first:36,swap:16,aim:7 3x2 kg=0.7
    @ crew=bidoro
    dg_bidoro_r1 | 吹き竿の一本襷 | 吹竿襷 | dgr_sash | 2000 | 1 | 竿を背に回す帯。両手が空く。 | grid=3x2 fx=still:6 2x2 kg=0.2
    dg_bidoro_r2 | 色粉つぼの四つ袋 | 色粉袋 | dgr_belt | 6000 | 2 | 青、赤、緑、透明。今は薬で分ける。 | grid=4x2 rld=+15 fx=med:10,quiet:-5 2x1 kg=0.65
    dg_bidoro_r3 | ガラス玉の四つ箱 | 玉箱胴 | dgr_chest | 20500 | 3 | 綿を敷いた引き出し。揺れても割れない。 | grid=5x3 spd=-2 fx=still:9,carry:-2 2x3 kg=1.6
    dg_bidoro_r4 | 薬瓶師の三つ瓶胴 | 薬瓶胴 | dgr_flask.1 | 38500 | 4 | 自分で吹いた瓶に自分で薬を詰める。 | grid=5x4 spd=-4 rld=+11 fx=med:15,clot:18,run:-3 3x3 kg=3.5
    dg_bidoro_r5 | 割れ物係の綿袋前掛け | 綿袋前掛 | dgr_apron | 8700 | 2 | 割れ物を運ぶ人は、歩き方がうまい。 | grid=5x2 spd=-1 rld=+9 fx=quiet:8,clot:10 2x3 kg=0.9
    @ crew=todai
    dg_todai_r1 | 油差しの五つ袋 | 油差し袋 | dgr_belt.1 | 3900 | 1 | 灯の油を五つに分ける。一つは自分の分。 | grid=2x4 spd=-2 rld=+1 fx=fog:11 2x1 kg=1.2
    dg_todai_r2 | 灯油樽の胸提げ | 灯油樽提 | dgr_keg.1 | 7600 | 2 | 油は燃え切った。水を入れても灯の匂いがする。 | grid=5x2 rld=+3 fx=thirst:13,run:-2 2x3 kg=0.45
    dg_todai_r3 | 日誌入れの両袋 | 日誌袋 | dgr_twin.1 | 18300 | 3 | 晴れ、晴れ、霧。最後の頁は霧のまま。 | grid=6x2 spd=-2 rld=+20 fx=fog:14,search:7 3x2 kg=1.2
    dg_todai_r4 | 螺旋段の長ベスト | 螺旋着 | dgr_long | 33000 | 4 | 狭い段でも袋が壁に当たらない。 | grid=5x3 rld=+19 fx=stam:12,fog:11,carry:-2 3x3 kg=1.7
    dg_todai_r5 | 霧笛の空気瓶胴 | 霧笛胴 | dgr_flask | 11600 | 3 | 笛を鳴らす空気の瓶。吸えば頭が冴える。 | grid=4x3 spd=-2 fx=fog:18,stam:10,hear:-6 2x3 kg=1.7
    @ crew=yubin
    dg_yubin_r1 | 切手箱の斜め帯 | 切手帯 | dgr_sash | 1500 | 1 | 五つの箱。一つ目はいつも空にしておく。 | grid=3x2 spd=-3 rld=-8 fx=swap:9 2x2 kg=0.85
    dg_yubin_r2 | 浜便の両掛け袋 | 両掛け | dgr_twin | 8000 | 2 | 左右の重さをそろえるのが長く歩くこつ。 | grid=5x2 rld=+12 fx=carry:3,blast:-10 2x3 kg=0.75
    dg_yubin_r3 | 速達の十字帯 | 速達帯 | dgr_sash.1 | 10400 | 3 | 急ぎの印が付いた帯。走るほど体に締まる。 | grid=5x2 rld=+7 fx=run:4,carry:-3 2x2 kg=0.55
    dg_yubin_r4 | 局長の三つ受け前掛け | 局長前掛 | dgr_apron.1 | 32500 | 4 | 受ける、分ける、送る。手が順番を覚えている。 | grid=5x3 rld=+19 fx=swap:12,search:8,blast:-14 3x3 kg=2.1
    dg_yubin_r5 | 留置便の大蓋袋 | 留置袋 | dgr_twin.1 | 78000 | 5 | 取りに来ない手紙をまだ入れている。 | grid=6x4 spd=-3 rld=+13 fx=stam:16,carry:4,hear:-6 3x4 kg=2.9
    @ crew=hachi
    dg_hachi_r1 | 燻し草の五つ袋 | 燻し袋 | dgr_belt.1 | 2000 | 1 | 草の匂いが、人の匂いを消す。 | grid=3x2 rld=-3 fx=quiet:8 2x1 kg=0.2
    dg_hachi_r2 | 蜜刀の胸巻き | 蜜刀巻 | dgr_roll | 12100 | 2 | ろうを切る刃は音を立てない。 | grid=4x3 spd=-3 rld=+8 fx=quiet:7,clot:10 3x2 kg=1.9
    dg_hachi_r3 | 蜜樽の胸提げ | 蜜樽提 | dgr_keg | 21500 | 3 | 底に残った蜜を水に溶かす。一口で足りる。 | grid=5x3 spd=-1 rld=+8 fx=hunger:12,run:-2 2x3 kg=1.6
    dg_hachi_r4 | 採蜜の二つ袋前掛け | 採蜜前掛 | dgr_apron | 34500 | 4 | べたつく手でも開けられる大きな袋。 | grid=6x3 spd=-2 rld=+14 fx=med:12,quiet:7,stam:-10 3x3 kg=1.6
    dg_hachi_r5 | 巣箱つりの胸環 | 巣箱環 | dgr_hook | 6000 | 2 | 重い箱を輪に掛けて運ぶ。 | grid=4x2 rld=+14 fx=carry:4,quiet:7 2x2 kg=0.6
    @ crew=himuro
    dg_himuro_r1 | 雪解け水の胸樽 | 雪解け樽 | dgr_keg | 4700 | 1 | 冷たいまま夜まで飲める。 | grid=4x2 spd=-3 rld=+7 fx=thirst:6 2x2 kg=1.4
    dg_himuro_r2 | 氷ばさみの腰環 | 氷ばさみ | dgr_hook | 5200 | 2 | 重い氷を下げる環。荷が腰に乗る。 | grid=5x2 spd=-1 rld=-8 fx=carry:3,swap:-7 2x3 kg=1.2
    dg_himuro_r3 | 冷水瓶の二つ掛け | 冷水掛 | dgr_flask | 18200 | 3 | 瓶のまわりにおがくずを詰めた。 | grid=6x3 spd=-5 rld=-4 fx=thirst:13,stam:6,run:-2 3x3 kg=1.7
    dg_himuro_r4 | 氷室守りの板袋胴 | 氷室守胴 | dgr_plate.1 | 33000 | 4 | 板は冬に鍛えた。割れにくい。 | tier=5 dur=51 mat=ceramic grid=5x2 spd=-5 fx=plate:14,thirst:9,quiet:-6 3x3 kg=10.8
    dg_himuro_r5 | 削り氷屋の九つ箱胴 | 九つ箱 | dgr_chest.1 | 77500 | 5 | シロップの瓶が九本。今は薬がきれいに並ぶ。 | grid=6x4 spd=-4 rld=+15 fx=med:20,thirst:12,hunger:14 3x4 kg=3.2
    @ crew=shioya
    dg_shioya_r1 | 塩分けの三つ袋 | 塩分け袋 | dgr_apron.1 | 1400 | 1 | 粗塩、焼き塩、にがり。傷には粗塩だ。 | grid=3x2 spd=-4 rld=-8 fx=clot:15 2x2 kg=0.8
    dg_shioya_r2 | 天秤棒の両袋 | 天秤袋 | dgr_twin | 5200 | 2 | 両肩に同じ重さ。塩屋は歩くのが上手い。 | grid=3x3 spd=-1 rld=+4 fx=carry:3,quiet:-5,thirst:-11 2x3 kg=0.95
    dg_shioya_r3 | 焼き塩の小樽 | 焼塩樽 | dgr_keg.1 | 18100 | 3 | なめれば腹がもつ。水は多めに。 | grid=5x3 spd=-2 rld=-3 fx=hunger:14,thirst:-6,clot:16 3x3 kg=1.5
    dg_shioya_r4 | 塩蔵の小引き出し | 塩蔵引出 | dgr_chest.1 | 34500 | 4 | 湿らせない引き出しは、薬も弾も守る。 | grid=6x3 spd=-1 rld=+7 fx=clot:26,med:8,carry:-4 3x3 kg=1.8
    dg_shioya_r5 | 塩干し網の胸掛け | 塩干し網 | dgr_net | 12000 | 2 | 干し魚をつるした網。匂いで仲間が寄ってくる。 | grid=3x4 spd=-2 rld=+7 fx=hunger:10,search:5 2x3 kg=1.4
    @ crew=amimoto
    dg_amimoto_r1 | 小魚よりの胸網 | 小魚網 | dgr_net | 2400 | 1 | 小さい物ほど底に残る網。 | grid=3x2 fx=search:8 2x2 kg=0.2
    dg_amimoto_r2 | 浜勘定の四つ袋 | 浜勘定 | dgr_belt | 6100 | 2 | 一つは自分、一つは船、一つは浜、一つは海の分。 | grid=4x2 rld=+14 fx=purse:3,quiet:-5 2x1 kg=0.7
    dg_amimoto_r3 | 浮き玉数えの網着 | 玉数え着 | dgr_net.1 | 22000 | 3 | 浮き玉の数で持ち物の数が分かる。 | grid=6x3 spd=-4 rld=-6 fx=search:8,carry:-4 3x3 kg=1.7
    dg_amimoto_r4 | 網針の七本巻き | 網針巻 | dgr_roll.1 | 38500 | 4 | 目の細かさで針を替える。 | grid=6x3 spd=-1 rld=+7 fx=search:13,quiet:6 3x3 kg=2.1
    dg_amimoto_r5 | 大網つりの四つ鉤 | 大網鉤 | dgr_hook.1 | 7600 | 2 | 一人では持てない網を四つに分けて掛ける。 | grid=5x2 rld=-4 fx=carry:3,search:6 2x3 kg=1
    @ crew=hikibune
    dg_hikibune_r1 | 綱留めの胸金具 | 綱留め | dgr_hook | 2700 | 1 | 綱を仮に留める金具。荷も仮に留める。 | grid=3x2 rld=+4 fx=carry:4 2x2 kg=1
    dg_hikibune_r2 | 缶焚きの四つ袋帯 | 缶焚き帯 | dgr_belt | 6300 | 2 | 石炭の粉が縫い目に残る。 | grid=4x2 rld=+15 fx=metal:15,thirst:-9 2x1 kg=0.75
    dg_hikibune_r3 | 缶水の胸樽 | 缶水樽 | dgr_keg | 23500 | 3 | 蒸気にする前の水。うまくはない。 | grid=5x3 rld=+6 fx=thirst:15,metal:16 2x3 kg=1.7
    dg_hikibune_r4 | 押し船の板胴 | 押し船胴 | dgr_plate | 38000 | 4 | 腹で船を押す組の胴。板は曲がっている。 | tier=3 dur=53 mat=ceramic cov=neck grid=4x3 spd=-5 rld=+17 fx=carry:6,blast:12,quiet:-7 3x2 kg=6.1
    dg_hikibune_r5 | 曳き綱係の十字帯 | 曳綱十字 | dgr_sash.1 | 10600 | 3 | 二本の綱を両肩で引き分ける。 | grid=4x3 spd=-3 rld=+13 fx=carry:3,stam:9,aim:-4 2x3 kg=2.4
    @ crew=kuraban
    dg_kuraban_r1 | 鍵束の小袋帯 | 鍵束帯 | dgr_belt.1 | 840 | 1 | 鍵が鳴らないよう一つずつ布袋に入れる。 | grid=2x2 rld=-3 fx=pry:10 2x1 kg=0.4
    dg_kuraban_r2 | 合鍵師の胸巻き | 合鍵巻 | dgr_roll | 9200 | 2 | 盗むためではない。なくした人のためだ。 | grid=3x3 rld=+9 fx=pry:14,quiet:7,thirst:-6 2x2 kg=1
    dg_kuraban_r3 | 目録係の四つ引き | 目録引き | dgr_chest | 19500 | 3 | どこに何があるか、体が覚える。 | grid=5x3 spd=-1 rld=+2 fx=search:11,carry:-3 2x3 kg=1.3
    dg_kuraban_r4 | 猫の餌入れ両袋 | 餌入れ袋 | dgr_twin | 26500 | 4 | 右は猫の、左は自分の。時々逆になる。 | grid=5x3 spd=-1 rld=+16 fx=hunger:14,quiet:8,blast:-17 3x2 kg=1.6
    dg_kuraban_r5 | 倉番頭の長ベスト | 番頭着 | dgr_long | 78500 | 5 | 長い袋に鍵が四本。どの扉も待たずに開く。 | grid=6x4 spd=-6 rld=+3 fx=pry:22,quiet:9,run:4 3x4 kg=3.6
    @ crew=shiosai
    dg_shiosai_r1 | 早替わりの襷帯 | 早替り帯 | dgr_sash | 4700 | 1 | 引けば一息で次の役になる。 | grid=4x2 spd=-1 rld=+5 fx=swap:10 2x2 kg=0.6
    dg_shiosai_r2 | 化粧道具の五つ袋 | 化粧袋 | dgr_belt.1 | 4900 | 2 | 白粉、紅、墨、刷毛、弾倉。 | grid=8x1 spd=-1 rld=+4 fx=swap:12,thirst:-9 2x1 kg=1
    dg_shiosai_r3 | 小道具方の両蓋袋 | 小道具袋 | dgr_twin.1 | 23500 | 3 | 出番の順に入っている。 | grid=3x5 spd=-3 rld=+9 fx=swap:9,quiet:8 3x3 kg=2
    dg_shiosai_r4 | かつら師の櫛巻き | 櫛巻き | dgr_roll.1 | 30000 | 4 | 櫛の歯が弾倉の列にそろう。 | grid=5x3 rld=+17 fx=swap:11,mist:13,carry:-3 3x3 kg=1.8
    dg_shiosai_r5 | 大道具の釘袋前掛け | 釘袋前掛 | dgr_apron | 23500 | 3 | 釘をくわえた口で指示を出す。 | grid=6x3 spd=-4 rld=-8 fx=swap:14,blast:-9 2x4 kg=3.7
    @ crew=kazami
    dg_kazami_r1 | 雨量筒の腰袋 | 雨量袋 | dgr_belt | 2000 | 1 | 筒の目盛りは弾の数にもなる。 | grid=3x2 spd=-2 rld=-8 fx=rain:15 2x1 kg=0.85
    dg_kazami_r2 | 風速計の道具巻き | 風速巻 | dgr_roll | 5200 | 2 | 羽根と軸と油。組めば風が読める。 | grid=4x2 rld=-7 fx=aim:6,search:-5 2x2 kg=0.7
    dg_kazami_r3 | 観測帳の両袋 | 観測帳袋 | dgr_twin | 21500 | 3 | 右は今日、左は昨日。明日は頭の中だ。 | grid=5x3 rld=+8 fx=hear:8,carry:-3 2x3 kg=1.4
    dg_kazami_r4 | 気象係の六つ袋着 | 気象着 | dgr_long.1 | 47500 | 4 | 雨具がすぐ出る六つ袋。 | grid=6x3 spd=-2 rld=+14 fx=rain:21,swap:8,toss:-7 3x3 kg=2.1
    dg_kazami_r5 | 凧糸巻きの胸環 | 凧糸環 | dgr_hook | 7000 | 2 | 大凧に引かれても体が浮かない環。 | grid=3x3 rld=+10 fx=run:2,carry:-3 2x2 kg=0.75
    @ crew=tatara
    dg_tatara_r1 | 湯ばさみの四つ鉤 | 湯ばさみ | dgr_hook.1 | 1550 | 1 | 熱い物は手で持たない。鉤に掛ける。 | grid=3x2 spd=-3 rld=-8 fx=toss:9 2x2 kg=0.85
    dg_tatara_r2 | 型砂の二つ袋前掛け | 型砂前掛 | dgr_apron | 6300 | 2 | 袋の底に細かい砂。弾が滑らない。 | grid=5x2 spd=-1 rld=-8 fx=swap:13,quiet:-6 2x3 kg=1
    dg_tatara_r3 | 焼き入れの水樽 | 焼入れ樽 | dgr_keg.1 | 15000 | 3 | 鋼を冷やす水。人が飲んでも同じくらい効く。 | grid=6x2 spd=-2 rld=+18 fx=thirst:13,blast:12 3x2 kg=1.2
    dg_tatara_r4 | 鉄流しの胸板胴 | 鉄流し胴 | dgr_plate | 34000 | 4 | 流した鉄が冷える前に叩いた板。 | tier=5 dur=44 mat=ceramic grid=5x2 spd=-7 fx=res:4,blast:15,run:-3 3x3 kg=9.7
    dg_tatara_r5 | ふいご直しの五本巻き | ふいご巻 | dgr_roll | 24000 | 3 | 革針と槌と鋲。火を絶やさない道具だ。 | grid=5x3 spd=-1 rld=+3 fx=blast:22,jam:14 2x3 kg=1.6
    @ crew=ohashi
    dg_ohashi_r1 | 鋲袋の四つ帯 | 鋲袋帯 | dgr_belt | 3900 | 1 | 投げられた鋲を袋で受ける名人がいた。 | grid=2x4 spd=-2 fx=metal:17 2x1 kg=2.3
    dg_ohashi_r2 | 安全索の四つ鉤 | 安全索鉤 | dgr_hook.1 | 12400 | 2 | 必ず二つ掛けてから次を外す。 | grid=4x3 fx=plate:15,run:-2 3x2 kg=1.3
    dg_ohashi_r3 | 高所の工具十字帯 | 工具十字 | dgr_sash.1 | 17500 | 3 | 落とせば川まで三秒。だから残らずひもで結ぶ。 | grid=5x3 rld=-8 fx=metal:25,jam:21,search:-8 3x3 kg=0.65
    dg_ohashi_r4 | 締め鍵の七本巻き | 締め鍵巻 | dgr_roll.1 | 47500 | 4 | 大きさの違う鍵が七本。銃のねじも締まる。 | grid=4x5 spd=-2 rld=+10 fx=jam:22,swap:10,quiet:-6 3x4 kg=2.6
    dg_ohashi_r5 | 現場頭の四つ袋胴 | 現場頭胴 | dgr_plate.1 | 77500 | 5 | 昼飯の袋が一番大きい。 | tier=4 dur=78 mat=comp cov=belly,neck grid=6x3 spd=-11 rld=-8 fx=metal:30,plate:13,hunger:11 3x3 kg=11
    @ crew=yomawari
    dg_yomawari_r1 | 包帯の四つ巻き袋 | 包帯袋 | dgr_belt | 2400 | 1 | 端がすぐ引き出せる巻き方がある。 | grid=3x2 rld=-2 fx=clot:14 2x1 kg=0.65
    dg_yomawari_r2 | 往診かばんの両袋 | 往診両袋 | dgr_twin.1 | 12300 | 2 | 左は薬、右は道具。暗闇でも分かる。 | grid=3x4 spd=-1 rld=+7 fx=med:13,blast:-9 2x3 kg=1.5
    dg_yomawari_r3 | 点滴瓶の二つ掛け | 点滴掛 | dgr_flask | 23500 | 3 | 瓶を割らない歩き方は、静かな歩き方だ。 | grid=5x3 spd=-1 rld=+9 fx=med:12,quiet:7,run:-1 2x3 kg=1.5
    dg_yomawari_r4 | 手術番の三つ袋掛け | 手術番掛 | dgr_apron.1 | 39000 | 4 | 渡す順に袋が並ぶ。 | grid=6x3 spd=-2 rld=+9 fx=med:16,clot:18,toss:-10 3x3 kg=1.9
    dg_yomawari_r5 | 薬種係の九つ引き胴 | 薬種胴 | dgr_chest.1 | 96000 | 5 | 九つの引き出し。一番下は眠れない夜のため。 | grid=8x3 rld=+5 fx=med:19,grit:10,thirst:11 3x4 kg=1.7
    @ crew=hatogoya
    dg_hatogoya_r1 | 豆袋の四つ帯 | 豆袋帯 | dgr_belt | 2000 | 1 | 豆、麦、とうもろこし、弾。 | grid=3x2 fx=learn:3 2x1 kg=0.2
    dg_hatogoya_r2 | 通信筒の斜め帯 | 通信筒帯 | dgr_sash | 4900 | 2 | 鳩の脚に付ける筒が五本。文字は小さく書く。 | grid=4x2 spd=-3 rld=+20 fx=run:2,search:-5 2x2 kg=0.95
    dg_hatogoya_r3 | 鳩かごの胸網 | 鳩籠網 | dgr_net | 11900 | 3 | 中で羽を痛めない柔らかい網。 | grid=6x2 spd=-3 rld=+6 fx=hear:6,quiet:9,blast:-10 3x2 kg=1.2
    dg_hatogoya_r4 | 往復便の両袋 | 往復袋 | dgr_twin | 34000 | 4 | 行きの手紙と帰りの手紙を混ぜない。 | grid=6x3 spd=-1 rld=+6 fx=stam:10,learn:3,carry:-3 3x3 kg=2
    dg_hatogoya_r5 | 走り伝令の長着 | 走り伝令 | dgr_long | 63500 | 5 | 霧の日、鳩の代わりに走った人の着物。 | grid=6x4 spd=-6 rld=+4 fx=run:3,learn:4,hear:6 3x4 kg=3.2
    @ crew=kurotan
    dg_kurotan_r1 | 導火線の小袋帯 | 導火線帯 | dgr_belt.1 | 850 | 1 | 湿らせない袋。火の気も入れない。 | grid=2x2 spd=-1 fx=toss:7 2x1 kg=0.7
    dg_kurotan_r2 | 坑道の水瓶胴 | 坑道水胴 | dgr_flask | 9200 | 2 | 底まで降りると水は宝だ。 | grid=3x4 spd=-2 rld=+7 fx=thirst:12,aim:-4 2x3 kg=1.5
    dg_kurotan_r3 | 炭車引きの四つ鉤 | 炭車鉤 | dgr_hook.1 | 11800 | 3 | 空の車を引く鉤。荷も引く。 | grid=4x3 spd=-3 rld=+11 fx=carry:4,first:22,quiet:-5 3x2 kg=2.4
    dg_kurotan_r4 | 札取りの四つ引き胴 | 札取り胴 | dgr_chest | 48000 | 4 | 入坑の札は、出たら必ず裏返す。 | grid=4x5 spd=-2 rld=+8 fx=search:14,first:18,carry:-3 3x4 kg=2
    dg_kurotan_r5 | 発破師の二つ袋前掛け | 発破前掛 | dgr_apron | 5700 | 2 | 投げる前に三つ数える癖がある。 | grid=4x2 spd=-3 rld=+20 fx=toss:7,blast:13 2x2 kg=0.95
  `, by),
  // ---------------------------------------------------------------- バックパック
  ...table('backpack', `
    @ crew=minasoko
    dg_minasoko_b1 | 貝採りの腰網袋 | 貝網袋 | dgb_net | 2050 | 1 | 水が抜けるので軽い。中身は丸見えになる。 | grid=4x3 spd=-2 fx=stam:8 3x2 kg=0.7
    dg_minasoko_b2 | 巻き口の防水袋 | 巻口袋 | dgb_dry | 3700 | 2 | 口を三度巻けば、海に落としても中は乾いている。 | grid=3x6 spd=-5 fx=fog:12,quiet:-6 3x3 kg=2.6
    dg_minasoko_b3 | 空気樽の背負い | 空気樽 | dgb_tank | 15200 | 3 | 樽の半分を棚にした。走ると鈍い音がする。 | grid=7x4 spd=-2 load=-5 fx=carry:4,quiet:-6 3x4 kg=2.9
    dg_minasoko_b4 | 双子瓶の背負い架 | 双子架 | dgb_tank.1 | 21500 | 4 | 瓶を二本並べた架。背筋が伸びて疲れにくい。 | grid=7x4 spd=-2 load=-6 fx=stam:17,toss:-7,carry:4 2x3 kg=3.1
    dg_minasoko_b5 | 沈み倉の大荷袋 | 沈み倉 | dgb_dry.1 | 43000 | 5 | 沈んだ倉から一度に運び出すための袋。底まで乾く。 | grid=7x5 spd=-2 load=-8 fx=carry:7,fog:16,run:-3 2x3 kg=2.2
    @ crew=takaento
    dg_takaento_b1 | 登り綱の輪束 | 輪束 | dgb_coil | 2150 | 1 | 綱を巻いて背負うだけの荷。軽い者ほど高く登る。 | grid=3x4 spd=-4 load=-2 fx=stam:11 2x3 kg=1.4
    dg_takaento_b2 | れんが運びの背負子 | れんが子 | dgb_frame | 6100 | 2 | れんが二十枚の重さを腰へ逃がす。 | grid=4x5 spd=-5 load=-5 fx=carry:3,run:-3 2x3 kg=1.1
    dg_takaento_b3 | すす落としの蓋かご | すす籠 | dgb_creel.1 | 14200 | 3 | 蓋があるので灰がこぼれない。歩く音も小さい。 | grid=6x4 spd=-1 load=-13 fx=quiet:10,thirst:-7 2x3 kg=3.2
    dg_takaento_b4 | 頂上泊まりの綱荷 | 頂上荷 | dgb_coil.1 | 27000 | 4 | 夜を越す道具と綱を一つに。足場の上でも揺れない。 | grid=6x6 spd=-4 load=-12 fx=metal:26,stam:13,search:-9 4x4 kg=1.8
    dg_takaento_b5 | 煙突守の寝袋荷 | 寝袋荷 | dgb_tall.1 | 11200 | 3 | 火の消えた煙突で眠る人の荷。下に寝袋を巻く。 | grid=3x7 spd=-2 load=-9 fx=metal:20,hunger:9 3x3 kg=2.1
    @ crew=isaribi
    dg_isaribi_b1 | 水玉の弁当包み | 水玉包 | dgb_cloth | 1450 | 1 | 結び目をほどけば夜食の時間だ。 | grid=5x2 spd=-3 fx=hunger:10 3x2 kg=0.9
    dg_isaribi_b2 | 五つ浮きの網荷 | 五つ浮き | dgb_net.1 | 4000 | 2 | 浮きが船べりを叩かないよう、布を巻いてある。 | grid=5x3 spd=-1 load=-6 fx=quiet:11,search:-7 3x3 kg=2
    dg_isaribi_b3 | 夜釣りの口広かご | 口広籠 | dgb_creel | 11200 | 3 | 手を入れるだけで何でも出てくる。 | grid=5x5 spd=-6 load=-18 fx=search:9,fog:-12 3x4 kg=2.9
    dg_isaribi_b4 | 火屋つきの灯籠荷 | 灯籠荷 | dgb_lamp | 24000 | 4 | 灯は抜いて棚にした。四角いので中が崩れない。 | grid=5x6 spd=-6 load=-28 fx=mist:20,carry:3,run:-3 3x4 kg=3.9
    dg_isaribi_b5 | 朝売りの蓋つき魚かご | 朝売籠 | dgb_creel.1 | 5000 | 2 | 朝一番の魚を冷やす蓋。弁当も傷まない。 | grid=6x3 spd=-3 fx=hunger:9,stam:8 3x3 kg=1.2
    @ crew=tebata
    dg_tebata_b1 | 暗号表の肩かばん | 暗号鞄 | dgb_post | 900 | 1 | 表はもう抜いてある。口が静かに閉まる。 | grid=4x2 spd=-2 fx=quiet:6 2x2 kg=0.65
    dg_tebata_b2 | 塔登りの旗背のう | 旗背嚢 | dgb_tall | 3400 | 2 | 竿を通す輪が両脇にある。杖にもなる。 | grid=4x4 spd=-3 fx=sight:4,hunger:-8 2x3 kg=1.6
    dg_tebata_b3 | 発光信号の箱背負い | 発光箱 | dgb_lamp.1 | 11300 | 3 | 雨戸を鳴らす信号灯の箱。中は棚が六段。 | grid=5x5 spd=-2 load=-7 fx=way:28,carry:-2,metal:13 4x4 kg=3.3
    dg_tebata_b4 | 通信機の角背のう | 通信嚢 | dgb_trunk | 17100 | 4 | 機械を抜いた角は、荷を積むのにちょうどよい。 | grid=7x4 spd=-4 load=-10 fx=carry:4,way:26,rain:-12 3x2 kg=3.6
    dg_tebata_b5 | 伝令長の革ぶたかばん | 革ぶた | dgb_post.1 | 12900 | 3 | 地図と札が先に手に触れる。道を迷わない。 | grid=7x4 spd=-6 fx=way:30,search:7 3x3 kg=2
    @ crew=kujira
    dg_kujira_b1 | 大銛の綱束 | 大銛束 | dgb_coil | 1750 | 1 | 五十尋の綱。背負えば背中の板になる。 | grid=5x2 spd=-1 fx=blast:16,quiet:-4 2x3 kg=1.2
    dg_kujira_b2 | 鯨ひげ編みのかご | 鯨ひげ | dgb_creel | 4400 | 2 | ひげはよくしなり、割れない。 | grid=6x3 spd=-2 fx=stam:10,search:-7 3x3 kg=1.5
    dg_kujira_b3 | 大貝の背板荷 | 大貝荷 | dgb_shell.1 | 9200 | 3 | 舟を直す貝殻を背に。うしろの音がよく返る。 | grid=5x5 spd=-6 load=-12 fx=hear:6,run:-2 3x3 kg=1.5
    dg_kujira_b4 | 見張り台の二段荷 | 二段荷 | dgb_frame.1 | 29000 | 4 | 上に寝具、下に糧。台の上で三日もつ。 | grid=6x6 spd=-4 load=-7 fx=hunger:16,hear:8 2x3 kg=3.6
    dg_kujira_b5 | 海亀甲の大背負い | 亀甲荷 | dgb_shell | 48000 | 5 | 沖で拾った甲。投げ返された物も受け止める。 | grid=5x8 spd=-3 load=-22 fx=blast:28,toss:8,run:-2 4x4 kg=5.2
    @ crew=shiraiwa
    dg_shiraiwa_b1 | 石背負いの一枚枠 | 石枠 | dgb_frame | 690 | 1 | 背負う人の背に合わせて石で削った枠。 | grid=3x2 spd=-1 fx=carry:3,stam:-5 2x2 kg=0.3
    dg_shiraiwa_b2 | 石工の絣包み | 絣包み | dgb_cloth.1 | 4300 | 2 | 四隅を結べば一貫目まで持つ。 | grid=4x4 spd=-1 fx=hunger:12 2x3 kg=0.9
    dg_shiraiwa_b3 | 砂利上げの背かご | 砂利籠 | dgb_creel | 12000 | 3 | 底だけ鉄。砂利が跳ねても抜けない。 | grid=5x5 spd=-3 load=-10 fx=blast:16,thirst:-8 3x3 kg=2.2
    dg_shiraiwa_b4 | 割り符の石箱荷 | 石箱荷 | dgb_trunk.1 | 30000 | 4 | 三段の引き出しに石の見本。今は弾の見本だ。 | grid=4x8 spd=-3 load=-22 fx=carry:3,search:7,run:-2 3x4 kg=3.6
    dg_shiraiwa_b5 | 大石組の二段背負子 | 大石子 | dgb_frame.1 | 42500 | 5 | 二人で運ぶ荷を一人で運ぶ枠。足は遅くなる。 | grid=6x8 spd=-9 load=-15 fx=carry:4,blast:19,run:-3 4x5 kg=4.3
    @ crew=tokei
    dg_tokei_b1 | 懐中時計の行商箱 | 行商箱 | dgb_trunk.1 | 700 | 1 | 引き出しは綿張り。割れ物が割れない。 | grid=2x3 spd=-1 load=-15 fx=quiet:8,thirst:11 2x2 kg=0.55
    dg_tokei_b2 | 修理屋の出張かばん | 出張鞄 | dgb_post | 6300 | 2 | 呼ばれた家へ歩いて行く。帰りは歩きが速い。 | grid=4x5 spd=-5 load=-8 fx=swap:8,hunger:-5 2x3 kg=1.1
    dg_tokei_b3 | 柱時計の背負い箱 | 柱時計荷 | dgb_lamp | 13800 | 3 | 硝子窓の中に荷が見える。忘れ物がない。 | grid=4x6 spd=-4 load=-15 fx=search:10,carry:3,toss:-5 3x4 kg=3.2
    dg_tokei_b4 | 振り子運びの長持 | 振り子荷 | dgb_trunk | 23000 | 4 | 揺らすと狂う物を運ぶ箱。歩き方が静かになる。 | grid=8x4 spd=-5 load=-16 fx=quiet:12,jam:21,run:-2 4x4 kg=1.6
    dg_tokei_b5 | 分銅袋の大背のう | 分銅袋 | dgb_dry.1 | 76000 | 5 | 重りを入れる底が二重。積むほど姿勢が決まる。 | grid=7x6 spd=-2 load=-24 fx=carry:5,still:7,hunger:-9 4x5 kg=2.9
    @ crew=watashi
    dg_watashi_b1 | 船荷証書の赤ぶた鞄 | 証書鞄 | dgb_post.1 | 1600 | 1 | 濡らすと叱られるので、よく閉まる。 | grid=5x2 spd=-1 fx=rain:13 2x3 kg=1.3
    dg_watashi_b2 | 救命具の丸袋 | 救命丸袋 | dgb_dry | 4400 | 2 | 胴衣を六着詰めた袋。口を巻けば浮く。 | grid=6x3 spd=-2 fx=hunger:8,carry:-2 3x3 kg=1.2
    dg_watashi_b3 | 船客の預かり荷箱 | 預かり箱 | dgb_trunk | 11200 | 3 | 札が三枚付いたまま。持ち主はまだ来ない。 | grid=4x7 spd=-6 load=-3 fx=carry:4,run:-2 3x4 kg=3.8
    dg_watashi_b4 | 岸番の大背のう | 岸番嚢 | dgb_tall | 19500 | 4 | 両脇に綱、上に毛布。迎えの船まで待てる。 | grid=5x5 spd=-1 load=-26 fx=aim:7,stam:9,hunger:-12 3x3 kg=2.7
    dg_watashi_b5 | もやい縞の大包み | もやい包 | dgb_cloth.1 | 4800 | 2 | 波縞の布。担げば船酔いの人も笑う。 | grid=5x4 spd=-5 fx=stam:12,thirst:-8 4x3 kg=2.1
    @ crew=bidoro
    dg_bidoro_b1 | 板硝子の立て枠荷 | 板硝子荷 | dgb_frame | 1050 | 1 | 立てて運べば割れないと知っている枠。 | grid=3x3 spd=-2 fx=clot:12,run:-1 2x2 kg=1.1
    dg_bidoro_b2 | ガラスくずの蓋かご | くず籠 | dgb_creel.1 | 5900 | 2 | 破片が飛び出さない蓋。中は布張り。 | grid=5x4 spd=-3 fx=search:8,stam:-5 3x3 kg=1.2
    dg_bidoro_b3 | 色窓の背負い灯籠 | 色窓荷 | dgb_lamp.1 | 8600 | 3 | 四枚の色窓。日が差すと背中に模様が出る。 | grid=8x3 spd=-4 fx=still:9,carry:2,quiet:-7 3x4 kg=3.2
    dg_bidoro_b4 | 温室硝子の箱荷 | 温室荷 | dgb_lamp | 23000 | 4 | 苗を運んだ箱。手当ての品が凍らない。 | grid=8x4 spd=-3 load=-12 fx=med:12,hunger:12,run:-2 4x4 kg=2.9
    dg_bidoro_b5 | 大皿運びの綿張り箱 | 大皿箱 | dgb_trunk | 8700 | 3 | 綿が厚いぶん狭い。中の音は外へ出ない。 | grid=6x4 spd=-4 load=-2 fx=quiet:8,still:7,stam:-9 3x4 kg=3.5
    @ crew=todai
    dg_todai_b1 | 当直弁当の風呂敷 | 当直包み | dgb_cloth | 620 | 1 | 灯が消えるまで食べない決まりだった。 | grid=3x2 load=-3 fx=hunger:9 2x2 kg=0.45
    dg_todai_b2 | 替え芯の背負い箱 | 替え芯箱 | dgb_lamp | 2750 | 2 | 芯は湿気を嫌う。だから箱は霧を通さない。 | grid=4x3 spd=-4 load=-20 fx=fog:15,quiet:-7 3x2 kg=1.5
    dg_todai_b3 | 岩渡りの綱背のう | 岩渡り荷 | dgb_coil.1 | 11400 | 3 | 潮が引いた時だけ通れる道の荷。 | grid=6x4 spd=-1 load=-11 fx=stam:14,fog:11,run:-3 2x3 kg=3.2
    dg_todai_b4 | 予備灯の四つ窓荷 | 四つ窓荷 | dgb_lamp.1 | 24500 | 4 | 予備の灯を入れて運んだ。窓は内から開く。 | grid=7x5 spd=-5 load=-10 fx=sight:6,fog:11,carry:-3 3x3 kg=2.4
    dg_todai_b5 | 灯台通いの布背のう | 通い嚢 | dgb_tall | 54500 | 5 | 毎日同じ坂を上る人の肩に合わせてある。 | grid=6x8 spd=-8 load=-12 fx=stam:16,sight:6,toss:-8 4x5 kg=3.2
    @ crew=yubin
    dg_yubin_b1 | 郵便夫の帆布かばん | 帆布鞄 | dgb_post | 1800 | 1 | 手紙なら四百通。弾なら四百発。 | grid=3x3 load=-10 fx=stam:7 3x2 kg=0.5
    dg_yubin_b2 | 書留の鍵つき鞄 | 書留鞄 | dgb_post.1 | 3400 | 2 | 鍵は壊れたが、口の鋼は生きている。 | grid=4x4 spd=-3 load=-3 fx=quiet:9,run:-2 2x3 kg=1.3
    dg_yubin_b3 | 離れ島便の巻き袋 | 離れ島袋 | dgb_dry | 8700 | 3 | 舟が返っても、手紙は乾いていた。 | grid=5x4 spd=-2 load=-8 fx=rain:15,carry:3 3x4 kg=3
    dg_yubin_b4 | 山越え便の高背のう | 山越え嚢 | dgb_tall.1 | 24000 | 4 | 一番上に手紙、一番下に寝床。 | grid=5x6 spd=-2 load=-11 fx=stam:16,carry:4,thirst:-11 2x3 kg=3.4
    dg_yubin_b5 | 最後の一通の大鞄 | 最後の鞄 | dgb_post.2 | 520000 | 6 | 宛名が薄れた一通が底に縫いこんである。届くまで軽い。 | grid=6x7 load=-28 fx=run:5,carry:6,stam:14 3x3 kg=2.4
    @ crew=hachi
    dg_hachi_b1 | 藁編みの巣かご | 藁巣籠 | dgb_creel | 1150 | 1 | 空の巣は軽く、歩いても音がしない。 | grid=3x3 spd=-2 fx=quiet:7 3x2 kg=1.2
    dg_hachi_b2 | 巣箱二段の背負い枠 | 巣箱枠 | dgb_frame.1 | 5000 | 2 | 上の箱で眠る蜂を起こさない歩き方。 | grid=5x4 spd=-5 fx=quiet:7,run:-2 4x3 kg=1.8
    dg_hachi_b3 | 冬越しの箱荷 | 冬越し箱 | dgb_lamp | 15000 | 3 | 冬の蜂を温めた箱。食べ物が長くもつ。 | grid=7x4 spd=-5 load=-6 fx=hunger:13,quiet:5 2x3 kg=2.3
    dg_hachi_b4 | 蜜ろう布の大包み | 蜜ろう包 | dgb_cloth | 29500 | 4 | ろうの布は水も匂いも通さない。 | grid=6x6 spd=-5 load=-15 fx=med:17,quiet:10,carry:-3 4x4 kg=1.8
    dg_hachi_b5 | 女王を移す金の巣箱荷 | 金巣箱 | dgb_lamp.1 | 6000 | 2 | 群れは箱を追って飛ぶ。背負う者の足音も聞かずに。 | grid=4x4 spd=-2 load=-2 fx=quiet:9,carry:3,reg:1 3x3 kg=1.4
    @ crew=himuro
    dg_himuro_b1 | おがくず詰めの保冷袋 | 保冷袋 | dgb_dry.1 | 690 | 1 | 何を入れても傷まない。少し木の匂いが付く。 | grid=2x3 spd=-1 load=-17 fx=hunger:8 2x2 kg=0.6
    dg_himuro_b2 | 氷塊運びの背負い枠 | 氷塊枠 | dgb_frame | 4700 | 2 | 背中に当たる所だけ羊の毛。 | grid=4x4 spd=-2 fx=carry:4,thirst:-10 3x3 kg=1.6
    dg_himuro_b3 | 二重壁の氷箱荷 | 二重氷箱 | dgb_trunk | 11000 | 3 | 壁が二枚なので中は狭い。外は叩かれても平気。 | grid=5x5 spd=-2 load=-7 fx=thirst:13,blast:11,quiet:-6 3x4 kg=3.8
    dg_himuro_b4 | 雪水の大瓶荷 | 雪水荷 | dgb_tank | 23000 | 4 | 背中がずっと涼しい。 | grid=8x4 spd=-2 load=-7 fx=thirst:11,carry:4,stam:-11 3x4 kg=3
    dg_himuro_b5 | 氷上舟の貝形荷 | 氷上荷 | dgb_shell.1 | 77500 | 5 | ひっくり返して雪の上を引けた背荷。 | grid=8x6 spd=-4 load=-19 fx=carry:5,plate:16,run:-3 4x5 kg=2.6
    @ crew=shioya
    dg_shioya_b1 | 塩籠の背負い | 塩籠 | dgb_creel | 2100 | 1 | にがりが抜けるよう、編み目が粗い。 | grid=4x3 spd=-3 fx=clot:11,fog:-7 3x2 kg=0.7
    dg_shioya_b2 | 薪運びの背負い枠 | 薪枠 | dgb_frame | 6000 | 2 | 釜は一日で百束を食べる。 | grid=6x3 spd=-2 load=-2 fx=carry:4,hunger:-10 3x3 kg=1.5
    dg_shioya_b3 | 塩蔵の段箱荷 | 塩蔵箱 | dgb_trunk.1 | 11200 | 3 | 箱の木が塩を吸い、虫も湿気も寄せない。 | grid=6x4 spd=-4 load=-5 fx=hunger:13,clot:13 3x3 kg=3.5
    dg_shioya_b4 | 塩屋の格子包み | 格子包み | dgb_cloth.1 | 26000 | 4 | 一包みで冬が越せた。 | grid=8x4 spd=-4 load=-11 fx=hunger:14,stam:12,quiet:-6 3x3 kg=1.6
    dg_shioya_b5 | 大塩俵の蓋かご | 大塩俵 | dgb_creel.1 | 8800 | 3 | 藁の底が荷の音を吸う。 | grid=5x4 spd=-5 load=-11 fx=clot:17,quiet:7,run:-1 3x2 kg=1.3
    @ crew=amimoto
    dg_amimoto_b1 | たたみ網の背荷 | たたみ網 | dgb_net | 950 | 1 | 畳み方を知らないと二度と入らない。 | grid=2x4 spd=-1 load=-1 fx=search:8 2x3 kg=0.85
    dg_amimoto_b2 | 曳き綱の大輪荷 | 大輪荷 | dgb_coil | 6100 | 2 | 輪の真ん中に手荷物が入る。 | grid=4x4 spd=-3 load=-20 fx=carry:3,swap:-6 3x3 kg=1.2
    dg_amimoto_b3 | 大漁祝いの浮き網荷 | 祝い網荷 | dgb_net.1 | 9000 | 3 | 魚はもう入れない。宝物だけだ。 | grid=5x4 spd=-5 load=-16 fx=search:9,purse:3,quiet:-7 3x2 kg=1.1
    dg_amimoto_b4 | 網干し竿の二段荷 | 網干し荷 | dgb_frame.1 | 19200 | 4 | 竿と網と昼飯。三つとも背に載る。 | grid=7x5 spd=-4 load=-8 fx=search:9,hunger:7,run:-3 4x4 kg=1.8
    dg_amimoto_b6 | 網元の染め包み | 染め包み | dgb_cloth | 4400 | 2 | 浜の者はこの包みに道をあける。 | grid=5x3 spd=-1 fx=carry:3,search:-6 3x3 kg=0.8
    @ crew=hikibune
    dg_hikibune_b1 | 曳航索の背負い輪 | 曳航索 | dgb_coil | 1200 | 1 | これで千トンを引いた。荷など軽い。 | grid=4x2 spd=-1 fx=carry:3,thirst:-11 2x2 kg=0.7
    dg_hikibune_b2 | 圧縮空気の大瓶荷 | 圧縮瓶荷 | dgb_tank | 3400 | 2 | 船底の穴をふくらませて塞ぐ瓶だった。 | grid=4x3 spd=-4 load=-23 fx=blast:19,quiet:-4 3x2 kg=1.3
    dg_hikibune_b3 | 船底道具の丸袋 | 船底袋 | dgb_dry | 11200 | 3 | 鉄の床に置いても鳴らない底革。 | grid=6x5 spd=-4 fx=metal:22,carry:-3 4x3 kg=2.7
    dg_hikibune_b4 | 錨運びの鉄枠荷 | 錨枠荷 | dgb_frame | 28500 | 4 | 枠だけで重い。載せる物はもっと重くていい。 | grid=7x5 spd=-5 load=-12 fx=carry:4,metal:17,run:-3 2x3 kg=3.8
    dg_hikibune_b5 | 双子缶の大背荷 | 双子缶荷 | dgb_tank.1 | 73000 | 5 | 二本の缶に道具と糧を分けた。 | grid=5x8 spd=-3 load=-20 fx=carry:7,hunger:15,stam:-8 4x4 kg=6
    @ crew=kuraban
    dg_kuraban_b1 | 帳場の小箱背のう | 帳場箱 | dgb_trunk | 1600 | 1 | 帳面が濡れない箱。角は布で巻いた。 | grid=3x3 spd=-1 load=-10 fx=search:7 3x2 kg=0.55
    dg_kuraban_b2 | 猫くるみの風呂敷 | 猫くるみ | dgb_cloth | 3200 | 2 | 雨の日の猫を包んだ布。まだ温かい気がする。 | grid=4x3 spd=-3 load=-22 fx=quiet:8,stam:-6 3x2 kg=2
    dg_kuraban_b3 | 預かり物の段箱 | 預かり段箱 | dgb_trunk.1 | 8600 | 3 | 札のない物は猫のものになる。 | grid=5x4 load=-2 fx=pry:16,search:9,run:-3 3x3 kg=1.4
    dg_kuraban_b4 | 夜番の黒袋 | 黒袋 | dgb_dry.1 | 20500 | 4 | 影と同じ色。置いた場所を自分でも忘れる。 | grid=5x6 spd=-2 load=-7 fx=quiet:13,mist:10,carry:-2 2x3 kg=1.8
    dg_kuraban_b5 | 猫用の蓋つきかご | 猫籠 | dgb_creel.1 | 3400 | 2 | 蓋に穴が二つ。入れても鳴かない猫だった。 | grid=5x3 spd=-2 fx=quiet:7,search:-4 3x2 kg=1.1
    @ crew=shiosai
    dg_shiosai_b1 | 衣装葛籠の背負い | 衣装葛籠 | dgb_trunk | 1500 | 1 | 一つに三役分。ふたが静かに閉まる。 | grid=5x2 fx=swap:8 2x3 kg=1.3
    dg_shiosai_b2 | 楽屋見舞いの包み | 楽屋包み | dgb_cloth | 4500 | 2 | まんじゅう十個。役者は食べてから化粧する。 | grid=4x5 spd=-5 load=-1 fx=hunger:12,first:-10 3x4 kg=3.4
    dg_shiosai_b3 | 影絵芝居の箱荷 | 影絵箱 | dgb_lamp.1 | 12100 | 3 | 影だけが動く小さな舞台。運ぶ人も影になる。 | grid=6x4 spd=-1 load=-13 fx=mist:16,quiet:7,carry:-3 2x3 kg=3.7
    dg_shiosai_b4 | 亀役の甲羅荷 | 甲羅荷 | dgb_shell | 29500 | 4 | 出番は一度きりの亀。甲は本当に硬い。 | grid=6x6 spd=-5 load=-14 fx=blast:23,mist:11,run:-2 4x4 kg=1.8
    dg_shiosai_b5 | 奈落綱の輪荷 | 奈落綱 | dgb_coil | 6000 | 2 | 舞台の下で上がる合図を待つ綱。 | grid=5x4 spd=-3 load=-1 fx=quiet:7,hunger:-7 3x3 kg=1.2
    @ crew=kazami
    dg_kazami_b1 | てるてる布の包み | てるてる | dgb_cloth | 960 | 1 | 晴れを頼んだ布で包む。降っても文句はない。 | grid=2x4 spd=-1 fx=rain:14 2x3 kg=0.7
    dg_kazami_b2 | 大凧の骨の背負子 | 凧骨荷 | dgb_frame | 5000 | 2 | 竹の骨は軽い。風の強い日は後ろを向かない。 | grid=6x3 spd=-3 load=-2 fx=run:3,blast:-9 3x2 kg=1.5
    dg_kazami_b3 | 雲見台の背のう | 雲見嚢 | dgb_tall | 15100 | 3 | 毛布と双眼鏡の場所が決まっている。 | grid=5x5 spd=-6 load=-28 fx=sight:6,hunger:11,stam:-11 3x4 kg=2
    dg_kazami_b4 | 百葉箱の背負い | 百葉箱 | dgb_lamp.1 | 18700 | 4 | よろい戸の箱。中の物は蒸れず、冷えない。 | grid=8x4 spd=-4 load=-13 fx=rain:21,hear:6,run:-3 4x4 kg=3.4
    dg_kazami_b5 | 係留気球の綱荷 | 係留綱荷 | dgb_coil.1 | 9200 | 3 | 気球を地面に引き止める綱。足も止まらない。 | grid=5x4 spd=-3 load=-9 fx=run:3,carry:2,quiet:-8 2x3 kg=1.8
    @ crew=tatara
    dg_tatara_b1 | 炭俵の背負い枠 | 炭俵枠 | dgb_frame | 1750 | 1 | 火の粉が飛んでも燃えない布を張った。 | grid=4x3 spd=-3 fx=blast:10,search:-6 2x3 kg=1.4
    dg_tatara_b2 | 木型入れの箱背のう | 木型箱 | dgb_trunk | 3500 | 2 | 鋳物の元になる木型は、欠けると使えない。 | grid=5x3 spd=-3 load=-3 fx=plate:14,run:-1 3x3 kg=2.1
    dg_tatara_b3 | 送風瓶の背負い架 | 送風架 | dgb_tank | 9300 | 3 | 炉に風を送る瓶。背中で低くうなる。 | grid=5x5 spd=-5 load=-13 fx=res:4,quiet:-8 2x3 kg=2.9
    dg_tatara_b4 | 鉄くずの大かご | 鉄くず籠 | dgb_creel | 28500 | 4 | 百貫目を運んだかご。弾くらいでは抜けない。 | grid=6x5 spd=-2 load=-12 fx=carry:5,blast:11,quiet:-6 4x4 kg=2.7
    dg_tatara_b5 | 鋳鉄の貝板荷 | 貝板荷 | dgb_shell.1 | 55500 | 5 | 火に向ける背中を守る大きな板。 | grid=8x6 spd=-6 load=-14 fx=blast:28,res:4,run:-3 4x4 kg=5.3
    @ crew=ohashi
    dg_ohashi_b1 | 昼飯の格子布包み | 昼飯包み | dgb_cloth.1 | 1200 | 1 | 橋げたに腰かけて食べる飯が一番うまい。 | grid=4x2 fx=hunger:10 2x2 kg=0.55
    dg_ohashi_b2 | ボルト運びの鉄底かご | 鉄底籠 | dgb_creel | 4500 | 2 | 底は鉄、縁は竹。揺れても落ちない。 | grid=4x4 spd=-2 fx=carry:3,quiet:-8 3x3 kg=1.6
    dg_ohashi_b3 | 足場板の二段子 | 足場子 | dgb_frame.1 | 13200 | 3 | 板と綱を一度に上げる枠。 | grid=5x5 spd=-3 fx=metal:21,carry:3,stam:-7 3x3 kg=3.1
    dg_ohashi_b4 | 橋守りの寝袋背のう | 橋守り嚢 | dgb_tall.1 | 21000 | 4 | 完成した後も、橋の上で寝起きした人の荷。 | grid=7x5 spd=-6 load=-10 fx=metal:25,plate:14,carry:-3 3x3 kg=3
    dg_ohashi_b5 | 吊り索の大輪荷 | 吊り索荷 | dgb_coil | 76500 | 5 | 橋をつった索の残り。輪が揺れを吸う。 | grid=8x5 spd=-1 load=-14 fx=carry:6,metal:26,toss:-7 4x4 kg=2
    @ crew=yomawari
    dg_yomawari_b1 | 夜間診の革かばん | 夜間診鞄 | dgb_post | 840 | 1 | 口が大きく開き、底まで見える。 | grid=4x2 spd=-3 fx=med:7 2x2 kg=0.6
    dg_yomawari_b2 | 薬箱の三段背負い | 三段薬箱 | dgb_trunk.1 | 4800 | 2 | 売り歩いた薬箱。子供には紙風船を渡した。 | grid=5x4 spd=-6 fx=med:10,run:-2 4x3 kg=1.7
    dg_yomawari_b3 | 救護班の白布背のう | 白布背嚢 | dgb_tall | 12800 | 3 | 遠くからでも味方と分かる。敵にも分かる。 | grid=5x5 spd=-4 load=-3 fx=carry:4,med:9,quiet:-9 4x4 kg=2.6
    dg_yomawari_b4 | 負傷者運びの背負子 | 負傷者子 | dgb_frame | 20500 | 4 | 人ひとりを背負える枠。自分が傷ついても歩ける。 | grid=6x5 spd=-4 load=-8 fx=grit:20,carry:3,search:-9 4x4 kg=3.6
    dg_yomawari_b5 | 夜道の灯し箱荷 | 灯し箱 | dgb_lamp | 8600 | 3 | 待つ人に見えるよう、大きな窓を付けた。 | grid=3x7 spd=-2 load=-10 fx=med:15,hunger:10,quiet:-6 3x3 kg=2.3
    @ crew=hatogoya
    dg_hatogoya_b1 | 鳩籠の背負い | 鳩籠荷 | dgb_creel.1 | 850 | 1 | 放した後の帰り道は、とても軽い。 | grid=4x2 spd=-3 load=-1 fx=hear:7,thirst:11 2x2 kg=0.65
    dg_hatogoya_b2 | 巣房つきの背負い箱 | 巣房箱 | dgb_lamp | 5000 | 2 | 一羽ずつの部屋に一つずつ荷を入れる。 | grid=6x3 spd=-2 load=-1 fx=search:8,run:-2 3x3 kg=1.5
    dg_hatogoya_b3 | 藁と豆の大包み | 藁豆包み | dgb_cloth | 9100 | 3 | 巣の藁は腹に当てると暖かい。 | grid=5x4 spd=-5 load=-13 fx=hunger:14,learn:3 3x2 kg=1.1
    dg_hatogoya_b4 | 伝書局の封印鞄 | 封印鞄 | dgb_post.1 | 20500 | 4 | 封を破った者の名は帳面に残る。 | grid=5x6 spd=-3 load=-3 fx=learn:3,run:3,thirst:-7 4x4 kg=1.5
    dg_hatogoya_b5 | 海越え便の丸袋 | 海越え袋 | dgb_dry | 6000 | 2 | 舟で運ぶ鳩のための濡れない袋。 | grid=6x3 spd=-2 fx=hear:5,rain:12 3x3 kg=1.1
    @ crew=kurotan
    dg_kurotan_b1 | 石炭の背負いかご | 石炭籠 | dgb_creel | 1150 | 1 | 二十貫入る。誰も軽いとは言わなかった。 | grid=3x3 spd=-3 fx=carry:2,hunger:-11 2x2 kg=1.7
    dg_kurotan_b2 | 竪坑綱の大輪荷 | 竪坑綱荷 | dgb_coil | 5700 | 2 | 底まで届く長さの綱。輪の中が空いている。 | grid=6x3 spd=-3 load=-7 fx=search:8,stam:-5 3x2 kg=1.9
    dg_kurotan_b3 | 坑内泊まりの背のう | 坑内嚢 | dgb_tall.1 | 12100 | 3 | 二日出られないつもりで詰める。 | grid=5x5 spd=-5 load=-16 fx=hunger:10,first:20,run:-2 2x3 kg=3.6
    dg_kurotan_b4 | 鶴嘴番の二段荷 | 鶴嘴荷 | dgb_frame.1 | 27000 | 4 | 鶴嘴の柄が背骨になっている。 | grid=5x6 spd=-4 load=-12 fx=search:9,carry:4,stam:-8 2x3 kg=3.5
    dg_kurotan_b5 | 測量箱の三段荷 | 測量箱荷 | dgb_trunk.1 | 9400 | 3 | 坑道の地図が三段。どれも途中で終わっている。 | grid=5x4 spd=-1 load=-9 fx=search:8,first:21 3x3 kg=3.8
  `, by),
  // ---------------------------------------------------------------- 補助装備
  ...table('aux', `
    @ crew=minasoko
    dg_minasoko_x1 | 鼻当てつき吸い口 | 吸い口 | dgx_tube | 2000 | 1 | 鼻をつまんで口で吸う。それだけで霧は楽になる。 | hear=-5 fog=+20 1x1 kg=0.14
    dg_minasoko_x2 | 曲がり管の吸い筒 | 吸い筒 | dgx_tube.1 | 3600 | 2 | 管の先を高くして歩く。妙な姿だが、むせない。 | fog=+22 fx=stam:8,search:-8 1x1 kg=0.29
    dg_minasoko_x3 | 牡蠣殻削りの水眼鏡 | 水眼鏡 | dgx_gog | 12900 | 3 | 水しぶきにも閃光にも曇らない厚い硝子。 | hear=-4 sight=+6 flash=+75 2x1 kg=0.24
    dg_minasoko_x4 | 両あご濾しの息面 | 両濾面 | dgx_mask.1 | 38000 | 4 | 炭を二つに分けた面。走っても息が続く。 | fog=+68 aim=-2 fx=stam:12,search:10 1x1 kg=0.41
    dg_minasoko_x5 | 深さ読みの腕計 | 深さ計 | dgx_wrist | 5000 | 2 | 針が振れる前に手を止める癖がつく。 | aim=+7 fx=search:-7,stam:9 1x1 kg=0.09
    @ crew=takaento
    dg_takaento_x1 | 熱れんがの革手 | 熱革手 | dgx_glove | 1500 | 1 | 熱い段もつかめる。指先の感覚は少し鈍い。 | fx=metal:19,search:-6 1x1 kg=0.16
    dg_takaento_x2 | 灰除けの首巻き | 灰首巻 | dgx_scarf | 3600 | 2 | 鼻まで上げると世界が少し澄む。 | fog=+24 aim=-2 fx=stam:11 1x1 kg=0.19
    dg_takaento_x3 | 煙道のぞきの額灯 | 煙道灯 | dgx_lamp | 7400 | 3 | 暗い管の奥を照らす灯。手元がよく見える。 | aim=+5 fx=search:16,quiet:-6 1x1 kg=0.32
    dg_takaento_x4 | 頂上から呼ぶ伝声筒 | 伝声筒 | dgx_horn | 26000 | 4 | 耳に当てれば、下の足音が上がってくる。 | hear=+30 aim=+6 fx=toss:-8 1x1 kg=0.22
    dg_takaento_x5 | 一番登りの腕巻き | 一番腕 | dgx_band | 3600 | 2 | 最初に頂へ立った者がもらう。足の運びが違う。 | aim=+4 fx=run:4,still:-3 1x1 kg=0.12
    @ crew=isaribi
    dg_isaribi_x1 | 手燭の覆い額灯 | 覆い灯 | dgx_lamp.1 | 2550 | 1 | 光を下へだけ落とす。敵からは見えにくい。 | sight=-3 fx=mist:17,stam:6 1x1 kg=0.33
    dg_isaribi_x2 | 網引きの鉄指手袋 | 鉄指 | dgx_glove.1 | 2450 | 2 | 網の目を切る指当て。手の怪我が減る。 | fx=clot:19,search:7,swap:-5 1x1 kg=0.38
    dg_isaribi_x3 | 沖見の一枚眼鏡 | 沖眼鏡 | dgx_gog.1 | 8900 | 3 | 一枚硝子なので横が広い。潮で少し曇る。 | sight=+15 fog=-9 fx=mist:14 2x1 kg=0.29
    dg_isaribi_x4 | 夜焚きの琥珀ひさし | 琥珀庇 | dgx_visor.1 | 37500 | 4 | 明るい灯を琥珀が吸う。暗がりの輪郭が残る。 | hear=-4 sight=+7 flash=+80 aim=+6 2x1 kg=0.37
    dg_isaribi_x5 | 網揚げの合図笛 | 網笛 | dgx_horn.1 | 8900 | 3 | 吹かずにくわえるだけで、気が散らなくなる。 | aim=+9 fx=hunger:7 1x1 kg=0.25
    @ crew=tebata
    dg_tebata_x1 | 赤白の連絡腕章 | 赤白章 | dgx_band.1 | 1400 | 1 | これを巻くと、走る向きを人に聞かれる。 | hear=-3 fx=way:32 1x1 kg=0.08
    dg_tebata_x2 | 塔から呼ぶ喇叭 | 塔喇叭 | dgx_horn | 3200 | 2 | 口ではなく耳に当てる。風の向こうが聞こえる。 | hear=+11 sight=-3 fx=way:18 1x1 kg=0.28
    dg_tebata_x3 | 受信手の片針耳当て | 片針耳 | dgx_ear | 11400 | 3 | 針の立つ側で電信を聞く。足音も符号に聞こえる。 | hear=+24 fx=toss:-9,stam:11 2x1 kg=0.32
    dg_tebata_x4 | 二つ玉の遠見鏡 | 二つ玉 | dgx_loupe.1 | 31000 | 4 | 近くと遠くを一度に見る。慣れるまで目が回る。 | sight=+19 aim=+6 fx=hunger:-11,search:7 1x1 kg=0.16
    dg_tebata_x5 | 通信長の口管つき耳当て | 口管耳 | dgx_ear.1 | 64500 | 5 | 声を出さずに話せる。受ける音も澄んでいる。 | hear=+37 sight=-3 aim=+7 fx=way:32 2x1 kg=0.47
    @ crew=kujira
    dg_kujira_x1 | 潮吹き見の片眼鏡 | 潮吹鏡 | dgx_loupe | 2050 | 1 | 白い息を霧の中から見分ける。 | sight=+5 fx=quiet:-5 1x1 kg=0.1
    dg_kujira_x2 | 二本垂れの毛首巻き | 二本垂 | dgx_scarf.1 | 5700 | 2 | 叔母が編んだ首巻き。寒い朝も腹が減らない。 | hear=+6 fx=hunger:15,stam:9 1x1 kg=0.16
    dg_kujira_x3 | 鯨呼びの曲がり角笛 | 鯨角笛 | dgx_horn | 8600 | 3 | 吹くより聞くほうが上手くなる笛。 | hear=+23 aim=-2 fx=toss:8 1x1 kg=0.23
    dg_kujira_x4 | 大銛打ちの革籠手 | 大銛手 | dgx_glove | 23500 | 4 | 手首を固めて遠くへ投げる。 | hear=-5 aim=+15 fx=toss:9,still:8 1x1 kg=0.3
    dg_kujira_x5 | 深海聞きの鋼耳 | 深海耳 | dgx_ear | 62500 | 5 | 鯨の歌を聞くための耳。人の息など丸聞こえだ。 | hear=+37 aim=+7 fx=toss:12,stam:-10 2x1 kg=0.41
    @ crew=shiraiwa
    dg_shiraiwa_x1 | 石粉の一枚濾し面 | 石粉面 | dgx_mask | 2550 | 1 | 粉だらけの肺になりたくない者の面。 | fog=+19 fx=clot:7,run:-2 1x1 kg=0.31
    dg_shiraiwa_x2 | はつり作業の丸眼鏡 | はつり鏡 | dgx_gog | 5400 | 2 | 厚い硝子に傷が三つ。どれも目には届いていない。 | flash=+40 fx=blast:11,carry:2 2x1 kg=0.26
    dg_shiraiwa_x3 | 石割りの鉄の手甲 | 石手甲 | dgx_glove.1 | 6000 | 3 | 拳で石を払う手甲。引き金には少し重い。 | aim=-2 fx=blast:30,clot:26,carry:4 1x1 kg=0.39
    dg_shiraiwa_x4 | 崖の傾き計 | 傾き計 | dgx_wrist.1 | 21000 | 4 | 傾きが分かれば足場を選べる。狙いも安定する。 | hear=-4 aim=+14 fx=still:7,search:11 1x1 kg=0.11
    dg_shiraiwa_x5 | 大割りの広前硝子 | 広前硝 | dgx_visor | 11600 | 3 | 破片も光も正面から受ける。 | sight=+6 flash=+52 fx=blast:10 2x1 kg=0.29
    @ crew=tokei
    dg_tokei_x1 | 秒の狂わない腕時計 | 狂わず | dgx_wrist | 2000 | 1 | 持ち主が狂っても、これは狂わない。 | aim=+4 fx=stam:-7 1x1 kg=0.09
    dg_tokei_x2 | 歯車師の片目鏡 | 片目鏡 | dgx_loupe | 3600 | 2 | 一目で傷んだ所が分かる。銃も同じだ。 | hear=-4 aim=+4 fx=jam:34 1x1 kg=0.14
    dg_tokei_x3 | ぜんまい巻きの丸眼鏡 | ぜんまい | dgx_gog | 14700 | 3 | 跳ねたぜんまいから目を守る。 | flash=+31 aim=+4 fx=swap:19 2x1 kg=0.28
    dg_tokei_x4 | 油差しの薄手袋 | 油手袋 | dgx_glove | 30500 | 4 | 指の先だけ革。細かい動きを邪魔しない。 | aim=+15 fx=jam:18,swap:8 1x1 kg=0.34
    dg_tokei_x5 | 組立台の二枚玉 | 二枚玉 | dgx_loupe.1 | 4000 | 2 | 片方で刻みを見て、片方で釣り合いを見る。 | hear=-3 aim=+4 fx=still:12 1x1 kg=0.17
    @ crew=watashi
    dg_watashi_x1 | 渡船警護の腕当て | 警護腕 | dgx_band | 1650 | 1 | 薄鋼を縫いこんだ腕当て。先に当たるのはここだ。 | fx=first:22 1x1 kg=0.06
    dg_watashi_x2 | 便時刻の腕時計 | 便時計 | dgx_wrist | 3000 | 2 | 出る時刻から逆に数える。焦らない。 | aim=+5 fx=search:-6,first:16 1x1 kg=0.06
    dg_watashi_x3 | 船橋の風よけ眼鏡 | 船橋眼鏡 | dgx_visor | 9600 | 3 | しぶきの向こうの岸を見失わない。 | hear=-4 sight=+15 fx=first:21 2x1 kg=0.36
    dg_watashi_x4 | 出船合図の笛 | 出船笛 | dgx_horn.1 | 17100 | 4 | 短く二度。仲間の足がそろう。 | aim=+5 fx=stam:20,quiet:-5,search:11 1x1 kg=0.26
    dg_watashi_x5 | 護衛長の房つき腕章 | 房腕章 | dgx_band.1 | 5400 | 3 | 房が揺れる向きで風を読む。撃つ前の癖だ。 | aim=+5 fx=first:34,toss:-5 1x1 kg=0.12
    @ crew=bidoro
    dg_bidoro_x1 | 窯番の青硝子眼鏡 | 青眼鏡 | dgx_gog.1 | 1800 | 1 | 白い炎が青く静まる。閃光も同じだ。 | flash=+26 fx=clot:8,stam:-6 2x1 kg=0.15
    dg_bidoro_x2 | 差し替え竿の厚手袋 | 竿手袋 | dgx_glove | 2700 | 2 | 熱いまま持つための手袋。傷口も押さえられる。 | aim=+4 fx=clot:21,swap:-6 1x1 kg=0.35
    dg_bidoro_x3 | 吹き手の息よけ庇 | 息よけ庇 | dgx_visor | 13000 | 3 | 自分の息で曇らない角度に曲げてある。 | sight=+14 fx=still:6,search:9 2x1 kg=0.36
    dg_bidoro_x4 | 火傷よけの腕当て | 火傷腕 | dgx_band | 15400 | 4 | 火傷の上に巻き、そのまま仕事を続けた。 | aim=+15 fx=clot:11,still:9,toss:-7 1x1 kg=0.09
    dg_bidoro_x5 | 歪み見の大玉 | 歪み玉 | dgx_loupe | 48000 | 5 | 硝子の歪みが見える目は、風の歪みも見る。 | sight=+22 aim=+6 fx=still:8,clot:18 1x1 kg=0.16
    @ crew=todai
    dg_todai_x1 | 夜番の藍首巻き | 藍首巻 | dgx_scarf | 2500 | 1 | 端に灯の数だけ縫い目がある。 | sight=-2 fog=+18 fx=hunger:5 1x1 kg=0.19
    dg_todai_x2 | 灯台守の青庇 | 青庇 | dgx_visor | 4200 | 2 | 灯と海を見比べるための色。 | sight=+10 fx=stam:-6 2x1 kg=0.28
    dg_todai_x3 | 油煙よけの口当て | 口当て | dgx_mask | 12800 | 3 | すすで黒くなるのは外側だけだ。 | fog=+31 aim=+3 fx=stam:10 1x1 kg=0.33
    dg_todai_x4 | 消えずの四角額灯 | 消えず灯 | dgx_lamp.1 | 34000 | 4 | 風の中で一度も消えなかった灯。 | sight=+19 fog=+24 fx=first:-13,search:9 1x1 kg=0.2
    dg_todai_x5 | 霧見の黄硝子眼鏡 | 黄硝子 | dgx_gog | 86000 | 5 | 黄色い海に、船の影だけが黒い。 | sight=+22 fog=+27 flash=-16 aim=+7 2x1 kg=0.25
    @ crew=yubin
    dg_yubin_x1 | 配達順の腕時計 | 配達時計 | dgx_wrist | 1850 | 1 | 遅れた分だけ足が速くなる。 | aim=-1 fx=run:3 1x1 kg=0.15
    dg_yubin_x2 | 速達係の白腕章 | 速達章 | dgx_band.1 | 5500 | 2 | 白い布に赤い一本線。誰も呼び止めない。 | aim=+4 fx=stam:14 1x1 kg=0.11
    dg_yubin_x3 | 海風よけの赤首巻き | 赤首巻 | dgx_scarf | 12500 | 3 | 端を結び直すたび、もう一里歩けた。 | aim=+5 fx=stam:18,thirst:11 1x1 kg=0.28
    dg_yubin_x4 | 消印押しの鉄指当て | 消印指 | dgx_glove.1 | 13900 | 4 | 力を入れずに強く押す指の形。 | aim=-2 fx=swap:24,run:4,search:17 1x1 kg=0.38
    dg_yubin_x5 | 砂嵐便の幅広眼鏡 | 砂嵐鏡 | dgx_gog.1 | 3400 | 2 | 砂の向こうの表札を読む。 | sight=+9 fog=-12 fx=run:2 2x1 kg=0.19
    @ crew=hachi
    dg_hachi_x1 | 蜂寄せの細笛 | 蜂寄せ笛 | dgx_horn.1 | 2600 | 1 | 人には聞こえない。蜂だけが黙る。 | fx=quiet:13,reg:1 1x1 kg=0.25
    dg_hachi_x2 | 蜜採りの長手袋 | 長手袋 | dgx_glove | 2450 | 2 | 肘まである。刺されても血が出ない。 | fx=clot:26,swap:-6,stam:9 1x1 kg=0.38
    dg_hachi_x3 | 煙染みの二重首巻き | 煙首巻 | dgx_scarf.1 | 10200 | 3 | 煙の匂いで鼻が慣れている。 | fog=+47 fx=quiet:7 1x1 kg=0.16
    dg_hachi_x4 | 燻し番の両濾し面 | 燻し面 | dgx_mask.1 | 21000 | 4 | 自分の煙を自分で吸わないための面。 | fog=+66 aim=-4 fx=quiet:7,stam:11 1x1 kg=0.69
    dg_hachi_x5 | 蜜吸いの鼻環 | 鼻環 | dgx_tube | 4900 | 3 | 息が一本の細い筋になる。吐く音も消える。 | hear=-4 fog=+22 fx=quiet:14 1x1 kg=0.3
    @ crew=himuro
    dg_himuro_x1 | 氷切りの鉄爪手袋 | 鉄爪 | dgx_glove.1 | 2250 | 1 | 爪が氷をつかむ。手の甲は鋼。 | fx=plate:13,search:-3 1x1 kg=0.35
    dg_himuro_x2 | 雪目よけの細長眼鏡 | 雪目鏡 | dgx_gog.1 | 4900 | 2 | 雪の照り返しを切る。閃光でも目を閉じない。 | flash=+36 fx=search:5 2x1 kg=0.17
    dg_himuro_x3 | 氷室番の白首巻き | 白首巻 | dgx_scarf | 8600 | 3 | 首を冷やさなければ喉も渇かない。 | aim=+5 fx=thirst:20,stam:11 1x1 kg=0.15
    dg_himuro_x4 | 寒暖読みの腕計 | 寒暖計 | dgx_wrist.1 | 42000 | 4 | 冷えを先に知れば、体はまだ動く。 | fog=+54 aim=+6 fx=thirst:8,stam:8 1x1 kg=0.14
    dg_himuro_x5 | 氷原の青白前庇 | 青白庇 | dgx_visor | 54500 | 5 | 白の中の白を見分けるための硝子。 | sight=+22 aim=+7 fx=plate:15,quiet:-9 2x1 kg=0.25
    @ crew=shioya
    dg_shioya_x1 | 汗止めの塩手ぬぐい | 塩手拭 | dgx_scarf.1 | 1850 | 1 | 額の汗が目に入らない。 | fx=hunger:12,clot:9 1x1 kg=0.13
    dg_shioya_x2 | 塩煙の口面 | 塩煙面 | dgx_mask | 3200 | 2 | 喉が焼けない。味見もできない。 | aim=+4 fx=clot:24,hunger:-8 1x1 kg=0.6
    dg_shioya_x3 | 塩もみの厚手袋 | 塩もみ手 | dgx_glove | 4700 | 3 | 小さな傷はこれで押さえて済ませる。 | aim=+5 fx=clot:22,med:11 1x1 kg=0.33
    dg_shioya_x4 | 釜のぞきの丸眼鏡 | 釜丸眼鏡 | dgx_gog | 23500 | 4 | 湯気の向こうの底を読む。 | hear=-4 fog=+65 aim=+6 fx=clot:19 2x1 kg=0.15
    dg_shioya_x5 | 焚き頭の革腕巻き | 焚き頭腕 | dgx_band | 52000 | 5 | 火と塩で鍛えた革。手首が据わり、血がにじんでも外さない。 | aim=+17 fx=clot:16,hunger:14,stam:15 1x1 kg=0.09
    @ crew=amimoto
    dg_amimoto_x1 | 網たぐりの鉄指 | 網たぐり | dgx_glove.1 | 2350 | 1 | 濡れた網でもすべらない。 | fx=search:9,clot:-7 1x1 kg=0.17
    dg_amimoto_x2 | 網目読みの片玉 | 網目玉 | dgx_loupe | 3000 | 2 | 破れ目も隠し戸もよく見える。 | hear=-4 aim=+3 fx=search:12 1x1 kg=0.13
    dg_amimoto_x3 | 浜寄せの大喇叭 | 浜寄せ | dgx_horn | 7600 | 3 | 浜の端まで届く。聞くほうにも使う。 | hear=+21 fx=search:7,quiet:-5 1x1 kg=0.17
    dg_amimoto_x4 | 夜網の覆い額灯 | 夜網灯 | dgx_lamp | 12500 | 4 | 手元だけ照らし、沖には見せない。 | sight=-3 aim=+6 fx=search:19,purse:2 1x1 kg=0.31
    dg_amimoto_x5 | 潮時読みの腕盤 | 潮時盤 | dgx_wrist.1 | 83500 | 5 | 潮が止まる一瞬に、底がよく見える。 | sight=+22 aim=+7 fx=search:9,purse:4 1x1 kg=0.13
    @ crew=hikibune
    dg_hikibune_x1 | 綱さばきの馬革手袋 | 馬革手 | dgx_glove | 1700 | 1 | 綱が走っても手のひらが焼けない。 | fx=carry:4,swap:-5,metal:9 1x1 kg=0.3
    dg_hikibune_x2 | 曳船の短笛 | 短笛 | dgx_horn.1 | 3600 | 2 | 鉄の階段でも足並みがそろう。 | fx=metal:30,search:7 1x1 kg=0.14
    dg_hikibune_x3 | 機関音の聞き分け耳 | 聞き分け | dgx_ear | 10400 | 3 | 悪い音だけを通す耳当て。 | hear=+24 fx=metal:18,search:-6 2x1 kg=0.53
    dg_hikibune_x4 | 蒸気よけの真鍮眼鏡 | 蒸気鏡 | dgx_gog.1 | 26000 | 4 | 白い蒸気の中で計器を読む。 | fog=+68 fx=metal:20,toss:-9,search:11 2x1 kg=0.22
    dg_hikibune_x5 | 港一番の曳き腕 | 曳き腕 | dgx_band | 280000 | 6 | 三十年負けなかった男の腕巻き。重さを忘れる。 | fx=carry:7,metal:26,stam:15 1x1 kg=0.05
    @ crew=kuraban
    dg_kuraban_x1 | 猫寄せの木笛 | 猫寄せ | dgx_horn.1 | 2300 | 1 | 吹くと、足音のない者が集まる。 | aim=-2 fx=quiet:9,search:6 1x1 kg=0.22
    dg_kuraban_x2 | 鍵穴のぞきの玉 | 鍵穴玉 | dgx_loupe | 3200 | 2 | 錠の中の段が見える。 | fx=pry:19,stam:7 1x1 kg=0.14
    dg_kuraban_x3 | 合鍵削りの指なし | 指なし | dgx_glove | 6800 | 3 | 指先が出ているので、歯の高さが分かる。 | aim=+5 fx=pry:19,quiet:7 1x1 kg=0.24
    dg_kuraban_x4 | 金庫番の聴き耳 | 聴き耳 | dgx_ear | 23500 | 4 | 錠の中の小さな音を拾う。隣の部屋も聞こえる。 | hear=+25 aim=+5 fx=pry:13,toss:-9 2x1 kg=0.5
    dg_kuraban_x5 | 倉番頭の猫鈴腕章 | 猫鈴章 | dgx_band.1 | 2500 | 2 | 鈴の玉は抜いてある。鳴らないことが印だ。 | hear=-4 fx=quiet:15,pry:11 1x1 kg=0.11
    @ crew=shiosai
    dg_shiosai_x1 | 道行きの二色首巻き | 二色首巻 | dgx_scarf.1 | 2350 | 1 | 裏返せば別の人になる。 | fx=mist:16,search:5 1x1 kg=0.15
    dg_shiosai_x2 | すっぽんの足元灯 | 足元灯 | dgx_lamp.1 | 3900 | 2 | せり上がりを照らす灯。下からだけ光る。 | sight=-2 fx=swap:17,mist:9 1x1 kg=0.28
    dg_shiosai_x3 | 夕焼け場の色庇 | 夕焼け庇 | dgx_visor.1 | 11400 | 3 | 舞台の夕日は、いつもこの色だった。 | flash=+64 fx=swap:10,mist:9 2x1 kg=0.21
    dg_shiosai_x4 | 手妻師の白手袋 | 手妻手 | dgx_glove | 11300 | 4 | 右を見せて左で替える。 | sight=-3 fx=swap:23,mist:17,quiet:11 1x1 kg=0.34
    dg_shiosai_x5 | 舞台監督の口管耳 | 口管耳当 | dgx_ear.1 | 8600 | 3 | 小声で百人を動かした耳当て。 | hear=+21 fx=swap:8,mist:12,stam:-9 2x1 kg=0.26
    @ crew=kazami
    dg_kazami_x1 | 風向きの腕盤 | 風向盤 | dgx_wrist.1 | 1750 | 1 | 針は風上を指す。足音の届く向きが分かる。 | fx=rain:21 1x1 kg=0.07
    dg_kazami_x2 | 雷聞きの大耳筒 | 雷聞き | dgx_horn | 2900 | 2 | 光って鳴るまでを数える。人の声も遠くまで。 | hear=+13 flash=-16 1x1 kg=0.12
    dg_kazami_x3 | 晴れ待ちの水色庇 | 晴れ待ち | dgx_visor | 8600 | 3 | 雨粒が硝子につかない油を引いてある。 | sight=+13 fx=rain:16 2x1 kg=0.27
    dg_kazami_x4 | 風見塾の卒業首巻き | 卒業首巻 | dgx_scarf | 31500 | 4 | 端の房で風を見る。免状の代わりだ。 | aim=+14 fx=rain:20,stam:12 1x1 kg=0.16
    dg_kazami_x5 | 雲間のぞきの双玉 | 雲間玉 | dgx_loupe.1 | 45500 | 5 | 雲の切れ間を探す目は、霧の切れ間も探す。 | hear=+12 sight=+22 aim=-3 fx=stam:13 1x1 kg=0.17
    @ crew=tatara
    dg_tatara_x1 | 炭火番の口面 | 炭火面 | dgx_mask | 2700 | 1 | 焼けた空気を吸わないための面。 | fog=+18 fx=res:2,blast:-11 1x1 kg=0.31
    dg_tatara_x2 | 湯色見の橙眼鏡 | 湯色鏡 | dgx_gog | 5500 | 2 | 鉄の色で熱さが分かる眼鏡。爆ぜても平気だ。 | flash=+51 aim=-2 fx=stam:8 2x1 kg=0.21
    dg_tatara_x3 | 湯口つかみの鉄手 | 鉄手 | dgx_glove.1 | 6400 | 3 | 赤い鉄もつかむ。破片くらい払える。 | aim=+5 fx=blast:29,search:-5 1x1 kg=0.35
    dg_tatara_x4 | 炉前の琥珀面庇 | 琥珀面庇 | dgx_visor.1 | 24500 | 4 | 炉の白い光を琥珀が飲む。 | flash=+76 aim=+6 fx=blast:14,stam:-6 2x1 kg=0.36
    dg_tatara_x5 | 鋳物頭の銅腕輪 | 銅腕輪 | dgx_band | 41000 | 5 | 初めて流した鉄の色を忘れないための銅。 | hear=-5 aim=+17 fx=blast:23,res:4 1x1 kg=0.12
    @ crew=ohashi
    dg_ohashi_x1 | 打ち時計の腕革 | 打ち時計 | dgx_wrist | 2200 | 1 | 鋲を打つ拍子を合わせる時計。 | fx=metal:25,plate:7 1x1 kg=0.09
    dg_ohashi_x2 | 鋲受けの鉄鉢手袋 | 鉢手袋 | dgx_glove.1 | 3700 | 2 | 赤い鋲を受けて焦げた手のひら。 | aim=+4 fx=plate:19,swap:-6 1x1 kg=0.22
    dg_ohashi_x3 | 上げ下げ合図の笛 | 合図笛 | dgx_horn.1 | 8500 | 3 | 一声で上げ、二声で止め。 | aim=+5 fx=metal:32,stam:11 1x1 kg=0.13
    dg_ohashi_x4 | 水平見の気泡玉 | 気泡玉 | dgx_loupe | 38000 | 4 | 泡が真ん中に来るまで息を止める。 | aim=+15 fx=still:8,metal:20,stam:9 1x1 kg=0.09
    dg_ohashi_x5 | 橋開きの記念腕章 | 橋開き章 | dgx_band.1 | 2800 | 2 | 開通の日に二百人がそろって巻いた。 | fx=plate:21,metal:14,quiet:-4 1x1 kg=0.12
    @ crew=yomawari
    dg_yomawari_x1 | 応急の三角首巻き | 三角巾巻 | dgx_scarf | 2000 | 1 | いつでもほどいて腕を吊れる。 | fx=med:15 1x1 kg=0.15
    dg_yomawari_x2 | 救護の青緑腕章 | 青緑章 | dgx_band | 2650 | 2 | この色を見ると、皆すこし安心する。 | fx=clot:26,med:9,stam:9 1x1 kg=0.08
    dg_yomawari_x3 | 脈取りの秒針時計 | 脈時計 | dgx_wrist | 4200 | 3 | 十五秒で数えて四倍する。手が震えない。 | hear=-4 aim=+5 fx=med:20 1x1 kg=0.11
    dg_yomawari_x4 | 心音聞きの両耳当て | 心音耳 | dgx_ear.1 | 26500 | 4 | 壁の向こうの心音まで聞こえる気がする。 | hear=+26 aim=+6 fx=med:12,toss:-9 2x1 kg=0.43
    dg_yomawari_x5 | 縫合手の薄革手 | 縫合手 | dgx_glove | 4800 | 2 | 自分の傷も自分で縫う。 | aim=+4 fx=grit:18,clot:12 1x1 kg=0.32
    @ crew=hatogoya
    dg_hatogoya_x1 | 帰巣盤の腕飾り | 帰巣盤 | dgx_wrist.1 | 2400 | 1 | 針は北ではなく巣を指す。 | fx=way:42,learn:3 1x1 kg=0.14
    dg_hatogoya_x2 | 脚環見本の腕輪 | 脚環腕 | dgx_band | 3700 | 2 | 年ごとに色が違う。読めば歳が分かる。 | aim=+4 fx=learn:6,search:-4 1x1 kg=0.09
    dg_hatogoya_x3 | 鳩呼びの豆笛 | 豆笛 | dgx_horn.1 | 3800 | 3 | 吹けば帰ってくる。足も急ぐ。 | aim=-2 fx=run:5,learn:4 1x1 kg=0.26
    dg_hatogoya_x4 | 羽音聞きの片針耳 | 羽音耳 | dgx_ear | 24500 | 4 | 百羽の中から自分の鳩を聞き分ける。 | hear=+29 aim=+5 fx=learn:4,stam:-8 2x1 kg=0.27
    dg_hatogoya_x5 | 脚環読みの小玉 | 脚環玉 | dgx_loupe | 8600 | 3 | 小さな数字が遠くからでも読める。 | sight=+6 aim=+5 fx=learn:6 1x1 kg=0.16
    @ crew=kurotan
    dg_kurotan_x1 | 坑口番の鉢巻き灯 | 坑口灯 | dgx_lamp | 2800 | 1 | 入る人の顔を一人ずつ照らした。 | fx=search:12,first:17 1x1 kg=0.3
    dg_kurotan_x2 | 石割り素手の鉄当て | 鉄当て | dgx_glove.1 | 3800 | 2 | 拳の上に四枚。最初の石を払う。 | aim=+3 fx=first:36,swap:-5 1x1 kg=0.33
    dg_kurotan_x3 | 炭粉の厚眼鏡 | 炭粉鏡 | dgx_gog | 9000 | 3 | 黒い雪の中で目を開けていられる。 | fog=+29 flash=+23 fx=search:6 2x1 kg=0.18
    dg_kurotan_x4 | 救出待ちの伝声管 | 救出管 | dgx_horn | 31500 | 4 | 埋まった向こうの音を聞き続けた管。 | hear=+30 aim=+6 fx=first:25,thirst:-10 1x1 kg=0.17
    dg_kurotan_x5 | 地下磁針の腕盤 | 地下磁針 | dgx_wrist.1 | 46000 | 5 | 地の底でも出口の方を向く。 | aim=+16 fx=way:41,search:12,first:19 1x1 kg=0.15
  `, by),
];
