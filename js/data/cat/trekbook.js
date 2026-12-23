// FOGLINE — 渡りの支度: the handbooks. Read at home, each teaches one skill. The format is described in docs/CATALOG.md, the plan of the chapter in docs/CODEX_ITEMS.md.
import { table } from './row.js';

export default [
  ...table('valuable', `
    // teach=<skill>:<points>:<up to this level>
    @ cat=book kg=0.3
    hb_pistol | 夜警の拳銃教本 | 拳銃教本 | kb_slim.0 #3f5a63 #c6d0c4 *ring | 3900 | 3 | 片手で構えた絵には、すべて大きく×が付いている。最後の章だけ手あかで黒い。 | teach=pistol:30:15
    hb_smg | 船倉での短機関銃術 | 船倉射撃 | kb_slim.1 #4b5a46 #d6b468 *bars | 4200 | 3 | 狭い通路での撃ち方を図で示す。「弾をまく者から先に倒れる」と始まる。 | teach=smg:30:15
    hb_shot | 猟師の散弾覚え帳 | 散弾覚え | kb_slim.2 #6a4a2c #e2c673 *crane | 3700 | 3 | 鴨を撃つための本。港で拾った者は、間合いの話だけをくり返し読む。 | teach=shot:30:15
    hb_rifle | 小銃手の手引き | 小銃手引 | kb_thick.0 #5a6048 #c8a76c *cross | 5200 | 3 | 分解図の横に、前の持ち主の字で「まず息をしろ」と書き足してある。 | teach=rifle:30:15
    hb_far | 風を読む射手の帳面 | 射手帳面 | kb_thick.2 #2f4a5c #c6d0c4 *eye | 5600 | 3 | 距離と風の表が百七十段。最後の段だけ、霧の日の欄が空いている。 | teach=far:30:15
    hb_load | 目隠し装填の練習帳 | 装填練習 | kb_slim.3 #59646a #d7af76 *band | 4100 | 3 | 挿絵の男は、どの頁でも目を閉じている。弾詰まりの章は「耳で直せ」と一行。 | teach=load:30:15
    hb_carry | 荷役組合の背負い方 | 背負い方 | kb_thick.1 #7a5a34 #e5daba *mount | 3300 | 3 | 腰を落とす、息を吐く、文句は言わない。三か条の下に六十人の署名。 | teach=carry:30:15
    hb_run | 波止場駅伝の練習帳 | 駅伝帳 | kb_scroll.2 #983b2e #ecc498 *arrow | 3400 | 3 | 毎朝の距離と脈が並ぶ。白潮の前の日まで、一日も抜けていない。 | teach=run:30:15
    hb_wear | 防具の着こなし講座 | 着こなし | kb_thick.3 #60594d #b5bfb4 *shield | 4800 | 3 | ひもの締め方だけで四十頁。笑った者から順に、あざを作ったという。 | teach=wear:30:15
    hb_food | 船の料理番の飯づくり帳 | 飯づくり | kb_slim.1 #a64a38 #e5daba *fish | 3500 | 3 | 水の足りない船の三十日分。塩の量だけは、赤い字で二度も念を押してある。 | teach=food:30:15
    hb_heal | 港の応急手当て図解 | 手当図解 | kb_thick.0 #388277 #ecc498 *x | 5400 | 3 | 血の止め方を六枚の絵で教える。絵の船員は、どの絵でも笑っている。 | teach=heal:30:15
    hb_search | 港の検査官の目の付け所 | 検査官本 | kb_binder.0 #496882 #d6b468 *key | 5900 | 3 | 二重底、にせの荷札、空の樽。隠す側の工夫が一冊にまとまっている。 | teach=search:30:15
    hb_lock | 錠前屋の見習い帳 | 錠前帳 | kb_slim.3 #534844 #b38f5c *gear | 5700 | 3 | ばねの硬さを音で書き分けた帳面。師匠の朱書きは、いつも「急ぐな」。 | teach=lock:30:15
    hb_quiet | 足音を消す歩き方 | 歩き方 | kb_scroll.0 #44626b #acbebd *cat | 4600 | 3 | 踊りの教室の教本。「かかとから下ろすな」の一行に、誰かが線を引いた。 | teach=quiet:30:15
    hb_ear | 無線室の聞き取り練習帳 | 聞取練習 | kb_slim.2 #6d5f7c #c6d0c4 *wave | 4900 | 3 | 雑音から声を拾う練習が百問。答え合わせの頁は、破られている。 | teach=ear:30:15
    hb_throw | 的当て名人の投げ方 | 投げ方 | kb_slim.0 #b97836 #e8d6a3 *star4 | 3600 | 3 | 縁日の景品を一人で空にした男の本。腕より、足の置き場の話が長い。 | teach=throw:30:15
    hb_deal | 魚市場のまけさせ方 | まけさせ | kb_scroll.1 #356553 #d6b468 *crab | 4400 | 3 | 買い手と売り手の問答が五十番。負けるときの引きぎわまで書いてある。 | teach=deal:30:15
    hb_craft | 直し物係の手控え | 手控え | kb_thick.2 #8d978d #556f6d *hex | 4300 | 3 | ねじの締め加減を魚の硬さで書き分ける。読み終える頃には腹が減る。 | teach=craft:30:15
    hbx_rifle | 射撃教官の覚え書き | 教官覚書 | kb_binder.1 #5a6048 #d7af76 *tri | 17800 | 4 | 本にならなかった最後の章。構えの話は半分で、残りは撃たずに済ませる話。 | teach=rifle:80:25
    hbx_load | 早込め名人の口伝 | 口伝 | kb_binder.2 #59646a #ecc498 *bolt | 15600 | 4 | 語りを書き起こした三十枚。弾倉の重みで残りを当てる話から始まる。 | teach=load:80:25
    hbx_search | 密輸屋の隠し場所一覧 | 隠し場所 | kb_scroll.0 #496882 #e2c673 *check | 21400 | 4 | 品の大きさごとに隠し場所が並ぶ。三割には、すでに線が引かれている。 | teach=search:80:25
    hbx_quiet | 霧の中の歩哨覚え書き | 歩哨覚え | kb_binder.0 #44626b #c79f66 *moon | 18900 | 4 | 見張る側が書いた本なので、見つからない歩き方がいちばんくわしい。 | teach=quiet:80:25
    hbx_heal | 執刀医の夜間記録 | 執刀記録 | kb_thick.3 #388277 #d7af76 *heart | 52000 | 5 | 明かりのない手術室での四十夜。迷ったところほど、字が小さくなっている。 | teach=heal:80:25
    hbx_lock | 金庫番が最後に教えた子 | 金庫番 | kb_scroll.1 #534844 #e2c673 *crown | 56000 | 5 | 開けてはならない扉の開け方。末尾に「閉め方も覚えろ」とだけある。 | teach=lock:80:25
  `),
];
