# Touch UX for a landscape top-down extraction shooter: research as of 2026-12-21

## 1. What shipped games and platform guides do
- **Brawl Stars** (Supercell): a tap attacks instantly. Swipe-and-release fires an aimed attack, and a range line or cone shows while you hold [1]. The 2026 release notes still say "tapping … aims at the closest Brawler" [2]. The joystick can be set to Locked (fixed) or Unlocked (spawns under the thumb) [3].
- **Archero** (Habby, 2019): one stick. "When you let go, you start attacking instantly", so the player either moves or shoots [4].
- **Bullet Echo** (ZeptoLab, 2020, top-down): there is no fire button. The gun fires automatically when your flashlight cone covers an enemy [5].
- **CoD Mobile** (Oct 2019): Simple mode auto-fires; Advanced mode has a fire button. A "Fixed R-Fire Button" toggle exists because by default the fire button moves with the thumb, which lets you aim while firing. A HUD editor allows drag, resize and opacity changes [6]. A reviewer calls auto-fire "giving your position away… a strict disadvantage" [7].
- **Arena Breakout** (MoreFun/Tencent, iOS/Android, Jul 2023) [8]: has 2-, 3- and 4-finger presets. The 3-finger preset puts fire in the top-left corner for the left index finger [9]. **Delta Force mobile** (Team Jade, 21 Apr 2025): its extraction mode is called "Operations" [10].
- **PUBG Mobile**: at full speed a sprint icon appears, and releasing the thumb on it locks sprint. An "eye" button gives free look [11].
- **Microsoft touch guide** (based on 200+ Xbox Cloud games) [12]:
  - Comfortable zones are arcs that radiate from where the hands grip the phone.
  - The left wheel is for movement. Actions held while moving, such as crouch or sprint, are built into the stick.
  - The inner right wheel holds the most frequent action. Secondary actions go just above and outside it; tertiary actions go directly below.
  - Upper-left is for system buttons. The top row is for map, inventory and menu. Bottom-centre is the hardest area to reach.
  - Sample layouts use a radial dead zone of 0.05. A `pullAction` button aims while pressed and fires when you pull outward.
  - 20% of Xbox Cloud players use touch only, and titles with touch controls get about twice the playtime.
- **Apple** (WWDC24 [13], a 2025 session [14], WWDC26 [15]):
  - Hide sticks when they are not pressed, and give each stick a whole half of the screen as its input area.
  - Build sprint into the stick. The sample uses magnitude above 0.8 for 1.3× speed.
  - "Combine the aim and release into a single action button."
  - For overhead games, "consider letting a player tap to move."
  - Keep the centre of the screen empty. Put frequent actions near the thumbs and menus along the top.
  - Remove actions that are not available. Show the pickup button "right next to the item", and auto-dismiss contextual choices after 3 s.
  - Every control needs a press state; a glow that extends past the button stays visible under the thumb. Add "subtle haptics on touch down and touch up."

## 2. Sticks
- Floating sticks have been the recommended choice since 2010–11 [16][17]:
  - Centre the stick where the thumb first lands, and don't snap the character when the thumb touches down again.
  - Keep firing for about 200 ms after the thumb lifts.
  - Vertical Slice calls the floating ("dynamic") stick "desirable from a usability standpoint."
  - Some competitive players still prefer a fixed stick [3].
- Use a radial dead zone and never snap the aim; turn it smoothly toward the input, about 12° per frame at 60 fps. Use an auto-aim cone of about 30°, slow aim rotation over enemies, change the laser colour when assist is active, and let players turn assist off [18].

## 3. Fire models
| Model | Strength | Weakness | Seen in |
|---|---|---|---|
| Drag to aim, release to fire | Precise; Apple recommends it for aimed actions | Poor for full-auto weapons | Brawl Stars [1][15] |
| Fire when pushed past an outer ring | One thumb both aims and holds fire | Accidental shots | MS `pullAction` [12] |
| Separate fire button | Familiar from FPS games | Twin-stick play needs a third finger | CoD, Arena Breakout [6][9] |
| Auto-fire | One thumb, accessible | Reveals your position; players can't hold fire | CoD Simple, Bullet Echo [5][7] |

