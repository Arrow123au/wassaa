# FOGLINE 引き継ぎ資料（Codex / Claude / Gemini / Suno 向け）

Codex と Claude が交代で主に開発し、Gemini（画像・文章・曲・マップの下書き）と Suno（曲）が手伝います。作業のルールはリポジトリ直下の `AGENTS.md` です（Codex は自動で読み、Claude は `CLAUDE.md` から読みます）。
このファイルと、下の表の資料を読めば、続きから作業できるようにしています。

| 資料 | 中身 |
|---|---|
| [SPEC.md](SPEC.md) | 仕様と API 契約（英語） |
| [SYSTEMS.md](SYSTEMS.md) | BETA 0.8 の仕組み：体、銃の部品、投げ物、鍵、商人、治療、保険、図鑑 |
| [CATALOG.md](CATALOG.md) | アイテム1,740品の書き方と、絵の描き方 |
| [SOUNDS.md](SOUNDS.md) | 効果音の一覧、出どころ、足し方 |

---

## 0. ゲームの概要

- **FOGLINE（フォグライン）**：スマホ向けの見下ろし型 PvE エクストラクション・シューター。ブラウザで遊べ、横画面推奨。
- **流れ**：装備を整えて出撃し、霧の中で物資を漁り、10分以内に脱出地点から帰還すると戦利品を持ち帰れる。
  - 倒れると、セーフポーチ（2×2。隠れ家の金庫で最大4×3）以外の持ち物をすべて失う。保険をかけた装備は、戻ることがある。
  - 傷は体の7つの部位に残り、帰ったあとも続く。薬・時間・診療所で治す。
  - 10:00 を過ぎると「白潮」が来て、HPが削られ続ける。
- **出撃先は3つ**：

  | 出撃先 | 解放 | 広さ | ボス | 無線（霧中通信） |
  |---|---|---|---|---|
  | 霧浜港湾地区 `port` | Lv 1 | 120×90 | 鉄面 | 霧浜港務局 84.6 MHz |
  | 潮見製油所 `refinery` | Lv 3 | 100×80 | 残火 | 潮見消防隊 92.1 MHz |
  | 黒崎造船所 `shipyard` | Lv 5 | 110×84 | 鯨骨 | 黒崎船渠 79.3 MHz |

- **拠点（ハブ）**のタブは、出撃（出撃先・体の具合・保険・補充）、倉庫、隠れ家（設備の強化）、取引（商人6人）、依頼、記録（図鑑・収集・無線記録・戦績）、設定の7つ。
- **独自性ルール（厳守）**：既存ゲームの名前・キャラ・アート・音楽・マップ・見た目を再現しないこと。固有名詞はすべてオリジナル（SPEC §0）。

## 0.5 遊べる版（claude.ai Artifact）
- claude.ai Artifact「FOGLINE」（BETA 0.8、バージョン 1797957094-ac2f）: https://claude.ai/artifact/2WwbtreCuGxsjiBQ4qWpBh （オーナーのみ閲覧可。共有は Share メニューから）
- 宣言済みの機能: db（クラウドセーブ `data/users/<id>/save`）, user, sample（ミナトの寸評）, tts（読み上げ）, ui（全画面）
- 更新は Claude Code の publish_files で、変更ファイルだけを送る（パッチモード）。使わなくなったファイルは `remove` で消す。

## 0.6 開発体制
- **Codex（主な開発）**：GitHub のリポジトリで main から作業し、プルリクエストを作る。ルールは `AGENTS.md`。
- **オーナー**：プルリクエストを GitHub でマージする。
- **Claude（主な開発・遊べる版）**：設計・レビュー・統合と、アーティファクトの更新（main が変わったら全テストを実行してから更新）。
- **Gemini**：画像、曲、文章の校正、マップや仕組みの下書き。Google ドライブの「FOGLINE（Gemini・Codex 用）」フォルダに説明と資料がある。
- **Suno**：曲（§5）。
- 同時に作業するときは、先に「どのファイルを触るか」を分けておく。**いつも最新の main（または最新の ZIP）から始める。**

## 1. 技術構成

