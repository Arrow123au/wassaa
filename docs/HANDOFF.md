# FOGLINE 引き継ぎ資料（Codex / Claude / Gemini / Suno 向け）

Codex と Claude が交代で主に開発し、Gemini（画像・文章）と Suno（BGM）が手伝います。作業のルールはリポジトリ直下の `AGENTS.md` です（Codex は自動で読み、Claude は `CLAUDE.md` から読みます）。
このファイルと `docs/SPEC.md` を読めば、続きから作業できるようにしています。

---

## 0. ゲームの概要

- **FOGLINE（フォグライン）**：スマホ向けの見下ろし型 PvE エクストラクション・シューター。ブラウザで遊べ、横画面推奨。
- **流れ**：「霧浜港湾地区」、「潮見製油所」（Lv 3 で解放）、または「黒崎造船所」（Lv 5 で解放）に装備を持ち込み、物資を漁り、10分以内に脱出地点から帰還すると戦利品を持ち帰れます。
  - 死亡すると、セーフポーチ（2×2。隠れ家の金庫で最大4×3）以外の持ち物をすべて失います。
  - 10:00 を過ぎると「白潮」が来て、体力が削られ続けます。
- **拠点（ハブ）**では出撃準備（装備の一括補充、3つの出撃先）、倉庫、隠れ家（設備の強化）、取引（ブローカー「ミナト」、今回の特需 +35%）、依頼、記録（無線記録と戦績）、設定を利用できます。
- **独自性ルール（厳守）**：既存ゲームの名前・キャラ・アート・音楽・マップ・見た目を再現しないこと。固有名詞はすべてオリジナルです（SPEC §0）。

## 0.5 アルファ版（claude.ai Artifact）
- claude.ai Artifact「FOGLINE」（alpha 0.5、バージョン 1797864063-6fff）: https://claude.ai/artifact/2WwbtreCuGxsjiBQ4qWpBh （オーナーのみ閲覧可。共有は Share メニューから）
- 宣言済みの機能: db（クラウドセーブ `data/users/<id>/save`）, user, sample（ミナトの寸評）, tts（読み上げ）, ui（全画面）
- 更新は Claude Code の publish_files で、変更ファイルだけを送る（パッチモード）。

## 0.6 開発体制（alpha 0.5 から）
- **Codex（主な開発）**：GitHub のリポジトリで main から作業し、プルリクエストを作る。ルールは `AGENTS.md`。
- **オーナー**：プルリクエストを GitHub でマージする。
- **Claude（主な開発・遊べる版）**：設計・レビュー・統合と、アーティファクトの更新（main が変わったら全テストを実行してから更新）。
- **Gemini**：画像（ミナトの肖像・アイコン）、文章の校正、設計の下書き。Google ドライブの「FOGLINE（Gemini・Codex 用）」フォルダに説明と資料がある。
- **Suno**：BGM（§5）。

## 1. 技術構成

- ビルド不要のプレーンな ES Modules です。Canvas 2D と DOM UI を使い、ランタイム依存はゼロです。
- 公開先は claude.ai の Artifact（マルチファイル）です。
  - CSP により、外部への fetch はできません。
  - 画像は自前ファイル、`data:`、`blob:` のみ使えます。
- 起動：`node tools/serve.mjs 8080` を実行し、`http://localhost:8080/` を開きます。
  - `?dev` を付けると `window.__fog` にデバッグ API が出ます。
  - `?scene=raid` を付けるといきなりレイドが始まります。
- テスト：

  | 対象 | コマンド |
  |---|---|
  | 単体テスト（データ・経路・視界・マップ・経済・コーチ・カメラ・戦闘・隠れ家・フォント） | `node --test tests/*.test.mjs` |
  | マップ検査（港湾地区・製油所） | `node tools/mapcheck.mjs` |
  | フォント検査（同梱フォントに足りない文字がないか。足りなければ AGENTS.md「フォント」） | `node tools/fontcheck.mjs` |
  | シミュレーション（製油所の5シードで西放水路まで歩いて脱出） | `node tests/sim.test.mjs` |
  | 敵AI（1件の node テストとして実行され、中に数十のチェックがある） | `node tests/ai.test.mjs` |
  | E2E（Chromium で iPhone 横・縦・デスクトップ） | `node tools/smoke.mjs --shots` |
  | タッチ操作 E2E（90件） | `node tests/input.e2e.mjs` |
  | セーブ同期 E2E（16件。偽のクラウドを複数の「端末」で共有。中断したレイドの扱いも） | `node tests/sync.e2e.mjs` |
  | 隠れ家 E2E（100件。縦・横・小さい横の3画面で、建設・製作・回収・金庫・売却） | `node tests/hideout.e2e.mjs` |
  | 霧中通信 E2E（追跡・受信・中断・物資・脱出・保存・納品） | `node tests/signal.e2e.mjs --shots` |
  | タイトル・消音と保存・肖像・全記録・出撃と帰還 E2E | `node tests/presentation.e2e.mjs` |
  | 音声（Web Audio の合成・音量・再生） | `node tools/audiocheck.mjs --quiet` |

