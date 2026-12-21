# Top-down extraction shooters: how they create Tarkov-style tension (research as of 2026-12-21)

## 1. Games looked at
- **Escape from Duckov**
  - Made by Team Soda (an internal bilibili studio, Unity, 3 developers growing to 5). Released 16 Oct 2025 on Windows and macOS, $17.99. Single-player PvE [1][2].
  - Sales: 1M by 22 Oct and 3M by 8 Nov 2025, with a peak of 300k+ concurrent Steam players [2]. 3.8M by Jan 2026. An island expansion followed in Jun 2026 [3].
  - Reception: Metacritic 77, OpenCritic 67% recommend [2]. Steam 93% positive of 10,878 English reviews [1].
  - There is no official mobile or console version, and it launched without controller support [4]. An unofficial fan-made Android version was reported in China (unconfirmed) [5].
- **ZERO Sievert**
  - CABO Studio, published by Modern Wolf. Early Access 15 Nov 2022, 1.0 on 23 Oct 2024, $19.99.
  - 600k+ copies sold, Metacritic 81, Steam 86% positive of 8,369 [6]. Shacknews gave it 9/10 [7].
  - Pixel art, procedural maps across 6 biomes, two factions with reputation [6].
- **No Such Place**
  - ChillyRoom (publisher of Soul Knight) with Crit Team. Steam Early Access 13/14 Oct 2026, $17.99.
  - Solo or 4-player co-op, raids with a time limit, an upgradable Safe House [8][9].
  - Steam "Mixed" 64% of 751 reviews (recent 84%). Early Access ships 3 maps with unfinished side missions [8]. Players list a poor UI and too little content [10].
- **Atomic Exile**: a top-down desert extraction game, Early Access 16 Jun 2025 [11].
- **Bullet Echo** (ZeptoLab, mobile, not an extraction game) is a useful mobile reference: "vision is limited by the beam of a flashlight, but you can hear enemies' steps and shots" [12].

## 2. How each system is handled

**Vision and line of sight**
- **Duckov:** you see a fan-shaped area in front of you. Outside it nothing is shown, so you rely on sound (community wiki) [13]. A Perception stat sets the size of the cone [14].
- **ZERO Sievert:** a "limited cone of vision" [15]. Sight lines work both ways: "if you can't see it, it can't see you" (official manual) [16].

**Sound**
- **Duckov** (community guide, no numbers published) [17]:
  - Every gun has a "Sound Range", which is the radius in which shots alert enemies. Suppressors cut it.
  - Sprinting, carrying too much weight and walking with the weapon drawn all make you louder. Some totems (wearable charms) shrink footstep noise.
  - Enemies react more to what they hear than to what they see.
- **ZERO Sievert** uses in-world audio cues: Geiger-counter clicks [18], a plane sound that announces a supply drop, and crows that signal nearby corpses [16].
- **Showing sound on screen:** Fortnite's accessibility setting "Visualize Sound Effects" shows on-screen icons pointing to where sounds come from [19].

**Enemy AI**
- **Duckov:** enemies take cover, throw grenades in corridors, flank, react to noise and movement, and different factions fight each other [20].
- **ZERO Sievert:** enemy types have simple, readable rules: wolves hunt in packs, "you cannot outrun a blink", three or more ghouls means death [16]. The AI is criticised as "inhuman accuracy" and overtuned [7], and before 1.0 as "aimbot machines" that spot you through bushes [21].
- **A proven pattern** (an analysis of The Last of Us AI) [22]:
  - Central and side vision fill a detection meter at different speeds.
  - After losing sight, enemies search the player's last known position.
  - Detection is shared between enemies.

**Looting and inventory**
- **Duckov:**
  - Items in containers appear only after a magnifying-glass search delay; a popular mod removes it [23].
  - Inventory is slot-based with 22 slots by default. Pouches, bags and armour add slots, and bags also raise the weight limit [14].
  - Being overweight slows you down [20].
- **ZERO Sievert:** has a weight limit. Overweight means no sprinting, and heavy overload means you cannot move. Neglected needs lower the maximum weight [24]. Whether it uses a shaped (Tetris-style) grid is unconfirmed.

**Health and status effects**
- **Duckov:** Energy and Hydration meters, and bleeding that bandages cure [2]. An early quest teaches bleeding control [25].
- **ZERO Sievert:** Fatigue, Hunger, Thirst and Radiation, each with 5 colour-coded levels that give bonuses or penalties [16]. High radiation causes random bleeding [24].
- **Fractures:** unconfirmed in both games.

**Raid clock and extraction**
- **Duckov:**
  - I found no hard raid timer (unconfirmed). There is a day-to-night clock, and a purple storm announced by a countdown [26] that kills you in seconds early in the game; players sleep through it in the base [14].
  - The first map, Ground Zero, has 3 exits: a marked camp, walking back to the bunker, and a secret entrance unlocked by repairing a bridge [26][27]. PC Gamer notes that "turning tail is a valid option" [27].
  - You must stand in the exit zone while a countdown runs; leaving the zone resets it [26].
