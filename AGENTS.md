# AGENTS.md — FOGLINE 開発ルール（Codex・Claude 共通）

Codex は作業の最初にこのファイルを自動で読みます。Claude は `CLAUDE.md` からこのファイルを読みます。
どちらが作業しても、同じルールで main を育てていきます。

## このプロジェクト
- **FOGLINE（フォグライン）**：見下ろし型の PvE エクストラクション・シューター。スマホ・iPad・パソコンのブラウザで遊べ、タッチ、キーボードとマウス、コントローラーのどれでも操作できる。HTML5 Canvas 2D と DOM の UI、プレーンな ES Modules。ビルドなし、依存ライブラリなし、package.json なし。画面の文言は日本語。
- **Codex が次にする仕事は `docs/CODEX_NEXT.md`**（主担当の Codex が、仕事が1つ終わるたびに書き直す）。オーナーから別の指示がなければ、上から順に始める。
- 現状・既知の課題・次のタスクは `docs/HANDOFF.md`、仕様と API は `docs/SPEC.md`。**作業を始める前に両方を読む。** 体・銃の部品・投げ物・鍵・商人・治療・保険・図鑑に触れるときは `docs/SYSTEMS.md`、アイテムを足すときは `docs/CATALOG.md`、音を足すときは `docs/SOUNDS.md` も読む。
- 起動：`node tools/serve.mjs 8080` → http://localhost:8080/（`?dev` でデバッグ API、`?scene=raid` ですぐレイド）

## 作業の流れ
1. **最新の main から始める**（`git fetch origin main` のあと `origin/main` からブランチを切る）。古い版から始めると、別の人の変更とぶつかる。
2. 作業用のブランチで変更し、下の「テスト」をすべて実行する。途中で main が進んだら、プルリクエストの前に取り込む。
3. プルリクエストを作る。説明欄には、変更点の要約、各テストの結果（実行できなかったものは「未実行」と理由）を書く。画面を変えたときはスクリーンショットも付ける。
4. オーナーが GitHub でマージする。オーナーから「まとめて入れてよい」と言われたら、主担当の Codex が1つにまとめて main に入れてよい。体制と分担は `docs/HANDOFF.md` §0.6 と §3。
5. 仕様や状況が変わったら、同じプルリクエストで `docs/HANDOFF.md`（やったこと・既知の課題・次のタスク）と `docs/SPEC.md` も直す。
6. 遊べる版のうち、claude.ai のアーティファクトは Claude だけが更新できる。Claude が使えないあいだは、ふつうのウェブサイト（GitHub Pages。オーナーが一度だけ設定を入れる）で遊ぶ。main に入ったものが、そのまま出る（`docs/HANDOFF.md` §0.5）。

## 必ず守ること
- **独自性**：既存のゲームの名前・キャラクター・マップ・見た目・音楽を再現しない。固有名詞はすべてオリジナルにする。
- **依存を増やさない**：npm パッケージ、package.json、ビルド工程、CDN や外部サーバーからの読み込みを足さない。アーティファクトでは外部への通信ができない（フォントも同梱している。下の「フォント」）。
- **置くファイルの形式**：画像は PNG・JPEG・WebP、音は MP3、フォントは woff2 だけ。claude.ai は、外の人に見せる前にファイルを1つずつ検査する。検査できない形式が1つでも混ざると、招待した人も開けなくなる（`tests/served.test.mjs`）。
- **セーブを壊さない**：`js/core/save.js`（クラウド同期と衝突の解決）は、必要なときだけ最小限に変え、`tests/sync.e2e.mjs` と `tests/tabs.e2e.mjs` を必ず通す。プロフィールの形を変えたら、`js/game/profile.js` の `migrate()` で古いセーブを読めるようにする。
- **テストを消さない・条件を緩めない**。仕様を変えて期待値が変わるときだけ直し、理由をプルリクエストに書く。
- **個人情報を入れない**：このリポジトリは公開されている。コミットの作者は `fogline-dev <dev@fogline.local>` にする（作業の最初に `git config user.name "fogline-dev"` と `git config user.email "dev@fogline.local"`）。名前・メールアドレス・トークン・鍵を、コード・コミット・ドキュメントに書かない。
- 大きな変更（新しい仕組み、セーブ形式、経済バランスの大幅な変更）は、プルリクエストを分けて小さくする。