- Playwright はグローバルにインストール済みのものを使います。ESM からは `createRequire(import.meta.url)('playwright')` で読み込みます。
- 主なファイル：

| 領域 | ファイル |
|---|---|
| 起動・ループ・画面遷移 | `index.html`, `js/main.js`, `js/boot-guard.js` |
| 共通 | `js/config.js`（調整値）, `js/core/*`（events, save, platform, input, audio, util） |
| シミュレーション（DOMなし） | `js/raid/raid.js`, `actor.js`, `combat.js`, `player.js`, `ai.js`, `js/world/*`（map, path, vis） |
| 演出の接着 | `js/raid/present.js`（イベント→音・エフェクト・振動・HUD） |
| 描画 | `js/render/render.js`（カメラ・霧・視界）, `sprites.js`, `fx.js`, `icons.js` |
| UI | `js/ui/hud.js`, `invui.js`, `screens.js`, `hubparts.js`, `hideoutui.js`（隠れ家タブ）, `coach.js`, `dialog.js`、CSS は `css/*.css` |
| データ | `js/data/items.js`, `loot.js`, `traders.js`, `tasks.js`, `hideout.js`（設備・レシピ・漂着網の表）, `maps.js`（`map_port.js` と `map_refinery.js` を登録） |
| ゲームロジック（DOMなし） | `js/game/profile.js`（プロフィール・レイド結果）, `inventory.js`, `itemutil.js`, `hideout.js`（強化・製作・漂着網） |
| 仕様 | `docs/SPEC.md`（API契約。§9 = UIモジュール、§10 = 最近のコア変更、§11 = alpha 0.3 の修正、§12 = 隠れ家）, `docs/research/brief.md` |

## 2. 現状（2026-12-21 時点）

**動いているもの**：起動、タイトル、拠点、レイド、脱出または死亡、リザルト、拠点への復帰までの一連の流れ。
iPhone 横・縦とデスクトップの E2E がエラー0で通っています。以下は実装済みです。

- 戦闘・物理・視界の霧（壁で遮られる視界ポリゴン）
- 手続き生成のグラフィックと効果音
- 敵AI：巡回、索敵、聴覚、戦闘、カバー、捜索。勢力同士の交戦あり
- タッチの双スティックとボタン、キーボード・マウス、ゲームパッド
- グリッド式インベントリ（ドラッグ）、取引、依頼、セーブ（ローカルと claude.ai クラウド）
- 初回レイドのヒントと装備保護

**alpha 0.3 で直したもの（10:00 時点）**：QA の指摘 29 件（`docs/QA-alpha02.md`）をすべて修正。
- セーブ：別の端末や別のタブの古いデータで上書きされなくなった。両方で進めた場合は「どちらを使うか」を選ぶ画面が出る。
- 経済：支給品の無限売却、依頼報酬の重複、失った装備の金額の誤りを修正。
- タッチ操作：縦画面で所持品が開いてすぐ閉じる問題、再開ボタンの連打で誤射する問題、ドラッグの置き場所のずれを修正。
- 画面：横画面の視界を広げた。画面外の見えている敵を矢印で示す。視点の先読みで自キャラが HUD に隠れないようにした。
- 戦闘：タッチのエイム補助、最初の3回のレイドは敵の反応と命中を甘くした、ショットガンの距離減衰。
- テスト：`node tests/sync.e2e.mjs`（セーブ同期）、`tests/econ.test.mjs`、`tests/coach.test.mjs`、`tests/camera.test.mjs`、`tests/combat.test.mjs` を追加。

