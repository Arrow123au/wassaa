# Design brief: original mobile-browser extraction shooter (alpha)
Status 2026-12-21. Target: HTML5 Canvas 2D, landscape phone, touch, solo PvE. **[v]** = re-verified by web search today; *unconf.* = not confirmed; other claims as cited by the research team.

## 1. Market & trend findings (2025–2026)
**Mobile: big studios ship extraction as a mode inside first/third-person shooters**
- Arena Breakout (Tencent): iOS/Android, global 14 Jul 2023; 80M *registered* users in ~6 weeks (trackers saw ~21–22M downloads) [v] https://www.pocketgamer.biz/arena-breakout-surpasses-80-million-registered-users/
- Delta Force mobile ("Operations" mode): global 21–22 Apr 2025 after 25M pre-registrations [v] https://www.gamespress.com/Delta-Force-Mobile-Version-and-New-Season-Eclipse-Vigil-Deploys-New-Pr
- CoD: Mobile "DMZ: Recon" launched 11 Dec 2025 [v] https://www.callofduty.com/uk/en/blog/2025/11/call-of-duty-mobile-season-11-6th-anniversary-dmz-recon-street-fighter-battle-pass
- Tomb Busters (Giant): co-op horror extraction; Western launch 27 May 2026 (PC/iOS/Android) after a claimed 200M downloads in China [v] https://www.gamespress.com/Hit-Horror-Extraction-Tomb-Busters-Launches-in-the-West-Today-Followin
- Krafton's Abyss of Dungeons (ex-Dark and Darker Mobile) shut down 20 Jan 2026 [v] https://abyssofdungeons.krafton.com/es/news/9450

**Mobile: smaller teams converge on top-down, twin sticks, short runs**
- Escape from Duckov's team built a mobile version for ~6 months, then focused on PC because the platforms differ in "gameplay, control schemes, and play patterns"; mobile not ruled out [v] https://www.invenglobal.com/articles/23678/the-duck-syndrome-created-by-a-five-person-dev-team-escape-from-duckov
- Battlestate is making a separate top-down Tarkov-universe extraction game for mobile, reveal expected 2027 [v]; playable builds reportedly exist (unconf.) https://insider-gaming.com/tarkov-new-mobile-game-top-down-extraction-shooter/
- MISFITZ (Antihero): two sticks + auto-aim, runs "2.5 to 7 minutes by design", ~3 s from death to next drop, bought items protected; softer loss would make it "a deathmatch with extra steps" [v] https://antiherostudios.com/blog/how-misfitz-reinvents-extraction . Beta from 8 Dec 2026 (secondary reports only) https://www.pocketgamer.com/misfitz/available-for-pre-registration/

**PC/console: the hits lowered the stress**
- Escape from Duckov: single-player top-down PvE, PC/Mac, 16 Oct 2025; 3M sold in under a month (developer figure) [v] https://en.wikipedia.org/wiki/Escape_from_Duckov ; PvE chosen for "achievement and satisfaction rather than frustration" https://www.invenglobal.com/articles/23678/the-duck-syndrome-created-by-a-five-person-dev-team-escape-from-duckov
- ARC Raiders: PC/PS5/Xbox, 30 Oct 2025; 14M sold by Feb 2026 [v] https://www.videogameschronicle.com/news/1-million-concurrents-14-million-sales-nexon-shares-figures-behind-arc-raiders-huge-launch/ , 17M+ per Nexon's 10 Nov 2026 report [v] https://beebom.com/arc-raiders-17-million-sales/ . Free loadouts and safe pockets cushion loss https://gamerant.com/arc-raiders-prevent-item-loss-on-death-safe-pockets/ ; ~30% play PvE only https://gamerant.com/arc-raiders-pvp-pve-player-percentage/
- Escape from Tarkov 1.0: Steam debut 15 Nov 2025, 1M+ sold in about a month [v] https://gamingbolt.com/escape-from-tarkov-has-sold-over-1-million-copies-since-version-1-0s-launch ; optional seasonal characters instead of forced wipes from Aug 2026 [v] https://allthings.how/escape-from-tarkov-1-1-0-0-what-the-kord-breach-season-changes/
- Marathon (Bungie): 5 Mar 2026; Sony booked a $765M impairment on Bungie in May 2026 [v] https://www.gamesradar.com/games/fps/sony-reports-usd765-million-impairment-loss-on-marathon-and-destiny-2-studio-bungie-for-the-last-financial-year-after-paying-usd3-6-billion-for-it-in-2022/ ; Bungie later called it "overly difficult" and added PvE https://www.gosugamers.net/entertainment/news/79253-marathon-is-getting-a-major-reset-as-bungie-admits-its-extraction-shooter-was-too-niche