- ビルド不要のプレーンな ES Modules です。Canvas 2D と DOM UI を使い、ランタイム依存はゼロです。
- 公開先は claude.ai の Artifact（マルチファイル）です。
  - CSP により、外部への通信はできません。同じ場所にある自分のファイルは相対パスで読めます（曲と効果音は `fetch()` で読み込み、Web Audio で再生）。
  - 画像は自前ファイル、`data:`、`blob:` のみ使えます。
- 起動：`node tools/serve.mjs 8080` を実行し、`http://localhost:8080/` を開きます。
  - `?dev` を付けると `window.__fog` にデバッグ API が出ます。
  - `?scene=raid` を付けるといきなりレイドが始まります。`&seed=N` でレイドの中身を固定できます。
  - 出撃先は URL ではなく、セーブの `profile.flags.map` で決まります。
- モジュールを足したり消したりしたら、`node tools/preload.mjs` で `index.html` の読み込み一覧を作り直します（起動の速さのため。忘れると `tests/hub.test.mjs` が落ちます）。
- テスト：

  | 対象 | コマンド |
  |---|---|
  | 単体テスト（34ファイル。データ・体・銃の部品・投げ物・鍵・店・治療と保険・図鑑・持ち物・人の絵・効果音・経路・視界・マップ・経済・補充・古いセーブ・戦闘・隠れ家・霧中通信・封鎖物資箱・拠点の画面・フォント・使わない語） | `node --test tests/*.test.mjs` |
  | アイテムの検査（1,670品の書き方・値段・重さ・絵） | `node tools/catlint.mjs`、`node tools/mkbarter.mjs --check` |
  | マップ検査（3マップ） | `node tools/mapcheck.mjs` |
  | フォント検査（同梱フォントに足りない文字がないか。足りなければ AGENTS.md「フォント」） | `node tools/fontcheck.mjs` |
  | シミュレーション（3マップを歩いて脱出） | `node tests/sim.test.mjs` |
  | 敵AI（1件の node テストとして実行され、中に数十のチェックがある） | `node tests/ai.test.mjs` |
  | E2E（Chromium で iPhone 横・縦・デスクトップ。3マップに出撃） | `node tools/smoke.mjs --shots` |
  | タッチ操作 E2E（105件） | `node tests/input.e2e.mjs` |
  | セーブ同期 E2E（22件。偽のクラウドを複数の「端末」で共有。中断したレイドと、遊んでいる途中の更新の扱いも） | `node tests/sync.e2e.mjs` |
  | 隠れ家 E2E（103件。縦・横・小さい横の3画面で、建設・製作・回収・金庫・売却） | `node tests/hideout.e2e.mjs` |
  | 画面 E2E（1560件。拠点・結果・レイドの状態表示とヒント。スマホの横4サイズ、縦3サイズ（いちばん小さい 320×568 まで）、広げた折りたたみ端末、デスクトップ、ノッチの余白で、文字切れ・重なり・小さすぎるボタン・途中で切れた句がないか） | `node tests/hub.e2e.mjs` |
  | 霧中通信 E2E（3マップで追跡・受信・中断・物資・脱出・保存・納品） | `node tests/signal.e2e.mjs --shots` |
  | タイトル・消音と曲の切り替え・肖像・全記録・出撃と帰還 E2E | `node tests/presentation.e2e.mjs` |
  | レイドの HUD E2E（手当て・投擲・弾詰まり・鍵・警告・地図を、実際のタップで） | `node tests/hud.e2e.mjs` |
  | HUD の配置（863通り。13の画面サイズ。ブラウザのバーが出た低い画面も、左右の手、操作部の大きさ、情報が一番多い状態で、重なり・文字切れ・小さい的・キャラに重なる案内を探す） | `node tests/hudlayout.mjs` |
  | 持ち物 E2E（一杯の倉庫で、絞り込み・検索・整理・まとめ売り・銃の改造・ドラッグ。6つの画面サイズで、品物が増えも減りもしないこと、文字が切れないこと） | `node tests/inv.e2e.mjs` |
  | 音声（効果音と3つの曲の音量・途切れ・レイド中の無音） | `node tools/audiocheck.mjs --quiet` |
  | WebKit E2E（Safari と同じ系統のエンジンで、起動・音・7つのタブ・倉庫のドラッグ・3マップでの指の操作・再読み込み。`apt-get install -y --no-install-recommends webkit2gtk-driver xvfb` が必要で、なければ飛ばす） | `node tests/webkit.e2e.mjs` |

