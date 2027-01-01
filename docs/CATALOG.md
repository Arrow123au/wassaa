# FOGLINE カタログ — how the 11,000 items are written and drawn

The 1,670 additions of BETA 0.8, the 36 keys of the cape, the 1,500 of 潮の記憶, the 1,000 of 渡りの支度, the five of 遠凪環礁, the 16 investigation finds of 鴎崎 and the 40 of 海図の余白 live in `js/data/cat/*.js` (one line of text per item) and `js/render/ico_*.js` (their drawings).
`js/data/items.js` holds the 70 older ones and the other three of the cape (`ar_gannet`, `v_lens`, `v_logbook`), and merges everything into `ITEMS`.

| module | items | id prefixes | drawings (form prefix) |
|---|---|---|---|
| `guns` | weapons, ammunition | `pistol_ smg_ sg_ ar_ dmr_ sr_ lmg_` · `a22_ a45_ …` | `gun_` `am_` |
| `parts_a` | muzzle, sight, magazine, light/laser | `mz_ st_ mag_ tac_` | `pa_` |
| `parts_b` | stock, grip, barrel, internals; throwables; tools | `stk_ grp_ brl_ inr_ th_ tool_` | `pb_` |
| `armor` | body armour, helmets, auxiliary headgear | `vest_ helm_ aux_` | `ar_` |
| `bags` | rigs, backpacks, keys | `rig_ bp_ key_` | `bg_` `key_` |
| `meds` | medicine, food, drink | `med_ food_ drink_` | `md_` `fd_` |
| `goods_a` | goods: elec tool hard ind chem build medsup sea | `g_` | `ga_` |
| `goods_b` | goods: house cloth office jewel art doc coll toy sport souv | `g_` | `gb_` |
| `rare` | the 「幻」 items (rarity 6) of any type | `x_` | `rx_` |

### 潮の記憶 (1,500)

`js/data/tide.js` exports `TIDE` in publication order. Counts in this table are disjoint. The final row includes another eight guns, four parts, six pieces of equipment and thirty valuables.

| data / drawing suffix | count | contents | new form prefix |
|---|---:|---|---|
| `tideguns` | 168 | 112 weapons across 19 families and 56 loads for 14 calibres | `tg_` |
| `tideparts` | 320 | 40 parts for each of the eight sockets | `tp_` |
| `tidegear` | 264 | body and head protection, rigs, packs | `tw_` |
| `tidefield` | 248 | 42 throwables, 30 tools, 68 medicines, 108 provisions | `tf_` |
| `tideworks` | 201 | trades and industrial supplies | `tx_` |
| `tidetown` | 251 | keepsakes and goods from the town | `ty_` |
| `tiderare` | 48 | regional 「幻」, 16 for each of the first three maps, ids `x_t_*` | `tr_` |

### 渡りの支度 (1,000)

`js/data/trek.js` exports `TREK`: one list per module. The plan, the quotas and the way to work are in [CODEX_ITEMS.md](CODEX_ITEMS.md).

| data / drawing suffix | count | contents | new form prefix |
|---|---:|---|---|
| `trekbook` | 24 | handbooks (`cat=book`), one or more for each of the 18 skills, ids `hb_*` and `hbx_*` | `kb_` |
| `trekfield` | 216 | 80 medicines, 62 kinds of food, 38 drinks, 36 goods | `kf_` |
| `trekwear` | 275 | 70 body armours, 60 helmets, 45 pieces of headgear, 50 rigs, 50 packs | `kw_` |
| `trekguns` | 230 | 130 weapons across 19 families, 30 loads, 40 magazines, 30 barrels | `kg_` |
| `trekparts` | 255 | 190 parts for the other six sockets, 40 throwables, 25 tools | `kp_` |

The ids of the last four contain `_tk_`.

### 遠凪環礁 (5)