**Also:** monetisation seen as pay-to-win draws heavy criticism https://pcgamer.com/games/fps/arena-breakout-infinite-is-a-lightweight-tarkov-clone-thats-fun-to-play-but-has-some-awful-monetisation ; top-quartile mobile sessions average ~5.2 min https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game ; many play muted (>91% in one survey, year unconf.) https://blog.tapresearch.com/how-sound-preferences-impact-player-engagement

## 2. Core pillars to preserve
1. **Stakes**: gear can be lost; staying longer is greed vs. leaving.
2. **Scarce information**: limited sight, sound as radar, no enemy HP bars.
3. **Meaningful loot**: searches, rarity colours, value per cell.
4. **Extraction as climax**: exits with different risks, a countdown.
5. **Persistent progress**: the reason to risk anything.
6. **Cushioned loss**: secure slot, free kit, instant restart.
7. **Fair, readable AI**: bots are slammed both as weak and as "aimbots".

## 3. Alpha design
Scale: 1 tile = 1 m = viewport height ÷ 12.2 (32 CSS px at 390 px); camera leads 3.5 m toward the aim so 9 m of sight fits on screen.

### MUST
| System | Spec |
|---|---|
| Map | solo PvE; one handmade 100×75 m map |
| Movement (noise radius) | sneak 1.75 m/s (1 m), walk 3.5 (3 m), sprint 5.5 (8 m; 6 s stamina); aiming ×0.7 |
| Raid | 8:00 timer, warning at 2:00 left; median 5–7 min; nearest exit 60–90 s away; at 0:00 the Fog deals 3 HP/s, +1 every 10 s |
| Tutorial | 3-min no-loss raid: move, aim/fire, loot, heal, extract; skippable |
| Player sight | 100° cone, 9 m, plus 2 m all-round sense; outside it ground dims 65%, enemies/loot hidden; walls block both ways; bushes block sight, not bullets |
| AI sight | 90°, 9 m (never beyond player sight); detection 0.4 s (close, central) to 2.0 s (edge/far); periphery 1/3 rate; sneaking halves it; "?" then "!"; first shot ≥0.5 s after "!", spread tightens over 1 s |
| AI hearing (m) | walk 3, sprint 8, reload 3, searching 4, door 5, shot 30, suppressed 10; investigates the noise origin; alerts spread 10 m |
| AI states | Patrol → Suspicious → Investigate → Combat (cover ≤4 m, a flanker at 60–90°) → Search last known position 12 s → Return |
| Roster | Scrounger (pistol/melee, 60 HP), Sentry (rifle, 100 HP, light armour), Rival pair (AI looters that extract with good loot) |
| Looting | per-item reveal: common 0.5 s, uncommon 1.0, rare 1.5; cap 4 s/container; moving pauses it |
| Inventory | equip 2 weapons + armour; grid, no nesting: pockets 4×1, backpack 5×4; items 1×1/1×2/2×2; auto-place/rotate; 5 rarity colours; value per cell |
| Health | 100 HP, no body parts. Per hit: 20% light bleed −1 HP/s (bandage 3 s), 8% heavy bleed −2.5 HP/s (tourniquet 4 s); medkit +40 HP over 4 s; heal while walking at ×0.5. Armour T1–T3: −20/35/50% damage, halves bleed chance, wears down |
| Weapons | pistol, SMG, shotgun, semi-auto rifle (invented names); reload 2–3 s; ammo is loot |
| Extraction | 3 exits shown from spawn: Near (open, poor loot), Far (open, guarded), Conditional (key, powered switch or 400 cr fee); hold zone 7 s, leaving resets |
| Death | lose all carried gear except the secure slot; recap; "Run again" within 3 s |
| Secure slot (pouch) | 1×2 cells (original in-game name, see §6) |
| Free kit | always: pistol, 2 mags, bandage, no armour |
| Economy | credits; start 1,500; stash 10×8; one trader sells kits (basic ~600, mid ~1,800), buys loot at 45% of list; tier sell values ~40/150/400/1,200/3,000 cr; a good run ≈1.5–3× basic kit |
| Save | versioned JSON profile |

### SHOULD
- Difficulty: Rookie keeps brought-in gear; Standard leaves your body for one recovery raid; Hardcore loses all. Enemy damage 60–150%.
- Second trader; ~8 starter quests (first teaches bleeding, second uses the Conditional exit).
- Base: 4 modules × 3 levels, instant builds.
- Fractures (−30% speed, splint 5 s); grenades, smoke, suppressors; 2×2 secure slot; weight limits (25/35/45 kg).
- Sound-announced supply drops; night variant (6 m sight; flashlight 60°/12 m, visible from 20 m); late-entry runs.