**alpha 0.6「霧中通信」（GitHub 作業ブランチ、SPEC §13。公開中の Artifact は上記 §0.5 を参照）**
- 受信機 → 半径3mで計12秒受信 → 通信箱を開ける → 脱出。追跡は任意で、初期設定は脱出地点の案内。操作はタッチか F。音を聞いた敵が調査に来る。
- 「十三番船」の無線記録を各地区に3件。帰還後は「記録」で読む。通信箱の物資は別途回収。各地区の新しい依頼3件を終えると、報酬の武器を買い直せる。
- `js/data/signals.js` に記録と局、`js/raid/signal.js` に判定と配置、`js/render/signal.js` に描画、`js/ui/signalnav.js` に経路案内、`js/ui/signals.js` に拠点と帰還の表示。無線の挿絵は `assets/signal.webp`。
- 保存形式は v1 を継続。`migrate()` で `flags.recordings` と `flags.trackSignal` が欠けている場合を補い、重複や未知の記録を除く。レイド途中の受信状況は保存しない。
- 次の確認は実機での視認性と製油所の難易度。Chromium の操作テストは戦闘の偶然を避けるため敵を外し、位置と時刻のみテスト用に進める。敵の反応は `tests/signal.test.mjs` で別途確認。
- タイトルと手帳の絵は `assets/signal.webp`。取引、依頼、帰還時の寸評、全6件のあとがきには `assets/minato.webp` を使う。発炎筒のアイコンは `assets/flare.svg` を原画に 512px、180px と favicon を同梱。
- 拠点曲「十三番船の灯」は `js/core/score.js` で演奏。72 BPM、24小節で80秒。設定の「拠点の音楽」で音量を変更できる。最初の操作で音を有効にし、出撃すると曲を止める。音声ファイルや外部サービスは不要。
- 円内で受信中は矢印用の経路を再計算しない。ゲージは1％ごとに更新する。地図を開いた場合の案内線は継続。
- 倉庫と取引の両方で、今の依頼か、達成報酬を受け取ると始まる次の依頼に使う品を売る前に確認する。バッグの中も対象。納品後は余りを売却できる。
**alpha 0.6 で入れたもの**（大型アップデート）：
- **第3マップ「黒崎造船所」（Lv 5 で解放・110×84）**：第一乾ドック、クレーン軌道、船体組立棟（金庫室つき）、新ボス「鯨骨」（真鍮溶接面・重装）。脱出は南船台（常時）、防波堤灯台（確率50%）、資材搬出門（有料 5,000 CR）、起重機船（水門制御盤から50秒）。生成スクリプト `tools/mapgen_shipyard.mjs`、専用描画 `js/render/shipyard.js`、依頼4件（`SHIPYARD_TASKS`）。
- **レイド中盤イベント「封鎖物資箱（赤色発煙筒）」**：開始 180〜230 秒（シード固定）に屋外へ投下される特級物資箱。キーアートの赤い発煙筒（`FX.flare` の赤色光源・煙・火花）が焚かれ、音で周囲の敵AIも引き寄せるハイリスク・ハイリターン目標。地図オーバーレイにも位置が表示される。
- **新規アイテム8種（G5）＆製油所依頼4件追加（G4）＆隠れ家バランス調整（G6）**：`止血クランプ`・`白潮中和注射器`・`耐圧計器`・`船渠台帳`・`精製触媒コア`・`救難発煙筒匣`・`高圧バルブ`・`防毒フィルタ` を追加。作業台レシピ3件追加（計11件）、金庫 Lv3 を `420,000 → 360,000 CR`（全設備合計 `1,140,000 CR`）に調整。製油所の依頼を3件→7件に拡充。
- **拠点QoL・経済メタ**：出撃タブにワンタップ「補充」ボタン（倉庫優先＋不足分のみ自動購入、`quickResupply`）と横画面対応3列マップ選択（T2）を実装。取引タブにミナトの「今回の特需 +35%」（出撃ごとに3品目がローテーション、`hotDemand`）を追加。
- **ビジュアル・BGM統合（G1・G2・G3・§5）**：ブローカー「ミナト」肖像画（`assets/minato.jpg`、取引・依頼・リザルト寸評に表示）、アプリアイコン（`assets/icon.png`, `assets/icon-192.png`, `favicon.ico`）、タイトル／拠点ループBGM（`assets/bgm_hub.mp3`）とリザルトBGM（`assets/bgm_result.mp3`、レイド中は仕様どおり環境音のみ）、設定タブのBGM音量スライダー、および全画面の日本語UI文言校正（`AGENTS.md` 準拠）を反映。
- **同梱サブセットフォント更新・単体テスト追加**：追加された全文字を含むよう `assets/fonts/*.woff2` を再サブセット化し、`tests/alpha06.test.mjs` と `tests/sim.test.mjs`（造船所5シード脱出）を追加。