`js/data/cat/atoll.js` and `js/render/ico_atoll.js` add five entries on page `!016`. The forms begin with `oa_`.
The card (`key_atoll`) has `entry: 'atoll'` and one use. Its `story` flag keeps it out of random stock, rumours
and ordinary loot. `leaveCards` in `js/raid/atoll.js` rolls separately in the four ordinary regions.
A door or container cannot use this card.

The four `relic_*` entries must match their station ids, have `map=atoll`, and use rarity 7.
`spoils` puts each one exclusively on its own chief. `ward` checks the corresponding slot and remaining durability.
Keep the tier of armour (1–6) independent of rarity. The rainbow rim and 秘宝級 label are in `css/card.css`.

### 鴎崎の調査 (16)

`js/data/cat/capedive.js` and `js/render/ico_capedive.js` add ten valuables, two guns, a helmet, a headset,
a rig and a backpack. Each uses `map=cape`, rarity 6, an `x_t_*` id matching a file in `js/data/dives.js` and
a unique `cd_*` form. Keep page `!017` separate from the original `TIDE` chapter and the 39 items on `!010`.
Only locked containers in the cape can yield them. See `rollRare` in `js/data/pools.js` and SPEC §16.

### 海岸の秘宝 (30)

`js/data/cat/shore.js` and `js/render/ico_shore.js` use the `shore_` and `sh_` prefixes. One original drawing per collectible. The price is the base value, from 1,260,000 to 2,380,000 CR. Keep the definitions in the order of discovery page `!018`. No entry is available from a recipe, a shop, a rumour or the usual loot index. Their only drop is the separate `leaveTreasure` roll.

### 水上保管庫 (12)

The twelve `key_quay_` ids and their drawings belong to `js/data/cat/quay.js` and `js/render/ico_quay.js`. Page `!019` fixes discovery order. Their `vault` fields point to the matching door in `js/data/vaults.js`. The first two grades use metal keys and the third uses a card. Use counts are 6, 4 and 2. These twelve entries are excluded from shops, recipes and the old lock table.

### 沿岸市 (3,558)

`js/data/coast.js` binds the five modules in this order. All entries are original to the coast. Leave `!020` and `!021` in publication order. Fields that belong only to the market are decoded in `js/data/coastrow.js` and have no per-instance save fields.

| Module | Count | Extras and purpose |
|---|---:|---|
| coastmounts | 1,011 | `mount`, tac fittings beside an installed sight |
| coastkit | 498 | 117 bands, 144 packs with `cradle` category and `relief` percent, 114 plates, 81 `blade=power,reach,rest` tools, 42 casters |
| coastcases | 1,698 | 687 ammunition cartons and 1,011 kits with `parcel=id[:count],...` |
| coastmarks | 72 | 21 charts and 51 gauges with `points` or `survey` and optional `radius` |
| coastwinter | 279 | 51 mounts, 9 blades, 18 packs, 6 charts, 6 gauges, 3 cartons and 186 kits. Additional coastal stamps in `ico_coastwinter.js` |

The four matching icon modules and `js/render/coastpaint.js` draw the silhouettes, hardware, tinted materials and markings. [Sample sheet](qa/coast-gallery.webp). A parcel must cost more and weigh more than what it contains. Each manifest is unique. Only eligible ordinary goods, no other sealed parcel, task unlock, voyage pass or restricted rarity may be packed. One gun, ammunition in its calibre and a matching part form a launch kit. Use `tests/coast.test.mjs` to exercise every manifest and `tests/coastfield.test.mjs` for raids.

### 海図の余白 (40)

`js/data/cat/soundings.js` adds 40 original items to the shared shelves and loot pools. Use the chapter filter in 記録 → 図鑑.
Their new page is `!022`. Earlier numbers belong to other branches. Keep each page and the order of its existing codes
intact during integration. All eight drawings are registered by `js/render/ico_soundings.js`. Each has five variants.
The four ordinary maps and traders carry the shipment. The card-only atoll retains its old loot pool.
In the field, each old ticket yields an equal share to each new ticket in the same tag, rarity and size class (see `pools.js`).
A changed fixed box keeps its new contents. Its original draw is replayed only for the map RNG,
so gun fittings and packing cannot shift later boxes or the landing.