- **ZERO Sievert:**
  - No raid time limit, and the world clock keeps running [24].
  - Exits are green circles on the map with a countdown, then you are teleported to base; strong enemies wait near exits [28].
  - The manual advises checking the exits first and "Don't be greedy" [16].
- **No Such Place:** you must reach an exit before the time limit runs out [8].
- **For comparison:** Tarkov's Icebreaker raid timer was raised from 30 to 50 minutes [29].

**Death penalty and safe storage**
- **Duckov:**
  - Your gear stays where you died and you get one chance to recover it; die again first and it is gone [14].
  - The dog's bag (2–3 slots, no weight limit) is never lost [14].
  - You can restore from the last 10 autosaves [14].
  - The melee weapon slot is reportedly kept (community) [26]. On Extreme difficulty, lost gear is gone for good (community) [30].
- **ZERO Sievert:**
  - On Rookie and Survivor you keep the gear you brought in and lose only what you looted. On Hunter you lose everything [24].
  - Custom rules let you choose which item types are lost, turn on permadeath, and set trade values (sell multiplier, trader money) (patch 0.29, from a SteamDB search snippet) [31].

**Base, economy and quests**
- **Duckov:**
  - A build station unlocks base modules: armory, kitchen, medical, gym and research [20][14].
  - A guide character, Jeff, gives quests, and more characters move in as the bunker grows [2].
  - Quests unlock buildings and shops. Harder maps need an entry pass that is used up on each entry (community) [32].
- **ZERO Sievert:**
  - The bunker has a bed (for fatigue), stash expansions, and a craft bench for meds, cooking, repairs and ammo.
  - Traders: the Barman gives quests and supplies; the Doctor heals and repairs armour [16].

**Difficulty and new-player onboarding**
- **Duckov:**
  - Scavenge: enemies deal 40% less damage and have 40% less health.
  - Balanced (enemies at 80% damage and 80% health) is described as the intended challenge.
  - Survival: enemies at 100% and quicker to react. Extreme: enemies deal 150% damage.
  - There is also a Custom mode [30][33].
  - You start as an "Average Duck" with one gun [1].
- **ZERO Sievert:** difficulty presets cannot be changed within a save, which Shacknews criticised [7]. The 1.0 tutorial "takes you (loosely) by the hand" [6].

## 3. What reviews praise and criticise
- **Praised:**
  - Duckov: the feeling of growing stronger, quality-of-life features, and PvE with no griefing [34].
  - ZERO Sievert: procedural maps, the balance of risk and reward, weapon customisation, and difficulty options [7].
- **Criticised:**
  - Duckov: running the same routes again and again (grind) [35], a dull endgame and no co-op [20], and research timers that take several real minutes [4].
  - ZERO Sievert: overtuned AI, floaty aiming, and stingy experience rewards [7].

## 4. Mechanics to adopt for a top-down mobile alpha
These are my proposals; the numbers are starting points for tuning. 1 tile ≈ 1 m.

1. **Vision**
   - 100° cone, about 10 tiles long (roughly half a landscape screen).
   - A 2-tile all-around "proximity sense" so you aren't blindsided at close range.
   - Outside the cone, dim the ground by about 65% and hide enemies and loot.
   - Walls block sight both ways, as in ZERO Sievert. Bushes block sight but not bullets.
   - At night, range drops to 6 tiles. A flashlight gives 60° and 12 tiles but makes you visible from 20 tiles.
2. **Enemy perception**
   - Enemy cone 90°, 10 tiles by day and 6 at night.
   - A detection meter fills in 0.4 s when you are close and central, up to 2 s at the edge or far away. Side vision fills at one third the rate; crouching halves it.
   - Show "?" (suspicious) and "!" (spotted) icons.
   - At least 0.5 s before an enemy's first shot, with spread that tightens over 1 s. This avoids ZERO Sievert's "aimbot" complaint.
3. **Noise radii (tiles)**
   - Walk 3, sprint 8, reload 3, searching a container 4, door 5, gunshot 30, suppressed shot 10.
   - Enemies investigate where the noise came from, not the player's live position.
   - Show every sound outside the cone as a colour-coded ping at the screen edge (white for steps, red for shots, yellow for loot). Turn it on by default.
4. **Enemy behaviour stages**
   - Patrol → Suspicious → Investigate → Combat → Search → Return to patrol.
   - In combat: take cover within 4 tiles. A second enemy flanks on a 60–90° arc. Throw a grenade if the player stays behind cover for more than 4 s.
   - Search: sweep the last known position for 12 s.
   - Alerts spread to enemies within 10 tiles.
5. **Container search**
   - Items reveal one by one: 0.5 s common, 1.0 s uncommon, 1.5 s rare, at most 6 s per container.
   - Moving cancels the search, and you cannot aim while searching.