## 画面の文言
- 日本語で短く、くだけすぎない。確認ダイアログは敬体（〜しますか？／〜です）。それ以外のボタン・説明・トーストは、常体か体言止め。
- 用語：セーフポーチは「倒れても残る」、品物の助数詞は「点」、制御盤は「起動する」、体力は「HP」、「全部」は「すべて」、赤い灯は「発炎筒」（「発煙筒」とは書かない）、出口は「脱出地点」、鍵のかかった部屋は「保管庫」。プレイヤーの呼び名は出さないか「客」「同業者」（「ランナー」は他のゲームの用語なので使わない）。使わない語は `tests/words.test.mjs` が見つける。
- 拠点の画面の文は、`js/ui/dialog.js` の `ph()`（見出しやラベル）、`nm()`（品物の名前）、`tx()`（説明文）に通す。行の終わりに1文字だけ残らず、値段やカタカナの語が途中で切れない。`tx()` は文節で折り返す。`ph()` は句読点と `|` の所でだけ折り返すので、狭い列に長い句を置くときは `|` を足す。
- **コントローラーでも操作できること**：押せる物は `<button>` で作る。新しい画面は `tests/pad.e2e.mjs` の `SCENES` に足す（決まりは `docs/SYSTEMS.md` §17）。キーボードも同じ枠を動かすので、これで両方に届く。文の中のボタンやキーは `signed()` で書く。
- **大きい画面でも崩れないこと**：iPad とパソコンでは、同じ配置を大きく描く。`getBoundingClientRect()` や `clientX` は `js/core/scale.js` の `rectOf()`・`lay()` で直してから使い、CSS では `vw`・`vh` の代わりに `var(--vw)`・`var(--vh)` を使う（`docs/SYSTEMS.md` §19）。
- 狭い場所（ボタン、チップ、HUD）からはみ出さないか、`node tools/smoke.mjs --shots` の画面写真（`.shots/`）で確かめる。

## フォント
- `assets/fonts/` の woff2 は、ゲームで使う文字だけに絞った Google Fonts（SIL OFL 1.1）のサブセット。**新しい漢字やかなを画面に足すと、その文字だけ別のフォントで表示される。**
- `node tools/fontcheck.mjs` で、足りない文字を確かめる（`node --test` の `tests/fonts.test.mjs` でも検査される）。
- 足りないときは、サブセットを作り直す：
  1. `node tools/fontcheck.mjs --chars > chars.txt`
  2. 元のフォント（Zen Kaku Gothic New の Regular・Medium・Bold、Dela Gothic One、Big Shoulders Display）を Google Fonts（github.com/google/fonts の `ofl/`）から入手する。
  3. `pip install fonttools brotli` のあと、フォントごとに
     `pyftsubset 元のフォント.ttf --text-file=chars.txt --layout-features='*' --flavor=woff2 --output-file=assets/fonts/今と同じファイル名.woff2`
  4. `node tools/fontcheck.mjs` が PASS になることを確かめる。`chars.txt` はコミットしない。

## テスト（プルリクエストの前にすべて実行）
`node tools/testall.mjs` が、下の表のものをまとめて走らせる（3本を並べて1〜2時間。`--only=<名前の一部>` で選べる。落ちたものは最後に1つずつやり直し、2回とも落ちたら終了コード1）。1つずつ実行するときは表のコマンドを使う。