## 4. Aim assist
- War Robots (Dec 2024) scores each target on crosshair offset, distance, HP, cover or line of sight, and shots already fired, plus a "sticky" factor that keeps the current target. It shipped as an opt-in setting: 18% of players turned it on, and 80% of those kept it [19].
- A cone that widens with range works better than a circle, with a 0–100% strength slider [20].
- Apex Mobile scales assist by weapon range [21].

## 5. Sizes and layout
- **Apple:** 44×44 pt by default and 28 pt for minor UI. Text should be 17 pt or larger and never below 11 pt [13].
- **Google:** at least 48×48 dp (about 9 mm), with 8 dp gaps [22].
- **Fortnite mobile guidance:** no more than 5–6 active controls. Maps and timers go top-centre. Text under 18 pt "reads poorly" [23].
- An adult thumb is about 25 mm wide [24].
- **Web:** use `viewport-fit=cover` plus `env(safe-area-inset-*)` [25]. The Dynamic Island and home indicator can overlap controls [13].

## 6. Showing sound without headphones
- **Delta Force mobile:** waves under the compass, red for gunfire and white for footsteps, with wave size showing distance [26].
- **Arena Breakout:** a similar waveform at the top of the screen (unconfirmed; the page returned 404) [27].
- **Fortnite "Visualize Sound Effects":** a colour-coded ring around the crosshair [28].
- **PUBG Mobile:** footstep and gunfire icons on the minimap [29].
- In a survey of 2,400 people, more than 91% said they play with sound off (survey year unconfirmed) [30].
- On iOS, Web Audio defaults to `ambient`, so the silent switch mutes it. Since iOS 17, `navigator.audioSession.type="playback"` overrides this [31].

## 7. Haptics on the web
- `navigator.vibrate` works only on Chrome and Samsung Internet for Android, and only after a user gesture. Firefox removed it (desktop v129, Aug 2024; disabled on Android). Safari never shipped it (status verified Apr 2026) [32].
- The iOS workaround using `<input switch>` reportedly worked from iOS 17.4 to 26.4 and was patched in 26.5 (unconfirmed) [33].
- Android's guidance is to use haptics sparingly and keep them crisp rather than buzzy [34].

## 8. Inventory and loot on touch
- Tap to select, then tap to place, is the most reliable pattern. Long-press for 300–500 ms to start a drag or open a context menu. Use 4–5 columns with 56–72 px cells [35].
- PUBG Mobile lets players turn auto-pickup on or off per category [36].
- ARC Raiders addressed the pain of sorting inventory after a raid in Nov 2025 (details unconfirmed) [37].
- I found no authoritative source on rotation gestures.

## 9. Session length and onboarding
- **Session length:** GameAnalytics (2025 data): top-25% mobile titles average about 5.2 min per session and top-10% about 8 min. Top-25% daily playtime is 22–24 min [38].
- **Fortnite guidance:** a satisfying loop in 1–5 min; 3–7 minute matches "reduce stakes" [23].
- **Interruptions:** pause when the player leaves for calls or notifications [12].
- **Apple:** teach one step at a time, with several short tutorials at relevant moments (Clash Royale uses 5). Get players into unguided play as soon as possible, make the tutorial skippable, and offer a replayable "How to Play" [39]. The first ~15 minutes should be playable from the initial download [13].
- **Progressive reveal:** show controls only as they become needed, as Minecraft Dungeons does [12].

## 10. Web gotchas
- Set `touch-action:none` on the canvas, or browser gestures fire `pointercancel` [40].
- `screen.orientation.lock()` is not supported on Safari or iOS [41], and iPhone cannot fullscreen non-video elements (WebKit bug, Mar 2026) [42].
- Web Audio playback is subject to autoplay rules [43].

