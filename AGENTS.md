# AGENTS.md — FOGLINE 開発ルール（Codex・Claude 共通）

Codex は作業の最初にこのファイルを自動で読みます。Claude は `CLAUDE.md` からこのファイルを読みます。
どちらが作業しても、同じルールで main を育てていきます。

## このプロジェクト
- **FOGLINE（フォグライン）**：スマホ向けの見下ろし型 PvE エクストラクション・シューター。HTML5 Canvas 2D と DOM の UI、プレーンな ES Modules。ビルドなし、依存ライブラリなし、package.json なし。画面の文言は日本語。
- 現状・既知の課題・次のタスクは `docs/HANDOFF.md`、仕様と API は `docs/SPEC.md`。**作業を始める前に両方を読む。**
- 起動：`node tools/serve.mjs 8080` → http://localhost:8080/（`?dev` でデバッグ API、`?scene=raid` ですぐレイド）

## 作業の流れ
1. **最新の main から始める**（`git fetch origin main` のあと `origin/main` からブランチを切る）。古い版から始めると、別の人の変更とぶつかる。
2. 作業用のブランチで変更し、下の「テスト」をすべて実行する。途中で main が進んだら、プルリクエストの前に取り込む。
3. プルリクエストを作る。説明欄には、変更点の要約、各テストの結果（実行できなかったものは「未実行」と理由）を書く。画面を変えたときはスクリーンショットも付ける。
4. オーナーが GitHub でマージする。
5. 仕様や状況が変わったら、同じプルリクエストで `docs/HANDOFF.md`（やったこと・既知の課題・次のタスク）と `docs/SPEC.md` も直す。
6. 遊べる版（claude.ai のアーティファクト）は Claude だけが更新できる。main にマージされたら、オーナーが Claude に更新を頼む。

## 必ず守ること
- **独自性**：既存のゲームの名前・キャラクター・マップ・見た目・音楽を再現しない。固有名詞はすべてオリジナルにする。
- **依存を増やさない**：npm パッケージ、package.json、ビルド工程、CDN や外部サーバーからの読み込みを足さない。アーティファクトでは外部への通信ができない（フォントも同梱している。下の「フォント」）。
- **セーブを壊さない**：`js/core/save.js`（クラウド同期と衝突の解決）は、必要なときだけ最小限に変え、`tests/sync.e2e.mjs` を必ず通す。プロフィールの形を変えたら、`js/game/profile.js` の `migrate()` で古いセーブを読めるようにする。
- **テストを消さない・条件を緩めない**。仕様を変えて期待値が変わるときだけ直し、理由をプルリクエストに書く。
- **個人情報を入れない**：このリポジトリは公開されている。コミットの作者は `fogline-dev <dev@fogline.local>` にする（作業の最初に `git config user.name "fogline-dev"` と `git config user.email "dev@fogline.local"`）。名前・メールアドレス・トークン・鍵を、コード・コミット・ドキュメントに書かない。
- 大きな変更（新しい仕組み、セーブ形式、経済バランスの大幅な変更）は、プルリクエストを分けて小さくする。

## 画面の文言
- 日本語で短く、くだけすぎない。確認ダイアログは敬体（〜しますか？／〜です）。それ以外のボタン・説明・トーストは、常体か体言止め。
- 用語：セーフポーチは「倒れても残る」、品物の助数詞は「点」、制御盤は「起動する」、体力は「HP」、「全部」は「すべて」、赤い灯は「発炎筒」（「発煙筒」とは書かない）、出口は「脱出地点」、鍵のかかった部屋は「保管庫」。プレイヤーの呼び名は出さないか「客」「同業者」（「ランナー」は他のゲームの用語なので使わない）。使わない語は `tests/words.test.mjs` が見つける。
- 拠点の画面の文は、`js/ui/dialog.js` の `ph()`（見出しやラベル）、`nm()`（品物の名前）、`tx()`（説明文）に通す。行の終わりに1文字だけ残らず、値段やカタカナの語が途中で切れない。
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
| 内容 | コマンド |
|---|---|
| 単体テスト（フォント検査を含む） | `node --test tests/*.test.mjs` |
| マップ検査（3マップ） | `node tools/mapcheck.mjs` |
| シミュレーション | `node tests/sim.test.mjs` |
| 敵AI | `node tests/ai.test.mjs` |
| E2E（Chromium で iPhone 横・縦・デスクトップ。画面写真は `.shots/`） | `node tools/smoke.mjs --shots` |
| タッチ操作 E2E | `node tests/input.e2e.mjs` |
| セーブ同期 E2E | `node tests/sync.e2e.mjs` |
| 隠れ家 E2E | `node tests/hideout.e2e.mjs` |
| 拠点・リザルト・レイドの状態表示とヒントの E2E（7つの画面サイズ、ノッチの余白、動きを減らす設定） | `node tests/hub.e2e.mjs` |
| 霧中通信 E2E（3マップで受信から納品まで） | `node tests/signal.e2e.mjs` |
| タイトル・曲・記録・リザルト E2E | `node tests/presentation.e2e.mjs` |
| レイドの HUD の重なり・はみ出し（全サイズ・左右・大きさ 3 段階、`--shots=<dir>` で画像） | `node tests/hudlayout.mjs` |
| レイドの HUD E2E（手当て・投擲・弾詰まり・警告を実際のタップで） | `node tests/hud.e2e.mjs` |
| 音（全効果音と曲の音量・途切れ） | `node tools/audiocheck.mjs --quiet` |
| WebKit（Safari と同じ系統のエンジン。入っていなければ飛ばす） | `node tests/webkit.e2e.mjs` |

- E2E には Playwright と Chromium が要る。リポジトリには追加しない（package.json を作らない）。WebKit の検査だけは Playwright を使わず、`apt-get install -y --no-install-recommends webkit2gtk-driver xvfb` で動く。

## ファイルの地図
| 場所 | 中身 |
|---|---|
| `js/main.js` | 起動、画面の切り替え、出撃 |
| `js/core/` | セーブ（save.js）、入力、効果音（audio.js、samples.js。録音の足し方は docs/SOUNDS.md）、曲（music.js、score.js）、イベント、共通処理 |
| `js/raid/` | レイド本体（raid.js）、敵AI、戦闘、プレイヤー、演出、霧中通信（signal.js）、封鎖物資箱（supply.js）、その2つが共有する処理（container.js） |
| `js/world/` | マップ、経路探索、視界 |
| `js/render/` | 描画（製油所の設備は refinery.js、造船所の設備は shipyard.js、受信機は signal.js） |
| `js/ui/` | 拠点の画面（hubparts.js、screens.js）、無線記録（signals.js）、HUD、持ち物、隠れ家、ダイアログ、コーチ |
| `js/game/` | プロフィール（レイド結果、補充、特需）、持ち物の格子、隠れ家の処理 |
| `js/data/` | アイテム、依頼、取引、隠れ家、物資、無線記録（signals.js）、マップ（maps.js に登録） |
| `tools/` | 開発サーバー、マップ生成（mapgen.mjs、mapgen_refinery.mjs、mapgen_shipyard.mjs）、マップ検査、スモーク、フォント検査、音の検査、効果音の素材づくり（sfx/、sfxpack.py） |

- マップを編集したら、生成スクリプトで作り直し、`node tools/mapcheck.mjs` で検査する。

## 版を上げるとき
- 表示中の版は3か所にある：`js/main.js` と `js/ui/screens.js` の `VERSION`、`js/ui/hubparts.js` のクレジット行。まとめて変える。
- `docs/HANDOFF.md` に、その版で入れたものを書く。