| 内容 | コマンド |
|---|---|
| 単体テスト（フォント検査を含む） | `node --test tests/*.test.mjs` |
| マップ検査（5マップ） | `node tools/mapcheck.mjs` |
| アイテム検査 | `node tools/catlint.mjs`、`node tools/mkbarter.mjs --check`、`node tools/balance.mjs`（同じ強さの品、安い品にすべて負ける品、値段の外れ） |
| シミュレーション | `node tests/sim.test.mjs` |
| 敵AI | `node tests/ai.test.mjs` |
| 難度と収支の測定（マップ・敵・装備・値段を変えたときだけ。合否はなく、数字を `docs/SYSTEMS.md` §14 と比べる） | `node tools/autoplay.mjs <マップ> 150`、`node tools/career.mjs --n=12 --raids=30`。2〜4人のレイドは `node tools/coplay.mjs <マップ> 40 --party=2..4`（ページどうしの食い違いも見つけ、あれば終了コード1） |
| E2E（Chromium で iPhone 横・縦・デスクトップ。画面写真は `.shots/`） | `node tools/smoke.mjs --shots` |
| タッチ・キーボード・コントローラーの入力 E2E | `node tests/input.e2e.mjs` |
| キーボードだけ、またはマウスで遊ぶ E2E | `node tests/keys.e2e.mjs` |
| コントローラーだけで遊ぶ E2E（5つの画面サイズ。すべての画面で、押せる物のすべてに枠が届くか） | `node tests/pad.e2e.mjs` |
| セーブ同期 E2E、2つのタブで開いたときの E2E | `node tests/sync.e2e.mjs`、`node tests/tabs.e2e.mjs` |
| 回線を確かめる画面 E2E（2つのページ。部屋は `tests/fakeroom.mjs` が代わりをする） | `node tests/line.e2e.mjs` |
| 仲間と出撃する E2E（3人が集まって歩いて部屋へ戻るまで、部屋、2つのページで同じマップを歩く、仲間の見え方、倒れた人を助け起こす、合図、本番のレイドの始まりと終わり） | `node tests/together.e2e.mjs`、`devices.e2e.mjs`、`coop.e2e.mjs`、`walk.e2e.mjs`、`mates.e2e.mjs`、`down.e2e.mjs`、`calls.e2e.mjs`、`coraidend.e2e.mjs`（どれも `tests/`） |
| 招待された人のセーブと引き継ぎコード、友達を誘うボタンとふつうのウェブサイト（ホーム画面、1つ下のフォルダー）の E2E | `node tests/friend.e2e.mjs`、`node tests/invite.e2e.mjs` |
| 隠れ家 E2E | `node tests/hideout.e2e.mjs` |
| 更新案内・作業台・図鑑、調査、地域限定の幻、漂着物の交換、「詰めて取る」の E2E | `node tests/release.e2e.mjs`、`dive.e2e.mjs`、`tide.e2e.mjs`、`salvage.e2e.mjs`、`repack.e2e.mjs`（どれも `tests/`） |
| 予報と通信室 E2E（出撃の画面が知らせたとおりのレイドが始まる。中断・マップの変更・始められなかった出撃のあとも） | `node tests/intel.e2e.mjs` |
| 拠点・リザルト・レイドの状態表示とヒントの E2E（13の画面サイズ、ノッチの余白、動きを減らす設定） | `node tests/hub.e2e.mjs` |
| 遠凪環礁 E2E（カードキーを拾ってから、出撃の確認、引き返す、4人の頭目、秘宝級、脱出、図鑑まで） | `node tests/atoll.e2e.mjs` |
| 霧中通信 E2E（4マップで受信から納品まで） | `node tests/signal.e2e.mjs` |
| タイトル・曲・記録・リザルト E2E | `node tests/presentation.e2e.mjs` |
| レイドの HUD の重なり・はみ出し（全サイズ・左右・大きさ 3 段階、`--shots=<dir>` で画像） | `node tests/hudlayout.mjs` |
| すべての画面を iPad とパソコンの 19 の窓で（はみ出し、文字と押せる大きさ、押した場所、ドラッグ。`--group=ipad`・`split`・`pc`・`wide`） | `node tests/screens.e2e.mjs` |
| レイドの HUD E2E（手当て・投擲・弾詰まり・警告を実際のタップで） | `node tests/hud.e2e.mjs` |
| 持ち物の E2E（一杯の倉庫で、絞り込み・検索・整理・まとめ売り・銃の改造・ドラッグ。6つの画面サイズ、文字切れ） | `node tests/inv.e2e.mjs` |
| 音（全効果音と曲の音量・途切れ） | `node tools/audiocheck.mjs --quiet` |
| WebKit（Safari と同じ系統のエンジン。入っていなければ飛ばす） | `node tests/webkit.e2e.mjs` |

- E2E には Playwright と Chromium が要る。リポジトリには追加しない（package.json を作らない）。WebKit の検査だけは Playwright を使わず、`apt-get install -y --no-install-recommends webkit2gtk-driver xvfb` で動く。

