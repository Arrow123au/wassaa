# FOGLINE（フォグライン）

スマホ向けの見下ろし型 PvE エクストラクション・シューター（アルファ版）。ブラウザで動きます。横画面推奨。

霧に閉ざされた港町で物資を漁り、10分以内に脱出地点から帰還すると戦利品を持ち帰れます。
死亡するとセーフポーチ以外の持ち物をすべて失います。拠点では装備の準備、取引、依頼、隠れ家（設備の強化）ができます。

- 技術：プレーンな ES Modules、Canvas 2D と DOM UI。ビルド不要で、ランタイムの依存ライブラリはありません。
- 名前・キャラクター・マップ・グラフィック・効果音はすべてオリジナルです（効果音とゲーム内グラフィックはプログラムで生成。タイトルのキーアートは Canva で生成）。
- 従来の Google Fonts 3書体はゲーム内で使う文字を抜き出して同梱しています。各書体のライセンスは `assets/fonts/` 内の OFL 文書を参照してください。

## 出撃先

最初の出撃先は「霧浜港湾地区」です。Lv 3（2,500 XP）に達すると、拠点の「出撃」で「潮見製油所」も選べます。直前に選んだマップは次回も引き継がれます。

製油所では北西の貯蔵タンクで射線を切り、南の配管回廊では低いラックを盾にできます。中央制御棟にはボス「残火」がいます。

| 製油所の脱出地点 | 利用条件 |
|---|---|
| 西放水路 | 常時利用可能 |
| 干潮の浅瀬 | 出撃ごとに55％の確率で利用可能。近づくと判明 |
| 北搬出門 | 現地で4,000 CRを支払う |
| 連絡曳船 | 中央制御棟の南東の部屋で非常電源を入れると、45秒後に東のタンカー桟橋に到着 |

利用可能な地点に7秒間とどまると脱出できます。

## 起動

```
node tools/serve.mjs 8080
```

`http://localhost:8080/` を開きます。`?dev` を付けるとデバッグ用の `window.__fog` が使えます。

## テスト

| 対象 | コマンド |
|---|---|
| 単体テスト（フォント検査を含む） | `node --test tests/*.test.mjs` |
| 両マップの検査 | `node tools/mapcheck.mjs` |
| 同梱フォントの文字の検査 | `node tools/fontcheck.mjs` |
| シミュレーション | `node tests/sim.test.mjs` |
| 敵AI | `node tests/ai.test.mjs` |
| E2E（Playwright + Chromium） | `node tools/smoke.mjs --shots`、`node tests/input.e2e.mjs`、`node tests/sync.e2e.mjs`、`node tests/hideout.e2e.mjs` |

E2E は Playwright が必要です（ESM からは `createRequire(import.meta.url)('playwright')` で読み込みます）。
製油所の地形を編集する場合は `tools/mapgen_refinery.mjs` を変更し、`node tools/mapgen_refinery.mjs` で `js/data/map_refinery.js` を再生成してください。通常の起動に生成作業は不要です。

## 資料

- `AGENTS.md`：開発ルール（Codex・Claude 共通。Codex は作業の最初に自動で読む）
- `docs/HANDOFF.md`：現状、既知の課題、作業の引き継ぎ（開発体制、Codex / Gemini / Suno 向けのタスクと依頼文）
- `docs/SPEC.md`：仕様と API 契約
- `docs/QA-alpha02.md`：alpha 0.2 の QA レポート（alpha 0.3 で全件修正済み）