- Playwright はグローバルにインストール済みのものを使います。ESM からは `createRequire(import.meta.url)('playwright')` で読み込みます。
- 主なファイル：

| 領域 | ファイル |
|---|---|
| 起動・ループ・画面遷移 | `index.html`, `js/main.js`, `js/boot-guard.js` |
| 共通 | `js/config.js`（調整値）, `js/core/*`（events, save, platform, input, util） |
| 音 | `js/core/audio.js`（効果音の再生と予備の合成音）, `samples.js`（録音の読み込み）, `js/data/sfx.js`（音の表）, `music.js`（曲の切り替え）, `score.js`（合成の曲「十三番船の灯」）, `js/raid/soundscape.js`（環境音・火・無線など鳴り続ける音） |
| シミュレーション（DOMなし） | `js/raid/raid.js`, `actor.js`, `body.js`（7つの部位・傷・薬の効き目）, `combat.js`, `player.js`, `throw.js`（投げ物・煙・火）, `lock.js`（鍵と開錠）, `ai.js`, `js/world/*`（map, path, vis） |
| レイド中の任意の目標 | `js/raid/signal.js`（受信機と通信箱）, `supply.js`（封鎖物資箱）, `container.js`（漁る処理の共通部分） |
| 演出の接着 | `js/raid/present.js`（イベント→音・エフェクト・振動・HUD） |
| 描画 | `js/render/render.js`（カメラ・霧・視界）, `folk.js`（人物。装備と銃の部品が見た目に出る）, `sprites.js`, `fx.js`, `thrown.js`・`soft.js`・`haze.js`（投げた物・煙・霧）, `refinery.js`・`shipyard.js`（マップ専用の設備）, `signal.js`（受信機） |
| アイテムの絵 | `js/render/icons.js`（元の70品）, `iconkit.js`（共通の描画道具）, `ico_*.js`（追加した1,670品） |
| レイドの UI | `js/ui/hud.js`, `bodyview.js`（体の図）, `signalnav.js`（受信機への案内）, `coach.js`（ヒント）、CSS は `css/hud.css`・`input.css` |
| 持ち物の UI | `js/ui/invui.js`（全体）, `invgrid.js`（格子）, `invcard.js`（品物の札）, `invlist.js`・`kana.js`（一覧と検索）, `invpane.js`（絞り込み・並べ替え・まとめ売り・重さ）, `modui.js`（銃の改造）, `itemfacts.js`（品物の数字の言い方） |
| 拠点の UI | `js/ui/screens.js`（枠・タイトル）, `hubparts.js`（共通の部品）, `resultui.js`（結果）, `deployui.js`（出撃）, `kitui.js`・`careui.js`（装備と体の具合）, `mapui.js`, `shopui.js`・`faceui.js`・`itemui.js`（取引・商人・品物の札）, `jobsui.js`（依頼）, `hideoutui.js`（隠れ家）, `recordsui.js`・`dexui.js`・`signals.js`（図鑑・収集・戦績・無線記録）, `settingsui.js`, `news.js`（更新のお知らせ）, `dialog.js` |
| データ | `js/data/items.js`（全品をまとめる）, `cat/*.js`（追加した1,670品）, `gunsys.js`（部品の合う・合わない）, `loot.js`・`pools.js`（どこから何が出るか）, `locks.js`（鍵のかかった箱）, `traders.js`・`barter.js`（商人と物々交換）, `tasks.js`・`jobs.js`（依頼）, `sets.js`（収集）, `signals.js`（局と記録）, `hideout.js`（設備・レシピ・漂着網の表）, `maps.js`（3マップを登録） |
| ゲームロジック（DOMなし） | `js/game/profile.js`（プロフィール・レイド結果・補充・特需）, `inventory.js`, `itemutil.js`, `gun.js`（部品と詰まり）, `shop.js`（信頼・品ぞろえ・交換・修理屋）, `care.js`（家での手当て・診療所・修理・保険）, `dex.js`（図鑑・収集・噂）, `hideout.js`（強化・製作・漂着網） |
| 仕様 | `docs/SPEC.md`（API契約。§9 = UIモジュール、§12 = 隠れ家、§13 = 霧中通信、§14 = 造船所・封鎖物資箱・補充・特需）, `docs/SYSTEMS.md`（0.8 の仕組み）, `docs/CATALOG.md`（アイテム）, `docs/SOUNDS.md`（音）, `docs/research/brief.md` |