| ID range | Type | Count | Drawing | Rarity 1 / 2 / 3 / 4 / 5 |
|---|---|---:|---|---|
| `dmr_sc_01` … `ar_sc_15` | Five marksman rifles, ten rifles | 15 | `so_passage`, `so_bank`, `so_buoy` | 2 / 4 / 5 / 3 / 1 |
| `vest_sc_16` … `vest_sc_25` | Body armour | 10 | `so_cape`, `so_keel` | 2 / 2 / 3 / 2 / 1 |
| `helm_sc_26` … `helm_sc_35` | Helmets | 10 | `so_dome`, `so_visor` | 2 / 3 / 2 / 2 / 1 |
| `rig_sc_36` … `rig_sc_40` | Armoured rigs | 5 | `so_frame` | 0 / 1 / 2 / 1 / 1 |

Run `node tools/stockcheck.mjs soundings --rows` on the numeric draft, then again after writing and drawing.
The five older quotas and their 1,000-item total are separate. Price bands use the other chapters as peers.
`tests/soundings.test.mjs` checks sources, actual rotating stock, discovery codes, transfer and the filter.
See [guns](qa/soundings-guns.png) and [gear](qa/soundings-gear.png) in two sizes.

### Registration

- Import icons from `js/render/plates.js` to register every drawing. It re-exports the original API. Some variants use existing forms. Shared details live in `tidepaint.js`. [All 48 new rarities](qa/tide-rare.webp).
- Each release has a fixed page of four-character discovery codes in `js/data/dexpages.js`. Never reorder codes, reassign an id or reuse a page. Use a new page for a future collection. Tests verify the published codes and reject collisions.
- Prices and item ids feed the generated exchanges. Run `node tools/mkbarter.mjs`, then `node tools/mkbarter.mjs --check`. Run `node tools/preload.mjs` after adding modules. For kana search check `js/ui/kana.js` and the font subset too.

**Originality is a hard rule.** FOGLINE is a game of its own. No real makers, brands, model names or trademarks, and no names,
items, looks or texts from other games, films or books. Measures of calibers (5.56mm) and plain nouns are fine. Weapons are called
after animals and birds of the coast, places are the ones of our maps. `tools/catlint.mjs` knows a list of banned words; it is not complete.

**The world.** 霧浜 is a port town that has been sealed off since the 白潮 (a white fog tide) came. Maps: 霧浜港湾地区 (`port`),
潮見製油所 (`refinery`), 黒崎造船所 (`shipyard`), 鴎崎検疫岬 (`cape`). ストレイ loot, ウォーデン (the old blockade guard) patrol, ライバル are other
smugglers. Bosses: 鉄面, 残火, 鯨骨, 霧角. The broker is called ミナト. The player is 「客」 or unnamed, never 「ランナー」. Tone of the texts: dry,
short, a little wistful, with a concrete detail (「画面の割れた端末。データ復旧屋が買い取ってくれる。」). No jokes about
the genre, no cruelty, nothing sexual. A 発炎筒 is never called 発煙筒. No red cross on white: the medical mark is teal.

## 1. A line

```
id | name | short | form[.variant] [#tint] [#tint2] [*mark] | value | rarity | description | extras
```

```js
import { table } from './row.js';
export default [
  ...table('food', `
    @ kg=0.35 t=3
    food_saba   | サバの味噌煮缶   | 味噌煮 | fd_tin.0 #a23b32 #e8dcc0 *fish | 420 | 1 | 港の缶詰工場の定番。甘い味噌が冷えた体に効く。 | e=34 t=4 w=2
    food_ration | 警備隊糧食 甲    | 糧食甲 | fd_ration.1 *shield           | 2300 | 3 | ウォーデンの一日分。主菜、豆、甘味が仕切りに収まる。2回に分ける。 | 2x1 e=62 w=8 n=2 t=4.5 kg=0.7
  `),
];
```

