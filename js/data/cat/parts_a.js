// FOGLINE — the catalogue: weapon parts, first half (muzzle, sight, magazine, light and laser). Format: docs/CATALOG.md
import { table } from './row.js';

export default [
  ...table('part', `
    // ---- silencers, pistol calibers ----
    @ slot=mz fits=S sup=1 2x1
    mz_s_oilcan   | 油缶の消音器         | 油缶   | pa_sil.5 #b4593c #e0c98a *drop | 650   | 1 | ミシン油の銘が残る空き缶。音は確かに小さくなる。狙いにくいのは、缶のせいだ。 | noi=-35 acc=-6 han=-7 rel=-4 kg=0.35
    mz_s_burlap   | 麻布巻きの消音筒     | 麻巻き | pa_sil.4 #a89468 #6a4631       | 1100  | 1 | 熱で握れなくなる筒に、土のうの麻布を巻いてある。濡らすとよく冷える。     | noi=-38 han=-7 rng=-3 kg=0.42
    mz_s_asanagi  | 消音器「朝凪」       | 朝凪   | pa_sil #5a7078 #a9b4ae         | 3200  | 2 | 霧浜の旋盤屋が封鎖前から削ってきた定番。拳銃を持つ客はまずこれを買う。   | noi=-45 han=-5 kg=0.28
    mz_s_yunagi   | 消音器「夕凪」       | 夕凪   | pa_sil.1 #8a7355 #6e5a42       | 7800  | 3 | 根元の太い膨張室が最初のガスを受け止める。朝凪より低く、短く鳴る。       | noi=-52 acc=3 han=-5 kg=0.33
    mz_s_hachinosu | 六角消音器「蜂の巣」 | 蜂の巣 | pa_sil.8 #4d5b52 #c2933f      | 9600  | 3 | 六角の胴は机に置いても転がらない。銃口の跳ねもいくらか抑える。           | noi=-49 rec=-6 han=-4 kg=0.3
    mz_s_muondo   | 無音堂の特製消音器   | 無音堂 | pa_sil.7 #3f4a5a #c9a14a       | 21000 | 4 | 看板のない店「無音堂」の刻印入り。聞こえるのは遊底の音だけになる。       | noi=-60 acc=5 han=-4 kg=0.26
    // ---- silencers, light rifles ----
    @ slot=mz fits=M sup=1 2x1
    mz_m_hydrant  | 消火器の消音器       | 消火器 | pa_sil.5 #7f8886 #a83a2e *flame | 1500 | 1 | 団地の廊下にあった小型消火器の胴。重いが、銃声は壁一枚ぶん遠くなる。     | noi=-36 acc=-5 han=-8 rng=-3 kg=0.75
    mz_m_colander | 多孔スリーブ消音器   | 多孔筒 | pa_sil.6 #66705a #b8693f       | 3900  | 2 | 穴の奥に銅の網が見える。熱がよく逃げるので、続けて撃っても陽炎が立たない。 | noi=-41 stl=5 han=-6 kg=0.5
    mz_m_shoha1   | 消波一型消音器       | 消波一 | pa_sil.3 #6f7d82 #d8a23c       | 4300  | 2 | 防波堤の消波ブロックを思わせる斜めの隔壁。港の小銃持ちに出回っている。   | noi=-46 rec=-3 han=-7 kg=0.55
    mz_m_hikishio | 早付け消音器「引き潮」 | 引き潮 | pa_sil.7 #7a6c50 #434b4d     | 9800  | 3 | 根元のレバーひとつで着脱する。撃たないときは外して歩く客が多い。         | noi=-48 rec=-4 han=-3 kg=0.48
    mz_m_teibo    | 角形消音器「防波堤」 | 防波堤 | pa_sil.9 #56665c #8fae9e *wave | 10800 | 3 | 四角い胴の下半分がまるごと膨張室。低く構えても銃口が地面をこすらない。   | noi=-53 acc=4 han=-7 kg=0.6
    mz_m_mutekidome | チタン消音器「霧笛止め」 | 霧笛止 | pa_sil.1 #a7a49a #6f8f96 *moon | 46000 | 5 | 溶接の虹色が残るチタン削り出し。隣の部屋にいても、銃声とは気づかない。 | noi=-66 acc=8 rec=-6 han=-3 kg=0.34
    // ---- silencers, full rifle calibers ----
    @ slot=mz fits=L sup=1 2x1
    mz_l_drain    | 排水管の消音器       | 排水管 | pa_sil #8f938a #b0713c         | 1800  | 1 | もとは排水管だった鋳鉄の筒。静かにはなるが、持つ手がだるい。 | noi=-35 acc=-6 han=-9 kg=0.95
    mz_l_shoha2   | 消波二型消音器       | 消波二 | pa_sil.2 #5d6a4e #b4682a       | 4500  | 2 | 一型を太らせて放熱ひだを切ったもの。7.62mmの熱でも曲がらない。         | noi=-44 stl=4 han=-8 kg=0.72
    mz_l_shroud   | 防熱布の大型消音器   | 防熱布 | pa_sil.4 #5f7160 #3a3f3c       | 10500 | 3 | 溶接工の耐火布で包んである。火傷も、筒の上に立つ陽炎も防いでくれる。     | noi=-51 acc=3 stl=5 han=-9 kg=0.8
    mz_l_okitei   | 長筒消音器「沖堤」   | 沖堤   | pa_sil.3 #7b8a8e #c65a3a       | 25000 | 4 | 三節をつないだ長い角筒。取り回しは悪いが、撃った方角が相手に伝わらない。 | 3x1 noi=-62 acc=6 rec=-6 han=-11 kg=0.95
    mz_l_shinkai  | 消音器「深海」       | 深海   | pa_sil.8 #2f4a5e #7fb0ac       | 58000 | 5 | 黒崎で潜水艇の耐圧殻を削っていた職人の遺作。底へ沈むように音が消える。   | noi=-67 acc=9 rec=-9 han=-5 kg=0.6
    // ---- silencers, heavy calibers and shotguns ----
    @ slot=mz fits=X sup=1 3x1
    mz_x_taru     | 樽形消音器           | 樽形   | pa_sil.1 #6b5a48 #8b9493       | 11000 | 3 | 太い樽に細い樽を継いだような形。撃つたびに足元の砂が舞うのは変わらない。 | noi=-42 rec=-8 han=-12 kg=1.6
    mz_x_tadan    | 潮見製の多段消音器   | 潮見製 | pa_sil.2 #8a8f86 #3e5d6b       | 26000 | 4 | 製油所の配管工が圧力計算をして作った。段ごとに音が削られていく。         | noi=-55 rec=-10 acc=4 han=-11 kg=1.4
    mz_x_kujira   | 消音器「鯨の寝息」   | 寝息   | pa_sil.7 #45565e #b98a3e       | 70000 | 5 | 12.7mmの轟音が、遠くで大きな獣が息をついたほどの音になる。               | noi=-68 rec=-14 acc=7 han=-10 kg=1.3
    @ slot=mz fits=G sup=1 2x1
    mz_g_paint    | ペンキ缶の消音器     | 塗料缶 | pa_sil.5 #7f9a94 #c4823a *wave | 1400  | 1 | 船底塗料の缶を二つ重ねたもの。照準をすっかり隠すので、勘で撃つしかない。 | noi=-35 acc=-8 han=-8 kg=0.9
    mz_g_kamo     | 猟師の長い消音筒     | 猟筒   | pa_sil.6 #7a5236 #30373a       | 4200  | 2 | 鴨猟の苦情をなくすために作られた穴あき筒。撃っても次の群れが逃げない。   | 3x1 noi=-41 rng=4 han=-11 kg=1.05
    mz_g_hirabako | 平箱消音器           | 平箱   | pa_sil.9 #4f5a5d #a6402f       | 9000  | 3 | 銃身の下に膨らんだ平たい箱。上に出っ張らないので照星がそのまま使える。   | noi=-48 rec=-6 han=-8 kg=0.95
    mz_g_yozuri   | 散弾消音器「夜釣り」 | 夜釣り | pa_sil.3 #39454d #6fae9c       | 23000 | 4 | 散弾の輪を崩さずに音だけをほどく。岸壁の夜釣りほどにも人目を引かない。   | 3x1 noi=-59 acc=6 rec=-7 han=-9 kg=1.1
    // ---- compensators ----
    @ slot=mz fits=S kg=0.09
    mz_s_naname   | 斜め切り補正器       | 斜切り | pa_comp.2 #7d8685              | 450   | 1 | 鋼管の先を斜めに落としただけ。ガスが上へ抜けて、銃口の跳ねが少し減る。   | rec=-5 noi=3
    mz_s_nikou    | 二つ穴の補正器       | 二つ穴 | pa_comp #5e6a70 #b4682a        | 950   | 1 | 上面に四角い穴が二つ。拳銃の先に付けると、二発目の戻りがわかりやすい。   | rec=-8 noi=5 han=-2
    mz_s_uwanuki  | 上抜き補正器         | 上抜き | pa_comp.1 #8c7655 #434b4d      | 2700  | 2 | 三本の溝から火柱が立つ。夜は自分の目がくらむので、昼向き。               | rec=-12 stl=5 noi=8 han=-3
    mz_s_omori    | おもり付き補正器     | おもり | pa_comp.3 #8b9493 #3e5d6b      | 6400  | 3 | 射撃場の常連が使っていた競技用。下のおもりが前へ引き、構えが沈んで落ち着く。 | rec=-16 acc=4 stl=6 han=-7 kg=0.24
    mz_s_era      | 補正器「えら」       | えら   | pa_comp.4 #4b5a5d #c08a3e      | 8800  | 3 | 魚のえらに似た切れ込みが斜め後ろへガスを吐く。短機関銃の連射が素直になる。 | rec=-15 stl=9 noi=6 rng=-2 kg=0.12
    // ---- muzzle brakes ----
    @ slot=mz fits=M kg=0.14
    mz_m_sanshitsu | 三室制退器          | 三室   | pa_brake #6c7675               | 1250  | 1 | 隔壁を三枚立てただけの古い形。効き目は確かで、横にいる仲間は嫌がる。     | rec=-9 noi=9 han=-2
    mz_m_renkon   | 蓮根制退器           | 蓮根   | pa_brake.1 #a08a66 #5f6868     | 3100  | 2 | 蓮根のように穴だらけの筒。煤が詰まるので、針金で掃除してから売られる。   | rec=-12 stl=4 noi=9
    mz_m_yabane   | 矢羽根制退器         | 矢羽根 | pa_brake.2 #4e6a74 #8b9493     | 7400  | 3 | 後ろへ反った三対の羽根が反動を受け流す。袖を引っかけやすいのが難点。     | rec=-17 stl=5 noi=12 han=-4
    mz_m_madowaku | 制退器「窓枠」       | 窓枠   | pa_brake.3 #6b7a4e #c2933f     | 17500 | 4 | 大きな窓をひとつ開けた一体削り。連射しても照準が枠から出ていかない。     | rec=-22 acc=4 noi=12 han=-3 kg=0.17
    @ slot=mz fits=L kg=0.22
    mz_l_sanmai   | 三枚羽制退器         | 三枚羽 | pa_brake.5 #7a6552 #434b4d     | 3800  | 2 | 大きな小銃弾のための品。輪が三枚並び、撃つと左右の土埃がきれいに分かれる。             | rec=-13 noi=11 han=-3
    mz_l_souka    | 双胴制退器           | 双胴   | pa_brake.4 #5f6f79 #b9b2a0     | 9200  | 3 | 大砲の先をそのまま小さくした形。肩は楽になるが、耳栓なしでは撃ちたくない。 | rec=-19 noi=14 han=-4 kg=0.3
    mz_ml_dock    | 制退補正器「船渠」   | 船渠   | pa_brake.3 #3f6d70 #d6a63a     | 39000 | 5 | 黒崎の第三船渠で少数だけ削られた。小銃の口径を選ばず、銃口が水平に止まる。 | fits=M,L rec=-27 acc=9 stl=8 noi=8 kg=0.19
    @ slot=mz fits=X 2x1
    mz_x_hashigo  | はしご形制退器       | はしご | pa_brakex #6d7674 #a37b3c      | 4400  | 2 | 対物銃に付いていた純正品。角の塗装は、台車で引きずられて剥げている。     | rec=-14 noi=10 han=-4 kg=0.6
    mz_x_hire     | ひれ切り制退器       | ひれ切り | pa_brakex.2 #46606c #c4823a    | 10500 | 3 | 弧を描く溝が六本。ガスを斜め後ろに逃がし、射手の顔には当てない。         | rec=-19 stl=6 noi=11 han=-5 kg=0.65
    mz_x_kanatoko | 制退器「金床」       | 金床   | pa_brakex.1 #7a4a38 #8b9493    | 24500 | 4 | 造船所の鍛冶場で打たれた三段の塊。伏せて撃つと、銃が一寸も下がらない。   | rec=-25 acc=5 noi=13 han=-7 kg=0.8
    // ---- flash hiders ----
    @ slot=mz flash=1 kg=0.07
    mz_s_kohitsu  | 小径消炎器           | 小径   | pa_hider #7e8a88               | 480   | 1 | 拳銃弾用の小さな筒。銃口の火を散らし、暗がりで目を守る。                 | fits=S rec=-2
    mz_m_torikago | 鳥籠形消炎器         | 鳥籠   | pa_hider #5d5648 #30373a       | 750   | 1 | 小銃ならどれにも最初から付いている形。箱いっぱいで売りに出ることもある。 | fits=M rec=-3
    mz_l_nagamizo | 長溝消炎器           | 長溝   | pa_hider.3 #6a7472 #a37b3c     | 1500  | 1 | 細い溝を互い違いに切った長めの筒。古い軽機関銃から外されたもの。         | fits=L stl=4 han=-2 kg=0.13
    mz_m_mitsumata | 三つ又消炎器        | 三つ又 | pa_hider.1 #8b9493 #434b4d     | 2500  | 2 | 三本の爪がガスを割り、火はほとんど見えない。撃つと音叉のように鳴く。     | fits=M acc=4 noi=2
    mz_ml_rappa   | 円錐消炎器           | 円錐   | pa_hider.2 #59644a #5f6868     | 3200  | 2 | らっぱ形の覆い。短い銃身から出る大きな火球も、前にしか見えなくなる。     | fits=M,L stl=5 noi=3 han=-3 kg=0.2
    mz_m_nejiri   | ねじり四爪消炎器     | 四つ爪 | pa_hider.4 #3f5a6b #c9b37a     | 6900  | 3 | 爪を少しねじってガスに回転を与える。火が消えるうえ、銃口もふらつかない。 | fits=M rec=-7 acc=5 stl=4
    mz_l_hoozuki  | 消炎器「ほおずき」   | ほおずき | pa_hider.5 #434b4d #b8693f   | 14500 | 4 | 銅の口が焼けて、ほおずきの実の色になる。霧の中で撃っても輪郭が浮かばない。 | fits=L acc=9 rec=-7 stl=5 kg=0.2
    // ---- shotgun chokes ----
    @ slot=mz fits=G kg=0.1
    mz_g_han      | 半絞りチョーク       | 半絞り | pa_choke #8b9493 #bf9343 *2    | 480   | 1 | 刻み二本は半絞りの印。散弾の広がりがひとまわり小さくなる。               | acc=6 rng=3
    mz_g_zen      | 全絞りチョーク       | 全絞り | pa_choke #59666c #a6402f *4    | 2300  | 2 | 銃口を限界まで絞る。遠い的には届くが、近くでは外しやすい。               | acc=13 rng=9 mov=-5
    mz_g_anaaki   | 穴あきチョーク       | 穴あき | pa_choke.1 #a39a86 #434b4d     | 3400  | 2 | 絞りの手前でガスを抜き、跳ね上がりを殺す。射的場の貸し銃に付いていた。   | acc=6 rec=-10 noi=6
    mz_g_kamoguchi | 鴨口チョーク        | 鴨口   | pa_choke.2 #6f7a5c #30373a     | 5200  | 3 | 平たい口から散弾が横一文字に広がる。廊下で動く相手を逃がさない。         | mov=16 acc=-8 rng=-5
    mz_g_oniba    | 鬼歯チョーク         | 鬼歯   | pa_choke.3 #8d5a40 #3a4142     | 7600  | 3 | 扉の蝶番に押し当てるための歯。隙間からガスが逃げ、反動も軽くなる。       | rec=-14 stl=6 acc=3 noi=7 kg=0.18
    mz_g_kahen    | 可変チョーク         | 可変   | pa_choke.4 #7d8f92 #c2933f     | 15500 | 4 | 目盛り環を回すと絞りが五段に変わる。環の潮錆を落とせばまだ正確だ。     | acc=16 rng=11 rec=-4 kg=0.2
    // ---- barrel shrouds ----
    @ slot=mz 2x1
    mz_g_kihada   | 木肌の放熱筒         | 木筒   | pa_shroud.2 #83562f #8b9493    | 1100  | 1 | 猟銃の先台を継ぎ足した木の筒。銃身が焼けても素手で押さえていられる。     | fits=G stl=7 han=-3 kg=0.4
    mz_s_anaaki   | 穴あき放熱筒         | 放熱筒 | pa_shroud #6b777a #434b4d      | 2400  | 2 | 短機関銃の銃身を包む古い流儀の筒。撃ち続けても狙いが熱で流れない。       | fits=S stl=9 rel=4 han=-4 kg=0.35
    mz_m_hanwari  | 半割り放熱覆い       | 半割り | pa_shroud.1 #7d7256 #5f6868    | 4100  | 2 | 銃身の上半分だけを覆う鉄板。立ちのぼる陽炎が照準の邪魔をしなくなる。     | fits=M,L acc=5 stl=7 han=-4 kg=0.3

    // ==== sights: irons ====
    @ slot=st fits=long kg=0.06
    st_iron_kae   | 替えの照門と照星     | 替え   | pa_iron #6b777a                | 350   | 1 | 落として曲げた客のための交換品。新しいだけで、狙いは少し良くなる。       | acc=4
    st_iron_tama  | 真鍮玉の照星         | 真鍮玉 | pa_iron.4 #59636a #c9a14a      | 700   | 1 | 猟師の仕事。夕方の薄明かりでも、真鍮の玉だけは光を拾う。                 | acc=4 mov=3
    st_iron_kitou | 起倒式照門           | 起倒式 | pa_iron.2 #6a7358 #8b9493      | 950   | 1 | 指で起こし、使わないときは寝かせておく。布に引っかからないのが取り柄。   | acc=3 han=5
    st_iron_yurei | 幽霊環の照門         | 幽霊環 | pa_iron.1 #54646c #d9d2bd      | 1900  | 2 | 大きな環は覗くとぼやけて消え、照星だけが残る。動く相手に向く。           | acc=3 mov=9
    st_iron_shuko | 集光リブ照準具       | 集光   | pa_iron.3 #434b4d #6fc07a      | 2700  | 2 | 緑の樹脂棒が昼の光を集める。霧の日でもぼんやり光って、目印になる。       | acc=6 mov=5
    st_iron_yako  | 夜光の照門と照星     | 夜光   | pa_iron #3b4648 #7fe0a0        | 3900  | 2 | 警備隊が夜番の銃に付けた夜光塗料入り。日付の銘は消えても、点はまだ光っている。   | acc=7 mov=4 han=2
    st_iron_hyoshaku | 千メートル表尺    | 表尺   | pa_iron.6 #6a5a48 #a9b0aa      | 4300  | 3 | 坂を滑る駒で距離を合わせる旧式の照尺。数字は千まであるが、まず当たらない。 | acc=9 rng=7 han=-2 kg=0.12
    st_iron_kyogi | 競技用の環孔照門     | 環孔   | pa_iron.1 #7a4f3a #c9b37a      | 6800  | 3 | 県の射撃大会で使われた精密照門。微調整の刻みに、持ち主の鉛筆書きが残る。 | acc=14 mov=-3 kg=0.1
    @ slot=st fits=hand kg=0.04
    st_h_santen   | 白い三点照準         | 三点   | pa_iron.5 #5a666a #e4ddcc      | 320   | 1 | 白い点を三つ横に並べるだけ。拳銃を初めて持つ客にも説明がいらない。       | acc=4
    st_h_akabo    | 赤棒の拳銃照準具     | 赤棒   | pa_iron.3 #66645a #e0563f      | 1400  | 1 | 集光棒は釣り竿の穂先から取ったもの。視界の下で赤い点がちらつく。         | acc=4 mov=5
    st_h_yako     | 夜光三点照準         | 夜光点 | pa_iron.5 #374548 #7fe0a0      | 2300  | 2 | 港湾警備隊の夜勤用。暗い階段でも、三つの緑の点が手元を教えてくれる。     | acc=6 mov=5
    st_h_kinkanmuri | 金文字の調整照門   | 調整門 | pa_iron.6 #3a4142 #cfa24a      | 4600  | 3 | 左右と上下を爪で送れる競技拳銃の照門。目盛りに金を流してある。           | acc=12 stl=3
    // ==== red dots ====
    @ slot=st fits=hand zoom=1.1 kg=0.06
    st_dot_mame   | 豆電球サイト         | 豆電球 | pa_dot #7a6b4e #ff9a3a         | 900   | 1 | 電飾の豆電球を薄いガラスに映しただけの手作り品。点が少し滲む。           | acc=4 mov=5 han=-2
    st_dot_gokaku | 五角窓の小型サイト   | 五角窓 | pa_dot.5 #59666c               | 1700  | 1 | 縁を五角に落として服に引っかからない。山形の印は、慣れると見やすい。     | acc=5 mov=6 rel=-2
    st_dot_keshi  | 芥子粒ドットサイト   | 芥子粒 | pa_dot #86795a #63d67a         | 3300  | 2 | 緑の点は芥子粒ほど。遠い的を隠さないので、丁寧に狙う客が選ぶ。           | acc=9 mov=5 han=-2
    st_dot_wa     | 拳銃用の筒形ドット   | 小筒   | pa_dot.6 #707d80               | 3000  | 2 | 厚い環に守られたレンズ。何度落としても、点の位置だけは動かない。         | acc=6 mov=7 han=-3 kg=0.09
    st_dot_rinko  | 蓄光目盛りの小照準器 | 蓄光   | pa_dot.6 #4a4538 #8fe08a       | 2800  | 2 | 電池のいらない蓄光目盛り。昼のうちに日に当てておけば、明け方まで持つ。         | acc=6 mov=5 rel=2 kg=0.08
    st_dot_mitsupu | 密閉型の拳銃ドット  | 密閉型 | pa_dot.2 #566069               | 8200  | 3 | 発光部まで箱に収めたので、霧の水滴が光を散らさない。電池は横から替える。 | acc=10 mov=10 han=-2 kg=0.08
    st_dot_yakochu | 小型ドット「夜光虫」 | 夜光虫 | pa_dot #37606a #7fe8d6         | 19000 | 4 | 波打ち際の夜光虫と同じ青緑の点。暗さに合わせて、ひとりでに明るさを変える。 | acc=13 mov=13 han=3 kg=0.05
    st_dot_ichiban | 小型ドット「一番星」 | 一番星 | pa_dot.5 #a58c4c #ffd36a       | 36000 | 5 | 時計職人が枠を削り、眼鏡職人が硝子を磨いた。抜いた瞬間、もう点が合っている。 | acc=18 mov=19 han=7 kg=0.05
    @ slot=st fits=long zoom=1.1 kg=0.14
    st_dot_shiosabi | 潮錆のドットサイト | 潮錆   | pa_dot.2 #8a5338 #ff5a45         | 850   | 1 | 岸壁に置き忘れられていた品。錆は表だけで、点はまだ灯る。                 | acc=4 mov=5 rel=-2
    st_dot_kowan  | 港湾局の筒形ドット   | 港湾局 | pa_dot.1 #7c8784               | 1750  | 1 | 監視艇の信号銃に付いていた頑丈な筒。視野は狭いが、水に浸けても平気だ。   | acc=6 mov=4 kg=0.2
    st_dot_maru   | 丸窓ドットサイト     | 丸窓   | pa_dot.3 #6f7c80 #4f6a78       | 1650  | 1 | 舷窓を小さくしたような丸い硝子。根元のつまみで点の濃さを変える。         | acc=5 mov=7
    st_dot_hiromado | 広窓ドットサイト   | 広窓   | pa_dot.4 #5d6545               | 3600  | 2 | 横に広い硝子で両側まで見渡せる。屋根の小さな太陽電池は、霧の日には弱い。 | acc=6 mov=11 han=-2
    st_dot_midori | 緑点の筒形ドット     | 緑点   | pa_dot.1 #a18c60 #6fe07a       | 3900  | 2 | 赤い光が見えにくい客のために緑に替えられた一本。朝の霧にもよく映える。   | acc=9 mov=6 han=-1 kg=0.18
    st_dot_ukidama | ドットサイト「浮き玉」 | 浮き玉 | pa_dot.6 #4d7a68 #ffb24a     | 4400  | 2 | 漁網の浮き玉を溶かした硝子がはまっている。緑がかった視界に点が灯る。     | acc=8 mov=9
    st_dot_hidamari | 太陽電池サイト「陽だまり」 | 陽だまり | pa_dot.4 #98886a #ff6a4a | 7200 | 3 | 上面の電池だけで動き、晴れた日は切れ知らず。拳銃にも小銃にも載る。       | fits=hand,long acc=10 mov=10 rel=3 kg=0.09
    st_dot_sokohako | 装甲箱のドットサイト | 装甲箱 | pa_dot.2 #6b7550 #ff5a45      | 9500  | 3 | 五ミリの鋼板で囲ったウォーデンの車載品。落ちた瓦礫のほうが欠けたという。 | acc=11 mov=10 rel=4 han=-4 kg=0.3
    st_dot_seishiki | 警備隊制式ドット   | 制式   | pa_dot.1 #3f566b #ff5a45       | 17500 | 4 | 封鎖線の本隊だけに支給された筒形。覗き直しても、点が目に吸い付いてくる。 | acc=14 mov=14 stl=5 kg=0.19
    st_dot_koro   | ドットサイト「航路標識」 | 航路 | pa_dot.3 #b0472f #7ff0b0      | 41000 | 5 | 灯浮標の技師が組んだ赤い丸窓。濃い霧の中でも点の芯が滲まない。           | acc=19 mov=20 han=4 stl=5 kg=0.13
    // ==== window sights ====
    @ slot=st fits=long zoom=1.15 kg=0.24
    st_holo_denchi | 電池胴の窓サイト    | 電池胴 | pa_holo.1 #6a6f66              | 1800  | 1 | 手前の太い筒は単三電池が二本。どこでも手に入る電池で動くのが強み。       | acc=5 mov=8 han=-3
    st_holo_wa    | 環と点の窓サイト     | 環点窓 | pa_holo #57666c                | 4200  | 2 | 大きな環で相手を囲み、中の点で撃つ。近い相手には環だけで間に合う。       | acc=6 mov=12 han=-3
    st_holo_kohaku | 琥珀硝子の照準器    | 琥珀   | pa_holo.4 #62594a #ff6f3a      | 4000  | 2 | 覆いのない斜めの琥珀硝子。視界は広いが、雨の日は袖で拭きながらになる。   | acc=5 mov=11 rel=-2 kg=0.16
    st_holo_kamaboko | かまぼこ窓サイト  | かまぼこ | pa_holo.2 #7b8583 #ff5a45    | 7400  | 3 | 半円の窓に十字が浮かぶ。漁協の売店で名が付いて、そのまま広まった。       | acc=9 mov=13 han=-3
    st_holo_mimi  | 耳付きの窓サイト     | 耳付き | pa_holo.3 #4b5450 #ff7a4a      | 9300  | 3 | 左右の鉄の耳が、倒れたときに硝子を守る。小さな表示が電池の残りを教える。 | acc=11 mov=13 rel=3 han=-5 kg=0.32
    st_holo_te    | 拳銃用の小窓サイト   | 小窓   | pa_holo.1 #a18d66 #5fd0e0      | 8600  | 3 | 窓の広さを拳銃の上に無理やり載せたもの。抜きにくいが、狙いは早い。       | fits=hand acc=9 mov=16 han=-6 kg=0.13
    st_holo_shinkiro | 窓サイト「蜃気楼」 | 蜃気楼 | pa_holo.3 #a08a62 #7fd8ff     | 21500 | 4 | 海の上に浮く街のように、青い環が宙に立つ。硝子が割れても残りの片で狙える。 | acc=14 mov=18 rel=5 han=-2
    st_holo_shiranui | 窓サイト「不知火」 | 不知火 | pa_holo.2 #4a3a4a #ffb04a     | 52000 | 5 | 沖に灯る怪火の名をもらった。印は撃つ相手までの距離に合わせて縮んでいく。 | zoom=1.25 acc=19 mov=23 stl=7 kg=0.22
    // ==== prism sights ====
    @ slot=st fits=long zoom=1.3 kg=0.3
    st_pr_binzoko | 瓶底の手製照準器     | 瓶底   | pa_prism.2 #7a5236 #7fb08a     | 750   | 1 | 一升瓶の底を磨いて木箱にはめたもの。景色は歪むが、中心だけはよく見える。 | zoom=1.2 acc=5 han=-5 rel=-3 kg=0.35
    st_pr_kumori  | 曇ったプリズム照準器 | 曇り   | pa_prism #7d7a66 #8e3f2f       | 1500  | 1 | 中に霧が入って端が白く曇っている。それでも裸眼よりは遠くが見える。       | acc=5 han=-4
    st_pr_zundo   | 寸胴プリズム照準器   | 寸胴   | pa_prism.3 #5e6a6e #a37b3c     | 2900  | 2 | 茶筒ほどの長さに三角の硝子が詰まっている。目を寄せて使う。               | acc=8 mov=3 han=-4
    st_pr_kusabi  | くさび形プリズム照準器 | くさび | pa_prism #4f5d52 #ff5a45       | 3900  | 2 | 前へ広がるくさび形の胴。電池が切れても、硝子に刻んだ印は残る。               | acc=9 rel=3 han=-5
    st_pr_te      | 拳銃用プリズム照準器 | 拳銃用 | pa_prism.3 #86795f #434b4d     | 6200  | 3 | 腕を伸ばしたまま覗けるように焦点を遠くへ取ってある。拳銃が少し重くなる。 | fits=hand acc=14 rng=4 han=-6 kg=0.18
    st_pr_akari   | 灯り取りプリズム照準器 | 灯り取 | pa_prism.1 #4a5658 #e8553c    | 8700  | 3 | 背中の赤い棒が空の光を集め、中の印を照らす。暗い船倉では棒が眠る。       | zoom=1.35 acc=12 mov=4 han=-5 kg=0.38
    st_pr_oki     | 沖見プリズム照準器   | 沖見   | pa_prism.1 #6b7450 #e0a03a     | 10600 | 3 | 見張り番が船影を数えるのに使った倍率高めの型。目当ては少し暗い。         | zoom=1.5 acc=15 rng=4 han=-8 mov=-3 kg=0.42
    st_pr_hako    | 箱形プリズム照準器   | 箱形   | pa_prism.2 #738086 #d9d2bd *shield | 7900 | 3 | 上に予備の照星まで付いた箱。どちらかが壊れても、もう一方で帰ってこられる。 | zoom=1.4 acc=11 rel=5 han=-6 kg=0.4
    st_pr_tebako  | 切替式プリズム「汐見」 | 汐見 | pa_prism.3 #3f6468 #d0a040     | 18500 | 4 | 上のつまみを倒すと等倍から遠見に変わる。扉を抜けてすぐ岸壁を狙える。     | zoom=1.5 acc=15 mov=6 han=-4 kg=0.36
    st_pr_tsuru   | 箱形プリズム「鶴」   | 鶴     | pa_prism.2 #3c4752 #e4ddcc *crane | 22500 | 4 | 老舗の光学工場が閉まる前の最後の品番。隅まで歪みのない像が見える。       | zoom=1.5 acc=19 rng=6 han=-5 kg=0.35
    // ==== scopes ====
    @ slot=st fits=long 2x1
    st_sc_kizu    | 傷だらけの猟用スコープ | 猟用 | pa_scope #75604a #5f6868       | 1600  | 1 | 藪で擦れて黒染めが剥げている。右下の傷を避けて覗くこと。                 | zoom=1.6 acc=7 han=-7 mov=-5 kg=0.5
    st_sc_teiban  | 四倍固定スコープ     | 四倍   | pa_scope #5b686c #8b9493       | 4300  | 2 | 倍率を変えられない代わりに狂わない。精密射手銃を買う客への最初の勧め。   | zoom=1.7 acc=12 rng=4 han=-7 mov=-6 kg=0.52
    st_sc_sokuryo | 測量技師の望遠鏡     | 測量鏡 | pa_scope.4 #6a4a34 #bf9343     | 3400  | 2 | 真鍮の望遠鏡に台座を付けたもの。十字線は蜘蛛の糸で張ってある。           | zoom=1.7 acc=10 rng=5 han=-6 mov=-7 rel=-2 kg=0.45
    st_sc_tentai  | 天体望遠鏡の改造品   | 天体鏡 | pa_scope.4 #d9d2bd #3e5d6b     | 4100  | 2 | 小学校の理科室にあった白い筒。月の海は見えても、近くの扉は見えない。     | 3x1 zoom=1.9 acc=9 rng=6 han=-12 mov=-10 kg=0.8
    st_sc_ashibumi | 可変スコープ「足場」 | 足場  | pa_scope.1 #64706a #b4682a     | 8900  | 3 | 等倍からひとひねりで六倍へ。足場の上と下を同じ銃で見張るための一本。       | zoom=1.6 acc=12 mov=3 han=-6 kg=0.55
    st_sc_kanpan  | 甲板見張りのスコープ | 甲板   | pa_scope.2 #4d6473 #a9b4ae     | 9700  | 3 | 大きな対物レンズが薄明かりを集める。夕暮れの一時間だけ、よそより長い。   | zoom=1.8 acc=15 rng=5 han=-10 mov=-6 kg=0.75 nv=8
    st_sc_gomu    | ゴム装甲スコープ     | ゴム装 | pa_scope.6 #5c6b4a #30373a     | 9900  | 3 | 分厚いゴムで包まれ、岩場に落としても零点がずれない。古い長靴の匂いがする。 | zoom=1.8 acc=13 rel=6 han=-9 mov=-5 kg=0.8
    st_sc_hiyoke  | 日除け筒付きスコープ | 日除け | pa_scope.3 #7a7d78 #434b4d     | 10800 | 3 | 前に伸びた筒と蜂の巣の蓋が照り返しを殺す。こちらの居場所が光で知れない。 | 3x1 zoom=1.9 acc=16 rng=5 han=-12 mov=-8 kg=0.9
    st_sc_sabaku  | 砂色の長距離スコープ | 砂色   | pa_scope #a9966c #6e5a42       | 11000 | 3 | 霧浜には砂漠などないのに砂色。どこかの倉庫で箱ごと余っていたらしい。     | 3x1 zoom=2 acc=14 rng=8 han=-13 mov=-9 kg=0.95
    st_sc_kenju   | 拳銃用スコープ       | 拳銃鏡 | pa_scope.7 #8a9391 #3a4142     | 7300  | 3 | 腕を伸ばした先で像が結ぶ特殊なレンズ。回転式に載せて鹿を撃つ人がいた。   | fits=hand zoom=1.6 acc=17 rng=8 han=-14 mov=-8 kg=0.3
    st_sc_tobi    | 可変スコープ「鳶」   | 鳶     | pa_scope.1 #8c7446 #434b4d     | 23500 | 4 | 輪を描く鳶のように、広く見てから一点へ寄る。つまみは手袋でも回る。       | zoom=1.8 acc=18 mov=5 stl=5 han=-5 kg=0.5
    st_sc_yagura  | スコープ「物見櫓」   | 物見櫓 | pa_scope.2 #6b5a4a #b0b6b0     | 24500 | 4 | 給水塔から港の端までを見張った銃のもの。横風の目盛りまで刻んである。     | 3x1 zoom=2 acc=20 rng=10 han=-12 mov=-8 kg=0.95
    st_sc_sokkyo  | 測距スコープ         | 測距   | pa_scope.5 #4a5356 #6b7450     | 26000 | 4 | 上の箱が距離を測り、窓に数字を出す。計算の苦手な狙撃手ほど手放さない。   | zoom=1.9 acc=22 rng=8 han=-11 kg=0.9
    st_sc_misaki  | スコープ「岬」       | 岬     | pa_scope.3 #35505c #c9a14a *tower | 62000 | 5 | 灯台の硝子を磨いた工房の最高級品。霧の向こうの人影の、まつ毛まで見える。 | 3x1 zoom=2.1 acc=28 rng=14 han=-9 mov=-5 kg=0.8
    // ==== light amplifying and thermal ====
    @ slot=st fits=long 2x1
    st_nt_yomawari | 増光スコープ「夜回り」 | 夜回り | pa_night                      | 10800 | 3 | 星明かりを何千倍にもして緑の像を結ぶ。電池箱が唸るので、耳元が落ち着かない。 | zoom=1.6 acc=13 mov=4 han=-9 kg=1 nv=28
    st_nt_futatsume | 二つ目の増光照準器  | 二つ目 | pa_night.3 #55636b #7fd0c0     | 20500 | 4 | 上の目で光を集め、下の目で像を作る。夜の埠頭が昼過ぎほどの明るさになる。 | zoom=1.8 acc=19 mov=6 han=-9 kg=1.1 nv=34
    st_th_koba    | 工場用の熱画像照準器 | 工場用 | pa_therm #a5803a #d06a35       | 10900 | 3 | 製油所で配管の漏れを探していた機械。霧の中の人も、熱い管と同じ色に映る。 | 1x1 heat=6 zoom=1.1 acc=4 han=-8 kg=0.6
    st_th_te      | 拳銃用の熱画像照準器 | 熱拳銃 | pa_therm.1 #4c5a60 #e08a3a     | 19500 | 4 | 切手ほどの画面に体温が浮かぶ。電池の減りが早く、手の中がほんのり温かい。 | 1x1 fits=hand heat=6 zoom=1.1 acc=7 mov=5 han=-6 kg=0.2
    st_th_maeoki  | 前置き熱画像筒       | 前置き | pa_therm.2 #5f6b4c #b85fa0     | 24500 | 4 | 照星の前に置いて使う筒。覗き方を変えずに、霧だけが薄くなったように見える。 | 1x1 heat=8 zoom=1.15 acc=8 han=-7 kg=0.55
    st_th_yokogamen | 横画面の熱画像照準器 | 横画面 | pa_night.2 #59646a #d06a35    | 26000 | 4 | 横に開く画面のおかげで、顔を出さずに角の向こうを狙える。壊れやすい。     | heat=9 zoom=1.4 acc=9 mov=5 han=-10 rel=-4 kg=1
    st_th_onmiya  | 熱画像スコープ「埋み火」 | 埋み火 | pa_night.1 #3f4648 #e0873a     | 64000 | 5 | 灰の下の火種を見分けるように、霧の奥の体温を拾う。封鎖本部の備品札付き。 | heat=11 zoom=1.8 acc=18 han=-9 kg=1.1
    st_th_iwana   | 熱画像スコープ「千里」 | 千里 | pa_night.3 #8a7a58 #c65fa8     | 70000 | 5 | 海難救助のヘリが、波間の人を探すのに使った目。陸ではもっと静かに使われる。 | 3x1 heat=14 zoom=2 acc=21 han=-14 mov=-6 kg=1.5

    // ==== magazines: pistols ====
    @ slot=mag fits=hnd kg=0.09
    mag_hnd_std   | ハウンド用の油紙弾倉 | 15発   | pa_magp #6b777a                | 420   | 1 | 油紙に包まれたままの予備品。ばねが若いので、最後の一発まで素直に上がる。 | mag=15 rld=7 rel=4
    mag_hnd_light | ハウンド用の軽量弾倉 | 12発   | pa_magp.6 #b3bab5              | 1300  | 2 | 弾を三発あきらめて短く軽くしたニッケル仕上げ。抜き撃ちの客が好む。       | mag=12 rld=8 han=10 kg=0.06
    mag_hnd_loop  | ハウンド用の引き輪弾倉 | 早抜15 | pa_magp.5 #5d6545 #ff7a3a      | 2600  | 2 | 底の輪に指をかけて一気に引き抜く。輪はパラシュートの紐を編んだもの。     | mag=15 rld=18 han=-2
    mag_hnd_long  | ハウンド用の長弾倉   | 24発   | pa_magp.2 #7a6a50 #c9a14a      | 3000  | 2 | 銃把から指三本ぶんはみ出す。懐には入らないが、角をひとつ余分に曲がれる。 | 1x2 mag=24 han=-7 rld=-3 kg=0.16
    mag_hnd_drum  | ハウンド用の円盤弾倉 | 40発   | pa_drum.3 #596468 #a37b3c      | 9000  | 3 | 拳銃の下に茶碗ほどの円盤がぶら下がる。見た目は冗談でも、四十発は本物だ。 | 1x2 mag=40 han=-18 rld=-14 rel=-6 stl=4 kg=0.5
    @ slot=mag fits=kwz kg=0.05
    mag_kwz_std   | カワズ用の薄型弾倉   | 8発    | pa_magp.6 #39474b #d9824e | 300   | 1 | 手のひらに隠れる薄さ。靴下に一本忍ばせておく客もいる。                   | mag=8 rld=7 han=3
    mag_kwz_kagi  | カワズ用の指掛け弾倉 | 10発   | pa_magp.4 #6a7472 #272b2b      | 1200  | 2 | 余った小指を底のかぎに掛ける。二発増えて、握りも決まる。                   | mag=10 stl=6 han=-3 kg=0.07
    mag_kwz_long  | カワズ用の継ぎ足し弾倉 | 14発 | pa_magp.1 #59636a #3e5d6b      | 2900  | 2 | 弾倉を二本切って溶接した力作。小さな銃から、不釣り合いに長い尾が出る。   | 1x2 mag=14 han=-9 rel=-3 kg=0.1
    @ slot=mag fits=gul kg=0.08
    mag_gul_std   | カモメ用の配給弾倉   | 20発   | pa_magp #2f6288 #efe8d2 | 650   | 1 | 白い番号が振られた警備隊の配給品。帳簿の上では、すべて海に沈んでいる。   | mag=20 rld=7 rel=4
    mag_gul_usu   | カモメ用の緩衝底弾倉 | 緩衝20   | pa_magp.1 #86795a #6f8f3f      | 1900  | 2 | ゴムの底は、空の弾倉をコンクリートに落としても割れないため。差し込みやすい。 | mag=20 rld=12 rel=3 han=-1
    mag_gul_loop  | カモメ用の組み紐弾倉 | 早抜20   | pa_magp.5 #4a5356 #6fc0b0      | 4000  | 3 | 組み紐の輪は、手袋をしたまま引ける大きさ。拾い直すときも楽だ。           | mag=20 rld=20 han=-2
    mag_gul_clear | カモメ用の透明長弾倉 | 30発   | pa_magp.3 #8fa39a              | 5600  | 3 | 三十発が行儀よく並んで見える。残りを数えなくていいのは、案外心強い。     | 1x2 mag=30 rld=4 han=-7 kg=0.16
    // ==== magazines: submachine guns ====
    @ slot=mag fits=wsp kg=0.18
    mag_wsp_std   | ワスプ用の刻印弾倉   | 30発   | pa_mags #76827f                | 550   | 1 | 工場の刻印がまだ読める鋼板弾倉。角の曲がったものは混ざっていない。       | mag=30 rld=7 rel=4
    mag_wsp_tab   | ワスプ用の橙帯弾倉   | 早抜30   | pa_mags.4 #6b7450 #ff7a3a      | 2700  | 2 | 底の輪を引くと、空の弾倉が音もなく抜ける。帯の色で向きがわかる。         | mag=30 rld=18 han=-2
    mag_wsp_twin  | ワスプ用の抱き合わせ弾倉 | 二本30 | pa_mags.3 #55605f #a5803a    | 3300  | 2 | 二本を金具で留めてある。差し替えは手首を返すだけ、代わりに銃が片寄る。   | mag=30 rld=25 han=-10 kg=0.4
    mag_wsp_long  | ワスプ用の長弾倉     | 45発   | pa_mags.1 #6e6552 #c9a14a      | 4100  | 3 | 腹ばいで撃つと地面につかえる長さ。立って撃つなら文句はない。             | 1x2 mag=45 han=-8 rld=-4 kg=0.3
    mag_wsp_drum  | ワスプ用の双子ドラム | 80発   | pa_drum.1 #5b686c #a37b3c      | 13500 | 4 | 左右の円盤から交互に弾が上がる。背負い袋に入れると、かたかた鳴って困る。 | 2x2 mag=80 han=-17 rld=-18 stl=8 rel=-4 kg=1.1
    @ slot=mag fits=trn kg=0.15
    mag_trn_std   | ウミツバメ用の弾倉   | 20発   | pa_mags.5 #5d8780 #c4ebe1      | 900   | 1 | 巡視艇の救命箱に銃と一緒に入っていた。塩を落とせば新品と変わらない。     | mag=20 rld=6 rel=5
    mag_trn_tab   | ウミツバメ用の底布弾倉 | 早抜20   | pa_mags.4 #3f5a5c #7fd8c0      | 3400  | 2 | 底布が弾倉の触れ合う音を消す。静かな銃には、静かな替え方が要る。         | mag=20 rld=17 noi=-3
    mag_trn_long  | ウミツバメ用の長弾倉 | 32発   | pa_mags #4d6e70 #a9b4ae        | 5200  | 3 | 静かなまま、もう十二発。消音の利点を捨てずに長く撃てる。                 | 1x2 mag=32 han=-6 rld=-3 kg=0.24
    @ slot=mag fits=tob kg=0.17
    mag_tob_std   | トビウオ用の透明弾倉 | 40発   | pa_mags.2 #8c9aa0 #3e5d6b      | 1200  | 1 | 細い弾が二列に並ぶ。樹脂は少し黄ばんだが、残りはちゃんと見える。         | mag=40 rld=6 rel=3
    mag_tob_short | トビウオ用の短弾倉   | 25発   | pa_mags.1 #8a8168 #434b4d      | 2000  | 2 | 銃把からはみ出さない短さ。運転席や船倉のはしごでつかえない。             | mag=25 han=13 rld=8 kg=0.1
    mag_tob_long  | トビウオ用の長弾倉   | 60発   | pa_mags.2 #a59a78 #c4502f      | 6100  | 3 | 透明な壁の中を六十発がせり上がっていく。満杯だと、装填の指が痛くなる。   | 1x2 mag=60 han=-9 rld=-5 kg=0.33
    mag_tob_snail | トビウオ用の巻貝弾倉 | 90発   | pa_drum.4 #6d7a5c #d6a63a      | 17000 | 4 | 渦を巻く溝を弾が一列で登ってくる。砂をひと粒入れたら、分解して掃除だ。   | 2x2 mag=90 han=-15 rld=-20 rel=-7 stl=6 kg=0.9
    // ==== magazines: shotguns ====
    @ slot=mag fits=mul 2x1 kg=0.25
    mag_mul_bane  | ミュール用の強ばね筒 | 7発    | pa_tube.1 #8b9493 #d0562f      | 900   | 1 | へたった送りばねを替え、筒を一発ぶん継いだもの。冷えた朝も詰まらない。   | mag=7 rel=6 rld=4
    mag_mul_tube  | ミュール用の延長筒   | 8発    | pa_tube #6f7a6a                | 2100  | 2 | 銃身と同じ長さまで筒を伸ばし、金具で束ねる。先が重いぶん、跳ねにくい。   | mag=8 rec=-4 han=-5 kg=0.4
    mag_mul_soten | ミュール用の早込め筒 | 早込6 | pa_tube.3                      | 6800  | 3 | 六発を詰めた透明な筒。腹に当てて押し込めば、終わる頃には構えている。     | mag=6 rld=26 han=-4 kg=0.3
    mag_mul_tanso | ミュール用の炭素延長筒 | 10発 | pa_tube.2 #4a5054 #c4702f      | 14500 | 4 | 釣り竿職人が巻いた炭素繊維の長筒。十発入って、鋼の八発筒より軽い。       | 3x1 mag=10 rld=5 han=-3 kg=0.35
    @ slot=mag fits=cor kg=0.35
    mag_cor_tube  | ウミウ用の延長筒     | 9発    | pa_tube #4f6a78 #b9b2a0        | 2400  | 2 | 艤装工が船のパイプから切り出した継ぎ筒。ねじ山は船用の規格のままだ。     | 2x1 mag=9 rel=3 han=-5
    mag_cor_hako  | ウミウ用の箱弾倉     | 10発   | pa_magsg #5f6f79 #a6402f       | 4600  | 3 | 筒をやめて箱にする改造部品。側面の窓から、赤い薬きょうが覗く。 | 1x2 mag=10 rld=14 han=-7 kg=0.45
    mag_cor_loop  | ウミウ用の引き輪箱弾倉 | 早抜8  | pa_magsg.2 #7a7456 #3f6f8a     | 7700  | 3 | 八発の短い箱に引き輪が付く。散弾銃の弾込めに泣いた客ほど笑顔になる。     | mag=8 rld=25 han=-3 rel=-2
    mag_cor_drum  | ウミウ用の大円盤弾倉 | 20発   | pa_drum.5 #4b5a5d #b5482f      | 23500 | 4 | 二十発の散弾が時計の数字のように並ぶ。持って走るには覚悟が要る。         | 2x2 mag=20 rld=-8 han=-20 rel=-6 rec=-5 kg=1.6
    // ==== magazines: rifles ====
    @ slot=mag fits=kes kg=0.2
    mag_kes_std   | ケストレル用の鋼弾倉 | 30発   | pa_magc #808b88                | 700   | 1 | 港のどの露店にも積んである三十発。凹みを木槌で戻した跡も、愛嬌のうちだ。 | mag=30 rld=5 rel=4
    mag_kes_short | ケストレル用の短弾倉 | 20発   | pa_magb.1 #8c8468 #bf9343      | 1100  | 1 | 伏せても地面につかえない二十発。昔の兵隊は、こちらを長く惜しんだ。       | mag=20 han=8 acc=2 kg=0.14
    mag_kes_window | ケストレル用の樹脂弾倉 | 樹脂30 | pa_magc.2 #6b7a52             | 2400  | 2 | 格子の補強が入った樹脂製。踏んでも割れず、冬に触っても冷たくない。       | mag=30 rld=9 han=6 rel=3 kg=0.13
    mag_kes_loop  | ケストレル用の早抜き弾倉 | 早抜30 | pa_magc.4 #59666c #ff7a3a    | 3700  | 2 | 弾入れの奥からでも、輪さえ触れれば引き出せる。霧の中では手探りが頼り。   | mag=30 rld=19 han=-2
    mag_kes_long  | ケストレル用の長弾倉 | 45発   | pa_magc.1 #8a7a5a #c9a14a      | 6500  | 3 | 軽機関銃の代わりに抱えていった班があったという。窓から残りが読める。     | 1x2 mag=45 han=-7 rld=-4 kg=0.32
    mag_kes_drum  | ケストレル用のドラム | 75発   | pa_drum #6a6f5a #a9b0aa        | 24000 | 4 | ぜんまいを巻いてから弾を詰める。巻き忘れると、ただの重い鍋になる。       | 2x2 mag=75 han=-17 rld=-18 rec=-6 rel=-4 kg=1.4
    @ slot=mag fits=kum kg=0.26
    mag_kum_std   | クマタカ用の赤茶弾倉 | 30発   | pa_magc.1 #a5532f #bf9343      | 750   | 1 | 赤茶けた樹脂は古い電話機と同じ素材。角が丸くなるまで使い回されてきた。   | mag=30 rld=5 rel=5
    mag_kum_loop  | クマタカ用の輪付き弾倉 | 早抜30 | pa_magc.4 #7a4a34 #e8c04a      | 3500  | 2 | 前を引っかけて回し込む銃だから、底の輪があると抜くのがずっと早い。       | mag=30 rld=18 han=-2
    mag_kum_twin  | クマタカ用の逆さ束ね弾倉 | 束ね30 | pa_magc.5 #8c5a3c #c9bfa6    | 3900  | 2 | 上下を逆にして布テープで巻いた二本組。下の口に泥が入りやすい。           | mag=30 rld=24 han=-9 rel=-3 kg=0.55
    mag_kum_long  | クマタカ用の長弾倉   | 45発   | pa_magc #6e6a58 #434b4d        | 6200  | 3 | 分隊の支援銃に付いていた四十五発。長く反った形で、壁に立てかけやすい。   | 1x2 mag=45 han=-8 rld=-5 rel=2 kg=0.42
    mag_kum_drum  | クマタカ用のドラム   | 75発   | pa_drum.2 #59524a #c2933f      | 25500 | 4 | 透明な蓋の下で弾が渦を巻く。詰め終わるまでに、湯のみの茶が冷める。       | 2x2 mag=75 han=-18 rld=-19 rec=-7 kg=1.7
    @ slot=mag fits=vul kg=0.3
    mag_vul_std   | ヴァルチャー用の弾倉 | 20発   | pa_magb #6b777a                | 950   | 1 | 厚い鋼板に深い溝。空でも重いのは、中の大きな弾を支えるためだ。           | mag=20 rld=5 rel=5
    mag_vul_light | ヴァルチャー用の肉抜き弾倉 | 肉抜20 | pa_magb.2 #b0b6b0           | 4300  | 3 | 軽合金を窓だらけに削り、弾がまる見えになった。砂埃の日は布をかぶせる。   | mag=20 han=9 rld=8 rel=-2 kg=0.18
    mag_vul_loop  | ヴァルチャー用の矢印弾倉 | 早抜20 | pa_magb.3 #8a7b56 #ff7a3a   | 5200  | 3 | 重い弾倉ほど、引く場所が欲しくなる。矢印は暗がりで前後を確かめるため。   | mag=20 rld=19 han=-2
    mag_vul_long  | ヴァルチャー用の長弾倉 | 30発 | pa_magb.1 #7a6552 #c9a14a      | 8400  | 3 | 三十発入りは純正品には無い。覗き穴の縁が、ひとつずつ手やすりで仕上げてある。 | 1x2 mag=30 han=-9 rld=-6 kg=0.48
    mag_vul_drum  | ヴァルチャー用のドラム | 50発 | pa_drum #7d5a40 #30373a        | 26000 | 4 | 鍋の蓋ほどの円盤に大きな弾が五十。腰だめで構えると、ようやく釣り合う。   | 2x2 mag=50 han=-19 rld=-17 rec=-8 rel=-3 kg=1.9
    @ slot=mag fits=yad kg=0.2
    mag_yad_std   | ヤドカリ用の樹脂弾倉 | 30発   | pa_magc.2 #7d8784 #3e5d6b      | 850   | 1 | 肩のすぐ下に差す銃なので、角を丸めて服に絡まないようにしてある。         | mag=30 rld=7 han=2
    mag_yad_loop  | ヤドカリ用の脇抜き弾倉 | 早抜30 | pa_magc.4 #a18d66 #3d8fa3 | 4200  | 3 | 弾倉が脇の下に隠れるこの銃では、引き輪の一秒が大きい。                   | mag=30 rld=22 han=-1
    mag_yad_clear | ヤドカリ用の透明弾倉 | 42発   | pa_magc.3 #86a098 #3f8a72      | 5900  | 3 | 首を少し傾ければ残りが見える。胸板に当たるので、大男には向かない。       | 1x2 mag=42 rld=3 han=-6 kg=0.3
    mag_yad_drum  | ヤドカリ用の双子ドラム | 80発 | pa_drum.1 #6b7450 #c2933f      | 25000 | 4 | 脇に抱えた貝殻がふたつ増える。重さが後ろに寄るぶん、銃口は軽いままだ。   | 2x2 mag=80 han=-13 rld=-21 stl=6 rel=-4 kg=1.4
    // ==== magazines: marksman rifles and snipers ====
    @ slot=mag fits=she kg=0.18
    mag_she_std   | ミズナギ用の選別弾倉 | 16発   | pa_magb.5 #a96b46              | 1600  | 2 | 口金の寸法を測って選り分けた一群。弾がいつも同じ高さで薬室に入る。       | mag=16 acc=4 rel=5 rld=4
    mag_she_loop  | ミズナギ用の革輪弾倉 | 早抜16 | pa_magb.3 #9a8660 #7a4526 | 5000  | 3 | 高架の通路で片膝をついたまま替えられる。輪は風に鳴らない編み革。           | mag=16 rld=19 han=-1
    mag_she_long  | ミズナギ用の長弾倉   | 28発   | pa_magc #8a5a3e #5f6868        | 7000  | 3 | 伏せ撃ちには長すぎるが、手すりに載せて撃つなら気にならない。             | 1x2 mag=28 han=-7 rld=-4 kg=0.3
    @ slot=mag fits=her kg=0.24
    mag_her_std   | ヘロン用の磨き弾倉   | 10発   | pa_magb #a18d66 #d6d0bc        | 1700  | 2 | 内側を鏡のように磨いてある。狙撃手は、弾が引っかかる音をひどく嫌う。     | mag=10 acc=4 rld=7 rel=4
    mag_her_loop  | ヘロン用の早替え弾倉 | 早抜10   | pa_magb.3 #4f5d52 #7fd8c0      | 5600  | 3 | 照準から目を離さず、左手だけで取り替えるための輪。慣れれば二秒かからない。 | mag=10 rld=20 han=-1
    mag_her_long  | ヘロン用の二十発弾倉 | 20発   | pa_magb.5 #6b7450 #c9a14a      | 9800  | 3 | 倍になった弾数の代わりに、伏せたときの頭が高くなる。                     | 1x2 mag=20 han=-8 rld=-6 kg=0.45
    @ slot=mag fits=owl kg=0.12
    mag_owl_std   | フクロウ用の箱弾倉   | 5発    | pa_magb.4 #6f7c80              | 1200  | 1 | 五発だけの低い箱。山歩きの猟師は、これで一日じゅう足りると言う。         | mag=5 rld=8 rel=4
    mag_owl_kane  | フクロウ用の金印弾倉 | 金印5  | pa_magb.4 #3b4a44 #c9a14a *star | 11500 | 4 | 競技会の上位者に配られた手組みの品。遊底を引く手に、何の抵抗も返らない。 | mag=5 acc=8 rld=16 rel=6 rpm=6
    mag_owl_long  | フクロウ用の十発弾倉 | 10発   | pa_magb.1 #59666c #b0b6b0      | 5400  | 3 | 一発ずつ込める間に逃げられた客のための品。銃の腹が少し重くなる。         | mag=10 han=-6 rld=5 kg=0.24
    @ slot=mag fits=orc kg=0.4
    mag_orc_std   | シャチ用の大箱弾倉   | 5発    | pa_magb.4 #55636b #b8693f *anchor | 3600 | 2 | 弾の一発が親指より太い。箱もそれなりで、落とすと足の甲を痛める。       | mag=5 rld=8 rel=4
    mag_orc_light | シャチ用の軽合金弾倉 | 軽量5    | pa_magb.2 #9aa79a #a6402f      | 12500 | 4 | 重い銃をこれ以上重くしたくない客へ。飛行機の床板から削り出した。         | mag=5 han=10 rld=16 kg=0.2
    mag_orc_long  | シャチ用の八発弾倉   | 8発    | pa_magb #4f4a42 #c2933f        | 24500 | 5 | 八発撃ち切る前に肩が降参する。それでも、残っていると知るだけで違う。     | 1x2 mag=8 rld=6 rec=-5 han=-6 rel=5 kg=0.75
    // ==== magazines: machine guns ====
    @ slot=mag fits=wal 2x2 kg=1.2
    mag_wal_hako  | セイウチ用の鋼の弾箱 | 100発箱 | pa_belt #6b7450               | 3200  | 2 | 蓋に漁協の屋号が残る弾箱。帯が引っかからないよう、口に革が張ってある。   | mag=100 rel=6 han=-3
    mag_wal_nuno  | セイウチ用の布の弾袋 | 75発袋 | pa_belt.1 #8a7d5c #434b4d      | 7800  | 3 | 歩いても鳴らない布の袋。弾は減るが、立ったまま構えていられる軽さになる。 | mag=75 han=14 rld=12 mov=4 kg=0.7
    mag_wal_drum  | セイウチ用の半月弾倉 | 150発半月 | pa_belt.2 #596468           | 25500 | 4 | 半月形の樹脂箱に百五十発。窓に並ぶ真鍮が半分になったら、退き時だ。       | mag=150 han=-10 rld=-8 stl=6 kg=1.8
    @ slot=mag fits=mam 2x2 kg=1.6
    mag_mam_nuno  | マンモス用の布の弾袋 | 80発袋 | pa_belt.1 #5a6a72 #a37b3c      | 8800  | 3 | 帆布を二重に縫った袋で、縫い糸は帆職人の結び。引っぱっても裂けない。     | mag=80 han=12 rld=13 mov=4 kg=1.1
    mag_mam_hako  | マンモス用の鋼の弾箱 | 150発箱 | pa_belt #7a5a40 #a9b0aa *anchor | 9900 | 3 | 船の錨鎖庫で見つかった分厚い箱。中の帯は油で黒く、よく滑る。             | mag=150 rel=7 rld=4 han=-5 kg=2.2
    mag_mam_twin  | マンモス用の双子弾箱 | 200発双箱 | pa_belt.3 #6d787a           | 44000 | 5 | 二つの箱を帯でつないだ二百発。ひとりで運ぶ道具ではないが、運ぶ者がいる。 | mag=200 han=-15 rld=-10 rec=-10 stl=8 rel=4 kg=3.6

    // ==== lights ====
    @ slot=tac fits=hand lamp=1 kg=0.08
    tac_h_pen     | 診察用ペンライト     | ペン灯 | pa_light.5 #b9b7a8 #238474     | 380   | 1 | 診療所の引き出しにあった細い灯り。瞳を見るには十分、廊下には少し暗い。   | han=-1 stl=2
    tac_h_botan   | ボタン灯             | ボタン灯 | pa_light.6 #5f6f79 #a9b0aa   | 650   | 1 | 親指で押すあいだだけ点く丸い灯り。消し忘れて居場所を教える心配がない。   | mov=3
    tac_h_kaku    | 銃口下の角形灯       | 角形灯 | pa_light.1 #59666c             | 1700  | 2 | 拳銃の下にすっと収まる標準品。専用の革鞘もまだ手に入る。                 | mov=4 rec=-2 han=-2 lamp=2
    tac_h_kubi    | 首曲げ拳銃灯         | 首曲げ | pa_light.2 #a0552f #434b4d     | 2600  | 2 | 頭だけが前を向く坑内灯の小型版。隧道の点検員が胸に下げていたもの。       | mov=4 stl=4 han=-2 kg=0.12 lamp=2
    tac_h_futago  | 双子拳銃灯           | 双子灯 | pa_light.3 #7d7256 #30373a     | 4300  | 3 | 片方が切れても、もう片方が残る。相手の目をくらませる明るさも二倍。       | mov=8 rec=-3 han=-3 kg=0.12 lamp=3
    tac_h_isaribi | 拳銃灯「漁火」       | 漁火   | pa_light.1 #b3a88a #c65a3a     | 14000 | 4 | 烏賊釣り船の集魚灯を作る会社の品。掌に載る箱が、倉庫の奥まで白く照らす。 | mov=13 acc=5 rec=-4 kg=0.1 lamp=3
    @ slot=tac fits=long lamp=1 kg=0.2
    tac_l_wadome  | 輪留めの懐中電灯     | 懐中灯 | pa_light #a83a2e #5f6868       | 350   | 1 | 台所にあった懐中電灯を、水道の締め輪で銃に留めた。向きは勘で直す。       | mov=2 han=-3
    tac_l_sagyo   | 造船所の作業灯       | 作業灯 | pa_light.4 #c08a34 #3a4142     | 800   | 1 | 夜勤の溶接工が腰に下げた大きな灯り。明るいかわりに、銃が横に傾く。       | mov=5 han=-6 kg=0.45 lamp=2
    tac_l_kagi    | かぎ形の腰下げ灯     | かぎ形灯 | pa_light.2 #6b7450 #8b9493     | 950   | 1 | 直角に折れた頭が前を照らす。軍手のままでも、横の大きなボタンが押せる。   | mov=3 stl=3 han=-2
    tac_l_yusen   | 有線スイッチの細灯   | 有線灯 | pa_light.5 #596468 #c4702f     | 2300  | 2 | ボタンは線の先にある。握りを変えずに、指一本で点けて消せる。                   | mov=7 han=-1
    tac_l_mebari  | 二眼の前照灯         | 二眼灯 | pa_light.3 #b59a4a #59636a     | 2900  | 2 | 荷役車の前照灯を外したもの。並んだ光は、小さな車が来たように見える。     | mov=9 han=-5 kg=0.35 lamp=2
    tac_l_suichu  | 潜水士の水中灯       | 水中灯 | pa_light.6 #c4702f #3e5d6b     | 5400  | 3 | 船底を調べる潜水士の道具。水に落としても、灯りの輪で場所がわかる。       | mov=9 rel=3 han=-2 kg=0.25 lamp=2
    tac_l_kokodo  | 高輝度の長筒灯       | 長筒灯 | pa_light #8b9493 #30373a       | 8200  | 3 | 電池を三本縦に詰めた長い筒。霧に当てると、光の柱が立って壁になる。       | 2x1 mov=13 stl=4 han=-5 kg=0.35 lamp=3
    tac_l_todaimori | 投光器「灯台守」   | 灯台守 | pa_light.4 #d0c8ae #8e3f2f     | 19500 | 4 | 岬の無人灯台に残っていた予備灯。遠くの影まで輪郭が立ち、狙いが迷わない。 | acc=9 mov=14 stl=5 han=-5 kg=0.5 lamp=3
    // ==== lasers ====
    @ slot=tac fits=hand laser=1 kg=0.05
    tac_h_shiji   | 講演用の指示光       | 指示光 | pa_laser.1 #8b9493 #ff4d3a     | 480   | 1 | 会議室で図面を指していた赤い光。銃に縛ると、少しだけ右を指す。           | mov=4 acc=-1
    tac_h_hakoaka | 拳銃用の赤色光       | 赤色光 | pa_laser #707d80 #ff4d3a       | 1900  | 2 | 腰の高さからでも、当たる場所が壁に見える。相手からも見えるのは仕方ない。 | mov=9 han=-1
    tac_h_yojin   | 用心金の指示光       | 用心金 | pa_laser.2 #59636a #ff4d3a     | 2700  | 2 | 引き金の囲いに抱きつく形。握れば点くので、ボタンを探さなくていい。       | mov=9 han=3
    tac_h_saikoro | 拳銃用指示光「さいころ」 | さいころ   | pa_laser.3 #cfc7b0 #ff4d3a     | 5900  | 3 | 重さは弾三発ぶん。小さな立方体なのに、走りながらでも点が暴れない。             | mov=14 acc=3 kg=0.03
    tac_h_midori  | 拳銃用の緑色光       | 緑色光 | pa_laser.2 #5d6545 #63e07a     | 8300  | 3 | 緑の点は日なたでも負けない。寒い朝は、手で温めてからでないと灯らない。   | mov=17 acc=4 rel=-1
    @ slot=tac fits=long laser=1 kg=0.12
    tac_l_kegaki  | けがき用の赤色光     | けがき | pa_laser #c4702f #ff4d3a       | 850   | 1 | 鋼板に切断線を映す工場の道具。電源を直して、銃の横に付けた。             | mov=6 han=-3 kg=0.25
    tac_l_suihei  | 測量用の水平光       | 水平光 | pa_laser.1 #c9a63a #ff4d3a     | 1400  | 1 | 埠頭の沈下を測っていた黄色い筒。まっすぐさだけは役所の折り紙付き。       | acc=4 mov=4 han=-3 kg=0.22
    tac_l_kobako  | 小箱の緑色光         | 小緑光 | pa_laser.3 #434b4d #63e07a     | 3400  | 2 | レールの隅に付く小さな箱。細い緑の線は、霧の中では糸のように見える。     | mov=11 han=-1 kg=0.07
    tac_l_mabataki | 指示光「まばたき」  | まばたき | pa_laser.4 #8c7655 #ff6a8a       | 2800  | 2 | 押しているあいだだけ点く。覗く直前に離すのが、長生きする使い方だという。 | mov=8 acc=3 han=-1
    tac_l_rail    | レール埋め込み指示光 | 埋込光 | pa_laser.4 #6a7472 #ff4d3a     | 6900  | 3 | 部品どうしの隙間に沈む薄さ。手をどこに添えても、光をさえぎらない。       | mov=13 han=4 kg=0.08
    tac_l_itohiki | 指示光「糸引き」     | 糸引き | pa_laser.1 #3f6468 #63e0b0     | 16500 | 4 | 船大工の墨糸のように、まっすぐ一本。銃身と光の狂いは爪の厚みもない。     | acc=9 mov=19 han=2 kg=0.08
    // ==== light and laser ====
    @ slot=tac fits=hand lamp=1 laser=1 kg=0.12
    tac_h_kenyo   | 灯光兼用の拳銃箱     | 兼用箱 | pa_combo #59666c #ff4d3a       | 7800  | 3 | 上が灯り、下が赤い光。つまみの向きは、暗がりで触って覚えるしかない。     | mov=13 han=-4 lamp=2
    tac_h_sunairo | 砂色の兼用拳銃灯     | 砂兼用 | pa_combo #a18d66 #63e07a       | 16000 | 4 | 緑の光と白い灯りをひとつに収めた警備隊の試作品。銘板は削り取られている。 | mov=18 acc=5 han=-2 lamp=2
    tac_h_futatsuboshi | 拳銃灯「二つ星」 | 二つ星 | pa_combo.2 #37505c #ffd36a     | 34000 | 5 | 白い星と金の星が並んで灯る。抜いた拍子に点き、しまえば黙って消える。     | mov=24 acc=9 han=5 kg=0.09 lamp=3
    @ slot=tac fits=long lamp=1 laser=1 kg=0.28
    tac_l_kasane  | 重ね付けの灯光具     | 重ね付 | pa_combo.2 #a83f33 #ff6a4a     | 2200  | 2 | 懐中電灯の下に工場の指示光を針金で縛った二階建て。意外なほど外れない。   | mov=9 han=-7 kg=0.4
    tac_l_nidan   | 二段の灯光具         | 二段   | pa_combo.2 #6b7450 #ff4d3a     | 4200  | 2 | 上段の灯りは広く、下段の光は細い。まじめに作ってある分、かさばる。       | mov=11 han=-5 lamp=2
    tac_l_hirabako | 平箱の灯光具        | 平箱灯 | pa_combo.1 #596468 #ff4d3a     | 8400  | 3 | つまみは二つ、灯りと光。手袋のまま選べるように、形を変えてある。         | mov=14 han=-3 lamp=2
    tac_l_senkan  | 感圧板付きの灯光具   | 感圧灯 | pa_combo.3 #66705a #ff4d3a     | 9900  | 3 | 溝の入った板を押すと点く。握りの裏に貼れば、構えたまま指が届く。         | mov=16 han=-2 kg=0.3 lamp=2
    tac_l_sentan  | 警備隊の平箱灯       | 警備灯 | pa_combo.1 #a18d66 #63e07a *shield | 17500 | 4 | ウォーデンの銃に載っていた一体型。角の番号を追うと、行方不明者に行き着く。 | 2x1 mov=19 acc=6 han=-3 lamp=2
    tac_l_kanban  | 残量計付きの灯光具   | 残量灯 | pa_combo.3 #3c4752 #63d6e0     | 21500 | 4 | 小窓に電池の残りが出る。暗がりの奥で急に消えないことが、いちばんの性能。 | mov=20 acc=5 rel=4 han=-1 lamp=2
    tac_l_miotsukushi | 灯光具「澪標」   | 澪標   | pa_combo.1 #7a3f30 #ffc45a *helm | 48000 | 5 | 浅瀬に立つ水路の標の名。霧の中へ伸びる金の線をたどれば、弾もそこへ行く。 | 2x1 mov=26 acc=12 stl=6 han=3 kg=0.24 lamp=3
  `),
];
