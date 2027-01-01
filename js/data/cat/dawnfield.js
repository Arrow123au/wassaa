// FOGLINE — 霧が晴れる日: field goods. Home-made grenades, house remedies with side effects, the kitchens of the five districts,
// small tools. See docs/CATALOG.md; the drawings are in js/render/ico_dawnfield.js.
import { table } from './row.js';

export default [
  ...table('throw', `
    @ kind=frag
    th_d_marble | ビー玉の破片瓶 | ビー玉瓶 | df_jar #8a5a3c #7fa6b8 *star | 1150 | 1 | 子どもの宝物を詰めた瓶。広く転がるだけで、防具にはまず通らない。 | kg=0.6 rad=4.2 fuse=3.4 thr=8 dmg=70 pen=4
    th_d_nail | 釘袋の手投げ弾 | 釘袋弾 | df_bundle #8c7655 #3d4a4a *tri | 760 | 1 | 大工の袋をそのまま縛った。重くて飛ばないが、近くの相手には痛い。 | kg=0.9 rad=2.4 fuse=3.8 thr=6 dmg=112 pen=12
    th_d_can | 空き缶の転がし弾 | 転がし弾 | df_tin.1 #6d8288 #b5523a *dot | 2150 | 2 | 角の向こうへ転がすために、わざと長く待つ。作った人は左利きだった。 | kg=0.3 rad=3 fuse=4.4 thr=14 dmg=104 pen=16
    th_d_fork | 食堂の食器弾 | 食器弾 | df_jar.1 #58666b #a08b5c *cross | 2350 | 2 | フォークとさじの柄を切って詰めた。狭いが、薄い板なら突き通す。 | kg=0.7 rad=3.2 fuse=2.6 thr=9 dmg=98 pen=26
    th_d_clock | 目覚まし時計の破片弾 | 時計弾 | df_bundle.3 #7d4a42 #c6ad6a *ring | 2500 | 2 | 文字盤どおり長く待つ。扉の前に置いて逃げる時間がある。 | kg=0.8 rad=5 fuse=4.8 thr=7 dmg=116 pen=14
    th_d_gear | 歯車屋の破片弾 | 歯車弾 | df_bundle.1 #565f63 #b98b3e *gear | 3200 | 3 | 黒崎の歯車屋が欠けた歯だけを集めた。狭いが板金を抜く。 | kg=0.75 rad=2.8 fuse=2.2 thr=10 dmg=110 pen=38
    th_d_glass | 割れ鏡の破片弾 | 割れ鏡弾 | df_bulb.2 #4d5b66 #aac4c8 *eye | 5500 | 3 | 鏡の細片が広い通路を埋める。厚着の相手には音だけで終わる。 | kg=0.35 rad=6 fuse=1.5 thr=13 dmg=96 pen=6
    th_d_shell | 貝殻詰めの破片弾 | 貝殻弾 | df_pot #b9a98a #57808a *wave | 4450 | 3 | 潮だまりの殻を砕いて詰めた。軽くて速く、手首だけで投げられる。 | kg=0.25 rad=3.6 fuse=1.2 thr=16 dmg=92 pen=18
    th_d_rivet | 造船所の鋲弾 | 鋲弾 | df_bundle.4 #54504a #a5683f *anchor | 7000 | 4 | 焼く前の鋲を百本。肩が抜けそうに重いが、盾の裏まで届く。 | kg=0.95 rad=4.4 fuse=2.8 thr=7 dmg=162 pen=44
    th_d_bamboo | 割れ散る竹節弾 | 竹節弾 | df_bundle.2 #7f8a4e #5b3e2b *leaf | 8900 | 4 | 竹の節ごとに火薬を分けた。広く散り、遠くまで投げられる。 | kg=0.4 rad=6.4 fuse=2.4 thr=15 dmg=112 pen=16
    th_d_wire | 検疫岬の鉄条弾 | 鉄条弾 | df_tin #6f7c70 #c2a14a *warn | 7750 | 4 | 防疫柵のとげ線を刻んで巻いた。すぐ弾けるので、先に伏せる場所を決める。 | kg=0.55 rad=5 fuse=1.1 thr=11 dmg=128 pen=24
    th_d_coral | 環礁の珊瑚弾 | 珊瑚弾 | df_pot.1 #d3b9a6 #b4533f *sun | 13700 | 5 | 白い珊瑚の芯に鉄を流した。割れ口が鋭く、重装でも無事では済まない。 | kg=0.64 rad=6 fuse=1.9 thr=14 dmg=151 pen=29
    @ kind=smoke
    th_d_straw | 湿った藁の煙玉 | 藁煙玉 | df_pot.2 #a68d55 #6a5537 *leaf | 580 | 1 | 農家の虫いぶしを丸めた。立ちのぼるのは遅いが、のんびり長く残る。 | kg=0.32 rad=2.6 fuse=3.1 thr=8 dur=20
    th_d_flour | 小麦粉の目つぶし袋 | 粉袋 | df_sachet #e4ddcc #a5683f *cat | 1000 | 1 | 白い粉が一度に舞う。すぐ晴れるので、走る先を見てから投げる。 | kg=0.4 rad=3.6 fuse=0.4 thr=9 dur=7
    th_d_coil | 渦巻き線香の煙筒 | 線香煙 | df_tin.3 #4f6b52 #c9b27c *ring | 1650 | 2 | 蚊取り線香を何巻きも重ねた。煙は細いが、なかなか尽きない。 | kg=0.35 rad=2.6 fuse=1.8 thr=12 dur=42
    th_d_laundry | 洗濯場の蒸気玉 | 蒸気玉 | df_pot.3 #7c97a0 #e1d9c4 *drop | 1600 | 2 | 石灰と水で白い湯気が噴き出す。広いかわりに十秒ほどで消える。 | kg=0.8 rad=5 fuse=0.8 thr=8 dur=10
    th_d_ink | 烏賊墨の黒煙筒 | 墨煙筒 | df_jar.2 #8f8a7a #2f3638 *fish | 2950 | 3 | 環礁の漁師が作る黒い煙。夜の埠頭では自分の足元も見えない。 | kg=0.43 rad=5.3 fuse=1.4 thr=11 dur=20
    th_d_paper | 紙つぶての遠投煙玉 | 紙煙玉 | df_lamp.3 #d5ccb2 #7c8a6a *crane | 2900 | 3 | 和紙を固めただけなので羽のように軽い。向かいの岸まで届く。 | kg=0.15 rad=3.6 fuse=1 thr=18 dur=22
    th_d_kiln | 窯元の白煙壺 | 白煙壺 | df_pot #c4b79c #80604a *maple | 7000 | 4 | 素焼きの壺いっぱいの煙。重いが、広場をまるごと隠して一分近くもつ。 | kg=1 rad=7.8 fuse=2.6 thr=7 dur=57
    th_d_stage | 芝居小屋の幕煙 | 幕煙 | df_lamp.1 #7a3b46 #d9c27a *star | 7550 | 4 | 舞台を一瞬で隠すための筒。落ちたと同時に視界が閉じる。 | kg=0.35 rad=6 fuse=0.3 thr=13 dur=26
    th_d_morning | 朝霧を詰めた大筒 | 朝霧筒 | df_gourd.2 #8fa6a3 #e0d9c4 *wave | 13500 | 5 | 霧の朝にだけ仕込むという。中身は誰も教えてくれない。 | kg=0.57 rad=8.3 fuse=1.3 thr=13 dur=41
    @ kind=flash
    th_d_bulb | 工事灯の割れ球 | 割れ球 | df_bulb #7d6a4a #e0c56a *bolt | 1500 | 2 | 余分な電気をため込ませた電球。光は強いが一部屋分もない。 | kg=0.2 rad=3 fuse=1.2 thr=12 dur=4
    th_d_photo | 写真館の発光箱 | 発光箱 | df_bulb.3 #3f464a #dfe3d3 *eye | 1850 | 2 | 記念写真の強い光をもう一度だけ。腕を伸ばした先なら十分。 | kg=0.5 rad=4.4 fuse=0.5 thr=7 dur=3
    th_d_hanabi | 花火屋の白星 | 白星 | df_lamp.4 #5b4a6b #e6dca8 *star | 2250 | 2 | 打ち上げ花火の芯だけを取り出した。開くまでが長く、広く照る。 | kg=0.3 rad=5.4 fuse=3.2 thr=13 dur=2.6
    th_d_weld | 溶接工の閃光玉 | 溶接閃光 | df_tin.2 #545d61 #e29b4f *bolt | 2900 | 3 | 黒崎の溶接場と同じ光。面を付けない者はしばらく何も見えない。 | kg=0.6 rad=4.4 fuse=1.8 thr=9 dur=7.4
    th_d_foil | 魚鱗箔の閃光筒 | 魚鱗箔 | df_jar.3 #456a78 #c5d2cc *fish | 3300 | 3 | 光る箔が空中で舞う。遠くの見張り台へ投げ込むのに向く。 | kg=0.18 rad=5 fuse=2.2 thr=17 dur=3.4
    th_d_mirror | 灯台鏡の閃光弾 | 灯台鏡 | df_bulb.2 #8a6b3c #d9dccb *tower | 7000 | 4 | 灯台の予備鏡を割って外側に貼った。重いぶん、倉庫の隅まで届く。 | kg=0.74 rad=6.9 fuse=1.5 thr=8 dur=7
    th_d_storm | 雷雲の空き瓶 | 雷雲瓶 | df_jar.2 #35485c #86b9d6 *bolt | 7000 | 4 | ふたを外すと瓶の中で青い火花が走る。目を閉じる暇は短い。 | kg=0.31 rad=5.4 fuse=0.5 thr=12 dur=5
    th_d_eclipse | 皆既の閃光珠 | 皆既珠 | df_lamp.2 #2c3036 #e8b64c *moon | 13500 | 5 | 昼と夜が入れ替わるほどの光。見た者は輪のような残像に悩む。 | kg=0.48 rad=7.6 fuse=1.3 thr=15 dur=7
    @ kind=fire
    th_d_oil | 揚げ油の火瓶 | 油火瓶 | df_jar.2 #6f4631 #c88a3a *flame | 1150 | 1 | 食堂の使い古した油。燃え広がりは小さいが、消えるまでしつこい。 | kg=0.7 rad=2.2 fuse=1.6 thr=9 dur=16 dmg=9
    th_d_match | マッチ束の火玉 | マッチ玉 | df_bundle.2 #c9a66a #a33a2e *flame | 1050 | 1 | 箱ごと縛って擦るだけ。ぱっと燃えて、ぱっと終わる。 | kg=0.2 rad=2.4 fuse=0.6 thr=10 dur=6 dmg=11
    th_d_tar | タール縄の輪火 | 輪火 | df_bundle #2f2c2a #8c6a3f *ring | 1150 | 1 | 船の古い縄にタールを吸わせた。火が回るまで間がある。 | kg=0.9 rad=2.8 fuse=2.8 thr=6 dur=24 dmg=9
    th_d_kerosene | 灯油ランプの投げ火 | 投げ火 | df_bulb.1 #8a4a34 #e8a84e *flame | 2700 | 2 | 割れた所を中心に低く燃える。狭い階段をふさぐのに足りる。 | kg=0.6 rad=3 fuse=1 thr=10 dur=14 dmg=13
    th_d_sugar | 焦げ砂糖の粘り火 | 粘り火 | df_pot.2 #7a4a2a #e0a35a *drop | 1650 | 2 | 甘いにおいがしたら逃げ遅れている。狭い範囲でよく焼ける。 | kg=0.55 rad=2.2 fuse=2 thr=9 dur=12 dmg=24
    th_d_resin | 松やにの投げ筒 | 松やに筒 | df_bundle.1 #6b4b2e #b8803a *leaf | 4000 | 3 | 山の木こりが湿った日の焚きつけに使う。長い道を分断できる。 | kg=0.7 rad=3.6 fuse=1.8 thr=9 dur=24 dmg=14
    th_d_toro | 流し灯籠の火 | 灯籠火 | df_lamp #d8c49a #c9562e *flower | 3600 | 3 | 川へ流すはずだった灯籠。軽いので遠い中庭にも落とせる。 | kg=0.32 rad=3 fuse=2.4 thr=17 dur=13 dmg=16
    th_d_blue | 製油所の青炎缶 | 青炎缶 | df_tin #3c5668 #78aecb *flame | 3400 | 3 | 潮見の排気塔と同じ青い火。短いあいだに強く焼く。 | kg=0.8 rad=3.2 fuse=1.2 thr=10 dur=7 dmg=34
    th_d_furnace | 高炉の種火壺 | 高炉壺 | df_pot.1 #4a3632 #e0702e *flame | 7000 | 4 | 三日消えない火を分けてもらった壺。重くて近くにしか置けない。 | kg=1.3 rad=4.6 fuse=1.8 thr=7 dur=28 dmg=22
    th_d_shiranui | 不知火の投げ玉 | 不知火 | df_pot.3 #3b4254 #e5843c *moon | 9450 | 4 | 沖に見えるという火の名を借りた。広がりが早い。退く道を先に選べ。 | kg=0.6 rad=5 fuse=0.8 thr=12 dur=14 dmg=20
    @ kind=decoy
    th_d_naruko | 田の鳴子 | 鳴子 | df_clack #7f5a38 #b99863 *leaf | 880 | 1 | 鳥よけの板を投げ込むだけ。近くの見張りが首をかしげる程度の音。 | kg=0.3 rad=5.5 fuse=0.6 thr=11 dur=12
    th_d_bell | 自転車の鈴束 | 鈴束 | df_clack.1 #b99a4c #6f4631 *note | 1050 | 1 | 転がるあいだだけよく鳴る。止まれば静かだ。 | kg=0.2 rad=7 fuse=0.4 thr=13 dur=6
    th_d_bird | ぜんまいの小鳥 | 小鳥 | df_clack.2 #7d9a6a #d8a84c *bird | 1650 | 2 | 床をつつきながら長く鳴く。玩具屋の棚で最後の一羽だった。 | kg=0.15 rad=6 fuse=2.4 thr=12 dur=50
    th_d_drum | でんでん太鼓の囮 | 太鼓囮 | df_clack.3 #a3402f #33414a *maple | 1600 | 2 | 重りが回り、間を置いて太鼓を打つ。人の足音によく似ている。 | kg=0.3 rad=7.6 fuse=1.4 thr=10 dur=26
    th_d_radio | 古い予報を読むラジオ | 声ラジオ | df_clack.4 #5d6e62 #c97f3c *wave | 2900 | 3 | 三年前の天気を読み続ける。誰かがいると思わせるには十分。 | kg=0.6 rad=8 fuse=3 thr=9 dur=70
    th_d_kettle | 湯沸かしの警笛 | 警笛鍋 | df_kettle #8b9493 #a8432f *note | 3750 | 3 | 湯が沸くように甲高く鳴く。遠くの部屋の者まで起きる。 | kg=0.5 rad=11 fuse=2 thr=12 dur=34
    th_d_record | 銃声の入った録音箱 | 録音箱 | df_clack.4 #3b4044 #b8453a *warn | 7000 | 4 | 本物の撃ち合いを録った。遠くの一隊まで来るので、離れて使う。 | kg=0.7 rad=12 fuse=3.6 thr=13 dur=60
    th_d_choir | 霧の合唱隊 | 合唱隊 | df_clack.1 #93aeb0 #d8c27a *crane | 13500 | 5 | 十二の笛が少しずつずれて鳴る。聞いた者は大勢いると信じる。 | kg=0.4 rad=12.6 fuse=1.6 thr=16 dur=80
    @ kind=gas
    th_d_onion | 玉ねぎ汁の涙袋 | 涙袋 | df_sachet.2 #c0924a #8a5f78 *drop | 1000 | 1 | 厨房で十個刻んだ汁。痛くはないが、長居したい場所ではなくなる。 | kg=0.3 rad=2.4 fuse=0.8 thr=10 dur=12 dmg=1
    th_d_chili | 島唐辛子の煙壺 | 唐辛子壺 | df_pot.4 #a8382a #e2b455 *flame | 2600 | 2 | 遠凪の漁師が船倉のねずみに使う。目より先にのどへ来る。 | kg=0.5 rad=2.8 fuse=1.6 thr=10 dur=16 dmg=3
    th_d_rotten | 腐り魚の投げ缶 | 腐り魚 | df_tin.3 #6c7448 #b9b06a *fish | 2850 | 2 | ふくらんだ缶は広いところで投げる。害より臭いが勝つ。 | kg=0.6 rad=5 fuse=2.4 thr=9 dur=26 dmg=1
    th_d_chlorine | 消毒槽の塩素玉 | 塩素玉 | df_jar.3 #5b7f7a #d5d9a2 *warn | 5500 | 3 | 鴎崎の消毒槽から出た粒を固めた。濃いが、すぐ薄れる。 | kg=0.4 rad=3.4 fuse=0.6 thr=13 dur=9 dmg=6
    th_d_pest | 害虫屋の噴き玉 | 噴き玉 | df_pot.4 #7a8a52 #40362c *skull | 4500 | 3 | 駆除の薬を倍の濃さにした。狭い部屋を長く使えなくする。 | kg=0.35 rad=3.2 fuse=2.8 thr=11 dur=34 dmg=3
    th_d_sump | 廃油槽の重い煙 | 重煙 | df_bundle.4 #39413c #7f7a3e *rad | 9600 | 4 | 潮見の廃油槽から汲んだ。低く重くたまり、しばらく動かない。 | kg=1 rad=5.4 fuse=2 thr=8 dur=40 dmg=3
    th_d_mustard | からし屋の黄煙 | 黄煙 | df_gourd #c09a35 #5f4a2c *flame | 11500 | 4 | 粉からしを倍に利かせた。遠くへ飛び、逃げ道を一つ消せる。 | kg=0.3 rad=4.8 fuse=1 thr=16 dur=18 dmg=5
    th_d_ward | 隔離棟の封鎖瓶 | 封鎖瓶 | df_jar.2 #3f4f58 #b9c46a *skull | 16500 | 5 | 棟ごと閉じるために一本ずつ置かれていた。人へ投げる物ではない。 | kg=0.67 rad=6.2 fuse=1.7 thr=12 dur=27 dmg=5
    @ kind=flare
    th_d_candle | ろうそくの投げ灯籠 | 投げ灯籠 | df_lamp.1 #d9d0b8 #d99a45 *moon | 1000 | 1 | 小さな灯りが足元に落ちるだけ。静かな夜にはそれで足りる。 | kg=0.15 rad=2.8 fuse=0.4 thr=10 dur=70
    th_d_sparkler | 手持ち花火の束 | 花火束 | df_bundle.2 #a8433a #e0c05a *star | 700 | 1 | 夏の残り物。明るいが短い。 | kg=0.1 rad=4.6 fuse=0.3 thr=9 dur=14
    th_d_glow | 夜光虫の瓶 | 夜光瓶 | df_jar.2 #4a5a50 #6fd0c0 *wave | 2100 | 2 | 揺らすほど青く光る。熱を出さず、長くもつ。 | kg=0.4 rad=3.6 fuse=1.2 thr=11 dur=150
    th_d_matsuri | 祭り提灯の投げ灯 | 祭り提灯 | df_lamp.2 #b03c2e #f0d48a *gear | 4350 | 3 | 広い床を赤く照らす。夜店の親父が油を足してくれた。 | kg=0.25 rad=7 fuse=1 thr=13 dur=80
    th_d_wish | 霧を晴らす願い灯 | 願い灯 | df_lamp.4 #e3c98a #f4e6b0 *crown | 95000 | 6 | 灯台守の娘が一つだけ残した。夜明けのような光が長く床に残る。 | kg=0.2 rad=8.8 fuse=0.5 thr=17 dur=175
  `),
  ...table('tool', `
    @ fix=gun
    kit_d_tooth | 使い古しの歯ブラシ | 歯ブラシ | df_brush #6f93a8 #c9b27c *drop | 900 | 1 | 毛先が開いていても、すすは落ちる。6回使える。 | 2x1 kg=0.05 amt=7 loss=5 n=6
    kit_d_wax | ろうそくの燃え残り | 燃え残り | df_clam.1 #a9a08a #e0d3a8 *flame | 360 | 1 | 引き金のきしみに一塗り。効くが汚れも呼ぶ。2回使える。 | kg=0.08 amt=9 loss=5.5 n=2
    kit_d_shirt | 油の染みた古シャツ | 油シャツ | df_gauze #6d7b6a #a06b42 *gear | 1550 | 1 | 機械工が捨てられなかった布。広く拭けるが仕上げは粗い。4回使える。 | kg=0.23 amt=10 loss=3.7 n=4
    kit_d_rust | さび落としの小瓶 | 錆落とし | df_drops.1 #8f4a30 #d9a95a *warn | 360 | 1 | 一晩漬けると固いねじが回る。一丁で中身がなくなる。 | 1x2 kg=0.15 amt=20 loss=5
    kit_d_needle | 時計屋の針油 | 針油 | df_drops #7c8f6a #c6a24d *ring | 3850 | 2 | 一滴ずつしか出ない。量は少ないが銃身を傷めない。8回使える。 | kg=0.05 amt=7 loss=0.4 n=8
    kit_d_bore | 手回しの銃身みがき | 銃身磨き | df_brush.1 #7a4a36 #5d7a74 *gear | 3750 | 2 | 回すたびに黒い粉が出る。根気がいる仕事。5回使える。 | 2x1 kg=0.4 amt=14 loss=2 n=5
    kit_d_spring | 中古ばねの袋詰め | ばね袋 | df_sachet.2 #6b7478 #8a5a3c *gear | 1150 | 2 | 太さも長さもばらばら。よく直るが次は早く傷む。2回使える。 | kg=0.19 amt=26 loss=6.1 n=2
    kit_d_lard | 工場食堂の白脂 | 白脂 | df_clam #b7ae98 #efe6cf *cat | 4350 | 2 | 食用だと言い張る者もいる。寒い朝でも固まらない。9回使える。 | kg=0.5 amt=8 loss=3 n=9
    kit_d_file | 二枚刃の当たり取り | 当取り | df_hand.3 #8a5a38 #4f6a6a | 3000 | 2 | 削って合わせる力技。直るぶん銃は少しずつ減る。4回使える。 | 2x1 kg=0.6 amt=24 loss=5 n=4
    kit_d_gauge | 目盛り付きの調整棒 | 調整棒 | df_brush.2 #55686e #d1b25f *note | 3150 | 2 | 照準と銃身の曲がりを目盛りで読む。3回使える。 | 2x1 kg=0.35 amt=18 loss=1 n=3
    kit_d_board | 折り畳みの整備板 | 整備板 | df_kit.1 #44596a #c48a4a *ship | 7750 | 3 | 膝の上が作業台になる。船の揺れの中でも部品を落とさない。6回使える。 | 2x1 kg=0.91 amt=18 loss=1.7 n=6
    kit_d_temper | 手のひら焼き入れ器 | 焼入れ器 | df_torch #6c5748 #b8442f *flame | 4900 | 3 | 傷んだ刃や爪をもう一度硬くする。焼きすぎに注意。3回使える。 | kg=0.5 amt=42 loss=4.5 n=3
    kit_d_silver | 銀色の防さび粉 | 防さび粉 | df_kintsugi.1 #5f6f78 #c9cdc6 *shield | 8900 | 3 | 筆で薄くのばすと膜になる。少しずつ長く使う人向け。10回使える。 | kg=0.2 amt=11 loss=0.8 n=10
    kit_d_true | 銃身の芯出し棒 | 芯出し棒 | df_brush.3 #3f4a4f #8fa4a0 *arrow | 5650 | 3 | まっすぐに戻すという、ただ一つの役目を果たす。2回使える。 | 2x1 kg=0.8 amt=52 loss=2.1 n=2
    kit_d_ferry | 渡し船の機関油 | 機関油 | df_gourd.1 #4b5f63 #c47b3a *helm | 9000 | 3 | 漕ぐより早い船の油。銃にも効くと船長は言う。7回使える。 | kg=0.7 amt=17 loss=2.2 n=7
    kit_d_finish | 黒崎の仕上げやすり | 仕上げ具 | df_kit.2 #6b3f35 #cbb277 *anchor | 9000 | 3 | 造船所の検査に通った七本組。汚れだけを取る。5回使える。 | 2x1 kg=0.72 amt=25 loss=1.3 n=5
    kit_d_knee | 銃職人の膝道具 | 膝道具 | df_kit.3 #7c6242 #39474c *crane | 17700 | 4 | 引退した職人が道端で店を開いた一式。8回使える。 | 2x1 kg=1.34 amt=22 loss=0.8 n=8
    kit_d_cryo | 冷やし締めの筒 | 冷やし筒 | df_torch.2 #4f7286 #d3dedb *snow | 14600 | 4 | 部品を冷やして縮め、元の寸法に締め直す。ひどい傷みに。3回使える。 | kg=0.9 amt=70 loss=2.4 n=3
    kit_d_kin | 金継ぎの銃床直し | 金継ぎ | df_kintsugi #38322e #d6a63a *star | 15300 | 4 | 割れ目に金の筋が残る。直した跡を隠さない流儀。5回使える。 | kg=0.25 amt=38 loss=0.6 n=5
    kit_d_tub | 超音波の洗い桶 | 洗い桶 | df_nabe.3 #58757c #b9c9c4 *note | 26800 | 4 | 沈めて待つだけで細かなすすが浮く。持ち歩く物ではない。10回使える。 | 2x2 kg=3.2 amt=24 loss=0.7 n=10
    kit_d_atelier | 隠し工房の万能台 | 万能台 | df_drawer.3 #5a3f30 #c9a24e *gear | 48000 | 5 | 引き出しを開けると工房が立ち上がる。ほとんど新品に戻せる。6回使える。 | 2x2 kg=4.2 amt=72 loss=0.8 n=6
    kit_d_seven | 銃匠の七つ道具 | 七つ道具 | df_kit.4 #2e3a40 #d1a13f *moon | 36000 | 5 | 名を刻まずに去った銃匠の品。軽く、どこでも深く直せる。5回使える。 | 2x1 kg=0.76 amt=81 loss=0.9 n=5
    @ fix=armor
    kit_d_tape | 布粘着の当て貼り | 当て貼り | df_gauze.2 #6f7f85 #c0a05a *x | 820 | 1 | 裂けた所へ貼るだけ。はがれるたびに縁が傷む。4回使える。 | kg=0.2 amt=8 loss=7.5 n=4
    kit_d_tire | 古タイヤの当て板 | タイヤ板 | df_plates #33383a #7a5a3c *ring | 870 | 1 | 切って縛れば小石くらいは防ぐ。重いが一度に厚く足せる。 | kg=1.4 amt=30 loss=8
    kit_d_thread | 靴職人の縫い糸 | 靴縫い糸 | df_gauze.1 #9a7a4e #5b3a2a *arrow | 1400 | 1 | ろうを引いた太い糸。一針ずつで進みは遅いが傷めない。3回使える。 | kg=0.06 amt=7 loss=1.5 n=3
    kit_d_linen | 樹脂を塗った麻布 | 樹脂麻布 | df_sachet #8a7b4e #b0913f *leaf | 5100 | 2 | 貼って乾けば板になる。曲がる所には向かない。5回使える。 | kg=0.41 amt=16 loss=2.5 n=5
    kit_d_rivet | 手打ちの鋲入れ | 鋲入れ | df_picker #4d565a #8f5a3a *bolt | 4850 | 2 | 握るだけで鋲が入る。当て板は留まるが穴は残る。8回使える。 | 2x1 kg=1.2 amt=12 loss=5 n=8
    kit_d_caulk | 船底の詰めもの | 充填材 | df_tin.2 #2f3b40 #a8804a *ship | 3300 | 2 | 水漏れを止める黒い練り物。板の割れにも押し込める。2回使える。 | kg=0.63 amt=30 loss=4.5 n=2
    kit_d_ceramic | 焼き物の欠け埋め | 欠け埋め | df_kintsugi.2 #a68a6c #d9d2bd *maple | 10000 | 3 | 割れやすい板のために窯元が配合した。3回使える。 | kg=0.4 amt=36 loss=1.8 n=3
    kit_d_scale | 鱗板の差し替え | 鱗板 | df_plates.2 #5b6c5a #b99a4c *fish | 14700 | 3 | 傷んだ一枚だけ抜いて入れ替える。無駄がなく、9回使える。 | kg=1.48 amt=14 loss=1.8 n=9
    kit_d_sheet | 携帯の板金のし | 板金のし | df_torch.1 #7c4636 #d2b15a *tri | 9200 | 3 | 熱してへこみを押し戻す。形は戻るが焼けた色は消えない。4回使える。 | kg=1.35 amt=45 loss=6.2 n=4
    kit_d_weave | 潜水工の編み直し具 | 編み直し | df_kit.2 #36505a #a7b7a8 *wave | 25200 | 4 | 切れた繊維を一本ずつつなぐ。10回使える。 | 2x1 kg=0.5 amt=20 loss=0.6 n=10
    kit_d_crucible | 湯口付きの小型るつぼ | るつぼ | df_nabe.1 #57463c #e07b35 *flame | 18900 | 4 | 溶かした合金を欠けた角へ流す。一度で深い傷が埋まる。3回使える。 | 2x1 kg=2.78 amt=64 loss=2.4 n=3
    kit_d_suit | 鴎崎の防護服修理箱 | 防護修理 | df_drawer.1 #c0b489 #4f7f7a *shield | 27500 | 4 | 検疫隊が現場で使った。継ぎ目の分からない仕上がり。6回使える。 | kg=1.38 amt=32 loss=1 n=6
    kit_d_layer | 装甲師の重ね台 | 重ね台 | df_plates.3 #46545e #c98a3e *helm | 44200 | 5 | 曲げた板を何層にも圧し直す。置き場所には困る。7回使える。 | 2x2 kg=3.47 amt=43 loss=1.1 n=7
    kit_d_pearl | 環礁の真珠継ぎ | 真珠継ぎ | df_kintsugi.3 #8aa0a6 #e6dccb *crown | 36000 | 5 | 真珠層の粉は驚くほど軽く硬い。傷口が虹色に残る。4回使える。 | kg=0.19 amt=74 loss=0.4 n=4
    @ pick=1
    kit_d_hairpin | 曲げた髪留め | 髪留め | pb_tl_wire #2f3436 #a8433a *flower | 1450 | 1 | 誰でも一度は試す。たいてい途中であきらめる。5回使える。 | kg=0.04 t=7.6 noi=17 n=5
    kit_d_opener | 缶切り兼用のこじり | 缶こじり | pb_tl_crow #7b6a4c #b5523a *fish | 840 | 1 | 缶も錠も同じ要領で開ける。跡は残る。6回使える。 | 2x1 kg=0.52 t=7.8 noi=56 n=6
    kit_d_mallet | 布を巻いた小槌 | 小槌 | df_hand #8a6a48 #b9a77c | 1200 | 1 | 叩けば早い。布のぶんだけ音が丸い。8回使える。 | 2x1 kg=0.9 t=3.6 noi=82 n=8
    kit_d_umbrella | 傘の骨の針金 | 傘の骨 | pb_tl_wire #5c6a7a #c2a15a *drop | 750 | 1 | よく曲がり、よく折れる。静かさだけは一人前。2回使える。 | kg=0.04 t=6 noi=6 n=2
    kit_d_spoon | 食堂のさじ柄 | さじ柄 | df_hand.2 #8f9793 #6b5038 | 1350 | 1 | 平たく叩いたさじの柄。古い差し錠なら何度でも開く。7回使える。 | kg=0.08 t=8.4 noi=36 n=7
    kit_d_bunch | 管理人の合鍵束 | 合鍵束 | df_ring.1 #7d6a3e #58707a *tower | 3500 | 2 | どれかは合う。探すあいだ鳴るのが困る。12回使える。 | kg=0.24 t=4.5 noi=48 n=12
    kit_d_stetho | 診療所の聴診器 | 聴診器 | df_ear #55707a #a8a08a *heart | 4450 | 2 | 錠の音を聞いて回す。静かで、時間はかかる。8回使える。 | kg=0.2 t=7.7 noi=2 n=8
    kit_d_magnet | 船具屋の強磁石 | 強磁石 | df_hand.1 #a33a2f #c3cac6 *anchor | 4650 | 2 | 中の爪を外から引く。早いが、次の扉まで重い。5回使える。 | 2x1 kg=1.72 t=2.6 noi=20 n=5
    kit_d_oiled | 油差しと細棒 | 油と細棒 | df_brush.3 #4f6a5a #c9b06a *drop | 3400 | 2 | 先に油を回すと音が半分になる。6回使える。 | 2x1 kg=0.24 t=4.2 noi=10 n=6
    kit_d_saw | 糸のこの輪 | 糸のこ | pb_tl_wire #8d9a94 #94502f *ring | 1250 | 2 | 差し金だけを切る。粉が落ちるので跡は残る。4回使える。 | kg=0.1 t=4.5 noi=32 n=4
    kit_d_jack | 荷役の爪ジャッキ | 爪上げ | pb_tl_cutter #b5722f #3f4a4c *arrow | 3950 | 2 | 扉ごと持ち上げる。静かとは言えないが確実だ。15回使える。 | 2x1 kg=2.08 t=4.9 noi=62 n=15
    kit_d_snap | 手引き式の錠開け銃 | 錠開け銃 | df_picker.1 #49555a #a6452f *key | 5200 | 3 | 引き金を引くたび中の爪が跳ねる。乾いた音が通路に響く。10回使える。 | 2x1 kg=0.6 t=2 noi=46 n=10
    kit_d_dial | 金庫番の聴音器 | 聴音器 | df_ear.2 #6a4f3a #c9a24e *eye | 6850 | 3 | 針の振れで爪の位置が読める。ほとんど音を立てない。7回使える。 | kg=0.46 t=4.3 noi=1 n=7
    kit_d_acid | 錠前溶かしの薬瓶 | 溶かし瓶 | df_drops.3 #7f8a3c #3c3a30 *warn | 4900 | 3 | 三滴で爪が消える。においで気づかれる前に入る。4回使える。 | kg=0.2 t=2.4 noi=6 n=4
    kit_d_torch | 携帯の焼き切り器 | 焼き切り | df_torch #3f5a6e #d08a3c *bolt | 4900 | 3 | 青い火が錠だけを切る。燃料が続くかぎり早い。5回使える。 | kg=0.8 t=1.6 noi=34 n=5
    kit_d_warder | 検疫官の親鍵 | 親鍵 | df_ring.2 #5f7d78 #b78b3d *crane | 11000 | 3 | 鴎崎の宿舎を毎晩見回った鍵。削り直して大抵の錠に合う。18回使える。 | kg=0.13 t=5.5 noi=11 n=18
    kit_d_comb | 櫛形の早開け | 櫛早開け | tf_comb.1 #6a4a5a #c5c0a8 *fish | 4900 | 3 | 爪をまとめて持ち上げる。合う合わないがなく早い。6回使える。 | kg=0.08 t=3.4 noi=11 n=6
    kit_d_motor | 電動の爪回し | 爪回し | df_picker.2 #39505a #c9783a *bolt | 16900 | 4 | 低いうなりと一緒に錠が回る。電池は最後まで弱らない。14回使える。 | 2x1 kg=0.68 t=1.7 noi=20 n=14
    kit_d_frost | 凍らせ割りの筒 | 凍らせ筒 | df_torch.3 #7fa3b5 #e2e6dc *snow | 14900 | 4 | 錠を冷やして軽く叩く。澄んだ音が一つだけする。8回使える。 | kg=0.69 t=1.1 noi=18 n=8
    kit_d_hush | 夜回りの無音鍵 | 無音鍵 | df_ring.3 #3b3f4c #8f6a48 *moon | 12100 | 4 | 革で巻いた鍵が七本。隣の部屋の者も目を覚まさない。12回使える。 | kg=0.19 t=4 noi=1 n=12
    kit_d_chart | 錠前図の写し一式 | 錠前図 | df_kit.3 #c2b48c #5a3a2c *key | 18700 | 4 | 図を読めば触る場所は一つ。慣れた手つきに見える。20回使える。 | 2x1 kg=0.45 t=3.4 noi=10 n=20
    kit_d_pendulum | 二重振り子の探り針 | 探り針 | df_ear.3 #7a3f35 #d5c9a5 *dot | 15900 | 4 | 振り子が止まったところが当たり。静かで早い。11回使える。 | kg=0.23 t=1.9 noi=6 n=11
    kit_d_phantom | 怪盗の白い手袋道具 | 怪盗道具 | df_kit.4 #d8d2c0 #3a3550 *crown | 36000 | 5 | 新聞が三日騒いだ男の忘れ物。誰にも聞かれずに入れる。18回使える。 | 2x1 kg=0.35 t=1.4 noi=1 n=18
    kit_d_guild | 錠前師組合の親方箱 | 親方箱 | df_drawer.2 #4d4436 #a5432f *key | 44500 | 5 | 開かない錠は組合の恥だという。どの引き出しにも道具が眠る。21回使える。 | 2x2 kg=2.2 t=1.4 noi=10 n=21
  `),
  ...table('med', `
    med_d_cobweb | 蔵のくもの糸玉 | くもの糸 | df_gauze #cfcabb #6b5a4a *dot | 880 | 1 | 祖母の代から続く血止め。血は止まるが傷はふさがらない。3回使える。 | bl=1 t=5 kg=0.01 n=3 b=reg:2:105
    med_d_kelp | ぬらした昆布の巻き布 | 昆布布 | df_leaf #4d5a3a #a08a58 *wave | 390 | 1 | 海水ごと巻いて傷を冷やす。乾くまでは気持ちがいい。 | bl=1 hp=11 t=6.8 kg=0.11
    med_d_paste | 練り歯磨きの熱さまし | 歯磨き膏 | df_clam.1 #93b3a8 #e9eee4 *leaf | 1900 | 1 | やけどにすっと冷たい。気休めに近いが、3回使える。 | hp=5 pk=30 t=1.4 n=3 kg=0.06
    med_d_ekifuda | 駅売りの湿布札 | 湿布札 | df_sachet #7c9a86 #a8432f *arrow | 820 | 1 | 旅の足に貼る緑の札。薬のにおいで隠れ場所が知れる。2回使える。 | pk=150 t=3.1 n=2 a=quiet:-10:75 kg=0.03
    med_d_ginger | 刻み生姜の湯袋 | 生姜袋 | df_sachet.1 #c9973f #b55a34 *flame | 750 | 1 | 腹から温まり、階段をもう一度だけ上がれる。 | w=5 t=3 b=stam:14:120 kg=0.04
    med_d_twist | 塩と砂糖のひとひねり | 塩砂糖 | df_sachet.2 #d9d4c4 #57808a *drop | 810 | 1 | 水筒に落として振る。倒れる前の一包み。2回使える。 | w=8 t=2.4 n=2 b=thirst:12:240 kg=0.03
    med_d_broom | 箒の柄の添え木 | 箒添え木 | df_brace #a8824e #8a4a3a *leaf | 840 | 1 | 掃除道具を折って縛っただけ。3回使えるが、歩くたびに床を掃く音がする。 | 2x1 fr=1 t=8.4 kg=0.5 n=3 a=quiet:-6:120
    med_d_news | 新聞紙の巻き添え木 | 新聞添木 | df_gauze.2 #b9b4a2 #5b6a6e *note | 290 | 1 | 三日分を固く巻く。早く作れるが、よれて走りにくい。 | fr=1 t=5.2 a=run:-8:150 kg=0.25
    med_d_onion | 玉ねぎの輪切り当て | 玉ねぎ膏 | df_leaf.1 #b9ab7c #8a5f78 *eye | 850 | 1 | 鼻がつんとして目が覚める。手当てとしては期待しない。 | hp=4 t=1.8 b=search:9:150 a=sight:-4:20 kg=0.08
    med_d_ice | 魚市場の砕き氷 | 砕き氷 | df_block #6f93a3 #d4e0dd *fish | 1000 | 1 | 腫れた所へ押し当てる。とける前に済ませること。 | hp=7 pk=80 t=2 kg=0.5
    med_d_vinegar | 酢をしぼった布巾 | 酢布巾 | df_gauze.1 #a9a684 #7a8a58 *drop | 490 | 1 | 叫ぶほどしみるが傷は膿まない。2回使える。 | hp=13 t=4.6 n=2 a=aim:-7:45 kg=0.12
    med_d_strap | 学生かばんの締め帯 | 鞄の帯 | df_worn.1 #6a4a36 #b98a4a | 400 | 1 | 留め金で強く締まる。足がしびれるので長くは走れない。 | bl=2 t=2.4 a=run:-9:75 kg=0.1
    med_d_chew | 眠気ざましの噛み薬 | 噛み薬 | df_blis #6b4a34 #b9a06a *bolt | 1900 | 1 | 二度と噛みたくない苦さで耳まで冴える。2回使える。 | t=1 n=2 b=hear:6:150,search:4:150 kg=0.02
    med_d_soap | 石けんと水の洗い袋 | 洗い袋 | df_block.1 #a9b48a #d9dccb *drop | 870 | 1 | 薬ではない。それでも洗った傷は治りが早い。3回使える。 | hp=8 t=4.3 n=3 kg=0.36
    med_d_eyepatch | 船乗りの黒い眼帯 | 黒眼帯 | df_worn #2f3336 #7a5a3c *moon | 730 | 1 | 片目を先に暗がりへ慣らす。残る片目は少し頼りない。 | t=1 b=nv:12:240,sight:-3:240 kg=0.02
    med_d_bitter | 濃すぎる薬草茶 | 薬草茶 | df_kettle.1 #5c6b48 #a8873f *leaf | 1050 | 1 | 飲みきる勇気がいる。腹が落ち着けば傷の痛みも忘れる。 | 1x2 w=18 hp=10 t=5 pk=60 kg=0.5
    med_d_glue | 工作のりの傷ふさぎ | 傷のり | df_drops.3 #d8b04a #4f7f94 *star | 1900 | 1 | 子どもの筆箱から出てきた。指までくっつくが早い。4回使える。 | bl=1 hp=3 t=1.1 kg=0.04 n=4 a=aim:-5:40
    med_d_throat | 煤払いののど薬 | のど薬 | df_drops #8f5a3a #d9b56a *flame | 1900 | 1 | 煙突掃除の男が霧にも効くと気づいた。3回使える。 | t=1.5 n=3 b=fog:12:180 kg=0.06
    med_d_moxa | 灯台守の据え灸 | 据え灸 | df_clam.2 #a98a5f #6b7a4a *tower | 2500 | 2 | 煙を細く上げて腰に据える。熱いが荷が軽くなる。3回使える。 | t=6 n=3 pk=100 b=carry:5:300 kg=0.05
    med_d_sail | 帆布の圧し包帯 | 帆布包帯 | df_gauze.3 #b9ab8a #4f6f80 *ship | 1100 | 2 | ごわつく布だが、大きな傷もひと巻きで止まる。2回使える。 | bl=2 hp=6 t=3.4 n=2 kg=0.2
    med_d_clay | 川床の白い泥薬 | 白泥薬 | df_clam #8a9690 #d5d2c4 *wave | 1050 | 2 | 塗った所が固まり、しばらく叩かれても響かない。動きは鈍る。 | hp=10 t=4 b=res:5:180,run:-3:180 kg=0.15
    med_d_garlic | 黒にんにくの丸薬 | 黒丸薬 | df_drops.4 #3a3230 #b98a5a *flame | 2650 | 2 | 朝まで走れるという。においは犬にも人にも分かる。5回使える。 | t=1.2 n=5 b=stam:16:180,quiet:-6:180 kg=0.06
    med_d_syrup | 甘い咳止めの小瓶 | 咳止め | df_drops.1 #8a3f4a #d98a9a *heart | 2650 | 2 | 子ども用の匙が付いている。眠くなるので狙う前には飲まない。4回使える。 | t=1.4 n=4 b=fog:18:240 a=aim:-6:120 kg=0.15
    med_d_zinc | 白い湿疹の塗り薬 | 白塗薬 | df_clam.1 #b8b4a6 #f0ece0 *snow | 1350 | 2 | 防護服で荒れた肌に。やけどにもよく効く。4回使える。 | hp=13 t=3.1 n=4 kg=0.12
    med_d_band | 膝かばいの編み帯 | 膝帯 | df_worn.2 #4f6a7a #c9b06a *arrow | 1750 | 2 | 痛む膝を巻くと荷運びが苦にならない。外すとどっと疲れる。 | t=4 b=carry:7:420 a=stam:-10:120 kg=0.1
    med_d_mentol | 薄荷脳の吸い棒 | 薄荷棒 | df_inh #4f8a78 #d8e4da *snow | 5400 | 2 | 鼻の奥まで冷えて、遠い物音が近くなる。6回使える。 | t=0.8 n=6 b=hear:10:150,fog:8:150 kg=0.02
    med_d_reed | 葦笛型の吸入筒 | 葦吸入 | df_inh.2 #9a8a52 #5f8a84 *leaf | 3050 | 2 | 吸えば鳴る。霧には効くが隠れて使う物ではない。3回使える。 | t=1.6 n=3 b=fog:26:300,quiet:-12:60 kg=0.05
    med_d_fishgut | 釣り糸の縫い針組 | 釣り縫針 | df_gauze.3 #7a98a0 #a8432f *fish | 990 | 2 | 漁師は自分で縫う。痛みは止まらないが手足は動く。 | sg=30 t=6.5 kg=0.03
    med_d_poultice | 芋の葉の熱湿布 | 芋葉湿布 | df_leaf #5f7a3c #b0783a *leaf | 1050 | 2 | ふかした葉で包む。痛みが長く引き、腹まで温まる。 | pk=480 t=4 e=8 kg=0.18 hp=8
    med_d_splint_umb | 傘の骨の関節留め | 傘関節留 | df_brace.2 #5a6a72 #8a4236 *tri | 940 | 2 | 細い鉄を束ねて縛る。軽くて早く、走っても外れない。 | 2x1 fr=1 t=5.2 pk=80 kg=0.17
    med_d_cup | 検温所の白い顆粒 | 白顆粒 | df_sachet.2 #c9d3cf #4f8a8a *cross | 1200 | 2 | 熱のある者に一包みずつ配った残り。2回使える。 | hp=11 w=6 t=2.2 n=2 kg=0.02
    med_d_lamp | 肝油の黄色い粒 | 肝油粒 | df_blis.1 #b5722f #e0b040 *eye | 3650 | 2 | 毎朝一粒の約束だった。暗がりの輪郭が戻る。6回使える。 | t=1 n=6 b=nv:12:300 kg=0.04
    med_d_charcoal | 腹痛の炭粉 | 炭粉 | df_sachet #2f3030 #a08a5a *dot | 2350 | 2 | 悪い水を飲んだ者の最後の頼み。口の中が黒くなる。3回使える。 | hp=9 t=2.8 n=3 b=hunger:18:300 a=thirst:-12:180 kg=0.05
    med_d_ankle | 足首の砂袋冷やし | 砂袋 | df_sachet.3 #8fa9ad #6b5a46 *wave | 1250 | 2 | 軒下で冷やした砂を当てる。腫れが引いて足が前に出る。 | hp=6 t=4.4 pk=140 b=run:4:120 kg=0.6
    med_d_eyewash | 塩田の目洗い水 | 塩目洗い | df_drops.2 #6f9aa6 #dfe6dc *eye | 2600 | 2 | 煙で赤くなった目によい。一分ほどは涙が止まらない。4回使える。 | t=2 n=4 b=sight:6:240 a=sight:-5:40 kg=0.12
    med_d_nail | 靴屋の革当て | 革当て | df_worn.3 #6a4630 #a98a4a *cat | 1800 | 2 | 縫い目の強い革で傷ごと包む。血も止まり、刃も少しは防ぐ。 | bl=2 t=5 b=res:4:240 kg=0.3
    med_d_smelling | 劇場の気付け小瓶 | 気付け | df_drops.4 #6b4a76 #d8c27a *star | 2400 | 2 | 失神した客のための香り。一息で立てるが頭は痛む。3回使える。 | t=0.7 n=3 st=1 a=hear:-8:40 kg=0.03
    med_d_honeygauze | 蜂の巣箱の蜜布 | 蜜布 | df_gauze.2 #c9913a #8a5a2c *hex | 2000 | 2 | 蜜は傷を腐らせない。じわじわと肉が上がる。2回使える。 | t=4.2 n=2 b=reg:12:180 kg=0.1
    med_d_numb | 山椒のしびれ汁 | 山椒汁 | df_drops.1 #6f7f3a #c9c05a *leaf | 1400 | 2 | 傷口も指先もしびれる。撃つ前には向かない。4回使える。 | pk=200 t=1.6 n=4 a=aim:-10:120 kg=0.1
    med_d_rope | 荷縄の二重締め | 二重締め | df_gauze.1 #a58a58 #57463a *anchor | 900 | 2 | 二本で挟んで締める。骨にも血にも効く荒い手。 | bl=2 fr=1 t=6 hp=6 a=aim:-8:120 kg=0.35 pk=100
    med_d_lotus | 蓮根の湯練り | 蓮根練り | df_mug.3 #7a6a8a #cfc0a4 *flower | 1950 | 2 | とろみがのどに残り、霧の中でも息がしみない。2回使える。 | w=12 e=8 t=3.5 n=2 b=fog:14:300 kg=0.3
    med_d_inj_lily | 百合根の鎮静針 | 鎮静針 | df_inj #d6cfc0 #7f9a6a *flower | 2600 | 3 | 痛みも焦りも遠のく。遠のきすぎて物音に気づかない。 | pk=420 t=1.6 b=aim:7:180,hear:-10:180 kg=0.04
    med_d_inj_ox | 牛追いの力針 | 力針 | df_inj.1 #8a4630 #c9a04a *bolt | 3500 | 3 | 荷を三つ余分に持てる。翌朝のことは考えないように。 | t=1.5 b=carry:10:360,stam:10:120 a=run:-8:240 kg=0.05
    med_d_inj_deer | 鹿の角の駆け針 | 駆け針 | df_inj.2 #a5683f #d9c9a0 *arrow | 2600 | 3 | 曲がり角で止まれないほど足が出る。狙いは期待しない。 | t=1.2 b=run:14:90,aim:-9:90 a=stam:-10:90 kg=0.04 st=1
    med_d_inj_moss | 苔の下の静か針 | 静か針 | df_inj.3 #4f6a4a #a9b58a *paw | 3950 | 3 | 布一枚の音になる。その間は荷も腕も重い。 | t=1.5 b=quiet:27:300,carry:-3:300 kg=0.04
    med_d_bakery | パン屋の熱傷油 | 熱傷油 | df_drops.3 #c98d4a #7a4a34 *flame | 2600 | 3 | 窯の前で働く者が毎日塗る。深いやけどほどよく効く。5回使える。 | hp=36 t=3.7 n=5 kg=0.24
    med_d_drawer | 置き薬の二段箱 | 置き薬 | df_drawer #8f3f36 #d9c48a *maple | 4200 | 3 | 年に一度、行商が中身を足しに来た。たいていの不調に一つはある。6回使える。 | 2x1 hp=19 bl=1 t=3.3 n=6 pk=100 kg=0.67
    med_d_pulse | 脈取りの丸薬筒 | 脈丸薬 | df_blis.2 #7a5a3a #a83f34 *heart | 4650 | 3 | 脈がゆっくりになり息が続く。急に止めると目が回る。4回使える。 | t=1.3 n=4 b=stam:26:240 a=sight:-5:60 kg=0.05
    med_d_ray | 造船所の遮光目薬 | 遮光目薬 | df_drops #3a4a58 #8fb0b8 *tri | 4750 | 3 | 溶接の光を一日見ても平気だという。暗さにはかえって弱い。3回使える。 | t=1.4 n=3 b=sight:10:300,nv:-10:300 kg=0.04
    med_d_barnacle | 船底貝の接ぎ粉 | 接ぎ粉 | df_clam.3 #7f8a86 #c9bfa4 *ship | 4150 | 3 | 砕いた貝が骨のように固まる。折れた所も裂けた所も一度で。 | fr=1 bl=2 t=4 hp=16 kg=0.15 b=res:3:240
    med_d_tidepad | 引き潮の吸い当て | 吸い当て | df_leaf.1 #5f8f94 #c97f4a *wave | 2600 | 3 | 毒も熱も吸うと書いてある。血だけは確かに吸う。4回使える。 | bl=2 hp=9 t=2.6 n=4 kg=0.12
    med_d_rail | 鉄道員の夜勤錠 | 夜勤錠 | df_blis.3 #3b4a6a #e0c86a *moon | 5100 | 3 | 始発まで目が冴える。腹の虫だけが騒ぎ出す。5回使える。 | t=1 n=5 b=nv:16:300,hear:10:300 a=hunger:-14:300 kg=0.03
    med_d_mask | 紙風船の補助吸入 | 紙吸入 | df_inh.3 #b85a44 #e2d9bf *crane | 5700 | 3 | 膨らませて吸い直す。子どもの遊びが霧の備えになった。2回使える。 | t=2.2 n=2 b=fog:42:360,hear:-6:360 kg=0.05
    med_d_cactus | 温室の多肉の汁 | 多肉汁 | df_clam.2 #6a8f5f #b9d08a *leaf | 2600 | 3 | 植物園に残った鉢から採る。冷えてうるおい、傷がふさがる。3回使える。 | hp=22 w=14 t=2.5 n=3 kg=0.2
    med_d_scale | 骨屋の釣り合い具 | 釣合い具 | df_brace.1 #8a6a4a #57707a *key | 2900 | 3 | 曲がった指も肩も元の位置へ。関節の鳴る音だけは我慢。3回使える。 | 2x1 fr=1 sg=18 t=6.5 n=3 kg=0.7
    med_d_kampo | 五種合わせの煎じ薬 | 五種煎じ | df_kettle #6a4a34 #a89a5a *star | 2600 | 3 | 効き目は穏やかだが、飢えも渇きも痛みも少しずつ引く。3回使える。 | 1x2 t=5 n=3 pk=240 b=hunger:22:480,thirst:22:480 kg=0.6
    med_d_sting | 蜂針の目覚まし | 蜂針 | df_drops.2 #d2a030 #3a3026 *bolt | 4500 | 3 | 刺せば痛い。その痛みで手も足も速くなる。3回使える。 | t=0.8 n=3 hp=0 b=search:20:150,swap:10:150 a=res:-4:60 kg=0.02
    med_d_frame | 木型工の折れ曲げ枠 | 曲げ枠 | df_brace.3 #9a7a4a #b5523a *gear | 2600 | 3 | 蝶番つきの枠が傷んだ所だけを避ける。歩くとかすかに鳴る。 | 2x1 fr=1 t=3.4 pk=200 b=carry:4:300,quiet:-5:300 kg=0.8
    med_d_sleep | 半眠りの深呼吸剤 | 半眠剤 | df_inh.1 #57507a #b9c0d4 *moon | 3700 | 3 | 傷の治りが早まるが、まぶたが落ちてくる。2回使える。 | t=2 n=2 b=reg:22:150,sight:-7:150 kg=0.08
    med_d_throw | 投手の肩ほぐし油 | 肩油 | df_drops.4 #8a6a34 #d8c6a0 *ring | 2650 | 3 | 港の球場の控え室から。遠投が利き、指先はすべる。4回使える。 | t=2.4 n=4 b=toss:24:240,swap:-6:240 kg=0.15
    med_d_oyster | 牡蠣殻の胸薬 | 胸薬 | df_sachet.3 #93a09a #c9b48a *heart | 6200 | 3 | 胸のざわつきを鎮める粉。爆風の耳鳴りにも効くと評判。3回使える。 | t=1.8 n=3 b=blast:18:300,aim:5:180 kg=0.04
    med_d_ward | 隔離棟の配給小箱 | 配給小箱 | df_drawer.2 #7f9a94 #c9b27c *shield | 3150 | 3 | 一日分が小さな引き出しに分けてある。減りが早い。8回使える。 | hp=12 t=1.8 n=8 kg=0.35
    med_d_vein | 点滴の早差し袋 | 早差し袋 | df_drops.1 #a9c4c4 #a8433a *drop | 2700 | 3 | 歩きながら腕につなぐ。水も血の気も戻る。 | 1x2 w=40 hp=20 t=6 b=stam:12:180 kg=0.5
    med_d_inj_heron | 青鷺の立ち針 | 立ち針 | df_inj.1 #4a6f8a #d3dedb *crane | 7150 | 4 | 片足でも揺れないほど静まる。走れば台なしになる。 | t=1.4 b=aim:20:240,run:-5:240 kg=0.04
    med_d_inj_rust | 赤さびの逆流針 | 逆流針 | df_inj.2 #9a3f2c #e0a060 *warn | 20800 | 4 | 傷が煮え立つように閉じる。済んだ後の渇きはひどい。 | t=1.2 bl=2 b=reg:44:60 a=thirst:-35:240,stam:-10:120 kg=0.05
    med_d_inj_owl | 梟の眼の点し針 | 梟針 | df_inj.3 #5a4a36 #e0c05a *eye | 5400 | 4 | 闇の中の毛先まで見える。昼の光は痛いほどだ。 | t=1.5 b=nv:34:420,hear:18:420 a=sight:-6:120 kg=0.04
    med_d_inj_dyke | 堤防の踏ん張り針 | 踏ん張り | df_inj #56636a #c98f4a *shield | 16300 | 4 | 吹き飛ばされても膝をつかない。切れるとその分が足に来る。 | t=1.8 b=res:13:150,blast:24:150 a=run:-10:120 kg=0.06
    med_d_smith | 鍛冶場の火傷包み | 火傷包み | df_leaf.3 #7a3f2f #d8cbb0 *flame | 5400 | 4 | 油と石綿に見えるが薬草の繊維だ。大きなやけどを丸ごと包む。4回使える。 | hp=60 t=4.6 n=4 pk=200 kg=0.3
    med_d_shark | 鮫皮の止血当て | 鮫皮当て | df_gauze.1 #57666e #c04a3a *fish | 5450 | 4 | ざらつく皮が傷をつかんで離さない。一秒で血が止まる。6回使える。 | bl=2 t=0.8 n=6 hp=5 kg=0.09
    med_d_field | 峠の産婆の手さげ | 産婆鞄 | df_drawer.1 #6b5a7a #d9c9a0 *flower | 6050 | 4 | 命を迎える道具は、命をつなぐ道具でもある。7回使える。 | 2x1 hp=44 bl=2 t=3.6 n=7 kg=0.9
    med_d_bone | 角笛細工の骨釘 | 骨釘 | df_brace.3 #c9bda0 #4a5a5e *key | 9600 | 4 | 砕けた骨を内側から留める。本職でも額に汗をかく。3回使える。 | 2x1 fr=1 sg=46 t=7 n=3 kg=0.4
    med_d_thief | 忍び屋の気配消し | 気配消し | df_sachet.2 #34383f #8f93a0 *paw | 9450 | 4 | 足音も体臭も布団の中に置いてきたよう。耳も少し遠い。3回使える。 | t=2 n=3 b=quiet:26:360,hear:-6:360 kg=0.03
    med_d_double | 表裏の二色錠 | 二色錠 | df_blis.3 #8a3f4a #6f9a8a *ring | 7750 | 4 | 表は痛み、裏は息切れに効く。割らずに飲むこと。6回使える。 | pk=360 t=1 n=6 st=1 kg=0.03
    med_d_fogmilk | 霧喰い苔の乳液 | 苔乳液 | df_drops.2 #7a9a6a #dfe4c0 *leaf | 13900 | 4 | 鴎崎の研究員が苔から搾った。霧が甘く感じられる。3回使える。 | t=1.8 n=3 b=fog:48:360 a=hear:-10:180 kg=0.1
    med_d_looter | 質屋の目利き薬 | 目利き薬 | df_drops.4 #a8862f #3f5a52 *eye | 6200 | 4 | 光る物だけが浮いて見える。欲も出るので引き際を忘れずに。4回使える。 | t=1.5 n=4 b=search:30:300 a=aim:-8:90 kg=0.05
    med_d_press | 与圧室の回復筒 | 回復筒 | df_inh.2 #c9cdc6 #a8563a *wave | 12500 | 4 | 潜水病の治療を片手の大きさにした。ゆっくり深く効く。2回使える。 | 1x2 t=7 n=2 hp=40 st=1 b=reg:18:240 kg=0.8
    med_d_ironpot | 鉄鍋の滋養煎じ | 滋養煎じ | df_nabe.1 #3f4446 #a8823a *flame | 9550 | 4 | 獣の骨と根を二日煮た。荷が軽く、腹も減らない。4回使える。 | 2x1 w=12 e=15 t=5.5 n=4 b=carry:8:420 kg=1.2
    med_d_amber | 琥珀の傷漆 | 傷漆 | df_kintsugi.2 #b5762a #f0c870 *drop | 24000 | 4 | 傷に塗ると硬い膜になる。同じ所を撃たれても割れない。4回使える。 | hp=20 t=3 n=4 b=res:9:240 kg=0.1
    med_d_lung | 素潜り漁の肺薬 | 肺薬 | df_inh.3 #3f7f8f #e0c890 *fish | 19700 | 4 | 環礁の海女は一息で底の貝を三つ拾う。3回使える。 | t=1.6 n=3 st=1 b=stam:44:240,fog:20:240 a=hunger:-18:300 kg=0.05
    med_d_tremor | 砲手の耳蝋 | 耳蝋 | df_clam.3 #c9a45a #6a5a4a *note | 5400 | 4 | 詰めれば大砲の隣でも眠れる。呼ばれても気づかない。5回使える。 | t=1.2 n=5 b=blast:36:420,hear:-16:420 kg=0.03
    med_d_quarant | 検疫医の黒革手帳 | 黒革手帳 | df_kit.1 #2f2f33 #5f8f88 *key | 9700 | 4 | 手帳に見えて、中は薬と糸と刃物。頁をめくる速さで処置できる。5回使える。 | hp=26 bl=2 sg=24 t=3.2 n=5 kg=0.25
    med_d_inj_dawn | 夜明け前の赤針 | 赤針 | df_inj.4 #a8342c #f0cf7a *sun | 47200 | 5 | 倒れる者を走らせる針。切れたとき、そばに誰かがいるとよい。 | t=0.8 hp=60 bl=2 pk=300 b=run:10:120,stam:45:120 a=stam:-30:180,aim:-10:120 kg=0.05
    med_d_inj_still | 凪の底の蒼針 | 蒼針 | df_inj.4 #2f5f7f #d9e6e2 *wave | 20000 | 5 | 世界が水の底のように遅く静かになる。耳だけがよく働く。 | t=1.4 b=aim:20:180,quiet:16:180,hear:14:180 a=run:-12:150,stam:-15:150 kg=0.05
    med_d_islandbox | 遠凪の巫女の薬箱 | 巫女薬箱 | df_drawer.3 #b8a06a #7a3a3f *moon | 25500 | 5 | 九つの引き出しに島の九つの薬。順に開ければ立てる。9回使える。 | 2x2 hp=44 bl=2 fr=1 t=4 n=9 pk=150 kg=1.8
    med_d_surgeon | 右腕だけの執刀機 | 執刀機 | df_picker.3 #c9cfc8 #3f6f78 *cross | 43800 | 5 | 黒崎の義手職人の作。震えない指で縫う。電池は切れない。5回使える。 | 2x1 sg=62 bl=2 t=4.4 n=5 hp=15 kg=1.6
    med_d_gill | 人工えらの首巻き | えら首巻 | df_inh.1 #57848a #c5d5c8 *fish | 71300 | 5 | 霧を水のように吸って吐く。声がこもり足音も丸くなる。3回使える。 | t=3 n=3 b=fog:66:420,quiet:6:420 kg=0.4
    med_d_turtle | 亀甲の守り膏 | 亀甲膏 | df_clam.3 #5f6a3a #d8c48a *hex | 71300 | 5 | 皮膚が甲羅のように鈍くなる。走る気も起きない。3回使える。 | t=2.6 n=3 hp=25 b=res:12:240,blast:16:240 a=run:-5:120 kg=0.2
    med_d_feast | 百薬の長寿丸 | 長寿丸 | df_drops.4 #7a2f34 #e0b84a *crown | 59300 | 5 | 百種を三年寝かせた一粒。飢えも渇きも痛みも遠い国の話になる。4回使える。 | t=1.2 n=4 pk=600 b=hunger:40:600,thirst:40:600,reg:6:600 kg=0.04
    med_d_wing | 渡り鳥の長旅剤 | 長旅剤 | df_blis.2 #3f5f7a #f0e0b0 *bird | 36000 | 5 | 海を越える鳥のように休まず動ける。降りた途端に眠い。5回使える。 | t=1 n=5 st=1 b=stam:28:300,carry:7:300 a=sight:-8:120 kg=0.04
    med_d_firstlight | 初明かりの蘇生針 | 蘇生針 | df_inj.4 #e0d3a8 #e8b84a *star | 240000 | 6 | 鴎崎で一度だけ作られた。光が血管を通るのが見えるという。2回使える。 | t=1 n=2 hp=80 bl=2 fr=1 pk=480 b=reg:30:90,res:12:90 kg=0.06
  `),
  ...table('food', `
    // Kirihama: harbour canteens, night stalls, the station
    food_d_k_taiyaki | 桟橋屋台の鯛焼き | 鯛焼き | df_fish #b9773a #5a3a2a | 220 | 1 | しっぽまで餡が入るのは霧浜だけだと店主は譲らない。 | 2x1 e=16 w=-5 t=2.9 kg=0.11
    food_d_k_korokke | 市場裏の蟹ころっけ | 蟹ころ | df_fry #c08a45 #a8432f *crab | 240 | 1 | 割ると湯気と殻のかけら。ころもで口の中が乾く。 | e=19 w=-9 t=3.5 kg=0.18
    food_d_k_nikuman | 終電前の肉まん | 肉まん | df_bun #e2d6bf #c9a06a | 480 | 1 | 改札の横で最後まで湯気を上げていた。両手が温まる。 | e=29 w=2 t=2.3 kg=0.14 b=aim:2:60
    food_d_k_sobamae | 立ち食いの素うどん | 素うどん | df_noodle #4f5f6a #d9c08a *wave | 450 | 1 | 三分で出て、三分で食べ、三分で乗り換える。 | e=23 w=18 t=3.7 kg=0.43
    food_d_k_kushi | 倉庫番の焼き団子串 | 団子串 | df_stick.2 #d8cba8 #b0762f | 320 | 1 | 火鉢で三つずつ焼く。串は最後に楊枝になる。 | 2x1 e=24 w=-3 t=2 kg=0.1
    food_d_k_menchi | 港線の揚げ肉挟み | 揚げ肉挟 | df_bun.3 #c98d4e #8a4a2f | 750 | 2 | 片手で持てる大きさに潰してある。ソースは袖につく。 | e=43 w=-7 t=2.6 kg=0.2 b=stam:5:165
    food_d_k_sabasando | 鯖と酢玉ねぎのパン | 鯖パン | df_bun.4 #c9a468 #4f7f8a *fish | 750 | 2 | 異国の船乗りが教えた食べ方。酸っぱさが眠気を飛ばす。 | e=35 w=2 t=3.1 kg=0.24 b=search:6:240
    food_d_k_ikameshi | 烏賊の腹詰め飯 | 烏賊飯 | df_ika #b0705a #e2d3b0 | 760 | 2 | 米が甘辛い汁を吸いきっている。輪に切って2回食べられる。 | 2x1 e=29 w=3 t=3.5 n=2 kg=0.37
    food_d_k_shichimi | 唐辛子屋のもつ煮 | もつ煮 | df_mug.1 #7a3f2c #b5622f *flame | 1150 | 2 | 汗が吹き出て目が覚める。水が欲しくなるのは承知のうえ。 | e=33 w=-10 t=3 kg=0.35 b=stam:10:180,hear:5:180
    food_d_k_kakiage | 桜えびのかき揚げ丼 | 揚げ丼 | df_noodle.2 #3f4f5a #d08a4a *flower | 1300 | 3 | 丼からはみ出すのが決まり。食べ終えると立ちたくなくなる。 | e=54 w=6 t=4 kg=0.45 a=run:-3:90 b=stam:6:240
    food_d_k_purin | 喫茶「霧笛」の固い蒸し菓子 | 固蒸菓子 | df_mochi.1 #d9a650 #6a3a22 *note | 700 | 2 | 匙を立てても倒れない。苦い蜜が底にたまっている。 | e=26 w=6 t=2.2 kg=0.14 b=aim:4:240
    food_d_k_yakigaki | 岸壁の焼き牡蠣 | 焼き牡蠣 | df_shell #8f9a96 #d9d0b5 | 980 | 3 | 殻の汁ごとすする。二つに一つは真珠を期待してしまう。 | e=34 w=8 t=2.8 kg=0.2 b=nv:10:300,reg:3:240
    food_d_k_hayashi | 船客食堂の黒い煮込み飯 | 黒煮込飯 | df_curry #4f2f26 #a8603a | 1350 | 3 | 三日煮た汁が米に合う。白い上着では注文しないこと。 | 2x1 e=52 w=6 t=4.4 kg=0.5 b=carry:3:300
    food_d_k_shumai | 中華街の蟹しゅうまい | 蟹焼売 | df_mochi #e6d3b0 #c9562f *crab | 1250 | 3 | 折り箱に六つ並ぶ。電車で開けると隣の人が見る。3回に分けて食べる。 | e=21 w=1 t=1.8 n=3 kg=0.26 b=search:7:120
    food_d_k_don | 競り人の三色どんぶり | 三色丼 | df_noodle.4 #2f4a5a #c9503a *star | 3500 | 4 | 競り落とせなかった切れ端だけを盛った一番うまい飯。 | 2x1 e=64 w=12 t=4.2 kg=0.55 b=stam:12:300
    food_d_k_bouillabaisse | 霧笛楼の魚介鍋 | 魚介鍋 | df_nabe #b5562f #d9a34a *ship | 5000 | 4 | 海老の頭まで煮出した赤い汁。四人分だが4回に分けてもよい。 | 2x1 e=34 w=22 t=5 n=4 kg=1.4 b=reg:4:240
    food_d_k_gala | 進水式の鯛の塩釜 | 塩釜鯛 | df_fish.4 #c05a4a #e9e2d0 *crown | 9800 | 5 | 木槌で塩を割ると湯気が立つ。祝いの席の魚は皆で4回食べられる。 | 2x1 e=50 w=6 t=4.5 n=4 kg=1.5 b=carry:4:300,stam:10:300
    // Shiomi: the refinery, heat, salt, night shifts
    food_d_s_ramune | 炉前の塩むすび | 炉前塩飯 | df_rice #e9e3d2 #8a9aa0 | 360 | 1 | 汗で出たぶんを米で返す。塩の粒がじゃりっと鳴る。 | e=18 w=-5 t=1.7 kg=0.11 b=stam:5:180
    food_d_s_gum | 配管工の酸っぱい豆 | 酸っぱ豆 | fd_bag #7a8a4a #c9b05a | 640 | 1 | 一粒で唾がわく。のどが渇いた時に思い出せ。4回つまめる。 | e=8 w=3 t=1 n=4 kg=0.06
    food_d_s_kata | 守衛室の堅焼き | 堅焼き | fd_cracker #a8783e #6a4a2e | 490 | 1 | 歯の丈夫さを競うための菓子。噛む音は廊下まで届く。3回分ある。 | e=12 w=-4 t=1.7 n=3 kg=0.09 a=quiet:-11:30
    food_d_s_yakisoba | 防爆灯の下の揚げ春巻き | 揚げ春巻 | df_gyoza.1 #a8703a #d9b06a | 540 | 2 | 火気厳禁の隣で鉄板を出す度胸が味になっている。 | e=42 w=-4 t=4.2 kg=0.4
    food_d_s_tonjiru | 第二食堂の豚汁 | 豚汁 | df_mug #6a4a34 #b98a4e *leaf | 710 | 2 | 朝六時、列の先頭だけが肉を多くもらえた。 | e=28 w=22 t=3.6 kg=0.42 b=carry:2:240
    food_d_s_karaage | 当直のにんにく揚げ鶏 | 揚げ鶏 | df_roast.1 #a5632c #d9b56a | 690 | 2 | 元気は出るが、隠れている場所も匂いで知れる。 | e=42 w=-8 t=3 kg=0.25 b=stam:12:240,quiet:-8:240
    food_d_s_ice | 冷却塔の塩氷菓 | 塩氷菓 | df_ice #a9cfd6 #e9e2c8 *snow | 480 | 2 | 炎天の鉄板を歩いた後に一本。頭がきんとする。 | e=9 w=30 t=1.2 kg=0.1 b=run:4:90 a=aim:-6:20
    food_d_s_sui | 休憩所の梅昆布水 | 梅昆布水 | df_glass #b5695a #8a9a6a *flower | 300 | 1 | 冷水機の横の大瓶から柄杓で一杯。 | drink=1 w=31 e=3 t=2.6 kg=0.23
    food_d_s_mugi | 鉄瓶の濃い麦湯 | 濃い麦湯 | df_kettle.2 #4a4440 #a8763a *gear | 640 | 1 | 炉の熱で勝手に沸く。3回飲める。 | 1x2 drink=1 w=17 e=1 t=3.6 n=3 kg=1.25
    food_d_s_lemon | 防熱服の塩檸檬水 | 塩檸檬水 | df_glass.1 #c9b84a #e3dcc0 *bolt | 990 | 2 | 服の下に管を通して飲む。汗をかく者には砂糖より塩。2回飲める。 | drink=1 w=30 e=6 t=1.6 n=2 kg=0.6 b=thirst:8:300
    food_d_s_kurozu | 所長室の黒酢割り | 黒酢割り | df_glass.3 #2f2422 #8a4a3a *dot | 630 | 2 | 薄めても鼻に来る。昼までの仕事が一つ早く終わる。 | drink=1 w=22 e=8 t=2 kg=0.3 b=search:9:240
    food_d_s_kimchi | 非番の辛味噌鍋 | 辛味噌鍋 | df_nabe.2 #4a3a36 #b53a2a *flame | 2450 | 3 | 非番の夜は、全員が赤い顔で黙って食べる。3回に分けられる。 | 2x1 e=30 w=8 t=4.6 n=3 kg=1.1 b=stam:14:240 a=thirst:-10:240
    food_d_s_liver | 溶鉄色のレバー串 | 肝串 | df_stick.3 #7a3a30 #a86a4a | 1450 | 3 | 血が足りない顔の者には黙って二本出てくる。2回食べられる。 | 2x1 e=24 w=-2 t=2.2 n=2 kg=0.2 b=reg:5:180
    food_d_s_kyuri | 夜勤明けの冷やし胡瓜 | 冷やし瓜 | df_stick.4 #5a8a4a #c9b04a | 260 | 1 | 割り箸に刺した一本。噛むたびに頭の熱が引く。 | 2x1 e=5 w=19 t=1.7 kg=0.16
    food_d_s_milk | 精製場の練乳珈琲 | 練乳珈琲 | df_mug.2 #c9bfa8 #5a3a28 *moon | 2450 | 3 | 甘さで角が立つほど濃い。三十分は誰より耳がさえる。 | drink=1 w=16 e=20 t=2.4 kg=0.25 b=hear:10:300,search:8:300
    food_d_s_lunch | 煙突登りの吊るし弁当 | 吊し弁当 | df_bento.3 #7a8288 #c98d4a *tower | 1650 | 3 | 綱で上げ下げするので汁気は一切ない。2回に分けて食べる。 | 2x1 e=36 w=-5 t=3.2 n=2 kg=0.63 b=carry:4:375
    food_d_s_gyu | 操業記念の牛すじ煮 | 牛すじ煮 | df_nabe.1 #3d4a54 #d8893a *star | 5000 | 4 | 無事故千日の日にだけ鍋が出た。箸で切れる。3回食べられる。 | 2x1 e=50 w=10 t=4.1 n=3 kg=1.27 b=res:4:300
    food_d_s_flame | 火の番の焼き酒粕 | 焼き酒粕 | df_cake #d9cba8 #8a5a34 | 970 | 3 | あぶると甘く香る。体は温まるが指は少し笑う。 | e=40 w=8 t=3 kg=0.15 b=res:4:300 a=aim:-5:120
    food_d_s_steak | 閉所前夜の鉄板焼き | 鉄板焼き | df_curry.1 #6a3426 #b5803a *flame | 9800 | 5 | 閉まる前の晩、冷蔵庫の肉を残らず焼いた。その最後の一皿。 | 2x1 e=74 w=-6 t=5 kg=0.7 b=carry:5:420,stam:14:420
    // Kurosaki: the shipyard, big portions, sweet tooth of the night watch
    food_d_c_imo | 焚き火の石焼き芋 | 石焼き芋 | fd_imo #8a4a5a #d9a84a | 290 | 1 | 鋲打ちの火床に埋めておく。二つに割ると湯気が顔に来る。 | e=20 w=1 t=4.3 kg=0.28
    food_d_c_mimi | パン耳の砂糖揚げ | 耳揚げ | df_fry.2 #c9964a #e9e0c8 | 640 | 1 | 一袋で昼から夕方までもつ。3回つまめる。 | e=17 w=-4 t=1 n=3 kg=0.11
    food_d_c_sumashi | 船大工の木の椀汁 | 木椀汁 | df_mug.3 #8a5f3a #b9c08a *ship | 330 | 1 | 具は日替わり、椀は十年同じ。 | drink=1 e=9 w=21 t=3.1 kg=0.36
    food_d_c_bakudan | 進水台の爆弾おにぎり | 爆弾飯 | df_rice #2f3a34 #c9562f | 790 | 2 | 海苔でくるんだ顔ほどの玉。中身は食べるまで分からない。2回食べられる。 | e=32 w=-3 t=3.9 n=2 kg=0.45
    food_d_c_omu | 職長の玉子巻き飯 | 玉子飯 | df_cake.4 #e0b03f #b5452f | 920 | 2 | 強面の職長が頼むのはいつもこれ。旗は自分で立てる。 | e=40 w=3 t=2.6 kg=0.33 b=aim:3:165
    food_d_c_chikuwa | 竹輪と胡瓜の船板のせ | 船板のせ | df_maki #c9a05a #6a9a4a | 800 | 2 | 切って詰めて並べるだけ。並べ方に組の意地が出る。3回つまめる。 | 2x1 e=14 w=7 t=1.4 n=3 kg=0.24
    food_d_c_katsudon | 合格祈願のかつ丼 | かつ丼 | df_curry.1 #d0963f #6a8a4a *check | 2450 | 3 | 溶接試験の朝に食べる。落ちた者は翌年も食べる。 | 2x1 e=58 w=4 t=4 kg=0.5 b=aim:4:180,stam:6:180
    food_d_c_zenzai | 夜警の栗ぜんざい | 栗善哉 | df_noodle.3 #5a3a34 #6a3a34 *moon | 1050 | 3 | 見回り三周でご褒美。甘さで寒さが半分になる。 | e=40 w=14 t=3.8 kg=0.36 b=quiet:6:240
    food_d_c_dora | 銅鑼の形のどら焼き | 銅鑼焼き | df_cake.2 #a8683a #4a2a24 *note | 530 | 2 | 昼の合図の銅鑼にそっくり。叩くと怒られる。 | e=33 w=-4 t=2.2 kg=0.12 b=carry:2:180
    food_d_c_hotcoffee | 鋲打ちの缶温め珈琲 | 鋲珈琲 | df_mug.4 #7f8a8e #3a261c *anchor | 580 | 2 | 赤く焼けた鋲を落として温める。鉄の味は気にしない。 | drink=1 w=18 e=6 t=1.8 kg=0.3 b=stam:12:180
    food_d_c_ginger | 船渠前の生姜葛湯 | 生姜葛湯 | df_mug.1 #a87a3a #e2cfa0 *flame | 680 | 2 | とろみが冷めない。急いで飲む者は舌を焼く。 | drink=1 w=22 e=12 t=4.2 kg=0.32 b=res:2:240,fog:8:240
    food_d_c_sake | 棟梁の瓢箪酒 | 瓢箪酒 | df_gourd #a8743a #a83a2f *maple | 880 | 3 | 一口で怖いものがなくなり、二口で的が二つになる。4回飲める。 | 1x2 drink=1 w=10 e=7 t=1.4 n=4 kg=0.7 b=res:4:240,aim:-7:240
    food_d_c_tofu | 黒崎の鉄砂豆腐 | 鉄砂豆腐 | df_block.2 #5a6066 #b5a06a | 940 | 3 | 黒胡麻を鉄の砂に見立てた。冷えていて、するりと入る。 | e=24 w=19 t=2 kg=0.29 b=reg:3:240
    food_d_c_hayabento | 早弁用の隠し弁当 | 隠し弁当 | df_bento #4a5a5f #8fae6a | 1350 | 3 | 引き出しの二段目に収まる薄さ。監督に気づかれずに食べる。 | 2x1 e=45 w=2 t=2.2 kg=0.34 b=quiet:8:300
    food_d_c_curry | 金曜日の造船カレー | 造船飯 | df_curry.2 #9a5f2a #c9503a *ship | 4350 | 4 | 曜日を忘れないための一皿。辛さは船の大きさで決まる。2回食べられる。 | 2x1 e=43 w=4 t=3.9 n=2 kg=0.95 b=stam:10:285,hear:4:285
    food_d_c_hire | 双胴船のふたり鍋 | 二人鍋 | df_nabe.3 #57707a #c97f3a *heart | 4150 | 4 | 仕切りの左は辛く、右は甘い。取り合うように5回食べられる。 | 2x1 e=28 w=18 t=4.4 n=5 kg=1.7 b=carry:4:300
    food_d_c_launch | 命名式の三段ケーキ | 命名菓子 | df_cake.1 #c97f6a #f0e6d2 *crown | 9800 | 5 | 切り分ける前に船の名を叫ぶ。叫ばなくても6回食べられる。 | 2x2 e=38 w=6 t=2.6 n=6 kg=1.6 b=search:10:300,aim:4:300
    // Kamomezaki: quarantine cape, careful kitchens, nuns' garden, sea birds
    food_d_g_oyu | 隔離食の七分がゆ | 七分がゆ | df_noodle.1 #c9cdc4 #e9e4d4 *cross | 460 | 1 | 味がしないのは病人の舌のせいにされた。 | e=18 w=20 t=3.8 kg=0.38 b=reg:1:180
    food_d_g_bisque | 消毒釜の塩ビスケット | 釜ビスケ | fd_cracker.1 #d0b88a #8a9a9a | 640 | 1 | 煮沸と同じ釜で焼いた。やけに清潔な味がする。4回分ある。 | e=13 w=-3 t=1.9 n=4 kg=0.17
    food_d_g_jelly | 面会者の果汁寒天 | 果汁寒天 | fd_jelly #c96a5a #e0b85a | 380 | 1 | ガラス越しに渡せる固さ。差出人の名は消えている。 | e=18 w=17 t=1.7 kg=0.11
    food_d_g_hatomugi | 婦長の鳩麦茶 | 鳩麦茶 | df_kettle #8a9a7a #c9a86a *bird | 640 | 1 | 肌にも胃にもよいと言って三杯飲ませる。3回飲める。 | 1x2 drink=1 w=16 e=3 t=1.9 n=3 kg=0.7
    food_d_g_yasai | 屋上の温室サラダ | 温室菜 | df_basket.1 #8f8a5a #c9452f *leaf | 670 | 2 | 土に触れるのが唯一の楽しみだった者が育てた。 | 2x1 e=20 w=22 t=3 kg=0.3 b=sight:3:240
    food_d_g_scone | 修道院の丸パン | 修道パン | df_bun.1 #c9a06a #7a4a34 *flower | 680 | 2 | 無言で焼くのでよくふくらむという。割って2回食べられる。 | e=20 w=-3 t=2.5 n=2 kg=0.22 b=quiet:4:225
    food_d_g_honeytea | 礼拝堂の蜂蜜湯 | 蜂蜜湯 | df_mug.2 #b9a98a #e0a83a *star | 720 | 2 | 祈りの後に一杯だけ出る。のどの棘が取れる。 | drink=1 w=24 e=12 t=2.8 kg=0.3 b=fog:12:300
    food_d_g_senji | 検疫官の枇杷の葉茶 | 枇杷葉茶 | df_glass.2 #a8854a #6a7a4a *leaf | 860 | 2 | 規則では禁止、習慣では毎日。2回飲める。 | drink=1 w=25 e=2 t=2 n=2 kg=0.5 b=reg:2:240
    food_d_g_egg | 鴎の斜面の落とし卵 | 落とし卵 | fd_egg #c9cdbb #e0a040 | 480 | 2 | 巣から転げた分だけをもらう約束。塩はなくてもうまい。 | e=27 w=5 t=2 kg=0.1 b=nv:6:240
    food_d_g_potato | 療養所の芋と牛乳の焼き皿 | 芋焼き皿 | df_gyoza.2 #d9b060 #fff0cc | 710 | 2 | 焦げ目の所から奪い合いになる。病人ほど元気に奪う。 | 2x1 e=44 w=6 t=4.4 kg=0.45
    food_d_g_mint | 薬草園の薄荷氷水 | 薄荷氷水 | df_glass.1 #6fae94 #d9e6d4 *leaf | 880 | 3 | 鼻の奥まで風が通る。霧の日の午後に出された。 | drink=1 w=31 e=2 t=1.6 kg=0.35 b=fog:10:240,hear:4:240
    food_d_g_soupdays | 曜日札つきの配膳汁 | 曜日汁 | fd_cup #c9d0c9 #4f8a8a *note | 460 | 1 | 木曜の札が残っている。何の木曜かは分からない。 | e=16 w=26 t=2.1 kg=0.41
    food_d_g_kabocha | 看護棟の南瓜まんじゅう | 南瓜饅頭 | df_bun.2 #d89a3a #7a4a28 *maple | 740 | 2 | 手のひらに三つ。一つは患者、一つは看護師、一つは自分。3回食べられる。 | e=14 w=1 t=1.6 n=3 kg=0.26
    food_d_g_sanma | 岬番の秋刀魚の糠焼き | 糠秋刀魚 | df_fish.3 #4f6a7a #d9a04a | 880 | 3 | 焼く匂いで岬じゅうの猫が集まる。隠密行動には不向き。 | 2x1 e=50 w=-4 t=3.2 kg=0.25 b=nv:12:300,quiet:-3:60
    food_d_g_amazake | 仮設病棟の甘い粥酒 | 甘い粥酒 | df_mug #e2d8c4 #d9c9a8 *flower | 2300 | 3 | 酒ではない。飲む点滴と呼んだ医者がいた。3回飲める。 | 1x2 drink=1 w=18 e=17 t=2.6 n=3 kg=0.8 b=reg:3:300
    food_d_g_kiss | 卵白の白い焼き菓子 | 白焼菓子 | df_mochi.2 #efe8dc #d99aa0 | 1250 | 3 | かじると空気のように消える。箱を5回開けられる。 | e=11 w=-2 t=1 n=5 kg=0.1 b=search:5:120
    food_d_g_syrup | 庭師の薔薇水 | 薔薇水 | df_gourd.1 #c97f8a #e9d8c0 *flower | 1650 | 3 | 花びらを百枚煮つめた。緊張で震える手が止まる。2回飲める。 | drink=1 w=21 e=9 t=1.8 n=2 kg=0.4 b=aim:6:300
    food_d_g_clinic | 医局の夜食セット | 医局夜食 | df_bento.2 #7f9a9a #d9a86a *cross | 1350 | 3 | 三分で食べて三分寝るための組み合わせ。2回に分けられる。 | 2x1 e=32 w=10 t=2 n=2 kg=0.55 b=med:8:300
    food_d_g_shojin | 尼寺の精進七品 | 精進七品 | df_bento.1 #6a2f2a #8fae6a *flower | 4400 | 4 | 肉も魚もないのに誰も気づかない。7回に分けて味わえる。 | 2x1 e=20 w=9 t=2.4 n=7 kg=1 b=med:10:360,quiet:5:360
    food_d_g_bird | 渡り鳥の丸焼き | 鳥の丸焼 | df_roast #a8622f #c9a86a | 5000 | 4 | 羽の下に香草を詰めた。骨の周りまで4回食べられる。 | 2x1 e=42 w=-6 t=3.6 n=4 kg=1.1 b=stam:12:360
    food_d_g_fogtea | 霧で淹れた白い茶 | 霧の茶 | df_mug.5 #d5d9d2 #c9d6c4 *wave | 4950 | 4 | 集めた霧の滴だけで淹れる。飲むと霧のほうがよけて通る。2回飲める。 | drink=1 w=33 e=4 t=3.4 n=2 kg=0.4 b=fog:14:420,sight:6:420
    food_d_g_cure | 快気祝いの鯛茶 | 快気鯛茶 | df_noodle #c9b98a #e0a894 *crown | 9800 | 5 | 岬を出ていく者にだけ出された。もう戻るなという味がする。 | e=66 w=38 t=3.6 kg=0.5 b=reg:5:300,med:14:300
    // Toonagi: the atoll, fruit, coconut, raw fish, sun
    food_d_t_coco | 割りたての椰子の実 | 椰子の実 | kf_bowl #6a4a2e #e9e2d0 *leaf | 360 | 1 | 石で叩けば飲めて、匙を作れば食べられる。 | drink=1 w=30 e=6 t=4.6 kg=0.9
    food_d_t_bananaleaf | 芭蕉の葉の蒸しバナナ | 蒸しバナ | df_mochi.3 #d9b04a #5f8a3c | 300 | 1 | 葉の香りが移って、熱いうちが一番甘い。 | e=17 w=4 t=1.8 kg=0.11
    food_d_t_tobiuo | 飛び魚の日干し | 飛び魚干 | fd_fish #5f8a9a #c9b98a | 400 | 1 | 甲板に自分から飛び込んだのを干しただけ。2回食べられる。 | 2x1 e=15 w=-7 t=2.2 n=2 kg=0.12
    food_d_t_papaya | 青い瓜木の塩もみ | 塩もみ瓜 | df_noodle.2 #7a5a3a #8fae5f *sun | 290 | 1 | 熟す前の実を千切りにする。しゃきしゃきと水気が多い。 | e=8 w=15 t=2.2 kg=0.33
    food_d_t_sugarcane | 甘い茎の輪切り | 甘い茎 | tf_rings #a8ae5a #7a6a3a | 640 | 1 | 噛んで汁だけ吸い、筋は捨てる。4回かじれる。 | e=6 w=6 t=1.6 n=4 kg=0.2
    food_d_t_lime | 環礁の青檸檬水 | 青檸檬水 | df_glass.1 #a9c45a #e2e9cf *sun | 430 | 1 | 酸っぱい顔で笑い合うのが島の挨拶。 | drink=1 w=31 e=2 t=1.3 kg=0.27 b=search:4:150
    food_d_t_poke | 漁師の漬け鮪飯 | 漬け鮪飯 | df_noodle.4 #5f7f6a #a83a34 *fish | 990 | 2 | 醤油に放り込んで櫂を漕ぐあいだに味がしみる。 | e=41 w=5 t=2.9 kg=0.36 b=stam:6:240
    food_d_t_taro | 石蒸しの里芋餅 | 石蒸し芋 | df_mochi #8a6f8a #d9c8a8 | 880 | 3 | 焼けた石と砂に半日埋める。腹の底に長く残る。 | e=34 w=2 t=3.4 kg=0.26 b=hunger:12:420
    food_d_t_mango | 雨季の樹熟マンゴー | 樹熟実 | fd_fruit #e09a30 #c9452f | 480 | 2 | 落ちる音を聞いてから拾いに行く。手も顔もべたべたになる。 | e=22 w=23 t=2.5 kg=0.32 a=swap:-6:45
    food_d_t_octopus | 珊瑚石の蛸焼き | 珊瑚蛸 | df_stick.1 #a84a3f #c9a06a | 580 | 2 | 足を叩いて柔らかくするのは子どもの役目。2回食べられる。 | 2x1 e=23 w=-3 t=3 n=2 kg=0.31
    food_d_t_bread | 帆の上の天日パン | 天日パン | df_cake.2 #d0a868 #e9dcc0 *sun | 440 | 2 | 窯はない。黒い帆に貼りつけて昼の太陽に任せる。 | e=37 w=-5 t=2.7 kg=0.24
    food_d_t_kava | 長老の苦い根の椀 | 苦根の椀 | df_mug.3 #7a6a4f #a8966a *skull | 610 | 2 | 舌がしびれ、怒りが消える。飲んだ者は約束を破れない。 | drink=1 w=24 e=6 t=3.2 kg=0.3 b=res:6:300,hear:-4:180
    food_d_t_coconutice | 雲丹壺の氷菓子 | 雲丹氷菓 | df_ice.3 #e6d6b8 #e0973a *crab | 1250 | 3 | 甘いのか磯なのか、食べ終えるまで分からない。 | e=26 w=20 t=1.8 kg=0.15 b=aim:4:300,thirst:8:300
    food_d_t_ray | 赤えいの椰子煮 | えい椰子 | df_nabe.2 #5a6a4a #e0c48a *fish | 1900 | 3 | 骨まで柔らかい。白い汁を残すと網元に叱られる。2回食べられる。 | 2x1 e=35 w=15 t=3.8 n=2 kg=0.8 b=thirst:12:360
    food_d_t_lobster | 月夜の伊勢海老焼き | 海老焼き | df_fry.1 #c9562f #8fb05a *moon | 3700 | 4 | 殻が赤くなる音を聞きながら待つ。3回食べられる。 | 2x1 e=40 w=2 t=3 n=3 kg=0.8 b=stam:10:360,nv:10:360
    food_d_t_pearlsoup | 真珠母の白い汁 | 真珠汁 | df_shell.2 #c9d3d0 #efe6d6 *moon | 3300 | 4 | 貝を開けるたびに願いを一つ言う。汁は澄んで甘い。2回飲める。 | drink=1 w=34 e=20 t=3 n=2 kg=0.5 b=reg:5:300
    food_d_t_feast | 大椀の宴の豚 | 宴の豚 | df_nabe #8a4a30 #c98a4a *sun | 9800 | 5 | 一晩かけて土の中で焼く。島じゅうが集まる。8回食べられる。 | 2x2 e=44 w=-4 t=4 n=8 kg=3.6 b=carry:5:480
    food_d_t_star | 星図渡りの航海飯 | 航海飯 | df_rice.4 #e6dec6 #b98a3a | 3400 | 4 | 星だけを頼りに海を渡った者の包み。7日もつ。3回食べられる。 | e=38 w=-2 t=2.2 n=3 kg=0.45 b=hunger:20:600,nv:12:600
    // What people carry or find anywhere
    food_d_a_gum | 風船になる噛み菓子 | 噛み菓子 | fd_candy #d98a9a #5f8fa8 | 640 | 1 | ふくらませて割ると音がする。割るなら一人の時に。5回噛める。 | e=3 w=3 t=1.2 n=5 kg=0.03 a=quiet:-6:30
    food_d_a_popcorn | 映画館の残りのはじけ豆 | 弾け豆 | fd_bag.1 #d9c07a #a83a34 *star | 640 | 1 | 湿気ているのに、袋の音だけは新品より大きい。4回つまめる。 | e=10 w=-5 t=1.2 n=4 kg=0.1 a=quiet:-7:30
    food_d_a_dog | 番犬用の骨ビスケット | 骨ビスケ | tf_bar #b08a5a #6a4a34 *paw | 630 | 1 | 人が食べても害はない。味の苦情は受けつけない。3回分ある。 | e=16 w=-7 t=2.2 n=3 kg=0.2
    food_d_a_school | 給食室の揚げパン | 揚げパン | df_cake.3 #c9924a #e6d8b0 | 460 | 1 | きな粉で制服が白くなる。叱られた記憶の味。 | e=35 w=-8 t=1.6 kg=0.11
    food_d_a_rain | 雨樋の砂こし水 | 雨樋水 | kf_skin #7a8f94 #a88a5a *drop | 640 | 1 | 砂と炭と布を通した。見た目は立派な水。3回飲める。 | drink=1 w=23 t=2.6 n=3 kg=0.9 a=reg:-1:60
    food_d_a_tap | 駅の足踏み水 | 駅の水 | df_glass #8fb4c0 #c9d6d6 *arrow | 320 | 1 | ペダルを踏むとまだ出る。鉄の味も一緒に出る。 | drink=1 w=27 t=1 kg=0.21
    food_d_a_cocoa | 図書室の隠しココア | 隠し甘湯 | df_mug.5 #7a5a4a #4a2f24 *heart | 620 | 2 | 司書の引き出しにあった最後の一包み。静かな気持ちになる。 | drink=1 w=17 e=18 t=2.6 kg=0.25 b=quiet:6:300
    food_d_a_cola | 薬屋の黒い発泡水 | 黒発泡水 | df_glass.1 #3a2420 #d9c9a8 *star | 520 | 2 | もとは咳止めだったと瓶に書いてある。げっぷは我慢すること。 | drink=1 w=23 e=14 t=1.4 kg=0.35 b=run:3:90 a=quiet:-5:60
    food_d_a_energy | 徹夜組の青い強精水 | 青強精水 | fd_dcan #3f6fa8 #e0d05a *bolt | 730 | 2 | 二時間ぶんの元気を先に借りる。返すのは帰り道。 | drink=1 w=14 e=16 t=1.3 kg=0.26 b=stam:18:150 a=stam:-10:180
    food_d_a_tomato | 廃線脇の自生トマト | 自生赤実 | fd_fruit.1 #c9402f #6a8a3c | 300 | 1 | 誰も植えていないのに毎年なる。種まで水気がある。 | e=7 w=16 t=1 kg=0.15
    food_d_a_mochi | 非常持ち出しの乾し餅 | 乾し餅 | fd_mochi.1 #d9cdb0 #8a5a4a | 900 | 2 | 噛むほど増える気がする。水なしではのどに詰まる。5回食べられる。 | e=14 w=-6 t=3 n=5 kg=0.28
    food_d_a_astronaut | 宇宙展の凍結乾燥餅 | 宇宙餅 | fd_pouch #c9cfd6 #4f6fa8 *star | 880 | 3 | 売店の土産。紙のように軽く、口の中で急にふくらむ。4回食べられる。 | e=14 w=-11 t=1.7 n=4 kg=0.03
    food_d_a_camp | 測量隊の木箱携行食 | 測量隊食 | fd_ration #7a7a4a #c9a86a *tri | 2300 | 3 | 箱のふたは定規になり、底は火付けになる。3回分。 | 2x1 e=33 w=-4 t=3 n=3 kg=0.7 b=search:8:300
    food_d_a_wedding | 引き出物の鰹の箱菓子 | 鰹箱菓子 | df_cake #c9906a #a8483f *fish | 610 | 2 | 名前の入った箱。二人が誰だったのかは分からない。2回食べられる。 | e=21 w=-6 t=1.5 n=2 kg=0.27
    food_d_a_mre | 国境警備の自己発熱飯 | 発熱飯 | fd_ration.1 #5f6a4f #c9562f *flame | 1550 | 3 | 紐を引くと箱が熱くなる。冬の見張りで取り合いになった。 | 2x1 e=50 w=3 t=3.6 kg=0.5 b=res:3:300
    food_d_a_shoyu | 弁当用の魚型しょうゆ | 魚醤油 | df_drops.1 #2f2320 #a8332a *fish | 550 | 1 | これだけ飲む者はいない。塩気で足のつりは治る。3回使える。 | e=5 w=-6 t=1 n=3 kg=0.02 b=stam:4:120
    // Drinks
    food_d_w_ice | 氷屋の透き通る氷 | 透明な氷 | df_block #8fb8c4 #dfeef0 | 460 | 1 | 溶けるのを待てば水になる。待てない者は歯を傷める。2回分ある。 | drink=1 w=23 t=4.2 n=2 kg=0.66
    food_d_w_bath | 銭湯の瓶入り珈琲乳 | 珈琲乳 | fd_glass #a8764a #e6d8bc | 590 | 2 | 腰に手を当てて飲むと決まっている。 | drink=1 w=28 e=18 t=1.2 kg=0.31
    food_d_w_persimmon | 柿の葉の冷茶筒 | 柿葉茶筒 | kf_bamboo #8a8a4a #c97f3a *leaf | 640 | 1 | 竹の筒に入れると水もちがよい。3回飲める。 | 1x2 drink=1 w=24 e=1 t=1.6 n=3 kg=0.89
    food_d_w_beetle | 角印の麦芽飲料 | 麦芽飲料 | fd_pet.1 #6a3f24 #d9a84a *warn | 930 | 2 | 子どもの背を伸ばすと宣伝した。大人には腹持ちを。2回飲める。 | drink=1 w=17 e=15 t=1.9 n=2 kg=0.5 b=hunger:6:300
    food_d_w_soda | 氷浮かべのソーダ乳 | ソーダ乳 | df_glass.4 #5fb0a0 #efe6cf *star | 1050 | 3 | 泡の上に白い玉が乗る。沈む前に飲みきれるか。 | drink=1 w=32 e=20 t=2 kg=0.4 b=aim:4:240
    food_d_w_umeshu | 三年寝かせた梅の酒 | 三年梅酒 | fd_glass.1 #c98a3a #8a9a4a *flower | 1600 | 3 | 棚の奥ほどうまい。足音を消す気はなくなる。4回飲める。 | 1x2 drink=1 w=11 e=9 t=1.5 n=4 kg=0.9 b=stam:10:240,quiet:-5:240
    food_d_w_yuzu | 冬至の柚子蜜湯 | 柚子蜜湯 | df_mug.5 #b9a23a #e9d68a *sun | 1200 | 3 | 一年で一番長い夜に飲む。朝が来るまで体が冷めない。 | drink=1 w=33 e=20 t=2.8 kg=0.3 b=res:4:315
    food_d_w_well | 神社の井戸のくみ水 | 井戸水 | df_gourd.2 #7a9aa4 #c9b98a *wave | 1150 | 2 | 五年たっても澄んだまま。柄杓の跡だけが新しい。4回飲める。 | 1x2 drink=1 w=27 t=2 n=4 kg=1.2
    food_d_w_deep | 底引き船の深層水 | 深層水 | fd_big #3f6f8a #c9dade *anchor | 1950 | 3 | 三百尋の底からくんだ。なぜか渇きが長く遠のく。3回飲める。 | 1x2 drink=1 w=29 t=2.1 n=3 kg=1.25 b=thirst:19:465
    food_d_w_hop | 灯台麦酒の黒 | 黒麦酒 | fd_dcan.1 #2f2622 #c9a04a *tower | 480 | 2 | 灯台のふもとの小さな樽から。苦みで肩の力が抜ける。 | drink=1 w=19 e=11 t=1.9 kg=0.4 b=res:3:180 a=aim:-5:150
    food_d_w_cacao | 貨物便の唐辛子ショコラ | 辛い甘湯 | df_mug.1 #5a2f24 #a8332a *flame | 1100 | 3 | 甘さの後から火が来る。胸が鳴って足が軽くなる。 | drink=1 w=14 e=24 t=2.2 kg=0.24 b=run:5:150,stam:8:150
    food_d_w_plumwater | 峠茶屋の冷やし飴水 | 冷し飴水 | df_glass.3 #c98f4a #7a4a2a *mount | 940 | 2 | 坂の途中でしか売らない。坂の上で飲むと物足りない。2回飲める。 | drink=1 w=20 e=10 t=1.6 n=2 kg=0.5 b=stam:5:180
    food_d_w_samovar | 領事館の銀の湯わかし | 銀湯沸し | df_kettle.3 #b9c0c0 #b5803a *crown | 4850 | 4 | 濃い茶を湯で割って飲む。8回飲める。底に残る茶葉で占うらしい。 | 2x2 drink=1 w=20 e=4 t=2.6 n=8 kg=3 b=hear:6:300
    food_d_w_absinthe | 薬草酒「青い沼」 | 青い沼 | fd_flask #5f8a3c #d9c97a *eye | 2200 | 4 | 見えない物まで見える。見張りの交代まで効く。5回飲める。 | drink=1 w=10 e=10 t=1.2 n=5 kg=0.4 b=nv:14:480,stam:12:360,aim:-4:150
    food_d_w_cloud | 雲海の一番水 | 一番水 | kf_flask #a9c4cc #e6e9dc *bird | 4400 | 4 | 山小屋の男が夜明けの雲から採る。体が軽くなる。4回飲める。 | 1x2 drink=1 w=32 t=1.5 n=4 kg=0.8 b=stam:14:300,run:3:300
    food_d_w_mamushi | 瓶詰めの蛇酒 | 蛇酒 | fd_glass #8a7a3a #3f4a34 *skull | 5000 | 4 | 目が合う。飲めば傷も寒さも笑い飛ばせるが指は震える。4回飲める。 | 1x2 drink=1 w=6 e=10 t=1.6 n=4 kg=0.9 b=reg:6:300,stam:10:300,aim:-4:180
    food_d_w_royal | 貴賓室の百年葡萄酒 | 百年葡萄 | df_gourd.3 #5a2433 #d8b04a *crown | 9800 | 5 | 開ける勇気があれば5回飲める。沈んだ船の目録にだけ名が残る。 | 1x2 drink=1 w=16 e=12 t=2 n=5 kg=1.2 b=aim:5:300,search:8:300,stam:8:300
    food_d_w_dew | 朝露を集めた小壜 | 朝露小壜 | df_drops.2 #b9d6d6 #e0c870 *sun | 9800 | 5 | 一晩で一滴、千の葉をめぐって一瓶。乾きを忘れる。3回飲める。 | drink=1 w=46 t=1 n=3 kg=0.15 b=thirst:30:600,reg:3:600
    food_d_w_canteen | 象皮の大水筒 | 象皮水筒 | kf_skin.1 #6f6a60 #a8763a *shield | 2450 | 3 | 隊列の最後尾が背負う。重いが皆の命だ。10回飲める。 | 2x2 drink=1 w=22 t=2.4 n=10 kg=5.5
    food_d_w_tube | 走りながら吸う甘い水 | 走り甘水 | fd_jelly #5fa0b0 #e0a84a *arrow | 1050 | 3 | ふたを歯で開け、止まらずに飲める。2回飲める。 | drink=1 w=18 e=12 t=1 n=2 kg=0.3 b=run:4:120
    food_d_w_bitter | 測候所の苦い珈琲粉 | 珈琲粉 | fd_tea #4a3226 #c9bfa4 *eye | 2450 | 3 | 湯がなければ粉のまま噛む。眠気は半日来ない。6回分。 | drink=1 w=8 e=4 t=1.6 n=6 kg=0.1 b=hear:6:300,sight:2:240
    // Sweets
    food_d_x_kompeito | 祭りの綿菓子袋 | 綿菓子 | df_fair #e6b8c4 #b5647a *cat | 640 | 1 | 大きいのは袋だけ。口に入れた端から消えていく。3回食べられる。 | e=9 w=-2 t=1 n=3 kg=0.03 b=quiet:3:120
    food_d_x_ringo | 夜店のりんご飴 | 林檎飴 | df_fair.1 #b5302a #e09a4a | 650 | 2 | 一口目で前歯が試される。赤い舌は見張りに笑われる。 | e=31 w=8 t=2.6 kg=0.18 b=stam:6:150
    food_d_x_kakigori | 青蜜のかき氷 | かき氷 | df_fair.2 #5f7f94 #3f8fd0 *wave | 310 | 1 | 舌が青くなるほど効いた気がする。早食いは頭に来る。 | e=11 w=28 t=2.7 kg=0.23 a=aim:-6:15
    food_d_x_anmitsu | 豆かんの黒蜜がけ | 豆かん | df_noodle.1 #a8b0a4 #4a2f28 *flower | 520 | 2 | 角が立った寒天だけを選ぶ職人がいた。 | e=27 w=15 t=2.3 kg=0.28
    food_d_x_castella | 南蛮渡りの蜜かすてら | 蜜菓子 | df_cake.4 #d9a84a #8a4a2a | 1650 | 3 | 底のざらめだけ先に食べる者とは組まないほうがいい。4回食べられる。 | 2x1 e=20 w=-3 t=1.7 n=4 kg=0.4 b=aim:3:240
    food_d_x_monaka | 探偵社の暗号もなか | 暗号菓子 | df_cake.2 #c9a068 #4a2a24 *key | 970 | 3 | 皮の裏に次の集合場所が刷ってある。食べれば証拠は残らない。 | e=29 w=-4 t=1.6 kg=0.08 b=search:12:300
    food_d_x_pancake | 休日の三段ほっとけーき | 三段焼き | df_cake.2 #d09a4a #e9c86a *sun | 1400 | 3 | 誰かの休日の朝が冷凍庫に残っていた。3回食べられる。 | e=23 w=-2 t=2.1 n=3 kg=0.35 b=reg:2:240
    food_d_x_fruitbar | 山ぶどうの巻き飴 | 巻き飴 | tf_bar.1 #6a2f4a #c98a5a *leaf | 830 | 2 | 紙ごとくるくる巻いてある。走りながらかじる人向け。3回かじれる。 | e=13 w=2 t=1 n=3 kg=0.09 b=run:2:90
    food_d_x_tarte | 迎賓館の栗の塔 | 栗の塔 | df_mochi.2 #a8753a #e9dcc0 *tower | 3050 | 4 | 匙を入れると塔が傾く。全員が一瞬だけ黙る。 | e=54 w=6 t=2.4 kg=0.2 b=aim:6:420
    food_d_x_fortune | 占い師の辻焼き | 辻焼き | fd_cracker #d0a04a #a8433a *eye | 740 | 2 | 割ると紙が出る。今日の札は「右へ曲がるな」。2回食べられる。 | e=19 w=-3 t=1.2 n=2 kg=0.06 b=sight:2:240
    food_d_x_moon | 満月の夜の塩卵餅 | 塩卵餅 | df_mochi.1 #c9953f #7a3f24 *moon | 2400 | 4 | 中に丸い月が沈んでいる。月の出た晩は誰も寝ない。3回食べられる。 | e=36 w=-5 t=2 n=3 kg=0.4 b=nv:14:420,stam:8:300
    food_d_x_truffle | 宝石商の粒ショコラ | 粒甘玉 | kf_sweets #3a2a2a #c9a24a *crown | 3850 | 4 | 一粒ごとに指輪の箱のような仕切り。6回食べられる。 | e=15 w=-2 t=1 n=6 kg=0.16 b=search:10:240,stam:6:240
    // Meals and rations
    food_d_m_sekihan | 三角包みの山菜めし | 山菜飯 | df_rice.1 #a8764a #6a8a4a | 640 | 1 | 二つで一組。一つは自分、一つは道で会った人に。2回食べられる。 | e=23 w=2 t=1.7 n=2 kg=0.18 b=stam:4:210
    food_d_m_konbini | 棚の奥の冷や麦 | 冷や麦 | df_noodle.1 #6a8f9a #e3dcc6 *wave | 340 | 1 | つゆの小袋が凍っていた。すするほどに背筋が伸びる。 | e=17 w=12 t=2.9 kg=0.3
    food_d_m_menma | 屋台の中華そば | 中華そば | df_noodle #b5402f #c98a4a *note | 700 | 2 | 渦の描いてある丼。汁まで飲めば半日はもつ。 | e=39 w=12 t=4.2 kg=0.5
    food_d_m_miso | 味噌をぬった焼き飯玉 | 味噌飯玉 | df_rice.2 #c98a4a #7a4a2a | 580 | 2 | 炭の上で転がす。冷めても固くならない。2回食べられる。 | e=25 w=-5 t=3 n=2 kg=0.21
    food_d_m_gyoza | 鉄鍋の羽根つき餃子 | 羽根餃子 | df_gyoza #e0c088 #b5803a | 930 | 2 | 羽根を破らずに返せたら一人前。2回食べられる。 | e=27 w=-2 t=2.4 n=2 kg=0.3 b=stam:5:180
    food_d_m_inari | 狐坂のいなり包み | いなり | df_rice.3 #b0743a #e6dcc4 | 2000 | 3 | 坂の祠に一つ置いてから食べる。置かないと道に迷う。4回食べられる。 | e=17 w=1 t=1.6 n=4 kg=0.32 b=sight:4:240
    food_d_m_futomaki | 節分の太巻き一本 | 太巻き | df_maki.1 #e2d8c0 #c9503a | 1550 | 3 | 決まった方角を向いて黙って食べる。見張りにちょうどいい。 | 2x1 e=53 w=3 t=3.8 kg=0.45 b=quiet:8:240
    food_d_m_saba | 峠越えの鯖の棒ずし | 棒ずし | df_maki.3 #e6dcc6 #4f6f7f | 1600 | 3 | 山の人が海を食べるための工夫。3回に切り分けられる。 | 2x1 e=27 w=-3 t=1.9 n=3 kg=0.5 b=carry:3:300
    food_d_m_nigiri | 屋台の江戸前ひと皿 | 一皿ずし | df_maki.2 #e9e2ce #c9583f | 5000 | 4 | 名前のない職人が港に一晩だけ立った。2回つまめる。 | 2x1 e=42 w=8 t=1.4 n=2 kg=0.3 b=aim:4:300,sight:4:300
    food_d_m_army | 演習場の鉄帽鍋 | 鉄帽鍋 | df_nabe.3 #4f5a3f #a8763a *helm | 1600 | 3 | 帽子で煮て帽子で食べる。頭に戻すのは洗ってから。4回食べられる。 | 2x1 e=24 w=12 t=4.2 n=4 kg=1.3
    food_d_m_bear | 猟師の熊肉の味噌漬け | 熊味噌 | fd_jerky #5a3026 #a8703a *paw | 4300 | 4 | 噛むほど力がわく。硬いので歩きながら一時間。3回食べられる。 | e=37 w=-10 t=4.8 n=3 kg=0.35 b=carry:5:420,stam:8:420
    food_d_m_ghost | 無人食堂の湯気の立つ膳 | 無人の膳 | df_bento.4 #3f3a4a #c9a86a *star | 4750 | 4 | 誰もいないのに温かい。礼を言って食べるのが決まり。 | 2x1 e=68 w=18 t=3.4 kg=0.6 b=quiet:10:420
    food_d_m_wok | 中華街の火炎炒飯 | 火炎炒飯 | df_curry.3 #c9843a #8fae4a *flame | 1600 | 3 | 鍋の上を三度通り抜けた飯粒だけが香ばしい。 | 2x1 e=56 w=-5 t=3 kg=0.4 b=search:7:300
    food_d_m_pilaf | 急行列車の洋食皿 | 洋食皿 | df_curry.2 #a8442f #e0b85a *arrow | 4750 | 4 | 揺れる車内で一滴もこぼさない給仕がいた。2回食べられる。 | 2x1 e=46 w=8 t=3.2 n=2 kg=0.7 b=aim:4:360,carry:3:360
    food_d_m_oden | 雪の日の一斗缶おでん | 一斗缶煮 | kf_tin #8a949a #b5803a *snow | 4450 | 4 | 缶ごと火にかける。大根は最後の者に残しておく。6回食べられる。 | 2x1 e=22 w=14 t=3.2 n=6 kg=2.2 b=res:3:300
    food_d_m_kaiseki | 料亭「朝霧」の八寸 | 八寸 | df_bento.1 #2f2a2c #d9a84a *maple | 9800 | 5 | 一口ずつ季節が変わる。八つの器を8回に分けて味わう。 | 2x1 e=24 w=10 t=1.6 n=8 kg=0.9 b=med:14:420,aim:4:420
    food_d_m_captain | 船長交代の晩餐 | 交代晩餐 | df_curry.3 #6a3a2a #e0c070 *anchor | 9800 | 5 | 船を降りる者が最後に焼いた肉。席を譲るときに食べる。2回食べられる。 | 2x1 e=70 w=10 t=4.6 n=2 kg=1.1 b=stam:14:360,res:3:360
    food_d_m_pill | 研究棟の一粒食 | 一粒食 | df_blis.2 #5f7a8a #d9d4c0 *hex | 6000 | 5 | 一粒で一食ぶん。満腹になるが、食べた気はしない。5回飲める。 | e=46 w=-12 t=1 n=5 kg=0.03 b=hunger:16:600
    food_d_m_toast | 焦がしすぎた厚切り食パン | 焦げパン | tf_loaf #6a4228 #c9a068 | 380 | 1 | 煙で位置が知れるほど焼いた。炭の所は腹によい。 | e=26 w=-6 t=1.4 kg=0.14
    food_d_m_soupcube | 鍋いらずの汁玉 | 汁玉 | kf_sweets.1 #a86a34 #e0c890 *drop | 930 | 2 | 口に含んで水を飲めば腹の中で汁になる。4回使える。 | e=19 w=-9 t=1 n=4 kg=0.06
    food_d_m_seaweedsoup | 出産祝いの若布汁 | 若布汁 | df_noodle.3 #c9c2b0 #4f6a44 *heart | 2050 | 3 | 生まれた子の数だけ鍋が出る。産んだ者にも傷にもよい。2回食べられる。 | e=19 w=22 t=3.4 n=2 kg=0.7 b=reg:4:300
    food_d_m_whale | 捕鯨時代の最後の缶 | 最後の缶 | fd_tin.1 #3a4a5a #c9a04a *fish | 4100 | 4 | 絵の描かれた古い缶。開けるか飾るかで仲間割れした。 | e=62 w=-4 t=3 kg=0.35 b=stam:10:420,carry:3:420
    food_d_m_bridge | 橋守りの凍み豆腐 | 凍み豆腐 | fd_brick #c9b98a #6a8f9a *snow | 1250 | 3 | 冬の欄干に一晩吊るす。かじればだしが、煮れば肉の味が出る。4回食べられる。 | e=19 w=-2 t=2.4 n=4 kg=0.14 b=hunger:10:420
    food_d_m_soba | 大晦日の長い蕎麦 | 長い蕎麦 | df_noodle.1 #2f3f4a #b5a58a *star | 4400 | 4 | 切らずにすすれば来年も続く。切れた者も皆で笑った。 | e=55 w=24 t=4.8 kg=0.5 b=thirst:14:600,hunger:14:600
    food_d_m_last | 閉店の日のまかない | まかない | df_noodle.4 #8a5a3a #d9a04a *heart | 1650 | 3 | 残り物を全部のせた丼。店でいちばんうまいと客は知らない。 | e=57 w=8 t=3.9 kg=0.48 b=search:5:240
    food_d_m_dawnmeal | 霧が晴れた朝の食卓 | 晴れの膳 | df_bento.4 #b98a3a #e6c86a *sun | 120000 | 6 | 焼き魚と汁と白い飯。あの朝の前と同じ味がする。3回に分けられる。 | 2x2 e=74 w=44 t=3 n=3 kg=1.4 b=stam:18:600,carry:6:600,reg:4:600
    food_d_w_tear | 人魚の里の澄まし酒 | 澄まし酒 | df_gourd.3 #5f9aa4 #f0d68a *moon | 90000 | 6 | 環礁の底の村から、年に一度だけ流れ着く。6回飲める。 | 1x2 drink=1 w=38 e=20 t=1.3 n=6 kg=0.8 b=fog:14:600,nv:16:600,thirst:20:600
    food_d_r_eel | 川港の鰻の二段重 | 鰻二段重 | df_bento.2 #3a2a26 #b5702f *fish | 5000 | 4 | 蓋を開けるまで誰も話さない。たれの染みた下の段を2回目に残す。2回食べられる。 | 2x1 e=50 w=2 t=3.4 n=2 kg=0.6 b=stam:16:420
    food_d_r_urchin | 崖下の生うに舟盛り | うに舟 | df_maki.2 #e9dfc6 #d98a2f *crab | 2500 | 4 | 命綱をつけて採りに降りる。潮の甘さが目の奥まで届く。 | 2x1 e=46 w=16 t=1.6 kg=0.3 b=nv:13:480,sight:4:480
    food_d_r_hotsake | 雪見船の燗酒 | 燗酒 | df_kettle.1 #b9a48a #4f6f8a *snow | 2900 | 4 | 湯に沈めた徳利を分け合う。寒さも傷の痛みも丸くなる。6回飲める。 | 1x2 drink=1 w=14 e=12 t=1.6 n=6 kg=1 b=res:4:300,aim:-3:180
    food_d_r_honeycomb | 巣ごと切った岬の蜜 | 巣の蜜 | df_cake #e0a02f #8a5a24 *hex | 3550 | 4 | 蝋まで噛める。指についた分は犬にもやらない。5回なめられる。 | e=21 w=-2 t=1.3 n=5 kg=0.3 b=reg:4:300
    food_d_r_broth | 二日煮た骨の白湯 | 骨白湯 | df_nabe.1 #c9c0ac #8a4a34 *bolt | 3900 | 4 | 膝の音が止むと年寄りが言う。荷運びの前に一杯。4回飲める。 | 2x1 drink=1 w=26 e=18 t=3.4 n=4 kg=1.4 b=carry:5:420
    food_d_r_squidnoodle | 烏賊を糸にした冷や皿 | 烏賊素麺 | df_noodle.2 #4f6f8a #e6e9e4 *wave | 4550 | 4 | 包丁で麺にした透ける身。すするとすぐに体が冷える。 | e=44 w=28 t=1.8 kg=0.34 b=aim:6:360,thirst:10:360
    food_d_r_smokeduck | 桜の枝でいぶした鴨 | いぶし鴨 | df_roast.2 #5a3026 #c98a72 *flower | 3700 | 4 | 薄く切れば長くもつ。煙の香りが霧の匂いを忘れさせる。5回食べられる。 | 2x1 e=28 w=-5 t=2 n=5 kg=0.6 b=fog:12:420
    food_d_r_geisha | 花街の朝帰り茶漬け | 朝茶漬け | df_noodle.3 #6a2f3f #c9d0a8 *flower | 9800 | 5 | 誰にも会わずに帰るための一杯。戸の音さえしなくなる。 | e=66 w=40 t=2.6 kg=0.45 b=quiet:11:360,stam:10:360
    food_d_r_rescue | 救難ヘリの保温箱食 | 保温箱食 | fd_ration.1 #c9562f #e6dcc0 *star | 7750 | 5 | 吊り上げた者に最初に渡す箱。まだ温かい。4回に分けられる。 | 2x1 e=40 w=20 t=1.8 n=4 kg=1 b=reg:4:240
    food_d_r_eternal | 百年つぎ足しの煮汁 | 百年煮汁 | fd_crock #5a3424 #d8a04a *crown | 7600 | 5 | 空襲の夜も壺だけは抱えて逃げた。何に掛けても店の味になる。7回使える。 | e=26 w=6 t=1.2 n=7 kg=0.9 b=stam:12:360
    food_d_r_island | 遠凪の五色の果物籠 | 果物籠 | df_basket #a87a44 #c9562f *sun | 9800 | 5 | 五つの島から一つずつ。籠が空になるまで喧嘩をしない約束。5回食べられる。 | 2x1 e=32 w=30 t=1.6 n=5 kg=1.3 b=thirst:10:360,sight:3:360
  `),
];