**alpha 0.5 で入れたもの**（Codex が実装し、Claude が統合）：
- 2つ目のマップ「潮見製油所」（Lv 3 で解放）。出撃画面でマップを選ぶ。プロフィールにはマップの id だけを保存する（`profile.flags.map`）。
- 製油所の依頼3件（消えた誘導灯・二度目の汽笛・火の番人）とボス「残火」。詳細は T8 と SPEC §3.7。
- フォントを同梱：Google Fonts の3書体を、ゲームで使う文字だけに絞って `assets/fonts/` に置いた（外部への通信なしで表示できる）。画面に新しい文字を足したら `node tools/fontcheck.mjs`（AGENTS.md「フォント」）。
- 開発ルールを `AGENTS.md` にまとめた（Codex が自動で読む）。

**alpha 0.4 で入れたもの**：
- レイド中の再読み込み・アプリ終了：戦闘中（20秒以内の被弾・出血・体力35%未満・敵と交戦中・白潮）なら MIA 扱い。静かな場面なら従来どおり出撃前の装備に戻る。一時停止メニューに警告を表示。
  - 仕組み：レイド中は `Raid.inDanger()` の結果を端末の localStorage（`fogline.raidmark.v1`）に記録し、起動時に `recoverInterruptedRaid(p, { danger })` が判定する（`js/main.js`）。
- 隠れ家（ハブの3番目のタブ）：CR と倉庫の物資で4つの設備を Lv3 まで強化する。すべて即時（待ち時間なし）。詳細は SPEC §12。
  | 設備 | 効果 | Lv1 の費用 |
  |---|---|---|
  | 作業台 | ガラクタから弾薬・医薬品を作る（Lv3 までで8レシピ。どのレシピも売って儲からない） | 15,000 CR＋ボルト×2 |
  | 漂着網 | 2分以上の出撃から戻るたびに物資が流れ着く（トレイ 3/4/6 個、Lv3 は2個ずつ） | 10,000 CR＋銅線×2 |
  | 医務室 | 体力上限 110→120、治療時間 −25%、出血ダメージ −25% | 20,000 CR＋包帯×3 |
  | 金庫 | セーフポーチを 3×2 → 3×3 → 4×3 に広げる（メイン武器とボディアーマーは入らない） | 40,000 CR＋封鎖記録＋制御基板 |
  - 全設備の最大まで約 120 万 CR＋物資。取引の「まとめて売る」は、次の強化に要るガラクタを残して売る。
- iPhone では効かない「振動」設定を隠した。

**既知の課題（優先度順）**：
1. 性能：alpha 0.6 の計測例。Chromium、844×390、CPU 4倍スロットル、画質「低」、シード14、薄霧で受信機まで移動して受信。約980フレームのゲーム処理時間 p95 は港6.7ms、製油所9.7ms。描画待ちを含むフレーム間隔の p95 は港16.8ms、製油所33.4ms。特に製油所は T4 の目標に未達。実機の計測は未実施。
2. バランス：1レイドに置かれるコンテナの総額が多め（約 90 万 CR）。死体の価値が高く、戦闘が主な収入源。レベル3〜5に1時間以内で届く。→ 隠れ家を CR の使い道にした。隠れ家の費用は机上の調整なので、実際に遊んで確かめる（特に金庫 Lv3：42万 CR＋金の延べ棒＋白潮サンプル）。
3. `profile.settings.voice` の設定項目は未実装。音楽は拠点と結果画面で流れる（`js/core/music.js`）。

## 3. Codex に頼むタスク

各タスクは独立しています。終えたら上のテストをすべて実行し、緑のまま保ってください。

### T0. QA 指摘の修正（完了：alpha 0.3）
- `docs/QA-alpha02.md` の 29 件はすべて修正済み（`git log` の「QA fixes (…)」コミット）。仕組みの説明は `docs/SPEC.md` §11。
- 次の QA では、上の「既知の課題」と、実機（iPhone / Android）での操作感を重点的に見る。