- `@ …` gives default extras for the lines that follow, until the next `@` line (which replaces them). Lines starting with `//` are
  comments; **ASCII only** in them, because the font check reads the whole string.
- **id** `[a-z0-9_]`, 3–24 characters, unique, never changed later (saves hold it).
- **name** 2–16 characters, unique in the whole game. **short** is the label on the cell: at most 6 characters, and at most 4 full-width
  ones if the item is one cell wide or high (ASCII counts .55). A round: at most 3, without the calibre in front, which the cell
  leaves out; its drawing writes it in the lower left corner (`calibre()` in `js/render/tidepaint.js`).
- **form** the drawing; variant 0 is the default. `#tint` main colour, `#tint2` second colour, `*mark` emblem or up to 4 characters.
  Two items must never look the same: vary form, variant, colours and mark. Two items next to each other in a bag must be told apart at 38 px a
  cell, so do not rely on small colour shifts.
- **description** one Japanese line of 8–60 characters that ends with 「。」, different for every item. What is it, where does it come from,
  why does somebody want it. Say what it does if that is not obvious. Medicine and tools with n>1 must contain 「N回使える」, food with n>1 「N回…」.
- **extras** `2x1` = size in cells (default 1x1; a long thing lies: width first), `kg=` weight (required), then the keys of the type.
- Only characters of 常用漢字 and common ones; the fonts are subsets that are rebuilt from two Japanese fonts.

**Rarity** 1 ありふれた · 2 やや希少 · 3 希少 · 4 貴重 · 5 伝説級 · 6 幻 · 7 秘宝級 (four pieces of atoll gear and 30 coastal keepsakes) · 8 暁級 (three things). The five ordinary rarities make up about 25 / 30 / 25 / 14 / 6 %.
Value in CR; traders sell at ×1.2–1.3 (rarity 3, 4, 5: ×1.05, ×1.25, ×1.7 on top) and pay ×0.5 at most (+35 % for a 特需). For goods and medicine the range is fixed:
r1 20–3,000 · r2 80–9,000 · r3 300–24,000 · r4 1,200–60,000 · r5 6,000–180,000 · r6 90,000–1,200,000.
Usual finds: r1 ~400, r2 ~1,900, r3 ~7,000, r4 ~19,000, r5 ~48,000. Value per cell matters: a big thing has to be worth its room.

## 2. Types and their extras

**Everything has a reason of its own.** `node tools/balance.mjs` compares all things of a kind by what they do and names *twins* (a player could hardly tell them apart), things that are *beaten* (a cheaper
one is as good in every point) and odd prices; `node tools/balance.mjs --id=<id>` shows one thing beside its kind. `tests/variety.test.mjs` asks the first two questions: a new thing that only repeats an
old one does not pass. Do not turn numbers by 2 or 3 %: a difference counts from one clear step on.

### weapon — `cls cal fam mag rpm tr` + factors
`cls=rifle cal=556 fam=kes mag=30 rpm=700 auto=1 acc=1.3 ctl=0.9 han=1 dmg=1 rng=1.1 noi=1 rel=0.9 tr=first`
- Classes, calibers and families are in `js/data/gunsys.js`. **Only those families**; a family shares magazines, barrels and stock mount, so
  its weapons look alike and take the same parts. Size and slot come from the class (another size: `4x1`, `5x2` …). A pistol caliber
  carbine is `cls=smg`. `auto=1` automatic, `burst=3` bursts, neither = one shot per pull. `sup=1` built-in silencer (then `noi=0.5`).
  `no=mz,st` slots this weapon does not have.
- **`tr=` the 持ち味**, exactly one per gun: a rule of its own that changes how one plays it (words and numbers: `js/data/traits.js`, rules: `js/raid/traits.js`). It holds in the runner's hands only. Traits with
  `auto: 1` need an automatic gun. Spread them: in a class no trait on more than about one gun in seven.
