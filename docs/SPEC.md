# FOGLINE — spec (shared contract for all contributors)

> 2.0 霧が晴れる日 (the release): 11,000 items; every rate of a fine find in one place (`js/data/finds.js`), drawn box by box; 暁級 (rarity 8) with three things
> for good; a main story of 43 requests with an ending, fourteen lasting perks, notices and bounty letters (`js/game/campaign.js`, `board.js`); gear of 24 crews and
> charms (`gearEffects`); fog cards, charts, sealed boxes and the keeper's diary (`js/game/slips.js`); a grade for every gun (`js/game/gunscore.js`) and a voice
> (`js/core/gunvoice.js`); a fallen enemy is searched bag by bag and shown as he was (`js/raid/frisk.js`, `js/ui/fallenview.js`). All of it: SYSTEMS §24. Wire format 6.
>
> BETA 1.8 海図の余白: outside 霧浜 the safe pouch takes only what was brought along (`js/game/pouch.js`); boxes near the landing hold everyday goods and
> what is worth carrying lies inland, more of it the harder the shore, with one legendary draw per red district (`js/raid/fieldstock.js`); forty pieces of equipment;
> the belongings of a fallen enemy as a list, rounds that fit, the tidying of the stash. Maps and enemies are those of 1.7, on the atoll
> too (the rule of the safe pouch holds there as well). Wire format 5.
>
> BETA 1.7 沿岸市と図書船: 3,558 goods of ten new uses in a market of their own (sealed boxes, close-combat tools, launchers, inserts, special packs, survey tools),
> courier runs from box to box with letters as the reward, twelve floating vaults, thirty treasures of the coast, the investigations of the cape, sixteen more jobs, and
> 「回転」, marks and moving many items at once in the stash. Maps, enemies and the atoll are those of 1.6. Wire format 4.
>
> BETA 1.6 遠凪環礁へ: the atoll, a fifth destination that a card key opens for one crossing. Four chiefs whose attacks are announced on the ground, one way out behind
> them, and equipment of a seventh rarity. Alone, or two to four people with one card (§20, `docs/SYSTEMS.md` §23). The four ordinary maps are the same but for the cards in their boxes.
>
> BETA 1.5 仲間と戦う: two to four people fight side by side in one real raid, each with his own kit: more enemies for more people, help for
> whoever has fallen, everybody's own loot and way out, eight calls instead of a chat (§3.6, `docs/SYSTEMS.md` §18). A raid alone is the same.
>
> Since BETA 1.4.1 (友達を誘えるように) whoever is invited keeps his save on his device without being told of errors, the progress can be carried on as text
> (引き継ぎコード), the game has a button of its own to invite people, and runs as an app on a plain web site (`docs/SYSTEMS.md` §22).
>
> BETA 1.4 広がる三つの岸 widens the other three maps: refinery 184×152, shipyard 200×160, cape 208×160 tiles, 7 exits and 15 minutes each (§3.7).
>
> BETA 1.3 広がる霧浜 widens the port to 224×168 tiles: 23 districts, 9 exits, 15 minutes.
>
> BETA 1.2 lets two to four people meet in a room and walk one map together (a trial: nothing is at stake, enemies leave people alone); see
> `docs/SYSTEMS.md` §18. A raid alone is the same to the bit.
>
> BETA 1.1 渡りの支度 brings the goods of the chapter: 976 of them, four books by one plan (`docs/CODEX_ITEMS.md`), 4,279 items in all, and a
> map of the raid that can be enlarged (`docs/SYSTEMS.md` §17, §20).
> BETA 1.0 渡りの支度 added skills that grow by doing (`js/game/skills.js`, `docs/SYSTEMS.md` §21), handbooks that teach them, layouts for
> tablets and computers (§19 there) and the keyboard and the mouse as full inputs (§20 there).
> BETA 0.9 潮の記憶 is two updates in one: a fourth map with rain and night, the radio room and 21 recipes (§15.1), and 1,500 goods with
> investigations, 26 recipes, collections and filters (§§15.2–19). Every gun and every piece of gear was given
> numbers of its own (`docs/CATALOG.md` §2, `docs/SYSTEMS.md` §16).
> BETA 0.8 added the body with its wounds, gun parts, thrown things, locked boxes, six traders, insurance, collections, 1,670
> items and recorded sound. They are described in **`docs/SYSTEMS.md`** (rules and where they live), **`docs/CATALOG.md`** (how an item
> is written and drawn) and **`docs/SOUNDS.md`** (how a sound is made and played). This file keeps the contracts between the modules;
> where a number here differs from `js/config.js` or `js/data/`, the code is right.

FOGLINE (フォグライン) is an ORIGINAL top-down extraction shooter for the browser of phones, tablets and computers.
Genre loop: prepare a loadout in the safehouse → deploy into a fog-covered raid → loot containers
and enemies → reach an extraction point before the timer ends → keep what you carried out.
Die (KIA) or run out of time (MIA) and you lose everything you carried except the safe pouch.

It runs as a static web page (ES modules, no build step, no bundling, no external JS libraries),
published as a multi-file claude.ai artifact and opened on phones and tablets, upright or lying, and on computers.

## 0. Originality guardrails (hard rules)

- Never use names, terms, maps, items, characters or UI styling of existing games (Escape from Tarkov,
  Arena Breakout, Escape from Duckov, ARC Raiders, Marathon, etc.). Examples to avoid: PMC, Scav, BEAR,
  USEC, rubles/roubles as currency, "Factory/Customs/Interchange/Reserve/Labs", LEDX, GPU/graphics card
  as a valuable, physical bitcoin, "secure container" wording, "found in raid", "Gamma/Alpha container",
  real gun brand/model names (AK, M4, Glock, MP5, Remington...). Use only the names in this spec or
  new original ones.
- Real calibers as generic words are fine (9mm, 5.56, 7.62, 12ga).

World: the fictional port city 霧浜 (Kirihama). After the "白潮 (White Tide)" chemical-fog incident the
district was sealed. Contractors slip in to salvage valuables and sell them to a broker.
- Player: a contractor; the texts say 客 (Minato speaking) or leave the word out. `runner` is only the id in the
  code: never show ランナー, it is another game's term for its players (docs/research/brief.md §6). Currency: クレジット, written `CR` (e.g. `12,500 CR`).
- Hostile factions: ストレイ (Strays — scavenger gangs, weak gear), ウォーデン (Wardens — remnants of the
  old cordon force, good gear, guard the HQ), ライバル (Rivals — contractors of other brokers, AI, who loot and extract),
  bosses 「鉄面」 at the port, 「残火」 in the refinery control block, 「鯨骨」 in the shipyard hull assembly hall, and 「霧角」 in the lighthouse of the cape.
- Traders: ブローカー「ミナト」(Broker Minato: goods, insurance), ヨイチ (guns), ナギ (medicine), カンナ (armour), トウジ (tools), ユラ (keys, curios, rumours).
  Makers and places in item texts: 霧浜工廠, 黒崎精機, 汐路製作所, 三ツ瀬銃砲店; 鴎崎, 汐尾, 砂倉, 三ツ瀬. All invented.
- The セーフポーチ grows from 2×2 to 4×3 with the 隠れ家 金庫 and survives a death. Only the port allows
  securing new finds. The other four destinations take only items brought on that raid (§12).
- UI language: Japanese. Short English accents are OK in display type (e.g. FOGLINE, KIA, MIA).

## 1. Tech conventions

- Plain ES modules under `js/`, loaded by `index.html` via `<script type="module" src="js/main.js">`.
  Relative imports with explicit `.js` extensions. No npm runtime deps, no CDN: the fonts are bundled subsets in
  `assets/fonts/` (`node tools/fontcheck.mjs`), nothing is loaded from another host.
- Modern JS (ES2022). No TypeScript. Keep modules focused; JSDoc on exported functions.
- Coordinates: world units = pixels at zoom 1. `TILE = 32`. +x east, +y south. Angles in radians,
  0 = east, positive = clockwise (canvas convention). Time in seconds.
- Hot paths (per-frame update/render) avoid allocations where reasonable; no per-frame DOM layout thrash
  (update DOM text only when it changes).
- Randomness in the raid goes through a seeded RNG (`util.js` `makeRng(seed)`), never `Math.random()`
  in simulation code (visual-only jitter may use Math.random).
- Page runs in a sandboxed iframe: no alert/confirm/prompt, no window.open, no downloads, storage may
  throw (always try/catch), audio/fullscreen only from user gestures.
- Everything must work from 320×568 upright and 568×320 sideways up to 3840×2000; primary target 844×390 landscape phone. An iPad
  and a large window on a computer show the same layouts drawn larger (js/core/scale.js, SYSTEMS.md §19).
- Values shown in UI: numbers go through `fmt()` (`js/core/util.js`), never through `toLocaleString` or `Intl` (slow on phones).

## 2. File ownership

Each file has one owner. Do NOT edit files you do not own. If you need a change in someone else's file,
write a "PATCH REQUEST" section in your final report (file, exact change, reason). Shared files listed as
"core" are owned by the lead (integrator).