### T1. 敵AIの難易度調整（完了。さらに調整する場合の参考として残す）
- 対象：`js/raid/ai.js`（必要なら `js/config.js` の `FACTION`）
- 完了条件：`node tests/ai.test.mjs` が FAILED 0 になること。
  - 「動かないプレイヤーの生存時間 中央値≧2.5秒・最小≧2.0秒」
  - 「ライバルがコンテナを漁ってから脱出する（漁る音のイベントが出る）」
- 方針：
  - 交戦開始直後の命中精度を下げ、1秒かけて絞る。
  - 初弾は「!」から 0.5〜0.9 秒後に撃つ。
  - 勢力ごとに精度の倍率を設ける（ボスだけ高め）。
- 確認：調整後に `node tests/sim.test.mjs` と `node tools/smoke.mjs` も実行すること。

### T2. 拠点の横画面レイアウト
- 対象：`js/ui/hubparts.js`, `css/screens.css`, `js/ui/screens.js`
- 完了条件：844×390 と 667×375 の横画面で、出撃タブの装備欄と「出撃する」ボタンが同時に見えること。
  - 「はじめての出撃」カードは折りたためるようにするか、2回目以降は小さくする。
  - `node tools/smoke.mjs --shots` の `.shots/smoke-*-2-hub.png` で確認する。

### T3. インベントリUIの実機確認
- 対象：`js/ui/invui.js`, `css/inv.css`
- 完了条件：Playwright で iPhone 13 横向き（844×390）を使い、次の操作ができること。
  - コンテナからリュックへのドラッグ、回転、スタック分割
  - 装備スロットへのドラッグ
  - 捜索中のアイテムが順に表示されること
  - 取引タブでの売却
- 注意：レイド中に持ち物を変えたら `raid.onInventoryChanged()` を呼ぶ。拠点では `App.save()` を呼ぶ。

### T4. 性能
- 完了条件：Chromium の CPU 4倍スロットル（`Emulation.setCPUThrottlingRate`）で、iPhone 13 横のレイド中フレーム時間が 16.7ms 以下であること。
- 重い場合は、`Render.setQuality('low')` の自動切替や、霧のバッファ解像度を見直す。

### T5. 追加コンテンツ（霧中通信で依頼6件と武器2種を追加）
- マップの追加手順は T8 と `docs/SPEC.md` §3.7 を参照。
- 新しい依頼、新しい武器。

### T8. 2つ目のマップ「潮見製油所」（実装済み）
- **引き継ぎ**　地形を編集したら `node tools/mapgen_refinery.mjs` で再生成し、`node tools/mapcheck.mjs` で両マップを検査する。タンク、ラック、フレア塔、桟橋と曳船の描画は `js/render/refinery.js`。
- 依頼の一覧は `ALL_TASKS`。港湾地区の既存10件は `TASKS`、製油所の既存3件は `REFINERY_TASKS`、無線の6件は `SIGNAL_TASKS` にある。「消えた誘導灯」と「二度目の汽笛」は同じ出撃で達成可能。「火の番人」は残火の撃破が条件。
- 下記は実装時の要件と依頼文。公開中の Artifact とは別に、このリポジトリで実装した。
- 目的：出撃先を選べるようにする。霧浜港湾地区とは違う遊び方（開けた構内と配管の遮蔽、狭い制御棟）にする。
- 名前・地名・ボスなどはすべてオリジナルにする（既存ゲームのマップや配置を真似しない）。
- 前提：alpha 0.4（隠れ家入り）の ZIP から始める。`migrate()` と `js/ui/hubparts.js` は隠れ家でも変更済みなので、上書きせずに追記する。
- 作るもの：
  1. `js/data/map_refinery.js`（形式は `docs/SPEC.md` §3.7 と `js/data/map_port.js` と同じ）。100×80 タイル前後。
     - 例：円形の貯蔵タンク群（通れない大きな障害物）、配管ラック（低い遮蔽）、制御棟（部屋と物資）、フレアスタック、タンカー桟橋。
     - 脱出地点を4つ（常時1・確率1・有料または条件付き1・スイッチ1）。スイッチは「非常電源」など。
     - 敵の湧き、コンテナ（`js/data/loot.js` の `CHAR_TO_KIND`）、地上の物資、ボスは任意（出すなら新しいオリジナルのボス）。
  2. 生成スクリプト `tools/mapgen_refinery.mjs`（`tools/mapgen.mjs` を参考に。固定シード）と `node tools/mapcheck.mjs` が通ること。
  3. マップ一覧 `js/data/maps.js`：`export const MAPS = { port, refinery }` と `mapById(id)`。
  4. 出撃タブにマップ選択（`js/ui/hubparts.js` の `mapCardHTML` と出撃カード）。選んだマップは `profile.flags.map` に保存し、`migrate()` で既定値 `'port'` を入れる。製油所はプレイヤー Lv3 で解放。
  5. `js/main.js` の `startRaid` の `mapDef: MAP_PORT` を選んだマップに替える（ここ以外の startRaid / boot / raidFrame には触らない）。
  6. `js/data/tasks.js` の脱出地点名の表は、マップごとに引けるようにする（既存の依頼は港湾地区のまま）。製油所用の依頼を2〜3個追加。
  7. テスト：`tests/map_port.test.mjs` にならって `tests/map_refinery.test.mjs` を作る。`tests/sim.test.mjs` に製油所で数シード生成して脱出できる確認を足す。
