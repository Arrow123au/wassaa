// 霧が晴れる日 — お守り：ポケットかセーフポーチに入れておくと、いちばん強いひとつだけが効く
// Each gives a little and mostly takes a little (js/raid/body.js FX_NAMES); charmOf() in js/game/itemutil.js says which one works.
import { table } from './row.js';

export default [
  ...table('charm', `
    dc_tag1 | 三番桟橋の荷札 | 荷札 | dc_tag #a9b1ae #434b4d *wave | 720 | 1 | どの荷に付いていたのか、もう誰も覚えていない。 | fx=carry:3,search:-6 kg=0.04
    dc_tag2 | 宿の部屋札「鯨の間」 | 部屋札 | dc_tag.1 #8a6240 #c69a3f *key | 330 | 1 | 返しそびれた札。鍵のほうは海に落とした。 | fx=pry:9,thirst:-8 kg=0.04
    dc_tag3 | 乗船番号四百七 | 四〇七 | dc_tag #b0683f #e4d8b8 *ship | 4800 | 3 | 最後の便に乗らなかった人の番号。だから運がいい。 | fx=first:23,run:-2 kg=0.04
    dc_tag4 | 立入禁止の小札 | 禁止札 | dc_tag.1 #434b4d #d9b64c *bolt | 31500 | 4 | 禁じられた扉ほど、なぜか早く開く。 | fx=pry:27,swap:12,quiet:-11 kg=0.04
    dc_tag5 | 一等乗務員の胸章 | 胸章 | dc_tag #c69a3f #7c2f28 *star4 | 18500 | 4 | 胸に付けると背筋が伸び、足もとがおろそかになる。 | fx=aim:8,hear:9,run:-3 kg=0.04
    dc_plate1 | 名前のない認識票 | 無名票 | dc_plate #a9b1ae #31456b *wave | 1450 | 1 | 名前の所だけ、きれいに磨き減っている。 | fx=res:3,toss:-10 kg=0.04
    dc_plate2 | 救護係の色分け票 | 救護票 | dc_plate #4f7a57 #e4d8b8 *heart | 2300 | 2 | 色は軽傷の緑。できればずっと緑でいたい。 | fx=clot:18,toss:-5 kg=0.04
    dc_plate3 | 二人分の認識票 | 二人票 | dc_plate.1 #a9b1ae #434b4d *heart | 10500 | 3 | 一枚は自分の物ではない。返す相手を探している。 | fx=grit:20,med:10,search:-9 kg=0.04
    dc_plate4 | 撃ち抜かれた認識票 | 穴票 | dc_plate #b0683f #2c3236 *skull | 26500 | 4 | 穴は一つ。持ち主はぴんぴんしている。 | fx=first:40,plate:15,aim:-7 kg=0.04
    dc_plate5 | 隊長と副長の札 | 隊長札 | dc_plate.1 #434b4d #a8452f *shield | 55000 | 5 | 離れると二人とも負けた。一緒に下げておくこと。 | fx=plate:35,res:4,stam:-28 kg=0.04
    dc_board1 | 漁協の木札 | 漁協札 | dc_board #8a6240 #e4d8b8 *fish | 670 | 1 | 市場に入れる札。魚の匂いで猫が寄る。 | fx=hunger:7,quiet:-4 kg=0.04
    dc_board2 | 山小屋の宿札 | 山宿札 | dc_board.1 #8a6240 #434b4d *mount | 2050 | 2 | 泊まった夜の数だけ焼き印がある。 | fx=stam:11,hear:-5 kg=0.04
    dc_board3 | 晴れ待ちの木札 | 晴れ札 | dc_board.1 #d9cfb4 #a8452f *sun | 2400 | 2 | 裏に「明日」とだけ書いてある。 | fx=sight:6,thirst:-5 kg=0.04
    dc_board4 | 時計塔の通行札 | 通行札 | dc_board #434b4d #c69a3f *gear | 12100 | 3 | 塔番に見せると、黙って脇の階段を指す。 | fx=way:47,quiet:9,carry:-3 kg=0.04
    dc_board5 | 火の用心の拍子札 | 火用心 | dc_board #5f4433 #c77a35 *flame | 20500 | 4 | 二枚で一組。鳴らすと皆が足もとを確かめた。 | fx=blast:29,clot:19,hear:-10 kg=0.04
    dc_letter1 | 恋文の切れ端 | 恋文 | dc_letter #b87a84 #31456b *bird | 380 | 1 | 「霧が」の後が破れている。 | fx=stam:7,still:-5 kg=0.01
    dc_letter2 | ほどけない結び文 | 結び文 | dc_letter #e4d8b8 #a8452f *moon | 4600 | 3 | 中身はまだ読んでいない。読むと帰れない気がする。 | fx=res:4,still:7,learn:-4 kg=0.01
    dc_letter3 | 出せなかった手紙 | 未投函 | dc_letter.1 #e4d8b8 #a8452f *heart | 12500 | 3 | 切手は貼ってある。帰ったら出す、と決めた。 | fx=grit:17,run:3,aim:-4 kg=0.01
    dc_letter4 | 船長あての封書 | 船長宛 | dc_letter.1 #7fa3b8 #31456b *anchor | 14000 | 4 | 「沈んでから開けること」と表書きがある。 | fx=res:4,way:45,swap:-17 kg=0.01
    dc_letter5 | 黒封筒の招待状 | 黒封筒 | dc_letter.1 #2c3236 #c69a3f *crown | 105000 | 5 | 日付は今日。場所は霧の一番濃い所。 | fx=purse:7,mist:30,hear:-18 kg=0.01
    dc_beads1 | 桃の木の数玉 | 桃数玉 | dc_beads.1 #8a6240 #434b4d | 1100 | 1 | 迷ったら一つずつ数える。八つで落ち着く。 | fx=still:8,search:-7 kg=0.04
    dc_beads2 | 浜硝子の腕輪 | 浜硝子 | dc_beads #4f8a96 #e4d8b8 | 1700 | 2 | 波で角の取れた硝子だけを通した。 | fx=clot:14,run:-2 kg=0.04
    dc_beads3 | 翡翠まがいの腕輪 | まがい | dc_beads.1 #6fa088 #d9cfb4 | 3900 | 2 | 本物だと言って売られた。本物より丈夫だった。 | fx=plate:14,purse:2,carry:-2 kg=0.04
    dc_beads4 | 豆の数え輪 | 豆数え | dc_beads #4f7a57 #e4d8b8 | 3500 | 2 | 一粒ずつ減らして日を数えた。残りは九つ。 | fx=hunger:11,res:4,carry:-3 kg=0.04
    dc_beads5 | 朱と金の組玉 | 朱金玉 | dc_beads #a8452f #c69a3f | 8800 | 3 | 祭りの夜に切れて、暗い中で拾い集めた。 | fx=search:12,purse:3,hear:-8 kg=0.04
    dc_beads6 | 黒玉の数え輪 | 黒玉輪 | dc_beads #2c3236 #7fa3b8 | 35000 | 4 | 一つは撃った数。もう一つは撃たなかった数。 | fx=aim:12,still:8,stam:-16 kg=0.04
    dc_bead1 | 青い帯のとんぼ玉 | 青帯玉 | dc_bead #3f6288 #e4d8b8 | 310 | 1 | のぞくと、向こうが少しだけ晴れて見える。 | fx=sight:3,clot:-13 kg=0.04
    dc_bead2 | 夕焼けのとんぼ玉 | 夕焼玉 | dc_bead #a8452f #d9b64c | 5400 | 3 | 日が沈むと色が濃くなる。気のせいらしい。 | fx=hunger:15,thirst:9,hear:-9 kg=0.04
    dc_bead3 | 八つ目のとんぼ玉 | 八つ目玉 | dc_bead.1 #3f7f7a #d9b64c | 10900 | 3 | どこから見ても目が合う。見張りを任せている。 | fx=hear:9,sight:5,quiet:-7 kg=0.04
    dc_bead4 | 星見のとんぼ玉 | 星見玉 | dc_bead.1 #31456b #e4d8b8 | 14600 | 4 | 雲の上の星の並びを写したという。 | fx=sight:7,way:37,swap:-18 kg=0.04
    dc_bead5 | 火の残る黒玉 | 残り火玉 | dc_bead #2c3236 #a8452f | 74000 | 5 | 芯に赤い筋がある。窯から出して百年、まだ消えない。 | fx=grit:28,run:5,thirst:-24 kg=0.04
    dc_bell1 | 迷子の鈴 | 迷子鈴 | dc_bell #c69a3f #a8452f | 1800 | 1 | 鳴らして歩けば必ず誰かに見つかる。良くも悪くも。 | fx=way:36,quiet:-4 kg=0.06
    dc_bell2 | 牧場帰りの双つ鈴 | 牧場鈴 | dc_bell.1 #c69a3f #4f7a57 | 1050 | 1 | 牛はもういない。草の匂いだけ残っている。 | fx=hunger:11,sight:-3 kg=0.06
    dc_bell3 | 夫婦の小鈴 | 夫婦鈴 | dc_bell.1 #b0683f #8a6240 | 3200 | 2 | 片方が鳴ると、もう片方も少しだけ鳴る。 | fx=hear:7,metal:13,aim:-3 kg=0.06
    dc_bell4 | 舌を抜いた鈴 | 無舌鈴 | dc_bell #a9b1ae #7fa3b8 | 13500 | 4 | 振っても鳴らない。持つ者の足音も鳴らない。 | fx=quiet:16,hear:-12 kg=0.06
    dc_bell5 | 夜だけ鳴る鈴 | 夜鳴鈴 | dc_bell #434b4d #c69a3f | 19200 | 4 | 人が息をひそめると鳴る。つまり、誰かいる。 | fx=hear:13,search:11,run:-4 kg=0.06
    dc_bell6 | 一度きりの鈴 | 一度鈴 | dc_bell #6fa088 #c69a3f | 23000 | 4 | 鳴ったのは一度だけ。その一度で皆が振り向いて助かった。 | fx=first:40,hear:9,stam:-16 kg=0.06
    dc_chime1 | 船の時鐘 | 時鐘 | dc_chime #c69a3f #8a6240 | 2200 | 2 | 半時間ごとに一つ増え、八つで交代。体が時間を覚える。 | fx=stam:14,quiet:-8 kg=0.18
    dc_chime2 | 教室の手鐘 | 手鐘 | dc_chime #a9b1ae #31456b | 1900 | 2 | 鳴ると誰もが席につく。大人でもそうだ。 | fx=learn:4,toss:-8 kg=0.18
    dc_chime3 | ひび割れた半鐘 | 半鐘 | dc_chime.1 #b0683f #434b4d | 6600 | 3 | 低い音しか出ない。火の回りが早い日にだけ鳴った。 | fx=blast:21,run:2,hear:-6 kg=0.18
    dc_chime4 | 出航三分前の鐘 | 三分前 | dc_chime.1 #c69a3f #a8452f | 15300 | 4 | この音を聞いて走らなかった者はいない。 | fx=run:5,stam:11,still:-11 kg=0.18
    dc_chime5 | 沈んだ船の鐘 | 沈船鐘 | dc_chime #434b4d #e4d8b8 | 64500 | 5 | 嵐の前に一度だけ、水の底の音で鳴る。 | fx=rain:40,res:4,swap:-15 kg=0.18
    dc_wind1 | 金魚の風鈴 | 金魚鈴 | dc_wind #7fa3b8 #a8452f *fish | 1000 | 1 | 風が止まると霧が来る。鳴っているうちに歩く。 | fx=rain:18,blast:-11 kg=0.04
    dc_wind2 | 軒先のびいどろ鈴 | 軒先鈴 | dc_wind.1 #4f7a57 #e4d8b8 | 1200 | 1 | 家はなくなったが、鈴は割れずに落ちていた。 | fx=plate:14,jam:-17 kg=0.04
    dc_wind3 | 水玉の風鈴 | 水玉鈴 | dc_wind.1 #31456b #d9b64c | 4400 | 2 | 雨粒の模様。雨の日によく鳴る。 | fx=rain:23,stam:7,hear:-4 kg=0.04
    dc_wind4 | 鉄の風鈴 | 鉄風鈴 | dc_wind #434b4d #c69a3f *moon | 7800 | 3 | 重くて滅多に鳴らない。鳴った日は遠くまで響く。 | fx=metal:25,rain:16,toss:-9 kg=0.04
    dc_whistle1 | 主審の笛 | 主審笛 | dc_whistle #a8452f #a9b1ae | 2000 | 2 | 吹けば両方が止まる。止まらない相手もいる。 | fx=swap:9,stam:-5 kg=0.04
    dc_whistle2 | 竹の呼子 | 呼子 | dc_whistle.1 #8a6240 #e4d8b8 | 2400 | 2 | 鳥の声に似せてある。鳥は来なかった。 | fx=hear:9,hunger:-5 kg=0.04
    dc_whistle3 | 救命具に付いていた笛 | 救命笛 | dc_whistle #a9b1ae #3f6288 | 5200 | 2 | 吹いた跡がない。使わずに済んだ、いい笛だ。 | fx=res:4,first:22,carry:-2 kg=0.04
    dc_whistle4 | 港湾警備の号笛 | 警備笛 | dc_whistle #434b4d #c69a3f | 12300 | 3 | 短く二回で「下がれ」。体が先に動く。 | fx=run:4,first:20,aim:-4 kg=0.04
    dc_whistle5 | 骨の細笛 | 骨細笛 | dc_whistle.1 #d9cfb4 #434b4d | 15500 | 4 | 音は出ない。犬と、霧の中の何かだけが振り向く。 | fx=hear:12,mist:19,quiet:-14 kg=0.04
    dc_shell1 | 帆立の殻守り | 帆立 | dc_shell #e4d8b8 #b87a84 | 790 | 1 | 潮干狩りで最初に見つけた一枚。 | fx=thirst:7,blast:-6 kg=0.04
    dc_shell2 | 牡蠣殻の根付 | 牡蠣殻 | dc_shell #7d8684 #8a6240 | 4500 | 2 | ざらざらした面を親指でなでる癖がつく。 | fx=still:9,clot:10,run:-1 kg=0.04
    dc_shell3 | 桜色の貝 | 桜貝 | dc_shell.1 #b87a84 #e4d8b8 | 12500 | 3 | 割れやすいから走らない。すると転ばない。 | fx=quiet:14,med:13,run:-3 kg=0.04
    dc_shell4 | 鍍金の貝 | 金貝 | dc_shell #c69a3f #434b4d | 10600 | 3 | 中身は鉛。重いぶん、落としてもすぐ気づく。 | fx=purse:4,search:8,carry:-3 kg=0.04
    dc_shell5 | 夜光貝のかけら | 夜光貝 | dc_shell.1 #31456b #7fa3b8 | 29500 | 4 | 暗い所でほのかに青い。道しるべには弱いが心強い。 | fx=sight:8,grit:17,quiet:-12 kg=0.04
    dc_conch1 | 耳に当てる巻貝 | 巻貝 | dc_conch #d9cfb4 #b87a84 | 430 | 1 | 波の音がする。たまに人の足音もする。 | fx=hear:5,swap:-8 kg=0.12
    dc_conch2 | 渦巻きのおうむ貝 | 渦貝 | dc_conch #4f8a96 #e4d8b8 | 7000 | 3 | 部屋が三十。小さな物の置き場所に迷わない。 | fx=search:10,carry:4,toss:-9 kg=0.12
    dc_conch3 | 塔の形の巻貝 | 塔貝 | dc_conch.1 #8a6240 #c69a3f | 9400 | 3 | 先の方へ先の方へと育った貝。高い所に強い。 | fx=metal:25,sight:4,thirst:-9 kg=0.12
    dc_conch4 | 法螺吹きの貝 | 法螺貝 | dc_conch.1 #b0683f #e4d8b8 | 17000 | 4 | 嘘を言うと鳴る、という嘘をつくための貝。 | fx=toss:15,blast:17,learn:-4 kg=0.12
    dc_conch5 | 黒潮の巻貝 | 黒潮貝 | dc_conch #2c3236 #6fa088 | 115000 | 5 | 潮の向きが変わる前に、中の音が先に変わる。 | fx=hear:18,fog:27,med:-24 kg=0.12
    dc_urchin1 | 花の模様のうに殻 | 花うに | dc_urchin #d9cfb4 #8a6240 | 450 | 1 | 棘はみな落ちて、模様だけが残った。 | fx=clot:13,search:-7 kg=0.04
    dc_urchin2 | 紫うにの殻 | 紫うに | dc_urchin.1 #6b5580 #e4d8b8 | 7100 | 3 | 棘の跡が点になっている。数えると眠くなる。 | fx=res:4,jam:27,swap:-9 kg=0.04
    dc_urchin3 | 海の銀貨 | 海銀貨 | dc_urchin #4f8a96 #c69a3f | 5800 | 3 | 浜では、なじみの店ならこれで一杯飲めた。 | fx=purse:3,thirst:11,stam:-12 kg=0.04
    dc_urchin4 | 棘の痕の守り | 棘守り | dc_urchin.1 #a8452f #d9b64c | 17300 | 4 | 刺された痕を丸く縫い取ったような殻。 | fx=plate:20,clot:18,run:-3 kg=0.04
    dc_star1 | 五つ腕のひとで | ひとで | dc_star #c77a35 #e4d8b8 | 370 | 1 | 腕をなくしても生えてくる。見習いたい。 | fx=clot:11,aim:-4 kg=0.04
    dc_star2 | 痩せた海星 | 痩せ星 | dc_star.1 #d9cfb4 #434b4d | 2400 | 2 | 食べられる所がない。だから長生きした。 | fx=hunger:14,carry:-2 kg=0.04
    dc_star3 | 夜の海星 | 夜海星 | dc_star #6b5580 #d9b64c | 11800 | 3 | 岩にしがみつく力だけは誰にも負けない。 | fx=still:11,metal:21,run:-3 kg=0.04
    dc_star4 | 船首の真鍮星 | 真鍮星 | dc_star.1 #c69a3f #31456b | 31000 | 4 | 星の見えない夜も、船首にはこの星があった。 | fx=way:70,fog:16,quiet:-15 kg=0.04
    dc_tooth1 | 鮫の歯 | 鮫歯 | dc_tooth #e4d8b8 #434b4d | 4500 | 3 | 一生に三千本生え替わるうちの一本。 | fx=jam:27,hunger:-11 kg=0.04
    dc_tooth2 | 化石の鮫歯 | 化石歯 | dc_tooth #7fa3b8 #8a6240 | 33000 | 4 | 石になっても、縁はまだ布を切る。 | fx=plate:24,jam:30,hear:-10 kg=0.04
    dc_tooth3 | 海獣の牙 | 海獣牙 | dc_tooth.1 #d9cfb4 #b0683f | 24000 | 4 | 牙の主は笑うような顔をしていたという。 | fx=toss:18,grit:15,search:-14 kg=0.04
    dc_tooth4 | 折れた黒い牙 | 黒牙 | dc_tooth.1 #434b4d #c69a3f | 90000 | 5 | 折ったのは誰か。折られたのは誰か。どちらも帰らない。 | fx=grit:28,aim:10,med:-20 kg=0.04
    dc_tooth5 | 金継ぎの鮫歯 | 金継ぎ歯 | dc_tooth #c69a3f #7c2f28 | 115000 | 5 | 折れた所を金でつないだ。前より強いと職人は言う。 | fx=plate:32,grit:25,aim:-12 kg=0.04
    dc_stone1 | 縞の入った浜石 | 縞石 | dc_stone.1 #4f8a96 #e4d8b8 | 880 | 1 | 縞が途切れず一周している石は縁起がいい。 | fx=first:20,thirst:-7 kg=0.16
    dc_stone2 | 穴あき石 | 穴石 | dc_stone #7d8684 #a8452f | 1750 | 2 | 穴からのぞくと、霧の中の人影が逆さに見える。 | fx=sight:4,carry:-3 kg=0.16
    dc_stone3 | 川底の黒石 | 黒石 | dc_stone #434b4d #7fa3b8 | 1800 | 2 | 握っていると手のひらの温度で少し軽くなる。 | fx=still:6,stam:-6 kg=0.16
    dc_stone4 | 地層の赤石 | 赤石 | dc_stone.1 #a8452f #d9cfb4 | 12100 | 3 | 一筋が千年。急いでも仕方がないと思えてくる。 | fx=res:4,still:9,swap:-9 kg=0.16
    dc_stone5 | 青い穴石 | 青穴石 | dc_stone #6fa088 #c69a3f | 31500 | 4 | 水に沈めると、穴から泡がひとつ必ず上がる。 | fx=fog:28,stam:12,blast:-22 kg=0.16
    dc_bottle1 | 浜の砂の小瓶 | 砂小瓶 | dc_bottle #4f8a96 #e4d8b8 | 1650 | 1 | 封鎖の前の浜。歩くたびにさらさら鳴る。 | fx=thirst:13,quiet:-6 kg=0.15
    dc_bottle2 | 二色砂の小瓶 | 二色瓶 | dc_bottle.1 #a8452f #d9b64c | 4100 | 2 | 振っても混ざらない。仲の悪い砂だ。 | fx=swap:13,search:8,hear:-6 kg=0.15
    dc_bottle3 | 鉄くずの小瓶 | 鉄小瓶 | dc_bottle #434b4d #a9b1ae | 7700 | 3 | 撃たれて出てきた破片を捨てずに入れている。 | fx=clot:21,plate:11,carry:-3 kg=0.15
    dc_bottle4 | 星砂の小瓶 | 星砂瓶 | dc_bottle #c69a3f #a8452f | 9400 | 3 | 一粒ずつが小さな星の形。数えた人はいない。 | fx=learn:5,search:10,run:-3 kg=0.15
    dc_bottle5 | 霧を詰めた小瓶 | 霧小瓶 | dc_bottle.1 #31456b #7fa3b8 | 38000 | 4 | ふたを開けると薄くなる。閉めると、また濃い。 | fx=mist:31,fog:19,sight:-6 kg=0.15
    dc_bottle6 | 燃え残りの灰瓶 | 灰小瓶 | dc_bottle.1 #2c3236 #c77a35 | 45500 | 5 | 帰れなかった家の灰。軽いのに、いちばん重い。 | fx=res:4,grit:30,carry:-9 kg=0.15
    dc_fish1 | 木彫りの鰹 | 木鰹 | dc_fish #8a6240 #a8452f | 760 | 1 | 削ればだしが出そうな艶をしている。 | fx=hunger:10,toss:-7 kg=0.04
    dc_fish2 | 子どもの彫った魚 | 子彫魚 | dc_fish #7fa3b8 #31456b | 4800 | 2 | ひれが一枚多い。よく泳ぐそうだ。 | fx=stam:13,thirst:11,still:-6 kg=0.04
    dc_fish3 | 縞鯛の彫り物 | 縞鯛 | dc_fish.1 #c77a35 #2c3236 | 13000 | 3 | 縞の数だけ荒波を越えた船に付いていた。 | fx=rain:26,run:3,carry:-3 kg=0.04
    dc_fish4 | 翡翠の鯉 | 翡翠鯉 | dc_fish #6fa088 #a8452f | 8200 | 3 | 滝を上る途中の姿。降りる姿は誰も彫らない。 | fx=stam:12,rain:20,sight:-4 kg=0.04
    dc_fish5 | 錫の飛魚 | 錫飛魚 | dc_fish.1 #a9b1ae #c69a3f | 22500 | 4 | 羽のようなひれ。船より先に跳んでいく。 | fx=run:4,toss:13,clot:-20 kg=0.04
    dc_fish6 | 底にいる魚 | 底魚 | dc_fish #2c3236 #c69a3f | 86500 | 5 | 目だけが金色。光の届かない所でもよく見える。 | fx=sight:11,mist:25,stam:-23 kg=0.04
    dc_bird1 | 岸辺の青い小鳥 | 青小鳥 | dc_bird #7fa3b8 #d9b64c | 500 | 1 | 木の小鳥。軽いので、付けているのを忘れる。 | fx=stam:9,toss:-7 kg=0.04
    dc_bird2 | 白い海鳥 | 白海鳥 | dc_bird #e4d8b8 #c77a35 | 4900 | 3 | 頭の上を回ったら、そちらが陸だ。 | fx=way:35,rain:16,hunger:-12 kg=0.04
    dc_bird3 | つばめ返しの守り | つばめ | dc_bird.1 #31456b #a8452f | 5100 | 3 | 同じ所へ必ず戻る鳥。持つ者も戻るという。 | fx=run:3,swap:9,plate:-12 kg=0.04
    dc_bird4 | 夜鷹の影 | 夜鷹 | dc_bird.1 #434b4d #c69a3f | 26000 | 4 | 羽音がしない鳥を黒い錫で写した。 | fx=quiet:14,sight:6,blast:-18 kg=0.04
    dc_bird5 | 火の粉鳥 | 火の粉鳥 | dc_bird #a8452f #c69a3f | 88500 | 5 | 燃える倉から飛び出したのを見た、と三人が言った。 | fx=blast:36,run:5,fog:-25 kg=0.04
    dc_cat1 | 片目の番猫 | 番猫 | dc_cat #7d8684 #a8452f | 1550 | 2 | 開いている方の目は、いつも戸口を見ている。 | fx=hear:6,stam:-10 kg=0.04
    dc_cat2 | 居眠り三毛 | 居眠り | dc_cat.1 #e4d8b8 #c77a35 | 5000 | 2 | 寝ているようで、缶を開ける音は聞き逃さない。 | fx=hunger:13,hear:7,run:-2 kg=0.04
    dc_cat3 | 魚屋の看板猫 | 看板猫 | dc_cat #c77a35 #e4d8b8 | 2000 | 2 | この猫がいる店の釣り銭は、なぜか多い。 | fx=purse:3,still:-6 kg=0.04
    dc_cat4 | 錫のしっぽなし猫 | 尾なし猫 | dc_cat.1 #a9b1ae #7fa3b8 | 10400 | 3 | しっぽは踏まれる前に自分で外したらしい。 | fx=metal:23,quiet:10,res:-4 kg=0.04
    dc_cat5 | 夜回り黒猫 | 黒猫 | dc_cat #2c3236 #c69a3f | 59000 | 5 | 前を横切らせず、後ろを歩かせる。 | fx=quiet:19,search:17,hunger:-28 kg=0.04
    dc_hare1 | 月待ちの白兎 | 白兎 | dc_hare #e4d8b8 #b87a84 | 1600 | 2 | 耳だけで月の出を知る。 | fx=hear:6,blast:-15 kg=0.04
    dc_hare2 | 垂れ耳の兎 | 垂れ耳 | dc_hare.1 #5f4433 #e4d8b8 | 2500 | 2 | 聞きたくない音は耳を垂らしてやり過ごす。 | fx=first:26,res:3,hear:-7 kg=0.04
    dc_hare3 | 縫いぐるみの兎 | 布兎 | dc_hare.1 #b87a84 #d9cfb4 | 7800 | 3 | 片耳を縫い直した跡。誰かが大事にしていた。 | fx=med:16,grit:10,toss:-9 kg=0.04
    dc_hare4 | 跳ね足の黒兎 | 跳ね足 | dc_hare #434b4d #a8452f | 21500 | 4 | 跳ぶ前に一度、必ず沈む。 | fx=run:5,quiet:10,carry:-5 kg=0.04
    dc_frog1 | かえる守り | かえる | dc_frog #4f7a57 #d9b64c | 470 | 1 | 帰る、にかけた洒落。作った人も笑っていた。 | fx=way:23,sight:-3 kg=0.04
    dc_frog2 | 雨呼びの青がえる | 雨がえる | dc_frog #3f7f7a #e4d8b8 | 5100 | 3 | 鳴けば降る。降れば足音が消える。 | fx=rain:28,jam:-28 kg=0.04
    dc_frog3 | 土がえるの重し | 土がえる | dc_frog.1 #5f4433 #e4d8b8 | 8000 | 3 | 重くて跳ばない。だから流されない。 | fx=still:9,blast:15,stam:-9 kg=0.04
    dc_frog4 | 銭くわえの金がえる | 金がえる | dc_frog.1 #c69a3f #a8452f | 22000 | 4 | くわえた一枚は決して離さない。 | fx=purse:5,plate:15,run:-4 kg=0.04
    dc_turtle1 | 銭亀の根付 | 銭亀 | dc_turtle #4f7a57 #8a6240 | 2050 | 2 | 驚くとすぐ引っこむ。見習うべきだ。 | fx=plate:11,run:-1 kg=0.04
    dc_turtle2 | 渦の甲羅の亀 | 渦亀 | dc_turtle.1 #6fa088 #e4d8b8 | 13200 | 3 | 急がない者に道は長くない、と甲羅に彫ってある。 | fx=stam:17,hunger:12,swap:-10 kg=0.04
    dc_turtle3 | 銅の箱亀 | 箱亀 | dc_turtle.1 #b0683f #8a6240 | 6200 | 3 | ふたを閉じると継ぎ目が見えない。 | fx=first:29,res:4,sight:-5 kg=0.04
    dc_turtle4 | 百年亀の金甲 | 金甲 | dc_turtle #2c3236 #c69a3f | 78000 | 5 | 甲に百本の筋。これを割った弾はまだない。 | fx=plate:32,first:36,run:-6 kg=0.04
    dc_tin1 | 錫の水夫人形 | 錫水夫 | dc_tin #a9b1ae #a8452f | 1350 | 1 | 背中に「右舷」と書いてある。左は知らない。 | fx=carry:4,aim:-4 kg=0.08
    dc_tin2 | 錫の煙突掃除人 | 錫掃除 | dc_tin #3f6288 #a9b1ae | 2600 | 2 | 握手すると幸運がうつるという。小さいので指先で。 | fx=metal:19,fog:11,hear:-7 kg=0.08
    dc_tin3 | 錫の渡し守 | 錫渡守 | dc_tin.1 #a9b1ae #c69a3f | 6000 | 3 | 竿は折れない。舟の方が先に沈む。 | fx=first:25,stam:9,swap:-9 kg=0.08
    dc_tin4 | 金ボタンの少年楽隊 | 楽隊 | dc_tin #c69a3f #31456b | 7200 | 3 | 太鼓をなくした子。代わりに胸を叩いて歩く。 | fx=run:4,grit:12,quiet:-11 kg=0.08
    dc_tin5 | 笠をかぶった番人 | 笠番人 | dc_tin.1 #434b4d #a8452f | 28000 | 4 | 誰の番をしているのか、聞いても黙っている。 | fx=hear:16,still:8,carry:-6 kg=0.08
    dc_doll1 | 晴れ乞いの布坊主 | 布坊主 | dc_doll #e4d8b8 #a8452f | 590 | 1 | 晴れたら鈴を付ける約束。まだ付いていない。 | fx=sight:4,rain:-14 kg=0.04
    dc_doll2 | 逆さ吊りの雨坊主 | 雨坊主 | dc_doll #7fa3b8 #e4d8b8 | 3300 | 2 | 雨がほしい者は逆さに吊る。頭に血がのぼる。 | fx=rain:17,fog:11,med:-7 kg=0.04
    dc_doll3 | 針山のおばあさん | 針山婆 | dc_doll.1 #b87a84 #8a6240 | 9100 | 3 | 笑った顔に針が四本。繕い物はなんでもできる。 | fx=clot:25,med:10,run:-3 kg=0.04
    dc_doll4 | 黒布の身代わり坊主 | 身代わり | dc_doll.1 #434b4d #e4d8b8 | 53500 | 5 | 夜のうちに、どこか一か所だけほつれている。 | fx=first:40,clot:25,plate:-28 kg=0.04
    dc_mask1 | 笑い面の根付 | 笑い面 | dc_mask #e4d8b8 #a8452f | 540 | 1 | 怒っている時ほどよく似合う。 | fx=res:4,still:-6 kg=0.04
    dc_mask2 | 泣き笑いの面 | 泣き笑い | dc_mask #a9b1ae #7fa3b8 | 2400 | 2 | 角度で顔が変わる。今日は笑っている。 | fx=res:4,stam:8,aim:-4 kg=0.04
    dc_mask3 | 赤鬼の小面 | 赤鬼 | dc_mask.1 #a8452f #c69a3f | 7000 | 3 | 腹を立てた顔のまま三百年。疲れを知らない。 | fx=grit:16,aim:5,hear:-7 kg=0.04
    dc_mask4 | 青鬼の小面 | 青鬼 | dc_mask.1 #3f6288 #d9cfb4 | 14200 | 3 | 赤いのより少し気が長い。 | fx=still:12,aim:5,stam:-8 kg=0.04
    dc_mask5 | 夜の笑い面 | 夜笑い | dc_mask #2c3236 #c69a3f | 48500 | 5 | 暗がりでは、笑っているのは面だけになる。 | fx=mist:38,res:4,learn:-9 kg=0.04
    dc_mask6 | 角の折れた白鬼 | 白鬼 | dc_mask.1 #e4d8b8 #31456b | 61500 | 5 | 折れた角は自分で埋めたという。 | fx=aim:15,res:4,blast:-34 kg=0.04
    dc_key1 | 雨戸の銅鍵 | 雨戸鍵 | dc_key #b0683f #7fa3b8 | 610 | 1 | 嵐の前に一度だけ使う鍵。 | fx=rain:16,search:-7 kg=0.04
    dc_key2 | 楽屋の鍵 | 楽屋鍵 | dc_key #c69a3f #8a6240 | 2050 | 2 | 回すと、まだ化粧の匂いがするそうだ。 | fx=pry:15,quiet:-6 kg=0.04
    dc_key3 | 合わない鍵 | 合わぬ鍵 | dc_key.1 #a9b1ae #6fa088 | 4100 | 2 | どの扉にも合わない。だから盗まれない。 | fx=purse:3,pry:13,toss:-7 kg=0.04
    dc_key4 | 牢の大鍵 | 牢の鍵 | dc_key.1 #434b4d #a8452f | 22500 | 4 | 開ける側で持つのと、中で持つのでは重さが違う。 | fx=pry:32,res:4,hear:-11 kg=0.04
    dc_key5 | 霧の門の鍵 | 霧門鍵 | dc_key #2c3236 #c69a3f | 74000 | 5 | 門はどこにもない。鍵の方が先に見つかった。 | fx=way:77,fog:21,still:-16 kg=0.04
    dc_lock1 | 日記帳の小錠 | 日記錠 | dc_lock #a9b1ae #a8452f *star4 | 540 | 1 | 鍵はなくした。だから自分でも読めない。 | fx=learn:3,stam:-8 kg=0.14
    dc_lock2 | 開いたままの錠 | 開き錠 | dc_lock.1 #434b4d #a9b1ae | 2650 | 2 | 閉め忘れではない。閉まらないのだ。 | fx=run:2,pry:13,plate:-9 kg=0.14
    dc_lock3 | 金庫屋の見本錠 | 見本錠 | dc_lock #c69a3f #434b4d *crown | 11200 | 3 | 壊し方を知る者だけが、壊れない物を作れる。 | fx=pry:19,plate:12,run:-2 kg=0.14
    dc_lock4 | 橋の欄干の錠 | 欄干錠 | dc_lock.1 #4f7a57 #c69a3f | 39500 | 4 | 二人で掛けて鍵を川へ投げた錠。一人で外しに来た。 | fx=grit:27,carry:5,hear:-9 kg=0.14
    dc_coin1 | 穴あき銅銭 | 銅銭 | dc_coin #b0683f #a8452f | 460 | 1 | ひもを通すための穴。幸運もそこから出入りする。 | fx=purse:2,plate:-9 kg=0.04
    dc_coin2 | 焼けた鉄銭 | 鉄銭 | dc_coin #434b4d #c69a3f | 4600 | 2 | 大火の翌朝、灰の中で百枚くっついていた。 | fx=blast:20,purse:2,still:-4 kg=0.04
    dc_coin3 | 緑青の古銭 | 緑青銭 | dc_coin #6fa088 #8a6240 | 3000 | 2 | 青く錆びた面を上にして置くと、霧が薄くなるという。 | fx=fog:15,purse:2,jam:-18 kg=0.04
    dc_coin4 | 船賃の銀玉 | 船賃 | dc_coin.1 #a9b1ae #31456b | 5800 | 3 | 向こう岸まで一枚。帰りの分は持っていない。 | fx=stam:11,purse:3,blast:-18 kg=0.04
    dc_coin5 | 裏も表の金貨 | 両表金 | dc_coin.1 #c69a3f #a8452f | 18300 | 4 | 賭けで負けない代わりに、誰も賭けてくれない。 | fx=purse:5,aim:7,learn:-6 kg=0.04
    dc_coins1 | 銭さしの五枚 | 銭さし | dc_coins #b0683f #a8452f | 910 | 1 | ご縁がありますように、と五枚。 | fx=learn:4,hear:-6 kg=0.05
    dc_coins2 | 両替屋の見せ銭 | 見せ銭 | dc_coins #a9b1ae #7fa3b8 | 11700 | 3 | 本物は上の一枚だけ。見せるだけなら足りる。 | fx=purse:4,run:3,plate:-13 kg=0.05
    dc_coins3 | 三連の小判守り | 三連小判 | dc_coins.1 #c69a3f #31456b | 18700 | 4 | 薄い金を三枚。見つけた物は手放せなくなる。 | fx=purse:5,search:11,quiet:-14 kg=0.05
    dc_gear1 | 玩具の歯車 | 玩具歯車 | dc_gear.1 #a9b1ae #a8452f | 1350 | 1 | ぜんまいの汽車から取れた。汽車は今も走るつもりだ。 | fx=swap:13,carry:-3 kg=0.1
    dc_gear2 | 止まった塔の歯車 | 塔歯車 | dc_gear #c69a3f #434b4d | 2900 | 2 | 一つ欠けて塔は止まった。その一つがこれだ。 | fx=jam:25,still:5,run:-2 kg=0.1
    dc_gear3 | 撃鉄の古歯車 | 古歯車 | dc_gear #434b4d #b0683f | 14400 | 3 | 回るたびに油がにじむ。手入れの神経が細かくなる。 | fx=jam:36,swap:12,hunger:-8 kg=0.1
    dc_gear4 | 逆に回る歯車 | 逆歯車 | dc_gear.1 #b0683f #6fa088 | 17400 | 4 | 時計に入れると一分ずつ若返る。気分だけは。 | fx=swap:19,med:14,sight:-7 kg=0.1
    dc_nut1 | 橋桁のナット | 橋ナット | dc_nut #434b4d #a8452f | 1550 | 1 | 一つ足りないまま、橋は四十年もった。 | fx=metal:16,thirst:-4 kg=0.12
    dc_nut2 | 配管工の銅ねじ | 銅ねじ | dc_nut.1 #b0683f #7fa3b8 | 870 | 1 | 水漏れを止めた数だけ溝が光っている。 | fx=thirst:11,search:-7 kg=0.12
    dc_nut3 | 曲がったねじ | 曲ねじ | dc_nut.1 #a9b1ae #d9b64c | 2600 | 2 | まっすぐ刺さらなかったねじ。それで船が助かった。 | fx=first:21,jam:18,aim:-5 kg=0.12
    dc_nut4 | 真鍮の六角守り | 真鍮六角 | dc_nut #c69a3f #2c3236 | 5500 | 3 | 工具いらずで締まる。引き金も同じように軽い。 | fx=jam:32,aim:4,toss:-11 kg=0.12
    dc_case1 | 最初に撃った薬莢 | 初薬莢 | dc_case #c69a3f #a8452f | 1900 | 2 | 外れた一発の殻。忘れないために持っている。 | fx=aim:6,swap:-10 kg=0.05
    dc_case2 | 空砲の殻 | 空砲殻 | dc_case #a9b1ae #31456b | 3300 | 2 | 音だけの一発。逃がしてやった相手がいる。 | fx=quiet:8,res:4,toss:-6 kg=0.05
    dc_case3 | 三つ並びの薬莢 | 三薬莢 | dc_case.1 #c69a3f #434b4d | 9800 | 3 | 三発とも当てた日の殻。次の日はみな外した。 | fx=swap:15,jam:20,stam:-8 kg=0.05
    dc_case4 | 猟師の数え殻 | 数え殻 | dc_case.1 #b0683f #e4d8b8 | 18000 | 4 | 撃つ前に一つ、撃ったら一つ、袋を移す。 | fx=aim:9,search:12,run:-4 kg=0.05
    dc_case5 | 不発の弾 | 不発弾 | dc_case #2c3236 #c69a3f | 69500 | 5 | 額に当てた銃が鳴らなかった。弾の方を持って帰った。 | fx=first:40,jam:40,hear:-13 kg=0.05
    dc_ring1 | 硝子玉の指輪 | 玉指輪 | dc_ring #a9b1ae #7fa3b8 | 410 | 1 | 縁日の景品。結婚の約束に使われた。 | fx=res:3,pry:-9 kg=0.04
    dc_ring2 | 夜会の黒い指輪 | 夜会輪 | dc_ring.1 #434b4d #a9b1ae *moon | 2400 | 2 | はめている手は、なぜか人に見られない。 | fx=mist:18,swap:-8 kg=0.04
    dc_ring3 | 船長の印章指輪 | 印章輪 | dc_ring.1 #c69a3f #434b4d *anchor | 13800 | 3 | 封蝋に押せば命令になる。今も少し偉くなる。 | fx=hear:11,carry:4,hunger:-10 kg=0.04
    dc_ring4 | 質流れの赤い指輪 | 赤指輪 | dc_ring #c69a3f #a8452f | 23500 | 4 | 受け出しに来ると言った人を、店は十年待った。 | fx=purse:5,grit:16,med:-16 kg=0.04
    dc_anchor1 | 小さな錨 | 小錨 | dc_anchor #434b4d #a8452f | 360 | 1 | 流されやすい人に持たせる習わしがある。 | fx=still:5,toss:-7 kg=0.14
    dc_anchor2 | 綱のからんだ錨 | からみ錨 | dc_anchor.1 #c69a3f #31456b | 8300 | 3 | ほどこうとした者は皆、途中であきらめた。 | fx=carry:5,grit:10,pry:-11 kg=0.14
    dc_anchor3 | 緑青をふいた錨 | 緑青錨 | dc_anchor #b0683f #e4d8b8 | 6600 | 3 | 海の底に二十年。塩には負けなかった。 | fx=hunger:14,thirst:11,search:-11 kg=0.14
    dc_anchor4 | 救助艇の錨章 | 錨章 | dc_anchor.1 #a9b1ae #a8452f | 36000 | 4 | 必ずみなで帰る艇の印。一人でも数えてくれる。 | fx=med:19,stam:15,quiet:-11 kg=0.14
    dc_knot1 | ほどけない蝶結び | 蝶結び | dc_knot #a8452f #e4d8b8 | 550 | 1 | 結んだ本人にもほどけない。 | fx=first:15,swap:-6 kg=0.02
    dc_knot2 | 紺と金の飾り結び | 紺金結び | dc_knot #31456b #c69a3f | 8900 | 3 | 嫁入り道具の箱を結んでいた紐。 | fx=plate:16,stam:11,search:-8 kg=0.02
    dc_knot3 | 二つ輪の結び守り | 二つ輪 | dc_knot.1 #a8452f #a9b1ae | 5000 | 3 | 片方が切れても、もう片方が残る。 | fx=grit:18,jam:-25 kg=0.02
    dc_knot4 | 船大工の継ぎ結び | 継ぎ結び | dc_knot.1 #6fa088 #8a6240 | 23000 | 4 | 引けば引くほど締まる。弱いのは結んだ人の方だ。 | fx=carry:7,plate:15,hear:-11 kg=0.02
    dc_fist1 | 投げ綱のこぶし玉 | こぶし玉 | dc_fist #e4d8b8 #31456b | 2150 | 2 | 舟から岸へ、最初に届く結び目。 | fx=toss:11,hear:-6 kg=0.12
    dc_fist2 | 赤帯のこぶし玉 | 赤帯玉 | dc_fist.1 #5f4433 #a8452f | 3500 | 2 | 重しに鉛玉が入っている。当たると痛い。 | fx=toss:11,blast:12,carry:-3 kg=0.12
    dc_fist3 | 曳船のこぶし玉 | 曳船玉 | dc_fist #434b4d #d9b64c | 5300 | 3 | 手のひらの油を吸って石のように固い。 | fx=toss:12,carry:3,quiet:-11 kg=0.12
    dc_fist4 | 最後の一投の玉 | 最後の玉 | dc_fist.1 #a9b1ae #7c2f28 | 28500 | 4 | 岸まであと二尋。これが届いて十二人が助かった。 | fx=toss:19,first:25,search:-14 kg=0.12
    dc_braid1 | 切れたら叶う組み紐 | 叶い紐 | dc_braid #a8452f #e4d8b8 | 1600 | 1 | 三年切れない。願いを忘れかけている。 | fx=stam:13,learn:-3 kg=0.02
    dc_braid2 | 草のつるの腕輪 | つる腕輪 | dc_braid.1 #4f7a57 #d9b64c | 1950 | 1 | 編んだばかりの匂いがする。もうじき枯れる。 | fx=med:13,still:-3 kg=0.02
    dc_braid3 | 漁師の藍組み紐 | 藍組紐 | dc_braid #31456b #7fa3b8 | 4400 | 2 | 濡れると締まり、乾くとゆるむ。 | fx=clot:20,rain:17,sight:-4 kg=0.02
    dc_braid4 | 勝ち組の金糸紐 | 金糸紐 | dc_braid #c69a3f #7c2f28 | 8100 | 3 | 勝った側が敗けた側に渡した紐。 | fx=aim:9,run:2,res:-5 kg=0.02
    dc_braid5 | 髪を編みこんだ紐 | 髪編紐 | dc_braid.1 #2c3236 #a8452f | 15100 | 4 | 誰の髪かは聞かないことにしている。 | fx=res:4,med:18,hunger:-16 kg=0.02
    dc_pouch1 | 朱色の守り袋 | 朱守り袋 | dc_pouch #a8452f #c69a3f *star4 | 990 | 1 | 中を見てはいけない。見た者は「米だった」と言う。 | fx=hunger:12,hear:-6 kg=0.04
    dc_pouch2 | 水難よけの袋 | 水難袋 | dc_pouch.1 #31456b #e4d8b8 *drop | 3100 | 2 | 濡れても中だけは乾いている。 | fx=rain:18,thirst:10,quiet:-8 kg=0.04
    dc_pouch3 | 忘れ物の守り袋 | 忘れ袋 | dc_pouch #2c3236 #7fa3b8 *moon | 1700 | 2 | 持ち主の名は縫い取られ、ほどかれている。 | fx=mist:12,learn:-3 kg=0.04
    dc_pouch4 | 看護師の縫った袋 | 縫い袋 | dc_pouch #4f7a57 #e4d8b8 *heart | 5900 | 3 | 返し縫いが細かい。傷口の縫い目と同じ手だ。 | fx=med:12,clot:15,aim:-5 kg=0.04
    dc_pouch5 | 出征の千人袋 | 千人袋 | dc_pouch.1 #7c2f28 #c69a3f *shield | 14300 | 4 | 千人が一針ずつ。一人だけ、糸の色が違う。 | fx=plate:20,grit:15,swap:-17 kg=0.04
    dc_button1 | 水夫服の金糸ボタン | 水夫釦 | dc_button #31456b #c69a3f | 310 | 1 | 取れかけたまま三つの海を越えた。 | fx=carry:2,blast:-11 kg=0.04
    dc_button2 | 祖父の上着のボタン | 祖父の釦 | dc_button #8a6240 #e4d8b8 | 4200 | 2 | 煙草と海の匂い。まだ少し残っている。 | fx=stam:14,res:3,sight:-3 kg=0.04
    dc_button3 | 片方だけの目玉釦 | 目玉釦 | dc_button.1 #a8452f #2c3236 | 6000 | 3 | 縫いぐるみの片目。夜は伏せて置く。 | fx=sight:6,search:8,stam:-12 kg=0.04
    dc_thimble1 | お針子の指ぬき | 指ぬき | dc_thimble #a9b1ae #a8452f | 340 | 1 | 針の跡が数えきれない。血は一度も出ていない。 | fx=plate:8,hunger:-8 kg=0.04
    dc_thimble2 | 赤い糸の糸巻き | 赤糸巻 | dc_thimble.1 #a8452f #8a6240 | 2850 | 2 | 迷路に入る前に端を結ぶ。昔からの知恵だ。 | fx=way:39,clot:10,toss:-8 kg=0.04
    dc_thimble3 | 縫合糸の糸巻き | 縫合糸巻 | dc_thimble.1 #2c3236 #8a6240 | 15500 | 4 | 残りは三針分。使わずに済むよう持っている。 | fx=clot:25,med:15,stam:-18 kg=0.04
    dc_thimble4 | 金の指ぬき | 金指ぬき | dc_thimble #c69a3f #6fa088 | 36000 | 4 | 一度だけ、弾を受けたへこみがある。 | fx=plate:22,purse:4,swap:-12 kg=0.04
    dc_top1 | 負けずごま | 負けず | dc_top #a8452f #e4d8b8 | 800 | 1 | 倒れる前に拾えば負けたことにならない。 | fx=still:7,hunger:-8 kg=0.07
    dc_top2 | 喧嘩ごま | 喧嘩ごま | dc_top.1 #8a6240 #a8452f | 3900 | 2 | 相手を弾いてから自分が止まる。 | fx=blast:18,grit:11,quiet:-7 kg=0.07
    dc_top3 | 鉄芯の大一番 | 大一番 | dc_top.1 #434b4d #c69a3f | 37500 | 4 | 三分四十秒。まだ誰も抜いていない。 | fx=still:14,aim:7,hunger:-14 kg=0.07
    dc_match1 | 一本残りのマッチ箱 | 残り一本 | dc_match #a8452f #d9b64c *flame | 640 | 1 | 最後の一本は使わない。だから寒くない。 | fx=res:4,search:-7 kg=0.04
    dc_match2 | 酒場「北風」の燐寸 | 北風燐寸 | dc_match #31456b #e4d8b8 *moon | 3600 | 2 | 裏に電話番号。店も電話ももうない。 | fx=learn:4,hunger:9,aim:-4 kg=0.04
    dc_match3 | 燃え尽きた三本軸 | 三本軸 | dc_match.1 #434b4d #c69a3f | 3900 | 2 | 最後まで指を離さなかった証拠。 | fx=grit:15,still:5,hunger:-7 kg=0.04
    dc_match4 | 擦り損ねの三本 | 三本擦り | dc_match.1 #7c2f28 #e4d8b8 | 11000 | 3 | 三度とも火が付かなかった。火薬庫の中だったのに。 | fx=blast:22,first:24,thirst:-10 kg=0.04
    dc_lamp1 | 豆行灯の根付 | 豆行灯 | dc_lamp #434b4d #d9b64c | 410 | 1 | 灯は入らない。見ると落ち着く形をしている。 | fx=sight:3,jam:-16 kg=0.04
    dc_lamp2 | 祭り提灯の根付 | 祭提灯 | dc_lamp.1 #e4d8b8 #a8452f | 3600 | 2 | 道に迷ったら人の多い方へ。昔はそれでよかった。 | fx=way:32,hunger:10,quiet:-7 kg=0.04
    dc_lamp3 | 船灯の根付 | 船灯 | dc_lamp #b0683f #c77a35 | 38500 | 4 | 赤は左、緑は右。これは真ん中の灯だ。 | fx=fog:29,way:41,still:-9 kg=0.04
    dc_lamp4 | 消えずの赤提灯 | 赤提灯 | dc_lamp.1 #7c2f28 #c69a3f | 30500 | 4 | 店じまいの後も灯っていたという噂の写し。 | fx=hunger:17,thirst:15,first:-24 kg=0.04
    dc_candle1 | 誕生日の残り蝋燭 | 残り蝋燭 | dc_candle #e4d8b8 #c69a3f | 1200 | 1 | 何歳の分かは聞かないこと。 | fx=stam:12,rain:-14 kg=0.04
    dc_candle2 | 停電の夜の蝋燭 | 停電蝋燭 | dc_candle.1 #a8452f #434b4d | 3100 | 2 | 家じゅうが一つの部屋に集まった夜の残り。 | fx=res:4,med:10,run:-2 kg=0.04
    dc_candle3 | 黒い蜜蝋 | 黒蜜蝋 | dc_candle #434b4d #a9b1ae | 9500 | 3 | 燃やしても明るくならない。影だけが濃くなる。 | fx=mist:20,quiet:10,sight:-5 kg=0.04
    dc_candle4 | 時を計る蝋燭 | 時蝋燭 | dc_candle.1 #6fa088 #c69a3f | 28500 | 4 | 一寸で一刻。急ぐ者には短く、待つ者には長い。 | fx=stam:18,still:11,run:-4 kg=0.04
    dc_compass1 | 北を向かない磁石 | ひねくれ | dc_compass #c69a3f #a8452f | 1800 | 2 | いつも少し左を指す。癖を知れば役に立つ。 | fx=way:30,aim:-4 kg=0.1
    dc_compass2 | 子ども探検隊の磁石 | 探検磁石 | dc_compass #a9b1ae #31456b | 1800 | 2 | 裏に隊員四人の名。隊長は四人だった。 | fx=way:38,run:-3 kg=0.1
    dc_compass3 | 地下鉄工の方位盤 | 工夫方位 | dc_compass.1 #434b4d #a8452f | 42000 | 4 | 鉄に囲まれても狂わない、と刻んである。 | fx=way:70,metal:25,hear:-9 kg=0.1
    dc_compass4 | 帰り道だけを指す針 | 帰り針 | dc_compass.1 #c69a3f #6fa088 | 105000 | 5 | 行きは黙っている。帰ると決めた時だけ震える。 | fx=way:80,run:5,search:-19 kg=0.1
    dc_compass5 | 晴れの海図の羅針 | 晴れ羅針 | dc_compass #6fa088 #c69a3f *sun | 445000 | 6 | 霧の下の海図を覚えている針。揺れずに岸を指す。 | fx=way:74,fog:25,sight:8 kg=0.1
    dc_clock1 | 割れ硝子の懐中時計 | 割れ時計 | dc_clock.1 #434b4d #e4d8b8 | 1400 | 1 | 弾は時計で止まった。時計も止まった。 | fx=first:25,jam:-17 kg=0.12
    dc_clock2 | 針のない時計 | 針なし | dc_clock #a9b1ae #3f6288 | 2950 | 2 | 今が何時かで困ることは、もうない。 | fx=quiet:9,still:6,swap:-9 kg=0.12
    dc_clock3 | 止まった十時八分 | 十時八分 | dc_clock.1 #c69a3f #434b4d | 9800 | 3 | あの日の汽笛の時刻で止まっている。 | fx=first:27,hear:8,hunger:-10 kg=0.12
    dc_clock4 | 砂時計役の古時計 | 砂役時計 | dc_clock #b0683f #e4d8b8 | 39500 | 4 | 振るとさらさら鳴る。中に砂が入っているらしい。 | fx=swap:24,jam:33,carry:-5 kg=0.12
    dc_clock5 | 一秒多い時計 | 一秒時計 | dc_clock #2c3236 #c69a3f | 125000 | 5 | 一周に六十一秒ある。余った一秒は持ち主のものだ。 | fx=swap:30,still:15,thirst:-27 kg=0.12
    dc_clock6 | 止まらない夜明け時計 | 夜明け | dc_clock #e4d8b8 #c69a3f *star4 | 425000 | 6 | 霧が出た朝から一度も止まらない。巻いた者もいない。 | fx=run:6,grit:19,first:40 kg=0.12
    dc_dice1 | 丸くすり減った賽 | 丸賽 | dc_dice #e4d8b8 #434b4d | 1400 | 1 | 転がると止まらない。勝負がつかないので平和だ。 | fx=learn:4,swap:-8 kg=0.04
    dc_dice2 | 船底の博打賽 | 博打賽 | dc_dice.1 #e4d8b8 #a8452f | 3500 | 2 | 揺れる船で振る賽は、誰も恨めない。 | fx=purse:2,toss:9,still:-4 kg=0.04
    dc_dice3 | 五しか出ない賽 | 五の賽 | dc_dice #7c2f28 #e4d8b8 | 5500 | 3 | 場を追い出された男の、ただ一つの財産。 | fx=purse:3,jam:22,res:-5 kg=0.04
    dc_dice4 | 黒い双子の賽 | 双子賽 | dc_dice.1 #2c3236 #c69a3f | 25500 | 4 | 出た目の合計は必ず同じ。足し算が苦手な人向け。 | fx=search:15,swap:13,clot:-17 kg=0.04
    dc_dice5 | 七の目がある賽 | 七の賽 | dc_dice #6fa088 #c69a3f | 94000 | 5 | どこに彫られているのか、振った者にしか見えない。 | fx=purse:6,search:15,first:-34 kg=0.04
    dc_feather1 | からすの風切羽 | からす羽 | dc_feather #434b4d #7fa3b8 | 1750 | 1 | 光る物の上に落ちていた。 | fx=search:10,fog:-7 kg=0.01
    dc_feather2 | かもめの白羽根 | かもめ羽 | dc_feather #e4d8b8 #a9b1ae | 5200 | 2 | 南へ行く船に一緒に乗ってきた。 | fx=run:3,fog:13,plate:-7 kg=0.01
    dc_feather3 | 翡翠の一枚羽 | 翡翠羽 | dc_feather #6fa088 #c69a3f | 5400 | 2 | 水面すれすれを飛ぶ鳥の、落とし物。 | fx=sight:6,rain:18,carry:-2 kg=0.01
    dc_feather4 | 赤い尾羽根の束 | 赤尾羽 | dc_feather.1 #a8452f #434b4d | 6900 | 3 | 追われる鳥ほど派手に逃げる。 | fx=run:4,blast:13,first:-24 kg=0.01
    dc_feather5 | 三枚羽の狩り守り | 三枚羽 | dc_feather.1 #5f4433 #c69a3f | 130000 | 5 | 一枚は風、一枚は足、一枚は黙ること。 | fx=quiet:26,run:5,plate:-24 kg=0.01
    dc_leaf1 | 押し葉の栞 | 押し葉 | dc_leaf #4f7a57 #8a6240 | 1150 | 1 | 本の百三十頁に挟まっていた。続きは読めない。 | fx=learn:4,quiet:-7 kg=0.01
    dc_leaf2 | 四つ葉の押し守り | 四つ葉 | dc_leaf.1 #4f7a57 #d9b64c | 4500 | 2 | 探している間は見つからなかった。 | fx=purse:3,first:21,hunger:-8 kg=0.01
    dc_leaf3 | 霜の付いた紅葉 | 霜紅葉 | dc_leaf #a8452f #c69a3f | 3000 | 2 | 冬の最初の朝の色をそのまま固めた。 | fx=thirst:12,res:3,blast:-12 kg=0.01
    dc_leaf4 | 錫の四つ葉 | 錫四つ葉 | dc_leaf.1 #a9b1ae #6fa088 | 9700 | 3 | 本物は枯れる。だから写しを作って本物は植えた。 | fx=res:4,stam:14,toss:-9 kg=0.01
    dc_acorn1 | 拾いたてのどんぐり | どんぐり | dc_acorn #8a6240 #5f4433 | 570 | 1 | 植えれば木になる。今はポケットの中で眠る。 | fx=hunger:10,still:-6 kg=0.04
    dc_acorn2 | 双子のくるみ守り | くるみ | dc_acorn.1 #8a6240 #e4d8b8 | 3600 | 2 | 割らずに振って音を聞く。腹の足しにはならない。 | fx=plate:16,hunger:8,swap:-10 kg=0.04
    dc_acorn3 | 渋柿の種 | 渋柿種 | dc_acorn.1 #7c2f28 #8a6240 | 7300 | 3 | 渋が抜けるのを待てる人だけに甘い。 | fx=still:8,hunger:10,run:-2 kg=0.04
    dc_acorn4 | 金どんぐり | 金の実 | dc_acorn #c69a3f #4f7a57 | 33500 | 4 | 栗鼠が見たら気を失うだろう。 | fx=purse:5,carry:5,clot:-22 kg=0.04
    dc_moon1 | 三日月の守り | 三日月 | dc_moon #d9b64c #31456b | 720 | 1 | 太るのも痩せるのも月まかせ。 | fx=sight:4,stam:-8 kg=0.04
    dc_moon2 | 昼の月 | 昼の月 | dc_moon #e4d8b8 #7fa3b8 | 2700 | 2 | 誰にも気づかれずに、ずっと見ている。 | fx=hear:7,still:6,carry:-3 kg=0.04
    dc_moon3 | 月と星の留め具 | 月星 | dc_moon.1 #a9b1ae #d9b64c | 13500 | 3 | 片方ずつ別の店で買って、二十年後にそろった。 | fx=stam:17,sight:5,med:-10 kg=0.04
    dc_moon4 | 赤い月の欠片 | 赤月 | dc_moon #434b4d #a8452f | 16600 | 4 | 赤い夜は誰も外へ出ない。出る者だけが持つ。 | fx=mist:25,grit:16,hunger:-17 kg=0.04
    dc_moon5 | 新月の守り | 新月 | dc_moon.1 #2c3236 #c69a3f | 59000 | 5 | 見えないだけで、月はちゃんとそこにある。 | fx=quiet:19,mist:22,aim:-11 kg=0.04
  `),
];
