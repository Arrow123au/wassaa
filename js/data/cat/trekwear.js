import { table } from './row.js';

// Group protection by class, bags by capacity. Within a group, start with the lightest.
export default [
  ...table('armor', `
    vest_tk_sail | 鳥見小屋の耳開き服 | 耳開き | kw_coat.0 #607652 #dcc48f *bird | 1810 | 1 | 肩口が低く、羽音まで拾える。爆風には弱い。 | tier=1 2x2 dur=26 mat=aramid spd=0 fx=hear:9,blast:-12 kg=.86
    vest_tk_reed | ヨシ原の走り着 | 走り着 | kw_coat.3 #9a5141 #eed6ae *leaf | 2000 | 1 | 軽い芯が体に合わせてしなり、足が前へ出る。重い荷には向かない。 | tier=1 2x2 dur=22 mat=comp spd=0 fx=run:3,carry:-2 kg=1.28
    vest_tk_rush | 舷側の早抜き板 | 早抜板 | kw_scales.0 #cdc0a0 #3b666d *bolt | 2000 | 1 | 小さな焼き板の間を帯が滑る。持ち替えは速いが、胸を締めるので息が続かない。 | tier=1 2x2 dur=45 mat=ceramic spd=0 fx=swap:17,stam:-12 kg=1.38
    vest_tk_wind | 風車台の通気着 | 風車着 | kw_coat.3 #b4c5ba #355368 *wave | 3150 | 1 | 腹に縫ったひだを風が抜け、汗をかきにくい。 | tier=1 2x3 dur=38 mat=poly spd=-1 cov=belly fx=thirst:16 kg=1.65
    vest_tk_mirror | 反射鏡の肩当て | 鏡肩 | kw_coat.1 #668d9c #e5dfbe *sun | 1980 | 1 | 肩の鏡で遠くを拾う。投げ手が鏡の縁に当たる。 | tier=1 2x2 dur=25 mat=alu spd=0 fx=sight:5,toss:-12 kg=1.74
    vest_tk_grain | 麦運びの飯入れ巻き | 飯巻き | kw_wrap.0 #c69f57 #435a48 *leaf | 2500 | 1 | 腹が鳴る前につまめるよう、折り目に麦を詰めてある。 | tier=1 2x3 dur=35 mat=alu spd=-1 fx=hunger:22 kg=1.95
    vest_tk_tray | 選別台の長いそで | 選別服 | kw_coat.2 #b57b45 #3f5359 *eye | 2300 | 1 | そで口の小皿に物を拾える。銃を替える時には外したい。 | tier=1 2x3 dur=30 mat=aramid spd=-1 cov=arms fx=search:17,swap:-14 kg=2.14
    vest_tk_stitch | 刺し子の足守り | 足守り | kw_bib.1 #ad6455 #3d3c39 *drop | 2350 | 1 | 折り返しが傷口を押さえる。腹から下がつれて走りづらい。 | tier=1 2x3 dur=36 mat=poly spd=-2 cov=legs,belly fx=clot:20,run:-3 kg=2.46
    vest_tk_saw | 荷車番の救護掛け | 荷車掛 | kw_bib.3 #49637b #e8bd74 *heart | 2600 | 1 | すそに手当て布を差せる。走ると脚の板が鳴る。 | tier=1 2x3 dur=40 mat=alu spd=-2 cov=legs fx=med:18,quiet:-10 kg=2.7
    vest_tk_iron | 引き潮の鉄おけ胴 | 鉄おけ | kw_stave.1 #5e7684 #91bbae *anchor | 2700 | 1 | 首から腹まで丸い帯金で囲んだ。階段では息が切れる。 | tier=1 3x3 dur=49 mat=steel spd=-3 cov=belly,neck fx=stam:-14 kg=3.45

    vest_tk_pin | 渡し場の一つ留め | 一つ留 | kw_coat.0 #335965 #cea37c *arrow | 9200 | 2 | 留めを片手で払うと、次の銃が肩に上がる。 | tier=2 2x2 dur=49 mat=titan spd=0 fx=swap:18 kg=1.88
    vest_tk_round | 回診の食事帯 | 回診帯 | kw_wrap.2 #447a73 #e3d7a9 *heart | 8800 | 2 | 薬袋と干し飯を左右に分けた。どちらも手探りで取れる。 | tier=2 2x2 dur=59 mat=alu spd=-1 fx=med:16,hunger:14 kg=2.35
    vest_tk_row | かけ足の船べり胴 | 船べり | kw_stave.1 #9a5141 #eed6ae *ship | 7500 | 2 | 腹の細い板が体と一緒にしなる。板の間だけが薄い。 | tier=2 2x3 dur=46 mat=comp spd=-1 cov=belly fx=run:3 kg=2.44
    vest_tk_awl | 鉄くず拾いの前衣 | 拾い衣 | kw_bib.0 #55604d #d8aa5d *gear | 6000 | 1 | 前に小さなかぎが並ぶ。箱の底まで手が届くが、背中は薄い。 | tier=2 2x2 dur=44 mat=alu spd=-2 fx=search:20 kg=2.82
    vest_tk_ice | 氷切りのすね垂れ | 氷垂れ | kw_bib.1 #416e8c #e5ceab *snow | 8700 | 2 | 脚を覆う布に氷を入れる細い口があり、のどが乾きにくい。 | tier=2 2x3 dur=60 mat=aramid spd=-2 cov=legs fx=thirst:22 kg=3.07
    vest_tk_lantern | 網工の二重腹巻き | 網腹巻 | kw_wrap.1 #607652 #dcc48f *fish | 4850 | 1 | 伸びる編み目が腹を締め、布の下で出血が収まりやすい。 | tier=2 2x3 dur=40 mat=aramid spd=-3 cov=belly fx=clot:26 kg=3.36
    vest_tk_chime | 音聞き番の鳴り板 | 鳴り板 | kw_suit.2 #9d865f #794236 *note | 5800 | 2 | 胸のわんが遠音を拾う。歩けば手足の板もよく響く。 | tier=2 2x3 dur=68 mat=ceramic spd=-2 cov=arms,legs fx=hear:9,quiet:-12 kg=3.4
    vest_tk_seal | 船腹修理のえり巻き | 船腹巻 | kw_wrap.1 #385d55 #cf9260 *wave | 7200 | 2 | 高いえりで白い霧をこす。足元は少し見づらい。 | tier=2 2x3 dur=62 mat=poly spd=-2 cov=belly,neck fx=fog:18,sight:-6 kg=3.82
    vest_tk_rail | かもめ台の首当て | かもめ襟 | kw_scales.1 #5e7684 #91bbae *bird | 11700 | 2 | えりに頬を預けると銃が落ち着き、遠い物も見やすい。 | tier=2 2x3 dur=61 mat=comp spd=-2 cov=neck fx=sight:5,aim:6 kg=3.9
    vest_tk_load | 木場の荷支え肩甲 | 荷支え | kw_mail.2 #8d663f #a8c2ba *tri | 7300 | 2 | 肩と腕の鉄の輪が荷を支える。長く歩くと息が上がる。 | tier=2 3x3 dur=70 mat=steel spd=-4 cov=arms fx=carry:4,stam:-14 kg=4.45
    vest_tk_lot | 荷分けの全身当て | 荷分け | kw_suit.0 #6c5147 #dab16e *bars | 6600 | 2 | 腹と手足をきつく押さえて血を止める。持ち替えには手間取る。 | tier=2 3x3 dur=55 mat=alu spd=-3 cov=arms,belly,legs fx=clot:25,swap:-18 kg=4.67
    vest_tk_quiet | しのび足の白板服 | 白板服 | kw_scales.2 #b4c5ba #355368 *moon | 4950 | 1 | 肩の焼き板を一枚ずつ布に包み、腕を振っても音が出ない。 | tier=2 2x3 dur=54 mat=ceramic spd=-5 cov=arms fx=quiet:12 kg=4.86
    vest_tk_ledge | 石切り場の鉄すそ | 鉄すそ | kw_bib.2 #536065 #d58b67 *mount | 4350 | 1 | 石のはね返りを脚の鉄板で受ける。急に走り出せない。 | tier=2 3x3 dur=38 mat=steel spd=-4 cov=legs fx=blast:22,run:-4 kg=5.72

    vest_tk_stern | 後甲板の抜き胴 | 抜き胴 | kw_wrap.0 #536065 #d58b67 *anchor | 20600 | 3 | 斜めの帯に沿って銃を替えられ、台尻を受けるくぼみで狙いも落ち着く。 | tier=3 2x2 dur=65 mat=poly spd=-2 fx=swap:19,aim:6 kg=3.7
    vest_tk_sleeve | 旅の水そで | 水そで | kw_coat.2 #416e8c #e5ceab *drop | 22700 | 3 | そでの内側に細い水袋があり、肩を寄せれば口に届く。 | tier=3 2x3 dur=80 mat=comp spd=-2 cov=arms fx=thirst:18 kg=4.16
    vest_tk_rattle | 桟橋の急ぎ胴 | 急ぎ胴 | kw_stave.0 #9a5141 #eed6ae *arrow | 8100 | 2 | 走るたび胸の節が開いて足が伸びる。節が戻る音は大きい。 | tier=3 2x3 dur=45 mat=poly spd=-4 fx=run:4,quiet:-10 kg=4.74
    vest_tk_leaf | 竹林の合わせ鎖 | 合わせ鎖 | kw_mail.0 #385d55 #cf9260 *leaf | 22600 | 3 | 輪がこすれる所だけ竹の皮で包んだ。静かだが覆う所は少ない。 | tier=3 2x3 dur=60 mat=titan spd=-1 fx=quiet:16 kg=4.78
    vest_tk_heat | 湯守の焼き腹板 | 湯守板 | kw_wrap.3 #9a5141 #eed6ae *sun | 10800 | 3 | ぬるい板を当てている間は傷がふさがる。水は多めに要る。 | tier=3 2x3 dur=98 mat=ceramic spd=-4 cov=belly fx=reg:1,thirst:-15 kg=5.21
    vest_tk_seashell | 聞き耳の腹帯 | 聞き耳 | kw_wrap.1 #668d9c #e5dfbe *note | 10800 | 2 | 胸の二つの布筒が小さな物音を耳元へ運ぶ。 | tier=3 2x3 dur=50 mat=aramid spd=-3 cov=belly fx=hear:9 kg=5.35
    vest_tk_medbay | 砂州救護の腰前掛け | 砂州掛 | kw_bib.2 #447a73 #e3d7a9 *heart | 17900 | 3 | 腹の手当て袋を広げると脚まで覆う。銃の帯に掛かりやすい。 | tier=3 2x3 dur=76 mat=alu spd=-3 cov=belly,legs fx=med:24,swap:-14 kg=5.45
    vest_tk_gull | 岬走りのわき開き | 岬走り | kw_coat.0 #416e8c #e5ceab *bird | 24800 | 3 | 胸の板を細くして、走っても深く息を吸えるようにした。 | tier=3 2x3 dur=87 mat=alu spd=-3 fx=run:3,stam:14 kg=5.93
    vest_tk_oven | パン窯の焼きすそ | 窯すそ | kw_scales.3 #b57b45 #3f5359 *flame | 10000 | 2 | えりにかけらをしまい、腹が減ると少しずつかじる。 | tier=3 2x3 dur=74 mat=ceramic spd=-6 cov=legs,neck fx=hunger:18 kg=6.12
    vest_tk_gleam | 閃き板の足よけ | 閃き板 | kw_bib.3 #5e7684 #91bbae *bolt | 11500 | 2 | 銃を下ろすと脚の板が外へ逃げる。次の銃に手を伸ばしやすい。 | tier=3 2x3 dur=52 mat=alu spd=-5 cov=legs fx=swap:19 kg=6.25
    vest_tk_linen | 救難艇のしめ衣 | しめ衣 | kw_suit.1 #9eaaae #665030 *ring | 16900 | 3 | 手足の焼き板を裏から支える布が、傷口まで固く締める。 | tier=3 3x3 dur=93 mat=ceramic spd=-4 cov=legs,arms fx=clot:26 kg=6.92
    vest_tk_beam | 丸太組の荷受け服 | 丸太服 | kw_suit.3 #92996c #354d42 *mount | 18300 | 3 | 腕から脚へ帯を通すことで、重い荷も腰で支えられる。 | tier=3 3x3 dur=82 mat=aramid spd=-5 cov=arms,legs,belly fx=carry:5 kg=7.12
    vest_tk_dam | 防潮門の鉄えり | 防潮襟 | kw_stave.1 #8d9f92 #613f43 *wave | 16100 | 3 | 分厚い輪が爆風を受ける。閉じれば合図も聞きづらい。 | tier=3 3x3 dur=65 mat=steel spd=-5 cov=belly,neck fx=blast:25,hear:-10 kg=7.15
    vest_tk_telescope | 灯台下ののぞき肩 | のぞき肩 | kw_scales.2 #49637b #e8bd74 *eye | 19600 | 3 | 肩の一枚が立つと小さなひさしになる。遠い輪郭を追える。 | tier=3 3x3 dur=74 mat=titan spd=-7 cov=arms,neck fx=sight:6 kg=8.41
    vest_tk_sorter | 貝分け場のそで甲 | 貝分け | kw_scales.2 #9d865f #794236 *crab | 8800 | 2 | 焼き板の裏に貝を選る道具がそろう。腕が上がらず投げにくい。 | tier=3 3x3 dur=68 mat=ceramic spd=-7 cov=belly,arms fx=search:18,toss:-15 kg=8.62
    vest_tk_clamp | 鋼線の止め具鎧 | 止め鎧 | kw_mail.2 #536065 #d58b67 *heart | 9400 | 2 | 肩の鉄輪をほどけば手当て具が出る。輪がぶつかってよく鳴る。 | tier=3 3x3 dur=46 mat=steel spd=-8 cov=arms,neck fx=med:24,quiet:-18 kg=10.32

    vest_tk_crest | 岩棚の見通し甲 | 岩棚甲 | kw_scales.2 #92996c #354d42 *mount | 39100 | 4 | 肩に差した二枚の小窓を重ねて見る。耳元の音は遠い。 | tier=4 2x3 dur=76 mat=titan spd=-3 cov=arms fx=sight:6,hear:-8 kg=5.24
    vest_tk_strider | 斜面走りの脚当て | 斜面走 | kw_bib.3 #9eaaae #665030 *arrow | 47400 | 4 | ひざを上げる時にだけ板が分かれ、上りで足を出しやすい。 | tier=4 2x3 dur=93 mat=titan spd=-4 cov=legs fx=run:4 kg=6.2
    vest_tk_ripple | 潮間の静音たが | 潮たが | kw_stave.1 #447a73 #e3d7a9 *wave | 32000 | 3 | 静かに深く息ができる。脇のたがが広く、箱の底まで手を伸ばせない。 | tier=4 2x3 dur=70 mat=alu spd=-5 cov=belly fx=quiet:16,stam:16,search:-18 kg=6.35
    vest_tk_thread | 調べ屋のえり袋 | 調べ襟 | kw_coat.1 #8a7947 #363d49 *key | 24500 | 3 | 調べ物の道具がえりに並ぶ。背負いひもに使う場所は少ない。 | tier=4 2x3 dur=56 mat=poly spd=-4 cov=neck fx=search:21,carry:-4 kg=6.48
    vest_tk_spray | 巡検医の圧着帯 | 圧着帯 | kw_wrap.3 #668d9c #e5dfbe *heart | 49800 | 4 | 銀の板を一枚押すだけで腹の布が締まり、手当てが早く済む。 | tier=4 2x3 dur=117 mat=alu spd=-5 cov=belly fx=clot:26,med:14 kg=7.41
    vest_tk_swing | 片ひじの渡り鎧 | 渡り鎧 | kw_mail.2 #668d9c #e5dfbe *bird | 28900 | 3 | 腕の輪を片方だけ大きくして銃を持ち替える手を通す。 | tier=4 2x3 dur=72 mat=alu spd=-6 cov=arms fx=swap:20 kg=7.85
    vest_tk_spa | 湯場の保温胴 | 保温胴 | kw_stave.1 #5e7684 #91bbae *drop | 33200 | 4 | 胸と腹に湯を回し、傷を内側から温める。胸を張ると帯が食い込む。 | tier=4 3x3 dur=116 mat=comp spd=-4 cov=belly,neck fx=reg:2,stam:-12 kg=8.24
    vest_tk_seed | 山渡りの糧食巻き | 糧食巻 | kw_wrap.2 #55604d #d8aa5d *leaf | 27900 | 3 | 飯と水を挟んだ腹の折り目が、遠出の途中で役に立つ。 | tier=4 2x3 dur=61 mat=comp spd=-6 fx=thirst:23,hunger:17 kg=8.47
    vest_tk_safe | 風穴調べの全身服 | 風穴服 | kw_suit.0 #795b6b #ecc170 *mount | 38000 | 4 | 首まで包んで爆風にも耐えるが、指先が固く探し物は苦手だ。 | tier=4 3x3 dur=92 mat=comp spd=-6 cov=belly,arms,legs,neck fx=res:3,blast:23,search:-18 kg=8.93
    vest_tk_bale | 俵送りの角肩 | 俵送り | kw_stave.2 #8d663f #a8c2ba *bars | 19000 | 3 | 肩の棚に重い荷を乗せる。腹と首まで固めて走りにくい。 | tier=4 3x3 dur=88 mat=ceramic spd=-8 cov=belly,arms,neck fx=carry:5,run:-3 kg=9.16
    vest_tk_shell | 深場の音取り甲 | 音取り | kw_suit.2 #5e7684 #91bbae *note | 22000 | 3 | 手足に厚い焼き板を張り、胸に小さな集音器だけを残した。 | tier=4 3x3 dur=78 mat=ceramic spd=-7 cov=arms,legs fx=hear:10 kg=9.8
    vest_tk_shard | 破片受けの波板衣 | 波板衣 | kw_suit.3 #536065 #d58b67 *shield | 37300 | 4 | 腹から手足へ流れる焼き板の溝が、はねた石を横へ逃がす。 | tier=4 3x3 dur=121 mat=ceramic spd=-7 cov=arms,belly,legs fx=blast:32 kg=10.03
    vest_tk_quilt | 帆縫いの厚すそ | 帆すそ | kw_bib.3 #8d9f92 #613f43 *shield | 14000 | 3 | すそまで重ねた帆布で衝撃を和らげる。傷を探すのに手間がかかる。 | tier=4 3x3 dur=69 mat=aramid spd=-9 cov=legs fx=res:3,med:-15 kg=10.22
    vest_tk_slate | 石段の救急前垂れ | 石段掛 | kw_bib.1 #6c5147 #dab16e *heart | 18100 | 3 | 腰の鉄箱はそのまま処置台になる。脚が重くて息が続かない。 | tier=4 3x3 dur=62 mat=steel spd=-11 cov=belly,legs fx=med:22,stam:-16 kg=12.46
    vest_tk_cast | 鋳物町の振り腕 | 振り腕 | kw_mail.2 #9d865f #794236 *gear | 37500 | 4 | 腕の鉄輪が振り子になって遠くまで投げられる。身を返すには重い。 | tier=4 3x3 dur=103 mat=steel spd=-12 cov=arms,neck fx=toss:22 kg=14.45

    vest_tk_spring | 泉番の水通し | 水通し | kw_wrap.1 #335965 #cea37c *drop | 50900 | 4 | 薄い焼き板の間に水を通す。腹を冷やして汗を減らす。 | tier=5 2x3 dur=89 mat=ceramic spd=-5 cov=belly fx=thirst:20 kg=7.1
    vest_tk_mast | 帆桁の受け鎖 | 受け鎖 | kw_mail.2 #5e7684 #91bbae *anchor | 107800 | 5 | 首と腕に二重の輪を通し、強い打ち込みを肩へ散らす。 | tier=5 2x3 dur=108 mat=titan spd=-4 cov=arms,neck fx=res:4 kg=7.43
    vest_tk_listener | 野外病室の聞き胴 | 聞き胴 | kw_coat.1 #447a73 #e3d7a9 *heart | 61200 | 4 | 耳元まで伸びた聞き筒の下に、片手で開ける手当て袋がある。 | tier=5 2x3 dur=64 mat=titan spd=-6 fx=hear:9,med:16 kg=8.27
    vest_tk_felt | 雪道の当て綿 | 雪道綿 | kw_coat.3 #9eaaae #665030 *snow | 111400 | 5 | 厚い綿が鎧の音を吸う。包まれた腕と腹の傷も落ち着く。 | tier=5 3x3 dur=120 mat=comp spd=-5 cov=belly,arms fx=reg:2,quiet:15 kg=9.16
    vest_tk_tools | 網目の仕分けそで | 網目袖 | kw_mail.2 #55604d #d8aa5d *key | 45800 | 4 | 腕の網目に小物を並べて確かめられる。輪が触れる音は隠せない。 | tier=5 3x3 dur=78 mat=comp spd=-8 cov=arms fx=search:22,quiet:-11 kg=9.64
    vest_tk_bench | 検疫橋の休息甲 | 休息甲 | kw_scales.3 #cdc0a0 #3b666d *ring | 138000 | 5 | 首が楽な高い背板と、手当ての時にひざを置けるすそがある。 | tier=5 3x3 dur=139 mat=ceramic spd=-7 cov=belly,legs,neck fx=med:26,stam:18 kg=10.57
    vest_tk_sleep | 寝台船の足包み | 寝台包 | kw_bib.2 #b4c5ba #355368 *moon | 36900 | 4 | 首と脚を温かな布で包み、腹は空けてある。傷は休まるが足運びは重い。 | tier=5 3x3 dur=84 mat=alu spd=-10 cov=legs,neck fx=reg:2 kg=11.9
    vest_tk_swift | 早潮便の関節衣 | 早潮服 | kw_suit.1 #49637b #e8bd74 *bolt | 131000 | 5 | 手足の板がそれぞれ動く。走りに移っても銃を替えやすい。 | tier=5 3x3 dur=123 mat=titan spd=-10 cov=arms,legs,neck fx=swap:24,run:4 kg=12.47
    vest_tk_gate | 火口番の重ね衣 | 火口衣 | kw_scales.3 #536065 #d58b67 *flame | 32700 | 4 | 全身の板で爆風を受け流す。肩の重なりが深く、銃の帯が通りにくい。 | tier=5 3x3 dur=105 mat=ceramic spd=-12 cov=arms,belly,legs fx=blast:32,swap:-18 kg=13.22
    vest_tk_block | 錨場の鉄身ごろ | 錨身 | kw_suit.1 #385d55 #cf9260 *anchor | 100600 | 5 | 鉄の腕で荷を支え、内側の帯で血を抑える。一歩がひどく重い。 | tier=5 3x3 dur=136 mat=steel spd=-14 cov=belly,arms,legs fx=clot:32,carry:5 kg=13.62

    vest_tk_glass | 海図官のひさし肩 | 海図肩 | kw_coat.2 #b4c5ba #355368 *sun | 128400 | 5 | ひさしが肩からせり出し沖まで見える。中に熱がこもりのどが乾く。 | tier=6 3x3 dur=98 mat=titan spd=-6 cov=arms fx=sight:6,thirst:-18 kg=9.6
    vest_tk_chute | 落とし口の検品胴 | 検品胴 | kw_stave.3 #6c5147 #dab16e *eye | 172900 | 5 | 腹の戸を開くと仕分け台が出て、脚の板で支えられる。 | tier=6 3x3 dur=112 mat=comp spd=-7 cov=belly,legs fx=search:24 kg=10.25
    vest_tk_crane | 起重機下の腹鎖 | 重腹鎖 | kw_mail.1 #55604d #d8aa5d *crane | 197100 | 5 | 荷の重みも爆風も胸から腕へ抜ける。むき出しの脚は守れない。 | tier=6 3x3 dur=119 mat=titan spd=-9 cov=belly,arms fx=blast:35,carry:4 kg=11.84
    vest_tk_barrel | 穀物船のたが締め胴 | たが締め | kw_stave.3 #c69f57 #435a48 *leaf | 136000 | 5 | 首と脚の焼き板が打撃を散らす。腹側には焼いた豆の小袋がある。 | tier=6 3x3 dur=153 mat=ceramic spd=-8 cov=legs,neck fx=res:4,hunger:19 kg=13.43
    vest_tk_ward | 救護塔の歩く寝台 | 救護塔 | kw_suit.3 #447a73 #e3d7a9 *heart | 150000 | 5 | 体を包む板ごとに手当て布が付く。傷が閉じるまで運ぶには重い。 | tier=6 3x3 dur=140 mat=alu spd=-13 cov=belly,arms,legs,neck fx=med:24,reg:2 kg=16.58
    vest_tk_steel | 炉前の大振り鎧 | 大振鎧 | kw_mail.3 #536065 #d58b67 *flame | 161400 | 5 | 投げ腕の鉄輪が血を抑えつつ勢いを付ける。首と手足が鉄で重く、腹は空いたままだ。 | tier=6 3x3 dur=133 mat=steel spd=-16 cov=arms,legs,neck fx=clot:30,toss:24 kg=18.68
  `),
  ...table('helmet', `
    helm_tk_gauze | 包帯ひもの丸帽 | 包帯帽 | kw_bell.0 #b4c5ba #355368 *heart | 840 | 1 | あごの下で布を引くとすぐ包帯になる。留め輪が風に鳴る。 | 2x2 tier=1 dur=14 mat=aramid spd=0 fx=med:18,quiet:-10 kg=.3
    helm_tk_vane | 風見の片耳帽 | 風見帽 | kw_ears.0 #385d55 #cf9260 *bird | 1170 | 1 | 片方を開けると箱の中で転がる音を拾う。つばが少し目にかかる。 | 2x2 tier=1 dur=17 mat=poly spd=0 hear=10 sight=-3 fx=search:12 kg=.38
    helm_tk_roost | 止まり木の遠見笠 | 遠見笠 | kw_brim.2 #9d865f #794236 *bird | 1650 | 1 | つばから日が漏れず沖の鳥まで見える。止血布が額に当たる。 | 2x2 tier=1 dur=21 mat=aramid spd=0 sight=6 fx=clot:18 kg=.42
    helm_tk_yoke | かつぎ屋の荷のせ帽 | 荷のせ | kw_bell.2 #6c5147 #dab16e *tri | 980 | 1 | 頭の平らな板でも荷を受けられる。首に力が入って息が続かない。 | 2x2 tier=1 dur=24 mat=ceramic spd=0 fx=carry:3,stam:-12 kg=.47
    helm_tk_kite | たこ番のつば帽 | たこ帽 | kw_brim.1 #c69f57 #435a48 *arrow | 1640 | 1 | つばの切れ目で投げる先を見定める。横からの声には鈍い。 | 2x2 tier=1 dur=22 mat=alu spd=0 sight=5 hear=-6 fx=toss:13 kg=.51
    helm_tk_tug | 引き船の小耳当て | 小耳帽 | kw_ears.1 #49637b #e8bd74 *note | 2050 | 1 | 耳元で合図を拾う。頭の帯に銃のひもが掛からない。 | 2x2 tier=1 dur=23 mat=alu spd=0 hear=8 noaux=1 fx=swap:16 kg=.55
    helm_tk_chip | 水車場のはね面 | はね面 | kw_face.1 #5e7684 #91bbae *wave | 2000 | 1 | 波形の面で飛び石をそらす。細い窓からは遠くが見づらい。 | 2x2 tier=1 dur=26 mat=poly spd=0 face=1 sight=-7 fx=blast:20 kg=.57
    helm_tk_mine | 横穴工の一灯帽 | 一灯帽 | kw_lamp.0 #55604d #d8aa5d *mount | 1440 | 1 | 小さな灯りを額に留めた。金具が耳の後ろをふさぐ。 | 2x2 tier=1 dur=18 mat=steel spd=0 noaux=1 lamp=1 hear=-9 kg=.63

    helm_tk_pin | 漁火見の細つば | 細つば | kw_brim.2 #335965 #cea37c *eye | 2900 | 2 | 目の高さにまっすぐな影が落ち、遠くに狙いを置きやすい。 | 2x2 tier=2 dur=22 mat=comp spd=0 sight=5 fx=aim:5 kg=.57
    helm_tk_ferry | 渡船の風よけ面 | 風よけ | kw_face.0 #b4c5ba #355368 *ship | 1940 | 1 | 曲げた板が顔の前をすっぽり覆う。近くの声まで遠い。 | 2x2 tier=2 dur=26 mat=poly spd=-1 face=1 hear=-13 sight=-6 kg=.64
    helm_tk_shell | 貝合わせの鳴き耳 | 貝の耳 | kw_ears.2 #795b6b #ecc170 *fish | 1500 | 1 | 貝形の耳が遠音を拾い、足音まで大きく返す。 | 2x2 tier=2 dur=20 mat=aramid spd=0 hear=8 noaux=1 fx=quiet:-12 kg=.76
    helm_tk_wind | 松風の布耳帽 | 松風帽 | kw_ears.3 #92996c #354d42 *leaf | 3350 | 2 | 軽い布筒で風の中の声を拾う。長く走っても息が続く。 | 2x2 tier=2 dur=27 mat=aramid spd=0 hear=14 fx=stam:14 kg=.81
    helm_tk_dew | 朝露の水受け笠 | 朝露笠 | kw_brim.0 #cdc0a0 #3b666d *drop | 2450 | 1 | 水を集めるつばで日の照り返しを切る。内側には何も着けられない。 | 2x2 tier=2 dur=29 mat=ceramic spd=-1 noaux=1 sight=4 fx=thirst:14 kg=.84
    helm_tk_well | 深穴の探し灯 | 探し灯 | kw_lamp.0 #447a73 #e3d7a9 *key | 3200 | 2 | 額の灯りと横穴で落とした物を探せる。光の外は暗い。 | 2x2 tier=2 dur=29 mat=alu spd=0 hear=9 sight=-4 lamp=1 fx=search:14 kg=.89
    helm_tk_linen | 汗取りの手当て帽 | 汗取帽 | kw_bell.0 #ad6455 #3d3c39 *drop | 3000 | 2 | ひたいの手当て布がすぐ抜ける。厚い裏地のせいで水が要る。 | 2x2 tier=2 dur=28 mat=comp spd=0 fx=med:21,thirst:-15 kg=.95
    helm_tk_cradle | 薬箱付きの深帽 | 薬箱帽 | kw_bell.1 #668d9c #e5dfbe *heart | 1750 | 1 | 後ろに手当ての小箱が付く。深くかぶると音がこもり目の端も暗い。 | 2x2 tier=2 dur=22 mat=alu spd=0 hear=-5 sight=-7 fx=med:17 kg=1.06
    helm_tk_pitch | 投げ番の鉄仮面 | 投番面 | kw_face.2 #9a5141 #eed6ae *arrow | 5950 | 2 | 後ろの重りで投げ手の軸がぶれない。鉄の面で外の音が遠くなる。 | 2x2 tier=2 dur=32 mat=steel spd=-1 face=1 hear=-11 fx=toss:16 kg=1.17
    helm_tk_skid | 荷上げ班のあご面 | 荷上面 | kw_face.3 #8d663f #a8c2ba *anchor | 4800 | 2 | 顔の両脇から荷を引く帯が出ている。首を振ると引っ掛かる。 | 2x2 tier=2 dur=34 mat=poly spd=-1 face=1 fx=carry:4 kg=1.23
    helm_tk_reed | 水路番の霧切り灯 | 霧切灯 | kw_lamp.1 #416e8c #e5ceab *wave | 2800 | 2 | 霧よけの布と灯りを一緒に巻いた。目にかかる分だけ視野が狭い。 | 2x2 tier=2 dur=35 mat=ceramic spd=-1 noaux=1 lamp=2 sight=-3 fx=fog:16 kg=1.28
    helm_tk_strap | 台車押しの鉄かぶと | 台車鉄 | kw_bell.3 #536065 #d58b67 *bars | 2450 | 1 | 頭の帯を荷台につなぐ作りだ。荷は楽だが、耳も目もふさがる。 | 2x2 tier=2 dur=22 mat=steel spd=-1 noaux=1 hear=-15 sight=-3 fx=carry:4 kg=1.29

    helm_tk_trail | 尾根道の小つば | 尾根帽 | kw_brim.1 #607652 #dcc48f *mount | 6500 | 3 | 息の抜ける軽い帽子だが、下向きのつばが視界を削る。 | 2x2 tier=3 dur=36 mat=titan spd=-1 sight=-6 fx=stam:18 kg=.98
    helm_tk_grain | 砂利拾いの広耳 | 砂利耳 | kw_ears.0 #607652 #dcc48f *note | 4200 | 2 | 石が落ちる音から隠れたすき間を探せる。正面の窓は細い。 | 2x2 tier=3 dur=32 mat=alu spd=-1 hear=9 sight=-6 fx=search:14 kg=1.05
    helm_tk_weak | 積み場の豆灯帽 | 豆灯帽 | kw_lamp.0 #8d663f #a8c2ba *hex | 3800 | 2 | 淡い光で手元を照らす。後ろの電池が耳を押さえる。 | 2x2 tier=3 dur=34 mat=poly spd=-1 hear=-15 noaux=1 lamp=1 kg=1.24
    helm_tk_quiet | 浜風の音通し | 浜風耳 | kw_ears.2 #416e8c #e5ceab *wave | 8800 | 3 | 耳の前に風穴を開け、動く所は布で押さえた。足音を隠して聞ける。 | 2x2 tier=3 dur=39 mat=poly spd=0 hear=12 fx=quiet:16 kg=1.37
    helm_tk_dewline | 湯煙の回復帽 | 湯煙帽 | kw_bell.1 #795b6b #ecc170 *drop | 7000 | 3 | 傷を休めるぬるい布が耳を覆う。遠い音が細くなる。 | 2x2 tier=3 dur=48 mat=aramid spd=-1 hear=-12 fx=reg:1 kg=1.46
    helm_tk_watch | 夜間測りの二灯帽 | 測り灯 | kw_lamp.1 #9a5141 #eed6ae *eye | 6950 | 3 | 二つの灯で遠くを測れる。歩くたびに電池の金具が鳴る。 | 2x2 tier=3 dur=44 mat=comp spd=-1 lamp=2 sight=4 fx=quiet:-10 kg=1.52
    helm_tk_stitch | 船縫いの止血帽 | 船縫帽 | kw_bell.2 #cdc0a0 #3b666d *heart | 6200 | 2 | あごからほどくと血止めの帯が出る。布が厚く、耳が遠い。 | 2x2 tier=3 dur=38 mat=alu spd=-2 hear=-8 fx=med:20,clot:18 kg=1.55
    helm_tk_float | 水鳥番の軽い笠 | 水鳥笠 | kw_brim.3 #447a73 #e3d7a9 *crane | 6800 | 2 | 走ると風がつばを持ち上げ、遠くまで見通せる。中には帯が通らない。 | 2x2 tier=3 dur=41 mat=aramid spd=-2 sight=4 noaux=1 fx=run:3 kg=1.67
    helm_tk_crown | 屋根運びの日よけ | 屋根笠 | kw_brim.0 #9d865f #794236 *mount | 6900 | 3 | 頭に重ねた荷を支えながら遠くを見られる。銃を替えるには首を引く。 | 2x2 tier=3 dur=49 mat=alu spd=-2 sight=6 fx=carry:4,swap:-12 kg=1.83
    helm_tk_hook | 網上げの掛け外し | 網上帽 | kw_ears.1 #8d9f92 #613f43 *gear | 4250 | 2 | 横金を起こせば銃の帯を早く替えられる。耳に厚い当てが残る。 | 2x2 tier=3 dur=39 mat=ceramic spd=-2 hear=-4 fx=swap:19 kg=1.85
    helm_tk_mist | 網倉の夜光面 | 網倉面 | kw_lamp.3 #335965 #cea37c *moon | 10800 | 3 | 暗視の窓を顔ごと下ろす。音は届きにくく、耳当てを重ねられない。 | 2x2 tier=3 dur=45 mat=titan spd=-2 face=1 noaux=1 hear=-12 nv=22 kg=2.02
    helm_tk_dam | 船止めの波よけ面 | 波止面 | kw_face.2 #5e7684 #91bbae *ship | 5000 | 2 | 波のように重ねた面が爆風を逃がす。目の高さに継ぎ目が来る。 | 2x2 tier=3 dur=48 mat=ceramic spd=-2 face=1 sight=-7 fx=blast:18 kg=2.06
    helm_tk_chisel | 鉄のみ工の厚鐘 | 厚鐘帽 | kw_bell.3 #536065 #d58b67 *gear | 14600 | 3 | 裏に詰めた厚い帯が破片を受け、血も抑える。頭を起こすには重い。 | 2x2 tier=3 dur=50 mat=steel spd=-3 fx=clot:26,blast:18 kg=2.22
    helm_tk_handle | 砲台の遠投面 | 遠投面 | kw_face.1 #6c5147 #dab16e *bolt | 7800 | 2 | 指先の向きが面の溝にそろう。窓は小さく耳もふさがる。 | 2x2 tier=3 dur=35 mat=steel spd=-3 hear=-9 sight=-5 face=1 noaux=1 fx=toss:16 kg=2.36

    helm_tk_bay | 入り江の反響帽 | 反響帽 | kw_ears.1 #5e7684 #91bbae *wave | 25200 | 4 | 息を楽にする細いあご帯と、遠くの音を集める両耳が付く。 | 2x2 tier=4 dur=54 mat=titan spd=-1 hear=12 fx=stam:15 kg=1.54
    helm_tk_fern | 潮草のしのび笠 | 潮草笠 | kw_brim.3 #607652 #dcc48f *leaf | 26200 | 4 | 柔らかいつばに潮草のすじが通る。音を立てずに遠くを探れる。 | 2x2 tier=4 dur=59 mat=comp spd=-2 sight=8 fx=quiet:18 kg=1.86
    helm_tk_scoop | 塩舟の聞きかぶと | 塩舟耳 | kw_ears.3 #385d55 #cf9260 *ship | 18100 | 3 | 波音の中でも声を拾う。丸い耳覆いに銃のひもを滑らせて替える。 | 2x2 tier=4 dur=53 mat=poly spd=-3 hear=7 fx=swap:18 kg=1.95
    helm_tk_aid | 泊まり番の救護帽 | 泊り帽 | kw_lamp.3 #668d9c #e5dfbe *heart | 21600 | 4 | 暗視で小さな傷を見分け、すぐ処置できる。耳元の器具が音を遮る。 | 2x2 tier=4 dur=56 mat=alu spd=-2 nv=31 hear=-9 fx=med:15 kg=2.09
    helm_tk_balm | 養生小屋の包み帽 | 養生帽 | kw_ears.2 #447a73 #e3d7a9 *heart | 14000 | 3 | 傷を冷やす詰め物を耳の下まで入れた。音はくぐもって届く。 | 2x2 tier=4 dur=46 mat=comp spd=-3 hear=-9 fx=reg:1 kg=2.2
    helm_tk_mend | 焼き継ぎの聞き面 | 継ぎ面 | kw_face.0 #cdc0a0 #3b666d *note | 20600 | 4 | 耳の通り道を残した焼き物の面だ。裏の布が傷に当たって熱を取る。 | 2x2 tier=4 dur=64 mat=ceramic spd=-1 hear=8 face=1 fx=reg:2 kg=2.27
    helm_tk_mistlight | 水道工の霧よけ灯 | 霧よけ灯 | kw_lamp.1 #536065 #d58b67 *drop | 16300 | 3 | 白い霧を通しにくい布に二灯を付けた。布が耳まで下り、ほかの面は着けられない。 | 2x2 tier=4 dur=52 mat=alu spd=-2 lamp=2 noaux=1 fx=fog:21 kg=2.37
    helm_tk_mill | 歯車工の目盛り帽 | 目盛り | kw_brim.0 #c69f57 #435a48 *gear | 10400 | 3 | つばの目盛りで探し物も狙いも定めやすい。視野の上が欠ける。 | 2x2 tier=4 dur=60 mat=ceramic spd=-2 sight=-5 fx=search:19,aim:6 kg=2.43
    helm_tk_owl | 渡り鳥の夜狙い面 | 夜狙面 | kw_face.1 #335965 #cea37c *moon | 31600 | 4 | 暗視の窓に細い線を引いた。遠い狙いは楽だが、他の眼鏡は入らない。 | 2x2 tier=4 dur=55 mat=poly spd=-2 face=1 noaux=1 nv=24 sight=6 fx=aim:7 kg=2.46
    helm_tk_bright | 落とし物係の三灯 | 係の灯 | kw_lamp.2 #795b6b #ecc170 *key | 22700 | 4 | 三方に光を落とし、箱の遠い角まで見逃さない。鼻先まで金具が通る。 | 2x2 tier=4 dur=58 mat=comp spd=-3 lamp=3 sight=6 noaux=1 fx=search:16 kg=2.57
    helm_tk_ring | 砲丸場の日切り笠 | 日切笠 | kw_brim.2 #b57b45 #3f5359 *sun | 10900 | 3 | つばの先を見て遠くへ投げる。左右の板が耳を隠す。 | 2x2 tier=4 dur=51 mat=ceramic spd=-3 sight=6 hear=-8 fx=toss:20 kg=2.76
    helm_tk_hinge | 手当て窓の鉄面 | 手当窓 | kw_face.0 #8d9f92 #613f43 *heart | 15400 | 3 | 面に小さく開く口があり、着けたまま処置できる。前を見渡しにくく音もこもる。 | 2x2 tier=4 dur=44 mat=steel spd=-4 face=1 hear=-12 sight=-7 noaux=1 fx=med:22 kg=2.88
    helm_tk_beach | 堤防番の割り面 | 割り面 | kw_face.3 #55604d #d8aa5d *anchor | 33700 | 4 | 風を割る鉄の鼻が正面の爆風に強い。横を向くには首の力が要る。 | 2x2 tier=4 dur=62 mat=steel spd=-4 face=1 fx=blast:30 kg=2.92

    helm_tk_spring | 角打ち台の跳ね笠 | 跳ね笠 | kw_brim.1 #92996c #354d42 *bolt | 48400 | 5 | 遠くまで見えるつばが上へ跳ねる。銃を替えるたびに頭を下げずに済む。 | 2x2 tier=5 dur=64 mat=comp spd=-1 sight=7 fx=swap:18 kg=2.27
    helm_tk_surf | 投網師の潮聞き | 潮聞き | kw_ears.0 #49637b #e8bd74 *fish | 30500 | 4 | 投げる合図は遠くからでも届く。潮を避ける板で見える所が狭い。 | 2x2 tier=5 dur=61 mat=ceramic spd=-3 hear=10 sight=-6 fx=toss:20 kg=2.32
    helm_tk_snow | 雪道の暗視かぶと | 雪道帽 | kw_lamp.3 #b4c5ba #355368 *moon | 60000 | 5 | 息が窓を曇らせない二重の通気口がある。暗視のまま長く歩ける。 | 2x2 tier=5 dur=70 mat=titan spd=-2 nv=35 fx=stam:18 kg=2.6
    helm_tk_angel | 湯治船の窓かぶと | 湯治帽 | kw_bell.2 #9eaaae #665030 *ship | 31000 | 4 | 小窓から沖を見ている間も、額の布で傷がゆっくり閉じる。内側に余白がない。 | 2x2 tier=5 dur=57 mat=alu spd=-3 sight=4 noaux=1 fx=reg:2 kg=3.05
    helm_tk_iron | 製板所のしめ面 | 製板面 | kw_face.2 #8d9f92 #613f43 *bars | 26500 | 4 | 固い焼き板が傷口を布ごと押さえる。前も耳もわずかに開くだけだ。 | 2x2 tier=5 dur=74 mat=ceramic spd=-4 face=1 hear=-12 sight=-5 fx=clot:25 kg=3.21
    helm_tk_medic | 海上医の呼び面 | 海上面 | kw_face.3 #416e8c #e5ceab *note | 50000 | 5 | 横穴を通した面で呼び声を拾い、手当て用の帯をほどく。 | 2x2 tier=5 dur=76 mat=comp spd=-3 face=1 hear=10 fx=med:20 kg=3.41
    helm_tk_kiln | 炉守の三つ目灯 | 三目灯 | kw_lamp.2 #9a5141 #eed6ae *flame | 50000 | 5 | 顔の前まで届く鉄のひさしが三灯を守り、衝撃も散らす。 | 2x2 tier=5 dur=73 mat=steel spd=-5 lamp=3 face=1 fx=res:3 kg=3.48
    helm_tk_car | 浮き車の荷役灯 | 荷役灯 | kw_lamp.1 #9d865f #794236 *gear | 34000 | 4 | 二灯の間を荷ひもが通る。両脇を電池で固めて耳が遠い。 | 2x2 tier=5 dur=60 mat=steel spd=-5 noaux=1 hear=-18 lamp=2 fx=carry:5 kg=3.6

    helm_tk_ridge | 雲上台の夜探し | 夜探し | kw_lamp.3 #49637b #e8bd74 *eye | 115000 | 5 | 増光した景色を広い窓で追い、暗い箱も見渡せる。ほかの物は頭に着けられない。 | 2x2 tier=6 dur=74 mat=titan spd=-3 sight=5 nv=42 noaux=1 fx=search:18 kg=3.2
    helm_tk_breaker | 投げ綱の波頭面 | 波頭面 | kw_face.1 #668d9c #e5dfbe *wave | 84000 | 5 | 顔の焼き板が衝撃を横へ送る。後ろの重みで遠投が利く。 | 2x2 tier=6 dur=80 mat=ceramic spd=-3 face=1 fx=res:4,toss:16 kg=3.42
    helm_tk_gale | 夜舟救護の光冠 | 光冠 | kw_lamp.2 #447a73 #e3d7a9 *heart | 98000 | 5 | 三灯で照らしながら声の出所を拾える。内側の布で傷が少しずつふさがる。 | 2x2 tier=6 dur=83 mat=comp spd=-4 hear=10 lamp=3 fx=reg:2 kg=3.68
    helm_tk_peak | 塔運びの見台笠 | 見台笠 | kw_brim.3 #536065 #d58b67 *tower | 91000 | 5 | 重い荷を頭の輪で支えたまま遠くを見渡せる。音がこもるのが難点だ。 | 2x2 tier=6 dur=75 mat=titan spd=-4 sight=7 hear=-6 fx=carry:5 kg=3.75
    helm_tk_arch | 石橋工の山形面 | 山形面 | kw_face.0 #6c5147 #dab16e *mount | 97000 | 5 | 顔の前で鉄の板が山を作る。爆風は分かれて抜け、声は中に届きにくい。 | 2x2 tier=6 dur=85 mat=steel spd=-5 face=1 hear=-12 fx=blast:38 kg=4.18
  `),
  ...table('aux', `
    aux_tk_pine | 松葉の小耳 | 小耳 | kw_dish.1 #607652 #dcc48f *leaf | 1150 | 1 | 耳元で松葉がかすかな音を拾う。静かに歩ける代わりに息が詰まる。 | hear=14 aim=-6 fx=quiet:15,stam:-14 kg=.06
    aux_tk_flash | 診察灯の色眼鏡 | 色眼鏡 | kw_night.1 #385d55 #cf9260 *heart | 2750 | 1 | 強い光を落として手当てを助ける。外の明かりまで弱くなる。 | flash=37 sight=-3 fx=med:18 kg=.08
    aux_tk_look | 走り番の見回し筒 | 見回筒 | kw_scope.1 #b4c5ba #355368 *eye | 2250 | 1 | 周りが広く見え、銃もすぐ替えられる。一点に狙いを絞りにくい。 | sight=4 aim=-4 fx=swap:14 kg=.11
    aux_tk_peep | 穴蔵の細目筒 | 細目筒 | kw_scope.0 #55604d #d8aa5d *dot | 2900 | 2 | 音を出さずに狙いを詰める。目の前を横切る筒が、銃を替える手に当たる。 | aim=7 fx=quiet:10,swap:-15 kg=.12
    aux_tk_sight | 舟大工の線引き筒 | 線引筒 | kw_scope.0 #6c5147 #dab16e *bars | 2050 | 1 | 細い線に合わせると狙いが定まる。筒の外は見づらい。 | aim=5 sight=-4 kg=.13
    aux_tk_stake | 仮橋の遠近筒 | 遠近筒 | kw_scope.1 #8d9f92 #613f43 *tower | 2700 | 2 | 細い杭まで真っすぐ狙える。耳の真横に合わせねじがある。 | sight=5 aim=5 hear=-10 kg=.13
    aux_tk_wave | 投げ手の合図皿 | 合図皿 | kw_dish.2 #cdc0a0 #3b666d *wave | 2050 | 1 | 音で投げる向きを測れる。小さな皿が歩くたびに鳴り、狙いもぶれる。 | 2x1 hear=12 aim=-4 fx=toss:14,quiet:-12 kg=.14
    aux_tk_splash | 投網の息当て | 息当て | kw_mask.3 #335965 #cea37c *fish | 5000 | 2 | 息を吐いて投げる時だけ開く。霧の入り口も小さい。 | fog=19 fx=toss:18 kg=.14
    aux_tk_net | 霧網の口当て | 霧網 | kw_mask.0 #385d55 #cf9260 *wave | 2450 | 2 | 細かな網が白い霧を通しにくい。頬のふくらみで銃を当てにくい。 | fog=32 aim=-4 kg=.16
    aux_tk_cart | 荷車引きの聞き輪 | 荷聞輪 | kw_dish.0 #8d663f #a8c2ba *ring | 1800 | 1 | 荷ひもを通せる耳の輪だ。後ろの音は届くが、視野の端は欠ける。 | hear=9 sight=-4 fx=carry:4 kg=.17
    aux_tk_pole | 船位測りの印筒 | 船位筒 | kw_scope.0 #b57b45 #3f5359 *ring | 10000 | 3 | 二つの印を重ねてのぞく。遠い物ほど中心を取りやすい。 | sight=9 aim=6 kg=.18
    aux_tk_duck | 水鴨の聞き鏡 | 水鴨鏡 | kw_dish.3 #795b6b #ecc170 *bird | 7000 | 2 | 鳴き声を拾い、遠くの影まで追える。持ち替えは速いが狙いには不向きだ。 | hear=16 sight=4 aim=-4 fx=swap:18 kg=.19
    aux_tk_forge | 鋳場の火花よけ | 火花鏡 | kw_night.1 #9a5141 #eed6ae *flame | 5450 | 2 | 閃光の中でも狙いの線が消えない。明るさを落とすぶん遠くに弱い。 | 2x1 flash=52 aim=4 sight=-5 kg=.21
    aux_tk_brine | 潮抜きの頬当て | 潮抜き | kw_mask.0 #668d9c #e5dfbe *drop | 15000 | 3 | 頬の板には銃を支えるくぼみがあり、中の塩が白い霧を受ける。 | 2x1 fog=40 aim=6 kg=.22
    aux_tk_line | 岸走りの風切り鏡 | 風切鏡 | kw_night.0 #416e8c #e5ceab *arrow | 1870 | 1 | 風が目の端を流れ、走っても遠くが見える。耳の横で風が鳴る。 | sight=5 hear=-9 fx=run:3 kg=.23
    aux_tk_reed | よし原の探り面 | 探り面 | kw_mask.1 #55604d #d8aa5d *leaf | 2600 | 1 | 霧の中で手元を見下ろす小窓がある。厚い布でのどは乾く。 | fog=16 sight=-4 fx=search:18,thirst:-20 kg=.24
    aux_tk_curve | 岬道の曲がり鏡 | 曲がり鏡 | kw_night.0 #cdc0a0 #3b666d *bird | 3450 | 2 | 風を切って遠くまで見える。下の物がゆがみ、傷の処置は遅れる。 | sight=7 fx=run:3,med:-14 kg=.24
    aux_tk_watch | 渡し口の夜見窓 | 夜見窓 | kw_night.2 #5e7684 #91bbae *moon | 1110 | 1 | 小さな暗視窓を二枚並べた。昼も視野は狭いままだ。 | 2x1 nv=15 sight=-6 kg=.25
    aux_tk_pour | 鋳型出しの返し面 | 返し面 | kw_mask.3 #536065 #d58b67 *sun | 19300 | 3 | まぶしい時だけ薄板が下りる。霧も少しは防ぎ、銃を替える手の邪魔をしない。 | 2x1 flash=60 fog=16 fx=swap:18 kg=.25
    aux_tk_rust | 湯釜の聞き口 | 聞き口 | kw_dish.1 #b57b45 #3f5359 *gear | 4600 | 2 | 小さな空洞が遠くの足音を集めて耳に送る。耳から首まで熱がこもる。 | 2x1 hear=19 fx=thirst:-15 kg=.26
    aux_tk_bell | 鐘守の光切り耳 | 光切耳 | kw_dish.2 #55604d #d8aa5d *sun | 5800 | 2 | 光を切る薄い板と音を拾う皿を組んだ。板の縁で視野が少し欠ける。 | 2x1 hear=15 flash=28 sight=-4 kg=.28
    aux_tk_salt | 塩倉の探り眼鏡 | 探り鏡 | kw_night.3 #6c5147 #dab16e *key | 7300 | 3 | 暗視の窓が下まで長く、夜の棚の奥までひと目で探せる。 | 2x1 nv=29 sight=3 fx=search:14 kg=.28
    aux_tk_haze | 山鳥追いの風通し | 山鳥耳 | kw_dish.2 #607652 #dcc48f *bird | 17800 | 3 | 遠くの姿も鳴き声も逃しにくい。耳の下から息が抜ける。 | 2x1 sight=8 hear=12 fx=stam:15 kg=.28
    aux_tk_flare | 航路番の明暗鏡 | 明暗鏡 | kw_night.3 #49637b #e8bd74 *ship | 2850 | 2 | 暗視の窓はまぶしい光にも閉じる。景色は広いが照準の線が太い。 | 2x1 nv=19 aim=-5 sight=4 flash=24 kg=.3
    aux_tk_hawk | 海鳥台の二段筒 | 二段筒 | kw_scope.1 #cdc0a0 #3b666d *bird | 43400 | 4 | 遠くまで狙える筒が二本。銃を入れ替える手に合わせて片方が起きる。 | 2x1 sight=13 aim=8 fx=swap:15 kg=.31
    aux_tk_band | 傷当ての霧よけ布 | 傷当布 | kw_mask.0 #447a73 #e3d7a9 *drop | 1070 | 1 | 重ねた布が霧をこし、出血も抑える。ひもに銃が掛かりやすい。 | fog=20 hear=-6 fx=clot:16,swap:-18 kg=.32
    aux_tk_yoke | 荷さばきの引き布 | 引き布 | kw_mask.2 #9d865f #794236 *anchor | 4250 | 2 | 荷を引く幅広の帯で口まで巻く。霧の中でも力が入る。 | 2x1 fog=27 fx=carry:3 kg=.32
    aux_tk_wrap | 医務船のこし布 | こし布 | kw_mask.2 #447a73 #e3d7a9 *heart | 11500 | 3 | 霧と光を抑える布を二重に巻いた。内側の布には止血帯も縫ってある。 | 2x1 fog=44 flash=23 fx=clot:24 kg=.33
    aux_tk_moth | 虫送りの夜窓 | 夜窓 | kw_night.2 #9a5141 #eed6ae *flame | 11200 | 3 | 火を投げる役の暗視窓だ。手の高さにある小さな板で閃光を切る。 | 2x1 nv=22 flash=36 fx=toss:20 kg=.34
    aux_tk_clock | 時計台の夜合わせ | 夜合せ | kw_night.2 #55604d #d8aa5d *tower | 7200 | 3 | 暗視窓の下に照準の糸を張った。左右の切れ目から音も入る。 | 2x1 nv=24 aim=5 hear=4 kg=.35
    aux_tk_dawn | 朝霧の救護窓 | 救護窓 | kw_night.3 #447a73 #e3d7a9 *heart | 19600 | 4 | 霧をこす布と暗視の広い窓を縫い合わせた。夜の手当てに手が空く。 | 2x1 nv=35 sight=6 fog=24 fx=med:15 kg=.37
    aux_tk_pool | 池番のしずめ耳 | 池番耳 | kw_dish.0 #92996c #354d42 *wave | 8900 | 3 | 光と足音を抑えて周りを聞く。投げ腕が大きな皿にぶつかる。 | 2x1 hear=26 sight=-5 flash=22 fx=quiet:12,toss:-17 kg=.38
    aux_tk_rope | つり荷の聞き当て | 荷耳 | kw_dish.1 #c69f57 #435a48 *anchor | 14100 | 3 | 肩からの荷ひもがあごの支えになる。合図を聞いたまま狙いやすい。 | 2x1 hear=17 aim=6 fx=carry:3 kg=.42
    aux_tk_wire | 風待ちの夜耳 | 夜耳 | kw_dish.3 #536065 #d58b67 *moon | 4800 | 2 | 耳の横に暗視窓を回せる。息は楽でも昼間は窓の枠が邪魔だ。 | 2x1 nv=16 hear=9 sight=-6 fx=stam:15 kg=.43
    aux_tk_ward | 救護所の聞き箱 | 聞き箱 | kw_dish.0 #b4c5ba #355368 *heart | 17800 | 3 | 小さな箱で息の音を拾う。ふたを開けば手当て具を探しやすい。 | 2x2 hear=20 fx=med:22,search:12 kg=.45
    aux_tk_lunch | 配食所の給気面 | 給気面 | kw_mask.1 #9d865f #794236 *leaf | 25600 | 4 | 霧と光を止めたまま食べられる口がある。声が通らず手当ても遅い。 | 2x1 fog=57 flash=44 hear=-8 fx=hunger:20,med:-14 kg=.48
    aux_tk_vent | 地下道の横窓面 | 横窓面 | kw_mask.1 #335965 #cea37c *mount | 15200 | 3 | 霧と光を遮り、横の口で物音を拾う。前の窓は少し奥まっている。 | 2x2 fog=35 hear=9 flash=31 sight=-4 kg=.5
    aux_tk_pipe | 暗きょの探り耳 | 探り耳 | kw_dish.3 #6c5147 #dab16e *gear | 48200 | 4 | 音の方へ狙いを振り、探し物の位置を絞れる。大きな皿で視野が欠ける。 | 2x1 hear=28 aim=6 sight=-5 fx=search:23 kg=.54
    aux_tk_bat | 岩屋の熱見穴 | 熱見穴 | kw_scope.2 #49637b #e8bd74 *moon | 22200 | 4 | 静かに歩きながら近くの熱源を追える。筒の縁で視野が狭くなる。 | 2x2 heat=8 sight=-4 fx=quiet:14 kg=.68
    aux_tk_star | 星図室の深夜鏡 | 深夜鏡 | kw_night.3 #49637b #e8bd74 *star | 47300 | 5 | 暗視の窓いっぱいに星図の細い線を引き、遠くに狙いを合わせる。 | 2x2 nv=45 aim=10 sight=8 kg=.71
    aux_tk_owl | 鐘楼の夜聞き鏡 | 夜聞鏡 | kw_night.2 #5e7684 #91bbae *note | 20700 | 4 | 鐘の音を拾う板と、急な光を落とす暗視窓が組みになっている。 | 2x2 nv=38 hear=15 flash=26 kg=.76
    aux_tk_tin | 風炉の熱読み筒 | 熱読筒 | kw_scope.3 #ad6455 #3d3c39 *flame | 43400 | 4 | 熱画像の真ん中に銅の線を引いた。狙いやすいが冷却の音が耳に残る。 | 2x2 heat=10 hear=-9 aim=5 kg=.81
    aux_tk_lake | 入り湖の熱追い | 熱追い | kw_scope.3 #385d55 #cf9260 *wave | 108100 | 5 | 高い草の向こうの熱画像を静かに追う。冷やす風が耳に当たる。 | 2x2 heat=12 sight=6 hear=-10 fx=quiet:18 kg=.9
    aux_tk_flow | 満潮の全頭面 | 全頭面 | kw_mask.3 #416e8c #e5ceab *helm | 94300 | 5 | 霧と光を止め、音だけを通す。傷を押さえる厚い当てで狙いがずれる。 | 2x2 fog=68 flash=63 hear=18 aim=-6 fx=clot:26 kg=.92
    aux_tk_twins | 双子岩の二重窓 | 二重窓 | kw_scope.2 #5e7684 #91bbae *ring | 108100 | 5 | 暗視と熱画像を重ね、強い光は切り落とす。厚い枠が両耳をふさぐ。 | 2x2 heat=11 nv=33 flash=40 hear=-10 kg=1.15
  `),
  ...table('rig', `
    rig_tk_notch | 水夫の切り込み帯 | 切込帯 | kw_belt.0 #49637b #e8bd74 *anchor | 940 | 1 | 四つの切り込みから素早く銃と弾を替えられる。小物は探しづらい。 | 2x1 grid=4x1 spd=0 rld=8 fx=swap:18,search:-16 kg=.35
    rig_tk_ward | 町医の往診小箱 | 往診箱 | kw_drawer.0 #447a73 #e3d7a9 *heart | 1050 | 1 | 仕切りのひとつに傷を押さえる台がある。入るのは手のひらほどの道具だけだ。 | 2x1 grid=2x2 spd=0 rld=1 fx=med:22 kg=.52

    rig_tk_hop | 飛び石の足取り帯 | 飛石帯 | kw_belt.1 #536065 #d58b67 *drop | 2650 | 1 | 腰骨より上で締めて脚を空ける。浅い川を走る配達用だ。 | 2x1 grid=3x2 spd=0 rld=5 fx=run:3 kg=.41
    rig_tk_snap | はね橋の返し帯 | 返し帯 | kw_belt.0 #9a5141 #eed6ae *bolt | 3350 | 2 | 一度に外せる留め具が二つ。銃も弾も次の物へすぐ手が届く。 | 2x1 grid=3x2 spd=0 rld=15 fx=swap:15 kg=.53
    rig_tk_net | 浮き拾いの浅箱 | 浅箱 | kw_drawer.1 #9d865f #794236 *wave | 2200 | 1 | 横からのぞけて物を探しやすい。弾をつかむには底が浅い。 | 2x2 grid=3x2 spd=-1 rld=-3 fx=search:16 kg=.64
    rig_tk_chime | 鋳場の鳴り袋 | 鳴り袋 | kw_pouch.0 #b57b45 #3f5359 *gear | 2050 | 1 | 袋の底をつまむと次の弾が上がる。金具がよく鳴る。 | 2x2 grid=2x3 spd=0 rld=12 fx=quiet:-11 kg=.73
    rig_tk_pull | けが人運びの胴ひも | 胴ひも | kw_vest.1 #668d9c #e5dfbe *heart | 2650 | 1 | 横のひもで出血を抑える。あらかじめ弾の向きがそろう作りだ。 | 2x2 grid=3x2 spd=-1 rld=9 fx=clot:25 kg=.86

    rig_tk_gap | 酸素屋のわき開き | わき開 | kw_vest.0 #b4c5ba #355368 *ring | 4600 | 1 | わきを太いひもで渡し、物を入れても深く息を吸える。 | 2x2 grid=4x2 spd=-1 rld=3 fx=stam:14 kg=.59
    rig_tk_load | 坂道の角箱 | 坂角箱 | kw_drawer.1 #8d9f92 #613f43 *mount | 3850 | 1 | 四角い枠で荷が軽くなる。ふたは両手で開ける作りだ。 | 2x2 grid=4x2 spd=0 rld=-5 fx=carry:3 kg=.68
    rig_tk_hide | 雪見番の起毛帯 | 起毛帯 | kw_belt.1 #9eaaae #665030 *snow | 6900 | 2 | 抜く音が出ないように袋の内側を起こした。弾を出す手も止まらない。 | 2x2 grid=4x2 spd=0 rld=12 fx=quiet:14 kg=.69
    rig_tk_drink | 麦茶屋の冷やし帯 | 冷やし帯 | kw_belt.0 #55604d #d8aa5d *leaf | 4800 | 1 | 袋の底まで冷たい水を通す。固い弾差しの間を水が回る。 | 3x2 grid=4x2 spd=-2 rld=11 fx=thirst:16 kg=.94
    rig_tk_lob | 大石投げの長差し | 大石差 | kw_pouch.1 #335965 #cea37c *mount | 4150 | 1 | 長い袋に腕を沿わせて振り切れば、遠くまで投げられる。 | 2x3 grid=2x4 spd=-2 rld=4 fx=toss:21 kg=1.12

    rig_tk_slide | 貝商いのすべり箱 | 貝箱 | kw_drawer.0 #9a5141 #eed6ae *crab | 9600 | 3 | 箱を引き出すと底の弾が浮く。九つのくぼみを一度に確かめられる。 | 2x2 grid=3x3 spd=0 rld=16 fx=search:20 kg=.82
    rig_tk_rail | 貨物線の聞き胴着 | 貨物着 | kw_vest.1 #5e7684 #91bbae *note | 7200 | 2 | 肩の小さな筒が近くの足音を拾う。弾の置き場は筒の下にある。 | 2x2 grid=3x3 spd=0 rld=8 fx=hear:9 kg=.86
    rig_tk_swab | 病棟の三段薬棚 | 三段棚 | kw_drawer.0 #668d9c #e5dfbe *heart | 7000 | 2 | 開いた段をそのまま処置台にできる。奥には大きな物が入らない。 | 2x3 grid=3x3 spd=-1 rld=5 fx=med:20 kg=1.04

    rig_tk_tackle | 渡船の荷かぎ帯 | 荷かぎ | kw_belt.0 #8d663f #a8c2ba *anchor | 6150 | 2 | 荷を預けるかぎが左右に出る。身軽になる分、歩くと鳴る。 | 2x2 grid=5x2 spd=-1 rld=6 fx=carry:4,quiet:-12 kg=.78
    rig_tk_bunt | 球場係の横通し | 横通し | kw_belt.1 #c69f57 #435a48 *arrow | 7900 | 2 | 五つずつの口が横に並び、投げ手をまっすぐ前へ出せる。 | 3x2 grid=5x2 spd=0 rld=1 fx=toss:18 kg=.91
    rig_tk_ledger | 台帳係の札箱 | 台帳箱 | kw_drawer.1 #92996c #354d42 *key | 9200 | 2 | 触って分かる仕切りがある。物を拾う手で次の弾も用意できる。 | 2x3 grid=5x2 spd=-2 rld=10 fx=search:18 kg=.95
    rig_tk_rest | 竿立ての縦袋 | 竿立袋 | kw_pouch.1 #335965 #cea37c *fish | 10600 | 2 | 袋の上でひじを休めると狙いが定まる。次の弾は手のすぐ下だ。 | 2x3 grid=2x5 spd=-2 rld=13 fx=aim:6 kg=1.24

    rig_tk_pantry | 水車番の糧食着 | 糧食着 | kw_vest.1 #cdc0a0 #3b666d *leaf | 10700 | 2 | 小さな粉袋を重ねた服だ。食べ物を少しずつ取れるが、弾の口は狭い。 | 2x3 grid=3x4 spd=-1 rld=1 fx=hunger:18 kg=1.1
    rig_tk_silent | 風待ちの毛皮袋 | 風待袋 | kw_pouch.1 #6c5147 #dab16e *paw | 19900 | 3 | 内側の短い毛が弾をそろえ、足音まで吸い込む。 | 2x3 grid=4x3 spd=0 rld=13 fx=quiet:17 kg=1.17
    rig_tk_fold | 一折りの船首袋 | 船首袋 | kw_pouch.0 #b4c5ba #355368 *ship | 13000 | 2 | 袋を一枚折ると裏に掛けた銃が出る。底は深いが幅は狭い。 | 2x3 grid=3x4 spd=-2 rld=4 fx=swap:17 kg=1.44
    rig_tk_pressure | 医務船の圧着帯 | 医務帯 | kw_belt.0 #385d55 #cf9260 *heart | 10900 | 2 | 帯を締めたまま傷口に当てられる。弾は奥の列から取り出す。 | 3x2 grid=4x3 spd=-2 rld=-8 fx=med:23,clot:16 kg=1.46
    rig_tk_blast | 消火隊の救急棚 | 救急棚 | kw_drawer.1 #447a73 #e3d7a9 *flame | 12200 | 2 | 手前の板で爆風を散らす。奥に手当て布が続けて出る口がある。 | 3x3 grid=4x3 spd=-3 rld=2 fx=blast:21,med:18 kg=1.86

    rig_tk_clinic | 救護所の弾薬帯 | 救護帯 | kw_belt.1 #447a73 #e3d7a9 *heart | 32800 | 4 | 手当て布を押す指で留めを外せる。弾も薬もすぐ出るがたたんでも長い。 | 3x2 grid=5x3 spd=0 rld=18 fx=med:18 kg=1.48
    rig_tk_sash | 反物屋の重ね差し | 重ね差 | kw_belt.1 #795b6b #ecc170 *flower | 18200 | 3 | 帯を重ねて血を抑える。前が厚く、銃を体に引きつけにくい。 | 2x3 grid=5x3 spd=-1 rld=7 fx=clot:22,aim:-5 kg=1.64
    rig_tk_rush | 水門飛脚の走り帯 | 水門帯 | kw_belt.1 #49637b #e8bd74 *wave | 21200 | 3 | 腰の上に袋を横へ逃がした。走る足には触れないが弾をつかみにくい。 | 3x3 grid=5x3 spd=-2 rld=1 fx=run:4 kg=1.8
    rig_tk_spire | 高投げの柱袋 | 柱袋 | kw_pouch.0 #536065 #d58b67 *tower | 21400 | 3 | 腕を振る側だけ一段低い。消耗品を縦に詰めても大きく投げられる。 | 3x3 grid=3x5 spd=-3 rld=11 fx=toss:22 kg=2.1

    rig_tk_ridge | 山越えの四つ折り | 山越袋 | kw_pouch.1 #607652 #dcc48f *mount | 24400 | 3 | 長く伸びる背の布で呼吸が楽になる。底まで弾を入れると走りづらい。 | 2x4 grid=4x4 spd=-4 rld=11 fx=stam:15 kg=2.28
    rig_tk_fog | 霧見台の通気着 | 霧見着 | kw_vest.0 #335965 #cea37c *wave | 23900 | 3 | 胸の袋に空気を通す布がある。白い霧を避ける間も手が空く。 | 3x3 grid=4x4 spd=-3 rld=4 fx=fog:20 kg=2.43

    rig_tk_cart | 台車屋の六列棚 | 六列棚 | kw_drawer.0 #8d663f #a8c2ba *bars | 18800 | 3 | 六列の枠で荷を支える。両端の角に手が当たり、銃も弾も替えにくい。 | 3x3 grid=6x3 spd=-4 rld=-4 fx=carry:5,swap:-16 kg=1.92
    rig_tk_call | 汽笛係の響き着 | 響き着 | kw_vest.0 #49637b #e8bd74 *note | 38200 | 4 | 高い肩の口が遠くの音を耳まで送る。下の袋に弾が並ぶ。 | 3x3 grid=6x3 spd=-2 rld=12 fx=hear:10 kg=2.14

    rig_tk_bridge | 架線番の替え袋 | 替え袋 | kw_pouch.1 #416e8c #e5ceab *bolt | 52100 | 4 | 銃をつなぐ帯が袋の下をくぐる。背の銃にすぐ替えられるが、丈が長い。 | 3x4 grid=4x5 spd=-2 rld=9 fx=swap:22 kg=2.3
    rig_tk_rivet | 起爆手の台付き箱 | 台付箱 | kw_drawer.1 #536065 #d58b67 *shield | 49200 | 4 | 爆風を逃がす斜めの板が、銃を置く台にもなる。中身を抜いても重い。 | 3x3 grid=5x4 spd=-4 rld=5 fx=blast:31,aim:6 kg=2.68

    rig_tk_map | 測量隊の布引き出し | 布引出 | kw_drawer.0 #8d9f92 #613f43 *tower | 95500 | 5 | 口に仕込んだ糸で道具が手に寄る。音がしない代わりに箱の幅がある。 | 3x3 grid=6x4 spd=-2 rld=10 fx=search:23,quiet:18 kg=2.54
    rig_tk_ox | 荷上げ台の大帯 | 大帯 | kw_belt.0 #b57b45 #3f5359 *tri | 63000 | 5 | 二十四の口があり、弾も荷もよく収まる。胸を締めるので息が切れる。 | 3x4 grid=6x4 spd=-4 rld=17 fx=carry:6,stam:-14 kg=2.78

    rig_tk_sort | 選鉱所の銀腹棚 | 銀腹棚 | kw_drawer.2 #cdc0a0 #3b666d *gear | 8000 | 2 | 腹を守る板に引き出しを通した。片手で探せるが、大きな物は入らない。 | 2x3 grid=4x2 spd=-3 rld=6 tier=1 dur=42 mat=alu cov=belly fx=search:14 kg=3.12
    rig_tk_deer | 山守のしのび服 | しのび服 | kw_vest.3 #607652 #dcc48f *leaf | 18000 | 3 | 首を覆った布で板が鳴らない。胸の弾にすぐ届くが八つが限度だ。 | 2x3 grid=4x2 spd=-4 rld=9 tier=3 dur=74 mat=alu cov=neck fx=quiet:15 kg=5.15

    rig_tk_sling | 渡し医のそで箱 | そで箱 | kw_vest.2 #416e8c #e5ceab *heart | 15600 | 3 | 腕に当てた板を開くと手当て具が並ぶ。胸に入る物は少ない。 | 2x3 grid=3x3 spd=-4 rld=10 tier=2 dur=61 mat=poly cov=arms fx=med:17 kg=4.6

    rig_tk_brick | 窯出しの止血胴 | 窯出胴 | kw_belt.2 #ad6455 #3d3c39 *heart | 12700 | 2 | 焼き板のすき間から布を引き出して傷を押さえる。弾も奥まで入ってしまう。 | 3x3 grid=5x2 spd=-5 rld=-4 tier=2 dur=49 mat=ceramic fx=clot:22 kg=4.22
    rig_tk_turn | 狙い船の腕帯 | 狙腕帯 | kw_belt.3 #8d9f92 #613f43 *fish | 41800 | 4 | 腕の板に小さな台がある。銃を置いたまま弾を込めやすい。 | 2x3 grid=5x2 spd=-4 rld=14 tier=4 dur=70 mat=titan cov=arms fx=aim:6 kg=6.71

    rig_tk_hook | 飛び綱の投げ着 | 飛綱着 | kw_vest.2 #49637b #e8bd74 *wave | 33400 | 3 | 肩が回るように胸だけ固めた。袋の間から大きく腕を振れる。 | 3x3 grid=4x3 spd=-4 rld=7 tier=3 dur=79 mat=comp fx=toss:17 kg=5.82
    rig_tk_chip | 石割りの防風袋 | 防風袋 | kw_pouch.2 #b57b45 #3f5359 *mount | 23500 | 3 | 腹と脚を守る鉄板の下に袋が続く。爆風に強いが足取りは重い。 | 3x3 grid=4x3 spd=-6 rld=6 tier=2 dur=68 mat=steel cov=belly,legs fx=blast:24 kg=5.9
    rig_tk_camp | 野営医の脚袋 | 脚袋 | kw_pouch.2 #668d9c #e5dfbe *heart | 49500 | 4 | 脚を守る当ての裏に処置台を折り込んだ。しゃがむとすぐ使える。 | 3x3 grid=4x3 spd=-5 rld=8 tier=4 dur=90 mat=comp cov=legs fx=med:23 kg=7.93
    rig_tk_wharf | 防波堤の替え胴着 | 替胴着 | kw_vest.3 #9a5141 #eed6ae *shield | 130000 | 5 | 首と腕を守る板の下で二つの掛け具が動き、銃の持ち替えを助ける。 | 3x3 grid=4x3 spd=-8 rld=5 tier=6 dur=97 mat=titan cov=arms,neck fx=swap:18 kg=11.64

    rig_tk_wood | 運材班の大腹箱 | 大腹箱 | kw_drawer.3 #55604d #d8aa5d *mount | 33400 | 3 | 焼き板の腹を棚にして荷を運ぶ。弾を取り出すには箱をずらす。 | 3x3 grid=5x3 spd=-7 rld=-5 tier=3 dur=68 mat=ceramic cov=belly fx=carry:4 kg=7.4
    rig_tk_cleat | 港番の早替え胴 | 早替胴 | kw_vest.3 #536065 #d58b67 *anchor | 54000 | 4 | 腕と腹に厚い鉄が入る。肩の留めが左右に開いて次の銃が出る。 | 3x3 grid=5x3 spd=-6 rld=6 tier=3 dur=98 mat=steel cov=arms,belly fx=swap:16 kg=8.25
    rig_tk_wedge | 山道隊の背当て袋 | 山道袋 | kw_pouch.3 #92996c #354d42 *mount | 89600 | 5 | 腹と脚の焼き板を背の棒でつないだ。荷は持てても足は遅くなる。 | 3x4 grid=5x3 spd=-11 rld=8 tier=6 dur=102 mat=ceramic cov=belly,legs fx=carry:5 kg=13.05

    rig_tk_wind | 活火口のえり箱 | 火口箱 | kw_drawer.2 #9d865f #794236 *flame | 59400 | 4 | 首から腹へ爆風を受け流す。箱が空でも、一人で抱えるのがやっとの重さだ。 | 3x4 grid=4x4 spd=-8 rld=4 tier=4 dur=85 mat=ceramic cov=belly,neck fx=blast:29 kg=9.5

    rig_tk_press | 救難所の仕切り服 | 仕切服 | kw_vest.2 #447a73 #e3d7a9 *heart | 118400 | 5 | 腕と腹に当てた厚い板で血を抑える。手当て具は押すだけで出る。 | 3x4 grid=6x3 spd=-9 rld=8 tier=5 dur=101 mat=comp cov=arms,belly fx=med:24,clot:27 kg=10.43
  `),
  ...table('backpack', `
    bp_tk_tag | 木札配りの横棚 | 木札棚 | kw_rack.0 #9d865f #794236 *key | 650 | 1 | 浅い一列の棚に木札を並べる。探す手と銃を替える手を分けられる。 | 2x1 grid=5x1 spd=0 fx=search:18,swap:14 kg=.29

    bp_tk_quick | 渡り場の片ひも筒 | 片ひも | kw_tube.0 #49637b #e8bd74 *arrow | 640 | 1 | 片側のひもを送ると長い物が背から前に滑る。銃の持ち替えに向く。 | 1x2 grid=2x3 spd=0 fx=swap:15 kg=.42
    bp_tk_moss | こけ張りの小袋 | こけ袋 | kw_tent.0 #607652 #dcc48f *leaf | 700 | 1 | 底に厚いこけを敷いた。荷の重みと中身の音を柔らかく受ける。 | 2x2 grid=3x2 spd=-1 load=-9 fx=quiet:14 kg=.68

    bp_tk_carton | 仕出し屋の重ね箱 | 仕出箱 | kw_case.0 #b57b45 #3f5359 *gear | 940 | 1 | 箱を重ねて腰に荷を分ける。一番下に置いた薬は出しづらい。 | 2x2 grid=4x2 spd=0 load=-10 fx=med:-15 kg=.6
    bp_tk_beam | 水平器の背負い箱 | 水平箱 | kw_case.1 #385d55 #cf9260 *bars | 1000 | 1 | 背にぴたりと付く箱だ。ひもをつかんで狙いを落ち着かせる。 | 2x2 grid=4x2 spd=-1 fx=aim:6 kg=.71
    bp_tk_whistle | 汽笛番の空鳴り筒 | 空鳴筒 | kw_tube.1 #5e7684 #91bbae *note | 1030 | 1 | 中で遠音がよく響く。横幅がないので太い物には向かない。 | 2x3 grid=2x4 spd=-1 fx=hear:10 kg=.81

    bp_tk_filter | 水番のこし袋 | こし袋 | kw_tent.1 #668d9c #e5dfbe *drop | 1630 | 1 | 水と霧をこす布が一枚ずつある。肩を巻く太いひもで銃を替えにくい。 | 2x2 grid=3x3 spd=-1 load=-5 fx=thirst:20,fog:18,swap:-14 kg=.94
    bp_tk_spar | 小屋組の荷板 | 荷板 | kw_rack.1 #6c5147 #dab16e *tri | 1460 | 1 | 小さな板に長い足を付け、腰の下まで荷を預けられるようにした。 | 2x3 grid=3x3 spd=-2 fx=carry:4 kg=1.1

    bp_tk_rod | 測り役の走り筒 | 走り筒 | kw_tube.2 #55604d #d8aa5d *tower | 1750 | 1 | 走ってもかかとに触れない細い筒だ。上の端が狙いの邪魔をする。 | 1x4 grid=2x5 spd=0 load=-6 fx=run:2,aim:-6 kg=1.02
    bp_tk_hook | 橋番のひじ受け板 | ひじ板 | kw_rack.3 #536065 #d58b67 *anchor | 2350 | 2 | 軽い板の横から狙いを支える小さな台が出る。横に長いだけで、荷は二段しか積めない。 | 2x3 grid=5x2 spd=0 load=-15 fx=aim:7 kg=1.05
    bp_tk_swab | 薬工房の取り分け箱 | 分け箱 | kw_case.2 #447a73 #e3d7a9 *heart | 1880 | 1 | 一目で薬を選べて処置が早い。細い負いひもで傷が開きやすい。 | 2x3 grid=5x2 spd=-1 fx=search:14,med:17,clot:-15 kg=1.18

    bp_tk_well | 外回りの手当て箱 | 手当箱 | kw_case.3 #b4c5ba #355368 *heart | 2750 | 2 | 背負ったまま下の口から包帯を引き出せる。薬以外の場所は狭い。 | 2x3 grid=4x3 spd=-1 fx=med:20 kg=1.23
    bp_tk_pump | 息継ぎ場の空気袋 | 空気袋 | kw_tent.2 #335965 #cea37c *ring | 1770 | 1 | 背の袋が押されるたびに息が入る。空気の音が耳に残る。 | 2x3 grid=4x3 spd=-2 fx=stam:12,hear:-10 kg=1.49
    bp_tk_dune | 砂丘越えの二重袋 | 砂丘袋 | kw_tent.3 #9d865f #794236 *mount | 3600 | 2 | 荷を二枚の布でくるみ、音を消しながら重みを両肩に分ける。 | 2x3 grid=6x2 spd=-1 load=-16 fx=quiet:17 kg=1.5
    bp_tk_coil | 巻き網の投げ台 | 投げ台 | kw_rack.2 #9a5141 #eed6ae *fish | 2000 | 1 | 巻いた網を背中から押し出す台だ。投げ腕がよく伸びる代わりに重い。 | 2x3 grid=3x4 spd=-4 fx=toss:16 kg=1.55
    bp_tk_quill | 綿打ちの傷当て筒 | 傷当筒 | kw_tube.3 #9eaaae #665030 *heart | 3100 | 2 | 柔らかい綿を内側に詰めた。荷が鳴らず、傷も押さえられる。 | 2x3 grid=3x4 spd=-2 fx=clot:22,quiet:15 kg=1.86

    bp_tk_rope | 漁具番の投げ筒 | 投げ筒 | kw_tube.1 #b57b45 #3f5359 *anchor | 3500 | 2 | 背の高い筒の脇で投げ腕を押す。輪が鳴るのでしのび歩きには向かない。 | 2x4 grid=3x5 spd=-1 fx=toss:15,quiet:-9 kg=1.27
    bp_tk_fork | 二またの銃置き台 | 銃置台 | kw_rack.0 #8d663f #a8c2ba *gear | 4100 | 2 | 次の銃が脇からすぐ取れる。肩に二本の角が残り狙いはぶれる。 | 3x3 grid=5x3 spd=-1 load=-6 fx=swap:20,aim:-6 kg=1.71
    bp_tk_spring | 消火栓の水箱 | 水箱 | kw_case.2 #5e7684 #91bbae *drop | 4900 | 2 | 背中の水を飲める。二重の箱で爆風も減るが足が重い。 | 3x3 grid=5x3 spd=-3 fx=blast:29,thirst:17 kg=2.31

    bp_tk_hollow | 風見塔の中空台 | 中空台 | kw_rack.1 #335965 #cea37c *tower | 4350 | 2 | 胸の帯が緩く息が続く。揺れる背板のせいで狙いが定まらない。 | 2x3 grid=4x4 spd=-1 fx=stam:17,aim:-5 kg=1.15
    bp_tk_sound | 音取り台の背箱 | 音箱 | kw_case.0 #8d9f92 #613f43 *note | 4400 | 2 | 箱の上で二枚の板が音を拾う。足は動くが、保管には場所を取る。 | 3x3 grid=4x4 spd=0 fx=hear:8 kg=1.83
    bp_tk_pond | 根雪の水取り袋 | 水取袋 | kw_tent.0 #416e8c #e5ceab *snow | 4800 | 2 | 雪を挟むと内側にしずくが落ちる。幅広い帯が水の重みを受ける。 | 2x3 grid=4x4 spd=-3 load=-12 fx=thirst:17 kg=2.08

    bp_tk_index | 六つ口の帳面袋 | 帳面袋 | kw_tent.2 #795b6b #ecc170 *key | 5350 | 2 | 見出しを引くと袋の内側が開く。手を止めず探せるが腹が減るのも早い。 | 2x4 grid=6x3 spd=-2 fx=search:15,hunger:-15 kg=1.71
    bp_tk_ward | 巡回所の組み薬筒 | 薬組筒 | kw_tube.3 #447a73 #e3d7a9 *heart | 5850 | 2 | 六段の筒から手当て具を一組ずつ抜く。横に長い物は収まらない。 | 3x3 grid=3x6 spd=-1 fx=med:16 kg=2.14
    bp_tk_gate | 運河の荷受け枠 | 荷受枠 | kw_rack.3 #49637b #e8bd74 *wave | 4650 | 2 | 荷の重さを受ける輪が耳の横まで上がり、向こうの音が遠くなる。 | 3x3 grid=6x3 spd=-3 load=-17 fx=hear:-12 kg=2.4
    bp_tk_ridge | 石背負いの六段筒 | 六段筒 | kw_tube.2 #92996c #354d42 *mount | 5650 | 2 | 石を縦に積み、腰の下へ荷を流す。持てる重さが増しても足は遅い。 | 3x3 grid=3x6 spd=-4 fx=carry:4 kg=2.46

    bp_tk_sight | 橋台の射線箱 | 射線箱 | kw_case.1 #49637b #e8bd74 *arrow | 7900 | 3 | 肩の高さに張り出す箱で銃を支える。荷の重さも腰へ落ちる。 | 3x3 grid=5x4 spd=-1 load=-9 fx=aim:5 kg=2.21
    bp_tk_picnic | 遠足の糧食幕 | 糧食幕 | kw_tent.1 #92996c #354d42 *leaf | 9700 | 3 | たたんだ幕の端から干し飯を出せる。荷を軽く背負えるが幅がある。 | 2x4 grid=4x5 spd=-3 load=-18 fx=hunger:24 kg=2.6

    bp_tk_swift | 空便の足抜け背板 | 足抜板 | kw_rack.0 #b4c5ba #355368 *bird | 8600 | 3 | 長い荷を横に張って両脚を空ける。走るのは楽でも投げ腕が当たる。 | 3x3 grid=7x3 spd=0 fx=run:3,toss:-14 kg=1.74
    bp_tk_flight | 岩島の遠投筒 | 遠投筒 | kw_tube.0 #536065 #d58b67 *mount | 9700 | 3 | 背の棒が手の先まで倒れ、遠くへ投げられる。横には広がらない。 | 3x3 grid=3x7 spd=-2 load=-7 fx=toss:24 kg=2.22

    bp_tk_ridgeback | 筏組みの大荷台 | 筏荷台 | kw_rack.2 #8d663f #a8c2ba *anchor | 13700 | 3 | 太い横棒で荷を受け止める。幅は広くても脚は自由に使える。 | 3x3 grid=6x4 spd=-1 fx=carry:5 kg=2.63
    bp_tk_gatefold | 扉工の引き戸箱 | 引戸箱 | kw_case.3 #8d9f92 #613f43 *key | 12900 | 3 | 片側を滑らせるだけで銃が出る。二重の戸に荷の重みも逃がせる。 | 3x4 grid=4x6 spd=-2 load=-12 fx=swap:21 kg=2.82
    bp_tk_clinic | 横穴救護の大薬筒 | 大薬筒 | kw_tube.2 #385d55 #cf9260 *heart | 12800 | 3 | 手当ての順に筒をつないだ。片手で抜けるが、たたんでも長い。 | 3x4 grid=4x6 spd=-4 load=-17 fx=med:19 kg=3.12
    bp_tk_sand | 乾いた浜の帆袋 | 浜帆袋 | kw_tent.2 #9d865f #794236 *wave | 9400 | 3 | 二十四の区切りを帆布で包み、荷が動く音を消した。水を吸うと重い。 | 3x4 grid=6x4 spd=-4 fx=quiet:15 kg=3.23

    bp_tk_kite | 風車道の浮き台 | 浮き台 | kw_rack.1 #416e8c #e5ceab *bird | 9800 | 3 | 胸が開いて息が続く。背の荷が浮いて揺れるので中身を確かめにくい。 | 3x3 grid=5x5 spd=-2 load=-10 fx=stam:17,search:-16 kg=2.21
    bp_tk_runner | 横風抜きの遠征幕 | 横風幕 | kw_tent.0 #335965 #cea37c *arrow | 23100 | 4 | 肩の風穴で横風を受け流す。荷を詰めた後でも走り出しが軽い。 | 3x3 grid=5x5 spd=-1 load=-24 fx=run:4 kg=2.45
    bp_tk_gown | 救護幕の帯付き袋 | 救護幕 | kw_tent.3 #447a73 #e3d7a9 *heart | 11500 | 3 | 裂いた幕を何本も縫い付け、背負ったまま止血に使える。巻くと厚い。 | 3x3 grid=5x5 spd=-3 fx=clot:28 kg=2.98

    bp_tk_oak | 大木組みの守り台 | 守り台 | kw_rack.3 #9d865f #794236 *leaf | 17800 | 4 | 肩から腰にかけて木のばねが入る。荷の重さと打ち込みを受ける台だ。 | 3x4 grid=7x4 spd=-2 load=-13 fx=res:4 kg=2.73
    bp_tk_parts | 機関庫の開帳箱 | 開帳箱 | kw_case.2 #b57b45 #3f5359 *gear | 17100 | 3 | 幅いっぱいに開く棚が七列あり、道具をまとめて見渡せる。足取りは重い。 | 3x4 grid=7x4 spd=-5 load=-6 fx=search:22 kg=3.18
    bp_tk_break | 爆風よけの支柱筒 | 支柱筒 | kw_tube.1 #55604d #d8aa5d *shield | 12300 | 3 | 筒の中にもう一本の筒を通し、衝撃を外へ逃がす。背を越す高さがある。 | 3x4 grid=4x7 spd=-7 fx=blast:25 kg=3.68

    bp_tk_shadow | 夕凪の内巻き袋 | 凪袋 | kw_tent.1 #385d55 #cf9260 *moon | 21800 | 4 | 荷を内側へ巻き込んで音を消す。銃を替えるには巻きを緩める。 | 3x4 grid=6x5 spd=-4 load=-23 fx=quiet:18,swap:-12 kg=3.21
    bp_tk_echo | 検潮台の共鳴箱 | 共鳴箱 | kw_case.0 #668d9c #e5dfbe *note | 25600 | 4 | 箱の端を耳に当てると遠い音が鳴る。探り窓も付くが、仕切りが重い。 | 3x4 grid=5x6 spd=-4 load=-15 fx=hear:12,search:15 kg=3.59

    bp_tk_throw | 舷外送りの横積み台 | 横積台 | kw_rack.0 #9a5141 #eed6ae *ship | 24900 | 4 | 長い荷を横一列に通せる。投げ手に当たる側だけ端が下がる。 | 3x4 grid=8x4 spd=-1 load=-8 fx=toss:20 kg=2.84
    bp_tk_welltop | 高水槽の給水筒 | 給水筒 | kw_tube.3 #5e7684 #91bbae *drop | 27100 | 4 | 水を細く流す管を肩に渡した。腰で支えても上が重く、背を曲げにくい。 | 3x4 grid=4x8 spd=-3 load=-22 fx=thirst:22 kg=3.12

    bp_tk_leaf | つづら道の受け幕 | 受け幕 | kw_tent.2 #607652 #dcc48f *shield | 52600 | 5 | 厚い幕が衝撃を吸う。荷を軽くする帯を引くと傷も締まる。 | 3x4 grid=6x6 spd=-2 load=-28 fx=res:4,clot:25 kg=3.87
    bp_tk_peak | 星見台の据え箱 | 据え箱 | kw_case.1 #49637b #e8bd74 *star | 23500 | 4 | 背から伸ばす脚と固い天板がある。狙いを置くには楽で、運ぶには重い。 | 4x4 grid=6x6 spd=-5 load=-10 fx=aim:8 kg=4.05

    bp_tk_whale | 大波止の鉄かご | 鉄かご | kw_rack.1 #6c5147 #dab16e *anchor | 33100 | 4 | 広い鉄の背が荷と爆風を受ける。風が抜ける音で、まわりの足音を聞き逃しやすい。 | 4x4 grid=8x5 spd=-7 fx=carry:6,blast:25,hear:-14 kg=4.48
    bp_tk_bell | 救命船の温め筒 | 温め筒 | kw_tube.0 #447a73 #e3d7a9 *heart | 52600 | 5 | 保温の筒に包んだ布で傷を休め、手当ても早く済む。背が高く場所を取る。 | 4x4 grid=5x8 spd=-3 load=-22 fx=reg:2,med:16 kg=4.57

    bp_tk_wind | 山越しの通い天幕 | 通い幕 | kw_tent.3 #92996c #354d42 *mount | 65700 | 5 | 荷を上からつって軽くする二重の幕だ。息が続いて走りやすいが布だけで重い。 | 4x4 grid=7x6 spd=-5 load=-31 fx=stam:18,run:3 kg=4.97

    bp_tk_shore | 岸渡しの八列箱 | 八列箱 | kw_case.3 #c69f57 #435a48 *ship | 73200 | 5 | 荷の重みを分ける板に銃の通り道を刻んだ。持ち替えは楽だが背中を覆い切る。 | 4x4 grid=8x6 spd=-6 load=-14 fx=swap:20,carry:5 kg=5.31
  `),
];