- 完了条件：§1 のテストがすべて緑のまま、`node tools/smoke.mjs --shots` で両方のマップに出撃できること（スモークに製油所の出撃を1回足す）。

### Codex への依頼文テンプレート（コピペ用）
Codex はリポジトリの `AGENTS.md` を自動で読むので、依頼は「何を作るか」だけで足ります。
```
AGENTS.md、docs/HANDOFF.md、docs/SPEC.md を読んでから、次の作業をしてください。
（ここに作業の内容。例：HANDOFF.md の「T○」を実装する）
AGENTS.md のテストをすべて実行してから、プルリクエストを作ってください。説明欄には、変更点の要約と各テストの結果を書いてください。
```

## 4. Gemini に頼むタスク

### G1. ブローカー「ミナト」の肖像（取引・依頼タブ用）
- alpha 0.6 で Canva のオリジナル肖像を組み込んだ。現在は 200×200 の WebP。表示サイズは 48〜72px。差し替えるときは `assets/minato.webp` を更新する。
- プロンプト例：
  ```
  Portrait of an original character: a weathered harbor black-market broker in his 50s, Japanese, short grey stubble,
  wool watch cap, oilskin coat over a knitted sweater, tired but sharp eyes, lit by a single warm lamp in a foggy
  dockside shack, muted teal and rust palette, painterly realistic illustration, head and shoulders, no text, no logo
  ```
- 注意：実在の人物や既存ゲームのキャラに似せないこと。

### G2. アプリアイコン
- alpha 0.6 で実装。霧の中の赤い発煙筒をモチーフにした文字のないアイコン。ブラウザと iOS のホーム画面用。

### G3. 日本語テキストの校正
- `js/data/*.js` と `js/ui/*.js` の日本語UI文言を、自然で短い表現に直す提案をしてもらう（ファイル名と行番号つき）。

## 5. Suno（BGM）
- alpha 0.6 の標準曲は Web Audio によるオリジナル曲。以下は今後、録音を使う場合の制作案。現在の配布物に外部の録音は含まない。
- **タイトル・拠点ループ**：
  ```
  dark ambient, cinematic, slow 70 bpm, foggy harbor at dusk, distant foghorn, low synth drones, sparse felt piano,
  subtle tape hiss, melancholic and tense, instrumental, no vocals, loopable
  ```
- **リザルト曲**：
  ```
  somber cinematic resolution, low strings and felt piano, foggy harbor, instrumental, no vocals
  ```
- レイド中は無音（環境音のみ）が仕様です。
- MP3 は Google Drive 経由か添付で渡せば、Claude が `assets/` に入れて再生処理を足します。

## 6. 渡し方
- **ZIP**：プロジェクト直下の `fogline-src.zip`（ソース一式、テスト込み）。ChatGPT（Codex）や Gemini にアップロードできます。
- **GitHub（Codex 推奨）**：https://github.com/Arrow123au/wassaa （公開リポジトリ、既定ブランチ `main`）。Codex のクラウド版は main から作業してプルリクエストを作り、オーナーがマージします（AGENTS.md「作業の流れ」）。
- **遊べる版**：main にマージされたら、Claude に「main をアーティファクトに反映して」と頼めば、Claude が全テストを実行してから更新します。