| File | Owner | Purpose |
|---|---|---|
| index.html, css/game.css (base), js/main.js | core | boot, screens, loop |
| js/config.js | core | tuning constants |
| js/core/util.js, js/core/state.js, js/core/events.js | core | helpers, global state G, event bus |
| js/core/save.js, js/core/platform.js | core | persistence, claude.ai capabilities |
| js/core/copy.js, js/ui/copyui.js, tests/copy.test.mjs, tests/friend.e2e.mjs | core | 引き継ぎコード: the whole progress as one text, carried by hand to another device (docs/SYSTEMS.md §22.3) |
| js/ui/inviteui.js, js/ui/homeui.js, css/invite.css, manifest.webmanifest, tests/fakeshare.mjs, tests/invite.e2e.mjs | core | bringing friends in: the share button of claude.ai, the link of a plain web site, the home screen of a phone (§22.1, §22.4) |
| js/net/*.js, js/ui/lineui.js, tests/fakeroom.mjs | core | the line to other people's pages (docs/SYSTEMS.md §18): rooms, what is said and when, who leads, the test of the line |
| js/net/lobby.js, js/ui/coopui.js, css/coop.css, tests/lobby.test.mjs, tests/coop.e2e.mjs, tests/together.e2e.mjs, tests/devices.e2e.mjs | core | meeting before a raid together: open rooms, my room, ready, the common start |
| js/net/coraid.js, js/net/coworld.js, tests/coraid.test.mjs, tests/coworld.test.mjs, tests/cofight.test.mjs, tests/copages.mjs, tests/walk.e2e.mjs, tests/coraidend.e2e.mjs | core | the people and the world of a raid that several pages share; hits, losses and the way home |
| js/raid/down.js, js/ui/downui.js, tests/down.test.mjs, tests/down.e2e.mjs | core | who has fallen, crawls and is helped up |
| js/ui/callui.js, css/calls.css, tests/calls.test.mjs, tests/calls.e2e.mjs | core | 合図: eight words for the others |
| tools/coplay.mjs, tests/coop.test.mjs, tests/coplay.test.mjs | core | how much harder a raid is for several people (`COOP`, js/config.js), and automatic players who raid together |
| js/ui/matesui.js, tests/mates.e2e.mjs | core | how the others are shown in a raid: list, ring and name, pins, map, lines, the state of the line |
| js/world/map.js | core | map parsing, tiles, collision, rays, segments |
| js/raid/raid.js, actor.js, combat.js, player.js | core | raid simulation |
| js/raid/party.js, tests/party.test.mjs | core | several people in one raid: who counts, where they begin, the check that every page built the same world (§3.6, docs/SYSTEMS.md §18) |
| js/raid/signal.js, supply.js, container.js | core | the two optional encounters (§13, §14.1) and what they share |
| js/game/itemutil.js, js/game/inventory.js, js/game/profile.js | core | item helpers, grid logic, profile/economy |
| js/data/maps.js, js/data/map_*.js, tools/map* | map agent | the map content |
| js/data/items.js, js/data/loot.js, js/data/traders.js, js/data/tasks.js | data agent | content & balance |
| js/data/cat/*.js, js/data/gunsys.js, pools.js, locks.js, sets.js, barter.js (generated), js/render/ico_*.js, iconkit.js | data agent | the catalogue: 3,206 of the 3,209 additions to the original 70 with drawings; the cape's `ar_gannet`, `v_lens`, `v_logbook` stand in items.js (docs/CATALOG.md) |
| js/game/skills.js, js/raid/deeds.js, js/ui/skillsui.js, css/skills.css, tests/deeds.test.mjs | core, ui agents | 腕前: skills that grow by doing (docs/SYSTEMS.md §21) |
| js/raid/body.js, throw.js, lock.js, js/game/gun.js, shop.js, care.js, dex.js | core | the systems of BETA 0.8 (docs/SYSTEMS.md) |
| js/core/samples.js, js/data/sfx.js (generated), assets/sfx/, tools/sfxpack.py | audio agent | recorded sound (docs/SOUNDS.md) |
| js/core/audio.js | audio agent | procedural Web Audio |
| js/world/vis.js, js/world/path.js, tests/vis.test.mjs, tests/path.test.mjs | geometry agent | visibility polygon, A* |
| js/render/icons.js, js/render/sprites.js | art agent | procedural item icons, actor/prop sprites, tile textures |
| js/render/fx.js | fx agent | particles, decals, lights, screen shake |
| js/core/input.js | input agent | touch joysticks/buttons + keyboard/mouse, and what the controller does in a raid |
| js/core/pad.js, awake.js, js/ui/padnav.js, padplaces.js, padglyph.js, css/pad.css, tests/pad.*.mjs | core, ui agents | the controller: its buttons and sticks, the ring in the menus, the bags and the map, the pictures of the buttons (§5, SYSTEMS.md §17) |
| js/render/render.js | render agent (wave 2) | camera, static layer, lighting, entity drawing |
| js/render/refinery.js, shipyard.js, cape.js, signal.js | render agent (wave 2) | site art of three maps, the radio |
| js/raid/ai.js | ai agent (wave 2) | enemy behaviour |
| js/ui/hud.js | hud agent (wave 2) | in-raid HUD |
| js/ui/invui.js, screens.js, hubparts.js, dialog.js, css/{inv,screens}.css | ui agents (wave 2) | inventory grids, hub and result screens |
| js/ui/signals.js, signalnav.js, css/signals.css | ui agents (wave 2) | 霧中通信: journal, banner, guide in the raid (§13) |
| js/data/hideout.js, js/game/hideout.js, js/ui/hideoutui.js, css/hideout.css | hideout (§12) | 隠れ家 data, logic, hub tab |
| js/data/traits.js, wanted.js, js/raid/traits.js, tools/balance.mjs | data agent | 持ち味 of the guns, goods that are asked for, the check for twins (SYSTEMS.md §6, §16) |
| js/data/signals.js, jobs.js, dives.js, js/game/dive.js, js/raid/dive.js, js/ui/diveui.js, bay.js, css/dive.css | core, ui agents | stations and recordings (§13), jobs of the traders, 調査 (§16, SYSTEMS.md §10) |
| js/data/tide.js, dexpages.js, js/game/dexpack.js, salvage.js, repack.js, js/ui/dexui.js, salvageui.js | core, ui agents | the chapter 潮の記憶: its goods, the pages of the 図鑑 and how they are saved, 漂着物の交換, 詰めて取る (§16, SYSTEMS.md §9) |
| js/data/trek.js, tools/stockcheck.mjs, dexpage.mjs | data agent | the chapter 渡りの支度: its goods, its quotas and the check of every new thing (docs/CODEX_ITEMS.md) |
| js/game/intel.js | core | the next raid, its forecast and the reports of the 通信室 (SYSTEMS.md §15) |
| js/raid/present.js, soundscape.js, js/render/folk.js, haze.js, thrown.js, soft.js | fx, render and audio agents | what an event looks and sounds like; people, fog, thrown things |
| js/render/plates.js, tidepaint.js | art agent | the way into all item pictures; tools of the drawings of 潮の記憶 |

## 3. Data model

### 3.1 Item definitions (`js/data/items.js`)
`export const ITEMS = { [id]: def }` — plain objects: the 70 of the alpha versions, written out here, and the catalogue of
`js/data/cat/*.js`, written as one line per item (docs/CATALOG.md). Common fields:
```
id, name (JP), short (≤6 chars for grid labels), type, w, h (grid cells), weight (kg), value (CR, base),
rarity (1 common … 5 legendary, 6 = 幻, 7 = 秘宝級, 8 = 暁級, all three absent from shop stock), icon (key from the icon vocabulary §6.1), tint (optional CSS color),
desc (JP, one line)
```
Type-specific:
(Since BETA 0.8 there are 7 weapon classes, 14 calibers, families and part slots, all in `js/data/gunsys.js`, and the types `part`, `throw`, `tool`, `aux`
and `food`; every field of every type is described in `docs/CATALOG.md`. The core of it:)
- `type:'weapon'`: `slot:'primary'|'secondary'`, `wclass` (a key of `WCLASS`), `fam` (a key of `FAMILIES`),
  `caliber` (a key of `CALIBERS`), `mag` (rounds), `rpm`, `auto` (bool), `spread` (deg, hip base cone),
  `moveSpread` (deg added at full speed), `bloom` (deg added per shot), `bloomMax` (deg),
  `bloomRecover` (deg/s), `dmgMul`, `speed` (bullet px/s), `range` (px), `reload` (s), `equip` (s),
  `noise` (px radius heard by AI), `kick` (camera shake 0..1).
- `type:'ammo'`: `caliber`, `dmg`, `pen` (0..75), `armorDmg` (0..1), `pellets` (default 1), `stack`
  (max per stack), `tracer` (CSS color). `value` is per round.
- `type:'armor'|'helmet'`: `tier` (1..6), `dur` (max durability), `speedMul` (≤1).
- `type:'rig'|'backpack'`: `grid:[w,h]`, `speedMul`.
- `type:'med'`: `use:{ time (s), heal (HP per use), stopBleed (bool), stamina (bool refill) }`, `uses`.
- `type:'valuable'|'junk'|'key'`: no extra fields (`key` may have `opens: 'vault'`).
- `stack` (optional, any type): max stack count; omitted = not stackable.

Required ids (other modules reference them; the data agent may add more but must keep these):
`pistol_hound, smg_wasp, sg_mule, ar_kestrel, br_vulture, dmr_heron,`
`a9_fmj, a9_ap, a556_fmj, a556_ap, a762_fmj, a762_ap, a12_buck, a12_slug,`
`vest_soft, vest_plate, vest_heavy, helm_cap, helm_combat, helm_heavy,`
`rig_chest, rig_assault, bp_sling, bp_day, bp_hiker, bp_raid,`
`bandage, medkit, surgkit, adrenaline,`
`v_watch, v_ring, v_lighter, v_drive, v_phone, v_board, v_battery, v_fogvial, v_ampoule, v_binoc,`
`v_camera, v_tools, v_goldbar, v_docs, v_cat, v_whisky, v_radio, v_canned,`
`j_bolts, j_wires, j_tape, j_fuel, key_vault`, plus the items of alpha 0.6 and 0.7: weapons `smg_tern, dmr_shear, sg_cormorant`
(rewards of the radio jobs, §13), radio cargo and finds `v_spool, v_chart, v_relay, v_prism, v_mallet, v_axe`, those of the cape (BETA 0.9) `ar_gannet, v_lens, v_logbook`,
`hemostat, antidote, v_gauge, v_manifest, v_catalyst, v_flarebox, j_valve, j_filter`.

#### 通常4地区の秘宝級30点

The 30 coastal discoveries (`SHORE`) have `type: 'valuable'`, `rarity: 7` and `shore: true`. Draw once per player on entry to one of the four ordinary maps. No draws on a trial or the atoll. The extra item occupies a real cell and cannot be secured in the pouch. Atoll equipment and its ward remain exclusive to their chiefs. The existing item instance and discovery formats suffice.

#### 専用の鍵とカードで開く水上保管庫12室

Each ordinary coast has three extra 5×5 floating vaults in water. The old map data, entry points, locks and original door stay in place. `VAULTS[map]` fixes the order of new doors and the position of each shelf. The same overlay applies to both maps and raids. A `key` with a `vault` id grants access only to its own door. No substitute card or lockpick works. The existing door message opens the shared room, whose shelf cannot be searched through the wall. `GRADES[].each` says how many of each of its three kinds of goods lie there (2, 3 or 5). Its `own` flag says that a key has lost a use on it: if several people open one door before they hear of each other, only the lowest seat pays that use (`wornInVain`).

#### 沿岸市の10用途、3,558点

`COAST` is the 3,558-item catalogue for the dock market. Definitions reuse existing item types and carry `coast` and `story`. They extend the ordinary gear and loot interfaces with mount, band, cast, plate, blade, cradle, parcel, points or survey fields. Item instances still use the existing q, p, n and g fields. Unsealing in the hub is atomic. Close strikes use the existing interact action, check the target again and defer to reviving a teammate. A player's own rig protects worn armour one charge per impact, and the pellets of one shell (`h.shot`) are one impact. Protocol 4 carries an 8-bit throwable number, strike in ME.act and bit 8 of hit.flags. Item numbers still use 13 bits. The winter delivery appends 279 definitions on page `!021`. Its `return` and `sealed` gauges pool two kinds of landmarks each before applying their range and three-pin cap. A locked safe counts once. No item behind a vault door is disclosed.

#### 集めたい品の印

The optional `flags.marks` string uses the same immutable four-character codes and compact pages as `dex`, with an independent cache. Missing marks default to the empty string. `setMarked(p, id, on)` acts on a kind at the hub and is idempotent. Never derive a discovery, a reward, or a search result for an unknown name from a mark. The marked chapter groups known and unknown entries and counts rarities within that list. Marks participate in the stash's needed filter. Automatic bulk sales omit marked goods. Intentional sales warn about marked goods, including loaded ammunition, attached parts and the contents of bags.

#### 海図の余白

The `soundings` catalogue adds 15 guns and 25 pieces of protective equipment. It uses the existing weapon families,
traits, sockets, damage, weight, armour and shop rules. Nothing is automatically granted. The new 40-item chapter
has a separate discovery page `!022` and two filters in 記録 → 図鑑. Its art is registered in `js/render/plates.js`.
`node tools/stockcheck.mjs soundings --rows` reports the comparisons. The older chapter still has 1,000 items.
No profile fields change. Existing discovery codes, item IDs, saves and prices stay valid.

### 3.2 Item instances (saved in profile; plain JSON)
```
{ u: 'uid', id: 'defId', n?: count (stackables), r?: 0|1 (rotated 90°), d?: durability (armor/helmet),
  m?: the durability repairs can still reach (falls with every repair), p?: { [part slot]: part id } (weapons; a gun's d is its wear, 0..100),
  ld?: { a: ammoDefId|null, n: loaded rounds, i?: free-issue rounds among them } (weapons),
  g?: Grid (rig/backpack contents), q?: uses left (meds), issued?: true (free issue: the broker pays 0 CR) }
```
**Never read the numbers of a gun from `def(it)`: `gunDef(it)` (`js/game/gun.js`) adds its parts and its wear.**
Without `ld.i` a magazine goes with its gun: all rounds of an issued gun are free issue, none of any other. Shots use up
the ordinary rounds first.
Helpers in `js/game/itemutil.js` (core): `def(it|id)` (an unknown id gives a worthless placeholder marked `missing`),
`newItem(id, opts)`, `itemSize(it) → [w,h]` (rotation aware), `itemValue(it)` (count/durability/loaded-ammo aware),
`ownValue(it)` (the same without bag contents), `durOf(d)`, `wear(it) → [now, top, max]`, `magOf(it)` (with the magazine that is fitted), `issuedRounds(it)`, `itemWeight(it)` (recursive), `cloneItem(it)`.

#### 倉庫でまとめて移す

`carrySelection(profile, fromStash, selected, preview?)` in `js/game/carry.js` plans placement across the equipped rig, pockets, and backpack in that order. The opposite direction uses the stash. Only loose instances in the displayed source can be selected in `js/ui/carryui.js`. Select a range with Shift or tap individual entries. Before committing, the plan runs a second time and checks the profile, direction, source, quantities and target grids. One entire entry fits, including all stack merges, or it stays in its original cell. The safe pouch, equipped slots and items outside the displayed filter are excluded. No additional profile fields.

#### 図書船の中継便

Each of the 22 runs in `js/data/relay.js` has three distinct parcels, all addressed to the same zone. Each parcel uses two separate existing container coordinates. The 66 IDs live outside the economy. A player may choose one for a regular raid on an unlocked map. Collect from the first lid, leave at the second, then extract. A subsequent interaction can open the box normally. Receipt progress and the selected ID belong to the local profile. Items and receipts occupy no cells and give no currency or XP. A letter is available once all three receipts have returned.

`js/raid/relay.js` never rolls, consumes loot, sends a network message or changes the map. No-trip, mismatched map, training and missing-site cases have no prompt. A death, timeout or abandoned run leaves the selection intact and resets this trip. `js/game/relay.js` rejects incomplete receipts, IDs outside the parcel list and duplicate credit. Profile migration and transfer codes allow a maximum of 66 distinct returned receipts.

The original 42 parcel IDs keep their order, destinations and letters. Each of the four ordinary districts has two new runs. The night service is a second collection of letters independent of local time and raid light. The night button jumps to the first unfinished run of the chosen service in the current district. Previous and next still traverse the complete ledger. The last three parcels go into the disposal box. Only the prompt and guide label change. Their receipt still depends on extraction.

#### Stash arrangement

`planTidy(stash, mode, keep, rank)` in `js/game/tidy.js` is only for the outer stash. No item is transferred to or from another grid. The top `keep` rows, including their empty cells and any entry crossing the last protected row, stay intact. Remaining plain stacks are filled to their caps in reading order. Issued goods keep their own stacks. Entries with extra item data are never merged. Surviving entries keep their original traversal order, item identity and contents. Only their coordinates, rotation and stack counts can change.

- `space` compares a bounded set of placements with the merged original. Prefer more empty bottom rows, then the largest empty rectangle, then cells near the top left. This is a heuristic.
- `kind` uses the same catalogue rank as the existing inventory list. If no complete arrangement is found, do not offer to apply it.
- `stack` combines eligible goods in place without moving or turning anything.

The preview in `js/ui/tidyui.js` shows the current and proposed positions at the same scale. Both drawings omit the same unused tail. The free cell count covers the entire stash. Choosing this action from a list or a filter applies to the whole stash and opens the actual grid. The previous view and placement can be restored once. Applying or undoing requires the same grid, item identities and contents. Another inventory change or leaving the stash ends that opportunity. Both changes use the usual save path. There is no saved plan, undo history or new profile field. The existing sort tool retains its own view-only behaviour outside the plain grid.

### 3.3 Grids (`js/game/inventory.js`, core)
`Grid = { w, h, items: [ { it, x, y } ] }` (x,y = top-left cell). API:
`makeGrid(w,h)`, `canPlace(grid,it,x,y,ignore?)`, `place(grid,it,x,y)`, `removeItem(grid,it)`,
`rotateItem(grid,it) → bool` toggles a rectangular item in its own grid. Its card's 回転 first tries the same top left corner, then increasing Manhattan distance (upper rows first, then left). Recheck reveal and item locks before the turn. Keep the item, entry and order intact. Only success notifies the inventory and saves in the hub.

On touch or pen drags, auto-scroll waits until the finger reaches a pane. The lifted preview alone cannot trigger it. Rest near an edge for 220 ms to scroll. Count at most 50 ms per rendered frame so a stall cannot trigger a scroll on its own. Movement of more than 10 layout pixels from the initial point restarts this wait. Mouse and controller behaviour is unchanged.

The raid header measures its inner width after safe insets. On a narrow row the labels sit above their amounts. Bleeding, HP, water, energy and a nine-digit value must remain visible without crossing the close button.
`findSpace(grid,it) → {x,y,r}|null` (tries rotation), `autoPlace(grid,it) → bool` (merges stacks first),
`allItems(grids)`, `cellOwner(grid,x,y)`, `mergeStack(target, src) → leftover`, `splitStack(...)`,
`countItem(grids, id)`, `takeItems(grids, id, n, pred?)` (opens stored bags last), `moveUnits(grid, it, n, to)` (moves the
instance itself), `roomFor(grids, id)`, and for magazines `loadRounds(w, grids, id, n)`, `unloadRounds(w)`,
`addRounds(w, id, n, free?)`. Free-issue and ordinary goods never share a stack (`stacksWith(a, b)`).
`allowedIn(grid,it)` (checked by canPlace/findSpace/autoPlace) holds
the content rules by grid kind `k`: a bag goes only into the stash, loot or (empty) a backpack, and the safe pouch
(`k:'pouch'`) rejects main weapons, body armor and relics. The active raid can further limit deposits to the starting kit (§12).

### 3.4 Profile (save data, `js/game/profile.js`, core)
```
{ v:1, savedAt, credits, xp, level, stash: Grid(10×40),
  loadout: { primary, secondary, armor, helmet, aux, rig, backpack: item|null, pockets: Grid(4×1), pouch: Grid(2×2) },
  tasks: { [taskId]: { state:'locked'|'active'|'done'|'claimed', progress:number } },
  stats: { raids, survived, kia, mia, kills:{stray,warden,rival,boss}, bestHaul, totalEarned, streak, bestStreak, unlocked, heads, far, time, guns:{[class]: kills} },
  settings: { vol, sfx, amb, music, tune:'lantern'|'lowtide'|'capehorn', haptics, aimAssist, leftHanded, quality:'low'|'med'|'high', showFps,
    voice, controlScale, controlOpacity, silentAudio, shake, fullscreen,
    padSwap (○ decides), padRumble, padAwake (the screen stays on), padDead 0.05..0.35, padSticks (left and right changed over), padSigns:'auto'|'ps'|'xbox'|'nin', padMap: { [action]: button } | null },
  flags: { map: 'port'|'refinery'|'shipyard'|'cape', recordings: string[], trackSignal: boolean, /* tutorial, freeKitAt, tips, ... */ },
  hideout: { bench, store, net, med, safe, comms: 0..3, tray: [item instances] },   // 隠れ家, see §12
  trust: { [trader]: CR traded }, shop, body: wounds carried home | null, returns: insured gear on its way back,
  dex: string, sets: { [set]: {…} }, rumor: null | { … },   // BETA 0.8, docs/SYSTEMS.md §11
  skills: { [id]: points }, skillRound: [round of the shops, raw 駆け引き, raw 手仕事],   // 腕前, js/game/skills.js, docs/SYSTEMS.md §21
  rev, wid, sync: { cloud: {rev, wid, past}, past }, resetAt? }   // save versioning (js/core/save.js, see §11)
```

The discovery index `dex` stays a string. Legacy entries contain four characters per id. For a dense release page
`js/game/dexpack.js` writes a four-character header such as `!008` and fixed groups of 18 flags (`~` and three
six-bit digits). Bit positions are immutable in `js/data/dexpages.js`. Keep old pages when adding a new one.
Migration reads both formats, and a new discovery repacks only if smaller. An old client cannot display packed entries.

### 3.5 Actors (raid, `js/raid/actor.js`, core)
Fields every module may read:
```
id, kind:'player'|'ai' ('player': one of the people, not always the one on this screen), faction:'runner'|'stray'|'warden'|'rival'|'boss', name,
n (enemies: which one it is in the order they came, from 1, the same on every page; what is rolled for him comes from `rowOf(raid.seed, n)`),
x, y, r (radius px), vx, vy, face (body/look angle), aim (weapon angle), speed (current px/s),
hp, maxHp, bleed (0..3 stacks), stamina (0..100), sprinting, sneaking, moving,
body (the player only: parts, wounds, water, food, effects; hp and maxHp are then the sums), fit (what the wounds do to speed, aim and hands),
sk (what the player had learned when the raid began, `skillSet(p)`; `NO_SKILLS` for everybody else: always there, never null),
perks (finished collections and skills as one sum, keys of `FX_NAMES` and `pry`; `{}` for everybody else),
armor, helmet (item instances or null), weapons:[it|null, it|null], wi (active index),
reload: null | { t, total }, heal: null | { t, total, it }, fireCd, bloom (deg),
dead, deathT, loot: Grid (AI corpse inventory), seenByPlayer (bool, set each frame),
hurtT (seconds since last damage), lastAttacker (actor|null), alert (0..1, AI), brain (AI state object),
dealt (damage done to him by the people, by seat), lastHit ({ zone, cls, m }: how the one on this screen has hit him last)
of the people: seat, remote (he plays on another page, here he is a figure), me (the one on this screen: a person, not remote), down, away, left
(on the ground, his page in the background, out: nobody fights him), doing ('' | 'search' | 'exit', of the remote ones), aiSkill (below 1 the enemies are gentler to him)
```
Methods (core): `activeWeapon()`, `ammoInMag()`, `tryFire(raid)`, `startReload(raid)`,
`startSwap(raid)`, `startHeal(raid, it)`, `moveInput(raid, dx, dy, dt, mode)` (mode 'sneak'|'walk'|'sprint'),
`faceTowards(angle, dt, turnRate)`, `takeHit(raid, hit)`.

### 3.6 Raid (`js/raid/raid.js`, core)
```
raid = { map: GameMap, rng, seed, t (elapsed s), timeLimit, timeLeft, paused,
  player: Actor (the one on this screen), party: Actor[] (the people by seat, 1 to 4; alone [player]), seat (mine: party[seat] === player),
  world: 'own'|'shown' (does this page think for the enemies? 'shown': they, who comes, the crate and the receiver are set from outside),
  actors: Actor[] (the people included), spawned (how many enemies have come), bullets: Bullet[], containers: Container[],
  ground: GroundItem[], extracts: Extract[], switches: Switch[], noises: Noise[],
  cond: { fog:'light'|'heavy'|'rain'|'night', label, visRange, noiseMul, lampMul, heatMul } (the row of `WEATHER` in js/config.js),
  stats: { kills:{...}, shots, hits, dmgDealt, dmgTaken, switches: [ids], killer, how (what gave out: head, chest, bleed, thirst, hunger, gas, fire) }, startValue (CR at stake), start: [x, y] (the entry, the same for all), begun: [x, y] (my own place at it),
  quiet (s of peace left at the start, §10), strayCap (`map.def.strayCap`, else `RAID.strayCap`; in a real raid with others + `more.strays`),
  state: 'play'|'dying' (2.4 s)|'dead'|'extracted'|'mia', result: null|summary,
  extracting: null|{ ex, t, last (the second the HUD has counted) },
  signal: null|the radio encounter (§13), supplyDrop: null|the supply crate (§14.1),
  view: { R, R2, half, heat, zoom, amp } (how far the player sees, with a scope raised), thrown, clouds, fires, rares,
  luck: a random stream for the skills only (never draw from `rng` for them),
  deeds: Deeds (js/raid/deeds.js: what the player of this screen learns; result.skills = { [id]: raw points }),   // the lasting bonuses are on the Actor: `player.perks`, `player.sk`
  // with others (js/raid/down.js, js/net/coraid.js, coworld.js)
  co: is something at stake with others? (party > 1 and not `trial`), trial: walked for nothing,
  more: { strays, rivals, wave, boss, guard } (what `COOP` of js/config.js has for the number who set out), settled (how many enemies had come before `addMore`), posted (how many wardens stood at their posts at the start: the limit for patrols),
  enemies: Actor[] (by number: `a.n` - 1; also who has left or was never seen here, `{ n, faction, info, dead, left, loot }`), counted: [how many under this number have counted for me (`once`)],
  lying: null|{ left, lain, by, near, work, mine, here, seen, none, lost, killer } (I lie on the ground), helping: null|{ to, t, total } (I help somebody up),
  line: null|{ state, mute, rtt, trial, hears(actor, on) } (how the line is), overheard: null|(kind, r) => … (told of every noise I make: the others have to hear it as well), pace (a guest's clock runs a little faster or slower than time does, until it goes with the host's),
  stats.assists, stats.near: { [faction]: n }, stats.helps, stats.downs, stats.left (nobody was left who could have come) }
Bullet  = { x, y, px, py, vx, vy, dmg, pen, armorDmg, owner, life, color, wclass }
Container = { id, kind, name, x, y (world center), tx, ty, grid, searched:false, revealed:0, total, opened:false }
GroundItem = { id, x, y, it }
Extract = { id, name, kind:'always'|'chance'|'paid'|'switch', x, y, w, h (world rect), open, cost?, switchId?,
            openAt? (raid t when a switch-extract becomes usable) }