## 2. 現状（BETA 0.8・2026-12-22）

製品版へ向けた最初の大型アップデートです。ねらいは、アイテムを1,500品以上足すこと、めったに出ない品を作ること、難度をこの種のゲームの本格派に近づけること、音を作り直すことの4つです。

**0.8 で入れたもの**（仕組みの説明は [SYSTEMS.md](SYSTEMS.md)）
- **アイテム1,670品を追加**（合計1,740品）：武器、部品、弾、防具、かばん、薬、食べ物、投げ物、鍵、工具、貴重品、ガラクタ。すべてに名前・説明・専用の絵がある。データは `js/data/cat/`、絵は `js/render/ico_*.js`。
- **幻（希少さ6）36品**：店には並ばず、鍵のかかった箱などでまれに見つかる。噂を頼りに探せる。
- **体**：7つの部位、出血と大出血、骨折、水分と満腹度、重さ。傷は次の出撃まで続き、薬・時間・ナギの診療所で治す。
- **銃の部品**：8か所に付け外しでき、精度・反動・音・倍率が変わる。傷んだ銃は弾が詰まる。
- **投げ物7種、鍵のかかった箱108か所、商人6人（信頼・入れ替わる品ぞろえ・物々交換309通り・修理・保険）、依頼57件、図鑑、収集26組。**
- **敵**：組で動き、回り込み、撃ち合いの間に味方が動き、無線で仲間を呼び、傷の手当てをする。
- **音**：銃声・足音・持ち物・環境音・画面の音を、CC0 の録音368本から作り直した（229音、761種）（[SOUNDS.md](SOUNDS.md)）。
- **画面**：レイド中の表示、持ち物、改造、取引、依頼、図鑑、出撃準備を、新しい仕組みに合わせて作り直した。
- **仕上げ**：独立した点検を7回（初めて遊ぶ人の目、品物の名前、資料、コード、動き、画面の見比べ、文章）行い、指摘を直した。小さい横画面で操作の案内が自分のキャラに重ならない、文章は文節で折り返す（`tx()`）、保険の品は次の出撃が短くても届く、開けられる木箱には留め金が付く、広げた折りたたみ端末でも倉庫の10列がすべて見える、など。

**数字**（自動プレイで測った値）

| | 港 | 製油所 | 造船所 |
|---|---|---|---|
| 生還（その段階の装備） | 45% | 30% | 26% |
| 時間の中央値（生還／死亡） | 278／145秒 | 246／121秒 | 255／96秒 |
| 1回あたりの収支（保険あり） | +12,400 CR | +14,700 CR | +15,400 CR |
| その中央値 | +3,800 CR | −12,300 CR | −12,900 CR |

- 支給品だけの初めの2回は48%が生還する。満タンのHPから1発で死んだ例は、死亡640回のうち0。
- 測り方と誤差、数字の動かし方は [SYSTEMS.md](SYSTEMS.md) §14。0.7 の生還は、同じ自動プレイで港56%・製油所40%・造船所32%だった。

**これまでの版**
- **0.7「完全版」**：Codex と Gemini が 0.5 から別々に作った 0.6 を1本にまとめた版。霧中通信を3マップに、黒崎造船所と封鎖物資箱を作り直し、補充・今回の特需・戦利品の片付け。
- **0.6**：Codex の霧中通信・タイトルの絵・拠点の曲、Gemini の黒崎造船所・封鎖物資箱・補充・特需・曲。
- **0.5**：潮見製油所とボス「残火」。フォントを同梱。開発ルールを `AGENTS.md` にまとめた。
- **0.4**：隠れ家（SPEC §12）。レイド中の再読み込みの扱い（`Raid.inDanger()`）。
- **0.3**：QA の指摘29件（`docs/QA-alpha02.md`）をすべて修正。

