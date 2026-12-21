# FOGLINE 引き継ぎ資料（Codex / Gemini / Suno 向け）

Claude Code の利用上限に近づいたときに、作業を Codex（OpenAI）や Gemini（Google）へ渡すための資料です。
このファイルと `docs/SPEC.md` を読めば、続きから作業できるようにしています。

---

## 0. ゲームの概要

- **FOGLINE（フォグライン）**：スマホ向けの見下ろし型 PvE エクストラクション・シューター。ブラウザで遊べ、横画面推奨。
- **流れ**：霧の港町「霧浜港湾地区」に装備を持ち込み、物資を漁り、10分以内に脱出地点から帰還すると戦利品を持ち帰れます。
  - 死亡すると、セーフポーチ（2×2）以外の持ち物をすべて失います。
  - 10:00 を過ぎると「白潮」が来て、体力が削られ続けます。
- **拠点（ハブ）**：出撃準備、倉庫、取引（ブローカー「ミナト」）、依頼（タスク10個）、記録、設定。
- **独自性ルール（厳守）**：既存ゲームの名前・キャラ・アート・音楽・マップ・見た目を再現しないこと。固有名詞はすべてオリジナルです（SPEC §0）。

## 0.5 公開中のアルファ
- claude.ai Artifact「FOGLINE」（alpha 0.2）: https://claude.ai/artifact/2WwbtreCuGxsjiBQ4qWpBh （オーナーのみ閲覧可。共有は Share メニューから）
- 宣言済みの機能: db（クラウドセーブ `data/users/<id>/save`）, user, sample（ミナトの寸評）, tts（読み上げ）, ui（全画面）
- 更新は Claude Code の publish_files で、変更ファイルだけを送る（パッチモード）。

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
  | 単体テスト（50件、データ・経路・視界・マップ） | `node --test tests/*.test.mjs` |
  | シミュレーション（827チェック） | `node tests/sim.test.mjs` |
  | 敵AI（1件の node テストとして実行され、中に数十のチェックがある） | `node tests/ai.test.mjs` |
  | E2E（Chromium で iPhone 横・縦・デスクトップ） | `node tools/smoke.mjs --shots` |
  | タッチ操作 E2E | `node tests/input.e2e.mjs` |

- Playwright はグローバルにインストール済みのものを使います。ESM からは `createRequire(import.meta.url)('playwright')` で読み込みます。
- 主なファイル：

| 領域 | ファイル |
|---|---|
| 起動・ループ・画面遷移 | `index.html`, `js/main.js`, `js/boot-guard.js` |
| 共通 | `js/config.js`（調整値）, `js/core/*`（events, save, platform, input, audio, util） |
| シミュレーション（DOMなし） | `js/raid/raid.js`, `actor.js`, `combat.js`, `player.js`, `ai.js`, `js/world/*`（map, path, vis） |
| 演出の接着 | `js/raid/present.js`（イベント→音・エフェクト・振動・HUD） |
| 描画 | `js/render/render.js`（カメラ・霧・視界）, `sprites.js`, `fx.js`, `icons.js` |
| UI | `js/ui/hud.js`, `invui.js`, `screens.js`, `hubparts.js`, `coach.js`, `dialog.js`、CSS は `css/*.css` |
| データ | `js/data/items.js`, `loot.js`, `traders.js`, `tasks.js`, `map_port.js`（`tools/mapgen.mjs` で生成） |
| 仕様 | `docs/SPEC.md`（API契約。§9 = UIモジュール、§10 = 最近のコア変更）, `docs/research/brief.md` |

## 2. 現状（2026-12-21 時点）

**動いているもの**：起動、タイトル、拠点、レイド、脱出または死亡、リザルト、拠点への復帰までの一連の流れ。
iPhone 横・縦とデスクトップの E2E がエラー0で通っています。以下は実装済みです。

- 戦闘・物理・視界の霧（壁で遮られる視界ポリゴン）
- 手続き生成のグラフィックと効果音
- 敵AI：巡回、索敵、聴覚、戦闘、カバー、捜索。勢力同士の交戦あり
- タッチの双スティックとボタン、キーボード・マウス、ゲームパッド
- グリッド式インベントリ（ドラッグ）、取引、依頼、セーブ（ローカルと claude.ai クラウド）
- 初回レイドのヒントと装備保護

