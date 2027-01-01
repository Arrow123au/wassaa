// 霧が晴れる日 — 封じ箱: sealed boxes that are opened at the base (js/game/casket.js). What a box is worth is what its content is worth on the average.
// in = what kind of things (THEMES in js/game/casket.js), odds = how far the worth of the content strays: steady, plain or wild
import { table } from './row.js';

const casket = (x) => ({ casket: { in: x.in, odds: x.odds } });
export default table('valuable', `
// sealed tins: provisions
@ kg=1.4 cat=house in=supply odds=plain
ck_tin1  | 巻き締めの無名缶   | 無名缶 | ck_tin.0 #9aa39c #6f7a73 *dot    | 700    | 1 | 札のはがれた大缶。振ると、豆ではない重い音がする。 | odds=steady
ck_tin2  | 膨れた配給缶       | 配給缶 | ck_tin.1 #a8996f #5f5436 *warn   | 1150   | 1 | ふたが盛り上がった配給缶。腐ったのか、詰めこみすぎたのか。 | odds=wild
ck_tin3  | 青帯の検品缶       | 検品缶 | ck_tin.2 #8d9ba3 #33597a *check  | 1650   | 1 | 検品の青い帯が残る。中身の欄には「雑」とだけある。 |
ck_tin4  | 乗組員の貯え缶     | 貯え缶 | ck_tin.0 #b08d5a #6b3f2a *anchor | 2900   | 2 | 菓子缶をはんだで閉じてある。航海の終わりに開ける約束だった。 |
ck_tin5  | 救命艇の封緘缶     | 救命缶 | ck_tin.1 #c86a3a #e6dcc4 *helm   | 4200   | 2 | 「漂流三日目まで開けるな」と浮き彫りにされた、橙の缶。 | odds=steady kg=2
ck_tin6  | 真鍮ぶたの茶筒     | 真鍮筒 | ck_tin.2 #b8923f #4b3a22 *leaf   | 8200   | 3 | 茶の香りはとうに抜けた。ふたは蝋で固め、絹糸で巻いてある。 |
ck_tin7  | 測候隊の越冬缶     | 越冬缶 | ck_tin.0 #6f8f96 #dfe6e0 *snow   | 13500  | 3 | 冬の岬に取り残された隊の蓄え。だれも手をつけずに救われた。 | kg=2.4 odds=steady
ck_tin8  | 鉛封の上陸缶       | 鉛封缶 | ck_tin.1 #59636a #c04a3a *star   | 24000  | 4 | 上陸の前夜に配られた缶。鉛の封は、配った者しか切れない。 | kg=2.6
// small jewel boxes
@ kg=0.5 cat=jewel in=jewel odds=plain
ck_jew1  | 貝張りの小箱       | 貝小箱 | ck_jewel.0 #c9bfae #5f8790 *wave   | 950    | 1 | 欠けた貝を張り直した小箱。錠の穴に砂が詰まっている。 |
ck_jew2  | 露店の宝石箱       | 露店箱 | ck_jewel.1 #a8505e #d7b25a *heart  | 1500   | 1 | 鍍金の縁がはげた土産物。たまに本物が紛れこむという。 | odds=wild
ck_jew3  | 質札つきの指輪箱   | 質札箱 | ck_jewel.2 #4f5f86 #d8d2bf *ring   | 3400   | 2 | 質札の期限は封鎖の翌日。受け出しに来る者はいなかった。 |
ck_jew4  | 黒檀の耳飾り箱     | 黒檀箱 | ck_jewel.0 #332c2a #c79a4b *moon   | 5600   | 2 | 黒檀を寄せ木で組んだ小箱。耳を寄せると、からりと鳴る。 |
ck_jew5  | 花嫁衣裳の帯箱     | 帯箱   | ck_jewel.1 #b04a4a #efe3cf *flower | 11000  | 3 | 紅い組みひもは、ほどいた跡がない。婚礼は十月の予定だった。 | odds=steady
ck_jew6  | 歌い手の化粧箱     | 化粧箱 | ck_jewel.2 #6d4a78 #e0b95f *note   | 15500  | 3 | 客船の歌い手が楽屋に残した。鏡の裏に、もう一枚底がある。 |
ck_jew7  | 総裁夫人の手箱     | 夫人箱 | ck_jewel.0 #2f5a54 #e2c267 *crown  | 36000  | 4 | 製油所の総裁が妻に贈った手箱。妻は中を見ずに島を出た。 | odds=wild
ck_jew8  | 星図の象嵌箱       | 象嵌箱 | ck_jewel.1 #22304c #d9dfe6 *star4  | 72000  | 5 | ふたの星図は十月十七日の夜空。銀の星をひとつ押すと錠が回る。 |
// puzzle boxes: curiosities
@ kg=0.8 cat=toy in=curio odds=wild
ck_puz1  | 七手の寄木箱       | 寄木箱 | ck_puzzle.0 #b98d55 #6a3f28 *hex     | 850    | 1 | 七回ずらすと開く。六回目で投げ出した歯形がついている。 | odds=plain
ck_puz2  | 振ると鳴る四角     | 鳴四角 | ck_puzzle.1 #7c8b6a #33423a *bolt    | 1400   | 1 | 継ぎ目のない木の四角。振るたびに、違う音がする。 |
ck_puz3  | 左回しの独楽箱     | 独楽箱 | ck_puzzle.2 #a65a3c #e2cfa2 *quarter | 1900   | 1 | 右に回すと固くなる。職人は左利きだったらしい。 | odds=plain
ck_puz4  | 迷路錠の木箱       | 迷路箱 | ck_puzzle.0 #6c7f8f #ded3b6 *tri     | 3900   | 2 | 玉を出口まで転がすと錠が外れる。玉は中で三つに割れた。 |
ck_puz5  | 猫の足あと箱       | 猫足箱 | ck_puzzle.1 #c6a77c #3e3430 *paw     | 5800   | 2 | 足あとの順に押すと開く。猫は五回寄り道をしている。 | odds=plain
ck_puz6  | 十二重ねの箱       | 重ね箱 | ck_puzzle.2 #59443f #cf9d4a *eye     | 12500  | 3 | 箱の中に箱がある。最後の一つまで見た者は、笑うか泣くかだ。 |
ck_puz7  | 時計仕掛けの封箱   | 時計箱 | ck_puzzle.0 #3c4a4f #d7b75d *gear    | 27000  | 4 | 正しい時刻にだけ錠がゆるむ。針は八時で止めてある。 | odds=plain
ck_puz8  | 夢を入れる箱       | 夢箱   | ck_puzzle.1 #4c3f6b #e6dfc9 *moon    | 64000  | 5 | 開け方を書いた紙が中に入っている。作った者の、最後の冗談だ。 |
// cash boxes
@ 2x1 kg=3.2 cat=office in=money odds=plain
ck_cash1 | 売店の釣り銭箱     | 釣銭箱 | ck_cash.0 #57736b #c9c4b2 *band   | 1300   | 1 | 桟橋の売店の箱。最後の客は、釣りを受け取らずに走った。 | odds=steady
ck_cash2 | へこんだ集金箱     | 集金箱 | ck_cash.1 #8b5a42 #3a3331 *dot    | 1950   | 1 | 三度落とされた集金箱。鍵は曲がり、中身だけが無事だ。 |
ck_cash3 | 渡し賃の鉄箱       | 渡賃箱 | ck_cash.2 #4d5b66 #d0a548 *ship   | 3600   | 2 | 渡し舟の一年分の売り上げ。船頭は泳いで逃げた。 |
ck_cash4 | 組合の積立箱       | 積立箱 | ck_cash.0 #7a3f38 #e3d8bc *crane  | 5400   | 2 | 仲仕組合の積立。ふたの裏に、三十人の名が刻んである。 | odds=steady
ck_cash5 | 二重底の帳場箱     | 帳場箱 | ck_cash.1 #30454d #b8923f *key    | 9500   | 3 | 上の段には領収書。下の段の厚みが、どうにも合わない。 |
ck_cash6 | 賭場の胴元箱       | 胴元箱 | ck_cash.2 #5a2f3a #e0c061 *star   | 14500  | 3 | 船底の賭場から持ち出された箱。勝った者はだれもいない。 | odds=wild
ck_cash7 | 給料日の黒箱       | 給料箱 | ck_cash.0 #262c31 #bfc6c4 *bars   | 31000  | 4 | 造船所の給料日に消えた箱。探しに出た守衛も戻らない。 |
ck_cash8 | 局長の隠し手提げ   | 局長箱 | ck_cash.1 #6b5a33 #7f2f2a *shield | 88000  | 5 | 港務局長が初日の舟に積みそこねた手提げ。外国の封蝋がある。 |
// medicine chests
@ 2x1 kg=2.6 cat=medsup in=med odds=steady
ck_med1  | 置き薬の引き出し   | 置き薬 | ck_med.0 #cfc6ac #2f8376 *leaf   | 1200   | 1 | 家々を回る薬売りの箱。「使った分だけ」と札がついている。 |
ck_med2  | 救護所の封印箱     | 救護箱 | ck_med.1 #dfe2da #2f8376 *check  | 1800   | 1 | 救護所が閉じた日に封をした。残り物だが、札は本物だ。 |
ck_med3  | 往診医の革鞄       | 往診鞄 | ck_med.2 #6b452f #c9a45a *heart  | 3300   | 2 | 口金に医者の頭文字。往診先で霧に追いつかれたらしい。 | odds=plain
ck_med4  | 船医の鍵つき薬箱   | 船医箱 | ck_med.0 #5d6f70 #e0dcc8 *anchor | 5000   | 2 | 船酔いの薬から、だれにも見せない薬まで。鍵は船長が持つ。 |
ck_med5  | 冷やした検体箱     | 検体箱 | ck_med.1 #a9c4cb #24566b *snow   | 9800   | 3 | 外は霜、中は綿。検疫所は受け取りを断った。 | odds=plain
ck_med6  | 潜水医の応急函     | 潜水函 | ck_med.2 #38606a #e3b64c *wave   | 14000  | 3 | 水深の目盛りつき。深く潜った者に使う順で詰めてある。 |
ck_med7  | 病棟長の封薬箱     | 封薬箱 | ck_med.0 #2e5f58 #ece5d0 *drop   | 29000  | 4 | 病棟の奥で鍵をかけた箱。「本当に必要な日まで」と封にある。 |
ck_med8  | 本物だけの薬箱     | 本物箱 | ck_med.1 #efe8d6 #b8873a *sun    | 38000  | 4 | 色水の瓶が出回った夏、ひとりの薬師が選り分けた本物の箱。 |
// tool chests
@ 2x1 kg=4.5 cat=tool in=work odds=plain
ck_work1 | 錆びついた工具函   | 錆工具 | ck_work.0 #8a4b36 #3a3a38 *gear   | 900    | 1 | 蝶番まで赤錆で固まっている。油をさして三日待つ。 | odds=wild
ck_work2 | 配管工の道具筺     | 配管筺 | ck_work.1 #4f6a78 #c9a24a *drop   | 1700   | 1 | 継ぎ手と愚痴が詰まった箱。ふたに水漏れの記録がある。 | odds=steady
ck_work3 | 旋盤係の引き出し   | 旋盤箱 | ck_work.2 #6f7466 #d6cba9 *ring   | 3100   | 2 | 刃物は一本ずつ油紙の中。貸した相手の名も書いてある。 |
ck_work4 | 電工の二段箱       | 電工箱 | ck_work.0 #b8892f #27323a *bolt   | 4700   | 2 | 上段は線、下段は秘密。感電の絵がやけにうまい。 |
ck_work5 | 溶接班の耐熱箱     | 耐熱箱 | ck_work.1 #59504a #df7a35 *flame  | 9200   | 3 | 火花の跡が星空のよう。熱くなる物は、この箱の外に置け。 | odds=steady
ck_work6 | 分解屋の封函       | 分解函 | ck_work.2 #3b4440 #a9b3ad *hex    | 13000  | 3 | ばらした物の、いちばんいい所だけを取っておく男の箱。 | odds=wild
ck_work7 | 艤装長の樫箱       | 樫箱   | ck_work.0 #7a5230 #d9c08a *helm   | 26000  | 4 | 樫の板に真鍮の角金。弟子に譲る日を決めかねて、霧が来た。 |
ck_work8 | 精密班の防湿函     | 防湿函 | ck_work.1 #8f9ba0 #1f4f5e *eye    | 43000  | 4 | 乾燥剤の玉がまだ青い。中の物は一度も湿気を吸っていない。 | odds=steady
// arms cases
@ 2x1 kg=5 cat=ind in=arms odds=plain
ck_arms1 | 猟友会の弾薬函     | 猟友函 | ck_arms.0 #6a7046 #b9a878 *leaf   | 1600   | 1 | 鹿の絵がかすれた木の函。湿っていないかは、開けてのお楽しみ。 |
ck_arms2 | 番兵の置き忘れ     | 番兵函 | ck_arms.1 #4d5848 #a99a6a *arrow  | 3000   | 2 | 詰所の床に残った函。交代の時刻だけが、ふたに残っている。 | odds=steady
ck_arms3 | 銛打ちの長函       | 銛打函 | ck_arms.2 #3f5a63 #cfc3a0 *fish   | 4400   | 2 | 銛打ちが私物を入れた函。魚より大きな物に備えていたようだ。 |
ck_arms4 | 鉛印の部品函       | 鉛印函 | ck_arms.0 #59605c #c79542 *x      | 8800   | 3 | 員数外の部品を集めた函。帳簿には、初めから載っていない。 |
ck_arms5 | 教官の点検函       | 教官函 | ck_arms.1 #7c6b49 #2b3331 *check  | 12000  | 3 | 教官が合格とした物だけが入る。落ちた物は海の底だ。 | odds=steady
ck_arms6 | 夜襲隊の黒函       | 夜襲函 | ck_arms.2 #23292b #8d4636 *moon   | 22500  | 4 | 音の出る金具に布が巻いてある。月のない夜にだけ開けた。 |
ck_arms7 | 沈船の武器櫃       | 武器櫃 | ck_arms.0 #4a6a66 #d9cfae *skull  | 34000  | 4 | 引き揚げた櫃。海藻を落とすと、封印の数字が四桁で出てきた。 | odds=wild
ck_arms8 | 旗艦の礼装函       | 礼装函 | ck_arms.1 #2a3550 #d8b04e *crown  | 96000  | 5 | 艦長の礼装とそろいの函。式は一度きりで、次の式は来なかった。 |
// tubes: papers
@ 1x2 kg=0.9 cat=doc in=paper odds=plain
ck_tube1 | 蝋で閉じた図面筒   | 図面筒 | ck_tube.0 #8c7a55 #5a3b2a *tri    | 1100   | 1 | 筒の口を蝋で閉じてある。軽いが、空ではない。 |
ck_tube2 | 郵便局の不達筒     | 不達筒 | ck_tube.1 #b25a3c #e3d9c0 *bird   | 2000   | 1 | 宛て先不明の判が七つ。差出人の名も、霧でにじんでいる。 | odds=wild
ck_tube3 | 水先人の海図筒     | 海図筒 | ck_tube.2 #3a6470 #d6c08a *star4  | 3800   | 2 | 紐の擦れ方で、何年背負われたか分かる。浅瀬の砂が出てきた。 |
ck_tube4 | 新聞社の原稿筒     | 原稿筒 | ck_tube.0 #6c6f70 #cfcabb *band   | 5200   | 2 | 刷られなかった号外の原稿が入っていた筒。今は別の物が鳴る。 | odds=steady
ck_tube5 | 測量班の目盛り筒   | 目盛筒 | ck_tube.1 #c0a04a #35403c *mount  | 10500  | 3 | 伸ばすと、外側の目盛りが地図の縮尺になる。中は三層だ。 |
ck_tube6 | 札師の道具筒       | 札師筒 | ck_tube.2 #7b3f3a #e5d4a4 *flower | 16000  | 3 | 霧札を刷った男の筒。版木のくずと、刷り損じが少し。 | odds=wild
ck_tube7 | 大使館の外交筒     | 外交筒 | ck_tube.0 #24384a #c9a54a *shield | 39000  | 4 | 「開封は国交の断絶とみなす」。その国は、もうない。 |
// sea chests
@ 2x2 kg=9 cat=sea in=sea odds=plain
ck_sea1  | 見習いの衣類箱     | 衣類箱 | ck_sea.0 #6f5a3e #a79a78 *anchor | 1450   | 1 | 毛布と手紙と、みやげが少し。見習いは二度目の航海に出なかった。 | odds=steady
ck_sea2  | 縄巻きの船員箱     | 船員箱 | ck_sea.1 #7c6a4b #3d5b63 *wave   | 3700   | 2 | もやい綱で八重に巻いてある。結んだ者の用心深さが怖い。 |
ck_sea3  | 料理長の香辛料箱   | 香料箱 | ck_sea.2 #8f5a34 #dcc591 *fish   | 4900   | 2 | 鼻を近づけると、行った港の数だけ匂いがする。 |
ck_sea4  | 二等航海士の箱     | 航海箱 | ck_sea.0 #44565a #cfae62 *helm   | 11500  | 3 | 航海士は、港ごとに一品だけ買って帰るのを決まりにしていた。 | odds=steady
ck_sea5  | 幽霊船の積み荷箱   | 幽霊箱 | ck_sea.1 #51605a #b9d3c9 *skull  | 16500  | 3 | 乗り手のいない舟に、この箱だけがきちんと縛られていた。 | odds=wild
ck_sea6  | 真鍮角の船箪笥     | 船箪笥 | ck_sea.2 #5b3626 #cf9f45 *ship   | 33000  | 4 | 沈んでも浮くように作られた箪笥。隠し引き出しは七つある。 |
ck_sea7  | 提督の遺品櫃       | 提督櫃 | ck_sea.0 #2b3a4c #d8c07a *star   | 42000  | 4 | 遺族が受け取りを断った櫃。理由の欄は墨で塗られている。 |
ck_sea8  | 遠凪の潮封じ櫃     | 潮封櫃 | ck_sea.1 #2f6670 #e6e0cc *tower  | 110000 | 5 | 環礁の底で塩に覆われていた。割らなければ、錠にさわれない。 | odds=wild
// safes
@ 2x2 kg=14 cat=house in=rich odds=plain
ck_safe1 | 下宿屋の小金庫     | 下宿庫 | ck_safe.0 #6b7268 #b7ae95 *dot    | 4000   | 2 | 番号は大家の誕生日。大家は毎年、違う日を祝っていた。 |
ck_safe2 | 床屋の壁金庫       | 壁金庫 | ck_safe.1 #8d9a98 #a8483c *band   | 5900   | 2 | 鏡の裏から外した金庫。椅子が三つの店にしては重い。 | odds=steady
ck_safe3 | 焦げた耐火金庫     | 耐火庫 | ck_safe.2 #3b3836 #b4682a *flame  | 10000  | 3 | 倉庫ごと焼けて、これだけ残った。塗料の泡が固まっている。 | odds=wild
ck_safe4 | 船主の回転錠金庫   | 船主庫 | ck_safe.0 #31505a #d2b25c *helm   | 15000  | 3 | 回転錠の目盛りが潮見表と同じ。満潮の時刻で開く。 |
ck_safe5 | 質屋の二枚扉       | 質屋庫 | ck_safe.1 #4a3a2c #c5a250 *key    | 21000  | 4 | 二枚目の扉の前で、盗人があきらめた跡がある。 |
ck_safe6 | 保険組合の封庫     | 保険庫 | ck_safe.2 #52606c #d9d4c3 *shield | 37000  | 4 | 「支払い済み」の判だけが押してある。払った相手はいない。 | odds=steady
ck_safe7 | 領事の暗い金庫     | 領事庫 | ck_safe.0 #1f2a30 #9c7b3a *eye    | 46000  | 4 | 鍵穴をのぞくと、向こうからのぞき返された気がする。 | odds=wild
ck_safe8 | 名を消した大金庫   | 無名庫 | ck_safe.1 #262b2e #c9a13e *crown  | 120000 | 5 | 銘板を削った跡がある。四人がかりで運び、三人で山分けした。 |
ck_safe9 | 朔の置いた封じ箱   | 朔の箱 | ck_safe.2 #d9c9a4 #e0894e *sun    | 260000 | 6 | 毛布にくるまれた箱。手紙が一行、「親方の膝によいものを」。 | kg=10
`, casket);