### LATER
More maps, semi-random layouts, a boss, ammo types; optional seasonal characters (never forced wipes); PvP only with a server-authoritative backend and anti-cheat; cosmetic-only monetisation; music via the user's Suno access and key art via Canva (embedded as data:/blob:).

## 4. Mobile controls & HUD
Reference 844×390 CSS px, safe insets L/R 47, B 21; offsets (x, y) from the named safe-area corner.

**Sticks**
- Move (left thumb): floating in left 45% × bottom 75%; base Ø128, knob Ø56; ghost home (+140, −95) bottom-left; radial dead zone 10%; deflection <45% sneak, 45–85% walk, >85% for 250 ms sprint; base follows the thumb past 1.2× radius.
- Aim/fire (right thumb): floating in right 45% × bottom 65%; base Ø128; ghost home (−140, −95) bottom-right; dead zone 12%. Drag aims (laser); past 70% radius fires at weapon cadence; release stops (aim held 200 ms); a tap (<180 ms, <10 px) snaps to the best target and fires once. Settings: release-to-fire, auto-fire (assist, default off), fixed sticks, left-hand mirror, size/opacity.

**Buttons** (hit-tested before stick spawn; hit area +8 px; gaps ≥8 px; press glow)

| Control | Size | Offset |
|---|---|---|
| Interact (Loot/Open/Extract; hold ring) | Ø76 | (−150, −235) bottom-right |
| Reload | Ø64 | (−44, −200) bottom-right |
| Heal (best med) | Ø64 | (−260, −45) bottom-right |
| Throwable (SHOULD) | Ø56 | (−44, −270) bottom-right |
| Sneak toggle | Ø56 | (+44, −220) bottom-left |
| Weapon card (ammo ≥17 px; tap swaps) | 150×44 | bottom-centre |

**HUD**: top-left Pause Ø44, HP bar 160×12, stamina 160×6, status icons 24 px; top-centre compass 280×28, raid timer, distance to nearest open exit; top-right Backpack and Map Ø56. Middle 40% × 50% stays empty. Key text ≥17 px, nothing <11 px. Edge arrow to the chosen exit; red damage-direction wedges.

**Aim assist** (PvE only): default 50%; targets in sight and range within ±15°; score = 0.5·angle + 0.3·distance + 0.2·low HP (+0.2 current target); correction ≤4°/frame; 40% rotation slowdown over targets; laser turns red when locked.

**Sound direction** (on by default): a 70 px ring around the player shows 24° arcs toward sounds outside the cone or behind walls (opacity = loudness, 1.2 s fade); the compass repeats them as waves: white steps, red shots, amber doors/containers, with distinct shapes for colour-blind players. Android haptics: 15 ms hit, 40 ms damage, [30,50,30] extract; iOS gets shake/flash/edge glow.

**Loot screen**: half-screen overlay (raid continues); 52 px cells; tap = info, double-tap = quick move, long-press 300 ms = drag; Take all / Take valuables / Sort.