**最近直したもの（08:50 時点）**：
- 敵AIの難易度：動かないプレイヤーの生存時間は中央値 3.0 秒、最小 2.48 秒になった（以前は 1.1 秒）。1対1の勝率はストレイ相手 87%、ウォーデン相手 62%。ライバルはコンテナを漁ってから脱出する。
- 拠点の横画面レイアウト：「はじめての出撃」を折りたたみ式にした。
- インベントリ：タッチでの実機確認を済ませ、6件のバグを修正（クラッシュ1件を含む）。
- HUD：7種類の画面サイズ、35の状態で、操作ボタンと重ならないことを確認。
- 描画：高速化し、重いときは画質を自動で下げる。

**既知の課題（優先度順）**：
1. 性能：CPU 4倍スロットルでは、画質「低」でも p95 が 16.7ms をわずかに超える（HUDのキャンバスが主因。解像度を下げる対応は入れたが、実機での確認はまだ）。
2. バランス：1レイドに置かれるコンテナの総額が多め（約 90 万 CR）。上達したプレイヤーは育つのが早すぎる可能性がある。
3. `profile.settings.music` と `voice` は値があるだけで、まだ何もしていない（BGM が来たら実装する）。
4. ボスの TTK は最短 2.0 秒程度。最強なので許容範囲だが、テストはない。

## 3. Codex に頼むタスク

各タスクは独立しています。終えたら上のテストをすべて実行し、緑のまま保ってください。

### T0. QA 指摘の修正（alpha 0.2 → 0.3、最優先）
- 一覧：`docs/QA-alpha02.md`（29件、[1]〜[29]。critical 4件、major 8件、ほかは minor）。
- 修正済みかどうかは `git log` のコミットメッセージで確認する（「QA [n]」と書いてある番号は修正済み）。
- 優先順：[1]〜[4] セーブの上書き → [22] 縦画面で所持品が開いた瞬間に閉じる → [5][6][7][13] 経済 → [12][15] 画面外の敵・視点 → [14] コーチのヒント → 残りの minor。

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

### T5. 追加コンテンツ（余裕があれば）
- 2つ目のマップ：`tools/mapgen.mjs` を参考に `js/data/map_<id>.js` を作り、`tools/mapcheck.mjs` を通す。ハブのマップ選択UIも作る。
- 新しい依頼、新しい武器。

### Codex への依頼文テンプレート（コピペ用）
```
あなたは FOGLINE（ブラウザ向けスマホ用見下ろし型エクストラクション・シューター、プレーンES Modules）の開発を引き継ぎます。
まず docs/HANDOFF.md と docs/SPEC.md を読み、§0 の独自性ルール（既存ゲームの名前・キャラ・見た目を再現しない）を守ってください。
タスク T1（敵AIの難易度調整）を行い、node tests/ai.test.mjs / node tests/sim.test.mjs / node --test tests/*.test.mjs / node tools/smoke.mjs をすべて緑にしてください。
変更は対象ファイル内に限定し、最後に変更点と各テストの結果を報告してください。
```

## 4. Gemini に頼むタスク

### G1. ブローカー「ミナト」の肖像（取引・依頼タブ用）
- 512×512 の JPG または PNG。`assets/minato.jpg` に置く（画面側の組み込みは Claude か Codex が行う）。
- プロンプト例：
  ```
  Portrait of an original character: a weathered harbor black-market broker in his 50s, Japanese, short grey stubble,
  wool watch cap, oilskin coat over a knitted sweater, tired but sharp eyes, lit by a single warm lamp in a foggy
  dockside shack, muted teal and rust palette, painterly realistic illustration, head and shoulders, no text, no logo
  ```
- 注意：実在の人物や既存ゲームのキャラに似せないこと。

### G2. アプリアイコン
- 512×512。霧の中の赤い発煙筒をモチーフにした、シンプルなアイコン。文字は入れない。

### G3. 日本語テキストの校正
- `js/data/*.js` と `js/ui/*.js` の日本語UI文言を、自然で短い表現に直す提案をしてもらう（ファイル名と行番号つき）。

## 5. Suno（BGM）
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
- **GitHub（Codex 推奨）**：Codex のクラウド版は GitHub リポジトリで作業します。リポジトリを作る場合は Claude に頼めば作成フォームを出せます。
- 作業が終わったら、変更済みファイル（または ZIP）を Claude に戻せば、Claude が統合・テスト・再公開します。