**既知の課題（優先度順）**
1. **実機で未確認**：iPhone・Android の本物では動かしていない（Chromium のエミュレーションと、パソコン版の WebKit だけ）。音も、人の耳では確かめていない。
2. **iPhone の「戻る」**：画面の左端から指をすべらせて前のページへ戻ると、ゲームが閉じる。レイド中なら「行方不明」になり、装備を失う。Android の戻るボタンは対応済み（開いている札や持ち物を順に閉じ、何も開いていなければ一時停止）だが、本物では未確認。
3. **難度は自動プレイでしか測っていない**：人が遊ぶと、慣れるまでは表より生還しにくく、慣れれば生還しやすいはず。数字は `js/config.js` の `RAID` と `js/raid/ai.js` の `KIND`・`OPEN`・`GRACE`。変えたら [SYSTEMS.md](SYSTEMS.md) §14 の表も測り直す。
4. **造船所の出だし**：自動プレイの4回に1回は、1分以内に終わる。多くは、自分の銃声で3〜4人を一度に呼んだとき。ボスは、護衛がいないと弱い。
5. **稼ぎは保険に大きく左右される**：保険の設定は初めはオフで、2回目の出撃から準備の画面で勧める。何も持たずに始めた人の財産は、依頼を受けないとなかなか増えない。
6. **効果音**：大口径の銃の余韻と、金属の床の足音が弱い。録音を足すなら [SOUNDS.md](SOUNDS.md) の手順で。
7. **初回の読み込み**：タイトルまでに約1.5 MB を読む（0.7 は約0.7 MB。増えた分はアイテムの表と絵を描くコード）。遅めのスマホと 10 Mbit/s の回線に見立てて測ると、タイトルまで約2.6秒（0.7 は約1.6秒）。効果音（合計約5.9 MB）は、最初のタップのあと、使う組から順に読み込む。
8. **隠れ家のレシピは11のまま**（N4）。天候は「薄霧」「濃霧」だけ（N2）。
9. **使っていない古い画像**：`docs/qa/` の `alpha06.png`・`signal.png`・`ja-ui-alpha05.png`（Codex が 0.5〜0.6 で作った確認用の画面）は、どこからも参照していない。消してよい（`signal.png` には白地に赤い十字の絵が写っている）。

## 3. 次の開発タスク（Codex / Claude）

各タスクは独立しています。終えたら §1 のテストをすべて実行し、緑のまま保ってください。

### N1. 実機での確認（iPhone / Android）
- Chromium のエミュレーションとパソコン版の WebKit でしか確かめていない。オーナーに遊んでもらい、気づいた点を集めて直す。
- 見る点：スティックと投げるボタンの反応、射撃とエイム補助、文字の読みやすさ（屋外）、発熱と電池、録音の音量と音切れ（マナーモード、Bluetooth）、難度、途中で電話が来たときの復帰、「戻る」の操作（課題2）。

### N2. 天候と時間帯
- 今の条件は「薄霧」「濃霧」だけ（`raid.cond`）。雨（足音と銃声が届きにくい）、夜（視界が狭く、明かりの下だけ見える）を足し、出撃前に予報として見せる。熱源を映す照準器や、灯りの部品が生きる。
- 完了条件：条件ごとに音・視界・敵の知覚が変わること、`tests/sim.test.mjs` と `tests/ai.test.mjs` に条件ごとの確認を足すこと、画質「低」で重くならないこと。

### N3. 通信室（隠れ家の6つ目の設備）
- 出撃前に、受信機のある区画（Lv1）、封鎖物資箱の時刻（Lv2）、有料・不定期の脱出地点の状況（Lv3）が分かる。霧中通信・封鎖物資箱・噂を、拠点の強化につなぐ。
- 完了条件：`js/data/hideout.js` の形に合わせ、`tests/hideout.test.mjs` と `tests/hideout.e2e.mjs` を広げること。

### N4. 隠れ家のレシピを増やす
- 作業台のレシピは11のまま。増えた素材（化学・産業・布・工具）で、部品・投げ物・薬を作れるようにする。`js/data/hideout.js` の `RECIPES`。
- 完了条件：作って売っても、材料を買う値段より高くならないこと（`tests/hideout.test.mjs` と `tests/shop.test.mjs`）。