## 5. Technical recommendations & pitfalls
- **Loop**: fixed 60 Hz simulation, accumulator, clamp 0.25 s, interpolated render; pause on `visibilitychange`. Expect 30 fps: Low Power Mode caps rAF at 30; Safari throttles cross-origin iframes until a tap.
- **DPR**: backing store = CSS size × min(DPR, 2); step 2 → 1.5 → 1 on measured CPU ms/frame, not frame interval.
- **Drawing**: map in pooled 512² CSS-px chunks (LRU ~9 near the camera); sprite atlas; integer coordinates; `alpha:false`; no per-frame allocation.
- **Fog of war**: visibility polygon by angle sweep over merged wall segments; darkness in a ¼–½-res buffer cut with `destination-out`, upscaled with smoothing. Never `ctx.filter` (disabled in iOS Safari https://caniuse.com/mdn-api_canvasrenderingcontext2d_filter ), `shadowBlur`, `destination-in`/`source-in` (slow in Safari).
- **iOS canvas memory** is capped (~384 MB on iOS 15; then `getContext` returns null): reuse canvases, shrink discarded ones to 1×1; no `contextlost`, so redraw caches on resume.
- **Input**: Pointer Events on the canvas, per `pointerId`, `setPointerCapture`, `pointercancel` = release; CSS `touch-action:none`, `-webkit-touch-callout:none`, `user-select:none` (and `-webkit-`), `overscroll-behavior:none`, fixed body; `{passive:false}` where `preventDefault` is used.
- **Orientation**: iOS Safari has no `screen.orientation.lock()` and iPhone no element fullscreen https://caniuse.com/mdn-api_screenorientation_lock : rotate overlay plus Add to Home Screen hint. Android: `requestFullscreen()` then `lock('landscape')` in the start tap (try/catch).
- **Viewport**: `viewport-fit=cover` + `env(safe-area-inset-*)`; size from `innerWidth/innerHeight` or `visualViewport` on resize and ~300 ms later; never `screen.*`.
- **Audio**: a "Tap to start" screen creates/resumes `AudioContext` in `pointerup`/`touchend`/`click`, not `pointerdown`; resume from iOS `interrupted`. The silent switch mutes Web Audio; optional toggle `navigator.audioSession.type='playback'` (feature-detect; pauses other apps). Synthesise SFX in code.
- **Storage**: versioned JSON in try/catch, in-memory fallback, export/import code, `navigator.storage.persist()`. Safari tabs purge script storage after 7 days of Safari use without interaction https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/
- **claude.ai artifact host** (per its runtime guide): sandboxed, CSP; no external fetches; media only `data:`/`blob:`; localStorage may throw; durable saves via the `db` capability (signed-in users); republishing reloads open copies.
- **Test**: iPhone (Safari tab, Home Screen, artifact, Low Power Mode) and a mid-range Android.

## 6. Originality guardrails
Invent every name, map, item, faction, logo, UI layout and sound; invented weapon designations, no real gun makers or brands. Generic words (raid, loot, extract, stash, trader) are fine. No "Escape from …" title, and no "Breakout", "Raiders", "Runner", "DMZ" or "Dark Zone". Avoid:
- **Escape from Tarkov**: Tarkov, Norvinsk, TerraGroup, USEC, BEAR, PMC (as faction), Scav / Scav run / Scav Karma, Rogues, Raiders, Cultists, Goons; Prapor, Therapist, Skier, Peacekeeper, Mechanic, Ragman, Jaeger, Fence, Ref, Lightkeeper; Alpha/Beta/Gamma/Epsilon/Kappa containers, "secure container"; Flea Market; Found in Raid; insurance returns; Hideout, Bitcoin farm, Scav case; LEDX, Physical Bitcoin, Roler, Golden Rooster, Tushonka, Salewa, Grizzly; Customs, Factory, Woods, Shoreline, Interchange, Reserve, The Lab, Lighthouse, Streets, Ground Zero (also Duckov's first map); Reshala, Killa, Tagilla, Shturman, Glukhar, Sanitar, Kaban, Kollontay, Zryachiy, Partisan; roubles; marked rooms; Unheard.
- **Arena Breakout**: Koen, Kamona, secure case, Covert Ops, Lockdown/Forbidden zones; Farm, Valley, Northridge, Armory, TV Station as map names.
- **Escape from Duckov**: Duckov, duck heroes, Jeff, a pet carrying safe storage, the purple storm, Average Duck, totems.
- **ARC Raiders**: ARC, Raider(s) as player class, Speranza, Topside, Rust Belt, Raider Hatch / Tokens, Safe Pocket, Free Loadout, Ceasefire, Expedition Project, Scrappy; Celeste, Shani, Lance, Apollo, Tian Wen; Dam Battlegrounds, Buried City, Spaceport, Blue Gate, Stella Montis; insect-named drone rosters (Wasp, Hornet, Tick, Snitch, Leaper, Bastion, Bombardier, Rocketeer, Queen, Matriarch); a meteor/orbital strike at timer end.
- **Others**: Delta Force (Operations, Safe Box, Tekniq Alloy, Zero Dam, Layali Grove, Space City, Brakkesh, Haavk, G.T.I.); Marathon (Runners, Rook, Tau Ceti IV, UESC); PUBG Metro Royale; MISFITZ (Golden Bolts, Relics); ZERO Sievert (Barman); S.T.A.L.K.E.R. (Stalker, the Zone).
- Styling: no post-Soviet milsim, cartoon ducks or retro-futurist killer robots.

## 7. Open risks
- Solo PvE lives or dies on AI quality.
- Pull-to-fire is unproven: playtest against release-to-fire and auto-fire.
- Small-screen fog readability; low-end fill rate; 30 fps in Low Power Mode.
- Saves: sandboxed storage may throw, `db` needs sign-in, Safari purges after 7 days; export code is the fallback.
- Loss tuning: too soft is "a deathmatch with extra steps", too harsh drives players off (Exfil's top complaint https://gamebrain.co/game/exfil-loot-extract ); one map invites grind, Duckov's main criticism.
- IP perception: Battlestate publicly called Arena Breakout: Infinite plagiarism in Apr 2024; MoreFun denied it and no ruling was found [v] https://www.pcgamesn.com/arena-breakout-infinite/tarkov-plagiarism-claim . Clear our title for trademarks before release.