- The platform has a manner, too: `FAMILIES[fam].base` in `gunsys.js` is multiplied into every row of the family.
- Factors: 1 = average of the class, above 1 better (`noi`: below 1 quieter). acc accuracy, ctl recoil, han handling (drawing, reloading, shooting on the move), dmg damage, rng range, rel reliability; `eq` drawing,
  `mv` on the move and `rl` reloading are parts of han for guns that draw fast and load slowly and the like. Ranges: acc ctl .6–1.6 · han rng .65–1.45 · dmg .74–1.36 · rel .66–1.45 · noi .8–1.3
  (silenced .45–.65) · eq mv rl .7–1.4. **Every weapon has one point it is best at in its price band and one plain weakness.**
- What the numbers mean in a raid: recoil builds up during a burst and settles in a pause (`COMBAT.settle`), a round is worth its full damage up to 42 % of the range and 55 % of it at the end (`COMBAT.reach`), a new gun stops
  once in 800 shots at rel 1, in 280 at .7, in 2,300 at 1.4.
- Rate of fire: pistols 200–650, smg 450–1,250, pump 45–100, semi shotgun 150–330, rifles 380–980 (single shots 300–520), dmr 90–420, bolt 26–80, lmg 450–1,050. The rate on the card is the rate one gets.
- Value: see `price` of the class; r1 near the low end, r5 near the high end.

### ammo — `cal dmg pen ad` + options
`cal=45 dmg=46 pen=10 ad=36` · `ad` damage to armour in % · `n=8` pellets with `full= half= min=` (fall-off in metres and floor) ·
`acc=` `rec=` `noi=` `spd=` changes in % · `frag=` extra chance to bleed in % · `jam=` stoppages in % (cheap steel +50…+300, match −40…−70) · `lit=1` tracer: whom it hits stays visible for 3 s ·
`stop=1` staggers whom it hits · `tr=#ffe2a6` colour of the tracer. Value is **per round**. Never use 1x1 other than one cell.
A round of `pen` ≥ tier×10 gets through that armour every second time; ±10 pen is about ±50 points of chance.

| cal | plain round dmg/pen | best AP dmg/pen | best soft point dmg/pen | CR per round |
|---|---|---|---|---|
| 22 | 20/4 | 18/17 | 30/1 | 6–30 |
| 9mm (exists: 32/12, AP 28/28) | – | 27/33 | 49/2 | 15–95 |
| 45 | 44/11 | 39/27 | 64/2 | 26–120 |
| 357 | 50/16 | 45/32 | 74/4 | 34–140 |
| 57 | 29/24 | 27/39 | 43/7 | 38–170 |
| 545 | 40/24 | 37/46 | 58/10 | 32–190 |
| 556 (exists: 44/26, AP 40/42) | – | 39/53 | 64/11 | 30–210 |
| 762s | 52/28 | 47/47 | 72/11 | 38–220 |
| 68 | 53/36 | 50/59 | 80/16 | 62–300 |
| 762 (exists: 56/34, AP 52/50) | – | 54/61 | 84/18 | 50–330 |
| 86 | 92/42 | 88/66 | 128/24 | 260–900 |
| 127 | 138/50 | 130/75 | 174/35 | 600–1,800 |
| 12g (exists: buck 8×18/4, slug 85/22) | – | darts 10×11/29, AP slug 76/40 | 9×23/2 | 20–190 |
| 20g | buck 7×16/3, slug 70/18 | slug 64/34 | – | 16–130 |

Every caliber needs `a<cal>_fmj` and `a<cal>_ap` (20 gauge: `a20_buck`, `a20_slug`); do not touch the old ones.

### part — `slot fits` + changes in %
`slot=mz fits=M,L rec=-12 noi=+6 han=-3 kg=0.12`
- **fits** names sockets (see `socketsOf`): `mz` S M L X G (thread of the caliber) · `st` `tac` `grp`: `hand` (pistols) or `long` · `brl` `mag`: families ·
  `stk` A B C D E · `inr`: weapon classes. Every family, socket and class needs parts at several prices, common ones the most.
