// 霧が晴れる日 — 改造部品: 560 parts, so that every family has something to choose in every slot it owns. Each gives one or two things and takes
// another (docs/CATALOG.md): no part is a plain step up. Ids with _dw_.
import { table } from './row.js';

export default table('part', `
    // Magazines: 7 for every family
    mag_dw_hnd1 | ハウンドの見習い弾倉 | 見習い | dp_grip.0 #7a5233 #bf9343 *paw | 1400 | 1 | 工房の見習いが初めて巻いたばね入り。不格好でも、弾は素直に上がる。 | slot=mag fits=hnd rel=13 rld=-5 mag=14 kg=.079
    mag_dw_hnd2 | ハウンドの革巻き弾倉 | 革巻き | dp_grip.1 #3c4643 #d8d0ba *paw | 1800 | 2 | 革を巻いて金物の触れ合う音を消した。抜くときは服に少し貼りつく。 | slot=mag fits=hnd noi=-14 han=-11 mag=18 kg=.13
    mag_dw_hnd3 | ハウンドの軽業弾倉 | 軽業 | dp_grip.2 #2f4a4c #9fb7b2 *paw | 2750 | 2 | 穴をあけて目方を削った。手品のように速いが、砂もよく入る。 | slot=mag fits=hnd han=9 mov=12 rel=-7 mag=13 kg=.063
    mag_dw_hnd4 | ハウンドの宿直弾倉 | 宿直 | dp_grip.3 #4f4757 #b8693f *paw | 6000 | 3 | 長い夜番のための重い底。銃口が落ちつき、歩くと腰で揺れる。 | slot=mag fits=hnd stl=11 mov=-13 mag=22 1x2 kg=.17
    mag_dw_hnd5 | ハウンドの巻き貝弾倉 | 巻き貝 | dp_drum.0 #5b3f2c #c7a76a *paw | 7700 | 3 | 弾が渦を巻いて並ぶ。手元の重みで跳ねないが、替えるのは面倒だ。 | slot=mag fits=hnd rec=-7 acc=12 han=-8 rld=-6 mag=17 kg=.13
    mag_dw_hnd6 | ハウンドの早朝便弾倉 | 早朝便 | dp_grip.1 #4b4f63 #8b9493 *paw | 10500 | 4 | 郵便屋が角を曲がりながら替えるための形。狙いは次の角で合わせる。 | slot=mag fits=hnd rld=11 han=10 acc=-15 mag=21 1x2 kg=.11
    mag_dw_hnd7 | ハウンドの晴天弾倉 | 晴天 | dp_grip.3 #8a3f2c #5f6868 *paw | 48000 | 5 | 霧の上がった日に組むと決めている職人の品。長いが一度も詰まらない。 | slot=mag fits=hnd rel=8 rld=11 han=-18 mag=27 1x2 kg=.19
    mag_dw_kwz1 | カワズの駄菓子弾倉 | 駄菓子 | dp_grip.2 #4a5a4e #d6a63a *leaf | 1550 | 1 | 店先の空き缶を切って作った薄い箱。軽さだけは一人前。 | slot=mag fits=kwz mov=10 acc=-7 mag=10 kg=.056
    mag_dw_kwz2 | カワズの一握り弾倉 | 一握り | dp_grip.0 #70513f #5d8780 *leaf | 1250 | 2 | 手のひらに隠れる短さ。抜くのも替えるのも速いが、手の中で踊る。 | slot=mag fits=kwz han=13 rld=12 stl=-7 mag=7 kg=.039
    mag_dw_kwz3 | カワズの水かき弾倉 | 水かき | dp_grip.1 #7d6b3f #3e5d6b *leaf | 4350 | 2 | 底の広い板に小指が乗る。跳ねは減るが、ポケットでは邪魔になる。 | slot=mag fits=kwz rec=-8 mov=-10 mag=13 1x2 kg=.11
    mag_dw_kwz4 | カワズの雨戸弾倉 | 雨戸 | dp_grip.3 #a9a08c #30373a *leaf | 11000 | 3 | 雨戸のような蓋で砂も水も防ぐ。蓋を起こす一手間がいる。 | slot=mag fits=kwz rel=14 rld=-12 mag=14 1x2 kg=.098
    mag_dw_kwz5 | カワズの口笛弾倉 | 口笛 | dp_grip.2 #54606a #8e3f2f *leaf | 7400 | 3 | 弾の通り道を磨いて連射を速めた。調子のよい日は口笛のように鳴る。 | slot=mag fits=kwz rpm=5 mov=11 rel=-8 mag=10 kg=.059
    mag_dw_kwz6 | カワズの田植え弾倉 | 田植え | dp_drum.1 #6b4a45 #8b9493 *leaf | 10500 | 4 | 苗のように弾を並べた丸い箱。小さな銃が急に働き者になる。 | slot=mag fits=kwz stl=13 han=-14 mov=-11 mag=18 1x2 kg=.18
    mag_dw_kwz7 | カワズの朝露弾倉 | 朝露 | dp_grip.0 #b9c2c0 #5f6868 *leaf | 63600 | 5 | つるりとした銀の胴。懐からすべり出て、そのまま狙いに入る。 | slot=mag fits=kwz han=10 acc=17 rec=15 mag=14 1x2 kg=.084
    mag_dw_gul1 | カモメの桟橋弾倉 | 桟橋 | dp_grip.1 #39464f #d6a63a *wave | 1400 | 1 | 桟橋の杭に使う硬い木を底に付けた。重いが、手の中で座りがよい。 | slot=mag fits=gul stl=13 han=-6 mag=17 kg=.097
    mag_dw_gul2 | カモメの白ペンキ弾倉 | 白塗り | dp_grip.0 #dcd6c4 #5d8780 *wave | 3050 | 2 | 暗い所でも口が見えるように白く塗った。厚い塗りのぶん、差したあとに少し遊ぶ。 | slot=mag fits=gul rld=14 stl=-9 mag=20 kg=.08
    mag_dw_gul3 | カモメの風切り弾倉 | 風切り | dp_grip.2 #93867a #3e5d6b *wave | 3700 | 2 | 的当て用の短い箱。一発目のための釣り合いで、二発目は考えていない。 | slot=mag fits=gul acc=21 stl=-7 mag=15 kg=.091
    mag_dw_gul4 | カモメの船倉弾倉 | 船倉 | dp_grip.3 #2f3d48 #30373a *wave | 9100 | 3 | 塩に強い厚い鉄。船の底に一年置いても、ばねは生きている。 | slot=mag fits=gul rel=16 mov=-11 mag=24 kg=.16
    mag_dw_gul5 | カモメの凪待ち弾倉 | 凪待ち | dp_grip.1 #8d6a45 #8e3f2f *wave | 4750 | 3 | 長い待ちの仕事のための二列の箱。急がせると、とたんに機嫌が悪い。 | slot=mag fits=gul acc=4 rec=-5 rpm=-6 rld=-11 mag=29 1x2 kg=.17
    mag_dw_gul6 | カモメの片帆弾倉 | 片帆 | dp_grip.0 #8a8470 #bf9343 *wave | 13600 | 4 | 横へ走る船のように、歩きながら構えても手が遅れない。 | slot=mag fits=gul mov=11 han=14 acc=-13 mag=22 kg=.12
    mag_dw_gul7 | カモメの羅針弾倉 | 羅針 | dp_drum.0 #b08a4a #d8d0ba *wave | 63600 | 5 | 丸い胴が重心を銃身の真下へ運ぶ。北を指す針のように先が戻る。 | slot=mag fits=gul acc=13 stl=12 rld=-15 mag=26 kg=.17
    mag_dw_wsp1 | ワスプの配給弾倉 | 配給 | dp_grip.0 #6e6a52 #9fb7b2 *tri | 620 | 1 | 配給の札と引き換えに渡された薄い箱。数は少なめ、作りも少なめ。 | slot=mag fits=wsp han=15 rel=-6 mag=27 kg=.15
    mag_dw_wsp2 | ワスプの継ぎ当て弾倉 | 継当て | dp_grip.1 #a07a4c #b8693f *tri | 1600 | 1 | 割れた胴に鉄板を継いだ。重くなったぶん銃がおとなしい。 | slot=mag fits=wsp rec=-10 han=-7 mag=33 1x2 kg=.27
    mag_dw_wsp3 | ワスプの蜜蝋弾倉 | 蜜蝋 | dp_grip.3 #3f5f6d #c7a76a *tri | 2250 | 2 | 蜜蝋を塗って音と錆を防いだ。手がすべるので、替えるときは慌てない。 | slot=mag fits=wsp noi=-6 rel=6 rld=-10 mag=39 1x2 kg=.25
    mag_dw_wsp4 | ワスプの横笛弾倉 | 横笛 | dp_grip.2 #7a5233 #30373a *tri | 9500 | 3 | 穴の並ぶ細い箱。軽くて構えが速く、連射の跳ねも穴から抜けていく。 | slot=mag fits=wsp han=14 rec=-13 acc=-7 mag=30 kg=.16
    mag_dw_wsp5 | ワスプの夜行便弾倉 | 夜行便 | dp_grip.0 #3c4643 #8e3f2f *tri | 4400 | 3 | 長い道を歩く人の箱。揺れない作りで、歩いても銃口が泳がない。 | slot=mag fits=wsp mov=11 han=-9 rld=-9 mag=48 1x2 kg=.33
    mag_dw_wsp6 | ワスプの巣箱弾倉 | 巣箱 | dp_drum.0 #2f4a4c #bf9343 *tri | 10500 | 4 | 六十を超える弾が巣に収まる。音を立てて働き、重さで飛べなくなる。 | slot=mag fits=wsp rel=12 mov=-12 han=-12 mag=63 1x2 kg=.69
    mag_dw_wsp7 | ワスプの黄昏弾倉 | 黄昏 | dp_grip.3 #4f4757 #d8d0ba *tri | 42400 | 5 | 夕方の一番忙しい時間のために。落ちついて撃て、落ちついて替えられる。 | slot=mag fits=wsp stl=12 rld=11 mov=-17 mag=54 1x2 kg=.62
    mag_dw_trn1 | ウミツバメの麻縄弾倉 | 麻縄 | dp_grip.2 #5b3f2c #9fb7b2 *bird | 860 | 1 | 底に麻縄の輪がある。引けば抜けるが、ぶら下がる縄が狙いを揺らす。 | slot=mag fits=trn rld=13 acc=-6 mag=25 1x2 kg=.18
    mag_dw_trn2 | ウミツバメの静かな弾倉 | 静か | dp_grip.0 #4b4f63 #b8693f *bird | 1650 | 2 | 内側に布を張って、ばねの音まで消した。布の糸がたまに引っかかる。 | slot=mag fits=trn noi=-16 rel=-9 mag=30 1x2 kg=.25
    mag_dw_trn3 | ウミツバメの岩穴弾倉 | 岩穴 | dp_grip.3 #8a3f2c #c7a76a *bird | 1950 | 2 | 岩穴の巣に似た厚い口金。落としても曲がらず、砂も吐き出す。 | slot=mag fits=trn rel=18 han=-7 mag=25 1x2 kg=.19
    mag_dw_trn4 | ウミツバメの渡り弾倉 | 渡り | dp_grip.1 #4a5a4e #8b9493 *bird | 10400 | 3 | 長い移動のために低く重く作った。足どりに合わせて静かに揺れる。 | slot=mag fits=trn mov=8 stl=5 rld=-12 mag=38 1x2 kg=.22
    mag_dw_trn5 | ウミツバメの燕尾弾倉 | 燕尾 | dp_grip.2 #70513f #5f6868 *bird | 3800 | 3 | 先の割れた短い箱。軽くて鼻先が上がらず、さっと構えが決まる。 | slot=mag fits=trn han=16 acc=15 rec=8 mag=20 kg=.11
    mag_dw_trn6 | ウミツバメの入り江弾倉 | 入り江 | dp_grip.3 #7d6b3f #d6a63a *bird | 26000 | 4 | 波の来ない入り江のように撃ち終わりまで静か。回りは少しゆっくりになる。 | slot=mag fits=trn rec=-9 rel=7 rpm=-8 mag=43 1x2 kg=.44
    mag_dw_trn7 | ウミツバメの渦潮弾倉 | 渦潮 | dp_drum.1 #a9a08c #5d8780 *bird | 63600 | 5 | 五十発を平たく巻いた。重さが真ん中にあるので、狙いも交換も崩れない。 | slot=mag fits=trn acc=8 rld=10 mov=-16 mag=50 1x2 kg=.52
    mag_dw_tob1 | トビウオの市場弾倉 | 市場 | dp_grip.1 #54606a #3e5d6b *fish | 830 | 1 | 魚市場の帰りに腰で揺れていた箱。歩くのには慣れているが、撃つと落ちつかない。 | slot=mag fits=tob mov=10 stl=-8 mag=34 1x2 kg=.23
    mag_dw_tob2 | トビウオの跳ね弾倉 | 跳ね | dp_grip.0 #6b4a45 #b8693f *fish | 1200 | 2 | 短い箱と強いばね。飛び出すように抜けて替えも速いが、銃口も飛び上がる。 | slot=mag fits=tob han=14 rld=14 rec=7 mag=25 kg=.079
    mag_dw_tob3 | トビウオの干物弾倉 | 干物 | dp_grip.3 #5f6f4a #c7a76a *fish | 1250 | 2 | からりと乾かした作りで湿気に強い。胴の反りが狙いを少し狂わせる。 | slot=mag fits=tob rel=11 acc=-10 mag=40 kg=.18
    mag_dw_tob4 | トビウオの網元弾倉 | 網元 | dp_grip.2 #39464f #8b9493 *fish | 4750 | 3 | 網をたぐる人の手に合う太い胴。重いが、替えるときに迷わない。 | slot=mag fits=tob rld=5 rec=-7 han=-14 mag=47 1x2 kg=.37
    mag_dw_tob5 | トビウオの大漁弾倉 | 大漁 | dp_drum.0 #59634a #5f6868 *fish | 3800 | 3 | 大漁の日の樽を模した丸い箱。六十発ほど入り、しばらく港へ帰らない。 | slot=mag fits=tob stl=8 mov=-11 rld=-9 mag=59 1x2 kg=.36
    mag_dw_tob6 | トビウオの滑空弾倉 | 滑空 | dp_grip.0 #93867a #d6a63a *fish | 22800 | 4 | ひれのような板が腕に沿う。歩いても狙いが水平に伸びるが、差すときに引っ掛かる。 | slot=mag fits=tob acc=13 mov=13 rld=-10 mag=37 kg=.14
    mag_dw_tob7 | トビウオの朝焼け弾倉 | 朝焼け | dp_grip.1 #9a4030 #b8693f *fish | 31800 | 5 | 赤い銅で内を張った。熱を逃がして跳ねを抑え、最後の一発まで引っかからない。 | slot=mag fits=tob rec=-14 rel=11 acc=-15 mag=50 1x2 kg=.35
    mag_dw_mul1 | ミュールの荷札筒 | 荷札筒 | dp_tube.0 #8d6a45 #3e5d6b *key | 1750 | 1 | 荷札の付いた古い延長筒。先が重くなり、跳ねが少しやわらぐ。 | slot=mag fits=mul rec=-13 rld=-6 mag=6 2x1 kg=.29
    mag_dw_mul2 | ミュールの鞍袋筒 | 鞍袋 | dp_tube.1 #8a8470 #30373a *key | 2700 | 2 | 鞍に下げる袋のように、筒が銃の脇へ沿う。歩く足のじゃまをしない。 | slot=mag fits=mul mov=13 han=-10 mag=7 2x1 kg=.24
    mag_dw_mul3 | ミュールの麦の穂筒 | 麦の穂 | dp_tube.2 #b08a4a #8e3f2f *key | 2300 | 2 | 弾が穂のようにすぐ手に付く送り口。撃つと筒が先で揺れる。 | slot=mag fits=mul rld=18 stl=-7 mag=6 2x1 kg=.29
    mag_dw_mul4 | ミュールの峠越え筒 | 峠越え | dp_tube.0 #6e6a52 #bf9343 *key | 7800 | 3 | 峠の冬を越えてきた厚い筒。凍っても詰まらないが、持ち上げる肩は凝る。 | slot=mag fits=mul rel=10 han=-10 mag=9 2x1 kg=.37
    mag_dw_mul5 | ミュールの二列筒 | 二列 | dp_tube.3 #a07a4c #d8d0ba *key | 5300 | 3 | 弾を二列に抱える太い筒。銃の鼻先が沈み、次の一発が早く定まる。 | slot=mag fits=mul stl=8 rec=-10 rld=-9 mov=-8 mag=8 2x1 kg=.46
    mag_dw_mul6 | ミュールの早馬筒 | 早馬 | dp_tube.1 #3f5f6d #9fb7b2 *key | 10600 | 4 | 早馬の鞍を作る職人の仕事。十発を抱えて、どの構えにもすぐ移れる。 | slot=mag fits=mul rld=6 han=10 acc=-15 mag=10 3x1 kg=.31
    mag_dw_mul7 | ミュールの晴れ着筒 | 晴れ着 | dp_tube.2 #b9c2c0 #5d8780 *key | 63600 | 5 | 祭りの日だけ付ける銀の筒。汚れを寄せつけず、散弾もよくそろう。 | slot=mag fits=mul rel=11 acc=11 han=-18 mag=11 3x1 kg=.46
    mag_dw_cor1 | ウミウの竹籠弾倉 | 竹籠 | dp_box.0 #b79a55 #3e5d6b *crane | 1550 | 1 | 竹で編んだ籠に底板を付けた。とても軽いが、水には弱い。 | slot=mag fits=cor han=14 rel=-6 mag=9 1x2 kg=.28
    mag_dw_cor2 | ウミウの石段弾倉 | 石段 | dp_box.3 #2f4a4c #30373a *crane | 4350 | 2 | 石段のように重い底。撃つたびに銃が下へ戻ろうとする。 | slot=mag fits=cor rec=-12 mov=-11 mag=12 1x2 kg=.5
    mag_dw_cor3 | ウミウのひと潜り弾倉 | 一潜り | dp_box.1 #4f4757 #8e3f2f *crane | 1400 | 2 | 一息で潜って戻るための短い箱。軽くて替えやすいが、跳ねは抑えない。 | slot=mag fits=cor rld=13 mov=12 stl=-7 mag=7 1x2 kg=.2
    mag_dw_cor4 | ウミウの鵜匠弾倉 | 鵜匠 | dp_box.2 #5b3f2c #bf9343 *crane | 5600 | 3 | 紐を引けば空の箱が手へ帰ってくる。長くて腰の回りは窮屈だ。 | slot=mag fits=cor rld=11 han=-15 mag=14 1x2 kg=.62
    mag_dw_cor5 | ウミウの篝火弾倉 | 篝火 | dp_box.0 #9a4030 #30373a *crane | 8500 | 3 | 煤に強い重い口金で、銃口まで落ちつく。そのぶん、構えはゆっくりになる。 | slot=mag fits=cor rel=11 stl=9 han=-10 mag=11 1x2 kg=.52
    mag_dw_cor6 | ウミウの大鍋弾倉 | 大鍋 | dp_drum.1 #8a3f2c #9fb7b2 *crane | 10800 | 4 | 十八発を煮込む鉄の鍋。どっしりして、持ち替えるときは両手がいる。 | slot=mag fits=cor stl=13 han=-12 rld=-13 mag=18 2x2 kg=1.77
    mag_dw_cor7 | ウミウの川霧弾倉 | 川霧 | dp_box.1 #4a5a4e #b8693f *crane | 40400 | 5 | 布と蝋で包んだ静かな箱。川霧のなかで、蓋の音ひとつ立てない。 | slot=mag fits=cor noi=-16 rel=11 han=-15 mag=15 1x2 kg=.67
    mag_dw_kes1 | ケストレルの村役場弾倉 | 村役場 | dp_box.1 #70513f #c7a76a *sun | 690 | 1 | 番号の焼き印が二つある。口が固いので、撃つあいだはびくともしない。 | slot=mag fits=kes stl=12 rld=-6 mag=25 kg=.2
    mag_dw_kes2 | ケストレルの小窓弾倉 | 小窓 | dp_box.0 #7d6b3f #8b9493 *sun | 3750 | 2 | 残りが見える小窓が付く。替えどきは分かるが、窓から砂も入る。 | slot=mag fits=kes rld=16 rel=-7 mag=30 kg=.19
    mag_dw_kes3 | ケストレルの散歩弾倉 | 散歩 | dp_box.2 #a9a08c #5f6868 *sun | 1200 | 2 | 二十発だけの軽い箱。歩くにも構えるにも、持っているのを忘れる。 | slot=mag fits=kes mov=12 han=13 rec=7 mag=20 kg=.12
    mag_dw_kes4 | ケストレルの三日月弾倉 | 三日月 | dp_curve.0 #54606a #d6a63a *sun | 5100 | 3 | 緩く曲がった胴で弾の列が素直に上がる。服の裾にはよく引っかかる。 | slot=mag fits=kes rel=15 han=-11 mag=35 kg=.26
    mag_dw_kes5 | ケストレルの調律弾倉 | 調律 | dp_box.3 #6b4a45 #d8d0ba *sun | 5300 | 3 | 楽器の職人がばねの力をそろえた。一発ごとの揺れが同じになる。 | slot=mag fits=kes acc=11 stl=14 rpm=-5 mag=25 kg=.2
    mag_dw_kes6 | ケストレルの風見弾倉 | 風見 | dp_drum.0 #5f6f4a #9fb7b2 *sun | 26000 | 4 | 平たい円の胴が体の中心に来る。重いのに、歩いても向きが変わらない。 | slot=mag fits=kes rec=-6 mov=8 rld=-15 mag=48 1x2 kg=.42
    mag_dw_kes7 | ケストレルの夜露弾倉 | 夜露 | dp_box.2 #39464f #b8693f *sun | 10500 | 4 | 角を丸めて布を巻いた。暗い草むらで、音もなく差し替えられる。 | slot=mag fits=kes noi=-13 rld=14 stl=-12 mag=33 kg=.22
    mag_dw_kum1 | クマタカの薪小屋弾倉 | 薪小屋 | dp_curve.1 #59634a #c7a76a *maple | 790 | 1 | 薪小屋の隅で冬を越した鉄の箱。少々のへこみでは音を上げない。 | slot=mag fits=kum rel=10 mov=-7 mag=35 1x2 kg=.31
    mag_dw_kum2 | クマタカの木の実弾倉 | 木の実 | dp_curve.0 #93867a #8b9493 *maple | 1200 | 2 | 軽い木の胴を薄板で締めた。軽くて扱いやすいが、合わせ目が緩い。 | slot=mag fits=kum han=18 acc=-8 mag=32 kg=.24
    mag_dw_kum3 | クマタカの山道弾倉 | 山道 | dp_curve.2 #2f3d48 #5f6868 *maple | 3200 | 2 | 長い曲がりが腕に当たって跳ねを止める。替えるときは大きく回す。 | slot=mag fits=kum rec=-9 rld=-12 mag=45 1x2 kg=.41
    mag_dw_kum4 | クマタカの爪掛け弾倉 | 爪掛け | dp_curve.3 #8d6a45 #d6a63a *maple | 3800 | 3 | 鳥の爪の形の引っかけ。見なくても掛かり、撃っても外れない。 | slot=mag fits=kum rld=7 stl=11 han=-10 mag=38 1x2 kg=.33
    mag_dw_kum5 | クマタカの峰越し弾倉 | 峰越し | dp_drum.1 #c3cccb #5d8780 *maple | 3800 | 3 | 雪の峰を越える隊商が運んだ丸い箱。頑丈さのほかは、みな重い。 | slot=mag fits=kum rel=8 han=-11 rld=-9 mag=58 1x2 kg=.6
    mag_dw_kum6 | クマタカの鷹匠弾倉 | 鷹匠 | dp_curve.1 #b08a4a #3e5d6b *maple | 26000 | 4 | 腕に止まるように重さが収まる。歩きながらでも目が相手から離れない。 | slot=mag fits=kum acc=10 mov=10 rpm=-8 mag=48 1x2 kg=.39
    mag_dw_kum7 | クマタカの尾根火弾倉 | 尾根火 | dp_curve.3 #9a4030 #30373a *maple | 58200 | 5 | 赤い鋼の厚い胴。反動を呑み込み、素早く差せる。歩くと、重さに腕を引かれる。 | slot=mag fits=kum rec=-13 rld=12 mov=-16 mag=54 1x2 kg=.53
    mag_dw_vul1 | ヴァルチャーの谷底弾倉 | 谷底 | dp_box.3 #a07a4c #8e3f2f *eye | 1750 | 1 | 谷底で見つけた重い箱。銃の腹を下へ引き、跳ねてもすぐ戻る。 | slot=mag fits=vul rec=-6 stl=7 han=-6 mag=19 kg=.33
    mag_dw_vul2 | ヴァルチャーの一巡り弾倉 | 一巡り | dp_box.0 #3f5f6d #bf9343 *eye | 2650 | 2 | 輪を一つ描くあいだだけの弾数。軽くて先がよく動くが、すぐ次がいる。 | slot=mag fits=vul han=14 acc=11 rld=-7 mag=15 1x2 kg=.17
    mag_dw_vul3 | ヴァルチャーの峡谷弾倉 | 峡谷 | dp_box.2 #7a5233 #5f6868 *eye | 4350 | 2 | 両側の溝が砂を谷へ落とす。中で弾が踊るので、揺れは残りやすい。 | slot=mag fits=vul rel=11 stl=-9 mag=25 1x2 kg=.28
    mag_dw_vul4 | ヴァルチャーの上昇風弾倉 | 上昇風 | dp_box.1 #3c4643 #d6a63a *eye | 7500 | 3 | 幅広の胴が歩く揺れを受け流す。大きいので、腰の袋は選ぶ。 | slot=mag fits=vul mov=14 han=-8 rld=-11 mag=29 1x2 kg=.43
    mag_dw_vul5 | ヴァルチャーの骨組み弾倉 | 骨組み | dp_box.0 #2f4a4c #5d8780 *eye | 7400 | 3 | 枠だけを残した軽い箱。構えも替える手も速く、ごみも速く入る。 | slot=mag fits=vul han=10 rld=11 rel=-9 mag=21 1x2 kg=.21
    mag_dw_vul6 | ヴァルチャーの旋回弾倉 | 旋回 | dp_curve.2 #4f4757 #3e5d6b *eye | 26000 | 4 | 弾の向きを最後まで守る長い口。遠い的を、同じ所から離さない。 | slot=mag fits=vul stl=11 rng=10 han=-12 mag=27 1x2 kg=.5
    mag_dw_vul7 | ヴァルチャーの高空弾倉 | 高空 | dp_box.3 #5b3f2c #30373a *eye | 63600 | 5 | 薄い空気の上で作ったと店主は言う。三十四発が一本の線に乗る。 | slot=mag fits=vul acc=8 rec=-9 rld=-16 mag=34 1x2 kg=.39
    mag_dw_yad1 | ヤドカリの空き缶弾倉 | 空き缶 | dp_box.0 #4b4f63 #8e3f2f *hex | 1050 | 1 | 空き缶を継いだ四角い胴。口が広くて差しやすいが、がたがある。 | slot=mag fits=yad rld=11 acc=-7 mag=32 kg=.22
    mag_dw_yad2 | ヤドカリの引っ越し弾倉 | 引越し | dp_box.1 #8a3f2c #bf9343 *hex | 2950 | 2 | 荷物の多い旅の人向け。体に沿って揺れないが、ほどくのに手間がかかる。 | slot=mag fits=yad mov=18 rld=-7 mag=29 kg=.17
    mag_dw_yad3 | ヤドカリの磯遊び弾倉 | 磯遊び | dp_curve.0 #4a5a4e #d8d0ba *hex | 1700 | 2 | 潮だまりに落としても平気な樹脂の箱。軽いぶん、跳ねは隠せない。 | slot=mag fits=yad rel=11 rec=11 mag=38 1x2 kg=.32
    mag_dw_yad4 | ヤドカリの小部屋弾倉 | 小部屋 | dp_box.2 #70513f #9fb7b2 *hex | 4950 | 3 | 銃の尻から出っ張らない短さ。頬が付けやすく、狭い廊下でも回れる。 | slot=mag fits=yad acc=14 han=18 rld=-8 mag=23 1x2 kg=.18
    mag_dw_yad5 | ヤドカリの大家弾倉 | 大家 | dp_drum.0 #7d6b3f #b8693f *hex | 3800 | 3 | 四十六発が住む丸い家。家主のようにどっしりと、跳ねを許さない。 | slot=mag fits=yad rec=-11 han=-9 mov=-11 mag=46 1x2 kg=.38
    mag_dw_yad6 | ヤドカリの貝殻弾倉 | 貝殻 | dp_box.3 #dcd6c4 #c7a76a *hex | 20200 | 4 | 貝の粉を混ぜた硬い白い胴。落ちついた調子で、どこまでも撃てる。 | slot=mag fits=yad stl=15 rel=12 rpm=-8 mag=38 1x2 kg=.3
    mag_dw_yad7 | ヤドカリの満潮弾倉 | 満潮 | dp_curve.3 #54606a #8b9493 *hex | 63600 | 5 | 五十五発を背中側へ沿わせた。替えるのも歩くのも、波に乗るように済む。 | slot=mag fits=yad rld=12 mov=9 han=-16 mag=55 1x2 kg=.37
    mag_dw_she1 | ミズナギの干潮弾倉 | 干潮 | dp_box.2 #6b4a45 #8e3f2f *anchor | 1050 | 1 | 砂を払ってから差すこと。きれいなうちは、よく当たる。 | slot=mag fits=she acc=13 rel=-7 mag=15 kg=.16
    mag_dw_she2 | ミズナギの沖待ち弾倉 | 沖待ち | dp_box.0 #5f6f4a #bf9343 *anchor | 1400 | 2 | 沖で風を待つ船のように据わりがよい。歩きだすと船酔いする。 | slot=mag fits=she stl=13 mov=-9 mag=18 kg=.23
    mag_dw_she3 | ミズナギのつまみ弾倉 | つまみ | dp_box.1 #39464f #d8d0ba *anchor | 1350 | 2 | 指二本でつまめる短い箱。急ぐ手にはよいが、二発目で跳ねる。 | slot=mag fits=she rld=15 han=14 stl=-7 mag=12 kg=.11
    mag_dw_she4 | ミズナギの潮見表弾倉 | 潮見表 | dp_curve.1 #59634a #9fb7b2 *anchor | 5200 | 3 | 時刻どおりに弾が上がる几帳面な仕組み。早められるのは嫌いらしい。 | slot=mag fits=she rel=12 rpm=-7 mag=23 1x2 kg=.47
    mag_dw_she5 | ミズナギの糸巻き弾倉 | 糸巻き | dp_box.3 #93867a #b8693f *anchor | 6700 | 3 | 胴に鋼の糸を巻いて震えを止めた。遠くへ伸びるが、糸が手に絡む。 | slot=mag fits=she rec=-11 rng=12 rld=-10 mag=17 kg=.18
    mag_dw_she6 | ミズナギの水平線弾倉 | 水平 | dp_box.0 #2f3d48 #c7a76a *anchor | 18000 | 4 | 二十七発の細長い箱。揺れる甲板でも、歩く足でも、先が沈まない。 | slot=mag fits=she mov=9 stl=7 han=-16 mag=27 1x2 kg=.28
    mag_dw_she7 | ミズナギの朝凪弾倉 | 朝凪 | dp_box.3 #8d6a45 #8b9493 *anchor | 30600 | 5 | 風の止む朝だけ開く工房の作。撃っても、水面に輪が一つ広がるだけ。 | slot=mag fits=she acc=12 rel=13 mov=-16 mag=24 1x2 kg=.55
    mag_dw_her1 | ヘロンの田の字弾倉 | 田の字 | dp_flat.0 #8a8470 #5f6868 *moon | 1250 | 1 | 四つに仕切った厚い箱。古いが丈夫で、弾が傾かない。 | slot=mag fits=her rel=13 acc=-6 mag=11 1x2 kg=.28
    mag_dw_her2 | ヘロンの水番弾倉 | 水番 | dp_flat.1 #b08a4a #d6a63a *moon | 4350 | 2 | 田の水を見て歩く人の箱。歩いても鳴らず揺れず、替えるときは屈む。 | slot=mag fits=her mov=11 rld=-10 mag=14 1x2 kg=.26
    mag_dw_her3 | ヘロンの一本足弾倉 | 一本足 | dp_flat.2 #6e6a52 #5d8780 *moon | 2750 | 2 | 一発ずつ間を取って撃つ人の小箱。軽く静かで、足りるかは腕しだい。 | slot=mag fits=her acc=15 stl=13 rld=-7 mag=8 kg=.21
    mag_dw_her4 | ヘロンの大鷭弾倉 | 大鷭 | dp_flat.3 #a07a4c #3e5d6b *moon | 11000 | 3 | 水鳥の胸のように張った重い箱。大きな反動を、どすんと受け止める。 | slot=mag fits=her rec=-12 han=-14 mag=17 1x2 kg=.42
    mag_dw_her5 | ヘロンの突き嘴弾倉 | 突き嘴 | dp_flat.0 #3f5f6d #30373a *moon | 4400 | 3 | 先のとがった口が一突きで収まる。軽いので、撃つと少し暴れる。 | slot=mag fits=her han=11 rld=11 rec=10 mag=12 1x2 kg=.25
    mag_dw_her6 | ヘロンの葦原弾倉 | 葦原 | dp_flat.3 #7a5233 #c7a76a *moon | 26000 | 4 | 乾いた葦で巻いて音を吸わせた。背の高い草の中で、弾を足していける。 | slot=mag fits=her noi=-10 rel=9 han=-14 mag=19 1x2 kg=.43
    mag_dw_her7 | ヘロンの白露弾倉 | 白露 | dp_flat.1 #a9b9bb #8b9493 *moon | 63600 | 5 | 磨いた弾道の口で、力が遠くまで残る。一発ずつ大切にする人へ。 | slot=mag fits=her rng=12 rec=-11 rpm=-8 mag=17 1x2 kg=.33
    mag_dw_owl1 | フクロウの納屋弾倉 | 納屋 | dp_flat.1 #2f4a4c #5f6868 *star | 890 | 1 | 納屋の梁に掛かっていた革ひも付き。手さぐりでも差せる。 | slot=mag fits=owl rld=13 stl=-6 mag=6 kg=.13
    mag_dw_owl2 | フクロウの切り株弾倉 | 切り株 | dp_flat.0 #4f4757 #d6a63a *star | 3700 | 2 | 切り株ほど重い底板。次の一発まで、銃がじっとしている。 | slot=mag fits=owl rec=-11 han=-11 mag=8 kg=.25
    mag_dw_owl3 | フクロウの羽根弾倉 | 羽根 | dp_flat.2 #5b3f2c #5d8780 *star | 1700 | 2 | 紙より少し厚いだけの鉄板。構えは軽いが、踏まないように。 | slot=mag fits=owl han=15 mov=10 rel=-7 mag=5 kg=.1
    mag_dw_owl4 | フクロウの宵闇弾倉 | 宵闇 | dp_flat.3 #2a2e2f #3e5d6b *star | 3800 | 3 | 九発を黒い布で包んだ。蓋も口も音を立てず、急がせても急がない。 | slot=mag fits=owl noi=-16 rld=-13 mag=9 kg=.23
    mag_dw_owl5 | フクロウの根回し弾倉 | 根回し | dp_flat.2 #8a3f2c #30373a *star | 3800 | 3 | 遊底の戻る道を先に整えておく仕掛け。撃つのは速くなり、歩くのは遅くなる。 | slot=mag fits=owl rpm=6 stl=9 mov=-10 mag=7 kg=.16
    mag_dw_owl6 | フクロウの首回し弾倉 | 首回し | dp_flat.1 #4a5a4e #8e3f2f *star | 10500 | 4 | 横からも差せる曲がった口。狭い窓で向きを変えても、手が止まらない。 | slot=mag fits=owl han=10 rec=-6 acc=-16 mag=10 kg=.22
    mag_dw_owl7 | フクロウの星明かり弾倉 | 星の箱 | dp_flat.3 #b9c2c0 #bf9343 *star | 24000 | 5 | 夜ごと磨いた銀の箱。遊底が星の落ちるように滑り、狙いは動かない。 | slot=mag fits=owl acc=15 rpm=6 han=-14 mag=8 kg=.24
    mag_dw_orc1 | シャチの樽板弾倉 | 樽板 | dp_flat.3 #7d6b3f #d8d0ba *ring | 1100 | 1 | 樽の板で作った厚い箱。大きな弾の跳ねを、木がいくらか吸う。 | slot=mag fits=orc rec=-12 rld=-6 mag=5 kg=.4
    mag_dw_orc2 | シャチの銛撃ち弾倉 | 銛撃ち | dp_flat.0 #a9a08c #9fb7b2 *ring | 4050 | 2 | 銛を束ねる帯で締めた重い箱。撃ったあと、銃が元の所へ戻る。 | slot=mag fits=orc stl=12 han=-10 mag=7 1x2 kg=.68
    mag_dw_orc3 | シャチの背びれ弾倉 | 背びれ | dp_flat.2 #54606a #b8693f *ring | 1550 | 2 | ひれの形の取っ手で、大きな銃を片手で起こせる。軽い代わりに暴れる。 | slot=mag fits=orc han=20 rec=7 mag=5 kg=.34
    mag_dw_orc4 | シャチの群れ弾倉 | 群れ | dp_flat.1 #6b4a45 #3e5d6b *ring | 3800 | 3 | 八頭で一つの群れ。次の箱へ替えるのは速いが、連れて歩くのは大変だ。 | slot=mag fits=orc rld=14 han=-11 mov=-7 mag=8 1x2 kg=.8
    mag_dw_orc5 | シャチの氷穴弾倉 | 氷穴 | dp_flat.3 #5f6f4a #30373a *ring | 5400 | 3 | 凍った海でも動く油を封じた。急ぐと固まるので、間を置いて撃つ。 | slot=mag fits=orc rel=10 acc=9 rpm=-6 mag=6 1x2 kg=.57
    mag_dw_orc6 | シャチの外海弾倉 | 外海 | dp_flat.0 #39464f #8e3f2f *ring | 10500 | 4 | 九発の大弾を塩から守る箱。岸へ戻るまで、ふたを開けずに済む。 | slot=mag fits=orc rel=17 han=-10 rld=-12 mag=9 1x2 kg=.96
    mag_dw_orc7 | シャチの潮吹き弾倉 | 潮吹き | dp_flat.2 #59634a #bf9343 *ring | 63600 | 5 | 弾の尻を水平に押す長い舌。遠くの船まで、同じ高さで届く。 | slot=mag fits=orc rng=16 stl=13 han=-15 mag=8 1x2 kg=.86
    mag_dw_wal1 | セイウチの魚箱弾帯 | 魚箱 | dp_belt.0 #93867a #d8d0ba *snow | 1100 | 1 | 魚を入れていた木箱に弾帯をたたんだ。少し生ぐさいが、よく働く。 | slot=mag fits=wal rel=13 han=-6 mag=76 2x2 kg=.81
    mag_dw_wal2 | セイウチの腰下げ弾帯 | 腰下げ | dp_belt.1 #2f3d48 #9fb7b2 *snow | 1700 | 2 | 五十発ほどの布袋。大きな銃を抱えて走る人のために軽くした。 | slot=mag fits=wal mov=18 han=13 stl=-7 mag=53 1x2 kg=.48
    mag_dw_wal3 | セイウチの流氷弾帯 | 流氷 | dp_belt.2 #8d6a45 #b8693f *snow | 4350 | 2 | 厚い鉄の箱が銃を地面へ押しつける。運ぶときは二人がよい。 | slot=mag fits=wal rec=-14 mov=-8 mag=91 2x2 kg=.96
    mag_dw_wal4 | セイウチの岩場弾帯 | 岩場 | dp_belt.3 #8a8470 #c7a76a *snow | 9300 | 3 | 角を岩に掛けて撃てる金具付き。長い列でも銃口が流れない。 | slot=mag fits=wal stl=16 rld=-11 mag=106 2x2 kg=.82
    mag_dw_wal5 | セイウチの早潮弾帯 | 早潮 | dp_belt.0 #b08a4a #8b9493 *snow | 4500 | 3 | 継ぎ目をゆるめて軽くした。蓋も片手で開くが、ときどきもつれる。 | slot=mag fits=wal han=14 rld=10 rel=-8 mag=76 2x2 kg=.62
    mag_dw_wal6 | セイウチの冬ごもり弾帯 | 冬籠り | dp_belt.2 #6e6a52 #5f6868 *snow | 26000 | 4 | 一冬ぶんの弾が眠る大箱。起こすまでが重く、起きれば止まらない。 | slot=mag fits=wal rec=-7 rel=10 han=-14 mag=129 2x2 kg=1.63
    mag_dw_wal7 | セイウチの大海原弾帯 | 大海原 | dp_belt.3 #a07a4c #d6a63a *snow | 63600 | 5 | 百を超える弾が肩から流れる。歩いても波打たず、先もぶれない。 | slot=mag fits=wal acc=12 mov=13 rld=-14 mag=114 2x2 kg=.84
    mag_dw_mam1 | マンモスの干し草弾帯 | 干し草 | dp_belt.1 #3f5f6d #5d8780 *mount | 630 | 1 | 干し草を運ぶ袋を縫い直した。軽くて歩きやすいが、銃は跳ねる。 | slot=mag fits=mam mov=16 rec=7 mag=78 2x2 kg=.91
    mag_dw_mam2 | マンモスの凍土弾帯 | 凍土 | dp_belt.0 #7a5233 #9fb7b2 *mount | 1850 | 2 | 凍った土から掘り出したような頑丈な箱。蓋の金具も凍ったように固い。 | slot=mag fits=mam rel=15 rld=-8 mag=96 2x1 kg=.81
    mag_dw_mam3 | マンモスの象牙弾帯 | 象牙 | dp_belt.3 #dcd6c4 #b8693f *mount | 1800 | 2 | 白い樹脂の送り板で弾の列がまっすぐ入る。大きくて、どこへでも当たる。 | slot=mag fits=mam acc=12 han=-8 mov=-7 mag=113 2x2 kg=1.22
    mag_dw_mam4 | マンモスの子連れ弾帯 | 子連れ | dp_belt.2 #2f4a4c #c7a76a *mount | 3800 | 3 | 小さめの箱を手早く替えて使う。継ぎ目が多く、雪の日は手がかかる。 | slot=mag fits=mam han=18 rld=15 rel=-8 mag=70 1x2 kg=.47
    mag_dw_mam_yuki | マンモスの雪原弾帯 | 雪原 | dp_belt.1 #cfd4cf #8b9493 *mount | 4100 | 3 | 布で包んだ長い帯。重い銃の金物の音が消え、調子はゆったりになる。 | slot=mag fits=mam noi=-8 stl=6 rpm=-8 mag=131 2x2 kg=1.14
    mag_dw_mam6 | マンモスの行進弾帯 | 行進 | dp_belt.3 #5b3f2c #5f6868 *mount | 26000 | 4 | 背負い具から弾が来る。百五十発を連れて、足並みを乱さず進む。 | slot=mag fits=mam mov=7 rec=-8 han=-15 mag=157 2x2 kg=2.05
    mag_dw_mam7 | マンモスの地鳴り弾帯 | 地鳴り | dp_belt.0 #4b4f63 #d6a63a *mount | 26000 | 4 | 太い継ぎ目がうなりを上げて走る。銃を地面へ押しつけ、なかなか持ち上げさせない。 | slot=mag fits=mam rec=-13 stl=12 han=-11 mag=113 2x2 kg=1.17
    // Barrels: 7 for every family that can take one
    brl_dw_hnd1 | ハウンドの路地裏銃身 | 路地裏 | dp_brl.0 #8a3f2c #5d8780 *paw | 660 | 1 | 路地の角で鳴るように詰めた短い筒。通りの向こうは考えていない。 | slot=brl fits=hnd han=10 rng=-5 kg=.11
    brl_dw_hnd2 | ハウンドの置き石銃身 | 置き石 | dp_brl.1 #4a5a4e #3e5d6b *paw | 2700 | 2 | 先に鉄の輪をはめて重くした。手首の負担は減り、腰の負担は増えた。 | slot=brl fits=hnd rec=-18 han=-8 kg=.14
    brl_dw_hnd3 | ハウンドの塩抜き銃身 | 塩抜き | dp_brl.2 #70513f #30373a *paw | 1400 | 2 | 海水に落ちた筒を洗い直した。錆には懲りて強くなり、少し曲がった。 | slot=brl fits=hnd rel=20 acc=-8 kg=.15
    brl_dw_hnd4 | ハウンドの番犬銃身 | 番犬 | dp_brl.3 #7d6b3f #8e3f2f *paw | 5600 | 3 | 門の前で動かない犬のための長い筒。待てばよく当たる。 | slot=brl fits=hnd acc=10 rng=15 mov=-8 2x1 kg=.74
    brl_dw_hnd5 | ハウンドの遠吠え銃身 | 遠吠え | dp_brl.4 #a9a08c #bf9343 *paw | 5100 | 3 | 声がよく通る広い口。二つ先の通りまで届き、二つ先の通りが振り向く。 | slot=brl fits=hnd rng=13 stl=12 noi=11 kg=.13
    brl_dw_hnd6 | ハウンドの猟犬訓練銃身 | 訓練 | dp_brl.5 #54606a #d8d0ba *paw | 11800 | 4 | 駆けながらの稽古で選ばれた軽い筒。止まると急に暴れだす。 | slot=brl fits=hnd mov=17 han=16 rec=9 kg=.13
    brl_dw_hnd7 | ハウンドの霧笛師の銃身 | 霧笛師 | dp_brl.6 #6b4a45 #d6a63a *paw | 38800 | 5 | 灯台の笛を削る職人が一本だけ引き受けた。銃口が音叉のように止まる。 | slot=brl fits=hnd acc=18 stl=19 han=-10 2x1 kg=.57
    brl_dw_gul1 | カモメの砂浜銃身 | 砂浜 | dp_brl.1 #5f6f4a #5d8780 *wave | 1000 | 1 | 砂の付いたまま撃っても平気な緩い穴。そのぶん銃が落ちつかない。 | slot=brl fits=gul rel=14 stl=-6 kg=.12
    brl_dw_gul2 | カモメの止まり木銃身 | 止まり | dp_brl.2 #39464f #3e5d6b *wave | 3050 | 2 | 手すりに預けて撃つための長さ。預ける所がないと、ふらつく。 | slot=brl fits=gul acc=18 mov=-7 2x1 kg=.74
    brl_dw_gul3 | カモメの上げ潮銃身 | 上げ潮 | dp_brl.0 #59634a #30373a *wave | 2750 | 2 | 根元を太く、先を短く。手前の的には素直で、沖へは届かない。 | slot=brl fits=gul han=9 rec=-10 rng=-7 kg=.12
    brl_dw_gul4 | カモメの帆柱銃身 | 帆柱 | dp_brl.4 #93867a #8e3f2f *wave | 4000 | 3 | まっすぐ伸びた細い柱。堤防の端から端まで届く。 | slot=brl fits=gul rng=27 han=-6 mov=-5 2x1 kg=.61
    brl_dw_gul5 | カモメの波音銃身 | 波音 | dp_brl.3 #2f3d48 #bf9343 *wave | 4000 | 3 | 穴を通して音を散らした。波に紛れるが、弾の勢いも少し紛れる。 | slot=brl fits=gul noi=-13 stl=15 dmg=-4 kg=.11
    brl_dw_gul6 | カモメの銀翼銃身 | 銀翼 | dp_brl.5 #b9c2c0 #d8d0ba *wave | 10900 | 4 | 薄く磨いた軽い合金。線の細い弾道で、手にはぴりりと来る。 | slot=brl fits=gul rng=18 acc=12 rec=9 2x1 kg=.54
    brl_dw_gul7 | カモメの晴れ間銃身 | 晴れ間 | dp_brl.6 #8a8470 #9fb7b2 *wave | 51000 | 5 | 雲の切れ間のように短い隙を逃さない。歩いて撃っても同じ所へ戻る。 | slot=brl fits=gul stl=16 mov=11 rel=14 noi=14 2x1 kg=.49
    brl_dw_wsp1 | ワスプの針先銃身 | 針先 | dp_brl.0 #b08a4a #b8693f *tri | 1600 | 1 | 細く絞った穴で粒がそろう。煤もよくそろって詰まる。 | slot=brl fits=wsp acc=14 rel=-7 kg=.15
    brl_dw_wsp2 | ワスプの花畑銃身 | 花畑 | dp_brl.3 #6e6a52 #c7a76a *tri | 2300 | 2 | 花から花へ移る足どりのための短い筒。畑の外へは飛ばない。 | slot=brl fits=wsp mov=19 rng=-8 kg=.096
    brl_dw_wsp3 | ワスプの鉄蓋銃身 | 鉄蓋 | dp_brl.1 #a07a4c #8b9493 *tri | 2200 | 2 | 煮炊きの蓋を輪切りにして巻いた。よく冷え、よく重い。 | slot=brl fits=wsp rec=-8 stl=10 han=-7 kg=.12
    brl_dw_wsp4 | ワスプの細道銃身 | 細道 | dp_brl.2 #3f5f6d #5f6868 *tri | 5800 | 3 | 軽くて長い道具のような筒。遠くへ向けやすいが、揺れが残る。 | slot=brl fits=wsp rng=11 han=16 stl=-8 2x1 kg=.49
    brl_dw_wsp5 | ワスプの熱冷まし銃身 | 熱冷し | dp_brl.4 #7a5233 #bf9343 *tri | 4000 | 3 | ひだの付いた筒が熱を逃がす。連射が止まらず、音も止まらない。 | slot=brl fits=wsp rel=15 rpm=4 noi=10 kg=.1
    brl_dw_wsp6 | ワスプの働き蜂銃身 | 働き蜂 | dp_brl.5 #3c4643 #d8d0ba *tri | 13600 | 4 | 一日じゅう飛び回る人の道具。腕が疲れても、先は落ちない。 | slot=brl fits=wsp mov=16 stl=15 rng=-8 kg=.12
    brl_dw_wsp7 | ワスプの蜜色銃身 | 蜜色 | dp_brl.6 #c98a3a #9fb7b2 *tri | 52600 | 5 | 琥珀の色の焼きが入る。弾が一列に並び、弾倉を替える手が触れると熱い。 | slot=brl fits=wsp rec=-16 acc=18 rld=-9 2x1 kg=.62
    brl_dw_trn1 | ウミツバメの羽づくろい銃身 | 羽繕い | dp_brl.3 #4f4757 #b8693f *bird | 720 | 1 | 古い消音筒を洗い直した。羽のように軽く戻るが、先は少しずれる。 | slot=brl fits=trn stl=13 acc=-6 kg=.12
    brl_dw_trn2 | ウミツバメの凪の銃身 | 凪の筒 | dp_brl.1 #5b3f2c #c7a76a *bird | 1400 | 2 | 布と鉄を交互に重ねて、もう一段静かにした。先が重い。 | slot=brl fits=trn noi=-23 han=-6 kg=.18
    brl_dw_trn3 | ウミツバメの低空銃身 | 低空 | dp_brl.0 #4b4f63 #8b9493 *bird | 2650 | 2 | 海面すれすれを行く鳥の短い筒。沖までは届かない。 | slot=brl fits=trn mov=10 han=10 rng=-7 kg=.095
    brl_dw_trn4 | ウミツバメの沖飛び銃身 | 沖飛び | dp_brl.2 #8a3f2c #5f6868 *bird | 7300 | 3 | 長い筒が力をゆっくり伝える。肩は楽だが、弾倉に手が届きにくい。 | slot=brl fits=trn rng=12 rec=-14 rld=-9 2x1 kg=.56
    brl_dw_trn5 | ウミツバメの砂吐き銃身 | 砂吐き | dp_brl.5 #4a5a4e #d6a63a *bird | 4000 | 3 | 下の穴から砂が抜ける。消した音も、少しそこから抜ける。 | slot=brl fits=trn rel=24 noi=11 kg=.11
    brl_dw_trn6 | ウミツバメの夜渡り銃身 | 夜渡り | dp_brl.4 #70513f #5d8780 *bird | 10900 | 4 | 星だけを頼りに渡る鳥のように、静かにまっすぐ。勢いは控えめだ。 | slot=brl fits=trn noi=-19 acc=15 dmg=-4 2x1 kg=.59
    brl_dw_trn7 | ウミツバメの千里銃身 | 千里 | dp_brl.6 #7d6b3f #3e5d6b *bird | 26000 | 5 | 休まず海を渡るための一本。遠く静かに届き、歩く肩にも障らない。 | slot=brl fits=trn rng=14 noi=-15 mov=12 han=-9 2x1 kg=.57
    brl_dw_tob1 | トビウオのしぶき銃身 | しぶき | dp_brl.1 #a9a08c #30373a *fish | 1050 | 1 | 先を切り落とした短い筒。水しぶきのような火が出る。 | slot=brl fits=tob han=13 noi=8 kg=.094
    brl_dw_tob2 | トビウオの網干し銃身 | 網干し | dp_brl.0 #54606a #8e3f2f *fish | 1400 | 2 | 潮に強い塗りを厚く重ねた。網を干す棒にも使えるほど重い。 | slot=brl fits=tob rel=18 mov=-7 kg=.18
    brl_dw_tob3 | トビウオの一跳び銃身 | 一跳び | dp_brl.2 #6b4a45 #8b9493 *fish | 1600 | 2 | 波から波へ一息で届く軽い筒。手の中でも跳ねる。 | slot=brl fits=tob rng=19 rec=7 2x1 kg=.57
    brl_dw_tob4 | トビウオの甲板銃身 | 甲板 | dp_brl.3 #5f6f4a #5f6868 *fish | 5100 | 3 | 揺れる板の上で使い込んだ形。足元が動いても、狙いは残る。 | slot=brl fits=tob mov=10 stl=15 rld=-8 kg=.13
    brl_dw_tob5 | トビウオの舟歌銃身 | 舟歌 | dp_brl.4 #39464f #d6a63a *fish | 10600 | 3 | 櫂の拍子のように同じ跳ねを返す。拍子を覚えれば当たる。 | slot=brl fits=tob acc=12 rec=-14 han=-9 2x1 kg=.7
    brl_dw_tob6 | トビウオの潮走り銃身 | 潮走り | dp_brl.5 #59634a #5d8780 *fish | 10900 | 4 | 速い潮のように弾を送る。細かい狙いは、流れの中に置いていく。 | slot=brl fits=tob rpm=6 rel=22 acc=-8 kg=.15
    brl_dw_tob7 | トビウオの銀鱗銃身 | 銀鱗 | dp_brl.6 #a8b6ba #3e5d6b *fish | 26200 | 5 | うろこ模様の軽い鋼。起こすのも当てるのも速いが、立ち止まって使う。 | slot=brl fits=tob han=15 rng=12 stl=13 mov=-10 2x1 kg=.66
    brl_dw_mul1 | ミュールの荷鞍銃身 | 荷鞍 | dp_brl.1 #2f3d48 #30373a *key | 720 | 1 | 幅の広い台で支えた重い筒。撃ったあと、荷が落ちつくのを待たなくてよい。 | slot=brl fits=mul stl=12 mov=-6 2x1 kg=.56
    brl_dw_mul2 | ミュールの畑道銃身 | 畑道 | dp_brl.0 #8d6a45 #8e3f2f *key | 1500 | 2 | 畑の道を歩きやすい短さ。撃てば粒も道いっぱいに広がる。 | slot=brl fits=mul mov=8 han=10 acc=-7 2x1 kg=.55
    brl_dw_mul3 | ミュールの藁束銃身 | 藁束 | dp_brl.2 #8a8470 #bf9343 *key | 1600 | 2 | 藁のくずが入っても回る緩い作り。近くで使うと決めた人向け。 | slot=brl fits=mul rel=19 rng=-8 2x1 kg=.6
    brl_dw_mul4 | ミュールの関所銃身 | 関所 | dp_brl.3 #b08a4a #d8d0ba *key | 9900 | 3 | 通りの端まで見張る長い筒。狭い門では自分がつかえる。 | slot=brl fits=mul rng=13 acc=13 han=-7 3x1 kg=1.15
    brl_dw_mul5 | ミュールの鐘撞き銃身 | 鐘撞き | dp_brl.5 #6e6a52 #9fb7b2 *key | 4300 | 3 | 厚い根元で強い弾を受ける。腹に響く一発のあと、長い間がいる。 | slot=brl fits=mul dmg=5 rec=-12 rpm=-5 2x1 kg=.52
    brl_dw_mul6 | ミュールの雪道銃身 | 雪道 | dp_brl.4 #a07a4c #b8693f *key | 19000 | 4 | 凍った道で鍛えた二重の筒。足を滑らせても、銃は滑らない。 | slot=brl fits=mul rec=-14 rel=18 rng=-8 2x1 kg=.59
    brl_dw_mul7 | ミュールの霜降り銃身 | 霜降り | dp_brl.6 #8f9ca0 #e4ddcc *key | 43200 | 5 | 鋼の肌に白い霜の模様。散弾が一握りのまま、畑の向こうへ飛ぶ。 | slot=brl fits=mul acc=12 stl=15 rng=12 mov=-9 3x1 kg=1.32
    brl_dw_cor1 | ウミウの橋の下銃身 | 橋の下 | dp_brl.0 #7a5233 #30373a *crane | 1500 | 1 | 橋の下で響きわたる短い筒。水辺を歩く人の手に合う。 | slot=brl fits=cor mov=14 noi=9 2x1 kg=.51
    brl_dw_cor2 | ウミウの杭打ち銃身 | 杭打ち | dp_brl.1 #3c4643 #8e3f2f *crane | 3950 | 2 | 杭のように太く重い。速い引き金でも、先が空へ逃げない。 | slot=brl fits=cor rec=-19 han=-7 2x1 kg=.63
    brl_dw_cor3 | ウミウの木漏れ日銃身 | 木漏日 | dp_brl.3 #2f4a4c #bf9343 *crane | 3000 | 2 | 穴だらけの軽い覆い。粒はそろうが、枯れ葉も入る。 | slot=brl fits=cor han=9 acc=10 rel=-7 2x1 kg=.56
    brl_dw_cor4 | ウミウの川幅銃身 | 川幅 | dp_brl.2 #4f4757 #d8d0ba *crane | 4150 | 3 | 川の向こう岸へ届かせる長さ。岸を歩くには長すぎる。 | slot=brl fits=cor rng=28 mov=-5 stl=-6 3x1 kg=1.24
    brl_dw_cor5 | ウミウの煙突銃身 | 煙突 | dp_brl.4 #5b3f2c #9fb7b2 *crane | 4000 | 3 | 熱も煙も上へ逃がす太い筒。勢いよく回るほど、粒は散る。 | slot=brl fits=cor rel=17 rpm=5 acc=-8 2x1 kg=.63
    brl_dw_cor6 | ウミウの荒瀬銃身 | 荒瀬 | dp_brl.5 #4b4f63 #b8693f *crane | 26000 | 4 | 早瀬の岩のように、撃つたび同じ所へ帰る。うるさい水音も一緒だ。 | slot=brl fits=cor stl=15 rec=-17 noi=11 2x1 kg=.5
    brl_dw_cor7 | ウミウの黒羽銃身 | 黒羽 | dp_brl.6 #22303d #5b7d93 *crane | 26000 | 5 | 青く光る黒の焼き。濡れても汚れてもそろって飛ぶが、軽いぶん肩に来る。 | slot=brl fits=cor rng=14 rel=9 acc=14 rec=10 2x1 kg=.55
    brl_dw_kes1 | ケストレルの麦畑銃身 | 麦畑 | dp_brl.0 #4a5a4e #8b9493 *sun | 950 | 1 | 案山子の足を輪にして巻いた。重い先が、撃つあいだ穂のように揺れない。 | slot=brl fits=kes stl=13 han=-6 2x1 kg=.7
    brl_dw_kes2 | ケストレルの雨どい銃身 | 雨どい | dp_brl.1 #70513f #5f6868 *sun | 2950 | 2 | 溝を伝って水も砂も落ちる。溝を伝って音も広がる。 | slot=brl fits=kes rel=20 noi=8 2x1 kg=.5
    brl_dw_kes3 | ケストレルの一人旅銃身 | 一人旅 | dp_brl.3 #7d6b3f #d6a63a *sun | 1850 | 2 | 長い道のために細く削った。歩くにはよいが、肩にはつれない。 | slot=brl fits=kes mov=18 rec=7 2x1 kg=.52
    brl_dw_kes4 | ケストレルの鐘楼銃身 | 鐘楼 | dp_brl.2 #a9a08c #5d8780 *sun | 4900 | 3 | 鐘楼から街道を見張るための長い筒。下へ降りると持てあます。 | slot=brl fits=kes rng=13 acc=10 mov=-7 3x1 kg=1.16
    brl_dw_kes5 | ケストレルの静止銃身 | 静止 | dp_brl.5 #54606a #3e5d6b *sun | 4000 | 3 | 太い先が音と跳ねを一緒に飲む。遠くの相手には、少し力が足りない。 | slot=brl fits=kes rec=-12 noi=-14 rng=-7 2x1 kg=.53
    brl_dw_kes6 | ケストレルの追い風銃身 | 追い風 | dp_brl.4 #6b4a45 #b8693f *sun | 10900 | 4 | 余った力で遊底を早く戻す。連射は風に乗り、狙いも少し流される。 | slot=brl fits=kes rpm=6 han=22 acc=-7 2x1 kg=.53
    brl_dw_kes7 | ケストレルの天気輪銃身 | 天気輪 | dp_brl.6 #5f6f4a #c7a76a *sun | 46800 | 5 | 七つの輪が撃つたびに震えを打ち消す。輪に手が当たり、弾倉は替えにくい。 | slot=brl fits=kes rng=11 stl=18 mov=12 rld=-10 3x1 kg=.9
    brl_dw_kum1 | クマタカの炭焼き銃身 | 炭焼き | dp_brl.1 #2a2e2f #8b9493 *maple | 860 | 1 | 炭焼き小屋で黒く焼いた。錆びず、詰まらず、ねらいは大まか。 | slot=brl fits=kum rel=13 acc=-5 2x1 kg=.63
    brl_dw_kum2 | クマタカの沢登り銃身 | 沢登り | dp_brl.0 #59634a #5f6868 *maple | 1700 | 2 | 片手が空くように短く詰めた。岩をつかみながら構えられる。 | slot=brl fits=kum han=18 stl=-7 2x1 kg=.56
    brl_dw_kum3 | クマタカの樹氷銃身 | 樹氷 | dp_brl.2 #93867a #d6a63a *maple | 2500 | 2 | 氷をまとった枝のように重い。撃っても枝先はほとんど動かない。 | slot=brl fits=kum rec=-18 mov=-8 3x1 kg=1.51
    brl_dw_kum4 | クマタカの獣道銃身 | 獣道 | dp_brl.3 #2f3d48 #5d8780 *maple | 6300 | 3 | やぶを抜けても引っかからない細い形。見える範囲が仕事場だ。 | slot=brl fits=kum mov=9 rel=18 rng=-8 2x1 kg=.53
    brl_dw_kum5 | クマタカの鷹見銃身 | 鷹見 | dp_brl.4 #8d6a45 #3e5d6b *maple | 8400 | 3 | 谷の上を行く影まで届かせる。持ち上げるあいだに影は動く。 | slot=brl fits=kum rng=13 acc=13 han=-8 3x1 kg=1.08
    brl_dw_kum6 | クマタカの山彦銃身 | 山彦 | dp_brl.5 #8a8470 #30373a *maple | 25600 | 4 | 撃った音が二度返ってくる太い筒。銃のほうは一度で元へ戻る。 | slot=brl fits=kum stl=17 rec=-16 noi=13 2x1 kg=.55
    brl_dw_kum7 | クマタカの雲海銃身 | 雲海 | dp_brl.6 #b08a4a #8e3f2f *maple | 54600 | 5 | 雲の上の工房で打たれた。ゆっくり撃てば、雲に沈む石のように当たる。 | slot=brl fits=kum acc=14 rel=11 rec=-13 rpm=-6 2x1 kg=.63
    brl_dw_vul1 | ヴァルチャーの枯れ谷銃身 | 枯れ谷 | dp_brl.3 #6e6a52 #bf9343 *eye | 1500 | 1 | 乾いた谷を歩く軽い筒。一発で谷じゅうに居場所が知れる。 | slot=brl fits=vul mov=13 noi=7 2x1 kg=.46
    brl_dw_vul2 | ヴァルチャーの屋根裏銃身 | 屋根裏 | dp_brl.1 #a07a4c #d8d0ba *eye | 1700 | 2 | 屋根裏から通りを見るために切り詰めた。遠い獲物はあきらめる。 | slot=brl fits=vul han=18 rng=-7 2x1 kg=.54
    brl_dw_vul3 | ヴァルチャーの断崖銃身 | 断崖 | dp_brl.0 #3f5f6d #9fb7b2 *eye | 4400 | 2 | 崖の縁に置いて使う太い一本。手で持ち上げるようにはできていない。 | slot=brl fits=vul acc=20 han=-6 3x1 kg=1.43
    brl_dw_vul4 | ヴァルチャーの岩塩銃身 | 岩塩 | dp_brl.5 #7a5233 #5d8780 *eye | 4700 | 3 | 岩塩の層で二年寝かせたという鋼。湿気を知らず、狙いの戻りも早い。 | slot=brl fits=vul rel=12 stl=14 rng=-8 2x1 kg=.53
    brl_dw_vul5 | ヴァルチャーの長影銃身 | 長影 | dp_brl.2 #3c4643 #3e5d6b *eye | 6300 | 3 | 夕方の影ほど長い。強い弾を押し出しきって、肩には少ししか返さない。 | slot=brl fits=vul rng=11 rec=-14 stl=-9 3x1 kg=1.26
    brl_dw_vul6 | ヴァルチャーの逆落とし銃身 | 逆落し | dp_brl.4 #2f4a4c #30373a *eye | 10900 | 4 | 上から一気に落ちる鳥の一撃。強く軽いが、汚れには気が短い。 | slot=brl fits=vul dmg=5 han=20 rel=-9 2x1 kg=.5
    brl_dw_vul7 | ヴァルチャーの天蓋銃身 | 天蓋 | dp_brl.6 #4f4757 #8e3f2f *eye | 26000 | 5 | 太い覆いが音と火を包む。雲の上から、狙った一点にだけ落ちてくる。 | slot=brl fits=vul acc=15 rng=13 noi=-14 mov=-11 3x1 kg=1.49
    brl_dw_yad1 | ヤドカリの仮住まい銃身 | 仮住い | dp_brl.2 #5b3f2c #bf9343 *hex | 1400 | 1 | ありあわせの管で作った間に合わせ。重いだけあって跳ねない。 | slot=brl fits=yad rec=-13 acc=-5 kg=.15
    brl_dw_yad2 | ヤドカリの砂穴銃身 | 砂穴 | dp_brl.1 #4b4f63 #d8d0ba *hex | 1800 | 2 | 砂に半分埋もれても通る穴。ついでに砂の重さも持ち歩く。 | slot=brl fits=yad rel=19 han=-7 kg=.13
    brl_dw_yad3 | ヤドカリの角曲がり銃身 | 角曲り | dp_brl.0 #8a3f2c #9fb7b2 *hex | 1750 | 2 | 狭い階段の折り返しで引っかからない短さ。跳ねる場所も狭い。 | slot=brl fits=yad han=10 mov=9 rec=7 kg=.13
    brl_dw_yad4 | ヤドカリの殻替え銃身 | 殻替え | dp_brl.3 #4a5a4e #b8693f *hex | 5200 | 3 | 一回り大きな殻に替えた長い筒。弾倉に回す手が、殻に当たる。 | slot=brl fits=yad rng=14 stl=12 rld=-8 2x1 kg=.57
    brl_dw_yad5 | ヤドカリの磯笛銃身 | 磯笛 | dp_brl.4 #70513f #c7a76a *hex | 7200 | 3 | 海女の息のように短く強く吹く。よくそろって、よく聞こえる。 | slot=brl fits=yad rpm=6 acc=14 noi=11 kg=.15
    brl_dw_yad6 | ヤドカリの宿替え銃身 | 宿替え | dp_brl.5 #7d6b3f #8b9493 *hex | 12000 | 4 | 荷をまとめて次の浜へ。遠くへ届くまま歩けるが、腰を据える気はない。 | slot=brl fits=yad mov=15 rng=16 stl=-9 2x1 kg=.41
    brl_dw_yad7 | ヤドカリの月の殻銃身 | 月の殻 | dp_brl.6 #dcd6c4 #5f6868 *hex | 54600 | 5 | 白い陶材で包んだ短い筒。近くの相手に限れば、光より早く決まる。 | slot=brl fits=yad han=15 rec=-10 acc=13 rng=-9 kg=.11
    brl_dw_she1 | ミズナギの桶屋の銃身 | 桶屋 | dp_brl.3 #54606a #d6a63a *anchor | 1250 | 1 | 桶の輪を三つ締めた。跳ねは収まるが、輪の下に錆が出る。 | slot=brl fits=she rec=-12 rel=-6 2x1 kg=.54
    brl_dw_she2 | ミズナギの千鳥足銃身 | 千鳥足 | dp_brl.0 #6b4a45 #d8d0ba *anchor | 1800 | 2 | 揺れる船で使うと、かえってまっすぐ歩ける。陸では少しずれる。 | slot=brl fits=she mov=18 acc=-7 2x1 kg=.51
    brl_dw_she3 | ミズナギの潮騒銃身 | 潮騒 | dp_brl.1 #5f6f4a #9fb7b2 *anchor | 2900 | 2 | 太い先が重りになって早く戻る。波の音には勝てる大きさで鳴る。 | slot=brl fits=she stl=20 noi=9 2x1 kg=.54
    brl_dw_she4 | ミズナギの灯台道銃身 | 灯台道 | dp_brl.2 #39464f #b8693f *anchor | 8000 | 3 | 灯台まで続く一本道を見通す。角を曲がるには長すぎる。 | slot=brl fits=she acc=11 rng=14 han=-7 3x1 kg=1.43
    brl_dw_she5 | ミズナギの霜夜銃身 | 霜夜 | dp_brl.4 #59634a #c7a76a *anchor | 4000 | 3 | 凍る夜に油なしで動く。寒さと同じで、静かにゆっくり効く。 | slot=brl fits=she rel=12 noi=-19 rpm=-5 2x1 kg=.56
    brl_dw_she6 | ミズナギの引き波銃身 | 引き波 | dp_brl.5 #93867a #8b9493 *anchor | 24000 | 4 | 反動を前へ引いて打ち消す。手元は軽いが、沖までの力は残らない。 | slot=brl fits=she rec=-15 han=18 rng=-8 2x1 kg=.41
    brl_dw_she7 | ミズナギの白波銃身 | 白波 | dp_brl.6 #3f5f6d #e4ddcc *anchor | 32800 | 5 | 白い筋を彫った競技の一本。二発が一つの穴に入ると、係が困った顔をする。 | slot=brl fits=she acc=14 stl=14 rpm=6 mov=-10 3x1 kg=1.32
    brl_dw_her1 | ヘロンの井戸掘り銃身 | 井戸掘 | dp_brl.1 #8d6a45 #d6a63a *moon | 830 | 1 | 井戸の管を削り直した。水にも泥にも強いが、とにかく重い。 | slot=brl fits=her rel=13 mov=-6 3x1 kg=1.56
    brl_dw_her2 | ヘロンの片足立ち銃身 | 片足 | dp_brl.0 #8a8470 #5d8780 *moon | 1550 | 2 | 重い銃を少しでも軽く。長く構えていられるが、撃てばよろける。 | slot=brl fits=her han=19 rec=7 2x1 kg=.44
    brl_dw_her3 | ヘロンの浅瀬銃身 | 浅瀬 | dp_brl.2 #b08a4a #3e5d6b *moon | 2200 | 2 | 水に立つ杭のように揺れが消える。急いで撃つ人の銃ではない。 | slot=brl fits=her stl=19 rpm=-4 3x1 kg=1.29
    brl_dw_her4 | ヘロンの川霧見銃身 | 川霧見 | dp_brl.3 #6e6a52 #30373a *moon | 4000 | 3 | 先に布の房を巻き、遠くへ小さな音で送る。房が枝にからむ。 | slot=brl fits=her rng=13 noi=-16 han=-8 3x1 kg=1.33
    brl_dw_her5 | ヘロンの鉄橋銃身 | 鉄橋 | dp_brl.5 #a07a4c #8e3f2f *moon | 6300 | 3 | 鉄橋を渡る列車のような一発。太い根元が、肩への分を引き受ける。 | slot=brl fits=her rec=-14 dmg=4 noi=10 2x1 kg=.61
    brl_dw_her6 | ヘロンの魚影銃身 | 魚影 | dp_brl.4 #3f5f6d #bf9343 *moon | 26000 | 4 | 水の上から魚の影を追う細い筒。歩いて追えるが、泥は苦手だ。 | slot=brl fits=her acc=13 mov=19 rel=-9 3x1 kg=1.1
    brl_dw_her7 | ヘロンの彼方銃身 | 彼方 | dp_brl.6 #7a5233 #5f6868 *moon | 27000 | 5 | 谷を二つ越えて届くと書かれた箱に入っていた。嘘ではなかった。 | slot=brl fits=her rng=14 acc=11 stl=12 han=-11 3x1 kg=1.52
    brl_dw_owl1 | フクロウの薪割り銃身 | 薪割り | dp_brl.0 #3c4643 #d6a63a *star | 980 | 1 | 薪の台にされていた太い筒。叩かれ慣れて、反動に動じない。 | slot=brl fits=owl rec=-12 acc=-6 2x1 kg=.53
    brl_dw_owl2 | フクロウの土間銃身 | 土間 | dp_brl.1 #2f4a4c #5d8780 *star | 1900 | 2 | 土間に立てかけてすぐ使う短い筒。庭先の仕事なら十分だ。 | slot=brl fits=owl rel=11 han=8 rng=-7 2x1 kg=.55
    brl_dw_owl3 | フクロウの落ち葉銃身 | 落ち葉 | dp_brl.3 #4f4757 #3e5d6b *star | 1400 | 2 | 落ち葉を踏む音ほどに抑えた先。撃つたびに先が少し泳ぐ。 | slot=brl fits=owl noi=-24 stl=-7 2x1 kg=.64
    brl_dw_owl4 | フクロウの宵待ち銃身 | 宵待ち | dp_brl.2 #5b3f2c #30373a *star | 5300 | 3 | 日が沈むのを待って据える。動かなければ、木の節まで狙える。 | slot=brl fits=owl acc=13 stl=11 mov=-8 3x1 kg=1.1
    brl_dw_owl5 | フクロウの森番銃身 | 森番 | dp_brl.5 #4b4f63 #8e3f2f *star | 4000 | 3 | 一日に二十キロ歩く森番の特注。薄いので、撃った肩には痣が残る。 | slot=brl fits=owl mov=13 rng=10 rec=7 2x1 kg=.41
    brl_dw_owl6 | フクロウの遠音銃身 | 遠音 | dp_brl.4 #8a3f2c #bf9343 *star | 25600 | 4 | 息の長い厚い薬室。まっすぐ遠くへ届き、音だけが山の向こうへ先に着く。 | slot=brl fits=owl rng=19 acc=13 noi=11 3x1 kg=1.15
    brl_dw_owl7 | フクロウの月影銃身 | 月影 | dp_brl.6 #26292c #8b9493 *star | 10900 | 4 | 磨き上げた黒い鋼。光らず、詰まらず、外れず、そして重い。 | slot=brl fits=owl acc=8 rel=12 noi=-13 han=-9 3x1 kg=1.32
    brl_dw_orc1 | シャチの鯨骨銃身 | 鯨骨 | dp_brl.1 #dcd6c4 #9fb7b2 *ring | 970 | 1 | 骨のように白く塗った太い筒。波を割るように、先が戻ってくる。 | slot=brl fits=orc stl=12 han=-5 3x1 kg=1.48
    brl_dw_orc2 | シャチの小舟銃身 | 小舟 | dp_brl.0 #7d6b3f #b8693f *ring | 3050 | 2 | 小舟にも積める長さまで詰めた。大きな弾の音は小舟に余る。 | slot=brl fits=orc mov=18 noi=9 3x1 kg=1.08
    brl_dw_orc3 | シャチの重り石銃身 | 重り石 | dp_brl.3 #a9a08c #c7a76a *ring | 2350 | 2 | 網の重り石を先に吊るした。据えて撃つなら肩がずいぶん楽になる。 | slot=brl fits=orc rec=-20 han=-4 mov=-7 3x1 kg=1.25
    brl_dw_orc4 | シャチの氷割り銃身 | 氷割り | dp_brl.2 #54606a #8b9493 *ring | 4000 | 3 | 厚い氷に穴をあけるための強い筒。穴の場所は、氷に聞く。 | slot=brl fits=orc dmg=5 rng=13 acc=-7 3x1 kg=1.07
    brl_dw_orc5 | シャチの海霧銃身 | 海霧 | dp_brl.5 #6b4a45 #8e3f2f *ring | 4000 | 3 | 三重の覆いで音と火を沈めた。沈めたぶん、弾の足も短くなる。 | slot=brl fits=orc noi=-14 rec=-12 rng=-8 3x1 kg=1.22
    brl_dw_orc6 | シャチの黒潮銃身 | 黒潮 | dp_brl.4 #22303d #5d8780 *ring | 16800 | 4 | 南の海で鍛えた太い一本。遠くまで同じ速さで流れ、薬室には手が届きにくい。 | slot=brl fits=orc rng=11 rel=13 acc=8 rld=-8 3x1 kg=.97
    brl_dw_orc7 | シャチの鳴かぬ鯨銃身 | 無音鯨 | dp_brl.6 #39464f #d8d0ba *ring | 26000 | 5 | 大きな体で音を立てない。歩いて近づけるが、一撃の重さは少し譲る。 | slot=brl fits=orc noi=-20 acc=12 mov=10 dmg=-5 3x1 kg=1.04
    brl_dw_wal1 | セイウチの流木銃身 | 流木 | dp_brl.0 #59634a #9fb7b2 *snow | 1200 | 1 | 流木のように軽くなるまで削った。歩くには楽で、撃つと泳ぐ。 | slot=brl fits=wal mov=14 stl=-7 2x1 kg=.48
    brl_dw_wal2 | セイウチの岩棚銃身 | 岩棚 | dp_brl.1 #93867a #b8693f *snow | 3350 | 2 | 岩棚に据えて動かさない人の太い筒。引きっぱなしでも浮かない。 | slot=brl fits=wal rec=-18 han=-7 3x1 kg=1.19
    brl_dw_wal3 | セイウチの蒸気銃身 | 蒸気 | dp_brl.3 #2f3d48 #c7a76a *snow | 1600 | 2 | 湯気を吐くほど回り、煤も吹き飛ぶ。遠くの人まで数を数えられる音がする。 | slot=brl fits=wal rpm=5 rel=8 noi=9 2x1 kg=.52
    brl_dw_wal4 | セイウチの吹雪銃身 | 吹雪 | dp_brl.2 #b9c6c8 #8b9493 *snow | 4350 | 3 | 吹雪の中でも止まらない長い筒。運ぶ人のほうが先に止まる。 | slot=brl fits=wal rel=11 rng=14 mov=-7 3x1 kg=1.22
    brl_dw_wal5 | セイウチの海獣銃身 | 海獣 | dp_brl.5 #8a8470 #5f6868 *snow | 4000 | 3 | 大きな体のわりに、向きを変えるのが速い。細かい狙いは気にしない。 | slot=brl fits=wal stl=14 han=11 acc=-8 2x1 kg=.46
    brl_dw_wal6 | セイウチの碇綱銃身 | 碇綱 | dp_brl.4 #b08a4a #d6a63a *snow | 25000 | 4 | 太い綱を巻いた筒が震えを吸う。熱い綱のそばで弾帯を替えるのは慣れがいる。 | slot=brl fits=wal rec=-15 acc=15 rld=-9 3x1 kg=1.12
    brl_dw_wal7 | セイウチの氷山銃身 | 氷山 | dp_brl.6 #6e6a52 #5d8780 *snow | 26000 | 5 | 見えている先は一部だけ。中の水が熱を奪い、百発のあとも冷たい。 | slot=brl fits=wal stl=11 rel=14 rec=-13 mov=-11 3x1 kg=1.4
    brl_dw_mam1 | マンモスの凍み豆腐銃身 | 凍み筒 | dp_brl.1 #a07a4c #3e5d6b *mount | 620 | 1 | 凍らせては溶かして鍛えた鋼。寒さには強いが、肩にはこたえる。 | slot=brl fits=mam rel=12 rec=6 2x1 kg=.57
    brl_dw_mam2 | マンモスの小走り銃身 | 小走り | dp_brl.0 #3f5f6d #30373a *mount | 2250 | 2 | 大きな銃で小走りをしたい人の短い筒。見える相手だけを撃つ。 | slot=brl fits=mam han=11 mov=8 rng=-7 2x1 kg=.45
    brl_dw_mam3 | マンモスの牙磨き銃身 | 牙磨き | dp_brl.2 #7a5233 #c7a76a *mount | 4400 | 2 | 牙のように磨いた滑らかな穴。一発ずつ味わう速さになる。 | slot=brl fits=mam acc=19 rpm=-4 3x1 kg=1.06
    brl_dw_mam4 | マンモスの長毛銃身 | 長毛 | dp_brl.3 #3c4643 #8b9493 *mount | 6100 | 3 | 毛のような鋼の糸で包み、音を毛の奥に隠す。暑い日は重く感じる。 | slot=brl fits=mam noi=-16 rec=-14 han=-8 3x1 kg=1.38
    brl_dw_mam5 | マンモスの踏み跡銃身 | 踏み跡 | dp_brl.5 #a9b6b8 #5f6868 *mount | 5500 | 3 | 雪に残る足跡のように間がそろう。粉雪が入ると少しむせる。 | slot=brl fits=mam stl=12 mov=13 rel=-8 2x1 kg=.48
    brl_dw_mam6 | マンモスの大河銃身 | 大河 | dp_brl.4 #4f4757 #d6a63a *mount | 10900 | 4 | 向こう岸まで弾の川を渡す。長い筒が邪魔で、替えの帯は寝て差す。 | slot=brl fits=mam rng=18 stl=14 rld=-10 3x1 kg=.93
    brl_dw_mam7 | マンモスの焚き火銃身 | 焚き火 | dp_brl.6 #5b3f2c #5d8780 *mount | 13200 | 4 | 凍える夜を越すための熱い筒。回るほど調子が出て、にぎやかに歩く。 | slot=brl fits=mam rpm=6 mov=10 rel=11 noi=12 2x1 kg=.54
    // Muzzles, 13 or 14 for every thread
    mz_dw_s1 | 指ぬきの制退器 | 指ぬき | dp_mz.0 #4b4f63 #3e5d6b *x | 900 | 1 | 裁縫の指ぬきに穴を並べただけの先。軽くて手首は助かるが、的は少し逃げる。 | slot=mz fits=S rec=-6 han=7 acc=-6 kg=.16
    mz_dw_s2 | 酒瓶の口金 | 瓶口金 | dp_mz.1 #8a3f2c #30373a *crab | 1000 | 1 | 瓶の首を切って磨いた小さな口。軽いので抜きやすく、音は瓶より響く。 | slot=mz fits=S han=12 noi=7 kg=.11
    mz_dw_s3 | 提灯屋の火袋 | 火袋 | dp_mz.2 #c9a25a #8e3f2f *note | 2250 | 2 | 竹ひごの骨の形で火を包む。灰がたまっても働くが、先がゆらゆらする。 | slot=mz fits=S rel=15 stl=-6 flash=1 kg=.15
    mz_dw_s4 | 風鈴の重り輪 | 風鈴輪 | dp_mz.3 #70513f #bf9343 *ship | 3150 | 2 | 鳴るたびに澄んだ音がして、狙いが戻る。静かな仕事には向かない。 | slot=mz fits=S stl=22 noi=11 kg=.13
    mz_dw_s5 | 毛糸の消音筒 | 毛糸筒 | dp_can.0 #7d6b3f #d8d0ba *bolt | 4500 | 2 | 編んだ筒で包んだ軽い消音器。歩きやすいが、弾も毛糸に少し捕まる。 | slot=mz fits=S mov=5 dmg=-5 noi=-43 sup=1 2x1 kg=.37
    mz_dw_s6 | 笛職人の三つ穴 | 三つ穴 | dp_mz.4 #a9a08c #9fb7b2 *bars | 10000 | 3 | 上の三つの穴が跳ねを打ち消す。一発ごとに違う音階で鳴る。 | slot=mz fits=S rec=-11 han=16 noi=11 kg=.11
    mz_dw_s7 | 夜釣りの火隠し | 夜釣り | dp_mz.5 #54606a #b8693f *drop | 10400 | 3 | 水面に火を映さないための深い椀。歩いて寄れるが、手首には来る。 | slot=mz fits=S acc=12 mov=11 rec=7 flash=1 kg=.12
    mz_dw_s8 | 茶筒の消音器 | 茶筒 | dp_can.1 #6b4a45 #3e5d6b *check | 8000 | 3 | 蓋までぴたりと合う銅の筒。まっすぐ飛ばすための重さがある。 | slot=mz fits=S acc=7 han=-6 mov=-7 noi=-48 sup=1 2x1 kg=.57
    mz_dw_s9 | 曲芸師の二又 | 二又 | dp_mz.6 #5f6f4a #30373a *arrow | 14400 | 4 | 片手の早撃ちのための先割れ。ほこりの多い小屋では機嫌を損ねる。 | slot=mz fits=S stl=13 han=20 rel=-8 kg=.14
    mz_dw_s10 | 雪洞の消音器 | 雪洞 | dp_can.2 #c6d2d2 #8e3f2f *flower | 26000 | 4 | 雪の部屋の中で話すように音が丸くなる。遠くへは声も弾も届かない。 | slot=mz fits=S rel=9 rng=-10 noi=-56 sup=1 2x1 kg=.46
    mz_dw_s11 | 銀細工の口輪 | 銀口輪 | dp_mz.7 #aab3b1 #8b9493 *tower | 13800 | 4 | 唐草を透かし彫りにした飾り輪。見せるための重さが、効き目にもなる。 | slot=mz fits=S rng=13 stl=17 han=-10 flash=1 kg=.19
    mz_dw_s12 | 耳打ちの消音器 | 耳打ち | dp_can.3 #93867a #d8d0ba *cat | 70000 | 5 | 隣の人にだけ聞こえる声の大きさ。急いで歩く人には向かない長さだ。 | slot=mz fits=S stl=5 acc=8 mov=-12 noi=-63 sup=1 2x1 kg=.54
    mz_dw_s13 | 雷よけの口金 | 雷よけ | dp_mz.0 #2f3d48 #9fb7b2 *band | 70000 | 5 | 大きな音を前へ投げ捨てて、手の中には何も残さない。 | slot=mz fits=S rec=-12 stl=11 acc=13 noi=14 flash=1 kg=.16
    mz_dw_m1 | 荷車の鈴口 | 鈴口 | dp_mz.3 #8d6a45 #b8693f *flame | 1050 | 1 | 荷車の鈴を割って開いた先。どこへ行くにも邪魔にならない。 | slot=mz fits=M mov=10 acc=-6 flash=1 kg=.11
    mz_dw_m2 | 釘箱の制退器 | 釘箱 | dp_mz.0 #8a8470 #c7a76a *heart | 1400 | 1 | 釘の箱の角を切って作った。丈夫で肩は楽でも、隣の人は耳をふさぐ。 | slot=mz fits=M rec=-6 rel=7 noi=7 kg=.15
    mz_dw_m3 | 垣根の三本歯 | 垣根 | dp_mz.4 #b08a4a #8b9493 *gear | 2300 | 2 | 生け垣に突っ込んでも詰まらない歯。先が重いので、向けるのは遅い。 | slot=mz fits=M stl=20 han=-7 kg=.17
    mz_dw_m4 | 炭火の灰かぶせ | 灰被せ | dp_mz.5 #7d7a74 #5f6868 *helm | 2600 | 2 | 灰をかぶせるように火を消す。煤に強いが、弾の足は少し鈍る。 | slot=mz fits=M rel=17 rng=-7 flash=1 kg=.18
    mz_dw_m5 | 布団綿の消音器 | 布団綿 | dp_can.0 #a07a4c #d6a63a *crown | 4500 | 2 | 綿を詰めた太い筒。音も肩も柔らかくなり、先が下がって持ちにくい。 | slot=mz fits=M rec=-5 han=-9 noi=-39 sup=1 2x1 kg=.54
    mz_dw_m6 | 渡り板の先台 | 先台板 | dp_mz.6 #3f5f6d #5d8780 *dot | 4550 | 3 | 平たい先が歩くときの振れを受ける。肩を守る仕事はしない。 | slot=mz fits=M mov=14 rld=12 rec=8 kg=.16
    mz_dw_m7 | 稲妻受けの筒 | 稲妻受 | dp_mz.1 #7a5233 #9fb7b2 *quarter | 11000 | 3 | 太い筒の中で火が折れて消える。一列に当たるが、取り回しは鈍い。 | slot=mz fits=M rec=-13 acc=10 han=-8 flash=1 kg=.17
    mz_dw_m8 | 竹筒の消音器 | 竹筒 | dp_can.1 #a8a052 #6b5a2e *x | 11000 | 3 | 節を抜いた竹に樹脂を引いた。とても軽く、よく乾かさないと割れる。 | slot=mz fits=M han=7 rel=-9 noi=-48 sup=1 2x1 kg=.41
    mz_dw_m9 | 鍛冶屋の火消し壺 | 火消壺 | dp_mz.7 #3a3d3e #8e3f2f *crab | 19700 | 4 | 赤い炭を入れる壺の形。熱にも汚れにも強く、首からぶら下がる。 | slot=mz fits=M rec=-15 rel=18 mov=-8 kg=.21
    mz_dw_m10 | 鳥打ちの長笛 | 長笛 | dp_mz.2 #4f4757 #8b9493 *note | 21200 | 4 | 細い笛の先で弾の姿勢が整う。遠くまで届く音も一緒に付いてくる。 | slot=mz fits=M acc=16 rng=15 noi=12 kg=.13
    mz_dw_m11 | 濡れ砂の消音器 | 濡れ砂 | dp_can.2 #5b3f2c #5f6868 *ship | 26000 | 4 | 湿った砂の層が音を吸う。乾くのを待つので、連射はゆっくりになる。 | slot=mz fits=M rel=9 rpm=-6 noi=-58 sup=1 2x1 kg=.35
    mz_dw_m12 | 影踏みの消音器 | 影踏み | dp_can.3 #4b4f63 #d6a63a *bolt | 70000 | 5 | 影を踏んで歩く遊びの名。近づける人だけが、その静かさを使える。 | slot=mz fits=M mov=7 rec=-4 rng=-10 noi=-61 sup=1 2x1 kg=.3
    mz_dw_m13 | 大時計の制退器 | 大時計 | dp_mz.7 #8a3f2c #5d8780 *bars | 26800 | 5 | 塔の時計と同じ歯で反動を刻んで返す。時計と同じで、埃を嫌う。 | slot=mz fits=M stl=19 rec=-17 rel=-11 kg=.16
    mz_dw_l1 | 井戸ぽんぷの口 | 井戸口 | dp_mz.1 #4a5a4e #3e5d6b *drop | 1000 | 1 | 古い手押しぽんぷの口をねじ込んだ。泥水でも平気だが、とにかく重い。 | slot=mz fits=L rel=14 han=-6 kg=.2
    mz_dw_l2 | 屋台の火おおい | 火覆い | dp_mz.4 #70513f #30373a *check | 1300 | 1 | 屋台の火をよけた薄い板を丸めた。軽いが、先が落ちつかない。 | slot=mz fits=L han=10 stl=-5 flash=1 kg=.14
    mz_dw_l3 | 石切りの横穴 | 横穴 | dp_mz.0 #7d6b3f #8e3f2f *arrow | 1850 | 2 | 両脇へ爆ぜる石切り場の先。守るのは撃つ人の肩だけで、耳と狙いは守らない。 | slot=mz fits=L rec=-19 noi=5 acc=-7 kg=.14
    mz_dw_l4 | 馬具屋の締め金 | 締め金 | dp_mz.6 #a9a08c #bf9343 *flower | 1700 | 2 | 革帯の金具で先を締めた。鞍の上では揺れず、歩くと重い。 | slot=mz fits=L stl=19 mov=-7 kg=.15
    mz_dw_l5 | 炭俵の消音器 | 炭俵 | dp_can.1 #3a3a38 #d8d0ba *tower | 4500 | 2 | 炭の粉が大きな音を食べる。俵のように太くて、持つ所に困る。 | slot=mz fits=L stl=5 han=-7 noi=-39 sup=1 2x1 kg=.47
    mz_dw_l6 | 一里塚の延べ筒 | 延べ筒 | dp_mz.2 #6b4a45 #d6a63a *cat | 6400 | 3 | 一里先の塚を狙うという延べ筒。塚に着くまでに腕が疲れる。 | slot=mz fits=L rng=13 acc=11 han=-7 kg=.16
    mz_dw_l7 | 雪除けの深皿 | 深皿 | dp_mz.5 #5f6f4a #5d8780 *band | 9300 | 3 | 雪も灰も入らない皿の形。皿の縁で、弾の力が少しこぼれる。 | slot=mz fits=L rel=13 mov=11 rng=-7 flash=1 kg=.14
    mz_dw_l8 | 藁ぐるみの消音器 | 藁包み | dp_can.0 #39464f #3e5d6b *flame | 11000 | 3 | 藁で巻いた軽い筒。背負って歩くにはよいが、撃つと藁のようになびく。 | slot=mz fits=L mov=7 stl=-10 noi=-48 sup=1 2x1 kg=.36
    mz_dw_l9 | 牛車の横木 | 横木 | dp_mz.7 #5f6f4a #5d8780 *arrow | 21400 | 4 | 太い横木が力を左右へ逃がす。狭い戸口では、必ず引っかかる。 | slot=mz fits=L rec=-20 stl=12 han=-9 kg=.21
    mz_dw_l10 | 深い森の消音器 | 深い森 | dp_can.3 #4f4757 #30373a *note | 26000 | 4 | 木の多い所ほど静かになる。長い筒を枝にぶつけずに歩ければの話だ。 | slot=mz fits=L acc=4 rng=4 mov=-9 noi=-56 sup=1 2x1 kg=.61
    mz_dw_l11 | 花火師の口輪 | 花火口 | dp_mz.7 #2f3d48 #bf9343 *helm | 26000 | 4 | 火の扱いを知りつくした人の口輪。火も跳ねも消えるが、手入れは毎日。 | slot=mz fits=L han=15 rec=-15 rel=-8 flash=1 kg=.11
    mz_dw_l12 | 鉛色の空の消音器 | 鉛の空 | dp_can.2 #6f7a80 #c4cccb *crown | 70000 | 5 | 低い雲のように、上からかぶさって音を閉じ込める。間を置いて撃つこと。 | slot=mz fits=L rec=-6 rel=7 rpm=-7 noi=-61 sup=1 2x1 kg=.52
    mz_dw_l13 | 風車小屋の制退器 | 風車 | dp_mz.1 #8a8470 #9fb7b2 *dot | 70000 | 5 | 四枚の羽根が煙を切り分ける。回りはしないが、回りそうな音がする。 | slot=mz fits=L rec=-13 rng=10 acc=15 noi=15 kg=.18
    mz_dw_x1 | 樽底の制退器 | 樽底 | dp_mz.0 #b08a4a #b8693f *quarter | 1300 | 1 | 樽の底板に鉄を張った。近くの草がみな倒れるほど、横へ吹く。 | slot=mz fits=X rec=-5 stl=8 noi=8 kg=.14
    mz_dw_x2 | 鍋ぶたの火よけ | 鍋ぶた | dp_mz.5 #70513f #b8693f *check | 860 | 1 | 鍋ぶたを丸めて溶接した。丈夫だが、ふたの合わせ目が少しずれる。 | slot=mz fits=X rel=10 acc=-6 flash=1 kg=.17
    mz_dw_x3 | 船大工の木槌輪 | 木槌輪 | dp_mz.1 #a07a4c #8b9493 *crab | 1950 | 2 | 木槌の輪金をはめて先を重くした。山のような跳ねが、丘ほどになる。 | slot=mz fits=X stl=19 han=-7 kg=.21
    mz_dw_x4 | 塔の避雷針 | 避雷針 | dp_mz.2 #3f5f6d #5f6868 *note | 1800 | 2 | 塔の上から外した細い筒。遠くへ落ちる雷のように、手元にも落ちる。 | slot=mz fits=X rng=20 rec=7 kg=.18
    mz_dw_x5 | 干し草の消音器 | 干し草 | dp_can.0 #7a5233 #bf9343 *ship | 4500 | 2 | 干し草を詰めた大きな筒。大きさのわりに軽く、狙いは草まかせ。 | slot=mz fits=X han=6 acc=-9 noi=-44 sup=1 2x1 kg=.41
    mz_dw_x6 | 水門の四枚歯 | 水門歯 | dp_mz.7 #3c4643 #d8d0ba *bolt | 8000 | 3 | 力を四つに分けて流す歯。次の弾を込めるあいだに、もう静まっている。 | slot=mz fits=X rec=-14 rld=12 mov=-7 kg=.21
    mz_dw_x7 | 夜汽車の火の粉止め | 火粉止 | dp_mz.4 #2f4a4c #9fb7b2 *bars | 7800 | 3 | 煙突の網の形で火の粉を残らず拾う。汽車の声までは消せない。 | slot=mz fits=X acc=10 stl=11 noi=11 flash=1 kg=.15
    mz_dw_x8 | 貯水槽の消音器 | 貯水槽 | dp_can.1 #4f4757 #b8693f *drop | 7800 | 3 | 水の代わりに空気をためる大きな筒。据えて使うなら、とても静かで穏やか。 | slot=mz fits=X rec=-7 han=-6 mov=-7 noi=-48 sup=1 2x1 kg=.42
    mz_dw_x9 | 門柱の矢羽根 | 門柱羽 | dp_mz.6 #5b3f2c #c7a76a *check | 14800 | 4 | 門柱ほどの先に矢羽根の溝。一歩ずつ場所を変える人の味方になる。 | slot=mz fits=X rec=-16 mov=14 rng=-10 kg=.14
    mz_dw_x10 | 展望台の長口 | 展望口 | dp_mz.1 #4b4f63 #8b9493 *arrow | 14400 | 4 | 見晴らし台の望遠鏡に合わせた長さ。眺めがよいほど、よく働く。 | slot=mz fits=X rng=15 stl=19 han=-9 kg=.21
    mz_dw_x11 | 地下道の消音器 | 地下道 | dp_can.2 #8a3f2c #5f6868 *flower | 26000 | 4 | 長い地下道の先で鳴ったように聞こえる。次の列車が来るまで待つこと。 | slot=mz fits=X rel=4 acc=5 rpm=-6 noi=-56 sup=1 2x1 kg=.49
    mz_dw_x12 | 深海の消音器 | 深海 | dp_can.3 #4a5a4e #d6a63a *tower | 70000 | 5 | 大きな音を深い所へ沈める。引き上げるときの重さも、深海なみだ。 | slot=mz fits=X rec=-4 acc=5 rng=4 han=-11 noi=-60 sup=1 2x1 kg=.54
    mz_dw_x13 | 灯台守の風防 | 風防 | dp_mz.7 #70513f #5d8780 *cat | 40600 | 5 | 灯りを守る風防と同じ曲げ方の鋼。火も風も、線を曲げられない。 | slot=mz fits=X stl=11 acc=12 rel=13 mov=-10 flash=1 kg=.22
    mz_dw_g1 | 漏斗の広げ口 | 漏斗 | dp_mz.5 #7d6b3f #3e5d6b *band | 1250 | 1 | 台所の漏斗を切った口。軽くて抜きやすく、粒は近くで用が済む。 | slot=mz fits=G han=15 rng=-6 kg=.15
    mz_dw_g2 | 植木鉢の絞り | 植木鉢 | dp_mz.1 #a9a08c #30373a *flame | 1050 | 1 | 素焼きのように厚い絞り。粒はまとまって遠くまで行くが、先が重くて歩きにくい。 | slot=mz fits=G acc=6 rng=7 mov=-6 kg=.17
    mz_dw_g3 | 熊手の火よけ | 熊手 | dp_mz.4 #54606a #8e3f2f *heart | 1450 | 2 | 落ち葉を集める熊手の形で火を散らす。粒も少し散らす。 | slot=mz fits=G stl=15 acc=-8 flash=1 kg=.16
    mz_dw_g4 | 臼の目の制退器 | 臼の目 | dp_mz.0 #6b4a45 #8b9493 *gear | 2900 | 2 | 臼の目のような溝から横へ抜く。銃口はすぐ戻るが、餅つきより大きな音になる。 | slot=mz fits=G rec=-9 stl=9 noi=9 kg=.19
    mz_dw_g5 | 座布団の消音器 | 座布団 | dp_can.0 #5f6f4a #5f6868 *helm | 4500 | 2 | 綿を重ねた太い筒。肩にもやさしいが、粒の勢いは座布団で止まる。 | slot=mz fits=G rec=-6 rng=-9 noi=-40 sup=1 2x1 kg=.51
    mz_dw_g6 | 鯉のぼりの口輪 | 鯉口輪 | dp_mz.6 #39464f #d6a63a *crown | 3700 | 3 | 風をはらむ丸い口。粒が長く泳ぐが、竿を持つ手は引かれる。 | slot=mz fits=G rng=13 mov=10 rec=7 kg=.13
    mz_dw_g7 | 茶せんの割り先 | 茶せん | dp_mz.2 #59634a #5d8780 *dot | 6300 | 3 | 細かく割れた先で粒をそろえる。汚れは茶のように振って落とす。 | slot=mz fits=G acc=12 rel=13 han=-8 kg=.17
    mz_dw_g8 | 雪室の消音器 | 雪室 | dp_can.1 #c9d4d6 #3e5d6b *quarter | 7400 | 3 | 雪を詰めた部屋のように音が消える。大きすぎて、弾を込める手に当たる。 | slot=mz fits=G stl=7 han=-6 rld=-8 noi=-50 sup=1 2x1 kg=.6
    mz_dw_g9 | 花道の長絞り | 花道 | dp_mz.2 #2f3d48 #30373a *x | 23600 | 4 | 粒が一本の道を進む長い口。道の終わりまで、拍手のような音が続く。 | slot=mz fits=G acc=17 rng=15 noi=13 kg=.17
    mz_dw_g10 | 鬼瓦の四角口 | 鬼瓦 | dp_mz.7 #8d6a45 #8e3f2f *crab | 15500 | 4 | 鬼の口から火と力を吐き捨てる。屋根から下ろしたような重さだ。 | slot=mz fits=G rec=-16 stl=16 mov=-9 kg=.15
    mz_dw_g11 | 苔寺の消音器 | 苔寺 | dp_can.2 #8a8470 #bf9343 *note | 26000 | 4 | 苔の庭のように音を吸う。雨でも平気だが、打つ力も少し丸くなる。 | slot=mz fits=G rel=9 dmg=-5 noi=-57 sup=1 2x1 kg=.36
    mz_dw_g12 | 朝もやの消音器 | 朝もや | dp_can.3 #b08a4a #d8d0ba *ship | 70000 | 5 | 池の上のもやのように短く立って消える。広い池の向こうまでは届かない。 | slot=mz fits=G acc=4 han=4 stl=4 rng=-10 noi=-61 sup=1 2x1 kg=.42
    mz_dw_g13 | 祭り太鼓の制退器 | 祭太鼓 | dp_mz.0 #6e6a52 #9fb7b2 *bolt | 69800 | 5 | 腹に響く音はみな前へ。打ち手は、次の一打のことだけ考えればよい。 | slot=mz fits=G rec=-8 han=15 rel=14 noi=12 flash=1 kg=.16
    mz_dw_g14 | 竹ぼうきの割り口 | 竹箒口 | dp_mz.4 #a07a4c #b8693f *bars | 540 | 1 | 口を割って燃えかすを逃がす。続けて撃てて、続けて散る。 | slot=mz fits=G rpm=6 acc=-5 kg=.14
    x_dw_hatsushimo | 音のない朝「初霜」 | 初霜 | dp_can.4 #5b3f2c #5f6868 *cat | 285000 | 6 | 霜の降りた朝だけ音が消えることに気づいた人が、一生に一つ作った消音器。 | slot=mz fits=M rec=-9 stl=7 mov=7 rng=-10 noi=-67 sup=1 2x1 kg=.37
    // Stocks, 12 for every mount
    stk_dw_a1 | 背負子の木枠床 | 背負子 | dp_stk.0 #3f5f6d #c7a76a *drop | 1400 | 1 | 薪を運んだ背負子の枠を切った。雨ざらしに慣れた丸い肩当てだが、かさばる。 | slot=stk fits=A rec=-8 rel=5 han=-5 2x1 kg=.61
    stk_dw_a2 | 竹馬の細脚床 | 竹馬床 | dp_stk.1 #b79a55 #30373a *check | 770 | 1 | 竹馬の足を一本使った軽い床。急いで構えるにはよいが、撃つと揺れる。 | slot=stk fits=A han=13 stl=-7 2x1 kg=.46
    stk_dw_a3 | 改札口の曲げ床 | 改札床 | dp_stk.2 #3c4643 #8e3f2f *arrow | 2800 | 2 | 改札の柵の管を曲げた。人混みを抜ける形で、肩当ては薄い。 | slot=stk fits=A mov=23 rec=9 2x1 kg=.34
    stk_dw_a4 | 座椅子の頬当て | 座椅子 | dp_stk.3 #2f4a4c #bf9343 *flower | 3350 | 2 | 背もたれの角度で頬が落ちつく。くつろぎすぎて、弾倉に手が遠い。 | slot=stk fits=A acc=18 rld=-7 2x1 kg=.54
    stk_dw_a5 | 虫かごの骨床 | 虫かご | dp_stk.4 #4f4757 #d8d0ba *tower | 1850 | 2 | すき間だらけで泥がたまらない。すき間に枝もよく入る。 | slot=stk fits=A rel=20 mov=-7 2x1 kg=.63
    stk_dw_a6 | 船箪笥の隠し床 | 船箪笥 | dp_stk.5 #5b3f2c #9fb7b2 *cat | 6300 | 3 | 引き出しに予備の弾倉が入る重い木の床。錠前は飾り。 | slot=stk fits=A rec=-13 rld=11 han=-7 2x1 kg=.58
    stk_dw_a7 | 籐椅子の編み床 | 籐編み | dp_stk.6 #4b4f63 #b8693f *band | 6100 | 3 | 編んだ籐がしなって跳ねを返す。水を吸うと、しばらく乾かない。 | slot=stk fits=A stl=13 mov=13 rel=-8 2x1 kg=.37
    stk_dw_a8 | 剣玉師の丸床 | 剣玉床 | dp_stk.7 #8a3f2c #c7a76a *flame | 8800 | 3 | 玉が皿に乗るように肩へ収まる。乗せるまでに、少しこつがいる。 | slot=stk fits=A acc=12 stl=15 han=-8 2x1 kg=.55
    stk_dw_a9 | 人力車の長柄床 | 長柄床 | dp_stk.0 #4a5a4e #8b9493 *heart | 13100 | 4 | 走りながら引く梶棒の曲がり。止まって狙うと、かえって先が遊ぶ。 | slot=stk fits=A mov=16 han=16 acc=-9 2x1 kg=.51
    stk_dw_a10 | 織り姫の機台床 | 機台床 | dp_stk.3 #70513f #5f6868 *gear | 13100 | 4 | 織り機の腰板のように体を受ける。座って使う道具なので、歩くのは不得手。 | slot=stk fits=A acc=11 stl=9 rld=11 mov=-9 2x1 kg=.54
    stk_dw_a11 | 雲梯の空中床 | 雲梯床 | dp_stk.4 #7d6b3f #d6a63a *helm | 26400 | 5 | 二本の梁の間に肩当てが浮く。見た目より強いが、砂場には置かないこと。 | slot=stk fits=A rec=-9 stl=16 han=12 rel=-10 2x1 kg=.39
    stk_dw_a12 | 寄木細工の銃床 | 寄木床 | dp_stk.6 #a9a08c #5d8780 *crown | 24400 | 4 | 十二色の木を組んで跳ねの行き場をなくした。弾倉の口は細工の奥にある。 | slot=stk fits=A rec=-16 acc=15 rld=-10 2x1 kg=.51
    stk_dw_b1 | 炭焼きの煤木床 | 煤木床 | dp_stk.4 #2f2b28 #8b9493 *dot | 680 | 1 | 煤で黒く固まった木の床。虫も水も寄りつかないが、少し反っている。 | slot=stk fits=B rel=13 acc=-6 2x1 kg=.46
    stk_dw_b2 | 杣人の斧柄床 | 斧柄床 | dp_stk.1 #6b4a45 #b8693f *quarter | 510 | 1 | 斧の柄をそのまま継いだ。振り上げるのは得意でも、受け止めるのは苦手。 | slot=stk fits=B han=12 rec=7 2x1 kg=.37
    stk_dw_b3 | 炉端の厚板床 | 炉端床 | dp_stk.0 #5f6f4a #c7a76a *x | 3350 | 2 | 囲炉裏の縁だった厚い板。どっしり受けるが、山道では重い。 | slot=stk fits=B rec=-19 mov=-7 2x1 kg=.63
    stk_dw_b4 | 雪靴の革張り床 | 革張り | dp_stk.5 #6f4631 #8b9493 *crab | 2250 | 2 | 雪靴の底革を張った肩当て。歩いても滑らず二発目が早いが、革は重い。 | slot=stk fits=B stl=10 mov=9 han=-7 2x1 kg=.42
    stk_dw_b5 | 山小屋の鉤床 | 鉤床 | dp_stk.2 #59634a #5f6868 *note | 2750 | 2 | 腕に掛けて歩ける鉤の形。両手が空くが、替えるときに鉤が邪魔をする。 | slot=stk fits=B mov=19 rld=-7 2x1 kg=.46
    stk_dw_b6 | 木地師の挽き床 | 挽き床 | dp_stk.3 #93867a #d6a63a *ship | 7500 | 3 | ろくろで挽いた滑らかな頬当て。濡れた手で触ると染みになる。 | slot=stk fits=B acc=15 stl=10 rel=-8 2x1 kg=.55
    stk_dw_b7 | 熊笹の冬越し床 | 冬越床 | dp_stk.7 #2f3d48 #5d8780 *bolt | 4300 | 3 | 笹の葉で包んで一冬ねかせた木。凍らず割れず、少し膨らんで重い。 | slot=stk fits=B rec=-11 rel=12 han=-8 2x1 kg=.57
    stk_dw_b8 | 山伏の折り頭巾床 | 折頭巾 | dp_stk.6 #8d6a45 #3e5d6b *bars | 4550 | 3 | 小さく折れて背中に付く。岩場を登る人のためで、撃ち合う人のためではない。 | slot=stk fits=B han=11 mov=14 stl=-9 2x1 kg=.5
    stk_dw_b9 | 猟師宿の梁床 | 梁床 | dp_stk.0 #8a8470 #30373a *drop | 23400 | 4 | 百年たった梁から取った硬い木。大きな弾のあとも、宿のように静かだ。 | slot=stk fits=B rec=-15 stl=20 mov=-9 2x1 kg=.53
    stk_dw_b10 | 峠の茶屋の銃床 | 茶屋床 | dp_stk.4 #b08a4a #8e3f2f *check | 20600 | 4 | 弾も茶菓子も入る小引き出し付き。急いで撃つ人には向かない。 | slot=stk fits=B rld=15 acc=17 rpm=-5 2x1 kg=.41
    stk_dw_b11 | 木彫り師の鷹床 | 鷹彫り | dp_stk.3 #6e6a52 #bf9343 *arrow | 61000 | 5 | 羽の一枚ずつが指と頬の位置を教える。見とれて、替えの手が遅れる。 | slot=stk fits=B acc=15 han=14 rec=-10 rld=-9 2x1 kg=.35
    stk_dw_b12 | 吊り橋の鋼床 | 吊橋床 | dp_stk.2 #a07a4c #d8d0ba *flower | 13100 | 4 | 鋼の綱で肩当てを吊った。揺れは橋が受け、狙いも橋のように少し揺れる。 | slot=stk fits=B stl=14 mov=9 rel=11 acc=-9 2x1 kg=.45
    stk_dw_c1 | 漁師の網箱床 | 網箱床 | dp_stk.5 #3f5f6d #9fb7b2 *tower | 690 | 1 | 網をしまう箱に肩紐を付けた。じっと待つ仕事なら、これで足りる。 | slot=stk fits=C stl=13 mov=-7 2x1 kg=.65
    stk_dw_c2 | 水桶の曲げ床 | 水桶床 | dp_stk.4 #7a5233 #5d8780 *cat | 750 | 1 | 桶の側板を曲げて継いだ。水に強いのは当たり前だが、重いのも当たり前。 | slot=stk fits=C rel=12 han=-6 2x1 kg=.68
    stk_dw_c3 | 堤防の石枕 | 石枕 | dp_stk.0 #3c4643 #3e5d6b *band | 2150 | 2 | 石のように重い肩当て。大きな跳ねを、堤防が波を受けるように止める。 | slot=stk fits=C rec=-18 han=-5 mov=-4 2x1 kg=.57
    stk_dw_c4 | 写生台の頬板 | 写生台 | dp_stk.3 #5f6f4a #3e5d6b *x | 4000 | 2 | 遠くを描く人の台から外した板。目の高さは合うが、撃つとずれる。 | slot=stk fits=C acc=19 stl=-7 2x1 kg=.59
    stk_dw_c5 | 竿師の継ぎ床 | 継ぎ床 | dp_stk.1 #4f4757 #8e3f2f *heart | 1700 | 2 | 釣り竿のように三つに分かれる。軽くて持ち歩けるが、肩に響く。 | slot=stk fits=C han=11 mov=8 rec=7 2x1 kg=.35
    stk_dw_c6 | 天文台の回転椅子 | 回転椅子 | dp_stk.7 #5b3f2c #bf9343 *gear | 8400 | 3 | 座ったまま空を追える形。弾倉の下まで台が回り込んでいる。 | slot=stk fits=C acc=12 mov=14 rld=-9 2x1 kg=.35
    stk_dw_c7 | 帆布の空気枕床 | 空気枕 | dp_stk.6 #93867a #bf9343 *ship | 3800 | 3 | 帆布に空気を入れた肩当て。柔らかく受けるので、線は少し甘い。 | slot=stk fits=C rec=-13 stl=11 acc=-9 2x1 kg=.55
    stk_dw_c8 | 測量杭の一本床 | 一本床 | dp_stk.2 #8a3f2c #9fb7b2 *crown | 3800 | 3 | 杭に使う軽い合金の一本。すぐ構えられ、汚れも落ちるが、硬い。 | slot=stk fits=C han=12 rel=14 rec=8 2x1 kg=.45
    stk_dw_c9 | 楽器箱の共鳴床 | 共鳴床 | dp_stk.5 #4a5a4e #b8693f *dot | 25800 | 4 | 弦の箱のように震えを吸い尽くす。鳴りやむまで待ってから、次を撃つ。 | slot=stk fits=C acc=16 rec=-15 rpm=-5 2x1 kg=.59
    stk_dw_c10 | 渡し守の櫂床 | 櫂床 | dp_stk.7 #70513f #c7a76a *quarter | 13200 | 4 | 水をかく櫂の形。川の流れに乗るように、先が戻ってくる。 | slot=stk fits=C stl=18 mov=14 han=-9 2x1 kg=.56
    stk_dw_c11 | 星座盤の精密床 | 星座盤 | dp_stk.3 #7d6b3f #8b9493 *x | 41600 | 5 | 二つの目盛り盤で頬と肩の位置を決める。決めたら、朝まで動かない。 | slot=stk fits=C acc=11 stl=15 rel=15 mov=-10 2x1 kg=.6
    stk_dw_c12 | 鯨組の大肩当て | 大肩当 | dp_stk.0 #a9a08c #5f6868 *crab | 13100 | 4 | 銛の大筒に使った幅広の肩当て。弾を替えながらでも肩から外れない。 | slot=stk fits=C rec=-15 rld=16 acc=-8 2x1 kg=.45
    stk_dw_d1 | 鍬の柄の直し床 | 鍬の柄 | dp_stk.1 #54606a #d6a63a *note | 1100 | 1 | 折れた床を鍬の柄で直した。畑へ行く姿と同じに歩けるが、肩は痛い。 | slot=stk fits=D mov=14 rec=6 2x1 kg=.49
    stk_dw_d2 | 米びつの板床 | 米びつ | dp_stk.0 #6b4a45 #d8d0ba *ship | 1250 | 1 | 米びつの底板を二枚重ねた。頑丈で、弾を込める手が角に当たる。 | slot=stk fits=D rec=-13 rld=-7 2x1 kg=.4
    stk_dw_d3 | 鞠つきの弾み床 | 弾み床 | dp_stk.5 #5f6f4a #9fb7b2 *bolt | 1400 | 2 | 革の鞠を仕込んだ肩当て。弾んで戻るが、戻る所は少し気まぐれ。 | slot=stk fits=D stl=20 acc=-8 2x1 kg=.56
    stk_dw_d4 | 物干しの竿受け | 竿受け | dp_stk.4 #39464f #b8693f *bars | 1650 | 2 | 二又の先が脇に掛かる。抜くのも込めるのも速いが、歩くと引っかかる。 | slot=stk fits=D han=8 rld=11 mov=-7 2x1 kg=.51
    stk_dw_d5 | 弾帯の巻き床 | 弾帯巻 | dp_stk.6 #59634a #c7a76a *drop | 1800 | 2 | 布の弾帯を床に巻いた。次の弾が頬のすぐ横にあり、そのぶん重心が遊ぶ。 | slot=stk fits=D rld=19 stl=-7 2x1 kg=.41
    stk_dw_d6 | 臼杵の厚手床 | 厚手床 | dp_stk.7 #93867a #8b9493 *check | 8600 | 3 | 臼の木で作った厚い床。強い弾を思いきり撃てるが、持ち上げるのも一仕事。 | slot=stk fits=D rec=-14 acc=10 han=-8 2x1 kg=.63
    stk_dw_d7 | 弓師の削り床 | 削り床 | dp_stk.3 #2f3d48 #5f6868 *arrow | 7400 | 3 | 弓のように薄く削って的に沿わせた。乾きすぎる日は、蝋を引くこと。 | slot=stk fits=D acc=11 han=15 rel=-8 2x1 kg=.39
    stk_dw_d8 | 門番の折れ床 | 折れ床 | dp_stk.2 #8d6a45 #d6a63a *flower | 3800 | 3 | 狭い詰所で横へ折れる鉄の床。錆びないが、肩には鉄の味がする。 | slot=stk fits=D han=13 rel=12 rec=8 2x1 kg=.47
    stk_dw_d9 | 獅子頭の銃床 | 獅子頭 | dp_stk.0 #8a3f2c #d6a63a *crown | 21200 | 4 | 祭りの頭と同じ桐で軽く、かんで受けるように跳ねを止める。 | slot=stk fits=D rec=-18 mov=14 acc=-8 2x1 kg=.41
    stk_dw_d10 | 鐘撞き堂の床 | 撞き堂 | dp_stk.5 #b08a4a #3e5d6b *cat | 25800 | 4 | 鐘を突く丸太の端。揺れが一度で収まるが、太くて弾を込めにくい。 | slot=stk fits=D rec=-15 stl=19 rld=-8 2x1 kg=.48
    stk_dw_d11 | 蔵元の琥珀床 | 琥珀床 | dp_stk.6 #c98a3a #30373a *band | 61000 | 5 | 酒樽の古材に琥珀色の樹脂を吸わせた。重い樽ほど、静かに座っている。 | slot=stk fits=D stl=13 rec=-13 acc=14 han=-11 2x1 kg=.63
    stk_dw_d12 | 川漁師の簗床 | 簗床 | dp_stk.4 #a07a4c #8e3f2f *flame | 13100 | 4 | すのこの間に弾を差しておける。流れの中でも歩けるが、反動は水のように抜けてくる。 | slot=stk fits=D mov=20 rld=12 rec=9 2x1 kg=.44
    stk_dw_e1 | 乳母車の押し手床 | 押し手 | dp_stk.2 #3f5f6d #bf9343 *heart | 830 | 1 | 乳母車の取っ手を曲げた細い床。町を歩くには自然な形だが、撃つと少し揺れる。 | slot=stk fits=E mov=6 rld=6 stl=-6 2x1 kg=.39
    stk_dw_e2 | 箒の柄の短床 | 箒の柄 | dp_stk.1 #a07a4c #c7a76a *flower | 1250 | 1 | 箒の柄を二本束ねた。案外よく受けるが、節から割れることがある。 | slot=stk fits=E rec=-13 rel=-7 2x1 kg=.52
    stk_dw_e3 | 岡持ちの箱床 | 岡持ち | dp_stk.6 #3c4643 #d6a63a *helm | 2450 | 2 | 出前の箱のように蓋がすべり、中に弾倉が二つ。銃より箱のほうが重い。 | slot=stk fits=E rld=20 han=-6 2x1 kg=.64
    stk_dw_e4 | 格子窓の床 | 格子床 | dp_stk.4 #2f4a4c #5d8780 *crown | 1750 | 2 | 格子の一ますを肩に当てる。軽くて向こうが見え、跳ねも素通しだ。 | slot=stk fits=E han=20 rec=7 2x1 kg=.45
    stk_dw_e5 | 硯箱の小さな床 | 硯箱 | dp_stk.7 #4f4757 #3e5d6b *dot | 3000 | 2 | 書き物の台のように手元が決まる。歩きながら字を書く人はいない。 | slot=stk fits=E acc=11 stl=9 mov=-7 2x1 kg=.52
    stk_dw_e6 | 屋形船の引き床 | 屋形床 | dp_stk.3 #5b3f2c #30373a *quarter | 3800 | 3 | 低い屋根の下で引き出せる肩当て。引くたびに、弾倉の前を横切る。 | slot=stk fits=E stl=11 han=12 rld=-8 2x1 kg=.5
    stk_dw_e7 | 雨傘の骨床 | 傘骨床 | dp_stk.2 #4b4f63 #8e3f2f *x | 5100 | 3 | 傘の骨を八本束ねた。濡れても歩いても平気で、風の強い連射には弱い。 | slot=stk fits=E mov=15 rel=11 stl=-9 2x1 kg=.34
    stk_dw_e8 | 銭湯の桶床 | 桶床 | dp_stk.0 #2f3d48 #8e3f2f *arrow | 5800 | 3 | 湯にも水にも慣れた桶の木。底の丸い分だけ、狙いがころがる。 | slot=stk fits=E rec=-15 rel=11 acc=-8 2x1 kg=.56
    stk_dw_e9 | 軽業師の半折れ床 | 半折れ | dp_stk.2 #4a5a4e #d8d0ba *note | 14800 | 4 | 宙返りのあいだに開く仕掛け。身軽だが、蝶番の遊びが撃つたびに残る。 | slot=stk fits=E han=19 mov=13 stl=-8 2x1 kg=.35
    stk_dw_e10 | 飴細工の透かし床 | 透かし | dp_stk.7 #8a8470 #d8d0ba *tower | 25800 | 4 | 透き通った樹脂を引き伸ばした床。見事に揺れを止めるが、熱い日は触らない。 | slot=stk fits=E stl=15 acc=20 rel=-9 2x1 kg=.44
    stk_dw_e11 | 町火消しの纏床 | 纏床 | dp_stk.3 #b08a4a #9fb7b2 *cat | 27400 | 5 | 屋根の上で振る大きな印と同じ釣り合い。火の中でも、先が踊らない。 | slot=stk fits=E stl=10 rec=-14 han=16 acc=-11 2x1 kg=.47
    stk_dw_e12 | 糸操りの関節床 | 関節床 | dp_stk.2 #a9a08c #c7a76a *bars | 15200 | 4 | 人形の肘と同じ関節で体に付いてくる。柔らかい肘は、跳ねも通す。 | slot=stk fits=E rld=17 mov=18 rec=9 2x1 kg=.42
    x_dw_kihan | 舵取りの翼「帰帆」 | 帰帆 | dp_stk.8 #4b4f63 #d6a63a *band | 248000 | 6 | 帆柱の折れた船から取った、白く軽い木の翼。肩に当てると追い風が来る。 | slot=stk fits=A han=18 stl=17 rld=13 acc=-8 2x1 kg=.34
    // Inner parts, 11 for every class
    inr_dw_pis1 | 鈴虫の細ばね | 鈴虫 | dp_inr.0 #54606a #8b9493 *drop | 680 | 1 | 鳴く虫のように細く長いばね。弱い弾でも動くが、調子はのんびりだ。 | slot=inr fits=pistol rel=12 rpm=-4 kg=.083
    inr_dw_pis2 | ビー玉の転がり受け | 玉受け | dp_inr.1 #6b4a45 #8e3f2f *check | 660 | 1 | 遊底の下で玉が転がる。速くなるかわりに、手の中も転がる。 | slot=inr fits=pistol rpm=6 stl=-5 kg=.094
    inr_dw_pis3 | 髪結いの薄刃掛け | 薄刃掛 | dp_inr.2 #5f6f4a #bf9343 *arrow | 1550 | 2 | 髪一本の厚みで落ちる引き金の先。速く細かく撃てるが、髪一本でも詰まる。 | slot=inr fits=pistol acc=8 rpm=5 rel=-8 kg=.092
    inr_dw_pis4 | 茶柱の撃針 | 茶柱針 | dp_inr.3 #39464f #d8d0ba *flower | 1900 | 2 | 立つと縁起がよいという細い針。まっすぐ戻るが、重りが前に付く。 | slot=inr fits=pistol stl=19 han=-7 kg=.084
    inr_dw_pis5 | 鼻緒の緩衝革 | 鼻緒革 | dp_inr.4 #59634a #9fb7b2 *tower | 2800 | 2 | 履き物の鼻緒に使う柔らかい革。跳ねは止まり、弾倉の口は少し狭くなる。 | slot=inr fits=pistol rec=-18 rld=-8 kg=.1
    inr_dw_pis6 | 曲芸小屋の早引き金 | 早引金 | dp_inr.5 #93867a #b8693f *cat | 4900 | 3 | 三本の短剣を投げる人が直した引き金。速さが先で、的は後から来る。 | slot=inr fits=pistol rpm=6 han=17 acc=-7 kg=.084
    inr_dw_pis7 | 乾物屋の油いらず | 油いら | dp_inr.6 #2a2e2f #c7a76a *band | 4300 | 3 | 乾いたまま滑る黒い塗り。歩いて砂をかぶっても平気だが、硬く跳ねる。 | slot=inr fits=pistol rel=11 mov=13 rec=7 kg=.074
    inr_dw_pis8 | 時計屋の二段引き金 | 二段引 | dp_inr.7 #8d6a45 #8b9493 *flame | 11200 | 4 | 一段目で世界が止まり、二段目で落ちる。止まっている分だけ間が空く。 | slot=inr fits=pistol acc=14 stl=16 rpm=-6 kg=.078
    inr_dw_pis9 | 手品師の抜き板 | 抜き板 | dp_inr.3 #8a8470 #5f6868 *heart | 10200 | 4 | 袖の中で弾倉が替わっている。種を知っても、手の揺れまでは隠せない。 | slot=inr fits=pistol han=17 rld=15 stl=-9 kg=.068
    inr_dw_pis10 | 三味線師の響き板 | 響き板 | dp_inr.2 #b08a4a #d6a63a *gear | 38600 | 5 | 撃った震えが一の糸の長さで消える。皮の張り替えは年に一度。 | slot=inr fits=pistol rec=-12 stl=15 rel=11 rld=-9 kg=.091
    inr_dw_pis11 | 針供養の名残 | 針供養 | dp_inr.5 #6e6a52 #5d8780 *helm | 24600 | 5 | 折れた針を溶かして打ち直した撃針。休まず真ん中を刺す。 | slot=inr fits=pistol rpm=6 acc=21 rel=-9 kg=.083
    inr_dw_smg1 | 軒下の雨だれ板 | 雨だれ | dp_inr.1 #a07a4c #3e5d6b *crown | 1100 | 1 | 雨だれのように間をそろえる重り。一分に降る粒は少し減る。 | slot=inr fits=smg stl=6 acc=7 rpm=-4 kg=.1
    inr_dw_smg2 | 靴ひもの引き戻し | 靴ひも | dp_inr.4 #3f5f6d #30373a *dot | 890 | 1 | 輪を引けば遊底が戻る紐。切れたら、靴から一本もらえばよい。 | slot=inr fits=smg rld=14 rel=-7 kg=.091
    inr_dw_smg3 | つむじ風のばね | 旋じ風 | dp_inr.0 #7a5233 #c7a76a *quarter | 2400 | 2 | 短く硬いばねが連射も送りも急がせる。手の中に小さなつむじ風が立つ。 | slot=inr fits=smg rpm=4 rld=17 rec=8 kg=.1
    inr_dw_smg4 | 菓子職人の粉払い | 粉払い | dp_inr.6 #3c4643 #8b9493 *x | 2100 | 2 | 粉だらけの手でも動き、替えられる広い溝。溝の鉄が、少し腕に重い。 | slot=inr fits=smg rel=10 rld=11 han=-8 kg=.12
    inr_dw_smg5 | 影絵師の長い指掛け | 影絵 | dp_inr.5 #2f4a4c #5f6868 *crab | 1500 | 2 | 大きな指掛けで暗がりでもすぐ撃てる。影の輪郭は少しぼける。 | slot=inr fits=smg han=17 acc=-7 kg=.071
    inr_dw_smg6 | 針千本の軽い遊底 | 軽遊底 | dp_inr.2 #4f4757 #d6a63a *note | 4300 | 3 | 肉を抜けるだけ抜いた遊底。歩きながらでも回り続けるが、落ちつきはない。 | slot=inr fits=smg rpm=5 mov=13 stl=-7 kg=.084
    inr_dw_smg7 | 砂時計の落とし金 | 砂落し | dp_inr.7 #5b3f2c #5d8780 *ship | 7200 | 3 | 落ちる砂のように同じ重さで切れる。砂が落ち切るまで、替えには移れない。 | slot=inr fits=smg acc=14 stl=12 rld=-9 kg=.087
    inr_dw_smg8 | 布団屋の綿入れ筒 | 綿入れ | dp_inr.3 #4b4f63 #3e5d6b *bolt | 4300 | 3 | 綿の筒が遊底の音と力を受ける。眠たくなるほどゆっくり、静かに回る。 | slot=inr fits=smg rec=-12 noi=-14 rpm=-5 2x1 kg=.31
    inr_dw_smg9 | 独楽師の回し紐 | 回し紐 | dp_inr.0 #8a3f2c #30373a *bars | 19100 | 4 | 軸がぶれない速い回り。独楽と同じで、砂をかむとすぐに止まる。 | slot=inr fits=smg rpm=6 stl=25 rel=-8 kg=.093
    inr_dw_smg10 | 渡し船の水切り | 水切り | dp_inr.6 #4a5a4e #8e3f2f *drop | 10200 | 4 | 水も泥も切って進む平たい部品。岸に着ける場所は、だいたいでよい。 | slot=inr fits=smg rel=12 han=10 rld=12 acc=-10 kg=.091
    inr_dw_smg11 | 花吹雪の連なり | 花吹雪 | dp_inr.5 #70513f #bf9343 *check | 24600 | 5 | 花びらが途切れず落ちる速さで弾が続く。花びらが溝に残ることもある。 | slot=inr fits=smg rpm=6 stl=13 acc=11 rel=-10 kg=.096
    inr_dw_sho1 | 薬味箱の送り板 | 薬味板 | dp_inr.4 #b79a55 #d8d0ba *arrow | 570 | 1 | 次の弾を指の先へ送る竹の板。弾は早く入り、粒の並びは気にしない。 | slot=inr fits=shotgun rld=13 acc=-7 kg=.1
    inr_dw_sho2 | 土鍋のふたばね | 鍋ばね | dp_inr.0 #a9a08c #9fb7b2 *flower | 950 | 1 | 吹きこぼれを押さえる強いばね。跳ねは減り、銃は少し重くなる。 | slot=inr fits=shotgun rec=-10 han=-5 kg=.086
    inr_dw_sho3 | 餅つきの合いの手 | 合の手 | dp_inr.1 #54606a #b8693f *tower | 1500 | 2 | 掛け声のように次の弾を呼ぶ。杵も銃口も、そのたび高く上がる。 | slot=inr fits=shotgun rpm=4 rld=11 stl=-7 kg=.098
    inr_dw_sho4 | 煮干しの骨抜き | 骨抜き | dp_inr.5 #6b4a45 #3e5d6b *cat | 1500 | 2 | 余分な骨を抜いた軽い撃鉄。抜きすぎたのか、ときどき腰が砕ける。 | slot=inr fits=shotgun han=18 rel=-8 kg=.079
    inr_dw_sho5 | 桶洗いの粗い溝 | 粗い溝 | dp_inr.6 #5f6f4a #30373a *band | 1600 | 2 | 砂利でも流れる粗い溝。動きが荒いので、肩にも荒い。 | slot=inr fits=shotgun rel=20 rec=7 kg=.081
    inr_dw_sho6 | 酒屋の逆さ漏斗 | 逆漏斗 | dp_inr.6 #39464f #8e3f2f *flame | 4300 | 3 | 口の広い弾の受け皿。二発ずつ入って速いが、座りが甘く、的から少しそれる。 | slot=inr fits=shotgun rld=16 rpm=6 acc=-8 2x1 kg=.29
    inr_dw_sho7 | 凧揚げの糸引き金 | 凧糸 | dp_inr.2 #59634a #bf9343 *heart | 7600 | 3 | 風を読んで糸を引くように切れる。風が来るまで待つ人の引き金。 | slot=inr fits=shotgun acc=13 stl=13 rpm=-5 kg=.08
    inr_dw_sho8 | 搗き屋の重り遊底 | 重遊底 | dp_inr.7 #93867a #d8d0ba *gear | 7800 | 3 | 米をつく重りが後ろで力を受ける。足を止めて使えば、山のように動かない。 | slot=inr fits=shotgun rec=-12 stl=14 mov=-7 2x1 kg=.47
    inr_dw_sho9 | 板前の早さばき | 早捌き | dp_inr.4 #2f3d48 #9fb7b2 *helm | 10200 | 4 | 包丁と同じ握りで弾を切り分ける。まな板のない肩は、自分で守ること。 | slot=inr fits=shotgun rld=20 han=14 rec=9 kg=.091
    inr_dw_sho10 | 鳴子の連れ撃ち金 | 鳴子金 | dp_inr.1 #8d6a45 #b8693f *crown | 10200 | 4 | 紐で結んだように次々と鳴る。雀を追うには足り、的に当てるには荒い。 | slot=inr fits=shotgun rpm=5 mov=12 rel=11 acc=-9 kg=.068
    inr_dw_sho11 | 酒蔵の大梃子 | 大梃子 | dp_inr.7 #8a8470 #c7a76a *dot | 24600 | 5 | 酒を搾る梃子を小さくした。反動を弾送りの力に変え、歩く力は借りていく。 | slot=inr fits=shotgun rec=-9 rld=14 rel=13 mov=-10 2x1 kg=.47
    inr_dw_rif1 | 風呂敷の砂よけ | 砂よけ | dp_inr.6 #b08a4a #8b9493 *quarter | 740 | 1 | 隙間に挟む薄い布の蓋。砂は入らず、遊底の戻りは少し鈍い。 | slot=inr fits=rifle rel=13 stl=-7 kg=.082
    inr_dw_rif2 | 笹船の軽ばね | 笹船 | dp_inr.0 #6e6a52 #5f6868 *x | 920 | 1 | 軽いばねで銃の腹が軽くなる。笹の船なので、大きな波は越えない。 | slot=inr fits=rifle mov=13 rec=6 kg=.074
    inr_dw_rif3 | 巡礼の擦れた引き金 | 巡礼 | dp_inr.5 #a07a4c #d6a63a *crab | 4000 | 2 | 長い道で指の形にすり減った引き金。ゆっくり引く人にだけ応える。 | slot=inr fits=rifle acc=19 han=-7 kg=.11
    inr_dw_rif4 | 棚田の段付き受け | 段付き | dp_inr.1 #3f5f6d #5d8780 *note | 1500 | 2 | 力を一段ずつ下ろしていく溝。段ごとに泥もたまる。 | slot=inr fits=rifle stl=18 rel=-8 kg=.1
    inr_dw_rif5 | 水琴窟の静まり箱 | 静まり | dp_inr.7 #7a5233 #9fb7b2 *ship | 1500 | 2 | 撃った音の残りを小さな壺に落とす。澄むまで待つので、連射は緩い。 | slot=inr fits=rifle noi=-24 rpm=-4 kg=.089
    inr_dw_rif6 | 絵馬師の薄板遊底 | 薄板 | dp_inr.2 #3c4643 #b8693f *bolt | 4300 | 3 | 絵馬ほどの薄い鋼で速く動く。願いがかなうまで、先は落ちつかない。 | slot=inr fits=rifle rpm=6 han=14 stl=-8 kg=.077
    inr_dw_rif7 | 麓の村の厚掛け油 | 厚油 | dp_inr.4 #2f4a4c #c7a76a *bars | 5900 | 3 | 冬を越すための濃い油。凍らず柔らかく動くが、弾倉の口もべたつく。 | slot=inr fits=rifle rel=14 rec=-11 rld=-8 kg=.091
    inr_dw_rif8 | 石臼の回し芯 | 石臼芯 | dp_inr.3 #4f4757 #8b9493 *drop | 7400 | 3 | 石臼の芯棒と同じ鋼。弾に力を渡しきり、肩には粉ほどしか残さない。 | slot=inr fits=rifle rec=-15 rng=11 han=-9 2x1 kg=.45
    inr_dw_rif9 | 郵便馬車の連打金 | 連打金 | dp_inr.5 #5b3f2c #5f6868 *check | 10200 | 4 | 鈴を鳴らして走る馬車の速さ。道は空くが、車体の揺れはなかなか収まらない。 | slot=inr fits=rifle rpm=6 rld=8 han=12 stl=-9 kg=.09
    inr_dw_rif10 | 琴柱の一点受け | 琴柱 | dp_inr.2 #4b4f63 #d6a63a *arrow | 21400 | 4 | 一点で支えて狂いを逃がす。弦の鳴りやむ前に、次を引かないこと。 | slot=inr fits=rifle acc=14 rel=19 rpm=-5 kg=.095
    inr_dw_rif11 | 渡り大工の差し金 | 差し金 | dp_inr.6 #8a3f2c #5d8780 *flower | 61800 | 5 | 一枚の曲がり金で遊底の道を測り直した。どこへ行っても直角のまま。 | slot=inr fits=rifle acc=11 stl=12 mov=17 rld=-10 kg=.077
    inr_dw_dmr1 | 凧糸の重ねばね | 重ばね | dp_inr.0 #4a5a4e #3e5d6b *tower | 1300 | 1 | 糸のように細いばねを三重にした。肩は楽になり、次の一発は少し遅い。 | slot=inr fits=dmr rec=-13 rpm=-4 kg=.079
    inr_dw_dmr2 | 栞の紙一枚 | 栞一枚 | dp_inr.5 #8a8470 #3e5d6b *dot | 1350 | 1 | 引き金の間に紙を一枚。遊びもふらつきも消えるが、雨の日は紙を替える。 | slot=inr fits=dmr acc=6 stl=8 rel=-6 kg=.078
    inr_dw_dmr3 | 渡り鳥の帯留め | 帯留め | dp_inr.4 #b08a4a #30373a *quarter | 2250 | 2 | 軽い留め金で銃を起こしやすくした。渡りの途中は、少し揺れる。 | slot=inr fits=dmr han=20 stl=-7 kg=.067
    inr_dw_dmr4 | 井戸端の石けん溝 | 石鹸溝 | dp_inr.6 #a9a08c #bf9343 *flame | 1500 | 2 | 汚れが滑って落ちる広い溝。狙いも、少しだけ滑る。 | slot=inr fits=dmr rel=19 acc=-7 kg=.11
    inr_dw_dmr5 | 火の見の半鐘板 | 半鐘板 | dp_inr.3 #54606a #d8d0ba *heart | 1500 | 2 | 半鐘に使う厚い板で跳ねをまとめる。重い板を押さえるぶん、弾込めが遅い。 | slot=inr fits=dmr stl=16 rld=-8 kg=.11
    inr_dw_dmr6 | 飛び石の送り車 | 飛び石 | dp_inr.1 #a9a08c #8b9493 *flower | 4300 | 3 | 石から石へ跳ぶように弾が来る。水に落ちないよう、しっかり踏ん張る。 | slot=inr fits=dmr rpm=6 rld=14 rec=7 kg=.099
    inr_dw_dmr7 | 硝子屋の水平受け | 水平受 | dp_inr.7 #5f6f4a #5d8780 *helm | 6700 | 3 | 硝子を寝かせる平らな台と同じ仕上げ。先まで乱れず、動かすのは慎重に。 | slot=inr fits=dmr acc=12 rng=12 han=-7 kg=.12
    inr_dw_dmr8 | 鴨居の細い遊底 | 細遊底 | dp_inr.2 #39464f #3e5d6b *crown | 4300 | 3 | 溝の中を障子のように滑る。歩いても収まりがよく、乾くときしむ。 | slot=inr fits=dmr stl=11 mov=13 rel=-9 kg=.076
    inr_dw_dmr9 | 水車大工の大歯車 | 大歯車 | dp_inr.7 #59634a #30373a *dot | 18200 | 4 | 水車の歯を十分の一にした受け。重い水を受けるように、跳ねを受ける。 | slot=inr fits=dmr rec=-12 stl=11 rld=10 mov=-8 2x1 kg=.33
    inr_dw_dmr10 | 活版所の点字引き金 | 点字金 | dp_inr.5 #4f4757 #30373a *drop | 12700 | 4 | 指先が七つの点を順に読む。読み終えた所で、音もなく落ちる。 | slot=inr fits=dmr acc=13 han=17 rld=-9 kg=.075
    inr_dw_dmr11 | 暦職人の閏年ばね | 閏年 | dp_inr.7 #2f3d48 #bf9343 *x | 51600 | 5 | 四年に一度しか狂わないという。次の一発を急がなければ、もっと狂わない。 | slot=inr fits=dmr rng=11 acc=15 rel=14 rpm=-6 kg=.1
    inr_dw_lmg1 | 荷馬車の車軸油 | 車軸油 | dp_inr.1 #4b4f63 #bf9343 *arrow | 760 | 1 | 黒い油をたっぷり差す。砂利道でも回り続けるが、車輪のように横へ滑る。 | slot=inr fits=lmg rel=15 acc=-7 kg=.081
    inr_dw_lmg2 | 大八車の引き手 | 引き手 | dp_inr.4 #8a8470 #9fb7b2 *note | 1050 | 1 | 引く力を前へ集めた。大きな銃を起こしやすいが、止まるまでが長い。 | slot=inr fits=lmg han=14 stl=-6 kg=.075
    inr_dw_lmg3 | 杵つき場の太ばね | 太ばね | dp_inr.0 #b08a4a #b8693f *ship | 4150 | 2 | 大人の指ほどの太いばね。跳ねを飲み込み、調子を一段落とす。 | slot=inr fits=lmg rec=-19 rpm=-4 2x1 kg=.38
    inr_dw_lmg4 | 綱引きの結び目 | 結び目 | dp_inr.3 #6e6a52 #c7a76a *bolt | 1950 | 2 | 力が集まる所に結んだ鋼の輪。ずれないが、蓋を開けるのに手間取る。 | slot=inr fits=lmg stl=19 rld=-7 kg=.073
    inr_dw_lmg5 | 渦巻き花火の車 | 花火車 | dp_inr.2 #a07a4c #8b9493 *bars | 1500 | 2 | 火を噴いて回る車のように速い。どこへ飛ぶかは、火に聞いてほしい。 | slot=inr fits=lmg rpm=5 han=9 acc=-7 kg=.064
    inr_dw_lmg6 | 雪かきの広口 | 広口 | dp_inr.6 #3f5f6d #5f6868 *drop | 4300 | 3 | 雪をかくように空の殻を捨てる。口が広くて帯も替えやすく、そのぶん重い。 | slot=inr fits=lmg rel=9 rld=15 han=-8 2x1 kg=.36
    inr_dw_lmg7 | 行列の先触れ金 | 先触れ | dp_inr.5 #7a5233 #bf9343 *check | 7900 | 3 | 行列の先を歩く人の調子で撃つ。急がないので、歩いても乱れない。 | slot=inr fits=lmg mov=13 acc=12 rpm=-5 kg=.071
    inr_dw_lmg8 | 大太鼓の胴受け | 胴受け | dp_inr.7 #3c4643 #d8d0ba *arrow | 5700 | 3 | 太鼓の胴で震えを抱える。打つたびに腹へ響き、銃口には残らない。 | slot=inr fits=lmg rec=-13 stl=11 han=-8 2x1 kg=.34
    inr_dw_lmg9 | 山車の連なり車 | 山車車 | dp_inr.1 #2f4a4c #9fb7b2 *flower | 10200 | 4 | 十人で引く山車の車輪を並べた受け。よく回るが、歩きながらでは曲がれない。 | slot=inr fits=lmg rpm=6 rec=-17 mov=-8 kg=.1
    inr_dw_lmg10 | 峠の荷下ろし板 | 荷下し | dp_inr.4 #4f4757 #b8693f *tower | 19700 | 4 | 重さを腰へ逃がす板。峠の先まで楽に行けるが、砂利を拾いやすい。 | slot=inr fits=lmg mov=17 han=18 rel=-10 kg=.089
    inr_dw_lmg11 | 大鐘の揺れ止め | 揺れ止 | dp_inr.3 #5b3f2c #c7a76a *cat | 61800 | 5 | 鐘の余韻を手のひらで止める仕掛け。百発の余韻が、一度に消える。 | slot=inr fits=lmg stl=13 rec=-12 acc=15 rld=-10 2x1 kg=.32
    inr_dw_sni1 | 糸巻きの丸つまみ | 丸摘み | dp_inr.4 #4b4f63 #8b9493 *band | 400 | 1 | 糸巻きを付けた大きなつまみ。早く引けるが、引くと体も動く。 | slot=inr fits=sniper rpm=6 acc=-7 kg=.1
    inr_dw_sni2 | 鉛の小さな錘 | 小錘 | dp_inr.4 #6f7a80 #8b9493 *flame | 1300 | 1 | 床の中に落とした鉛の粒。大きな音のあと、静かに座り直す。 | slot=inr fits=sniper rec=-13 mov=-6 kg=.11
    inr_dw_sni3 | 炉の灰ならし | 灰均し | dp_inr.6 #8d6a45 #5f6868 *crab | 2250 | 2 | 灰をならすように溝の汚れを掃く。動きも柔らかいが、次が少し遅れる。 | slot=inr fits=sniper rel=10 rec=-8 rpm=-4 kg=.1
    inr_dw_sni4 | 絵師の一筆引き金 | 一筆 | dp_inr.5 #8a3f2c #5f6868 *flower | 4050 | 2 | 線を一本引くつもりで引く。二本目の前に、筆を置き直すこと。 | slot=inr fits=sniper acc=19 rld=-7 kg=.085
    inr_dw_sni5 | 竿頭の軽い撃針 | 竿頭針 | dp_inr.2 #7d6b3f #3e5d6b *helm | 1750 | 2 | 先へ行くほど細い軽い針。銃を起こすのは速く、肩はその分を払う。 | slot=inr fits=sniper han=20 rec=7 kg=.064
    inr_dw_sni6 | 蔵の鍵師の遊底 | 鍵師 | dp_inr.3 #a9a08c #30373a *crown | 4300 | 3 | 鍵のように回して開く滑らかな遊底。鋼が厚く、手の中で重い。 | slot=inr fits=sniper rld=11 stl=13 han=-7 kg=.085
    inr_dw_sni7 | 寒天屋の冷やし筒 | 冷し筒 | dp_inr.0 #a07a4c #30373a *bars | 4300 | 3 | 凍る夜に作った薬室の筒。熱くならず遠くへ伸び、歩く荷が一つ増える。 | slot=inr fits=sniper rng=11 rel=13 mov=-7 2x1 kg=.33
    inr_dw_sni8 | 鳥居の直引き金 | 直引金 | dp_inr.7 #6b4a45 #8b9493 *quarter | 22000 | 4 | くぐる所がはっきりわかる引き金。急いで通り抜けるものではない。 | slot=inr fits=sniper acc=16 stl=16 han=-8 kg=.093
    inr_dw_sni9 | 早飛脚の直動遊底 | 直動 | dp_inr.2 #7a5233 #8b9493 *check | 10200 | 4 | 回さずまっすぐ引く遊底。文は早く届くが、宛て名は少しかすれる。 | slot=inr fits=sniper rpm=5 han=13 rld=12 acc=-8 kg=.072
    inr_dw_sni10 | 雪女の氷の芯 | 氷の芯 | dp_inr.6 #b4c8d0 #dfeef0 *gear | 26600 | 5 | 触れると指が張りつく銀の芯。音も熱も、息を止めたように消える。 | slot=inr fits=sniper rec=-13 rng=13 noi=-16 rpm=-6 2x1 kg=.42
    inr_dw_sni11 | 弓始めの一の矢 | 一の矢 | dp_inr.5 #59634a #5d8780 *note | 49200 | 5 | 年の初めの一射だけに使われた引き金。二の矢のことは考えていない。 | slot=inr fits=sniper acc=14 rel=17 han=10 rld=-11 kg=.085
    x_dw_goji | 止まった時計「五時」 | 五時 | dp_inr.8 #8a3f2c #5d8780 *flame | 262000 | 6 | 霧の出た朝の五時で止まった懐中時計の歯車。狂うことをもう知らない。 | slot=inr fits=rifle acc=15 stl=16 rel=12 rpm=-5 kg=.088
    // Grips
    grp_dw_h1 | 割り箸の添え木 | 添え木 | dp_grp.0 #93867a #3e5d6b *ship | 1450 | 1 | 割れた握りを箸で継いだ。まっすぐ持てるが、撃つと継ぎ目が鳴る。 | slot=grp fits=hand acc=13 stl=-6 kg=.12
    grp_dw_h2 | 軍手の指袋巻き | 指袋巻 | dp_grp.1 #2f3d48 #30373a *bolt | 690 | 1 | 古い軍手をかぶせて縛った。濡れても滑らず、指の感じは鈍い。 | slot=grp fits=hand rel=13 acc=-6 kg=.13
    grp_dw_h3 | 飴玉の丸い尻 | 丸尻 | dp_grp.2 #8d6a45 #8e3f2f *bars | 690 | 1 | 手のひらで転がる丸い尻。抜くのは速いが、跳ねの止まる所がない。 | slot=grp fits=hand han=14 rec=7 kg=.084
    grp_dw_h4 | 組み紐屋の巻き柄 | 組紐巻 | dp_grp.3 #8a8470 #bf9343 *drop | 2750 | 2 | 刀の柄と同じ巻き方。力も揺れも吸うぶん太くて、抜くときに引っかかる。 | slot=grp fits=hand rec=-10 stl=9 han=-7 kg=.14
    grp_dw_h5 | 判子屋の彫り込み | 彫込み | dp_grp.4 #b08a4a #d8d0ba *check | 2250 | 2 | 自分の名を逆さに彫った溝が指に合う。歩くときは指が痛い。 | slot=grp fits=hand stl=22 mov=-8 kg=.14
    grp_dw_h6 | 櫛職人のすき歯 | すき歯 | dp_grp.5 #6e6a52 #9fb7b2 *arrow | 1800 | 2 | 櫛の歯が弾倉を口へ導く。歯のしなりで、握りも少ししなう。 | slot=grp fits=hand rld=21 stl=-9 kg=.14
    grp_dw_h7 | 漁村の貝ボタン握り | 貝釦 | dp_grp.1 #a07a4c #b8693f *flower | 2800 | 2 | 貝のボタンを並べて張った。歩いても手が泳がないが、潮でよくはがれる。 | slot=grp fits=hand mov=19 rel=-7 kg=.11
    grp_dw_h8 | 竹とんぼの薄握り | 薄握り | dp_grp.0 #b79a55 #c7a76a *tower | 4400 | 3 | 羽のように薄い板が二枚。飛ぶように軽く、降りる所は選べない。 | slot=grp fits=hand han=12 mov=12 stl=-8 kg=.11
    grp_dw_h9 | 鉄瓶のつる握り | 鉄瓶 | dp_grp.2 #7a5233 #30373a *cat | 6100 | 3 | 鋳物の厚い握り。熱にも錆にも強く、懐の中では重たい客だ。 | slot=grp fits=hand rec=-12 rel=13 han=-8 kg=.14
    grp_dw_h10 | 茶杓師の指溝 | 指溝 | dp_grp.3 #3c4643 #8e3f2f *band | 4750 | 3 | 耳かきほどの浅い溝が一本。その一本に指を置くまで、次へは進まない。 | slot=grp fits=hand acc=11 stl=12 rld=-8 kg=.13
    grp_dw_h11 | 夜警の蓄光握り | 蓄光 | dp_grp.4 #2f4a4c #bf9343 *flame | 5300 | 3 | 暗がりでうっすら光って手を導く。手袋で触ると、ぎゅっと鳴る。 | slot=grp fits=hand han=13 rld=12 noi=10 kg=.11
    grp_dw_h12 | 欄間師の透かし握り | 欄間 | dp_grp.5 #4f4757 #d8d0ba *heart | 16900 | 4 | 松と波を透かして軽くした握り。風が通って汗はひくが、砂も通る。 | slot=grp fits=hand mov=17 rec=-13 rel=-9 kg=.1
    grp_dw_h13 | 文楽の人形の手 | 人形手 | dp_grp.1 #5b3f2c #9fb7b2 *gear | 12200 | 4 | 指が一本ずつ動くように木が逃げる。人形の手は、力には逆らわない。 | slot=grp fits=hand acc=13 han=19 rec=9 kg=.1
    grp_dw_h14 | 漆塗りの重ね握り | 重ね漆 | dp_grp.0 #7a2a22 #d6a63a *helm | 11100 | 4 | 三十回塗って三十回研いだ。吸い付くので、抜く手が一瞬遅れる。 | slot=grp fits=hand stl=14 rel=18 han=-9 kg=.13
    grp_dw_h15 | 虹色螺鈿の握り | 螺鈿 | dp_grp.2 #8a3f2c #c7a76a *crown | 53400 | 5 | 貝の光の帯に指を沿わせるだけでよい。眺めていると替えを忘れる。 | slot=grp fits=hand acc=13 stl=14 mov=12 rld=-10 kg=.089
    grp_dw_h16 | 刀鍛冶の鮫肌握り | 鮫肌 | dp_grp.3 #4a5a4e #8b9493 *dot | 50400 | 5 | ざらりとした粒が手を離さない。手が速くなるほど、衣ずれの音が立つ。 | slot=grp fits=hand rec=-16 han=11 rld=11 noi=13 kg=.09
    grp_dw_h17 | 下駄の歯の底上げ | 底上げ | dp_grp.2 #70513f #5f6868 *quarter | 2350 | 2 | 高い歯で小指まで支える。背が高くなって、ふところには収まらない。 | slot=grp fits=hand acc=12 rec=-7 han=-6 mov=-4 kg=.14
    grp_dw_h18 | 綱渡りの粉袋握り | 粉袋 | dp_grp.5 #7d6b3f #d6a63a *x | 3850 | 3 | 滑り止めの粉が少しずつ出る。歩く手は安定するが、目に粉が入る。 | slot=grp fits=hand mov=13 stl=12 acc=-8 kg=.11
    grp_dw_l1 | 釣り竿の古い尻栓 | 尻栓 | dp_fore.0 #a9a08c #5d8780 *crab | 1050 | 1 | 竿の尻を短く切って下に付けた。水にも揺れにも強いが、袖に引っかかる。 | slot=grp fits=long stl=8 rel=7 han=-7 kg=.13
    grp_dw_l2 | 布団ばさみの前握り | 布団鋏 | dp_fore.1 #54606a #3e5d6b *note | 930 | 1 | 大きな洗濯ばさみで挟んだだけ。すぐ握れるが、ときどきずれる。 | slot=grp fits=long han=16 acc=-7 kg=.1
    grp_dw_l3 | 竹の節の手止め | 手止め | dp_fore.2 #b79a55 #b8693f *ship | 820 | 1 | 節の所で手がいつも同じ所に止まる。止まるだけで、受けてはくれない。 | slot=grp fits=long acc=12 rec=7 kg=.11
    grp_dw_l4 | 提げ袋の取っ手 | 提げ手 | dp_fore.3 #5f6f4a #c7a76a *bolt | 3350 | 2 | 買い物袋のように提げて歩ける。撃つときは提げ方を変えること。 | slot=grp fits=long mov=22 stl=-9 kg=.12
    grp_dw_l5 | 火鉢の鉄ばさみ脚 | 鋏脚 | dp_fore.4 #39464f #8b9493 *bars | 4200 | 2 | 火ばさみを開いて脚にした。地面に置くと静かでよく当たるが、歩くと脚が鳴る。 | slot=grp fits=long rec=-9 acc=11 mov=-7 kg=.15
    grp_dw_l6 | 針箱の斜め台 | 斜め台 | dp_fore.5 #59634a #5f6868 *drop | 1600 | 2 | 針山のような布が手の汗を吸う。弾倉へ移る手の道を、少しふさぐ。 | slot=grp fits=long rel=18 rld=-7 kg=.12
    grp_dw_l7 | 神輿の担ぎ棒 | 担ぎ棒 | dp_fore.0 #93867a #d6a63a *check | 1300 | 2 | 二人で担ぐような太い前握り。揺れは止まり、足も止まる。 | slot=grp fits=long rec=-9 stl=10 han=-5 mov=-6 kg=.16
    grp_dw_l8 | 弾倉はさみの洗濯輪 | 洗濯輪 | dp_fore.1 #2f3d48 #5d8780 *arrow | 1650 | 2 | 次の弾倉を輪に挟んでおける。軽い輪なので、跳ねの助けにはならない。 | slot=grp fits=long rld=20 rec=7 kg=.11
    grp_dw_l9 | 船頭の握り綱 | 握り綱 | dp_fore.2 #8d6a45 #3e5d6b *flower | 4050 | 3 | 綱を体に回して歩きながら張る。綱の中へ手を入れて替えるのが難しい。 | slot=grp fits=long mov=14 stl=9 rld=-8 kg=.12
    grp_dw_l10 | 花器の竹かご握り | 花籠 | dp_fore.3 #b79a55 #30373a *tower | 3600 | 3 | 編み目が汚れも重さも逃がす。力いっぱい握ると、少しつぶれる。 | slot=grp fits=long han=11 rel=15 rec=8 kg=.098
    grp_dw_l11 | 写真館の三脚頭 | 三脚頭 | dp_fore.4 #b08a4a #8e3f2f *cat | 8600 | 3 | 枠の中の人を動かさないための台。次の人へ向けるのには時間がいる。 | slot=grp fits=long acc=12 rec=-12 han=-8 kg=.12
    grp_dw_l12 | 御者の手綱掛け | 手綱掛 | dp_fore.5 #6e6a52 #bf9343 *band | 3600 | 3 | 手綱を持ち替えるように手が動く。行き先は馬に任せてある。 | slot=grp fits=long han=12 rld=14 acc=-8 kg=.12
    grp_dw_l13 | 弓道場の押し手 | 押し手 | dp_fore.0 #a07a4c #d8d0ba *flame | 23600 | 4 | 押す手と引く手で銃を張る。張ったまま歩けるが、緩めないと替えられない。 | slot=grp fits=long acc=13 mov=18 rld=-8 kg=.083
    grp_dw_l14 | 蒔絵師の手枕 | 手枕 | dp_fore.1 #2c2322 #d6a63a *heart | 18000 | 4 | 筆を持つ手を支える布の枕。漆には強いが、泥にはとても弱い。 | slot=grp fits=long acc=18 stl=13 rel=-9 kg=.1
    grp_dw_l15 | 土俵の仕切り脚 | 仕切脚 | dp_fore.4 #7a5233 #5d8780 *gear | 11100 | 4 | 腰を割って前に手をつく構えの脚。立ち上がるまでが、少し長い。 | slot=grp fits=long rec=-12 stl=11 rel=11 han=-7 mov=-6 kg=.15
    grp_dw_l16 | 鳶職の一丁掛け | 一丁掛 | dp_fore.3 #3c4643 #3e5d6b *helm | 15600 | 4 | 高い所で片手を空ける金具。手が早いぶん、銃は落ちつかない。 | slot=grp fits=long han=19 mov=15 stl=-10 kg=.096
    grp_dw_l17 | 能面師の削り台 | 削り台 | dp_fore.5 #2f4a4c #30373a *crown | 61600 | 5 | 目の高さで止まり続けるための台。面が仕上がるまで、手を替えない。 | slot=grp fits=long acc=14 stl=12 rec=-13 rld=-10 kg=.12
    grp_dw_l18 | 船首像の前握り | 船首像 | dp_fore.2 #4f4757 #8e3f2f *dot | 25000 | 5 | 波を割って進む木彫りの握り。嵐の中で歩く足に合わせ、細部は気にしない。 | slot=grp fits=long mov=12 stl=11 rel=16 acc=-9 kg=.11
    grp_dw_l19 | 傘立ての重い筒 | 傘立て | dp_fore.2 #a9b9b6 #bf9343 *quarter | 3600 | 3 | 陶器の筒を下げて先を沈めた。雨も雪も平気だが、中で傘が遊ぶ。 | slot=grp fits=long rec=-10 rel=14 acc=-8 kg=.13
    grp_dw_l20 | 琵琶の撥形の受け | 撥形 | dp_fore.0 #4b4f63 #d8d0ba *x | 4000 | 3 | 手が替えと撃ちの間を撥のように往き来する。座って弾く形なので歩くと重い。 | slot=grp fits=long stl=13 rld=13 mov=-8 kg=.14
    grp_dw_l21 | 表札の平たい手当て | 平手当 | dp_fore.4 #8a3f2c #9fb7b2 *crab | 1850 | 2 | 指を熱から守る薄い板。軽くて丈夫だが、握る所がないので揺れる。 | slot=grp fits=long rel=11 han=9 stl=-8 kg=.12
    grp_dw_l22 | 縄ばしごの横棒 | 横棒 | dp_fore.1 #4a5a4e #b8693f *note | 23600 | 4 | 足も手も掛かる太い棒。のぼるときと同じ音が、替えるたびにする。 | slot=grp fits=long rld=21 rec=-13 noi=11 kg=.14
    x_dw_hyakudan | 灯台の手すり「百段目」 | 百段目 | dp_fore.6 #4a5a4e #3e5d6b *heart | 236000 | 6 | 百年のあいだ握られて金色に光る手すりの切れ端。昇る人の手を離さない。 | slot=grp fits=long rec=-16 mov=15 acc=17 han=-9 kg=.14
    // Sights
    st_dw_h1 | 米粒の照星 | 米粒星 | dp_st.0 #70513f #c7a76a *ship | 1150 | 1 | 先に米粒ほどの白い玉。撃ってもすぐ見つかるが、初めに合わせるまでが長い。 | slot=st fits=hand acc=6 stl=7 han=-6 kg=.17
    st_dw_h2 | 物差しの溝照門 | 物差し | dp_st.1 #b79a55 #8b9493 *bolt | 820 | 1 | 竹の物差しの目盛り付き。遠さは測れるが、歩きながら読む人はいない。 | slot=st fits=hand rng=13 mov=-6 kg=.16
    st_dw_h3 | 蛍石の照星 | 蛍石星 | dp_st.0 #a9a08c #5f6868 *bars | 3050 | 2 | 暗い戸口で先だけがほのかに青い。見つけやすいが、残像も残る。 | slot=st fits=hand han=23 stl=-8 kg=.14
    st_dw_h4 | 鍵穴の覗き板 | 鍵穴板 | dp_st.2 #54606a #d6a63a *drop | 1950 | 2 | 丸い穴の向こうに的が座る。覗くあいだは、足元が見えない。 | slot=st fits=hand acc=8 stl=11 mov=-8 kg=.13
    st_dw_h5 | 洗い張りの広い窓 | 広い窓 | dp_st.3 #6b4a45 #d8d0ba *check | 2400 | 2 | 枠の細い大きな窓。歩いても的が外へ出ないが、真ん中は自分で決める。 | slot=st fits=hand mov=21 acc=-8 kg=.12
    st_dw_h6 | 提灯行列の赤い点 | 赤い点 | dp_st.3 #5f6f4a #9fb7b2 *arrow | 4350 | 3 | 小さな赤が行列のように付いてくる。近い道を照らすもので、沖は照らさない。 | slot=st fits=hand han=12 mov=12 rng=-8 kg=.13
    st_dw_h7 | 薬研の小さな鏡 | 薬研鏡 | dp_st.4 #39464f #b8693f *flower | 9800 | 3 | 粉を量る職人の拡大鏡。落ちついて見れば、手の震えまで分かる。 | slot=st fits=hand acc=11 rec=-10 han=-8 zoom=1.3 kg=.16
    st_dw_h8 | 夜鳴き屋台の増光窓 | 夜鳴窓 | dp_st.5 #59634a #c7a76a *tower | 4100 | 3 | 屋台の明かりほどの光を集める緑の窓。湯気と煤で曇りやすい。 | slot=st fits=hand stl=22 rel=-7 nv=10 kg=.12
    st_dw_h9 | 風見鶏の二重窓 | 風見窓 | dp_st.3 #93867a #8b9493 *cat | 17800 | 4 | 枠が風を受けて向きを知らせる。鶏なので、ときどき砂浴びをしたがる。 | slot=st fits=hand mov=12 stl=9 han=13 rel=-9 kg=.13
    st_dw_h10 | 琥珀の小望遠鏡 | 琥珀鏡 | dp_st.4 #c98a3a #8a5a26 *band | 11800 | 4 | 琥珀を磨いた色の付いた筒。霞のなかの人影が、虫のように浮かぶ。 | slot=st fits=hand acc=11 rng=13 han=-9 zoom=1.4 2x1 kg=.55
    st_dw_h11 | 湯たんぽの熱感板 | 湯熱板 | dp_st.6 #8d6a45 #d6a63a *flame | 26000 | 4 | ぬくもりだけが橙に映る小さな板。体に近づけると、自分まで映る。 | slot=st fits=hand rec=-23 mov=-10 heat=9 kg=.19
    st_dw_h12 | 猫又の暗視鏡 | 猫又鏡 | dp_st.5 #8a8470 #5d8780 *heart | 29600 | 5 | 長く生きた猫の目玉のように、夜を昼にする。弾倉を替える手も見張られる。 | slot=st fits=hand han=10 stl=14 acc=10 rld=-9 nv=20 2x1 kg=.31
    st_dw_h13 | 一番星の照準窓 | 一番星 | dp_st.3 #b08a4a #3e5d6b *gear | 44600 | 5 | 夕空に最初の点がともる。点を見たら、もう引いている。 | slot=st fits=hand acc=14 mov=13 han=13 rec=10 kg=.13
    st_dw_h14 | 三角定規の照門 | 三角門 | dp_st.1 #6e6a52 #30373a *helm | 1950 | 2 | 斜めの辺に沿って狙う変わり種。弾倉を替えると、角が手に当たる。 | slot=st fits=hand stl=12 rng=7 rld=-7 kg=.12
    st_dw_h15 | 雨戸の節穴 | 節穴 | dp_st.2 #8a6d4c #8e3f2f *crown | 11500 | 4 | 雨の日も雪の日も、同じ穴から庭を見てきた。枠は雨戸の木だ。 | slot=st fits=hand rel=16 stl=17 han=-10 kg=.14
    st_dw_h16 | 鬼灯の照星 | 鬼灯星 | dp_st.0 #3f5f6d #bf9343 *dot | 6000 | 3 | 実の入った袋が跳ねを知らせて揺れる。赤くて見やすく、少し大きすぎる。 | slot=st fits=hand rec=-14 mov=11 acc=-8 kg=.1
    st_dw_l1 | 火の見櫓の照門 | 櫓照門 | dp_st.1 #7a5233 #5f6868 *quarter | 920 | 1 | 町の端まで見る高い照門。高いので、目を合わせるのに背伸びがいる。 | slot=st fits=long rng=13 han=-6 kg=.16
    st_dw_l2 | 障子の穴の照準 | 障子穴 | dp_st.2 #3c4643 #d6a63a *x | 1600 | 1 | 指であけた穴のように素朴で、よく狙える。破れたら貼り替える。 | slot=st fits=long acc=14 rel=-7 kg=.14
    st_dw_l3 | 金魚鉢の丸窓 | 金魚鉢 | dp_st.3 #2f4a4c #5d8780 *crab | 3500 | 2 | 丸い窓の中を赤い点が泳ぐ。歩いて追うには、ちょうどよい速さ。 | slot=st fits=long mov=21 acc=-6 kg=.096
    st_dw_l4 | 双子岩の二眼鏡 | 二眼鏡 | dp_st.7 #4f4757 #3e5d6b *note | 1650 | 2 | 二つの筒を並べた重い鏡。両目で見るので、撃ったあとも見失わない。 | slot=st fits=long stl=13 han=-8 zoom=1.4 2x1 kg=.52
    st_dw_l5 | 絵はがき屋の望遠鏡 | 絵葉書 | dp_st.4 #5b3f2c #30373a *ship | 1300 | 2 | 岬の景色を大きくする筒。立ち止まって眺めるための品だ。 | slot=st fits=long rng=11 mov=-8 zoom=1.5 2x1 kg=.43
    st_dw_l6 | 行灯の増光鏡 | 行灯鏡 | dp_st.5 #4b4f63 #8e3f2f *bolt | 1250 | 2 | 紙の火ほどの明かりを集める丈夫な鏡。輪郭は障子ごしのように柔らかい。 | slot=st fits=long rel=17 acc=-7 nv=9 kg=.15
    st_dw_l7 | 炬燵の熱源探し | 炬燵鏡 | dp_st.6 #8a3f2c #bf9343 *bars | 10200 | 3 | ぬくい所だけが赤く浮かぶ。見つけると、そこから動きたくなくなる。 | slot=st fits=long rec=-7 stl=11 mov=-8 heat=8 2x1 kg=.44
    st_dw_l8 | 万華鏡の枠照準 | 万華枠 | dp_st.3 #4a5a4e #d8d0ba *drop | 6000 | 3 | 三枚の鏡が赤い印をまっすぐ返す。揺れると、模様が散ってしまう。 | slot=st fits=long acc=14 han=10 stl=-8 kg=.11
    st_dw_l9 | 街道の一里鏡 | 一里鏡 | dp_st.7 #70513f #9fb7b2 *check | 4700 | 3 | 次の宿場が見える長い筒。弾倉を替えるときは、筒の下へもぐる。 | slot=st fits=long acc=9 rng=6 rld=-8 zoom=1.6 2x1 kg=.5
    st_dw_l10 | 渡し場の短い鏡 | 短い鏡 | dp_st.4 #7d6b3f #b8693f *arrow | 4100 | 3 | 向こう岸の人の顔まで見えればよい。その先は、船が着いてから考える。 | slot=st fits=long han=13 stl=7 rng=-8 zoom=1.3 2x1 kg=.36
    st_dw_l11 | 底なし池の暗視鏡 | 底なし鏡 | dp_st.5 #a9a08c #c7a76a *flower | 11500 | 4 | 池の底のような緑の中に人が立つ。水を入れたように重い。 | slot=st fits=long acc=15 rel=12 han=-7 mov=-6 zoom=1.3 nv=18 2x1 kg=.46
    st_dw_l12 | 鶴待ち台の遠見鏡 | 遠見鏡 | dp_st.7 #54606a #8b9493 *tower | 11500 | 4 | 冬の田に降りた鶴の数を数える鏡。数え終わるまで、足は動かさない。 | slot=st fits=long rec=-8 rng=12 mov=-9 zoom=1.8 2x1 kg=.55
    st_dw_l13 | 獅子舞の目の照準 | 獅子目 | dp_st.3 #3f5f6d #30373a *dot | 15300 | 4 | 両の目が動く相手を追いかける。噛める所まで来ないと、力は出ない。 | slot=st fits=long mov=15 han=17 rng=-8 kg=.1
    st_dw_l14 | 雪下の春待ち鏡 | 春待鏡 | dp_st.6 #b9c6c8 #bf9343 *band | 26000 | 4 | 雪の下の芽を探す体温の鏡。厚い手袋でも回せる大きなつまみ。 | slot=st fits=long rng=10 rel=12 han=-9 heat=12 2x1 kg=.48
    st_dw_l15 | 大灯台の回り鏡 | 回り鏡 | dp_st.7 #39464f #d8d0ba *flame | 29600 | 5 | 灯台のレンズを小さく組み直した。二十里先の帆の色まで分かる。 | slot=st fits=long acc=8 rng=8 rec=-7 han=-9 zoom=2 2x1 kg=.45
    st_dw_l16 | 梟の宿の暗視鏡 | 梟宿鏡 | dp_st.5 #2f4a4c #d8d0ba *crab | 29600 | 5 | 両目で見る夜の鏡。森を歩いても枝一本まで見え、手元の弾倉だけが見えない。 | slot=st fits=long mov=21 stl=15 rld=-9 nv=26 2x1 kg=.29
    st_dw_l17 | 帆影の折れ照門 | 帆影門 | dp_st.1 #93867a #b8693f *gear | 4200 | 3 | 近い的のために二つに折れる門。連射の間も、的が門から出ない。 | slot=st fits=long stl=14 mov=11 rng=-9 kg=.096
    st_dw_l18 | 石灯籠の照星 | 灯籠星 | dp_st.0 #2f3d48 #c7a76a *helm | 4500 | 2 | 重い石の粉を固めた照星。先が沈んで跳ねないが、遠くは見づらい。 | slot=st fits=long rec=-20 rng=-6 kg=.15
    st_dw_l19 | 竹林の筒照門 | 竹林門 | dp_st.2 #b79a55 #8b9493 *crown | 11000 | 3 | 細い竹の筒を通して見る。歩いても的が筒の中にいるが、遠くの的は筒より小さい。 | slot=st fits=long acc=17 mov=10 rng=-7 kg=.1
    st_dw_l20 | 鏡台の古い枠窓 | 枠窓 | dp_st.3 #8a8470 #5f6868 *dot | 770 | 1 | 鏡の外れた枠だけを使った。近くの相手なら、揺れても枠に入れば当たる。 | slot=st fits=long han=5 stl=8 rng=-7 kg=.14
    st_dw_l21 | 天守の物見鏡 | 物見鏡 | dp_st.4 #b08a4a #d6a63a *quarter | 11500 | 4 | 城の窓に据えてあった頑丈な鏡。一発ずつ、殿様に報告しながら撃つ。 | slot=st fits=long stl=12 rel=12 rpm=-5 zoom=1.5 2x1 kg=.48
    st_dw_l22 | 湯治場の湯けむり鏡 | 湯煙鏡 | dp_st.7 #6e6a52 #5d8780 *x | 9200 | 3 | 湯けむりの中でも人の熱源を大きく映す。のんびり歩いて、のんびり撃つ。 | slot=st fits=long mov=13 rpm=-4 han=-5 zoom=1.5 heat=8 2x1 kg=.42
    // Lamps, lights and weights under the barrel
    tac_dw_h1 | 鏡板のうす灯り | うす灯 | dp_tac.0 #a07a4c #3e5d6b *crab | 1350 | 2 | 細い銅の筒に弱い電球。足元だけ見えれば、手はもう次へ動いている。狙うには暗い。 | slot=tac fits=hand han=7 rld=9 acc=-7 lamp=1 kg=.15
    tac_dw_h2 | 蛍袋の拳銃ライト | 蛍袋 | dp_tac.1 #3f5f6d #30373a *note | 4750 | 3 | 花の形の小さな灯りが、狙いを真ん中で支える。歩くと花が揺れる。 | slot=tac fits=hand stl=9 acc=11 mov=-8 lamp=2 kg=.2
    tac_dw_h3 | 朱線の小さな指し | 朱線 | dp_tac.2 #7a5233 #c7a76a *ship | 25800 | 4 | 赤い糸のような光が手の揺れを教える。糸くずには弱い。 | slot=tac fits=hand rec=-11 stl=19 rel=-8 laser=1 kg=.14
    tac_dw_h4 | 御守り袋の重り | 御守袋 | dp_tac.3 #3c4643 #8b9493 *bolt | 3250 | 2 | 砂鉄を縫い込んだ袋を前に下げる。効き目は重さの分だけ、確かにある。 | slot=tac fits=hand rec=-10 rel=9 han=-7 kg=.18
    tac_dw_h5 | 二連ばねの釣り合い | 釣合い | dp_tac.14 #2f4a4c #5f6868 *bars | 4750 | 3 | 二つの玉が逆に揺れて歩みを打ち消す。止まると、少しだけ揺れ残る。 | slot=tac fits=hand stl=11 mov=13 acc=-7 kg=.12
    tac_dw_h6 | 流星の拳銃ライト | 流星灯 | dp_tac.4 #4f4757 #d6a63a *drop | 25200 | 5 | 闇に一本の筋を引く強い光。光を追って、銃が自分から戻ってくる。 | slot=tac fits=hand han=14 stl=10 rel=10 mov=-10 lamp=3 kg=.12
    tac_dw_h7 | 指物師の前枕 | 前枕 | dp_tac.13 #5b3f2c #5d8780 *check | 26000 | 4 | 隙間なく組んだ木の枕が先を支える。弾倉の入る道は、少し細くなった。 | slot=tac fits=hand acc=17 rel=16 rld=-8 kg=.17
    tac_dw_h8 | 煙草入れの根付 | 根付 | dp_tac.3 #d8cdb0 #3e5d6b *arrow | 1450 | 1 | 象牙色の小さな彫り物を前に下げた。揺れを止めるが、服に絡む。 | slot=tac fits=hand stl=16 han=-7 kg=.15
    tac_dw_l1 | 坑道の古い角灯 | 角灯 | dp_tac.0 #8a3f2c #30373a *flower | 1950 | 2 | 坑道で四十年ともった頑丈な灯り。照らせるのは、次の枕木まで。 | slot=tac fits=long rel=16 rng=-6 lamp=1 kg=.12
    tac_dw_l2 | 辻番の丸い灯り | 辻番灯 | dp_tac.1 #4a5a4e #8e3f2f *tower | 3650 | 3 | 四つ辻に立つ番人の灯り。立っているぶんには、揺れも消えもしない。 | slot=tac fits=long stl=9 rel=12 mov=-9 lamp=2 kg=.16
    tac_dw_l3 | 花道の足もと灯り | 花道灯 | dp_tac.4 #70513f #bf9343 *cat | 20200 | 4 | 舞台へ続く道を照らす低い光。歩幅は乱れないが、顔を上げるのが一拍遅れる。 | slot=tac fits=long mov=12 acc=16 han=-10 lamp=2 kg=.14
    tac_dw_l4 | 岬巡りの投光器 | 岬投光 | dp_tac.4 #7d6b3f #d8d0ba *band | 70000 | 5 | 岬から岬へ届く小さな太陽。持ち上げるときは、朝日のようにゆっくり。 | slot=tac fits=long acc=16 rec=-9 stl=10 han=-10 lamp=3 kg=.17
    tac_dw_l5 | 藍染めの細い光 | 藍の光 | dp_tac.6 #35506e #9fb7b2 *flame | 10800 | 4 | 藍色の線が構える前から行き先を示す。歩くと、線のほうが先に揺れる。 | slot=tac fits=long han=15 stl=13 mov=-8 laser=1 kg=.15
    tac_dw_l6 | 墨つぼの赤い糸 | 赤い糸 | dp_tac.2 #54606a #b8693f *heart | 10700 | 3 | 材木に引く糸のように赤い線が一本。糸車に木くずが入ると止まる。 | slot=tac fits=long acc=22 rel=-8 laser=1 kg=.15
    tac_dw_l7 | 煉瓦の小さな欠け | 煉瓦欠 | dp_tac.9 #6b4a45 #3e5d6b *gear | 4050 | 2 | 針金で煉瓦を縛り付けた。跳ねは本当に減るので、誰も笑わない。 | slot=tac fits=long rec=-19 mov=-7 kg=.18
    tac_dw_l8 | 風呂桶の栓の鎖 | 栓の鎖 | dp_tac.3 #5f6f4a #30373a *helm | 2150 | 2 | 引けば弾倉の留めが外れる鎖。撃つたびに、ちゃらちゃらと遊ぶ。 | slot=tac fits=long rld=19 stl=-7 kg=.13
    tac_dw_l9 | 弁当箱の道具入れ | 道具入 | dp_tac.5 #39464f #8e3f2f *crown | 6100 | 3 | ばねと布と油が一段に収まる。昼飯のぶんだけ、銃が重い。 | slot=tac fits=long rel=17 rld=10 han=-8 kg=.16
    tac_dw_l10 | 舟のおもりの水袋 | 水袋 | dp_tac.3 #59634a #bf9343 *dot | 7100 | 3 | 水が揺れて跳ねと歩みを打ち消す。水が静まるまで、連射は控えめに。 | slot=tac fits=long rec=-7 mov=17 rpm=-5 kg=.11
    tac_dw_l11 | 風よけの鋼の衝立 | 衝立 | dp_tac.12 #93867a #d8d0ba *quarter | 9800 | 4 | 先を風から守る薄い板。遠くの的は近くなり、狭い戸口は遠くなる。 | slot=tac fits=long rng=12 rec=-9 rel=10 han=-7 mov=-5 kg=.18
    tac_dw_l12 | 楽士の拍子木 | 拍子木 | dp_tac.10 #2f3d48 #9fb7b2 *x | 16000 | 4 | 撃つ間合いを体に教える木。連射はよくそろうが、弾込めまで拍子を待つ。 | slot=tac fits=long stl=11 rec=-19 rld=-10 kg=.16
    tac_dw_l13 | 水準器の金の箱 | 金の箱 | dp_tac.5 #8d6a45 #b8693f *crab | 56800 | 5 | 泡が真ん中に来ると、かちりと鳴る。弾倉を替えると、また泡を探す。 | slot=tac fits=long acc=15 stl=11 rng=13 rld=-10 kg=.14
    tac_dw_l14 | 自転車の前照灯 | 前照灯 | dp_tac.0 #8a8470 #c7a76a *note | 980 | 1 | こがなくてもつくように直した。走る人のための灯りで、受け止める力はない。 | slot=tac fits=long mov=11 rec=6 lamp=1 kg=.14
    tac_dw_l15 | 蹄鉄の幸運の重り | 蹄鉄 | dp_tac.8 #b08a4a #8b9493 *ship | 1500 | 1 | 先に蹄鉄を一つ。幸運のほうは知らないが、跳ねは減る。 | slot=tac fits=long rec=-14 han=-6 kg=.14
    tac_dw_l16 | 占い師の水晶灯り | 水晶灯 | dp_tac.15 #6e6a52 #5f6868 *bolt | 3650 | 3 | 灯りと細い光が一つの玉から出る。当たるも八卦、外れるも八卦。 | slot=tac fits=long han=20 acc=-7 rel=-4 lamp=2 laser=1 kg=.11
    tac_dw_l17 | 井戸さらいの下げ灯り | 下げ灯 | dp_tac.4 #a07a4c #d6a63a *bars | 2850 | 2 | 深い井戸の底まで照らす重い灯り。底に着けば、水の輪まで見える。 | slot=tac fits=long acc=16 han=-5 mov=-4 lamp=2 kg=.17
    tac_dw_l18 | 夜祭りのカーバイド灯 | 夜祭灯 | dp_tac.0 #3f5f6d #5d8780 *drop | 9800 | 4 | 白く強い火で、手元が屋台のように明るい。屋台のように早く、屋台のように汚れる。 | slot=tac fits=long han=14 rld=10 rel=-9 lamp=3 kg=.13
    tac_dw_l19 | 将棋盤の脚の台 | 盤の脚 | dp_tac.13 #7a5233 #9fb7b2 *check | 9400 | 3 | くちなしの実の形の脚が前を支える。長考する人の銃によく合う。 | slot=tac fits=long acc=12 stl=14 mov=-7 kg=.18
    tac_dw_l20 | 糸車の鋼の輪 | 鋼の輪 | dp_tac.11 #3c4643 #b8693f *arrow | 3200 | 2 | 軽い輪が回って先を落ちつかせる。糸くずを掃除する人が要る。 | slot=tac fits=long stl=4 han=16 rel=-6 kg=.12
    tac_dw_l21 | 北極光の三色指し | 三色光 | dp_tac.7 #2f4a4c #c7a76a *flower | 38200 | 5 | 緑と赤と青の線が一つに重なった所へ当たる。見上げるように、先も上がる。 | slot=tac fits=long han=11 mov=10 acc=14 rec=10 laser=1 kg=.14
    tac_dw_l22 | 潜り漁の水中灯 | 水中灯 | dp_tac.1 #4f4757 #8b9493 *tower | 20800 | 4 | 水の重さに耐える厚いガラス。水の中でするように、替える手はゆっくり。 | slot=tac fits=long rec=-16 rel=13 rld=-9 lamp=2 kg=.17
  `);