## Sources
[1] https://www.pocketgamer.com/articles/074501/brawl-stars-tips-and-tricks-a-guide-for-the-beginner-brawler/
[2] https://supercell.com/en/games/brawlstars/blog/release-notes/release-notes-april-2026/
[3] https://www.lootbar.com/blog/en/best-brawl-stars-control-settings-and-layout-guide.html
[4] https://www.pocketgamer.com/archero/how-to-play-archero-the-latest-free-mobile-rogueli
[5] https://www.pocketgamer.com/bullet-echo/bullet-echo-hints-and-tips-to-help-you-illuminate-in-this-night-shooter
[6] https://blog.activision.com/call-of-duty/2019-10/Getting-a-Grip-on-the-Call-of-Duty-Mobile-Controls
[7] https://www.pocketgamer.com/call-of-duty-mobile/call-of-duty-mobile-cheats-tips-best-control-schem
[8] https://www.pocketgamer.com/arena-breakout/out-now/
[9] https://www.pocketgamer.com/arena-breakout/best-control-layouts
[10] https://www.pocketgamer.com/delta-force-2025/mobile-launch-and-livestream
[11] https://www.pocketgamer.com/pubg-mobile/pubg-mobile-cheats-and-tips-everything-you-need-to-adjust-to-mobile-pubg/
[12] https://learn.microsoft.com/en-us/gaming/gdk/docs/features/common/game-streaming/building-touch-layouts/game-streaming-tak-designers-guide
[13] https://developer.apple.com/videos/play/wwdc2024/10085/
[14] https://developer.apple.com/videos/play/meet-with-apple/243/
[15] https://developer.apple.com/videos/play/wwdc2026/358/
[16] https://gamedeveloper.com/design/virtual-dual-stick-controls-usability
[17] https://gamedeveloper.com/design/usability-expert-offers-best-practices-for-ios-twin-stick-shooters
[18] https://gamedeveloper.com/design/everything-i-learned-about-dual-stick-shooter-controls
[19] https://gamedeveloper.com/design/how-to-create-a-fair-auto-aiming-system-in-a-robot-shooter-
[20] https://chuteapps.itch.io/rogue-star-rescue/devlog/68507/effective-aim-assist-in-2d-shooters
[21] https://dotesports.com/news/does-apex-legends-mobile-have-aim-assist
[22] https://support.google.com/accessibility/android/answer/7101858
[23] https://dev.epicgames.com/documentation/fortnite/designing-for-mobile-in-fortnite
[24] https://www.smashingmagazine.com/2012/02/finger-friendly-design-ideal-mobile-touchscreen-target-sizes/
[25] https://webkit.org/blog/7929/designing-websites-for-iphone-x/
[26] https://deltaforce.garena.com/en/news/system/RMDWVM
[27] https://gamewith.net/arenabreakout/64927
[28] https://dotesports.com/fortnite/news/how-to-turn-on-visual-sound-effects-on-fortnite
[29] https://www.androidauthority.com/pubg-vs-pubg-mobile-858416/
[30] https://blog.tapresearch.com/how-sound-preferences-impact-player-engagement
[31] https://bugs.webkit.org/show_bug.cgi?id=237322
[32] https://w3c.github.io/vibration/reports/implementation.html
[33] https://unpkg.com/ios-haptics@3.1.1/README.md
[34] https://developer.android.com/develop/ui/views/haptics/haptics-principles
[35] https://abratabia.com/game-ui-design/inventory-ui.php
[36] https://pubgmobile.helpshift.com/hc/en/3-pubg-mobile/faq/190-how-to-use-pick-up-items-settings/
[37] https://www.pcgamer.com/games/third-person-shooter/arc-raiders-finally-addresses-the-worst-part-of-winning-in-an-extraction-shooter-sorting-your-inventory
[38] https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game
[39] https://developer.apple.com/app-store/onboarding-for-games/
[40] https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action
[41] https://caniuse.com/mdn-api_screenorientation_lock
[42] https://bugs.webkit.org/show_bug.cgi?id=310661
[43] https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay

Note: Krafton's Bullet Echo help page (help.cookierunindia.krafton.com) could not be reached from this session; it would have to be allowed in the session's network settings. The findings above don't depend on it.

## Recommendations: control and HUD spec
Units are CSS px (roughly iOS pt / Android dp). The reference screen is 844×390, and all offsets sit inside the safe-area insets. These numbers are my design proposals based on the findings above, not values taken from a source.

