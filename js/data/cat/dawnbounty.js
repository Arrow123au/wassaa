// 霧が晴れる日 — 懸賞状: letters with a price on something. Read at home, each puts its own notice on the board (js/game/board.js).
// The line of the table is the letter as a thing; the line with > below it is what stands in it, and by= who wrote it. Three kinds:
//   head=map/district/faction who=name   somebody with a name: the one of that faction nearest to the middle of the district
//        hp=1.3 (alone only) · when=night,rain,heavy · how=pistol|smg|shotgun|rifle|dmr|throw|head · from=metres
//   thing=map/district/item              a thing that lies in a box of that district as long as the notice is up
//   dare=visit/map/district,district · dare=out/map · dare=via/map/exit · dare=kill/map/faction n=3
//        and how: when= hush=1 peace=1 under=minutes whole=points stay=seconds
// The pay comes from the rank (js/data/letters.js). tests/letters.test.mjs holds every line against the maps.
import { table } from './row.js';

const TEXT = `
@ kg=0.02 by=名なし
// ------------------------------------------------------------------ 霧浜: people with a name
bw_gen | 霧笛橋のゲンの手配書 | 霧笛橋 | bw_poster #b9a27a #5b4a34 | 420 | 1 | 似顔絵の眉だけが、やけに丁寧に描いてある。 | head=port/fishmarket/stray who=霧笛橋のゲン by=魚市場の競り人
> 競りの鐘を盗んで、霧笛橋の下で叩いて遊んでる。うるさいだけなら許した。だが奴は、鐘で人を殴った。
bw_hachi | 八枚歯のハチ | 八枚歯 | bw_torn #cdbb93 | 380 | 1 | 裏には「歯は残りも抜いてよし」と走り書きがある。 | head=port/quay/stray who=八枚歯のハチ by=入れ歯屋
> 前歯を八本直してやったら、代金の代わりに腹を蹴られた。中央埠頭をうろついてる。笑えばすぐ分かる。
bw_sagi | 白サギのおしのを探して | おしの | bw_photo #a8b0a8 | 450 | 1 | 写真の女は笑っている。裏に「だまされた」とだけある。 | head=port/park/stray who=白サギのおしの by=だまされた男
> 臨海公園のベンチで、身の上話を聞いてやった。気がつくと財布も靴もなかった。靴は返さなくていい。けじめだけ、つけてくれ。
bw_kama | 鎌いたちの三郎を出せ | 三郎 | bw_poster #9fb0a2 #42503f | 520 | 1 | 墨が若い。今朝刷ったばかりの手配書だ。 | head=port/apartments/stray who=鎌いたちの三郎 by=団地の自治会
> 洗濯綱を切り、窓の目張りを切り、とうとう人を切った。霧浜団地の自治会は、二十年ぶりに全員賛成だ。
bw_matsu | 松葉杖の取り立て屋 | 松葉杖 | bw_tag #c9a86a | 480 | 1 | 荷札の宛名が消され、懸賞の額に書き直されている。 | head=port/crewhouse/stray who=松葉杖のマツ hp=1.2 by=船員宿舎の下宿人
> 足は悪くない。杖は殴るためのものだ。家賃を払ったばかりの部屋に限って、夜中に来る。
bw_ami | 網切りの若造 | 網切り | bw_torn #a9b5b0 | 400 | 1 | 端に魚のうろこが一枚、貼りついたまま乾いている。 | head=port/nets/stray who=網切りのトシ by=網元
> 切られた網が十二枚。売るでもなく、ただ切って笑ってる。網はいい。笑いを止めてくれ。
bw_sumi | 炭俵のヨシという男 | 炭俵 | bw_fold #6a5f52 | 560 | 1 | 結び文をほどくと、指先が黒くなる。 | head=port/railyard/stray who=炭俵のヨシ hp=1.25 by=機関士の妻
> 貨物ヤードで荷をかつぐ大きな男。夫の帽子をかぶっています。夫がどこにいるかは、もう聞きません。帽子だけ、許せないんです。
bw_kutsu | 右の靴だけ盗む男 | 右の靴 | bw_note #b5a78f | 340 | 1 | 靴屋の伝票の裏。左足ばかり、四十足ぶんの記録だ。 | head=port/eastquay/stray who=右足のセイ by=靴屋の隠居
> 右の靴だけ盗んでいく。店には左が四十足残った。東岸壁で、右足だけやけに新しい奴がいたら、そいつだ。
bw_tane | 湿ったマッチの売り子 | マッチ | bw_red #a8503c | 410 | 1 | 中のマッチは、やはり一本も火がつかない。 | head=port/eastlanding/stray who=マッチ売りのタネ by=凍えた三軒
> 湿ったマッチを、乾いてると言って売った。三軒が火なしで夜を越した晩だ。東の荷揚げ場で、まだ同じ声で売っている。
bw_kai | 櫂を薪にした男 | 櫂の薪 | bw_torn #a99676 | 590 | 1 | 折れた櫂の木片に、釘で紙が留めてある。 | head=refinery/jetty/stray who=櫂折りのゴン hp=1.2 by=舟を出せない兄弟
> 舟の櫂を折って、薪にして売っている。タンカー桟橋で、あったかそうにしてる奴だ。うちの舟は、もう三月も浜で寝てる。
bw_buoy | 浮標の影法師 | 影法師 | bw_card #7f99a6 | 1100 | 2 | 絵葉書の海に、小さな人影が赤で描き足してある。 | head=port/buoys/stray who=波の影法師 when=night,heavy by=夜釣りの客
> 濃い霧か夜だけ、浮標の上に立ってこっちを見てる。昼に行っても誰もいない。釣りどころじゃないんだ、頼む。
bw_kane | 鐘つき権八の首代 | 権八 | bw_roll #c2ab7a #8c3b32 | 1250 | 2 | 巻紙はどこまで広げても、恨み言が続いている。 | head=port/brick/stray who=鐘つき権八 how=pistol by=煉瓦倉庫の番頭
> 倉の壁を、毎晩きっかり三度叩いていく。うちの番犬はそれで寝なくなった。派手な音は困る。拳銃で静かに頼みたい。
bw_shiro | 白線の車掌 | 車掌 | bw_wire #d5cfb8 | 1300 | 2 | 電文は「シャショウヲ トメヨ」。白い線が一本、引いてある。 | head=port/roundhouse/warden who=白線の車掌 by=元の保線係
> 扇形車庫に引いた白い線を越えた者を撃つ。切符は持ってたのに、と甥は言った。線は、俺が引いたんだ。
bw_enji | 臙脂の腕章 | 臙脂 | bw_red #8f2f38 | 1450 | 2 | 封筒だけが、祝い事のように赤い。 | head=port/clinic/warden who=臙脂の腕章 how=head by=診療所の裏口
> 一人だけ腕章の色が違う。白が染まったんだと自分で言ってる。診療所の列に並んでいた人の色だ。
bw_gokuu | 起重機の猿 | 猿 | bw_poster #8ea39a #33453f | 980 | 2 | 手配書の男は逆さまに印刷されている。刷り間違いではない。 | head=port/containers/stray who=起重機の猿 from=10 by=荷役の班長
> 荷の上を飛び移って、近寄る者に荷を落とす。下から近づくな。十メートル離れて片付けろ。
bw_fuda | 札束のおりょう | おりょう | bw_photo #c7a06b | 1500 | 2 | 写真の端が焦げている。札を燃やして見せた夜の一枚だ。 | head=port/linerpier/rival who=札束のおりょう by=客船の給仕
> 客船桟橋で、乗る当てのある人から切符を買い占めて燃やした。寒かったんですって。あの人、笑ってました。
bw_kura | 倉荒らしの双子の兄 | 双子 | bw_note #b9c0ae | 1150 | 2 | 帳面の切れ端に、同じ顔がふたつ描いてある。 | head=port/coldstore/stray who=双子の兄 hp=1.3 by=冷凍倉庫の夜勤
> 弟のほうは捕まえた。兄が凍った扉の向こうで、まだ弟の名前を呼んでる。呼び終わらせてやってくれ。
bw_denki | 感電しない男 | 感電 | bw_wire #b7c4c0 | 1600 | 2 | 紙が静電気で指に吸いつく。変電所の匂いがする。 | head=port/substation/warden who=感電しない男 how=smg by=電気屋の跡取り
> 東変電所で電線を素手で握って見せる。手品の種は厚い手袋だ。続けざまに当てれば、種も割れる。短機関銃がいい。
bw_shima | 縞の外套の借り | 縞外套 | bw_fold #5c6672 | 1950 | 3 | 上等な紙に、借りた額と返した額が並ぶ。まだ返ってこない。 | head=port/office/rival who=縞の外套 how=head hp=1.3 by=質流れの客
> 港湾管理事務所の書類から、私の名前を抜いて売った男。縞の外套は父の形見だ。頭だけを狙ってほしい。外套に穴をあけずに。
bw_akari | 赤灯台の居候 | 居候 | bw_bottle #7fa59a | 2100 | 3 | 瓶は赤灯台の階段に置いてあった。波は関係ない。 | head=port/redlight/warden who=灯台の居候 when=night,rain by=渡し舟の船頭
> 雨か夜になると灯台に入りこみ、沖の舟に石を投げる。舟の客が三人、落ちた。俺の客だ。
bw_silo | 粉まみれのクマ | クマ | bw_poster #d6cfc0 #6b5846 | 2250 | 3 | 手配書からも、さらさらと粉が落ちる。 | head=port/silo/stray who=粉まみれのクマ hp=1.8 how=shotgun by=粉屋の一家
> サイロの粉を独り占めして、毎日パンを焼いている。匂いだけが町に流れる。腹の減った子供に、その匂いは毒だ。体は熊ほどある。

// ------------------------------------------------------------------ 潮見: people with a name
bw_gasu | 瓦斯灯の仁吉 | 仁吉 | bw_torn #b8a68a | 620 | 1 | 端が焼け落ち、懸賞の額のところで火が止まっている。 | head=refinery/dispatch/stray who=瓦斯灯の仁吉 by=配車係
> 出荷場の車に火をつけて回る。明るいほうが好きなんだそうだ。次は俺の車だと、赤い字で書いてあった。
bw_pipe | 配管叩きの親方 | 配管叩き | bw_tag #a88c5e | 1050 | 2 | 荷札の紐に、真鍮の小さな管が結んである。 | head=refinery/pipes/stray who=配管叩きの親方 how=pistol by=配管工の弟子
> 管を叩けば、どこに人がいるか分かるらしい。弟子の俺に教えなかったのは、それだけだ。管に穴をあけるな。拳銃で頼む。
bw_mask | 祭り面をはずさない男 | 祭り面 | bw_photo #b48f86 | 1320 | 2 | 祭りの写真。面の男だけ、どの年にも写っている。 | head=refinery/cooling/stray who=祭り面の男 when=rain,night by=祭りの世話人
> 雨か夜になると、冷却水槽のあたりを面のまま歩く。祭りは十年前に終わった。終わったと、誰かが教えてやらないと。
bw_numa | 沈殿池の顔役 | 顔役 | bw_note #8c9a80 | 1200 | 2 | 帳面のこの頁だけ、ひどく湿っている。 | head=refinery/ponds/stray who=沈殿池の顔役 hp=1.3 by=池番の女房
> 池の水を汲むのに金を取る。汚れた水だよ。それでも金を取る。うちの人は払えなくて、沈んだ。
bw_pump | 弁を閉める女 | 弁閉め | bw_photo #93a7ad | 1700 | 3 | 遠くから撮った一枚。手に大きな回し手を持っている。 | head=refinery/pumps/warden who=弁を閉める女 by=水を待つ長屋
> 水が来るたび、誰かが元の弁を閉める。送油ポンプ室に白い腕章の女がいる。喉の渇きは、恨みになるのが早い。
bw_enki | 炎色の襟巻き | 襟巻き | bw_red #b4572e | 2300 | 3 | 便箋に一本だけ、橙色の毛糸がはさまっている。 | head=refinery/flare/rival who=炎色の襟巻き from=12 by=編み物の先生
> あの襟巻きは私が編みました。生徒だった子に。返してとは言いません。近くで顔を見ないでやってください。遠くから、お願いします。
bw_sulfa | 黄色い手の持ち主 | 黄色い手 | bw_fold #c3ad4e | 1850 | 3 | 硫黄の匂いが、畳んだ紙の内側に残っている。 | head=refinery/sulfur/stray who=黄色い手 how=throw by=硫黄置場の孫
> 目つぶしに硫黄を投げる。じいちゃんは目をやられた。同じように、投げて返してほしい。
bw_oiltan | 油槽の寝ずの番 | 寝ずの番 | bw_wire #c9c2a2 | 2600 | 3 | 「ヨル ネムラヌ オトコ アリ」。電文の下線は震えている。 | head=refinery/tanks/warden who=寝ずの番 when=night hp=1.4 by=眠れない隣人
> 夜だけ油槽の上で歌う。下手な歌だ。やめてくれと言いに行った弟が、帰ってこなかった。歌は、うまくなってた。
bw_repair | 継ぎはぎ鉄兜 | 鉄兜 | bw_poster #8b9297 #3c4247 | 3400 | 4 | 似顔絵は鉄兜だけ。中の顔は誰も見ていない。 | head=refinery/repair/warden who=継ぎはぎ鉄兜 how=head hp=1.5 by=鉄兜を直す男
> 俺が三度直した鉄兜だ。一度目は礼を言われ、二度目は黙って、三度目は銃を向けられた。継ぎ目は後ろ頭の左、いちばん薄い。
bw_ship | 船底のカシラ | カシラ | bw_bottle #66807a | 3600 | 4 | 瓶の中で、紙がまだ油臭い。沈んだ船から流れてきた。 | head=refinery/sunken/rival who=船底のカシラ hp=1.5 by=潜り手の相棒
> 沈んだ油槽船で、俺の息の管を切った奴だ。俺は浮いた。相棒は浮かなかった。名前を呼んでから撃ってくれ。
bw_lab | 試験紙の先生 | 先生 | bw_seal #cfd3c2 #2f6b66 | 4300 | 4 | 封蝋に指紋がひとつ。差出人は手袋を忘れたらしい。 | head=refinery/quality/warden who=試験紙の先生 how=dmr from=14 by=元の助手
> 品質試験所で、水に何滴入れたら人が倒れるか調べている。助手だった私が数えた。遠くから終わらせて。近くで話すと、うなずいてしまうから。

// ------------------------------------------------------------------ 黒崎: people with a name
bw_nomi | 鑿使いの留 | 留 | bw_tag #a7906a | 900 | 2 | 荷札の板目に、細い刃物の跡が三本ある。 | head=shipyard/steel/stray who=鑿使いの留 by=木型師
> 木型を彫る腕は黒崎で一番だった。今は彫るものがなくて、人に傷をつけて歩く。一番うまかった頃を、覚えているのは私だけだ。
bw_rope | 綱渡りのサク | サク | bw_card #a3b2b0 | 1400 | 2 | 絵葉書は曲芸団の売れ残り。真ん中の男に印がある。 | head=shipyard/cranes/stray who=綱渡りのサク from=10 by=曲芸団の道具方
> 起重機から起重機へ綱を渡して、上から荷をさらう。近寄れば落ちてくる。離れて狙え。落ち方だけは、昔からきれいだった。
bw_paint | 青塗りの鬼 | 青塗り | bw_poster #5d7f95 #24414f | 1900 | 3 | 青い手形が押してある。本人が押していったものだ。 | head=shipyard/paintshop/stray who=青塗りの鬼 hp=1.5 by=塗装・溶接棟の弟弟子
> 船底の青で顔を塗っている。洗えば落ちるのに、もう自分の顔だと思ってる。兄弟子の顔に、戻してやってくれ。
bw_foundry | 焼け鋲のトメ | 焼け鋲 | bw_torn #a4705a | 2050 | 3 | 焼けた鋲の跡が、穴になって三つ並んでいる。 | head=shipyard/foundry/stray who=焼け鋲のトメ how=shotgun by=艤装工場の姉
> 真っ赤に焼けた鋲を投げてよこす。危ないのは十歩の外じゃない、三歩の内だ。散弾で、投げる前に止めてほしい。弟です。
bw_boil | 汽缶場の種火番 | 種火番 | bw_tag #8d7a66 | 2200 | 3 | 荷札の穴が、火の粉で少しずつ広がっている。 | head=shipyard/boilers/stray who=種火番のジイ hp=1.4 by=汽缶場の新入り
> 冷えた汽缶の前で、種火を守ってるつもりでいる。近づく者は火を消しに来たと思って撃つ。火はもう、五年前に消えてる。
bw_mole | 岸壁の数え屋 | 数え屋 | bw_note #b3b8a4 | 2400 | 3 | 正の字がびっしり並び、最後の一画が書きかけだ。 | head=shipyard/mole/warden who=数え屋の男 when=heavy,night by=灯台守を待つ人
> 霧の濃い日と夜、岸壁で撃った人の数を声に出して数えている。波より大きな声で。次の数を言わせないで。
bw_prop | 羽根磨きのロク | ロク | bw_photo #b59a62 | 2700 | 3 | 磨いた真鍮に映った、ゆがんだ顔の写真。 | head=shipyard/propeller/rival who=羽根磨きのロク how=smg by=推進器棟の帳場
> 大きな羽根を磨き上げて、鏡みたいにして、覗いた客を後ろから撃つ。動き続けろ。止まると映る。
bw_tow | 水槽の主 | 水槽の主 | bw_bottle #5f8aa0 | 3300 | 4 | 瓶の水は塩辛くない。試験水槽の水だ。 | head=shipyard/towtank/warden who=水槽の主 hp=1.6 by=模型船の職人
> 波を作る機械を、ひとりで動かして見ている。息子の模型船が沈むまで動かした。機械は止めなくていい。主だけ、頼む。
bw_chain | 鎖持ちのダイ | ダイ | bw_roll #8f8a80 #3b3f45 | 3900 | 4 | 巻紙の重しに、鎖の輪がひとつ付いてきた。 | head=shipyard/chainworks/stray who=鎖持ちのダイ hp=1.9 how=rifle by=製鎖工場の相棒
> 鎖を巻いたまま寝て、巻いたまま走る。拳銃の弾は鎖ではじく。小銃で行け。ほどいてやれば、いい奴だった。
bw_sub | 潜望鏡の女 | 潜望鏡 | bw_seal #a9b7bd #33506b | 5200 | 4 | 封を切ると、丸い穴のあいた便箋が出てくる。 | head=shipyard/subshed/warden who=潜望鏡の女 how=head from=12 by=元の聴音手
> 艇庫の暗がりから、筒の先だけ出して見ている。見つけたと思ったときは、もう見つかっている。遠くから、筒の下を狙え。
bw_bridge | 跳ね橋の通行料 | 通行料 | bw_tag #b38a4c | 3100 | 4 | 領収書の束の、いちばん上に懸賞が書いてある。 | head=shipyard/bascule/rival who=橋上げの旦那 hp=1.5 when=rain,night by=渡れなかった家族
> 雨か夜に橋を上げて、渡りたければ払えと言う。払った。橋は下りなかった。対岸に母がいる。

// ------------------------------------------------------------------ 鴎崎: people with a name
bw_salt | 塩田の案山子 | 案山子 | bw_torn #d8d5c8 | 2900 | 3 | 塩を吹いた紙。折るたび、白い粉が落ちる。 | head=cape/saltpans/stray who=一体多い案山子 when=heavy,rain by=塩田の三代目
> 立ってるだけだと思うだろ。濃い霧か雨の日に数えてみろ、案山子が一体多い。多いのが、撃ってくる。
bw_gull | 鴎追いの老兵 | 老兵 | bw_photo #a7aba0 | 3500 | 4 | 若い兵隊の写真。今の顔を知る者は少ない。 | head=cape/gullrocks/warden who=鴎追いの老兵 how=sniper by=戦友の会
> 岩場の鴎を、敵だと思って撃ち続けている。弾が尽きたら、今度は人が鴎に見えるだろう。狙撃手だった男だ。同じ銃で、礼を尽くしてくれ。
bw_cable | 籠揺らしのジン | ジン | bw_card #93a08f | 3200 | 4 | 断崖の絵葉書。籠の綱のところが切り抜いてある。 | head=cape/cableway/stray who=籠揺らしのジン how=pistol hp=1.4 by=索道の油差し
> 人の乗った籠を揺らして賭けをする。綱を傷めたくない。拳銃で頼む。落ちるのは、あいつだけでいい。
bw_cove | 洞の声まね | 声まね | bw_bottle #74928c | 4100 | 4 | 瓶に耳を当てると、誰かの声がした気がする。 | head=cape/cove/rival who=洞の声まね when=night,heavy by=海女の頭
> 海食洞から、いなくなった娘の声で呼ぶ。分かっていても、足が行く。三人行った。声を、消してください。
bw_wall | 聴音壁の聞き役 | 聞き役 | bw_wire #bfc9c6 | 4600 | 4 | 受信紙の端に「コレモ キイテイル」とある。 | head=cape/soundwalls/warden who=岬の聞き役 how=head by=噂をした人
> 壁の前に座って、岬じゅうの内緒話を聞いては、話した家へ行く。この手紙を書く音も、聞かれていると思う。急いで。
bw_furn | 炉端の灰かぶり | 灰かぶり | bw_red #6f3b33 | 7200 | 5 | 封筒の裏まで煤けている。炉にくべられる寸前だった。 | head=cape/furnace/warden who=炉端の灰かぶり hp=1.8 how=shotgun by=焼かれた名簿の一人
> 検疫の名簿を、一枚ずつ焼いている男がいる。名簿がなくなれば、あの病棟には誰もいなかったことになる。私は、いた。
bw_ward | 離れ病棟の院長代理 | 院長代理 | bw_seal #d9d4c0 #7a2f2f | 9200 | 5 | 診断書の用紙だ。病名の欄に「なおす必要なし」とある。 | head=cape/farward/warden who=院長代理 hp=2 how=head by=三号室の患者
> 医者ではありません。鍵を持っていただけの人です。熱のある人から順に、外へ出しました。雪の日でした。
bw_strand | 座礁船の名ばかり船長 | 名ばかり | bw_roll #7c8a86 #2e3b3a | 8300 | 5 | 航海日誌の体裁で、罪状が日付順に並んでいる。 | head=cape/stranded/rival who=名ばかり船長 hp=1.9 from=12 by=本物の船長の娘
> 父の船を浅瀬に乗り上げさせ、父の帽子をかぶって船長を名乗っています。帽子の内側に、私の縫った名前があります。
bw_arsen | 砲台の火薬番 | 火薬番 | bw_knife #c4b48f | 8800 | 5 | 紙は砲台の扉に、小刀で留めてあった。挑発のつもりだ。 | head=cape/battery/warden who=笑う火薬番 hp=2 how=throw by=挑まれた町
> 「火には火を持ってこい」。扉にそう書いてあった。投げ物で来いということだ。望みどおりにしてやってほしい。
bw_keeper | 水門の影 | 水門の影 | bw_fold #4f6a70 | 7600 | 5 | 畳まれた紙は水に濡れていない。濡れているのは字だけだ。 | head=shipyard/drydock/rival who=水門の影 hp=2 when=night,heavy by=船大工の寄り合い
> 棟梁が守った水門を、今度は誰かが壊そうとしている。濃い霧か夜、第一乾ドックに影が立つ。俺たちは船しか直せない。あんたに頼む。
bw_moth | 灯に寄る蛾 | 灯の蛾 | bw_card #b8a98d | 6800 | 5 | 赤灯台の絵葉書。灯のところが、指の脂で透けている。 | head=port/terminal/rival who=灯に寄る蛾 hp=1.9 how=dmr by=待合室の常連
> 灯りのついた窓を選んで撃つ。新客船ターミナルの上からだ。だから町の窓は暗い。窓を、また開けたい。
bw_hq | 書かれなかった命令 | 無命令 | bw_wire #cbb9a0 | 9000 | 5 | 電文は途中で切れ、誰も受け取った記録がない。 | head=port/hq/warden who=無線手の影 hp=2 how=smg by=退官した書記
> 旧検疫本部には、出ていない命令を出たことにする男がいる。封鎖が解けない理由の半分は、あれの作文だ。
bw_first | 第一号の懸賞状 | 第一号 | bw_seal #e6dcc0 #a4803a *一 | 96000 | 6 | 封鎖後に最初に書かれた懸賞状。誰も取り下げに来なかった。 | head=cape/weather/warden who=最初の腕章 hp=2.4 how=head when=night,heavy by=霧の最初の夜の生き残り
> 白い腕章を、最初に巻いた男です。はじめは怪我人を運んでいました。二度目の夜から、運ぶ先が変わりました。測候棟で、まだ最初の腕章を巻いています。

// ------------------------------------------------------------------ things somebody wants back
bt_ring | 返してほしい浮き | 浮き | bw_note #c2c6b2 | 350 | 1 | 子供の字で、絵のほうが詳しい。 | thing=port/fishmarket/g_t_sea_bow by=魚屋の次男
> ふねの先につける、赤いかざり。市場のはこの中に、かくしました。ぼくが大きくなる前に、だれかに見つかるとこまる。
bt_photo | 焼き増しの一枚 | 一枚 | bw_photo #b7a58f | 430 | 1 | 焼き増しの依頼書。受け取りの欄だけが空いている。 | thing=port/apartments/g_dc_prints by=団地の三階
> 家族の写真を焼き増ししたまま、受け取れずにいます。三階の誰かの箱にまぎれたはず。四人で写っているのは、あれだけです。
bt_charm | お守りの行き先 | 行き先 | bw_tag #d2c79f | 360 | 1 | 荷札に「ぶじに」の三文字。 | thing=port/quay/g_sv_searoute by=船乗りの母
> 埠頭の荷の中に、息子へ送ったお守りが残っているそうです。届かなかったから帰らなかったのだと、思いたくないんです。
bt_letter | 出さなかった手紙を出す | 投函 | bw_fold #c7b9a4 | 500 | 1 | 切手の代金が、きちんと包んである。 | thing=port/office/g_dc_unsent by=郵便局の最後の一人
> 港湾管理事務所の引き出しに、出さなかった手紙があると聞きました。宛先がまだあるうちに、私が配ります。
bt_ration | 点検表の七番 | 七番 | bw_wire #c8c5ae | 540 | 1 | 七番の欄だけ、二度なぞってある。 | thing=port/clinic/g_dc_ration by=配給所の元係員
> 診療所に残った点検表に、七番の家へ配らなかった印があるはずです。配ったと、嘘をつきました。見せて、謝りに行きます。
bt_rag | 三つ編みの相棒 | 相棒 | bw_fold #c9a9a0 | 390 | 1 | 結び文が、三つ編みの形に編んである。 | thing=port/nets/g_ty_rag by=網干し場の妹
> おねえちゃんと半分こにした布の人形。網干し場でなくしました。わたしの番の日だったの。おねえちゃんには、まだ言えてない。
bt_aba | 一玉多いそろばん | 一玉 | bw_wire #c2b795 | 1260 | 2 | 勘定書きの合計が、どうしても一だけ合わない。 | thing=port/coldstore/g_of_abacus by=冷凍倉庫の帳場
> 倉庫に忘れた樺のそろばんは、玉がひとつ多い。だからうちの帳簿はいつも一だけ得をしていた。返さないと、今年は赤字だ。
bt_ferry | 連絡船の切手 | 切手 | bw_card #9db0b9 | 900 | 2 | 絵葉書に切手を貼る場所だけ、日に焼けていない。 | thing=port/linerpier/g_co_ferry by=文通の相手
> 十年、連絡船の切手で手紙をくれた人がいます。最後の返事を出したい。同じ切手が一枚あれば、どこへでも届く気がして。
bt_hana | 負けた花札 | 花札 | bw_torn #b98f6b | 820 | 2 | 破れ目の向こうに、猪と鹿がいて、蝶がいない。 | thing=port/brick/g_ty_hanafuda by=賭けをやめた男
> 煉瓦倉庫で、家まで取られた夜の札だ。あれを燃やしたら、やめられる。燃やす札がないと、やめられないんだ。
bt_seaman | 古い手帳の続き | 手帳 | bw_note #a9a38a | 1180 | 2 | 帳面の最後の行が、次の頁へ続いている。 | thing=port/crewhouse/g_dc_seaman by=手帳の持ち主の弟
> 兄の船員手帳が宿舎にあるはずです。最後の寄港地が知りたい。そこで、誰かと暮らしているかもしれないから。
bt_kokeshi | 梅のこけし | こけし | bw_red #a3474a | 1040 | 2 | 赤い封筒の中に、梅の花びらが一枚。 | thing=refinery/oldhomes/g_ty_kokeshi by=社宅の隣の子
> 潮見の社宅に置いてきた、梅のこけし。隣のおねえちゃんがくれたの。おねえちゃんの分まで、大きくなったよって見せたい。
bt_seal | 番台のあざらし | あざらし | bw_poster #a8c0c8 #4b6a78 | 1120 | 2 | 手配書の似顔絵が、ぬいぐるみだ。 | thing=port/park/g_ty_seal by=銭湯の番台
> 湯上がりの子が必ずなでていく、うちの看板だ。誰が持っていったかは聞かない。毛が薄くなっててもいい。
bt_torn | 集合写真の右半分 | 右半分 | bw_photo #b0aa96 | 1380 | 2 | 左半分だけの集合写真。肩に、知らない手が乗っている。 | thing=refinery/foam/g_dc_torn by=写真の左端の男
> 消防分署で撮った一枚の、右半分を探してる。俺の肩に手を置いてるのが誰か、どうしても思い出せない。
bt_lp | 防波堤の灯をもう一度 | もう一度 | bw_roll #b7a7b0 #5b3f55 | 1560 | 2 | 巻紙に歌詞が書いてある。三番だけ抜けている。 | thing=port/redlight/g_co_lp by=喫茶店の主人
> 店の最後の客が、三番だけ歌えずに帰った。赤灯台の灯台員が同じ盤を持ってた。三番を、覚えておきたい。
bt_jig | 千一個目 | 千一個目 | bw_tag #b4a57e | 880 | 2 | 荷札の袋に、灯台の窓が一片だけ入っている。 | thing=refinery/dispatch/g_ty_jigsaw by=足りない一片を持つ人
> 灯台の絵の、窓の一片を十年持っています。残りの九百九十九が、潮見の出荷場にあると聞きました。灯を、はめたい。
bt_medical | 往診の約束 | 約束 | bw_seal #d3d6c6 #3f7470 | 1620 | 2 | 封はまだ切られていない。宛名はナギになっている。 | thing=refinery/quality/g_t_doc_medical by=往診を待った人
> 先生の古い予定帳に、うちの番が書いてあるはずです。来なかったのは、先生のせいじゃない。それを、先生に見せてあげて。
bt_tidebook | 赤丸の日付 | 赤丸 | bw_card #8ea7b0 | 1700 | 3 | 絵葉書の潮見の空に、赤い丸がひとつ。 | thing=refinery/intake/g_dc_tide by=潮汐表の読み手
> 受入桟橋の潮汐表に、誰かが赤丸をつけた。丸の日には、決まって小舟が一艘出る。次の丸の日を知りたい。見送りたい人がいる。
bt_key | 舟宿の鏡 | 舟宿 | bw_fold #a58a70 | 1880 | 3 | 結び目に、髪の毛が一本からんでいる。 | thing=shipyard/rafts/g_tk_key by=舟宿の女将
> 客に渡す木札の鏡。最後の客が持ったまま、黒崎へ行きました。鏡を返しに来るって言ったんです。代わりに、返しに来て。
bt_tape | 聞いてはいけない笛 | 霧笛 | bw_wire #aebdb9 | 2300 | 3 | 「サイゴノ フエヲ キカセヨ」。発信局の欄は空白だ。 | thing=cape/weather/g_dc_horn by=耳のいい子の父
> 息子は、あの夜の霧笛をそらで吹く。一か所だけ違うと言って泣く。測候棟の録音で、確かめさせてやりたい。
bt_pen | 局長の署名 | 署名 | bw_seal #cfc7a8 #6a4a2a | 2500 | 3 | 封蝋は本物。差出人の名は、三年前に死んだ局長のものだ。 | thing=port/hq/g_of_fountain by=偽の署名をした男
> 局長の万年筆で、封鎖の書類に署名した。私の字だ。旧検疫本部にある筆を返してくれ。同じ筆で、取り消しの書類を書く。
bt_shell | 小唄の節 | 小唄 | bw_note #bda999 | 2050 | 3 | 五線の代わりに、猫の足跡のような印が並ぶ。 | thing=shipyard/crewhuts/g_co_shellac by=三味線の師匠
> 黒崎の工員宿舎で、祖母が録った「汐尾小唄」。節回しがどうしても違う。違うほうが正しいんだ、きっと。
bt_bell | 宿の呼び鈴 | 呼び鈴 | bw_poster #c9b27c #5e4826 | 2700 | 3 | 手配の品の絵の下に「鳴らすな、恥ずかしい」とある。 | thing=refinery/lorries/g_t_office_bell by=旅館の大番頭
> 三度鳴らすと、いなくなった若旦那が飛んで出てくる癖があった。もう一度だけ、三度鳴らしてみたい。
bt_lantern | 停泊灯の貸し主 | 貸し主 | bw_bottle #b59d5d | 2900 | 3 | 瓶の中に、灯油の匂いのする紙が二枚。 | thing=shipyard/slipway/g_lantern by=灯を貸した船頭
> 沈む船に灯を貸した。灯だけ、南船台に返しに来た奴がいる。礼を言いたいから、灯を持ってきてくれ。手の跡で分かる。
bt_silver | 銀のシラサギ | シラサギ | bw_red #7d8ba0 | 3300 | 4 | 便箋の上を、銀色の羽根が一枚すべり落ちた。 | thing=cape/gatehouse/g_co_silver by=札集めの少年の姉
> 弟が最後に欲しがっていた札です。検疫検査場で取り上げられました。箱のどこかに、まだいるはず。お墓に、並べます。
bt_case | 煙草はやめた | 煙草 | bw_knife #a39a80 | 3700 | 4 | 小刀の穴のあいた紙。柄に「やめた」と彫ってある。 | thing=shipyard/scrap/g_co_case by=元の賭場の胴元
> 銀の紙巻き入れの裏に、俺の借用書が貼ってある。黒崎の古鉄置場だ。煙草はやめた。次は借りをやめる。
bt_id | 入館証の顔 | 入館証 | bw_photo #9aa7a4 | 4400 | 4 | 証明写真の顔だけが、丁寧に削り取られている。 | thing=cape/pavilion/g_dc_idcard by=名前を変えた研究員
> 旧検疫病棟に、昔の私の入館証があります。あの名前で呼ばれると、まだ返事をしてしまう。手元に置いて、もう呼ばせません。
bt_lull | 子守歌の三番 | 子守歌 | bw_roll #c9b9a9 #6b4f5f | 3500 | 4 | 巻紙をほどくと、譜面の線だけが引いてある。 | thing=cape/pilots/g_t_doc_music by=十三番船の子の乳母
> 水先人の集落で歌われた子守歌を、あの船の子に歌いました。三番を忘れたまま、別れてしまった。思い出して、沖へ届くように歌います。
bt_boat | 通学船の鈴 | 鈴 | bw_card #a7b7c4 | 5000 | 4 | 通学船の絵葉書。窓のひとつに、自分の名前が書いてある。 | thing=cape/stranded/g_t_souv_boat by=通学船の最後の子
> 鈴が鳴るのは、全員乗った合図でした。最後の日、私は遅れて、鈴を聞いていません。一度だけ、鳴らしてから返します。
bt_reel | 上映されなかった缶 | 上映 | bw_seal #b9b2a0 #2f3d55 | 6500 | 5 | 封の中は映画の切符が一枚。日付は封鎖の翌日だ。 | thing=cape/soundwalls/g_dc_reel by=映画館の映写技師
> 封鎖の翌日にかけるはずだった記録映画。客は来た。缶が来なかった。十年遅れでいい、町の壁に映したい。
bt_tram | 市電七号、回送 | 七号 | bw_tag #7fa08a | 5600 | 4 | 荷札の行き先が「車庫」から「家」に直してある。 | thing=port/roundhouse/g_co_tram by=七号の運転手
> 最後の市電を運転したのは俺だ。模型は会社がくれた。扇形車庫に忘れてきた。あれに、孫を乗せる約束をしたんだ。
bt_bottle | 返事の返事 | 返事 | bw_bottle #8fb0a0 | 3800 | 4 | 瓶の中の紙に、知らない子の字で「まだいますか」。 | thing=cape/gullrocks/g_dc_bottle by=岬の向こうの子
> びんの手紙を出したら、返事が岩場に流れついたって聞いたの。とりに行けないから、かわりに読まないで持ってきて。
bt_master | 航海日記の余白 | 余白 | bw_note #a7b0a6 | 7000 | 5 | 余白に「まだ間に合う」と書いた頁だけが切り取られている。 | thing=shipyard/subshed/g_t_doc_master by=実習生の生き残り
> 実習船は沈んだことになっている。潜水艇庫に隠れた日記には、沈む前の日付で救助の時刻が書いてあるそうだ。書いたのは誰だ。

// ------------------------------------------------------------------ dares
bd_park | 公園まで競走 | 競走 | bw_note #cbd0b8 | 320 | 1 | 子供の字だが、賞金の桁は本物だ。 | dare=visit/port/park,apartments under=10 by=公園の三輪車
> だんちから、こうえんまで行って、十分でかえれる？　ぼくのおこづかい、ぜんぜんへってないから、だいじょうぶ。
bd_hush | 眠る赤子の町内 | 町内 | bw_fold #d9cdbb | 460 | 1 | 結び文の中に「しーっ」とだけ書いた紙がもう一枚。 | dare=out/port hush=1 by=長屋の母たち
> 今夜だけ、霧浜で一発も撃たずに帰ってきて。十一人、やっと寝かせたの。起こした人には、代わりに子守りをしてもらいます。
bd_fish | 朝市まで四十秒 | 朝市 | bw_torn #b7c3b9 | 400 | 1 | 魚の鱗で「早い者勝ち」と書いてある。 | dare=visit/port/fishmarket stay=40 by=せり人の見習い
> 旧魚市場の真ん中に四十秒立てたら、せり人として認めてやるって言われた。怖くて無理だ。先に立って、平気か教えてくれ。
bd_out | 無傷の上着 | 上着 | bw_tag #bfae8a | 520 | 1 | 仕立ての札に「穴なし」と赤い判。 | dare=out/port whole=40 by=仕立て屋の見栄
> うちの上着は弾を通さねえって言っちまった。傷は四十まで。それで霧浜から帰ってきたら、宣伝に使わせてくれ。
bd_ferry | 沖の渡し場の賭け | 渡し賭け | bw_card #86a0ab | 470 | 1 | 渡し舟の絵葉書に「来ない」と「来る」、票が同じだけ並ぶ。 | dare=via/port/outer_ferry by=桟橋の賭け仲間
> 沖の渡し場から帰ってくる奴がいるか、全員で賭けた。全員「いない」に張ったんで、賭けにならん。いてくれ。
bd_tunnel | 隧道の数え歌 | 数え歌 | bw_photo #8d938c | 560 | 1 | 隧道の写真。入口に小さな花が置いてある。 | dare=via/port/tunnel peace=1 by=隧道守の娘
> 父は隧道で誰も傷つけずに人を通しました。誰も倒さずに、あの道から帰ってきてください。数え歌が、終わります。
bd_pier | 渡し舟の空席 | 空席 | bw_wire #b9c7c4 | 440 | 1 | 「キャク ヒトリ ノセタシ」。電報代のほうが高そうだ。 | dare=via/port/pier by=渡し舟の船頭の孫
> じいちゃんの渡し舟に、ここ何日もお客がいません。今日は一人乗ったと、言わせてあげたいんです。帰りはあの舟で、お願いします。
bd_rainy | 雨乞いの礼 | 雨乞い | bw_poster #8fa9b8 #33505e | 1000 | 2 | 手配書の体裁で、尋ね人の欄に「雨」とある。 | dare=out/port when=rain,night by=雨乞いの婆さま
> 雨か夜の霧浜から帰ってきた者に、礼をする決まりでね。雨はうちの神さまだ。誰も帰ってこないと、罰あたりになる。
bd_three | 三つの灯 | 三つの灯 | bw_seal #c8b27f #8a5a2a | 1480 | 2 | 封蝋が三つ並んでいる。ひとつ押し忘れて、手書きだ。 | dare=visit/port/silo,nets by=灯を数える人
> サイロ群と網干し場、両方の非常灯がまだ点いているか、一晩で見てきて。点いていたら、もう一つはあなたの家の窓です。
bd_brick | 煉瓦倉庫の一分 | 一分 | bw_torn #a7705c | 1020 | 2 | 煉瓦の粉で赤い。「一分」の字だけ太い。 | dare=visit/port/brick stay=60 by=倉庫街の元番犬係
> あそこに一分いられた人間はいないって言ったら、笑われた。笑った奴の分まで、俺が賞金を出す。
bd_pistol | 拳銃だけの三人 | 三人 | bw_knife #b4a68c | 1350 | 2 | 小刀は安物だが、刺し方がうまい。 | dare=kill/port/stray n=3 how=pistol by=拳銃しか持たない男
> 長物は邪道だ。霧浜で、拳銃で三人。できたら、俺の看板をやる。看板には「できる」とだけ書いてある。
bd_fast | 七分の出前 | 出前 | bw_tag #c98f5a | 1280 | 2 | 荷札に丼の絵。汁はこぼれていない。 | dare=out/port under=7 by=出前の長助
> 七分で霧浜から戻れるなら、のびない麺を届けられる。うちは「七分で届く」が看板だ。嘘にしたくない。
bd_hill | 社宅の山道で | 山道 | bw_photo #9aa58a | 1420 | 2 | 山道の写真の裏に、母の字で「気をつけて」。 | dare=via/refinery/outfall whole=90 by=社宅で育った人
> 西放水路から帰る夢を、毎晩見ます。夢では必ずけがをする。あまり傷を負わずに、本当に帰れるところを見せてください。
bd_tanks | 油槽を撃つな | 油槽 | bw_wire #c4b48c | 1650 | 2 | 「ウツナ」が三度打たれ、三度目だけ大きい。 | dare=out/refinery hush=1 by=油槽の設計者
> あの油槽は、一発で町ごと飛ぶ。計算したのは私だ。潮見から、一発も撃たずに帰れる人が一人いれば、私は眠れる。
bd_yard | 掛け時計の遅れ | 遅れ | bw_note #b6ab8d | 1750 | 3 | 時刻の欄が、十二分ずつずれている。 | dare=out/shipyard under=12 by=黒崎の時計係
> 黒崎の時計は十二分遅れていた。だから全員、十二分余計に働いた。十二分で行って帰って、取り返してほしい。
bd_dock | 沈んだ床に一分半 | 一分半 | bw_bottle #6f8f98 | 1900 | 3 | 瓶の底に、乾いた船底の塗料がこびりついている。 | dare=visit/shipyard/drydock stay=90 by=船名を書いた職人
> 第一乾ドックの床に、わしが書いた船名がある。一分半あれば読める。読んだら、声に出してやってくれ。それで船は浮かぶ。
bd_shot | 散弾の礼儀 | 礼儀 | bw_poster #a69a88 #4f3a2f | 2150 | 3 | 手配書に「誰でもよい」と書いてある。ひどい話だ。 | dare=kill/refinery/stray n=4 how=shotgun by=猟師の隠居
> 若い者は遠くから撃って、知らん顔をする。潮見で四人、散弾で向き合ってこい。顔を見た相手のことは、忘れんものだ。
bd_dark | 灯なしの製油所 | 灯なし | bw_red #3f4a55 | 2350 | 3 | 封筒も便箋も紺色で、白い鉛筆で書いてある。 | dare=visit/refinery/control when=night,heavy by=停電の夜の当直
> 濃い霧か夜に、中央制御棟まで行って帰ってきてほしい。あの夜、私は逃げた。行って帰れる道だったと、分かればいい。
bd_bones | 頭だけを二人 | 頭二人 | bw_knife #9b9f9c | 2450 | 3 | 刃先で刻んだ字。読みにくいが、間違いはない。 | dare=kill/shipyard/warden n=2 how=head by=鉄兜を割った女
> 腕章の鉄兜は割れないと、あいつらは信じてる。黒崎で二人、頭を撃って割ってみせて。信じてるものが割れる音を、聞かせたい。
bd_mooring | 杭の上の鴎 | 杭の鴎 | bw_card #9fb3ad | 1980 | 3 | 杭と鴎の絵葉書。鴎のほうが大きく描いてある。 | dare=via/shipyard/mooring when=rain,night,heavy by=鴎を描く画家
> 沖の係船杭に鴎がとまるのは、晴れた日だけらしい。荒れた日に、あの杭から帰ってみて。鴎の気持ちを描きたい。
bd_four | 四人の静かな帰り道 | 静か | bw_fold #a3aaa0 | 2600 | 3 | 四人分の名前のうち、三つに線が引いてある。 | dare=out/refinery peace=1 by=四人目
> 四人で出て、三人が撃ち合いで死んだ。撃たなければ帰れたのか、ずっと考えてる。潮見から、誰も倒さずに帰ってきてくれ。
bd_scrap | 古鉄の山と乾いた船 | 乾いた船 | bw_roll #a88f6c #6a4a30 | 2800 | 3 | 巻紙の地図は、二か所だけ色が塗ってある。 | dare=visit/shipyard/scrap,breakers by=解体屋の息子
> 古鉄置場と解体浜を一度に回ると、親父が最後に壊した船の、船首と船尾が見える。離れ離れで、かわいそうだ。両方に会ってきてくれ。
bd_tide | 潮の高さを二度 | 潮二度 | bw_note #93a8a4 | 2700 | 3 | 目盛りの表に、空欄がふたつだけ残っている。 | dare=visit/cape/tidegauge,seawall by=検潮所の代理
> 検潮所と南防潮堤、両方の水の高さを同じ日に見てきてほしい。父がつけていた表の、最後の二ますが空いている。そこだけ埋めたい。
bd_cape | 検疫門の先の静けさ | 門の先 | bw_seal #b7c2b8 #4f5f3f | 3200 | 4 | 封を切ると、潮の匂いと、乾いた葉が一枚。 | dare=out/cape hush=1 by=門番だった男
> 門を開けるなと言われて、開けなかった。撃つなとは、言われなかった。鴎崎から、一発も撃たずに帰ってこられる人に、門の鍵を譲る。
bd_grave | 墓守の半日 | 墓守 | bw_photo #8f9a8a | 3400 | 4 | 丘の写真。草が刈ってある列と、ない列がある。 | dare=visit/cape/graves stay=90 peace=1 by=腰を痛めた墓守
> 丘の無縁墓地に一分半。草はいい。立って、風の向きを見て、帰ってきてくれ。その間、誰とも争わずに。墓守の仕事は、それだけだ。
bd_sniper | 遠い約束 | 約束遠し | bw_wire #b0bcc2 | 3900 | 4 | 距離だけが書かれた電報。「ジュウロク メートル」。 | dare=kill/shipyard/any n=3 from=16 by=眼鏡屋
> 黒崎で三人、十六メートル以上離れて。うちの眼鏡が本当に見えるのか、一度も確かめてもらったことがない。
bd_night | 岬の夜警代理 | 夜警 | bw_torn #6d7c88 | 4200 | 4 | 夜警の当番表だ。今夜の欄だけ、誰の名もない。 | dare=visit/cape/depot,gatehouse when=night,heavy by=夜警の妻
> 夫は、濃い霧でも夜でも、消毒倉庫区と検疫検査場を必ず続けて回りました。今夜の当番が空いています。一度だけ、代わってください。
bd_wound | 傷の数え方 | 傷の数 | bw_tag #b97d6a | 4500 | 4 | 札の裏に、絆創膏が一枚貼ってある。 | dare=out/shipyard whole=50 by=包帯を巻き続けた人
> 黒崎から帰った人の傷を、ずっと数えてきました。五十より少ない人を、まだ巻いたことがありません。一度でいい、手を休めたい。
bd_stairs | 南階段の返事 | 南階段 | bw_bottle #9ab0b8 | 4800 | 4 | 瓶に詰めた紙に、階段の段数が書いてある。百八段。 | dare=via/cape/seawall_stairs peace=1 by=階段を数える兄弟
> 南防潮階段は百八段。誰かを倒した日は、一段多く感じる。誰も倒さずに下りてきて、本当の数を教えてくれ。
bd_tower | 灯の下の一分 | 灯の下 | bw_roll #d0c08a #7a6030 | 6600 | 5 | 巻紙の端が、ほんの少し明るい。気のせいではない。 | dare=visit/cape/lighthouse stay=60 by=元の灯台見習い
> 鴎崎灯台の中で一分、じっとしていてほしい。見習いのころ、一分立てたら一人前と言われた。私は四十秒で逃げた。続きを、頼む。
bd_ghost | 誰も見なかった客 | 見ず客 | bw_red #9aa3a0 | 8000 | 5 | 封筒は白紙。光にかざすと、賞金の額だけが浮かぶ。 | dare=visit/cape/farward hush=1 by=見て見ぬふりの会
> 離れ病棟まで行って、一発も撃たずに帰ってきた者がいたとして、我々は見ていない。金だけが、なぜか机の上にある。
bd_hundred | 九分の岬 | 九分 | bw_knife #b9b49a | 8600 | 5 | 突き刺さった小刀の柄に、九つの刻み目。 | dare=out/cape under=9 whole=90 by=岬の早駆け
> 九分で岬を抜け、傷は九十まで。俺の記録だ。破られるのを、もう五年待ってる。待つのは走るより、つらい。
`;