- Changes, in % of the weapon's value: `acc` `mov` `stl` `han` `rld` `rng` `dmg` `rpm` `rel` more is better, **`rec` recoil and `noi` loudness less is better**.
  Parts have a price: most help one or two things by 7–22 and cost something else 5–12. The best reach 25. `noi` of a silencer −35…−68 with `sup=1`.
  `dmg` and `rpm` are the dearest: only `mz` `brl` `mag` `inr` may raise them, one of the two, by 6 at most (all parts together lift a gun by no more
  than a fifth, tests/variety.test.mjs).
- `mag=40` capacity (magazines, always), `zoom=1.5` (sights: how far you see along the barrel; 1.1 dot … 2.1 long scope; from 1.4 on it costs something, mostly `han`/`mov`),
  `heat=8` (thermal sight: tiles), `nv=28` (sight that amplifies light: % more sight at night along the barrel, 8–42), `flash=1` hides the muzzle
  flash, `lamp=1|2|3` light by strength (weak, medium, strong), `laser=1` laser.
- A lamp adds 12, 18 or 25 % to the sight at night, and others notice it from 13, 15 or 17 m (`LAMP` in js/config.js). It does not add up with
  night vision: the better of the two counts. Small and cheap ones are 1, headlights and floodlights 2, only the dear ones 3.
- Value: r1 300–1,800 · r2 1,200–4,500 · r3 3,500–11,000 · r4 9,000–26,000 · r5 24,000–70,000. Mostly 1x1, silencers, barrels, stocks, scopes 2x1, big ones 3x1.

### armor / helmet — `tier dur spd mat`
`tier=4 dur=80 spd=-6 mat=ceramic cov=belly,neck` · `cov` what is covered besides the chest: belly arms legs neck · `mat` aramid poly steel alu ceramic titan comp
(ceramic breaks fast and is hard to repair, steel lasts and is heavy, titan and comp are light and dear).

| tier | vest dur · kg · CR · spd | helmet dur · kg · CR · spd |
|---|---|---|
| 1 | 21–50 · 0.5–3.6 · 1.2–3.2k · 0…−3 | 10–26 · .25–.65 · .5–1.6k · 0 |
| 2 | 36–74 · 1.3–6 · 4.1–8.3k · 0…−5 | 20–35 · .4–1.4 · 2–4.5k · 0…−1 |
| 3 | 42–100 · 3.6–10.5 · 9–17.5k · −1…−8 | 32–50 · .85–2.4 · 4.9–9.6k · 0…−3 |
| 4 | 52–125 · 4.4–15 · 21–37k · −2…−12 | 44–64 · 1.4–3 · 11–24k · −1…−4 |
| 5 | 62–140 · 6.2–17 · 44–78k · −4…−14 | 55–76 · 2–3.8 · 29–54k · −1…−5 |
| 6 | 86–156 · 7.5–20 · 98–188k · −5…−16 | 64–85 · 3.1–4.2 · 82–118k · −3…−5 |

Helmets also: `hear=-15` `sight=-6` in % (closed ones hear and see less), `noaux=1` no room for auxiliary gear, `face=1` covers the face,
`lamp=1` a light on the brow, `nv=40` receivers for the dark (both as below and under *part*).

### `fx=` — what worn gear does besides (armor, helmet, aux, rig, backpack)
`fx=quiet:12,stam:-8` · the same effects as medicine gives for a while (ids under *med*), as long as the piece is worn; plus is good. One or two per piece, three at most; about one plain piece in five has none. Usual sizes: stam quiet 8–20 ·
run 2–4 · aim 4–8 · search med swap 10–25 · toss 10–25 · fog 10–30 · blast clot 15–40 · thirst hunger 10–25 · carry 2–6 kg · res 2–4 and reg 1–2 on dear pieces only. Five pieces are worn at once and add up (caps: `FX_CAP` in `js/raid/body.js`).
What a piece gains it pays with weight, speed, wear, room or a minus effect.