### N5. 4つ目のマップ
- 追加の手順は SPEC §3.7 と `js/data/maps.js`。生成スクリプト（固定シード）、専用の描画、無線の局と記録3件（`js/data/signals.js`）、鍵のかかった箱と鍵（`js/data/locks.js`）、依頼、`tools/mapcheck.mjs`・`tests/sim.test.mjs`・`tools/smoke.mjs` の `TOURS` への追加までで1組。
- 既存ゲームのマップや配置を真似しない。

### Codex への依頼文テンプレート（コピペ用）
Codex はリポジトリの `AGENTS.md` を自動で読むので、依頼は「何を作るか」だけで足ります。
```
main の最新から始めてください。AGENTS.md、docs/HANDOFF.md、docs/SPEC.md、docs/SYSTEMS.md を読んでから、次の作業をしてください。
（ここに作業の内容。例：HANDOFF.md の「N2」を実装する）
AGENTS.md のテストをすべて実行してから、プルリクエストを作ってください。説明欄には、変更点の要約と各テストの結果を書いてください。
```

## 4. Gemini に頼むタスク

- **始める前に**：Drive の `fogline-src.zip` と `00_はじめに` を必ず最新のものに読み直す（古い ZIP から作ると、あとで他の人の変更とぶつかる）。
- **G1. 日本語テキストの校正**：`js/data/*.js`、`js/data/cat/*.js`（アイテム1,740品の名前と説明）、`js/ui/*.js` の文言を、自然で短い表現に直す提案（ファイル名と行番号つき）。文体と用語は AGENTS.md「画面の文言」。
- **G2. 画像**：タイトルの別案、4つ目のマップの構想画、収集の挿絵。実在の人物や既存ゲームのキャラに似せないこと。
  - 使用中の画像：`assets/minato.webp`・`yoichi.webp`・`nagi.webp`・`kanna.webp`・`toji.webp`・`yura.webp`（商人6人）、`assets/signal.webp`（タイトルと記録の無線機）、`assets/icon-192.png` と `favicon.ico`（アプリのアイコン）、`assets/keyart-960.jpg`（拠点と結果画面の背景）。
- **G3. マップや仕組みの下書き**：ASCII のマップは SPEC §3.7 の記号表に従う。文章だけの設計でもよい。

## 5. 曲と音（Suno / Gemini）

- 拠点の曲は「十三番船の灯」（合成、既定）と「引き潮」（録音）から設定で選べる。結果画面には専用の曲がある。レイド中は無音（環境音のみ）が仕様。
- 曲を足すとき：MP3 を `assets/` に置き、`js/core/music.js` の `TUNES` に1行（名前・ファイル・音量・つなぎの秒数）、選べるようにするなら `HUB_TUNES` に加える。音量は約 −23 LUFS、始めと終わりをフェードにすると継ぎ目が消える。`node tools/audiocheck.mjs` で確かめる。
- Suno 用のプロンプト例（拠点の別の曲）：
  ```
  dark ambient, cinematic, slow 70 bpm, foggy harbor at dusk, distant foghorn, low synth drones, sparse felt piano,
  subtle tape hiss, melancholic and tense, instrumental, no vocals, loopable
  ```
- MP3 は Google Drive 経由か添付で渡せば、Claude が組み込みます。
- **効果音の録音を足すとき**は [SOUNDS.md](SOUNDS.md)。使ってよいのは CC0 の録音だけで、出どころを `assets/sfx/CREDITS.txt` に書く。自動の取得を断っているサイト（OpenGameArt、Kenney、Freesound など）からは、AI に取りに行かせず、オーナーが自分でダウンロードして渡す。

## 6. 渡し方
- **GitHub（Codex 推奨）**：https://github.com/Arrow123au/wassaa （公開リポジトリ、既定ブランチ `main`）。Codex のクラウド版は main から作業してプルリクエストを作り、オーナーがマージします（AGENTS.md「作業の流れ」）。
- **Google ドライブ（Gemini 推奨）**：「FOGLINE（Gemini・Codex 用）」フォルダ。説明、仕様、ゲームデータ、`fogline-src.zip`（ソース一式、テスト込み）、画面写真があります。
- **遊べる版**：main にマージされたら、Claude に「main をアーティファクトに反映して」と頼めば、Claude が全テストを実行してから更新します。