const num = (v) => (v === undefined ? undefined : +v);
const only = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
/** how=head or the class of a gun, when=…, and the rest of what is asked of the way */
function terms(x) {
  const when = x.when && String(x.when).split(',');
  return only({
    when, head: x.how === 'head' || undefined, wclass: x.how && x.how !== 'head' ? x.how : undefined, from: num(x.from),
    hush: x.hush ? true : undefined, peace: x.peace ? true : undefined, whole: num(x.whole), under: num(x.under), stay: num(x.stay),
  });
}
function goalOf(x) {
  if (x.head) { const [map, zone, faction] = x.head.split('/'); return { map, type: 'wanted', zone, faction, name: x.who, ...only({ hp: num(x.hp) }), ...terms(x), n: 1 }; }
  if (x.thing) { const [map, place, item] = x.thing.split('/'); return { map, type: 'handover', item, place, n: 1 }; }
  const [kind, map, at] = x.dare.split('/'), t = terms(x);
  if (kind === 'visit') return { map, type: 'visit', zones: at.split(','), ...t, home: true, n: 1 };
  if (kind === 'via') return { map, type: 'extract_via', extract: at, ...t, n: 1 };
  if (kind === 'kill') return { map, type: 'kill', ...(at === 'any' ? null : { faction: at }), ...t, n: num(x.n) };
  return { map, type: 'extract', ...t, n: 1 };
}

// the letters themselves: the line with > belongs to the one above it
const lines = [], said = [];
for (const l of TEXT.split('\n')) if (l[0] === '>') said.push(l.slice(1).trim()); else lines.push(l);
let i = 0;
const list = table('slip', lines.join('\n'), (x) => ({ slip: 'bounty', bounty: { goal: goalOf(x), by: x.by, text: said[i++] } }));
// no two of a kind of paper in a row with the same picture (js/render/ico_dawnbounty.js has so many of each)
const DRAWN = { bw_poster: 4, bw_torn: 2, bw_photo: 3, bw_tag: 2, bw_fold: 2, bw_card: 3, bw_wire: 2, bw_note: 3, bw_red: 2, bw_bottle: 2, bw_seal: 2, bw_roll: 2, bw_knife: 2 }, seen = {};
for (const d of list) d.iv = (seen[d.icon] = (seen[d.icon] ?? -1) + 1) % DRAWN[d.icon];
export default list;