### aux — auxiliary headgear (goggles, headsets, masks …), at least one of
`hear=+20` hearing range % · `sight=+8` view range % · `fog=30` less damage from the white tide % · `flash=60` protection against flashes % ·
`heat=8` shows warm bodies through the fog within so many tiles (r4 and up; at night and in thick fog also beyond the end of the usual sight) ·
`nv=26` night vision, % more sight at night on top of `sight` (18 for the cheapest … 45) · `aim=+5` accuracy %. Combine and give drawbacks. 1,200–95,000 CR.
Whatever promises to see in the dark has `nv`: `sight` alone is a share of the short sight at night and helps least when it is needed.

### rig / backpack — `grid spd`
`grid=4x2 spd=-1` · rig also `rld=+6` (reload %), armoured rigs `tier dur mat cov` like a vest (about every fourth; heavier and dearer, worn instead of a vest) ·
backpack also `load=-10` (contents weigh 10 % less). The item must take fewer cells than it holds, about half.
CR by cells — rig 4: 800, 6: 2,000, 8: 5,200, 10: 8,600, 12: 12,000, 15: 20,000, 18: 28,000, 24: 71,000; pack 6: 600, 9: 1,600, 12: 2,600, 16: 4,500, 20: 7,300,
25: 11,000, 30: 18,000, 35: 30,000, 42: 56,000, 48: 89,000. Same size, other strengths (weight, speed, reload, footprint).

### med — the body has seven parts (頭 胸 腹 両腕 両脚)
`t=2` seconds · `n=1` uses · `hp=35` healing per use, goes to the worst parts · `bl=1` stops light bleeding, `bl=2` also heavy · `fr=1` sets a fracture ·
`sg=40` surgery: brings a destroyed part back with 40 % · `pk=90` painkiller for so many seconds · `st=1` fills the stamina · `w=` `e=` water and energy (−40…+60) ·
`b=stam:30:120,aim:8:60` effects `id:value:seconds`, `a=…` after-effects that start when the effects end (negative values).
Effect ids: `stam` stamina recovery %, `run` speed %, `aim` accuracy %, `carry` kg, `reg` healing in HP a minute, `res` less damage %, `hear` `sight` %, `nv` sight at night %, `fog` tide protection %,
`search` faster searching %, `quiet` quieter steps %, `thirst` `hunger` % slower, `med` faster treatment %, `swap` faster drawing %, `toss` farther throws %, `blast` less harm from explosions %, `clot` less and slower bleeding %. Stimulants are strong, short and have an after-effect. **Only invented drugs or plain
medical words** (止血帯, 鎮痛剤, 生理食塩水 …), never narcotics.
Anchors: plain bandage 400 CR (t 2, bl 1), tourniquet 1,200 (heavy), first-aid kit 2,400 (hp 35 ×3), surgery set 7,800, injector 4,400 (others from 1,500).

### food — `w e t` (+ `drink=1` for drinks)
`w=30` water, `e=40` energy, of 100 each; may be negative (salty food makes thirsty, coffee costs water). `hp`, `st=1`, `b=`, `a=` as above, small. 160–9,500 CR.

### throw — `kind rad fuse thr` + `dmg pen dur`
`kind=frag|smoke|flash|fire|decoy|gas|flare rad=4 (tiles) fuse=3 (s) thr=11 (tiles) dmg=110 pen=25 dur=12 (s)`. 480–15,800 CR.
The `rad` of a decoy is its loudness: 8 is heard as far as a rifle shot, 5.5 to 12 are in use (`decoyReach` in `js/raid/throw.js`; the card says the metres).

### tool
`fix=armor|gun amt=30 loss=6 n=3` gives back 30 % of the full durability per use and lowers the maximum by 6 % of what came back, plus 2.4–12 % of it for the material (`mendWith` in `js/game/care.js`) · `pick=1 t=4 noi=40 n=5` opens a locked container in 4 s, heard
40 % as far as breaking it open (without a tool: 9 s, 100 %).