6. **Inventory**
   - Slots, not a Tetris grid: 12 slots, plus 4 or 8 more from bags.
   - 3 safe slots kept on death (like Duckov's dog).
   - Weight: above 25 kg move 15% slower, above 35 kg no sprint, 45 kg maximum.
7. **Health**
   - 100 HP.
   - Light bleed −1 HP/s, fixed by a bandage (3 s). Heavy bleed −2.5 HP/s, fixed by a tourniquet (4 s).
   - Fracture: 30% slower and no sprint, fixed by a splint (5 s).
   - You can heal while walking at half speed. Leave out hunger and thirst for the alpha.
8. **Raid length**: a 10-minute timer with a warning at 2:00. When it runs out, a storm deals 5 HP/s rather than killing you instantly. Aim for a median raid of 6–8 minutes.
9. **Exits** (per map, all shown when you spawn)
   - One always-open exit back the way you came.
   - One always-open far exit, guarded by enemies.
   - One conditional exit that needs a key, a switch or a fee.
   - Stand still for 8 s to extract; leaving the zone resets the countdown.
10. **Death**
    - Lose everything except the safe slots and the melee weapon. Your corpse stays for one more raid so you can recover it.
    - Difficulty presets:
      - Rookie: keep the gear you brought in.
      - Standard.
      - Hardcore: no corpse recovery.
    - An enemy-damage setting of 60, 80, 100 or 150%.
11. **Hideout**: 4 modules (Stash, Workbench, Medbay, Gym), each with 3 levels. Builds are instant and paid in loot plus cash; no real-time waits.
12. **Traders and quests**
    - 2 traders that buy items at 40–50% of their selling price.
    - About 10 starter quests that unlock trader stock: the first teaches bleeding, the second sends you through the conditional exit.
13. **Avoiding repetition**: semi-random layouts built around fixed landmarks (ZERO Sievert's approach [16]), random supply drops announced by sound, and night or rain variants.
14. **Onboarding**: a first tutorial raid on a small map where nothing can be lost, a single pistol to start, and loading-screen tips: "check the exits first", "don't be greedy".

## Sources
[1] https://store.steampowered.com/app/3167020/ [2] https://en.wikipedia.org/wiki/Escape_from_Duckov [3] https://intheindie.com/articles/escape-from-duckov-3-8-million [4] https://steamdeckhq.com/ja/game-reviews/escape-from-duckov/ [5] https://vgtimes.com/games/escape-from-duckov/news/ [6] https://store.steampowered.com/app/1782120/ [7] https://shacknews.com/article/141916/zero-sievert-review-score [8] https://store.steampowered.com/app/3299050/No_Such_Place/ [9] https://www.gamespress.com/Top-Down-PvE-Extraction-Shooter-No-Such-Place-Launches-in-Early-Access [10] https://player.gg/explore/games/345447-no-such-place [11] https://steamdb.info/app/2956440 [12] https://apps.apple.com/app/id1500726361 [13] https://dic.pixiv.net/a/Escape_From_Duckov [14] https://kotaku.com/escape-from-duckov-guide-tips-weapon-mods-storm-2000639589 [15] https://www.pcgamesn.com/zero-sievert/full-launch-early-access [16] https://store.steampowered.com/manual/1782120 [17] https://boostroom.com/blog/stealth-vs-loud-when-to-sneak-and-when-to-go-full-quackers [18] https://www.pcgamer.com/this-top-down-shooter-is-like-stalker-as-a-roguelike/ [19] https://www.epicgames.com/help/en-US/fortnite-battle-royale-c-202300000001636/gameplay-c-202300000001721/are-there-any-accessibility-settings-for-fortnite-a202300000015585 [20] https://gamespace.com/reviews/escape-from-duckov-pc-review [21] https://itemlevel.net/zero-sievert-review-is-it-the-best-2d-scavenger-survival-game/ [22] https://www.gcores.com/articles/211309 [23] https://www.nexusmods.com/escapefromduckov/mods/14 [24] https://slythergames.com/?p=15082 [25] https://nerdschalk.com/the-importance-of-bleeding-control-walkthrough-escape-from-duckov/ [26] https://boostroom.com/blog/how-extraction-works-in-escape-from-duckov-timers-risk-and-loot-safety [27] https://www.pcgamer.com/games/action/escape-from-duckov-extraction-points [28] https://www.gamepressure.com/newsroom/zero-sievert-how-to-extract-and-split-stack/zd4cb4 [29] https://insider-gaming.com/tarkov-icebreaker-raid-timer-increased-community/ [30] https://xboxplay.games/escape-from-duckov/all-difficulty-settings-in-escape-from-duckov-68076 [31] https://steamdb.info/patchnotes/10573452 [32] https://www.taptap.cn/moment/793592757233913308 [33] https://www.gamespark.jp/article/2025/10/16/158459.html [34] https://opencritic.com/game/19417/view/reviews [35] https://www.destructoid.com/reviews/escape-from-duckov-review/