## ファイルの地図
| 場所 | 中身 |
|---|---|
| `js/main.js` | 起動、画面の切り替え、出撃 |
| `js/core/` | セーブ（save.js）、引き継ぎコード（copy.js）、タブをまたいだレイドの持ち主（oneraid.js）、入力（input.js）、キーとその割り当て（keys.js）、コントローラー（pad.js）、大きい窓での拡大（scale.js）、効果音（audio.js、samples.js）、曲（music.js、score.js）、イベント、共通処理 |
| `js/raid/` | レイド本体（raid.js）、人（actor.js）と体（body.js）、敵AI、戦闘、投げ物（throw.js）、鍵（lock.js）、プレイヤー、演出（present.js）と鳴り続ける音（soundscape.js）、霧中通信（signal.js）、封鎖物資箱（supply.js）、その2つが共有する処理（container.js）、調査（dive.js）、銃の持ち味（traits.js）、腕前のために行いを数える（deeds.js）、1つのレイドに複数人（party.js） |
| `js/net/` | ほかの人のページとの回線：部屋（room.js）、回線の試し（linetest.js）、集まる（lobby.js）、レイドで送る中身（codec.js）、いつ送りいつ見せるか（link.js）、誰が敵を動かすか（seat.js）、人（coraid.js）と同じ世界（coworld.js） |
| `js/world/` | マップ、経路探索、視界 |
| `js/render/` | 描画。人物は folk.js、煙と霧は soft.js・haze.js・thrown.js、製油所の設備は refinery.js、造船所の設備は shipyard.js、検疫岬の設備は cape.js、受信機は signal.js。アイテムの絵は icons.js と ico_*.js（道具は iconkit.js） |
| `js/ui/` | レイド：hud.js、bodyview.js、coach.js。持ち物：invui.js と inv*.js、modui.js（改造）。拠点：screens.js（枠）、hubparts.js（共通の部品）、タブごとの *ui.js（deployui と kitui・careui・mapui、shopui、jobsui、hideoutui、recordsui と dexui・skillsui、settingsui）、広さの組（room.js）、メニューの枠（padnav.js）、resultui.js（結果）、signals.js（無線記録）、dialog.js、news.js（更新のお知らせ）、inviteui.js（友達を誘う）、homeui.js（ホーム画面に追加）、copyui.js（引き継ぎコード）。仲間：coopui.js（部屋）、matesui.js（見え方）、downui.js（倒れたとき）、callui.js（合図）、lineui.js（回線の試し） |
| `js/game/` | プロフィール（レイド結果、補充、特需）、腕前（skills.js）、持ち物の格子、銃の部品（gun.js）、店（shop.js）、治療・修理・保険（care.js）、図鑑と収集（dex.js、dexpack.js）、調査（dive.js）、予報と通信室（intel.js）、漂着物の交換（salvage.js）、「詰めて取る」（repack.js）、隠れ家の処理 |
| `js/data/` | アイテム（items.js と cat/*.js）、銃の持ち味（traits.js）、図鑑の並び（dexpages.js。公開したページは並べ替えない・足さない。新しい品は新しいページに置く）、出る場所（loot.js、pools.js、wanted.js）、鍵のかかった箱（locks.js）、商人と物々交換（traders.js、barter.js）、依頼（tasks.js、jobs.js）、収集（sets.js）、音の表（sfx.js）、隠れ家、無線記録（signals.js）、調査（dives.js）、マップ（maps.js に登録） |
| `tools/` | テストをまとめて走らせる（testall.mjs）、開発サーバー、マップ生成（mapgen.mjs、mapgen_refinery.mjs、mapgen_shipyard.mjs、mapgen_cape.mjs）、マップ検査、アイテム検査（catlint.mjs）、品物の釣り合い（balance.mjs）、自動プレイによる難度と収支の測定（autoplay.mjs、career.mjs、2〜4人は coplay.mjs）、交換表づくり（mkbarter.mjs）、読み込み一覧づくり（preload.mjs）、スモーク、フォント検査、音の検査、効果音の素材づくり（sfx/、sfxpack.py） |

- マップを編集したら、生成スクリプトで作り直し、`node tools/mapcheck.mjs` で検査する。
- アイテムの性能を決めるときは、`docs/SYSTEMS.md` §16 の決まりに従う。同じ種類の品どうしで、強さの違いが分からないものを作らない（`tests/variety.test.mjs`）。
- アイテムの値段・種類・希少さを変えたら、`node tools/catlint.mjs` で検査し、`node tools/mkbarter.mjs` で `js/data/barter.js` を作り直す（`js/data/barter.js` は手で直さない）。

## モジュールを足す・消すとき
- `js/` に新しい `.js` を足したり消したりしたら `node tools/preload.mjs` を実行する。`index.html` の読み込み一覧（`modulepreload`）が作り直され、スマホでの起動が速いまま保たれる（`tests/hub.test.mjs` が古い一覧を見つける）。

## 版を上げるとき
- 表示中の版は `js/config.js` の `VERSION` だけに書く（ほかの画面はそこから読む。`tests/news.test.mjs` が見る）。`index.html` のページの題名と説明文、`README.md` の見出しも新しい版に直す。
- 大きな版では、更新のお知らせ `js/ui/news.js` の `NEWS` を書き直す（`id` を新しい版にすると、各プレイヤーに一度だけ出る）。
- `docs/HANDOFF.md` に、その版で入れたものを書く。