### key — `lock=port_01 n=10`
The crossing pass above is separate. One key per site of `js/data/locks.js` (36 per map; place and container are the last two values of each row). The name says the place 「第二倉庫 三番棚の鍵」, the description helps to
find it. `n` = number of uses 4–40. CR: tier 1 1,200–5,000 · tier 2 4,000–14,000 · tier 3 12,000–45,000, safes and weapon cases dearer.

### goods — type `valuable` (somebody pays for it) or `junk` (scrap and consumables, r1–2, mostly below 1,500)
`cat=` one of elec 電子部品 · tool 工具 · hard 金物 · ind 産業部品 · chem 薬品・燃料 · build 建材 · house 日用品 · cloth 衣類・布 · office 事務用品 · medsup 医療器材 ·
jewel 宝飾 · art 美術・骨董 · doc 文書・情報 · coll 収集品 · toy 玩具・遊戯 · sport 運動用品 · souv 土産 · sea 船具・漁具 · book 手引き書.
`teach=<skill>:<points>:<up to this level>` belongs to a handbook: what reading it is worth. Read in the port (「読む」, SYSTEMS.md §21.3) it gives the points and is used up. Books are found, never bought (no trader and no barter row hands one out).
`map=port|refinery|shipyard|cape` only found there (about every tenth). Sizes: two thirds 1x1, a quarter 2 cells, the rest up to 3x3.
Traders take goods in exchange, the hideout and the collection need them, so every item should be a thing of its own, not a recolour with another adjective.

### rare — rarity 6 「幻」
Things people tell stories about. One drawing each, more detailed than usual and with a soft `R.glow`. 90,000–1,200,000 CR.

## 3. Drawings

`js/render/iconkit.js` is the kit (read its header, `Shape`, `Rec`, the helpers at the end); `js/render/icons.js` shows the style with 59 examples.

```js
import { D, P, C, OUTLINE, shade, tintOr, screw, glint, label, mark, word } from './iconkit.js';
D.fd_can = { w: 78, h: 96, v: 3, draw(R, W, H, o) { … } };
```

- A new module is registered in three places: `js/data/items.js` (its rows), `js/render/plates.js` (its drawings) and `MODULES` in `tools/catlint.mjs` (which complains about a file it does not know).
- One module, own prefix (table above). Never edit another module, `icons.js` or `iconkit.js`. A form serves about 4–10 items through `o.v`, `o.tint`, `o.tint2`, `o.mark`;
  give each tint a sensible default. `R.lod` (icon height in px) lets you drop detail when small; the grid shows 38 px a cell.
- Light from the top left. Muted, slightly worn colours like the materials `C`; no pure white, no neon. A clear silhouette first, then two or three telling details. No outlines of
  your own, the kit makes them. Long things lie, muzzle to the right.
- Cost: 8–70 paint calls for items of one or two cells, up to 130 for larger ones (`part` ≈ 4, `tube` ≈ 4, `line`/`fill` 1).

## 4. Check

```
node tools/catlint.mjs guns                                       # every rule above, also against the other modules
node tools/catsheet.mjs guns $S/sheet.png --only=gun_ --port=94xx # look at it (own port for every run)
```
Both must be clean; look at every drawing at least once in the sheet. `node tools/stockcheck.mjs <module> --rows` compares every new thing of 渡りの支度 with its
relatives (too much alike, beaten by a cheaper one, off in price) while there are only numbers, before a name is written; `node tools/dexpage.mjs` makes the next page of the 図鑑. The font check comes later, for all modules together.

### Checking the chapter in game

The [weapons screen](qa/dex-weapons.webp) is an example of `記録 → 図鑑 → 潮の記憶`. The chapter view
uses `TIDE` membership. The 1,500 entries keep their ordinary inventory types. Regions use the explicit
`map` field. Include a description and reading for new entries and check the combinations of rarity, region
and discovery in `tests/release.test.mjs`. The [48 highest-rarity designs](qa/tide-rare.webp) include spoilers.