Switch  = { id, name, x, y, on }
Noise   = { x, y, r, t (age s), src: actor|null, kind:'shot'|'step'|'loot'|'voice'|'impact'|'reload'|'heal'|'door'|'switch'|
            'signal'|'supply'|'force'|'throw' }   // 'switch': control panel, also the siren of an exit that opens; 'signal': the radio
```
Raid API used by other modules: `raid.emitNoise(x,y,r,kind,src)`, `raid.hostile(a,b)`, `raid.isMe(a)`,
`raid.los(x0,y0,x1,y1)` (sight), `raid.spawnBullet(...)`, `raid.interactTarget` (set by `updateInteract()`).

**Several people** (`new Raid({ …, party: n, seat: k })`: n people from 1 to 4, I sit on k from 0; without them one, as ever). Raids with the
same map, seed and options are the same world on every page, whoever sits where and whatever he has learned or carries: `worldHash(raid)`
(party.js) tells, taken before the first `update`. The others are `remote`: place, aim, gait, HP and flags are written from outside, and
`tick` counts only the timers of the picture for them (the same for enemies in a 'shown' world). What a page decides: everything about its own
player, and what his bullets hit; with world 'own' also the enemies, what they suffer from each other and from grenades, who comes, the crate,
the receiver. In a 'shown' world the clocks of the waves and of the callers run on without sending anybody, so whoever takes it over goes on in
time; the crate is put on the tile the other page names (`land(raid, tx, ty)`, supply.js). Nothing here hurts or costs a remote person
anything: his own page decides what hits him. Enemy bullets end at him, those of the people pass through people. In a real raid (`raid.co`; a
試し歩き has `trial` and nothing at stake) `COOP` adds enemies by the number of people (at the start by how many set out, with every wave by how many are still in it), and whoever is hit to the end goes down first (`down.js`). `counts(a)` (party.js) is
false for whoever is dead, down, away or out: enemies and bullets ignore him, and what he was busy with (`doing`) has ended.

A host handoff can settle a teammate's last hit before the previous host reports a helper. While still playing, match a late report to the
same enemy and the same teammate. With evidence of a hit here, count one assist. If the enemy already counted as nearby, replace that credit.
Repeated reports keep the same killer, body and single award. This uses the existing `died` message.

Never ask `kind === 'player'` for "me". The raid stands still only as `raidStops()` (main.js) says: alone behind a menu, a question or a hidden page, with others never.

### 3.7 Maps (`js/world/map.js`, core) — ASCII format for the five raid destinations
`export default { id, name, nameEn, rows: string[], zones: [], extracts: [], switches: [], playerSpawns: [], aiSpawns: [], boss: {} }`.
All rows have equal length (width 90–448 tiles, height 64–294 tiles). Coordinates in metadata are TILE
coordinates. Legend (one char = one tile):

| ch | meaning | move | sight | bullets |
|---|---|---|---|---|
| `"` | grass | ✓ | ✓ | ✓ |
| `,` | asphalt road | ✓ | ✓ | ✓ |
| `.` | outdoor concrete / pavement | ✓ | ✓ | ✓ |
| `:` | gravel / dirt | ✓ | ✓ | ✓ |
| `_` | indoor floor (tiles/wood) | ✓ | ✓ | ✓ |
| `=` | industrial floor of metal, indoors; inside a rectangle of `decks` under the open sky | ✓ | ✓ | ✓ |
| `+` | doorway (indoor floor) | ✓ | ✓ | ✓ |
| `#` | concrete wall, storage tank or flare stack | ✗ | ✗ | full |
| `%` | brick wall | ✗ | ✗ | full |
| `H` | shipping container wall (steel); in the shipyard also ribs, hull plating, crane feet and the engine | ✗ | ✗ | full |
| `w` | window | ✗ | ✓ | ✓ |
| `f` | chain-link fence; in the shipyard also the edge of the dry dock | ✗ | ✓ | ✓ |
| `~` | deep water | ✗ | ✓ | ✓ |
| `T` | tree | ✗ | ✗ | full |
| `v` | vehicle wreck (low cover) | ✗ | ✓ | low |
| `c` | crates / sandbags / pipe racks (low cover); in the shipyard also keel blocks, timber and steel stock | ✗ | ✓ | low |
| `D` | locked vault door (opens with key_vault) | ✗→✓ | ✗→✓ | full→✓ |
| `K` | container: crate 木箱 | ✗ | ✓ | low |
| `W` | container: weapon case 武器ケース | ✗ | ✓ | low |
| `M` | container: medical cabinet 医療棚 | ✗ | ✓ | low |
| `F` | container: filing cabinet 書類棚 | ✗ | ✓ | low |
| `X` | container: toolbox 工具箱 | ✗ | ✓ | low |
| `S` | container: safe 金庫 | ✗ | ✓ | low |
| `L` | container: locker ロッカー | ✗ | ✓ | low |
| `B` | container: dead body 遺体 (lootable, walkable) | ✓ | ✓ | ✓ |
| `P` | player spawn point (floor) | ✓ | ✓ | ✓ |

"low" cover: blocks bullets unless the shooter is within 56px of that tile (shooting over cover you lean on).
Floor under container/spawn chars = the most common floor among its 4 neighbours.

Zones: `{ id, name (JP), rect:[x,y,w,h], tier:1..3 }` — loot quality and AI placement.
Extracts: `{ id, name, rect:[x,y,w,h], kind, p? (chance), cost? (paid), switchId?, delay? (s) }`.
Switches: `{ id, name, x, y }`. aiSpawns: `{ x, y, faction:'stray'|'warden'|'rival', n, zone, post? }`; `post: 1` marks a warden post
away from the headquarters (`tools/mapcheck.mjs` wants all others in or around the tier-3 zone).
boss: `{ x, y, guards: n, name?, holds? }`. The default boss name is 鉄面. `holds: 1`: he keeps his ground instead of walking up and
fires long bursts with every automatic gun (js/raid/ai.js).
The atoll has `sectors` instead, each `{id, name, x, y, boss}`. Its only exit has `kind: 'seals'` (§20).