**Controls (no more than 6 live buttons)**
1. **Move (left thumb):** a floating stick in the left 45% × lower 75% of the screen.
   - Base diameter 128, knob 56; hidden when idle; radial dead zone 10%.
   - Deflection below 45% is sneak (silent, half speed); 45–85% is walk.
   - Holding above 85% for 250 ms starts sprint (loud, uses stamina, ring glows).
   - Sliding onto a lock chevron above the stick locks sprint.
2. **Aim/fire (right thumb):** a floating stick in the right 45% × lower 65%.
   - Dragging aims: a laser line shows and movement slows to 0.7× speed.
   - Pushing past 70% of the radius fires. Automatic weapons fire while held; semi-auto and bolt weapons fire once each time you cross the ring.
   - Releasing stops fire, and the aim direction stays for 200 ms.
   - A quick tap (under 180 ms, moving less than 10 px) snaps to the best target and fires one shot.
   - Settings offer release-to-fire and auto-fire as alternatives. Auto-fire is an assist, off by default, because noise and ammo are core resources in this genre.
3. **Aim assist:** a strength slider, default 50%.
   - Only targets in line of sight and in weapon range, within a ±15° cone.
   - Score = 0.5 × angle + 0.3 × distance + 0.2 × low HP, plus 0.2 for the currently locked target.
   - Correct the aim by at most 6° per frame, and slow rotation by 40% while over an enemy.
   - The laser turns red when locked.
4. **Buttons:** diameter 64, gaps of at least 8 px, glow on press.
   - **Right-thumb arc** (outside the aim zone, about 150–260 px from the bottom-right corner): Reload nearest the edge; Interact (diameter 76, contextual, labelled Loot/Open/Extract, with a hold-ring for timed actions); Heal; Throwable.
   - **Sneak toggle:** diameter 56 on the left edge, upper-left of the move zone.
   - **Weapon card:** bottom-centre, showing ammo in digits of at least 17 px; tap to swap.

**HUD**
- **Top-left:** Pause (diameter 44), HP and stamina bars, status icons.
- **Top-centre:** compass with sound waves (white for footsteps, red for shots, amber for doors and containers; wave height shows loudness), the raid timer, and distance to the nearest extract.
- **In the game world:** a ring of 70 px radius around the player with arcs pointing toward sounds out of sight, red wedges showing damage direction, and an arrow at the screen edge toward the extract.
- **Top-right:** Backpack and Map (diameter 56 each).
- **Centre:** keep the middle 40% × 50% clear of controls.
- **Text and options:** key text at least 17 px, nothing below 11 px. Options for left-hand mirroring, stick size, opacity, and fixed versus floating sticks.

**Loot screen**
- A half-screen overlay. The raid keeps running, the sound ring stays visible, and an option can close the screen when you take damage.
- Container grid on the left, backpack and rig on the right; 52 px cells, 6 columns.
- **Tap** selects an item and opens an info card (value per cell; Take/Equip/Use/Drop).
- **Double-tap** quick-moves the item to the first slot it fits, rotating it automatically if needed.
- **Long-press 300 ms** starts a drag; a Rotate button appears while holding.
- **Bulk buttons:** Take all, Take valuables and Sort.
- Searching a container takes 0.5–2 s and shows a progress ring.
- After the raid, a single "Move all to stash" button.

**Feedback**
- On Android, vibrate 15 ms on a hit, 40 ms on taking damage, and a [30,50,30] pattern on extraction, with a toggle to turn it off.
- On iOS, use visual equivalents only: screen shake, flash, edge glow.

**Session and onboarding**
- **Raids:** 8–10 minutes (6 on the first map), with extraction available from minute 2.
- **Interruptions:** auto-pause on `visibilitychange` in the solo alpha.
- **First raid:** a 3-minute training raid with no gear loss, covering move → aim/fire → loot → heal → extract. Show one prompt at a time, reveal controls only as needed, and make it skippable.
- **Help and audio:** put "How to play" in the pause menu. A "Tap to start" screen unlocks audio and gives the first user gesture.
- **Portrait:** show a "rotate your phone" overlay, because orientation can't be locked on iPhone.