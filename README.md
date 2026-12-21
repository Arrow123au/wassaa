# FOGLINE（フォグライン）

スマホ向けの見下ろし型 PvE エクストラクション・シューター（アルファ版）。ブラウザで動きます。横画面推奨。

霧の港町「霧浜港湾地区」に装備を持ち込み、物資を漁り、10分以内に脱出地点から帰還すると戦利品を持ち帰れます。
死亡するとセーフポーチ以外の持ち物をすべて失います。拠点では装備の準備、取引、依頼、隠れ家（設備の強化）ができます。

- 技術：プレーンな ES Modules、Canvas 2D と DOM UI。ビルド不要で、ランタイムの依存ライブラリはありません。
- 名前・キャラクター・マップ・グラフィック・効果音はすべてオリジナルです（効果音とゲーム内グラフィックはプログラムで生成。タイトルのキーアートは Canva で生成）。

## 起動

```
node tools/serve.mjs 8080
```

`http://localhost:8080/` を開きます。`?dev` を付けるとデバッグ用の `window.__fog` が使えます。

## テスト

| 対象 | コマンド |
|---|---|
| 単体テスト | `node --test tests/*.test.mjs` |
| シミュレーション | `node tests/sim.test.mjs` |
| 敵AI | `node tests/ai.test.mjs` |
| E2E（Playwright + Chromium） | `node tools/smoke.mjs --shots`、`node tests/input.e2e.mjs`、`node tests/sync.e2e.mjs`、`node tests/hideout.e2e.mjs` |

E2E は Playwright が必要です（ESM からは `createRequire(import.meta.url)('playwright')` で読み込みます）。

## 資料

- `docs/HANDOFF.md`：現状、既知の課題、作業の引き継ぎ（Codex / Gemini / Suno 向けのタスクと依頼文）
- `docs/SPEC.md`：仕様と API 契約
- `docs/QA-alpha02.md`：alpha 0.2 の QA レポート（alpha 0.3 で全件修正済み）