A map may bring its own numbers; what it leaves out comes from `RAID`. `strayCap`: strays alive at once (the raid begins with 3 fewer).
`decks: [[x, y, w, h], …]`: metal floor (`=`) in these rectangles lies in the open (a ship's deck, a turntable). It rains there and no wall
answers a shot (`GameMap.isIndoor`).
Meant for wide maps: `timeLimit` (s), `groundLoot: [min, max]` loose items, `goods`: how many finds of the place (`MAP_GOODS`) a box outside
`core` holds on the average, in place of the map's own chance (nothing is locked out there, and the way has to pay), `wave: [min, max]`
strays per reinforcement, `rivals`: how many the waves keep up, one per wave (without it a new one comes only when none is left), and `core:
[x, y, w, h]`, the part the map had before it was widened. A map with `core` counts as wide: waves come from stray points 900 to 2,200 px
from the runner instead of from anywhere, and rivals prefer the next districts (tier² ÷ (1 + distance ÷ 40 tiles)²). A search for a way
looks at 3,500 tiles at the most on maps of up to 12,000 tiles, above that at 35 % of them. At most five entries, drawn at random, are
compared before the raid begins at the one farthest from everybody. See `tests/wide.test.mjs` for the engine contract.

Wide maps grow east and south only. `opened` lists `[x, y, w, h]` rectangles inside `core` where a wall or water became a passage.
Only the build checks read these rectangles. `tests/mapwide.test.mjs` compares all other original tiles and the order and contents
of the original records with `tests/fixtures/core_<id>.json`. Each opening on its own must connect the old bank to every new floor
with the vault closed. Keep the original generator seed and use a separate stream per new district in `tools/mapwide.mjs`.
The port keeps its original 120×90 area in the northwest. A full raid lasts 900 seconds, with 81–105 loose items, a cap of 38 strays
(as many per floor tile at the start as before), 3–5 strays per wave and five rivals. 沖の渡し場 is always open. 赤灯台の舟 opens with probability 0.5. 東検問所 costs 4,000 CR.
The 給電盤 at 東変電所 calls 電動艀 to 東の荷揚げ場 after 60 seconds. The box car beside the platform of 最終貨物便 opens its door and puts out a plank when the train takes people along (`drawTrain`). A vessel that is not always there is no `decal`: `drawBoat`
(js/render/port.js, called by render.js like `drawTug`, `drawBarge` and `drawGondola`) brings the barge in from the sea once `openAt` is
set, and shows the boat of 赤灯台 only in the raids in which its exit is open.

`js/data/maps.js` registers 霧浜港湾地区 (`port`, 224×168), 潮見製油所 (`refinery`, 184×152), 黒崎造船所 (`shipyard`, 200×160) and 鴎崎検疫岬 (`cape`, 208×160).
`mapById(id, level)` resolves a saved id and checks the optional level gate. Missing, invalid or
locked selections fall back to the port. The hub persists `profile.flags.map` and the Raid constructor
accepts either this id or a full definition. The result records the actual map id.

The refinery unlocks at Lv 3. Its fixed-seed generator `tools/mapgen_refinery.mjs` emits the collision
grid and matching `tanks`, `racks`, `flare` and `pier` coordinates for the renderer. Run
`node tools/mapcheck.mjs` to validate all five destinations. The shipyard is described in §14.2. 西放水路 is always open. 干潮の浅瀬 opens
with probability 0.55. 北搬出門 costs 4,000 CR. The 非常電源 panel in the control block calls
連絡曳船 to the east pier after 45 seconds.
The original 100×80 block connects to the new districts through two fence openings, the pipe walk and the embankment.
A raid lasts 900 seconds, with 83–109 loose items, up to 31 strays, 3–4 per wave, and five rivals.
油槽船の救命艇 is always open. 社宅の山道 opens with probability 0.5. The 発電機の起動盤 panel in 自家発電所
calls 構内軌道車 to the tracks at 硫黄置場 in 50 seconds. Each available exit requires a 7-second hold.

The shipyard retains the original 110×84 berth, dock and barge route. Two piers to the east and two passages to the south
connect it to the new workshops. A raid lasts 900 seconds, with 80–104 loose items, up to 42 strays, 3–5 per wave and five rivals.
沖の係船杭 is always open. 丸太いかだ opens with probability 0.5. The 橋の信号盤 panel beside the bascule bridge calls
資材運搬車 to the western gate in 55 seconds. It works independently of 水門制御盤 and the crane barge.

The cape keeps the 114×86 lighthouse headland in the northwest. Two eastward crossings and a tidal path south
lead to ten districts, including a second warden stronghold at 離れ病棟. A floating bridge connects the two shores.
The existing cable ends at a support on the east shore. The four new entries are on the western edge.
A 900-second raid has 75–99 loose items, up to 45 strays, 3–5 per wave and five rivals. 検潮桟橋 is always open.
水先船 calls southwest of 焼却場 with probability 0.45. The signal at 旧砲台 calls 信号船 to the rocks just east of 座礁した検疫船 in 55 seconds. `drawCapeBoat` (js/render/cape.js) draws 水先船 and 海食洞の舟 only in the raids in
which they call, and lets 信号船 come down the coast once its lamp is lit.

The four public maps use regional candidates (`MAP_GOODS` in `js/data/loot.js`). A regular site rolls for
one extra candidate on the port (30%), refinery (95%), shipyard and cape (100%), subject to its kind and
the expanded area's override. A locked site rolls three times. `stockDistrict(raid)` in `js/raid/fieldstock.js`
decides what stays once the shared entry is known. It uses separate streams by map, site and district.
One named red district has one chance in 40 of a single legendary find among its fixed sites, locks included.
Neither loose ground nor the extra search skill rerolls this prize. Other high-value finds are less frequent
outside danger. Ordinary unlocked sites within 22 tiles of the entry at tier 1 or 2 favour modest supplies.
Weapon cases still give a working gun and compatible ammunition. A locked site, a red zone or a distance of at least
38 tiles from entry allows mid-priced regional replacements (rarity up to 3, up to two cells, 2,600–7,400 CR per
cell), all dealt from one shuffled heap per raid. Under these same conditions, crates, file cabinets, toolboxes, safes
and lockers can receive additional local goods in free space, now and then one of rarity 4. Never duplicate a present
item. Behind locks, try twice at the port and refinery, three times at the shipyard, four at the cape (see SYSTEMS §6).
Behind an inland lock a legendary roll becomes a rarity 4 good of the same kind, and precious goods are placed before the
everyday part of the roll, which takes the room that is left. A 幻 find that stays is always placed first. These draws
cannot award a legendary.
Workshop materials remain available inland. `node tools/landings.mjs 150 cape --wood` measures actual early sales from wooden crates.
The atoll, enemies, special cards, scripted rewards, prices and the safe pouch retain their own rules.
See `docs/SYSTEMS.md` §6 and §14.

`js/data/tasks.js` exports `ALL_TASKS` for the hub and progression, combining `TASKS` (port),
`REFINERY_TASKS`, `SHIPYARD_TASKS`, `CAPE_TASKS`, `SIGNAL_TASKS` and the `TRADER_TASKS` of `js/data/jobs.js`. Raid goals use `goal.map`, with old goals and old results defaulting to
`port`. The shared inventory still supplies handovers. The tug job can earn credit on the same
trip as its prerequisite power job. Claim the power reward first.

The 80 jobs keep the original 64 ids, order and conditions. The final 16 in `TRADER_TASKS` give each
ordinary map four jobs from the five traders other than Minato. Each row below is two pairs. The job on
the right of an arrow requires the one on its left. A switch and its ride can both count on the same trip,
as can a kill goal completed on the way to a permanent exit. The player claims the rewards in order.

| Map | Switch → ride | Second pair |
|---|---|---|
| port | `sw_feeder` → `power_barge` | `outer_ferry` → hand in `g_dc_pilot` |
| refinery | `sw_turbine` → `railcar` | four strays with an SMG → `lifeboat` |
| shipyard | `sw_bridge` → `carrier` | `mooring` → hand in `g_dc_launch` |
| cape | `sw_signallamp` → `signal_boat` | four wardens → `gauge_pier` |

These routes use no random or paid exits. Kills count across the named map. Regional handovers can use
earlier finds and appear in both the map filter and 納品. See SYSTEMS §7 and `tests/widejobs.test.mjs`.

GameMap API (core): `w, h, tile, pxW, pxH, tiles (Uint8Array codes)`, `blocksMove(tx,ty)`,
`blocksSight(tx,ty)`, `bulletBlock(tx,ty) → 0|1(low)|2(full)`, `walkable(tx,ty)`, `isIndoor(tx,ty)`,
`surfaceAt(x,y)`, `moveCircle(x,y,r,dx,dy) → {x,y}`, `raySight(x0,y0,x1,y1) → bool`,
`segs: Float32Array [x0,y0,x1,y1,…]` (merged sight-blocking edges), `segsNear(x,y,r,out) → count`,
`setDoorOpen(tx,ty)`, `zoneAt(tx,ty)`, `randomFloor(rect, rng, indoorOnly?)`,
`charAt(tx,ty) → legend char ('' outside the map; an opened D reads as '+')`,
`floorChar(tx,ty) → the floor char drawn under container/spawn chars`, `version` (increments when tiles change).

## 4. Gameplay parameters

The numbers live in `js/config.js`, those of the runner's body in `js/raid/body.js` (`BODY`, `WOUND`). What they mean:

- Raid length 10:00 (`RAID.timeLimit`, or the `timeLimit` of the map). Extraction stand time 7 s (leaving the zone cancels). At 0:00 the white tide (白潮) rolls in: `raid.tide = { t, dps }`,
  `RAID.tide` HP/s, more every 10 s; dying to it ends the raid as 'mia' (`result.killer === 'tide'`). Event `tide`
  { phase:'start'|'tick', dmg }.
- The runner has seven body parts with 300 HP in all; head or chest at 0 is death (docs/SYSTEMS.md §1). Enemies have one pool of HP
  (`FACTION`, more for bosses) and three hit zones (`COMBAT.zones`, `COMBAT.mul`).
- Speeds: sneak 55, walk 115, sprint 185 px/s, less with wounds, armour and weight. Weight: `PLAYER.weight`: free up to `soft`, `slow` at
  `hard`, no running above it.
- Vision: `raid.updateView()` works out `raid.view` every frame: `R` (weather, helmet, effects, at night also `nv` or the lamp), `R2` in a
  narrow wedge while a scope is raised, `heat` for thermal devices (§15); plus 360° peripheral radius 90 px. Whoever asks how far the
  player sees reads `raid.view`, not `cond.visRange`. Enemies are drawn only when inside that area AND in line of sight. Terrain outside
  stays dimly visible.
- Penetration chance = clamp(0.5 + (pen − tier·10)·0.05 + (1 − dur/maxDur)·0.25, 0.03, 0.97), tiers 1–6. A round that gets through does
  `penDmgMul` of its damage; a stopped one bruises (`bluntMul` for enemies, `WOUND.blunt` for the runner). Both wear the armour down
  (`armorDmg`). Armour protects the parts in its `cov` only.
- Noise radii (AI hearing): `NOISE`; a silencer multiplies the radius of the gun.
- Container search: open 0.5 s, then reveal items one at a time, 0.35 s + 0.12 s × cell count each.
- Death/MIA: lose loadout and carried grids except pouch; insured goods may come back later. Extract: keep all. Wounds stay either way.
- XP: `XP` (kills, extraction 400, +1 per 100 CR extracted, collections add a little), levels 1–20.
- Economy: trader price = value × the trader's rate (falls with trust) × `RARE_MARKUP`; selling pays `payRate` (about half the value).
  New profile: 25,000 CR + starter kit (pistol_hound, 45× a9_fmj, 2× bandage, medkit, hemostat, bp_sling).
  Free issue kit (pistol_hound + 30× a9_fmj + bandage), once per raid, while the player owns no weapon and cannot pay for
  the cheapest gun with a pack of ammo (§11).

## 5. Controls (summary — exact behaviour in js/core/input.js)

Touch (landscape and portrait): floating move stick on the left half (small deflection < 0.45 = sneak),
floating aim stick on the right half (deflection ≥ 0.62 = fire; ring turns red), buttons: reload (also clears a stoppage),
swap, heal (again = stop), interact (contextual, large), sprint toggle, sneak toggle, inventory, map, pause. Throwing: hold the
button and pull away from it to aim, let go to throw, back onto the button to call it off, a tap throws ahead; the chip beside
it takes the next kind. Aim assist: gentle magnetism toward visible enemies (setting): ±10°, 60 %, for the finger and for the stick of a controller.
Haptics via navigator.vibrate where supported.
Keyboard/mouse (`KEY_MAP` in js/core/keys.js, the player's own assignment in `settings.keyMap`): WASD or arrows move, mouse aim, LMB fire,
RMB held = hold the line without firing (as L2), wheel or Q swap, 1/2 that weapon, Shift sprint, C sneak toggle (held longer than 0.25 s, or
X: only as long as it is held), R reload, 3/H heal (again = stop), 4 eat or drink whichever is lower, G held and let go = throw (Esc or RMB
calls it off), 5/T next kind, F/E/Space interact, Tab/I inventory, B body, M map, N next extraction, Esc/P pause. Ctrl does nothing.
With others in the raid V says the call that fits, and held it opens the ring of eight (§3.6); alone it does nothing.
In the menus the arrow keys carry the ring of the controller: Enter decides, Esc goes back, Q/E or Page Up/Down turn the tabs over, 1 to 7
open them; on an item Enter opens the card, M or Shift+Enter moves it on, Space takes it into the hand (R turns it), X drops it in a raid.
With the mouse: facts under the pointer, right click = card, Shift+click or double click moves on, Alt+click puts on or takes off; while
dragging R, the wheel or the right button turn. SYSTEMS.md §20.
Controller (names as on the PS5 one; `PAD_MAP` in js/core/pad.js, the player's own assignment in `settings.padMap`): left stick move
(tilted < 0.45 = sneak), right stick aim, R2 fire, L2 hold the line without firing, R1 held and let go = throw (right stick aims, ○ calls
it off), R3 next kind, L1 heal (again = stop), × interact, ○ sneak, □ reload, △ swap, L3 sprint, ↑ or Create map (with others in the raid
Create is the call, as V), → or the touch pad inventory, ↓ body, ← next extraction, Options pause. In the menus a ring goes from thing to thing: d-pad or left stick move it, × decides,
○ goes back, L1/R1 turn the tabs over, L2/R2 the inner tabs or the parts of the bags, the right stick scrolls; on an item × opens its
card, □ moves it on, △ takes it into the hand. How it works, and what a new screen has to do for it: SYSTEMS.md §17.
On a tablet (upright 480 × 880 px and more, lying 690 px high and more) the sticks rest 32 px from the edge at 66 % of the height (76 %
upright), with the buttons in the same places around them, 1.15 times as large. In a scaled page the touch controls count in px of the
page, `Input.state.mouse` in px of the window.
The player reads all this in 設定 (`HOW` in js/ui/settingsui.js): change both together.

## 6. Art direction

Mood: wet harbour district at dusk drowned in pale chemical fog. Palette: deep slate-teal ground
(#0e1514 → #243430), bone text (#e8e4d8), mist (#9fb3ab), one sharp accent: flare red (#ff4d3a) for
danger / primary actions. Rust, faded container blues and teals in the world. No neon, no purple gradients,
no amber-on-black HUD, no emoji icons (draw icons). Fonts: "Big Shoulders Display" (Latin/numbers),
"Zen Kaku Gothic New" (Japanese UI), "Dela Gothic One" (big Japanese headings).
Characters are readable top-down figures with outlines: runner = tan/khaki, strays = mismatched
brown/olive rags, wardens = charcoal with a white armband, rivals = slate blue. 鉄面 wears charcoal heavy
armour and a steel mask. 残火 wears a red fire helmet and reflective bands. 鯨骨 wears a brass welding mask, dark blue overalls and pale cyan bands.

### 6.1 Icon vocabulary (def.icon values, one drawing per key)
`pistol, smg, shotgun, rifle, dmr, ammo_small, ammo_rifle, ammo_shell, vest_soft, vest_plate, vest_heavy,
helmet_cap, helmet, helmet_heavy, rig, backpack_small, backpack, backpack_large, bandage, medkit, surgkit,
syringe, watch, ring, lighter, drive, phone, board, battery, vial, ampoule, binoculars, camera, toolkit,
goldbar, documents, luckycat, bottle, radio, can, bolts, wires, tape, fuelcan, keycard, reel, relay, chart, prism, mallet, axe,
hemostat, antidote, v_gauge, v_manifest, v_catalyst, v_flarebox, j_valve, j_filter`

## 7. Testing

- `node tools/serve.mjs` serves the project on http://localhost:8765 .
- `node tools/shot.mjs <url> <out.png> [--device="iPhone 13 landscape"] [--wait=ms] [--eval="js run before the shot"]`
  takes a Playwright screenshot (pre-installed Chromium; never run `playwright install`).
- URL params: `?dev=1` `window.__fog` debug handle, fps line and every row of 設定, `?scene=raid` jump straight into a raid
  with the profile's own loadout (it counts as a real raid), `?seed=N` fixed raid seed, `?scene=hub`;
  with `?dev` also `&party=2` (to 4): figures of the others stand beside the player (§3.6).
- Pure modules get node tests in `tests/*.test.mjs` runnable with `node --test tests/*.test.mjs`.

## 8. Leaf module APIs (wave 1)

### js/world/vis.js
`visibilityPolygon(segs, idx, count, ox, oy, radius, out) → pointCount` — segs: Float32Array
[x0,y0,x1,y1,…]; idx: Int32Array of segment indices to use; out: Float32Array (x,y pairs) preallocated
(≥ 4096 floats). Polygon is clipped to the axis-aligned square of half-size `radius` around the origin,
sorted by angle. `pointInPolygon(px, py, poly, n) → bool`.

### js/world/path.js
grid = `{ w, h, walkable(tx,ty) }`. `findPath(grid, sx, sy, gx, gy, opts={maxNodes:4000, tile:32}) →
number[]|null` (flat world-px waypoints, tile centers, start excluded, goal included),
`smoothPath(grid, pts, radius, tile) → number[]`, `lineWalkable(grid, x0,y0,x1,y1, radius, tile) → bool`,
`nearestWalkable(grid, tx, ty, maxR) → [tx,ty]|null`.

### js/core/audio.js
`export const Audio = { init(), unlock(), setVolumes({master,sfx,amb,music}), setListener(x,y),
play(name, opts), startAmbient(kind), stopAmbient(), startMusic(kind), stopMusic(), prepareMusic(), setTune(id),
setHeartbeat(0..1), setMuffle(0..1) }`.
`play` opts: `{ x, y` (world; omit = non-positional) `, vol, rate, wclass, surface, mode, occluded }`.
Sound names: shot (wclass), dry, reload, reload_done, swap, step (surface: grass|asphalt|concrete|gravel|indoor|metal|water,
mode: sneak|walk|sprint), hit_flesh, hit_armor, hit_helmet, hit_wall, ricochet, whiz, hurt, death, heal,
bandage, search, open, pickup, drop, zip, extract_tick, extract_done, extract_open, siren, switch,
door_unlock, voice_alert, signal, signal_lock, supply (the supply case lands and its flare catches, §14), ui_click, ui_buy,
ui_sell, ui_error, ui_task, levelup, kia, mia, survive; the cue names of `js/data/sfx.js` (`hit.glass`, `amb.gull` …) work too.
The effects are recordings (CC0) in `assets/sfx/`, see docs/SOUNDS.md. While a bank is missing, the synthesis plays instead.
More opts: shot `set` (from `soundSetOf(def)`), `sup`, `indoor`; reload `set`, `time` (s); open, search, pickup, drop, heal `kind`;
heal `time` (s, long treatments go on that long); any sound `delay` (s, up to 10). `stop(group)` ends the player's own `heal`, `search` or `reload` sounds.
`setIndoor(bool)` picks the reflections, `setTide(0..1)` the white tide, `setRain(0..1)` the rain, `loop(key, name|null, opts)` holds a sound.
Any placed sound takes `reach` (how far it carries in this weather, 1 = as usual): `present.js` passes `raid.cond.noiseMul` for the steps,
shots and reloads of others, so that the rain hides them from the player as it hides him from them.
Never throws; silently no-ops without Web Audio. `Audio.info()` → `{ state, ambient, volumes, music, tune, … }`: `music` is
true while a tune is sounding (also when its volume is 0), `tune` is its id. `node tools/audiocheck.mjs` renders every sound
and tune offline and checks peaks, levels and gaps.

### js/core/music.js, js/core/score.js
Music plays in the safehouse (title and hub) and on the result screen. A raid has none: the player listens for footsteps.
`main.js` `show()` calls `startMusic('hub')`, `stopMusic()` + `prepareMusic()` (downloads the debrief music during the raid)
and `startMusic('result')`. `startAmbient('port')` also stops any music.

`TUNES`: `lantern` 十三番船の灯 (synthesised by score.js, the default), `lowtide` 引き潮 (`assets/bgm_hub.mp3`), `capehorn` 岬の灯 (`assets/bgm_cape.mp3`) and `debrief`
(`assets/bgm_result.mp3`). `gain` levels all four to about −23 LUFS. The recordings fade in and out, so each pass starts
`join` seconds before the previous one ends. 設定 offers `HUB_TUNES` as 拠点の曲 (`profile.settings.tune`, default `lantern`)
and one slider 音楽 (`profile.settings.music`, 0–1, default 0.6, squared gain) on its own bus. The debrief waits for the
survive / KIA / MIA sound. A recording that cannot be loaded falls back to the synthesised tune in the hub and to silence on
the result screen. Decoded audio is dropped when the music stops (a minute is 20 MB); the compressed file stays in memory.

A player is `{ schedule(now, until, muted), stop() }`, driven by the engine's lookahead timer: `createPlayer(ctx, out, id,
buffer, start, fadeIn)` plays a decoded recording, or the synthesised tune when `buffer` is null.
`createScore(ctx, out, start)` is that tune: one 24-bar, 72 BPM loop (80 s) whose opening three notes and two answers echo
the story at 02:17. Delayed ticks skip missed notes. Leaving the hub fades it in 180 ms and stops its sources after 200 ms.

### js/render/plates.js
Import from here for all items. This registers the new drawings and re-exports the original `icons.js` API.
`ICON_KEYS` (the §6.1 vocabulary), `drawIcon(ctx, key, x, y, w, h, opts)`,
`iconCanvas(def, cellPx=48, dpr=2, rotated=false) → HTMLCanvasElement` (cached),
`iconURL(def, cellPx=48, dpr=2, rotated=false) → dataURL` (cached). Takes item DEF objects (never imports items.js).

### js/render/sprites.js
All drawing in world coordinates (caller applies the camera transform).
`paintTiles(ctx, map, tx0, ty0, tw, th)` paints the static layer for a tile rect (caller has translated
so world px map 1:1; uses map.charAt/floorChar/w/h/tile), `drawActor(ctx, a, t)`, `drawCorpse(ctx, a, t)`,
`drawContainer(ctx, c, t, highlight)`, `drawGroundItem(ctx, g, t)`, `drawSwitch(ctx, s, t)`,
`drawExtract(ctx, ex, t)` (ex.open / ex.active flags), `drawWater(ctx, x0, y0, x1, y1, t, map)` (optional
animated overlay for visible water tiles).

### js/render/fx.js
`export const FX = { reset(), update(dt), drawGround(ctx), drawAir(ctx), lights /* [{x,y,r,i,color}] */,
muzzle(x,y,ang,wclass), tracer(x0,y0,x1,y1,color), impact(x,y,ang,surface), blood(x,y,ang,amount),
casing(x,y,ang,wclass), decal(kind,x,y,ang,size), splash(x,y), dust(x,y,ang), shake(amount), getShake() → {x,y},
text(x,y,str,color) }` — fixed-size pools, no allocations per particle in steady state, no shadowBlur/filters.

### js/core/input.js
`export const Input = { init(rootEl), enable(on), update(dt), state, pressed(action), setButton(action, o),
setLayout(o), haptic(pattern) }` — see input agent brief; `state = { move:{x,y}, moveMag, aim:{x,y},
aimActive, aimMag, fire, sprint, sneak, throwAim:{on,x,y}, mouse:{x,y,active}, touch, pad }` (`touch`, `pad`: what is in the hands); actions: reload,
interact, swap, heal, throw, throwNext, inventory, map, body, guide, pause, sprint, sneak, tapshot.

### js/core/pad.js
`export const Pad = { state, init(), setOptions({dead, swap, swapSticks, rumble, signs, map}), poll(t), held(b), heldFor(b), hit(b), take(b),
takeAll(), anyHit(), takeFor(action), buttonOf(action), ok, back, map, assign(action, b), rumble(what, k) }`, `b` one of `PAD_NAMES`. main.js polls
once a frame, then `PadNav.update()` gives the menus their presses, then `Input.update()` takes what is left for the raid: a press belongs
to whoever takes it first. `state = { on, used, kind:'ps'|'xbox'|'nin', name, lx, ly, lm, rx, ry, rm, l2, r2, rumbles, t }`. Events: `pad`
{ on, used, name } (plugged in, unplugged), `pad_used` { on } (it is what the player holds), `pad_signs` (draw the buttons anew), `pad_bar` { on }.

### js/ui/padnav.js, padplaces.js, padglyph.js
`PadNav.add(place)` for a screen that does more with the buttons than go from thing to thing (the comment above it says what a place may
have); `glyph(name)`, `sign('do:reload' | 'ok' | 'back' | name)`, `signed(text, fn)` put pictures of buttons into a page.

## 9. Wave 2 module APIs (render, ai, hud, invui, screens) and integration rules

Integration facts (core, already implemented):
- `index.html` DOM: `#app > section.screen#scr-title | #scr-hub | #scr-raid | #scr-result`, plus `#modal`, `#toasts`,
  `#err`. `#scr-raid` contains `canvas#game`, `div#hud`, the input layer (`.tc-layer`, added by `Input.init`) and
  `div#inv-overlay`. z-order inside `#scr-raid`: canvas 0 < `canvas.fog-cv` 1 (Render's fog layer) < `.hud-under` 3 (HUD
  tints + cue canvas, added by HUD.init) < `.tc-layer` 5 < `#hud` 10 (pointer-events:none except its
  own small controls) < `#inv-overlay` 20. `#modal` 100, `#toasts` 90 sit above every screen.
- CSS files (each owned by one agent; index.html links all): `css/game.css` (core: variables, reset, `.btn`, `.panel`,
  dialogs, toasts, screen switching), `css/input.css` (input), `css/hud.css` (hud), `css/inv.css` (invui),
  `css/screens.css` (screens), `css/hideout.css` (隠れ家), `css/signals.css` (霧中通信),
  `css/card.css` (item card), `css/trade.css` (取引), `css/jobs.css` (依頼), `css/deploy.css` (出撃), `css/dex.css` (図鑑), `css/dive.css` (調査), `css/result.css`
  (result), `css/skills.css` (腕前), `css/pad.css` (controller). Use the variables from game.css (`--ink`, `--bone`, `--mist`, `--slate-0..3`, `--red`,
  `--good`, `--warn`, `--f-num`, `--f-jp`, `--f-head`, `--safe-t/r/b/l`).
- `js/boot-guard.js` and the two preloads of the title picture stand in `index.html` before the style sheets and the list of modules: the picture is there while the rest still loads. It (a classic script, so it runs even when no module does) watches the loading screen: after 12 s it asks for
  patience; a missing file, a broken script or 30 s without a new file ask the player to open the page again.
- `main.js` owns: boot, the rAF loop, screen switching (`App.show`), raid lifecycle, pause menu, the global action
  routing (`pause`, `inventory`, `map` from `Input.pressed`), settings application, saving. UI modules never import
  main.js: they call the `App` facade (`js/core/app.js`): `startRaid, save, show, toast, confirm, sfx, haptic, resetSave,
  openSettings, applySettings`.
- Per frame during a raid main calls, in order: `Input.update(dt)`; action routing; `raid.update(dt', Input)` (1–3
  substeps, dt' ≤ 1/30); `present(raid, dt)` (audio listener, heartbeat, FX.update); `InvUI.update(raid, dt)`
  (closed, it only draws the pictures of the bags and of the dead near by ahead, one at a time, and keeps the back
  gesture, which acts as Escape);
  `HUD.update(raid, dt)`; `Render.draw(raid, dt)`.
- Ground items are piles: `raid.ground = [{ id, x, y, grid, it }]` (`it` = first item, for drawing).
- `raid.cam = { x, y, zoom, vw, vh }` is written by `Render.draw` every frame (vw/vh in CSS px of the canvas);
  `raid.screenToWorld(sx, sy)` and the HUD use it. World→screen: `sx = (wx - cam.x) * zoom + vw/2`.
- Loot: `raid.interact()` opens `raid.looting = { type:'container'|'corpse'|'ground', obj, grid, name }` and emits
  `loot_open`; main then calls `InvUI.openRaid(raid)`. Closing the inventory calls `raid.closeLoot()`. Container items
  are hidden until revealed: show only the first `raid.revealedCount(container)` entries of `grid.items` (order is
  reveal order); the rest are drawn as unknown placeholders with a progress shimmer. Searching continues while the
  overlay is open; moving away (> 1.7× interact range) auto-closes the loot pane.
- The gun card opens `reservePane` in `js/ui/reserve.js`. It groups compatible loose rounds by ID and keeps loaded
  rounds separate. In port, choose a specific load, move up to one magazine from storage or highlight standard
  ammunition on a trader's shelf. The link never buys anything or draws rotating stock. Only the existing trader
  UI accepts payment. Transfers fill the rig, pockets and backpack, preserving the issued flag and partial stacks.
- In a raid, `roundChoice` is local to the actor and keyed by the equipped gun instance. It applies when the gun is empty,
  or when the bags hold no more of what is in it. The usual selection handles a shortage. Rounds in the gun give way only to
  more of them (`Actor.nextRound`). `aidChoice` names one carried medicine instance. Both
  `healPick` and the body view prefer it only when it serves the most urgent need. Neither choice is persisted.
- For corpses, `LootView` groups the same item instances by use. The list and packed view switch in place.
  `fittingRounds` selects loose stacks for the two equipped guns, main before secondary and ordinary before issued.
  `takeRounds` fills the worn rig, pockets and backpack, leaving excess on the body. It never uses the pouch or
  unloads a gun. Both the matching count and the best find track partial stacks. Standard boxes still reveal one by one.
- After any UI change to the player's carried items during a raid call `raid.onInventoryChanged()`; in the hub call
  `App.save()`.
- Events the UI may listen to (`on(name, fn)` from `js/core/events.js`): the comment at the end of events.js lists them all.

### js/render/render.js (render agent)
```
export const Render = {
  init(canvas), resize(), setQuality(q /* 'low'|'med'|'high' */),
  begin(raid),          // new raid: build chunked static layers (≤1024² canvases) with sprites.paintTiles; reset camera
  invalidateStatic(),   // map.version changed (vault door opened) → repaint affected chunks
  draw(raid, dt),       // whole frame; sets raid.cam first
  end(),                // free layers (shrink canvases to 1×1)
  stats: { ms, dpr, fps },
};
```
Camera: follows the player with look-ahead toward the aim (more while aiming/firing), smooth; zoom (`viewZoom(w,h)`):
portrait shows ~520 world px across the short side; landscape blends toward 680 across the (vertical) short side as
the aspect grows (full at 1.3:1, never below zoom 0.52 from that widening), clamp 0.5–1.5. The vertical look-ahead
keeps the player inside the HUD band (`Render.setSafeBand(top, bottom)`, set by the HUD layout: top band + 24 px ..
weapon card − 24 px); the horizontal lead is unchanged. For 0.9 s after a touch shot the camera leads along `p.aim`.
Shake from `FX.getShake()`.
Fog of war: visibility polygon (vis.js, origin = player, radius = `raid.view.R`: the weather, the scope and what he wears on his head) cut out of a darkness
buffer at ½ resolution (¼ on 'low'); outside the polygon the world is dark slate with the static map faintly
visible (memory); inside the polygon but outside the 115° view cone it is dimmed. Actors are drawn only if
`a.seenByPlayer` (or the player); corpses/containers/ground piles only inside the polygon (containers also as faint
outlines once seen). Draw order: static ground layer → FX.drawGround → extracts/switches → piles → containers →
corpses → bullets (short bright streaks from (px,py) to (x,y)) → actors → the shipyard's crane girders → FX.drawAir → darkness/fog layer (with
`FX.lights` punched in additively, drifting fog wisps) → screen-space overlays (aim line/laser to max 160px,
interaction highlight, AI alert marks '?'/'!' above seen enemies from `a.brain.state`/`a.alert`; a green cross or an amber
bomb with a ring instead while they treat themselves (`a.heal`) or are about to throw (`a.toss`)).
The static layer runs 14 tiles past the map border and dissolves there into a fog bank (§14.2).
Performance: DPR by quality (low 1, med ≤1.5, high ≤2). A frame-pacing watchdog steps high → med → low → 'min'
(low at 0.75 CSS px) after two 2.5 s windows with > 25% missed-vsync frames, never back up by itself; the user's setting
is the upper bound. `Render.quality()` returns the effective level; a step emits `render_quality` { q, auto, slow } (HUD
re-sizes its cue canvas, main toasts once). The fog is its own `canvas.fog-cv` scaled by the browser. No
shadowBlur / ctx.filter / per-frame allocations; integer coordinates for blits.

**What render.js draws with** (0.8; each file explains itself in its first lines):

| File | Draws |
|---|---|
| `folk.js` | people, armour, packs, goggles and the gun in their hands with its parts, all from `a.weapons/armor/helmet/aux/inv`; `muzzleOf(a)` (end of the barrel), `laserOf(a)`; the dead; a gun lying about |
| `thrown.js` | `raid.thrown`, the preview while the player aims a throw (`p.throwAt`), burning ground, flames, flares |
| `haze.js` | what hangs in the air, in the fog buffer: smoke and gas (`raid.clouds`), the beam of a lamp, people seen by their warmth, the white-out (`raid.blind`) |
| `soft.js` | helpers for soft pictures and noise; `calm()`: the player wants less motion |
| `sprites.js`, `fx.js`, `refinery.js`, `shipyard.js`, `cape.js`, `signal.js` | ground and walls, containers and their locks, sparks and flashes, the equipment of three maps, the radio |

Pictures of people are cached per look and put together per frame; clouds repaint a picture of their own every 8 frames.
Nothing is drawn of an enemy out of sight, his laser included. To look at everything at once: `tools/arttest.html?view=gear&page=guns|wear|acts|things`,
`tools/fxtest.html?gallery=2`.

### js/raid/ai.js (ai agent)
`aiInit(raid, a, info)` (info: `{ role:'patrol'|'guard'|'boss'|'rival'|'reinforce'|'sentry', zone, spawn, leader }`) and
`aiUpdate(raid, a, dt)`. Uses only the Actor/Raid API (`a.moveInput`, `a.faceTowards`, `a.tryFire`,
`a.startReload`, `raid.los`, `raid.noises`, `raid.hostile`) and path.js. States: patrol →
suspicious → investigate → combat → search → return. Keep `a.brain.state` and `a.alert` (0..1) up to date and emit `alert` events on
state changes for voice and HUD. Budget: ≤ 2 A* and ≤ 2 cover searches per raid update, all of them together; each AI
re-evaluates perception at 8–12 Hz. Must never throw. All behaviour numbers per kind stand in `KIND`.

**What it may know.** 90–100° cone, range from `raid.cond.visRange` (×0.85 for strays, never farther than the runner sees), detection
meter 0.4–2 s (faster near and central, slower while the runner sneaks), a lamp or laser that points at it, at night the runner's lamp from
beyond its own sight (`glow`, §15: it comes to look, it does not shoot), noises of `raid.noises`
within their radius: it goes to the place of the NOISE, never to where the runner is now.

**Fire.** First shot ≥ 0.54 s after it notices (strays ≥ 0.65 s); the first shots pass beside the target and close in over 1.5–3.5 s
of continuous sight (slower against moving targets and with heavy rounds; `a.accMul` tightens with it). Against the runner the first shot
of a fight is a warning from everybody, however long he has aimed: until it has been fired nobody's aim settles beyond a clean miss
(`OPEN`), then it takes `OPEN_T`; for `GRACE` s from the first hit nobody finds his head and hardly anybody his chest, later hits mostly
find arms and legs (`mark`). A fight ends after `FIGHT_GAP` s without a shot at him. Out of sight for up to `HOLD_T` s the gun stays on
the corner where he vanished: out of the same corner again he looks into a settled aim, more than `HELD` away from it he is walked in on
anew (hint `corner`, coach.js). `RAID.threat` makes everybody but a boss and his guards surer only once the aim has settled.
`aiSkill` < 1 of the one they fight (`raid.aiSkill` is mine) softens the first five raids. Each of the people has a fight of his own (`fightOf`): the
warning, the slow settling and the grace start anew for whoever is shot at first.

**Together.** Who starts at one point is a squad (`joinSquad`): the first one leads, the others keep 2–3 tiles behind, the last looks
back. In a fight one goes round while the others hold the runner down (`b.mates`, `rank`, `going`); fire at the place where he went out
of sight (`sup`); wardens hold positions, bosses advance with their guards (one with `holds` waits for the runner instead), strays may run when hurt or when one of them falls.
- *Ambush* (`enterAmbush`): 45 % of the strays who hear somebody hide beside the doorway he will come through. The bolt of the gun is
  heard when the runner is near and cannot see him: a warning every time.
- *Radio* (`callHelp`): a warden needs `CALL_TIME` 1.7 s, does not shoot meanwhile, everybody hears it and the HUD shows it (event `radio`
  { a, phase:'start'|'done' }). If he falls before, nobody comes. Else the two nearest free patrols go to where he saw the runner last.
  One call in 45 s for the whole map.
- *Wounds* (`patchUp`): out of sight, whoever carries medicine uses it and is helpless for those seconds.
- *Throws* (`considerThrow`): only at a runner who stays behind cover, never where one of theirs stands; a live grenade makes them run, but
  some notice it late (`KIND.daze`, `danger` in throw.js): about half of the strays, two of five wardens and three of ten rivals are
  caught by a splinter grenade thrown at somebody who stands.
- *Rivals* rummage, fight anyone, leave after 3.75–5.5 min; 40 % of them wait at an exit for somebody with a full bag, and can be heard.

Fights between the factions stay local, so that a runner who takes his time finds neither an empty map nor a dead boss:
none starts before 45 s (`AVA_GRACE`); another AI is engaged within 7 tiles, when it attacks, or inside a guarded zone
(+2 tiles); its gunfire, and a mate fighting it, draw somebody only within 16 tiles of home (`AVA_LEASH`), decided once
per fight (`P.farShot`). The runner's shots draw everybody within `invLeash`. Rivals mostly keep out of the tier-3 zone
for the first 150 s (`RIVAL_CORE`). Out of the fight for 10 s an enemy binds its wounds, 30 s after a hit by the runner
(`AI_BIND`, `AI_BIND_RUNNER`, actor.js): a few hits from afar do not bleed a boss out. Other enemies do a boss 35 % of
their damage and never make him bleed (`BOSS_AVA`). An enemy who bleeds to death is the kill of whoever hit him last,
but a wound opened by the runner stays his (`bledBy`), whoever hits the enemy afterwards. A boss who has lost half of
his health to the people (`dealt`, by seat) is the kill of the one who did most, whichever enemy fires the last bullet.
With the runner out of reach 50–80 % of the first strays and wardens are alive after 5 minutes (test: a third, and the
boss). Two of one side who block each other in a doorway: the one with the higher id steps aside; outside combat a spot
that one of ours already stands on counts as reached.

Noises other than gunfire and voices turn heads, and only a repeated one draws somebody. Three are strong at once
(everybody within `invLeash` goes to look): the radio's pulse, a forced door, and a control panel or siren within a
quarter of its radius.

**The start.** Of half the entries, drawn by lot, the player gets the one farthest from the enemies. From the third raid on (`near` false,
see `nextRaid` in js/game/intel.js) entries within 30 tiles of an exit that stands open are left out (`FAR`). Nobody starts within 22 tiles of the entry point, nor closer than `CALM_R` in its sight (raid.js, constructor). For the first 40 s no patrol, wardens on their round included, walks to a place within
18 tiles of it or past it, no rival for 80 s within 30, or within 18 once three of his ways were refused (`brain.hemmed`; `ENTRY_T`, `ENTRY_R`, `ENTRY_T_RIVAL`, `ENTRY_R_RIVAL`; `pastEntry` tests the straight
line to a goal and then the way that was found). Whoever stands closer may walk away.

Reinforcements (`updateReinforcements`, raid.js) come in waves: the first after 105–140 s, then every 110–160 s, none in
the last 90 s, always more than 28 tiles from each of the people. A wave is `wave` strays of the map (3–5, refinery 3–4) up to its
`strayCap` (port 38, refinery 31, shipyard 42, cape 45), and one new rival at an entry point while fewer than `rivals` (5) are alive.

### js/ui/hud.js, css/hud.css (hud agent)
```
export const HUD = {
  init(rootEl /* #hud */), show(on),
  begin(raid),               // reset; show the intro card (map, time limit, fog condition, extracts)
  update(raid, dt),          // per frame; diff-based DOM writes only; drives Input.setButton() for the contextual
                             // interact label (raid.interactTarget), heal, throw and swap, progress of the actions
  damage(fromAngle, amount), hitMarker(kind /* 'hit'|'armor'|'kill'|'own' */), feed(text, kind), toast(msg, kind /* + 'tip' */),
  toggleMap(raid), mapOpen(), tipsOpen() /* the tip card of the first raid is up */, end(),
};
```
DOM for text, one full-screen canvas for short-lived cues (sound ring, damage wedges, hit markers, chevrons toward seen
enemies outside the picture, grenades close by, the way out of fire and gas, radio calls). Positions follow
`Input.getLayout()`; #hud itself takes no pointer events, only the blocks named below do.

| Block | Shows | A tap |
|---|---|---|
| Status, top left | the figure of `bodyview.js` with its seven parts and wounds, sum of the hit points, stamina, water and food, chips (bleeding, fracture, pain, weight ...) | `InvUI.showBody(raid)` |
| Clock and guide, top centre | time left, the nearest or chosen exit with bearing and distance, compass strip | next exit |
| Weapon card, bottom centre | name, fire mode, round, magazine / reserve, what the hands do; red box while the gun is jammed | swap |
| Beside the action button | what it would do, for a lock the way and its cost (`lockLabel`) | - |
| Warnings | countdown of a grenade in reach (with the direction to run), fire, gas, white tide, an enemy calling for help (`CALL_TIME`, the same number as in ai.js) | - |
| Messages | toasts under the clock, kill feed, the golden card of a 幻 find | - |

The map overlay (`toggleMap`) lies over everything: chart, exits with their state, switches, and beside it, scrolling, what
the player knows: boxes his keys fit (numbered on the chart), the area of a rumour (never the point), the jobs that can be
worked on here with the progress of this raid. A tap on the chart or the X closes it, a tap on the list does not.

The state chips stay in one row (`fitChips()`, `CHIP_STEPS`). The card with the tips of the first raid takes the whole room
between the buttons of both sides (`--tip-w`, `--tip-dx`), upright the widest place above the thumb buttons; its lines end only
at the `|` marks of the texts (`TIP_PARTS`, `tipH()`), and below 300 px the number stands above the × (class `slim`). The ×
puts one card away and the next comes in its own time, a tap on the rest of the card shows it at once. Where the camera stops
at the edge of the map and the player comes to stand under it, it turns see-through (`seeThrough()`, class `thru`). Upright the messages stand
beside the thumb buttons, too, under the countdown, whose ring shrinks from 46 to 30 px where they would have no room
(`beside()`, `LZ.place`). The words of the action button stand beside it; on a small phone held sideways, where they would lie
over the player and what they name, they go above the weapon card (`promptAt()`, class `pr-low`), and the player under them
is seen through. `tests/hudlayout.mjs` lays the HUD out in 1,990 ways (alone and with others; phones, two iPads and two windows on a computer; sizes with and without the bars of a browser,
both hands, control scales, full states) and finds overlaps, cut text, small targets and words over the player: a new block
has to be added to `problems()` there. `js/ui/coach.js` gives one hint at a time, the most urgent first, never within 4 s of a fight.

### js/ui/invui.js, css/inv.css (invui agent)
```
export const InvUI = {
  init(),                    // builds the raid overlay inside #inv-overlay
  openRaid(raid), close(), isOpen(), update(raid, dt), refresh(), end(),
  showBody(raid = G.raid),   // the body panel: over the raid, or in the hub while 倉庫 is mounted
  openBench(it),             // hub: the workbench for a gun, or for a part
  hint(text),                // a hint at the lower edge; false while a card or pane is open (the coach asks again)
  mountHub(el, opts),        // stash + loadout editor inside a hub tab element; opts { onChange }
  unmountHub(),
};
```
invui.js holds the session (one for the raid, one for the hub): what is open, what a finger is doing, what an action does to
the grids. The pieces are modules of their own, each explained in its first lines:

| File | What |
|---|---|
| `invgrid.js` | cells, item pictures (drawn a few per frame), grids and lists that only build the rows in sight |
| `invlist.js`, `kana.js` | logic: filter, search (also by reading: だんやく finds 弾薬), order, what a bulk sale leaves alone, the best find, better or worse than what is worn |
| `invcard.js` | the card of an item: worth, who wants it, comparison, actions with the most likely first (`actionsOf` is pure logic) |
| `invpane.js` | panes: filter, order, bulk sale with 「何を残す？」, what the weight does |
| `modui.js` | the workbench: sockets around the gun, parts that fit, what each would change; in a raid only `FIELD_SLOTS` |
| `bodyui.js` | the body panel: seven parts, wounds and what they do, medicine at work, what would help, the best first |
| `invkeys.js` | arrow keys, Enter, focus in cards and panes |
| `itemfacts.js` | what there is to say about an item (also used by 取引 and 図鑑) |

Interactions (touch first): tap = card, double tap = quick move to the best destination, long press 300 ms (or mouse drag)
= drag with a ghost, a button that turns it, valid cells green and invalid ones red. Dropped on a gun: rounds load it, a
part opens the workbench, a tool mends it, a part that does not fit is refused with the reason. Loot pane: 全回収, 貴重品,
整理, and the best thing named with its value and 取る beside it. In the raid header the block with HP, water and energy
leads to the body panel; at home the button 体 above the equipment does.
Every move is all or nothing. `tests/invfuzz.test.mjs` does 20,000 random actions and counts things, rounds, parts and
issued goods after each: a new action belongs in there. Cells on phones: 26–48 css px, in the 倉庫 (all ten columns are in sight) as in a raid; a tap only opens a card,
and the list view of the stash has rows of 50 px. In cells below 34 px a flat thing shows its name or its number, not both (`oneOf()`).
Must handle 320×568 and 568×320.
In a wide window (270 px and cells of 42 px left over) the card is a column of its own beside the grids, the inspector (`js/ui/invins.js`, class `has-ins`): it shows
the item under the mouse, else the one chosen last, and its buttons work for the chosen one only. Cells grow to 64 px there.
With a controller × goes into it and ○ comes back; no direction leads there. SYSTEMS.md §19.

### js/ui/screens.js (screens agent)
```
export const Screens = { init(), show(name, arg), refresh(), tick(dt), openSettings() };
```
screens.js keeps the frame: title (`#scr-title`: logo, station frequency, radio picture with drifting fog, タップで開始 or クリックで開始,
save status and version) and hub (`#scr-hub`: header with credits, level, cloud status and the way back after a link; tabs 出撃 / 倉庫 /
隠れ家 / 取引 / 依頼 / 記録 / 設定, keys 1–7). What a tab shows is a pane of its own, an object with `render()`, `click(el, act)` and, where needed,
`open(o)` and `visit()`:

| Pane | Module | More in |
|---|---|---|
| 出撃 | `deployui.js`, `kitui.js` (what is worn), `mapui.js` (chart) | §14.5, §14.6 |
| 倉庫 | `InvUI.mountHub` | above |
| 隠れ家 | `hideoutui.js` | §12, §14.6 |
| 取引 | `shopui.js` (goods, barter, selling), `careui.js` (clinic, repairs, insurance, keys), `faceui.js` (traders), `itemui.js` (an item's card) | SYSTEMS.md §7, §8 |
| 依頼 | `jobsui.js` | §14.5 |
| 記録 | `recordsui.js`, `signals.js` (無線記録), `dexui.js` (図鑑, 収集), `diveui.js` and `bay.js` (調査) | §14.5, §16, SYSTEMS.md §9, §10 |
| 設定 | `settingsui.js`, `news.js` | §14.6 |
| result (`#scr-result`, arg `{ result, applied }`) | `resultui.js` | §14.6 |

Common pieces are in `hubparts.js`, dialogs and the wrappers for texts in `dialog.js`. Free kit when the player has no weapon and cannot
pay for one (§11). Both sale screens show `handoverWarning(profile, item)` for active deliveries and those ready to unlock by claiming
completed jobs; bag contents count too. After delivery, there is no task warning for spares.

## 10. Core changes after wave 1 (lead)
- `GameMap.reachable(tx, ty)`: walkable and 4-connected to a player spawn with locked doors closed (`map.reach` mask,
  extended by `setDoorOpen`). `randomFloor` / `nearestFree` only return reachable tiles (nothing spawns in the vault).
- AI spawn order is shuffled per raid (strays start in every zone). Keys (`type:'key'`) stay in `inv.carry`, so the
  boss's `key_vault` is on the corpse's top level.
- On the first AI death `remains(inv)` moves loose goods out of both worn bags, pockets and carry into one grid.
  The weapon keeps its magazine, wear and parts. Original loose rounds count towards a reserve of two reloads of the
  main gun (a lone sidearm counts as the main gun) and one of a second gun, pooled per caliber. The target is at most
  one common stack, or eight rounds for 86 / 127. Only a shortfall becomes free issue (`issued`), never reducing
  original quantities or their value. A repeated death after a world handover reuses `info.remains`.
- In a shared raid, `died.stock` (24 bits, protocol 5) records charges left at death in the original medicines
  and throwables. A host change or a missed throw can make these differ locally. The original gear determines
  the allowed range. Reports can precede or follow the world state and only correct items still on that body.
  Local pickups do not change what a new host reports, and a repeated report never refills a looted slot.
- Container reveal: `raid.revealedCount(c)` is authoritative and keeps `c.grid.items` ordered visible-first. An entry
  is visible if it was revealed by searching (`c.seen` uid set) or put there by the player (uid not in `c.orig`).
  The UI may take, move or add items mid-search; just call `revealedCount(c)` again (it reorders as needed).
- Extraction XP ramps in over the first 120 s of a raid (×0.1 … ×1), so instant extracts do not farm XP.
- First-raid protection: while `profile.flags.tutorial` is true (the first raid only), dying/MIA restores the pre-raid
  kit, the pouch included; finds in the pouch stay. Rounds: at most as many as were picked up, so that own rounds which were
  split off, unloaded or loaded into a found gun do not come back twice. The raid counts them per kind (`Raid.picked`, the same
  object as `profile.inRaid.picked`, so a raid the app did not survive has the count too). `applyRaidResult` returns
  `{ …, protected: true }`; main shows a toast.
- A raid cut off by a reload or a crash: main.js notes twice a second on this device whether the runner is in danger
  (`Raid.inDanger()`, localStorage `fogline.raidmark.v1`); at the next start `recoverInterruptedRaid(p, { danger })` gives the kit
  back or, in danger, books an MIA. A new version of the game that replaces the page (the runtime hands over the snapshot
  registered with `Hot.snapshot`) is not the player's doing: the kit always comes back.
- A raid opens in peace (`new Raid({ quiet })`, `updateQuiet`): while the intro card is up, in the first raid also the tips, no
  enemy turns on the player (`hostile(enemy, player)` is false). It ends after 5 s (first raid 35 s), with the first shot or
  6 tiles from the entry; with several people it is for all, and any of them ends it.
- After a change to the title, hub or result screen taps are ignored for half a second (`body.scr-fresh`, `TAP_GUARD` in
  main.js): 拠点へ lies where 出撃する comes up.
- `js/ui/coach.js` (core): one-time contextual hints via `HUD.toast(msg, 'tip')`: the basics (`BASIC`) during a profile's first 3 raids, the
  others whenever their moment comes; seen ids in `profile.flags.tips`. main calls `Coach.begin/update/end`.
- Extract names: 給水塔 (tower), 旧料金所 (gate, paid), 渡し舟 (pier), 最終貨物便 (train, switch), 山手隧道 (tunnel).
- `profile.buy()` rejects offers without a finite `price` and `n ≥ 1`. The hub's trade tab uses `shopOffers(p, trader)`.
- Inventory bag swaps move the contents into the new bag; the old bag goes to the new bag's spot, then the stash/loot,
  then the ground (raid). main hides `#hud` while the inventory overlay is open.
- Present: white-tide tick shakes are throttled to one per second.

## 11. QA fixes (alpha 0.3)
Full list: `docs/QA-alpha02.md` ([1]–[29]); every finding is fixed (see the "QA fixes (…)" commits).
- Save sync (`js/core/save.js`): every `save()` stamps a version `{rev, wid}` (wid = page session). The cloud doc is
  overwritten only while it still holds the version the profile descends from (`profile.sync.cloud`); the cloud
  listener stays alive. A copy from another device is adopted when this side has nothing unsaved, waits while a raid
  runs (also a raid still running elsewhere, < 25 min on ordinary maps or < 35 min at the atoll), and otherwise the player picks a copy in a dialog
  (「セーブデータが2つあります」). Starter profiles (no raids/XP/credit change, no deliberate reset) are never uploaded and
  never beat progress. A cloud copy that another tab of this device put there is no other progress: the list of versions this one goes on from
  (`sync.past`, SYSTEMS §11.1) tells. Tabs: `flush()` only rewrites a version this page made itself; `storage` events keep idle tabs in sync; two tabs that both went on, and
  a raid that another tab plays, are settled as in SYSTEMS §11.1 (`js/core/oneraid.js`, `tests/tabs.e2e.mjs`). A dialog that is open there is
  cancelled first (`hooks.makeWay`, as if Escape was pressed); only one without a way out (two saves to choose from) stays, and a raid always goes on.
  Deploy waits ≤ 10 s for the first cloud answer, then offers to deploy offline. When the copy that came in at that moment goes to
  another place, wears other gear, or has used up the raid that was forecast, it asks first. Every other copy of the save that is
  seen, adopted or not, tells which raids it has handed out (`hooks.saw`, `joinOuts` in profile.js). `tests/sync.e2e.mjs` covers this.
  `G.kept` is false while this device stores nothing (blocked or full); without a cloud `saveState()` is then 'none': the
  status says 「保存できない」 and a toast warns once after the start.
- `window.__fog` only with `?dev`. Inventory and full map are mutually exclusive. The pause menu closes at raid end.
  Ambient audio starts once the AudioContext runs (no autoplay warnings).
- Economy: the free kit's pistol is `issued` (sells for 0), one claim per completed raid, only when no weapon is
  owned and credits are below the cheapest gun + ammo pack; its spare rounds and bandage go to the pockets.
  `deployNotes(p)` gives soft notes: a gun without rounds or spares (each gun by itself), no medicine, loot still in the bags
  (`packedLoot`). Task claims are atomic. Found loot is counted
  per item id (units), so splitting/unloading own ammo is not loot. `lostValue` excludes the safe pouch; results add
  `foundLost`. Handover takes from the stash and loadout grids. Level-up notes name what unlocked.
- Touch: the control layer never produces synthetic clicks (touchend preventDefault); `Input.enable(true)` after a
  disabled state starts a 300 ms grace (no tap-shot/fire). Coach hints wait while overlays/pause/modals are open and
  are marked seen only when shown (the 'inv' tip goes to `InvUI.hint`). The inventory shows HP, bleeding and a
  被弾中 banner. Touch drags fall back to the finger point. Captions ≥ 11 px. `InvUI.end()` drops the raid.
- HUD: edge chevrons for seen hostiles that are off-screen or under the HUD bands; off-screen pings; stronger pings.
- Combat feel: touch aim assist (±10°, 60 %); `raid.aiSkill` (main sets 0.8 for a profile's first 2 raids, 0.95 up to the fifth; never the
  boss/guards) slows AI reaction, widens spread and slows settle against the player; buckshot falloff
  (`falloff {full:3, half:10, min:0.3}` m, `PX_PER_M` = 32); toasts for tap-shot without a target and reload when full.

## 12. Hideout (隠れ家)
Permanent upgrades bought in the hub with CR + items from raids (a money and junk sink). Everything is instant (no
timers). Data `js/data/hideout.js`, logic `js/game/hideout.js` (pure, no DOM, works on a profile), hub tab
`js/ui/hideoutui.js` (`Panes.hideout`, registered by screens.js) + `css/hideout.css`.

**Profile.** `p.hideout = { bench, store, net, med, safe, comms, tray }`: module levels 0 (not built) … 3, `tray` = drift-net catches
(plain item instances, `newItem` shape). `newProfile()` creates it; `migrate()` calls `ensureHideout(p)`, which adds it to
old saves (nothing else changes), clamps levels to 0..3, makes `tray` an array and grows the safe pouch and the stash (below).

**Data.** `MODULES[id] = { id, name, icon, desc, levels: [L1, L2, L3] }`, each level
`{ cr, items: [[itemId, n]], minLevel, effect, …module fields }`; `MODULE_IDS = ['bench','store','med','net','safe','comms']`.
Module fields: net `rolls, cap, table`; med `hpBonus, healMul, bleedMul`; store `rows` (of the stash, 10 wide); safe `pouch: [w, h]`.
`RECIPES[] = { id, bench, in: [[itemId, n]], fee, out: [itemId, n] }`. `NET_TABLES[name] = [[itemId, weight, n?]]`.
`NET_MIN_RAID_TIME = 120` (seconds of raid time before the net can catch anything).

| Module | Lv | CR | Items (stash) | Player Lv | Effect |
|---|---|---|---|---|---|
| 作業台 bench | 1 | 15,000 | ボルトとナット×2 | 1 | 19 recipes: 9mm FMJ×30, ガーゼ包帯×2, 8 from §15.1 and 9 from §17 |
| | 2 | 45,000 | 精密工具セット×1, 銅線の束×3 | 3 | + 5.56 FMJ×30, 12ga バックショット×20, 圧迫止血帯, 救急キット, 8 from §15.1 and 10 from §17 (22 more) |
| | 3 | 120,000 | 制御基板×2, 燃料缶×2 | 5 | + 7.62 FMJ×30, 5.56 AP×20, 7.62 AP×15, 外科キット, 対霧吸入器, 5 from §15.1 and 7 from §17 (17 more) |
| 漂着網 net | 1 | 10,000 | 銅線の束×2 | 1 | 1 catch per raid of 2+ min, junk-heavy table `shore`, tray 3 |
| | 2 | 40,000 | 燃料缶×1, ダクトテープ×2 | 3 | table `tide` (adds cheap valuables), tray 4 |
| | 3 | 100,000 | 大容量バッテリー×1, 携帯無線機×1 | 5 | 2 catches, tray 6 |
| 医務室 med | 1 | 20,000 | ガーゼ包帯×3 | 2 | every part of the body +10 % HP; wounds heal ×1.5 between raids (`REST`, SYSTEMS §8) |
| | 2 | 60,000 | 救急キット×2, ダクトテープ×2 | 4 | +10 % HP, med use time ×0.75, rest ×2 |
| | 3 | 150,000 | 外科キット×1, 中和剤アンプル×1 | 6 | +20 % HP, med time ×0.75, bleed damage ×0.75, rest ×2.5 |
| 倉庫の棚 store | 1 | 25,000 | ボルトとナット×3, 銅線の束×2 | 2 | stash 50 rows (40 without) |
| | 2 | 90,000 | 精密工具セット×2, 真鍮バルブ×3 | 4 | 62 rows |
| | 3 | 240,000 | 制御基板×2, 船渠台帳×2 | 7 | 80 rows |
| 金庫 safe | 1 | 40,000 | 封鎖記録×1, 制御基板×1 | 3 | safe pouch 3×2 |
| | 2 | 180,000 | 金の指輪×2, データドライブ×1 | 5 | 3×3 |
| | 3 | 360,000 | 金の延べ棒×1, 白潮サンプル×1 | 7 | 4×3 |
| 通信室 comms | 1 | 18,000 | 携帯無線機×1, 銅線の束×2 | 2 | the area of the receiver is known before the raid |
| | 2 | 55,000 | 制御基板×2, 大容量バッテリー×1 | 4 | the weather for certain, and when the supply crate falls |
| | 3 | 140,000 | データドライブ×2, 封鎖記録×1 | 6 | whether the changing exit is open, on the map from the start |

Level 1 of every module costs 10–40k CR (2–3 ordinary raids); the full set is 1,708,000 CR plus the items (通信室 included, §15.1).

The original 11 recipes (bench level, inputs + fee → output; the broker pays ×0.4 of the value, the trader of the trade ×0.5): 1 `r_a9` ボルト+銅線+200 → 9mm FMJ×30;
1 `r_bandage` テープ+370 → 包帯×2; 2 `r_a556` ボルト×2+銅線+300 → 5.56 FMJ×30; 2 `r_buck` ボルト+テープ+100 →
バックショット×20; 2 `r_hemostat` 包帯+テープ+370 → 圧迫止血帯; 2 `r_medkit` 包帯×2+テープ+1,050 → 救急キット;
3 `r_a762` ボルト×2+燃料缶+200 → 7.62 FMJ×30; 3 `r_a556ap` 銅線×2+ボルト+600 → 5.56 AP×20;
3 `r_a762ap` バルブ×2+銅線×2+850 → 7.62 AP×15; 3 `r_surgkit` 救急キット+テープ×2+4,000 → 外科キット;
3 `r_antidote` 救急キット+防毒フィルター×2+1,450 → 対霧吸入器.

**Functions** (`js/game/hideout.js`; all results `{ ok, code, msg }` with a Japanese `msg`):
- `defaultHideout()`, `ensureHideout(p)`, `moduleLevel(p, id)`, `levelData(id, lv)`.
- `stashCount(p, id)` — units that can pay (what the UI shows as "have"); `costRows(p, cost)` →
  `[{ id: 'cr'|itemId, need, have, ok }]`; `shortText(rows)` → `足りない物：あと 5,000 CR・銅線の束 ×2`.
- `upgradeCheck(p, id)` / `upgrade(p, id)`: refusals in order 最大レベル (`max`), レベル不足（Lv N が必要） (`level`),
  足りない物：… (`short`). Success consumes exactly the level's CR and items, sets the level, grows the pouch for 金庫.
  `readyUpgrades(p)` = modules that can be bought now (tab badge = that count + tray items).
- `unlockedRecipes(p)`, `craftFee(p, r)` (the fee after 手仕事: the only one to show or to charge), `craftCheck(p, rid)` / `craft(p, rid)`: `locked` (作業台 Lv N が必要), `short`, `full`
  (倉庫に空きがない).
- `netCatch(p, rng)`: `rolls` catches from the level's table into `p.hideout.tray`, never past `cap` (a full tray
  catches nothing). `netEligible(result)`: the raid lasted `NET_MIN_RAID_TIME` (120 s of `result.time`) or more, so
  deploying and quitting at once cannot farm the net. `applyRaidResult(p, result, opts)` calls it last for every
  applied result (extracted, dead, MIA) that is eligible, with `opts.rng` or
  `makeRng((result.seed ^ Math.imul(stats.raids + 1, 0x9e3779b1)) >>> 0)`, and returns `caught`; `opts.net === false`
  skips it. An interrupted raid never catches: `recoverInterruptedRaid` either restores the kit (no result applied) or,
  in danger, applies an MIA result without `time`, which is not eligible. The result screen lists the catch (「漂着網の収穫」); with the net built and
  nothing caught it says why (2分未満の出撃では何もかからない / トレイが満杯…).
- `collect(p, uid)` / `collectAll(p)`: tray → stash, each item all-or-nothing (`full` keeps it in the tray).
- `raidPerks(p)` → `{ hpBonus, healMul, bleedMul }` (no profile / no 医務室 → `{0, 1, 1}`). The Raid constructor applies
  them to the player at spawn (`giveBody(body, hpBonus)`: every part of the body gets that many % more; `actor.healMul` scales med use time, `actor.bleedMul`
  bleed damage). HUD, inventory vitals, healing caps and low-HP checks already use `maxHp`. The item card of a med
  shows the real use time (`使用時間 1.5秒（医務室 -25%）`): the raid player's `healMul` in a raid, `raidPerks(p)` in the hub.
- `upgradeNeeds(p)`: units the next level of every module needs, summed per item (level-gated ones included; recipe
  inputs are not reserved, or every junk item would be). `reserveForUpgrades(p, entries)` splits stash entries offered
  in a bulk sale into `sell` and `keep` (whole entries) so those units stay; units that stay in the stash anyway (in a
  stored bag, not offered) count first. 取引 → 売る → ガラクタ一括売却 (the common junk) sells the surplus in one
  tap with no dialog and the toast names what stayed (… は隠れ家用に残した); the button shows what a tap sells. Only
  when nothing but that reserve is left does a tap offer it, and then it asks first (… は隠れ家の強化に必要です。).
- `pouchSize(p)`, `growPouch(p)`: the safe pouch (`p.loadout.pouch`, base `GRIDS.pouch` 2×2) grows in place to the
  金庫 size; items keep their cells; it never shrinks. `emptyLoadout(pouch)` (death), `restoreKit` (first-raid
  protection) and `recoverInterruptedRaid` keep the current pouch; `migrate` grows a smaller one.
- What the pouch takes (`js/game/inventory.js`): `allowedIn` refuses bags and, via `pouchRefuses(it)`, main weapons
  (`slot:'primary'`) and body armor (`type:'armor'`) at every size, so a bigger pouch keeps valuables, meds, ammo, keys,
  a sidearm or a helmet through a death, never a whole kit. Drops, quick moves and `autoPlace` all go through it (the
  inventory says メイン武器とアーマーはセーフポーチに入らない); it gates new placements only, so gear an older save
  already holds in the pouch stays and can be taken out. The 金庫 card's description says so.
- On a live raid in `refinery`, `shipyard`, `cape` or `atoll`, `guardPouch` in `js/game/pouch.js` marks that player's actual
  starting items, including worn pieces and bag contents. The map comes from the raid, also for guests. Finds require
  extraction even when an item with the same catalogue id is already in the safe pouch. The rule covers
  drops, stack merges, partial moves and automatic storage. In the port the existing restrictions still apply.
- A split inherits the source's status. Keep carried and found stacks separate until settlement. A gun holding a found
  attachment or rounds stays outside the pouch. After mixing rounds, empty the magazine to protect the gun again.
  The mark lives only in memory. Settlement releases it before restoring gear or cards. The save already contains
  the allowed pouch contents when a raid is interrupted. No new save or network fields. See `tests/pouch.test.mjs`.
- A found replacement cannot be insured under the original attachment's id. During recovery, use the existing
  `inRaid.map` for the actual destination. On a kit-only map the maximum number of attachments that can come back
  with insured guns is the starting quantity less the quantity protected in the pouch, counting fitted parts too.

**Invariants** (`tests/hideout.test.mjs`):
- Costs and inputs come from the STASH only (bags stored in the stash included), never the loadout. `it.issued` items
  never count; multi-use meds count only when full (no used medkit → fresh output loops). Filled bags never pay.
- Every action is all-or-nothing: it runs on a JSON copy of the stash and commits only if everything worked
  (inputs freed first, then outputs placed). Refusals change nothing.
- No-profit crafting: for every recipe, output sell value < inputs' sell value + fee (≤ 90 %), and < the broker's price
  for inputs he sells + fee. Crafting saves CR against buying instead.
- The net catches only from an applied raid result of 2+ minutes, respects the level's rolls, table and tray cap;
  seeded RNG.
- JSON-serializable; no timers.

**UI** (隠れ家 tab, 3rd of 7): one card per module — icon, name, Lv n/3 with pips, current and next effect, cost rows
(required level, CR, items with icon and have/need from the stash; red when short) and 設置する / 強化する
(`aria-disabled` with the reason when not possible; a tap explains it in a toast; otherwise a confirm dialog). 作業台
lists unlocked recipes with 作る (materials have/need, fee, reason when short) and the filters from §17.2. 漂着網 shows the tray with 回収 /
すべて回収. Sounds: ui_task (upgrade), ui_buy (craft), pickup (collect), ui_error (refusal). The tab bar keeps 7 tabs
without scrolling, each at least 44 px high with a 12 px label at every supported size (844×390: 48 px, 640×360: 50 px,
568×320: 44.6 px, 844×390 with a 21 px home bar: 45 px). Landscape screens of 385 px or less hide the wordmark to make that
room. `tests/hideout.e2e.mjs` (`--shots`) covers the flow on 390×844, 844×390 and 667×375; `tools/smoke.mjs` opens the tab
and checks the bar at 640×360 and at 812×375 with the inset.

## 13. 霧中通信

Every map has one optional radio encounter per raid. The default guide points to an exit. The deploy
banner stores the preference in `flags.trackSignal`. Tapping the chart button changes the current raid
only. Tapping a tracked guide returns to exits. The chart and guide reuse an A* route with smoothed
waypoints, recalculated after a half-tile move, a target change or an opened door.

`createSignal(raid)` uses a private seeded stream. A bounded four-neighbour flood picks the receiver
11–17 walking steps from the entry (`raid.start`), then the case 18–27 steps from the receiver.
Both must have at least three open sides and avoid exits, other loot, switches and doors.
Unsupported test maps can return null. Neither object blocks movement.

| Phase | Rule |
|---|---|
| idle | Use 受信 within interaction range and line of sight. This also turns tracking on. |
| receiving | Accumulate 12 seconds (`signal.need`; 聞き耳 shortens it) inside 3 m. Moving outside pauses progress. AI hears a signal within 18 m at 0, 4 and 8 seconds of reception. With several people it runs while any of them is inside; for whoever is not (`far` in the event `signal`) it makes no sound and counts nothing for 腕前. |
| located | The case appears on the chart. A nearby player with line of sight can open it. |
| secured | Return to exit guidance. Reopening reuses the same inventory and search progress. |

How far the receiver is, is one thing for all the people (`signal.stage`: idle, receiving, located); the case is one for each. `signal.phase`
therefore reads `secured` only for whoever has opened his own, and only he brings a record home.

Opening the case supplies the next uncollected entry for the map. `Raid.end` reports its
`recordingId`. Only `applyRaidResult` on successful extraction archives the matching map's ID.
Death, first-run protection, MIA and interrupted sessions never bank an entry. Migration normalises
the IDs against the twelve local recordings. The record uses no inventory space. The physical items use
normal collection, pouch and loss rules. Each case has the local handover item, medical supplies,
10–18 rounds of the station's ammo (9mm AP, 5.56 AP, at the shipyard 12ga slugs, at the cape 7.62 AP) and a 40% chance of a local valuable. Cases remain available after the story ends.

| Station | Delivery | Optional find | Final job unlock |
|---|---|---|---|
| 霧浜港務局 · 84.6 MHz | v_spool | v_chart | smg_tern · ウミツバメ Y9 |
| 潮見消防隊 · 92.1 MHz | v_relay | v_prism | dmr_shear · ミズナギ R56 |
| 黒崎船渠 · 79.3 MHz | v_mallet | v_axe | sg_cormorant · ウミウ Y12 |
| 鴎崎灯台局 · 68.4 MHz | v_lens | v_logbook | ar_gannet · ウトウ K76 |

Each station has a three-job chain. Extract one recording, hand over the cargo, then complete the
three-entry collection. For `goal.type === 'extract' && goal.signal`, progress is the archive count
for that map, including entries from before unlock. Claiming the last reward adds the weapon to
the stash with ammunition and unlocks repeat purchases. The existing ordinary offers are unchanged.
The unit and browser checks are `tests/signal.test.mjs` and `tests/signal.e2e.mjs`.

## 14. The supply crate, the shipyard, resupply and demand

### 14.1 封鎖物資箱 (`js/raid/supply.js`, numbers in `SUPPLY` of `js/config.js`)

One crate per raid lands under a burning hand flare (発炎筒). It is optional, like the radio encounter, and
independent of it. `scheduleSupply(raid, on)` fixes only the moment at raid start: 180–230 s in. The place is
chosen when it lands, because it depends on where the runner is by then. The crate has its own seeded stream
(`raid.supplyRng`), so the same seed gives the same loot, spawns and AI decisions with and without it; what is in it
comes from a row of its own (`rowOf(raid.seed, CONTENT)`), the same wherever and whenever it lands.
`new Raid({ …, supply: false })` leaves it out (tests, measurements).

- **When**: it waits while an extraction countdown runs or while the runner is receiving a radio signal. With less
  than 150 s left it does not come at all. With several people it waits for any of them, lands out of sight of all and
  near one, whoever that is.
- **Where** (`landingSite`): outdoor floor with all eight neighbours free, 22–60 walking steps and at least 15 tiles in a
  straight line from the runner, out of their sight, 8 tiles from every exit and 18 from the boss's post, clear of loot,
  switches, doors and the radio. Of up to 16 random spots it takes the first that at least two enemies would come to, or the best of them.
- **What it is**: a container of kind `supply` (5×4) in `raid.containers`, not one of the map's `CONTAINERS`. Its tile
  becomes solid (`map.version++`), like every other container. `raid.supplyDrop` holds
  `{ x, y, tx, ty, container, t, active, reached, calls, callAt, called }`. `supplyState(drop)` is `burning` → `out`
  (the crate stays and can be looted) → `empty`.
- **Contents** (`rollSupplyDrop(rng, level)`): always a flare case (v_flarebox), a loaded gun with spare rounds,
  medicine and one valuable. Four stages by the level the map asks for: about 26,000 / 38,000 / 50,000 / 62,000 CR. No AP
  rounds, battle rifle or vault key on the port.
- **Who comes**: the landing is a noise within 40 tiles, and everybody calm looks up. Then 1–3 enemies, one every 10 s,
  are called by `aiLure`: a rival who can see the light first, then whoever is nearest. Strays and wardens walk over and
  search the place once. A rival rummages for 8–11 s and carries off the best piece (it is on the body; if the runner stays
  away that happens in about one raid of four). `aiFree` says who can be called: never the boss group, a sentry,
  somebody who is fighting or on a trail, or a rival on the way out. Nobody is called twice.
- **What the player sees**: a toast, a siren, a red light with smoke for 90 s (`FX.flare`, dying down over the last 8 s),
  an edge marker with the distance until the runner has come within 4 tiles in sight of it or opened it, and a mark on
  the chart. The marker keeps clear of buttons, prompts, enemy chevrons and damage wedges, or hides.

Tests: `tests/supply.test.mjs`.

### 14.2 黒崎造船所 (`shipyard`, 200×160, core 110×84, Lv 5)

`tools/mapgen_shipyard.mjs` (fixed seed) writes each landmark once: its collision tiles and the geometry
`js/render/shipyard.js` draws it from, so the picture and the walls cannot drift apart. The map definition therefore
carries `berth, shells, ribs, keel, ways, rails, crane, dock, quay, pontoon, weigh, props, decals` beside the usual
fields. `decals` are paint and fittings flush with the ground and never part of the collision grid.

The unfinished hull No. 14 stands on its berth in the west (`cranes`, `slipway`): ribs and stretches of plating that block sight,
launching ways and keel blocks one can crouch behind, a gantry crane across it. East of the assembly hall lies 第一乾ドック,
drained, with the engine that hull No. 13 left behind. The hall (`assembly`) has a bow section round the post of 鯨骨 and three
guards, the vault door at (49,31) and the 水門制御盤 at (58,44) in its south-east corner. The steel yard, the freight gate and the
workshops are in the north, the paint shop, the fitting-out quay (the crane barge docks there) and a work pontoon in the south.
The core has nine zones and nine entry points; `tools/mapwide_shipyard.mjs` adds eleven zones and eight entries to the east and south of it.
The generator checks that every yard space has two ways in, and the raid that nobody starts in an enemy's sight.

| Extract | Kind |
|---|---|
| 進水路 `slip` | always |
| 防波堤灯台 `beacon` | chance 0.50 |
| 資材搬出門 `freight_gate` | paid, 5,000 CR |
| 起重機船 `crane_barge` | 水門制御盤 `sw_flood`, 50 s |
| 沖の係船杭 `mooring` | always |
| 丸太いかだ `timber_raft` | chance 0.50 |
| 資材運搬車 `carrier` | 橋の信号盤 `sw_bridge`, 55 s |

Static parts are painted chunk by chunk (`paintYardGround` under the tiles, `paintShipyard` over them, `ownedTiles` = tiles whose
plain sprite is left out). The girders of the crane hang above everybody: `drawOverhead` in render.js draws one cached bitmap that
fades to 22% as soon as the player or an enemy in sight comes under the steel. `drawBarge` is the barge at its berth,
`drawCarrier` the gate in the west wall and the truck that backs in through it, `drawRaft` the raft that lies there only when its exit is open.

On all four maps the ground does not stop at the border: the static layer is painted 14 tiles further (`outskirts()`: the sea stays
sea, roads run on) and dissolves there into a fog bank. Collision, sight and spawns keep the exact border.

Tests: `tests/map_shipyard.test.mjs`, `tests/sim.test.mjs`, `tests/ai.test.mjs`.

### 14.3 補充 (`quickResupply(p, dryRun)`, `js/game/profile.js`)

Fills the magazines of both equipped guns, two spare magazines per calibre, something that stops bleeding and one kit
that heals 30 HP or more. Returns `{ ok, needed, cost, moved, bought, msg }`. `dryRun` answers without changing anything
(the button's price).

- Owned goods first: bags, then stash, and for magazines the pouch last. Nothing is ever put into the pouch. What the pouch holds
  counts as carried.
- Only standard rounds (FMJ, buckshot) are bought. AP rounds and slugs come only from what the player owns.
- Packs are bought at the normal price and only when every round has a place. What does not fit in the bags goes to the stash.
- `needed && !ok` means that something is missing and nothing can be done. `msg` says what is in the way: no room, no credits, or
  nothing on sale.
- Free-issue goods stay free issue in a magazine and in a bag and never merge with ordinary ones.

### 14.4 今回の特需 (`hotDemand(p)`, `isHotItem(p, id)`, `sellPrice(it, p)`)

Three valuables sell for 35% more (`BROKER.hotMul`). The number of the list shuffles `BROKER.hotPool`; the list is the first
three the player's level allows (`minLevel`: the level at which the goods can be found). A list stays up for three raids, so that
one can go out and look for the goods; `hotLeft(p)` says how many are left (「あとN回」). `flags.demand` counts raids of two minutes
or more (`netEligible`), so nobody rerolls the list at the door. A level-up only slips new goods in. `sellPrice(it, p)` is the one price for the item card, the dialogs, the trade tab and `sell()`. A bag adds up
its contents, each by its own rule. Without `p` there is no bonus, and `netWorth(p)` ignores it.

Tests: `tests/resupply.test.mjs`, `tests/econ.test.mjs`, `tests/migrate.test.mjs`.

### 14.5 Hub screens (`js/ui/hubparts.js`, `screens.js`, `signals.js`)

- **Large windows**: `js/ui/room.js` gives `.hub-main` (and `#scr-result`) the classes `rm-up`, `rm-lg`, `rm-xl`, `rm-xx` by the size of the box, not of the
  window; the css of each screen goes by them, a phone has none. What stands where: SYSTEMS.md §19 「拠点と持ち物の並び」.
- **出撃**: one button per map (a locked one shows its level), the exits with their kind, one line about the switch exit, 補充 with
  its price. 補充 is a quiet 補充済み when nothing is missing, and stays tappable (`aria-disabled`) when neither the stash nor the
  credits can help, so that the toast can say why. The map card is laid out by the height of its own column (a size container),
  because the home bar and the 支給品 box shorten that column.
- **倉庫**: what a raid brought home is still in the bags (`packedLoot(p)`: everything carried except medicine, keys, charts, survey tools and
  rounds for an equipped gun). 拠点へ opens this tab while there is any, and one button puts it all away (`stowLoot(p)`; what finds no room
  stays in place). 売る has the same button above its list.
- **取引**: the three goods of 今回の特需 are buttons (`data-act="hot"`): one that is in the stash opens 売る at its row, one that is
  worn or packed in a bag leads to 倉庫.
- **依頼** (js/ui/jobsui.js): finished jobs with a reward first, then the active ones (chips by place from seven on), locked jobs folded by trader, claimed ones at the end. A kind of goods is handed in through a sheet: `offerOf` puts what a collection, another job or a module wants last and leaves it unchosen; `handover(p, id, {itemId: n})` takes only what was chosen. For a single item the game asks only when the last spare piece is wanted elsewhere. `open({task})` leads to a job.
  (`details.tk-fold`, `data-act="fold"`).
- **記録** has six views in one row. 無線記録, 戦績, 腕前 (js/ui/skillsui.js), 図鑑, 収集, 調査 (`goTab('records', {view: 'logs'|'stats'|'skills'|'dex'|'sets'|'dive', set, type, rar, own, file})`). 図鑑 and 収集 are js/ui/dexui.js: a windowed wall of all items, unknown ones as dark shapes without a name (a search by name never finds them, their card gives only clues). The 38 collections list those the stash can give to first. `stats` also counts `unlocked` (locks), `heads`, `far` (m), `time` (s) and `guns` {class: kills}, added in `applyRaidResult`.
- **記録**: the four stations stand in one column, in two or in four. The ending comes in steps once all twelve recordings are in.
- `resetHubState()` forgets opened groups and chosen quantities when another profile is loaded.
- Labels go through `ph()` (a line ends only after punctuation, a dot or a `|` mark), item names through `nm()` (also where kanji
  meets katakana) and running text through `tx()` (its lines end between phrases, 弾の｜一発が｜親指より｜太い, and never inside a
  word or a price), all in `js/ui/dialog.js`. They escape their input. `tests/hub.e2e.mjs` looks for lines
  that end or start in the wrong place and for a phrase cut in two; a phrase wider than its column needs another `|`.
- Dialogs (`dialog.js`): `confirmDialog(msg, ok, cancel, grave)` and `modal(html, buttons, out)` answer with the button's value.
  `grave` (a loss that cannot be undone) starts on the harmless button. Escape answers `out`, without `out` nothing; Tab stays
  inside, and an Enter that was held down before is ignored. `toast(msg, kind, ms)` stays 2.6–6 s, longer for longer texts;
  `clearToasts()` takes the hub's messages away when a raid starts.
- On 320×568 the price of a treatment, the first good of a trader and five rows of the stash are in sight without scrolling: there the
  trader's card gives way (`.tr-who[data-v]`, `.told`), unless he has something to object (`.sour`).
- Room on the smallest phones: `InvUI.applyLayout()` takes the notch off before it chooses the cell size, keeps the buttons of an
  item card in sight (`position: sticky`) and shortens slot labels below 43 px cells in a raid held sideways (`SLOT_TINY`).

Tests: `tests/hub.test.mjs`, `tests/hub.e2e.mjs` (thirteen window sizes from 320×568 to tablets and desktops, notch insets, reduced motion).

### 14.6 Hub, result and news in BETA 0.8

- **出撃** (`js/ui/deployui.js`, `css/deploy.css`): body and the minutes until it is healed (`bodyReport`), one tap to treat (or the free
  treatment) and one to the clinic; insured gear that came back; four areas with danger, active jobs and the kinds of goods met most often
  (measured over a dozen raids each, facts in `AREA`); insurance switch from the second raid on. Everything `deployWarning` and
  `deployNotes` report is one line above 出撃する; it opens the sheet 「出撃の前に」 with a button for every point.
- **隠れ家** (`js/ui/hideoutui.js`): a list of the six modules, one shown at a time. `open({ id })` takes the id of a module or a recipe.
- **結果** (`js/ui/resultui.js`, `css/result.css`): `Result = { render, bind, home, leave, tick }`; screens.js only calls it.
  `applyRaidResult` returns `covered` (gear was insured), `fee` (what that cost, shown under the title of the result) and `gone`
  (ids of the equipped gear that was lost) for it, and `skills` (`[{ id, from, to, lv0, lv1 }]`, what the raid taught; js/ui/skillsui.js draws it).
- **Panes**: besides `render`, `click` and `open(o)` a pane may have `visit()`, called whenever the hub is entered from outside.
- **Links between tabs** (`ctx.goTab(id, o)`) leave a trail of at most six steps; 「‹ 取引」 in the header, or Esc, leads back. Choosing a tab
  by hand clears it.
- **News** (`js/ui/news.js`): `newsDue(p)` is true once for a profile with raids behind it. `App.show('hub')` offers the card 450 ms later,
  never over another dialog, and saves when it is closed. With `?dev` it only comes with `&news` as well. 設定 opens it again.
- **設定**: 「操作のしかた」 puts the bindings of `js/core/input.js` and `js/core/pad.js` into words (`HOW` in settingsui.js): change both together.


## 15. BETA 0.9

### 15.1 The cape, weather and night, the radio room, the bench

- **4th Map (`cape`, 鴎崎検疫岬)**: `208×160` around the old headland of `114×86` (§3.7), `minLevel: 7`, generated deterministically by `tools/mapgen_cape.mjs` -> `js/data/map_cape.js`, rendered by `js/render/cape.js` (`ownedTiles`, `paintCapeGround`, `paintCape`, `lighthouseBeam`, `drawGondola`: the open cargo cage 荷揚げ籠). Boss `霧角`, once the man of the fog horn (`boss_cape`, `PAL_KEEPER`, `holds`), `strayCap` 45, warden posts at 測候・無線棟, 旧検疫病棟, 断崖索道駅 and in the new districts (`post`; table in docs/CODEX_MAPS.md §8), all starts of the player on the landward side in the west, 36 locks (`cape_01`..`cape_36`) + 36 keys (`key_cape_01`..`key_cape_36`), radio station `鴎崎灯台局` (`68.4 MHz`, 3 recordings, cargo `v_lens`, unlock weapon `ar_gannet`), 7 extracts (`seawall_stairs` and `gauge_pier` always, `cove_boat` and `pilot_boat` chance 0.45, `quarantine_gate` paid 6,000 CR, `gondola` switch `sw_winch` 55 s, `signal_boat` switch `sw_signallamp` 55 s).
- **Weather & Time-of-Day (`WEATHER` in `js/config.js`)**: the only source of sight distances: `light` (薄霧, visRange 560), `heavy` (濃霧,
  visRange 400), `rain` (雨, visRange 470, noiseMul 0.72 on `step`/`shot`/`impact`/`loot`, rain in the picture outdoors only and in the
  ambience), `night` (夜, visRange 340, lampMul 1.45, heatMul 1.25, deep darkness memory tint).
  - *Night*: goggles, helmets and drops with `nv` and the gun lamp (`LAMP.nv` by strength 1–3) widen `view.R` by so many % of the weather's range;
    the best one counts, they do not add up. A scope's `nv` widens only the wedge `R2`, eased in with the zoom (`view.amp`).
  - *Lamps*: `lamp` = 1, 2, 3 (`gunsys.js` keeps the brightest on the gun, a helmet may carry one). At night the runner's lamp is noticed from
    `LAMP.shows` px, beyond the enemies' own sight, by whom it points at (35°) or who has it in his field of view, with nothing between them:
    he goes to look (`glow` in `ai.js`). `nv` gives nobody away.
  - *Heat*: `view.heat` = tiles × 32 × heatMul; where heatMul is above 1 (thick fog, night) at least `R` + 40 % of that, so every device shows warm
    bodies beyond the end of sight.
  - *Light on others*: whoever stands in the open in the light of the lighthouse, of the runner's or of his own lamp shows as a dark outline from
    beyond the sight (`updateGlimpses` in `render.js`). A picture only: `seenByPlayer` stays false, no aim assist, no mark.
- **Comms Room (`MODULES.comms` & `js/game/intel.js`)**: `nextRaid(profile, mapId)` is the raid that comes next, in the words of `new Raid` (`{ mapDef, seed, near, fog? }`; `fog: 'light'` only for the very first raid); its seed hangs on `flags.shop`, the map and `flags.outs`, the count of departures that `beginRaid()` raises and nothing ever takes back (a raid that was broken off does not come again; `joinOuts` takes over the higher count of another device or tab, see the `saw` hook of `save.js`). `depart(profile)` looks it up, then calls `beginRaid()`, and `main.js` starts exactly that raid. `commsIntel(profile, mapId)` runs an isolated dry-run `Raid` roll so pre-raid forecasts (Lv 0: 2-way pair; Lv 1: radio receiver zone; Lv 2: confirmed weather + supply drop timestamp; Lv 3: chance extract open/closed + `ex.known = true` at `t = 0`) match `startRaid` 100%.
- **21 more recipes (`RECIPES` in `js/data/hideout.js`)**: 8 for Lv 1, 8 for Lv 2, 5 for Lv 3 that turn chemicals, cloth, tools and electronics from the catalogue into gun parts, throwables, splints and kits, tools for guns and locks, and AP rounds. With the original 11 and the 26 of §17 the bench knows 58. None of them pays: what comes out sells for less than what went in plus the fee, with every selling perk (`tests/hideout.test.mjs`, `tests/release.test.mjs`).
- **What somebody asks for lies about more often (`js/data/wanted.js`)**: among goods of one rarity those that a recipe or a handover job needs count ten times, pieces of a collection and what ミナト pays more for three times (`wantedWeight(id)`, read by `listOf` in `js/data/pools.js`). With 960 kinds of goods they could not be looked for otherwise. The worth of a box does not change by it.

### 15.2 潮の記憶: the catalogue

- `js/data/tide.js` exports the 1,500 additional definitions. `ITEMS` and `def(id)` in `js/data/items.js` remain the lookup API.
  Rarity 6 includes 48 new finds bound to one map each. These never enter daily stock or a barter payout. Normal rarity weights
  and the chance of a separate rare roll stay independent of the number of entries.
- A rumour prefers an unknown find from an unlocked map. A locked box expands to fit the promised item when needed.
  Bringing it home clears the rumour even before the two-minute threshold for a shop turn.
- Discovery page `!009` holds 1,500 flags in 84 four-character chunks, in addition to `!008`; `!010` holds the 39 goods of the cape, `!011` to `!015` those of 渡りの支度 (24 handbooks, then 216, 275, 230 and 255). The atoll adds five on `!016`.
  The cape’s 16 investigation finds are on `!017`, so a complete index of the 4,300 items up to that page uses 1,016 characters. With `!018` (海岸の秘宝), `!019` (the keys of the vaults), `!020` and `!021` (沿岸市) and `!022` (海図の余白) all 7,940 items take 1,856.
  The save transport is unchanged. Upgrade all clients before syncing compressed pages.
- Actor rendering reads the weapon family, built-in suppressor and headgear traits from the definition. A drink is identified
  by its data, independently of its icon or id. Ranges for the supply crate and the warning window are in SYSTEMS §14.
- `node tests/tide.e2e.mjs --shots` exercises actual loot, return, reload and kana search in seven scenarios on all four maps.

## 16. Investigations (調査)

- `DIVES` and `DIVE_BY_ID` in `js/data/dives.js` describe 64 files, 16 per ordinary map. Each uses the target item id as its stable key.
  The 16 in `js/data/cat/capedive.js` complement the original 48 without changing `TIDE`. They use only `cape_01` through `cape_36`.
  For ordinary rolls, `rollRare` requires both the cape and a locked box for these finds. The 36 common finds keep their original rules.
  Every district has 13 initial files, two more leads after one find and a final lead after four finds. Only a directed
  investigation requires those thresholds. A valid current rumour can point straight to the target. A regular draw is always
  possible. Four short afterwords per district open at 1, 4, 12 and 16 recoveries. The picture gains boats at 4 and 12.
- `diveState(p, id)` returns the file, district, count, eligibility and effective lock. `pinDive(p, id | null)` sets the
  active file or pauses it. The hub also selects the district and turns off automatic guidance to the receiver.
  `p.flags.dive?` is `{ id: string | null, pages: Record<string, 1 | 2 | 3> }`. Do not store map coordinates, clues or rewards.
  `mendDive` keeps unfinished known ids and valid pins. Discovery in `p.dex` alone completes a file and opens every note.
- `createDive(raid)` snapshots just the active case on the selected map. Search the first three locked containers to
  the end in order, one per extraction. Copying takes no bag space. An interrupted, failed or abandoned run cannot bank
  a clue. The fourth container holds a real instance. `placeFind` serves both investigations and rumours and allows two
  distinct objectives in the same box. Do not discard other rolls to make space.
- `diveRoute(raid)` shares a path cache with the receiver guide, keyed by target object, half-tile position and map version.
  The chart and heading point to a reachable cell beside the lid. The violet and radio guides are mutually exclusive.
- Results carry `dive: { id, n, lock, copied } | null` and `rareKept: string[]`. `applyRaidResult` captures the active
  state before advancing the market. `settleDive` compares map, step, item and lock after counting discoveries. It returns
  `null` or `{ id, phase: 'note' | 'lost' | 'found', n? }`. For these 64 items a pickup left behind cannot close the file.
  An item kept in the safe pouch or a fitted part brought back counts. Selling later does not reset progress.
- `node --test tests/dive.test.mjs` covers all 256 steps. `node tests/dive.e2e.mjs --shots` exercises the real UI for ten
  four-raid sequences, including reload, guidance, ending conditions and the archive. Tests fix positions, earlier discoveries,
  combat safety and elapsed frames. They do not measure the likelihood of survival.

## 17. 潮の記憶 at the hub

### 17.1 Finding things

- The 図鑑 accepts a UI-only filter `{ type: 'tide', sub }` in `dexRows`. An empty `sub` selects all of `TIDE`.
  The nine mutually exclusive groups are `weapon`, `gear` (armor, helmets, auxiliary gear, rigs and packs),
  `ammo`, `part`, `throw`, `tool`, `med`, `food` and `goods` (junk and valuables).
  The three additional filters match an exact `d.map`. A general drop never counts as an exclusive.
- `dexTally(p, scope)` returns the added counts under `tide` and, when the chapter is selected, the rarity
  counters for that selection under `localRar`. Both use pairs of discovered and total. World totals stay disjoint.
  Ownership and text search are applied afterwards. Undiscovered names remain hidden.
- There are 38 collections. Each trader adds two. The twelve additions include three sets made solely of
  regional 幻. A missing silhouette from those three sets opens the investigation. The clue name is exposed
  to assistive technology until the real name is discovered. A gifted object goes into the stash and index.
- `setStates(p)` reads the stash and stored bags once for all 38 sets. A new call always reads current stock.
  The individual view still calls `setState(p, id)`. Gifting an item is independent of selling or handing in
  a copy for another purpose. Completing a set once gives its benefits for the life of that profile.

### 17.2 Crafting

- `RECIPES` retains the IDs of the 32 older recipes (§12, §15.1). The 26 of 潮の記憶 begin with `r_t_`. Bench levels 1, 2 and 3
  unlock nine, ten and seven of them, for cumulative totals of 19, 41 and 58 recipes. Eight make medical items,
  seven make one of each type of throwable, eight make parts covering all slots, and three make tools.
  The inputs in these recipes also have barter offers. All use the same stash transaction as §12.
- Filters select a kind and availability. 材料あり means materials and fee are available. あと1点 means exactly
  one missing unit across all material rows, with enough CR. A full stash can still block the transaction.
  Tapping 強化へ jumps to the next level. Following a recipe link clears both filters and shows the selected
  row even if the required level has yet to be reached. Its actual `craftCheck` still applies.

### 17.3 Title and checks

The title uses `assets/title/key-wide.webp` and `key-tall.webp`, the opening and the ending the four `scene-*.webp` beside them.
The browser selects the portrait at aspect ratios up to 4:5. The first tap starts audio as before.
Players who have played at least one raid on an older version get the 0.9 news once.

Run `node --test tests/release.test.mjs` and `node tests/release.e2e.mjs --shots`. The latter exercises the
title, a returning profile, a partial supply of materials, a craft, the link from a set to a locked lead,
a hand-in, reloading and the chapter filters. The full gallery uses a separate fixture to exercise long lists.

## 18. Drift-net exchanges (漂着物の交換)

- One actual catch in the existing tray and a fee can be spent for a single missing material or collection piece.
  The table of catches, the 120-second requirement and the number of catches stay as in §12.
  There is no new save field. A catch that is itself the target can be collected for free.
- `salvageOffers(p)` returns one row per missing item in unlocked recipes or collections already started.
  A collection starts when at least one piece is available in storage or handed in. Completed sets stop asking.
  Only ordinary junk and valuables up to rarity 3 are eligible. Regional and story goods are excluded.
  One exception, at net Lv 3 (`NET_FULL`): what is left at the very end may be of rarity 4 or 5 or bound to one shore, never of rarity 6.
  That is the single piece a collection still lacks (`left` 1), its last two when both are of this kind, or the one thing the next level of
  a module lacks (`kind` `build`, once `minLevel` is reached). Since 1.8 a legendary good is drawn once per red district, and nine of the
  38 collections and the third level of the safe ask for one.
  A net can fulfil requests up to its current level. The list also shows requests requiring upgrades.
- A row carries its `source` (recipe, set or module), `kind` (`craft`, `set`, `build`), `title`, material `id`, required `level`, `fee` and
  `left` (total missing units, ignoring credits). The nearest goal wins if the same item appears more than once.
  Only stash inventory pays recipes or collections. Stored bags count, free-issue items do not.
- `exchangeCatch(p, id, u)` rechecks live eligibility, the unique tray uid, the fee and stash space before
  removing the selected catch. It charges catalogue value rounded up to 50 CR and records the received item in
  the index. Duplicate or cancelled actions spend nothing. It cannot be used in a raid.
- The exchange is available from the tray, a named collection piece or a material card. The sheet lists cheap
  catches first, flags anything required by a module upgrade and shows a warning before giving up a more valuable
  item. Material links return to their named goal even if the old shortage filter would have hidden it.
- Run `node --test tests/salvage.test.mjs` and `node tests/salvage.e2e.mjs --shots`.

## 19. Making room for a find (詰めて取る)

- When one visible item cannot be picked up normally, its card may offer to rearrange one worn grid.
  Existing quick moves, stack merges and empty equipment slots have priority. The card names the destination.
  A failed double tap or a tap on the highlighted find opens the offer when available. Only pressing
  詰めて取る commits it. Bulk pickup and dragging never trigger the rearrangement.
- `makeRoom(grid, it, locked)` in `js/game/repack.js` computes a placement without editing either grid.
  For each possible location and orientation of the find, try moving only the overlapping items, starting
  with the fewest. If none works, try packing movable items largest first. The search is bounded by
  the dimensions of a single carried grid. Some packings still require manual placement.
- The safe pouch, stash, used items, unseen loot and loaded bags are excluded. The algorithm preserves
  instance identity, order, contents, free-issue flags, counts and parts. It may rotate things in place.
  `Session.roomForLoot` picks the plan with the fewest moves among the three grids. `repackLoot` rechecks
  the source, visibility and destination at commit. It leaves the inventory untouched when the plan is
  no longer available. Success uses the usual detach, attach and inventory-change notifications once.
- `node --test tests/repack.test.mjs` covers the UI session and 3,000 seeded layouts.
  `node tests/repack.e2e.mjs --shots` takes a 3×3 armor through the final stop of a refinery investigation,
  extraction and reload on five displays. `node tools/divecheck.mjs 40` compares the value of a 5×4 bag
  across paired seeds. The comparison excludes combat, time, costs and failure to extract.

## 20. 遠凪環礁

- `MAPS` in `js/data/maps.js` lists the four ordinary shores for level unlocks, jobs, radios and trials.
  `DESTINATIONS` includes the atoll and feeds `mapById`. Selection and forecast do not grant passage.
  `copy.js` accepts that choice in `flags.map`, keeps empty cards empty, and limits rumors to `MAPS`.
  No transfer code can be made during a crossing.
- `js/game/atoll.js` finds one usable `key_atoll` in a carried grid (including the pouch) or in storage, including
  nested bags. `depart(profile, { map, pays })` returns `null` for an unfunded or repeated crossing. It takes the ticket
  out before `beginRaid` copies the loadout, and lays it aside as `inRaid.card`. The crossing stands after three seconds of
  the raid. With others it stands when the one who pays has heard somebody who is in the raid and has seen 20 pictures of it himself,
  and for the rest when they hear that it is paid (`CoRaid.crossing`, `crossed` in main.js). Only then `spendPass` uses the ticket up (`inRaid.spent`). Whatever ends the raid before that gives kit and ticket back. Whatever ends it later does not,
  except an update of the game (`recoverInterruptedRaid(p, { card: true })`). The optional marker `inRaid.map = 'atoll'` keeps a
  25-minute raid live for the other device for 35 minutes. All four ordinary maps keep the 25-minute window of BETA 1.4.
- `tools/mapgen_atoll.mjs` writes `js/data/map_atoll.js` deterministically. The four stations are connected by
  two crossings on each side of the perimeter and by the central berth. Spawn at one of eight inlets, each as
  likely as any other.
  `tools/mapcheck.mjs` checks the whole floor and paths from each entry to each station and the bell.
- `Raid.stations` is null off the atoll. On it each entry knows its chart point, chief, rage state and any
  outstanding warning. A warning stays where the target was. Its marks are used for the world drawing, HUD,
  dodge checks and damage. A dead chief cancels any unspent strike. Each chief commands a separate guard detail.
  There is no radio assignment, locked vault, supply drop or reinforcement wave. The sea closes in after 25 minutes.
- All four chiefs must be dead for the central diving bell (`bell`) to accept a seven-second extraction.
  `Raid.usable` checks the actual actors, and `Raid.end` rejects a premature extraction. The result adds
  `chiefs: string[]`, the names of all fallen chiefs on this crossing, independent of personal kill credit.
- `js/data/cat/atoll.js` contains the pass and four original pieces of equipment. The pass has no cut for a lock.
  Each body offers a single independent roll for its own piece, fixed by seed, station and seat. The roll never
  runs again on reopening. The equipment uses the existing four slots and rarity 7. Defeating a chief gives
  access to its body. To keep a relic, take it and extract. It cannot be insured or put in the safe pouch.
- In the stash, `GridView.moreRows` distinguishes off-screen items from empty rows. A held vertical direction
  stops on the last item. A new press may move the ring out of the list. The right stick still scrolls freely.
- With two to four people one ticket, that of whoever gives the signal, is enough for all. The marks travel as event `pulse`: the place is the
  same for everybody, the time runs on each page from the moment it shows the mark, and each page decides only whether its own player is hit.
  Chiefs and guards are as strong as the people make them who are still in the raid with their page open (`weigh`, `COOP.chief`, `COOP.guard`), and there are more
  guards (`COOP.watch`, `COOP.posts`). No trial walk. See SYSTEMS §23.4.
- `node --test tests/atoll.test.mjs tests/atollco.test.mjs` checks the contracts. `node tests/atoll.e2e.mjs --shots` follows a locker
  find, a paid departure, the chart and ground warning, a staged four-chief clear, loot, extraction and reload.
  See SYSTEMS §23 for the separate full combat benchmark.
