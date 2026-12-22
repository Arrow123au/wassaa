# QA findings (alpha 0.2) — 3 testers, 2026-12-21

> 日本語メモ: alpha 0.2 の QA 結果（原文は英語）。[n] が指摘番号、(critical/major/minor) が重要度。
> 修正状況は docs/HANDOFF.md §2 を参照。Codex に渡すときは「docs/QA-alpha02.md の未修正項目を直して」と指示すれば OK。

```text
============================== tester findings: 11

[1] (critical) Two devices (or two tabs) lose progress: a stale session overwrites a newer save in the cloud and in localStorage
  FILE: js/core/save.js initCloud() (unsubscribes after the first server snapshot), writeCloud()/save() (last write wins, no concurrency check), flush() (writes localStorage on every hide); js/main.js visibilitychange handler
  EVID: C4 log: A after raid {raids:9}, cloud {raids:9}. B after a sale: cloud {credits:60329, raids:8}. A after reload: {credits:60329, raids:8}. Cloud write order: A,B,A,B,A. Two tabs: A after raid {raids:9, xp:6259}; after B's hide, localStorage {raids:8, xp:5559}; a new tab loads raids 8.
  FIX: Keep the onSnapshot subscription alive. In the hub, adopt or prompt when a newer remote save arrives; during a raid, defer it until the raid ends. Before each cloud write, compare the cloud's savedAt (or a rev counter) with the value this session last read or wrote. If the cloud is newer, do not overwrite: adopt it or ask. For localStorage, listen to the 'storage' event and do the same check before writing. Make flush() write only when this tab has unsaved changes (a dirty flag), never unconditionally on hide.

[2] (critical) New device: touching any setting or stash item before the cloud answers clears `fresh`, and the starter profile then overwrites the cloud progress
  FILE: js/main.js wireApp() App.save (sets G.profile.fresh=false on every save, including settings); js/core/save.js initCloud() handle() (local wins when it is not fresh and has a newer savedAt)
  EVID: Before the cloud answer: local {credits:25000, raids:0, level:1, fresh:false, cloud:'connecting'}. After: cloud = {credits:25000, raids:0, level:1, fresh:false}. The progressed cloud save is overwritten, and the original device adopts this starter profile the next time it connects.
  FIX: Only real progress should clear `fresh` (deploy, buy/sell, item moves, claims). Settings changes and tab switches must not. Better: keep a monotonic `p.rev` or progress counter and compare it, not savedAt. Also do not let the hub write to the profile until the first cloud answer is in, or remember that the local copy diverged before sync and let the progress-bearing cloud copy win (or ask).

[3] (critical) Cloud answer arriving during a raid: the newer cloud save is refused but then overwritten with the stale local profile
  FILE: js/core/save.js initCloud() handle(); js/main.js onCloudNewer() (returns false while G.raid is set) and startRaid() (waits only 4 s for the cloud)
  EVID: After the late answer: local {credits:60109, raids:9}, cloud {credits:60109, raids:9}. The 999,999-CR cloud save is gone.
  FIX: In handle(), when onNewer returns false, do not set cloudReady and do not save. Keep the parsed cloud copy pending and resolve it after raid_end (adopt it, or ask the player). Also consider blocking deploy until the first cloud answer, or until the 10 s timeout with an explicit 'オフラインで出撃' choice.

[4] (critical) An untouched starter profile uploaded to an empty cloud later wins over a device that has real progress
  FILE: js/core/save.js initCloud() handle() (checks local.fresh but never the cloud copy's fresh flag) and writeCloud() (uploads fresh profiles)
  EVID: After device B: cloud {credits:25000, raids:0, level:1, fresh:true}. Device A after connecting: {credits:25000, raids:0, level:1, fresh:true}, toast 'クラウドのセーブデータを読み込みました'. A's local progress is overwritten.
  FIX: Never adopt a cloud copy with parsed.fresh===true when the local profile is not fresh. Skip writeCloud while G.profile.fresh is true, so starter profiles never reach the cloud.

[5] (major) Free issue kit is an unlimited money source: claim, sell the pistol, claim again
  FILE: js/game/profile.js canClaimFreeKit()/claimFreeKit() (flags.freeKitAt is set but never checked); js/ui/hubparts.js Deploy.click 'freekit'
  EVID: Credits went 41,000 → 42,557 → 44,114 over two cycles (+1,557 per cycle: pistol 1,375 + 15 loaded rounds). Each claim also adds 30× 9mm FMJ and a bandage to the stash (another ~583 CR resale). There is no cooldown or limit.
  FIX: Add a cooldown using flags.freeKitAt (for example once per completed raid, or after X minutes). Or make the issue pistol unsellable or worth 0 at the broker (a flag on the instance, `it.issued=true`, with sellPrice 0). Or only offer the kit when credits are below the cheapest weapon plus an ammo pack.

[6] (major) Task reward is partly granted when the stash is nearly full, and retrying duplicates the items already placed
  FILE: js/game/profile.js claimTask()
  EVID: Medkits in the stash after 4 failed claims: 1, 2, 3, 4. Task state stayed 'done' throughout.
  FIX: Do what buy() does: place every reward item into a JSON copy of the stash. Commit `p.stash.items = sim.items`, credits and XP only if everything fit; otherwise return the error with nothing applied.

[7] (major) '失った装備' (lost value) on death or MIA includes the safe pouch contents that were not lost
  FILE: js/raid/raid.js end() → lostValue = this.carriedValue(); carriedValue()/playerGrids(true) include inv.pouch
  EVID: R3: lostValue 38,720, but the kit actually lost was worth 8,720; the gold bar was kept in the pouch (summary pouch:['v_goldbar']). R4/R5 (MIA): 32,830 shown, actual 2,830.
  FIX: Compute lostValue from the pockets and equipped items only (exclude inv.pouch), for example a `carriedValue({ pouch: false })` variant. startValue probably wants the same split.

[8] (minor) Level-up messages say 'ミナトの品揃えが増えた' at levels that unlock no offers
  FILE: js/ui/hubparts.js Tasks.click 'claim' (level-up toast); js/ui/screens.js result extras (.rs-lv 'ミナトの品揃えが増えた')
  EVID: Toasts: 'レベル 2 に上がった。ミナトの品揃えが増えた' and 'レベル 4 に上がった。ミナトの品揃えが増えた'. The locked list on 取引 is unchanged at Lv2 and Lv4.
  FIX: Show the stock line only when some offer has lvBefore < minLevel ≤ lvAfter, and name what unlocked. Otherwise show the next unlock level (e.g. '次の品揃えは Lv 5').

[9] (minor) Handover counts only the stash, so freshly extracted quest items show '倉庫に 0' with no hint
  FILE: js/game/profile.js handover(); js/ui/hubparts.js taskCard() (countItem([p.stash], …))
  EVID: part1: lost_data handover button {disabled:true, text:'納品する 倉庫に 0'} right after extracting both drives.
  FIX: Count, and take from, owned items (stash plus loadout grids, not equipped weapons). At minimum, show '持ち物に 2（倉庫へ移すと納品できる）' or offer a one-tap '倉庫へ移して納品'.

[10] (minor) Splitting or unloading your own starting ammo in a raid counts as found loot (inflates lootValue, XP and the big_haul task)
  FILE: js/raid/raid.js end() (found = items whose uid is not in startUids); js/ui/invui.js split (splitStack → newItem, line ~735) and unload (line ~713) create new uids
  EVID: lootValue 440, found [{id:'a9_fmj', n:20}] with nothing actually picked up. With AP ammo stacks this reaches thousands of CR and can help satisfy loot_value.
  FIX: Take a starting count snapshot (id → units) and count found = carried units minus start units per id. Or give split and unloaded parts an `origin` mark that copies the source's start status.

[11] (minor) Dev/cheat API window.__fog (give, extract, god) is exposed without ?dev
  FILE: js/main.js boot() → `window.__fog = devHandle();` (unconditional)
  EVID: no ?dev: typeof __fog = object, has give = true, G.dev = false. SPEC says the hooks are only for ?dev. ?scene=raid also works without ?dev.
  FIX: `if (G.dev) window.__fog = devHandle();` (tests already use ?dev=1).

-- verified_ok: Played 8 raids on one iPhone 13 landscape profile (2 deaths, 2 MIA of which one was abandoned through the pause menu by touch, 4 extractions) plus a 1280×800 desktop pass. No page or console errors and no #err banner in any run.; First-raid protection: dying in the very first raid restores the kit, shows the toast and the '初回レイド保護' result tile; loot found in that raid is lost; flags.tutorial becomes false. The second death was not protected (loadout emptied, pouch kept). An interrupted first raid (reload) keeps protection for the next raid.; Real extraction paths: 7 s stand in the 給水塔 zone, and switch, 60 s wait, then the 最終貨物便 zone (exId train). XP matches 400×ramp(t/120) + loot/100 + kills (883, 403 and 233 checked).; Tasks: extract (first_run), kill (stray_cull, progress counted across an MIA raid), handover (lost_data after moving items with 倉庫へ), switch (signal_on), extract_via (last_train), loot_value (big_haul at exactly 60,000). Rewards (CR, XP, items), chain unlocks and level gates work, with toasts and the 依頼 tab badge.; Level ups from raid results and task claims; trader unlocks at Lv3 (locked list at Lv4 shows only the Lv5 items); locked offers show 'Lv N で解放' and have no buy button.; Trade: insufficient credits shows a 'クレジットが足りない' toast and the broker's sour line with no charge. A full stash gives '倉庫に空きがない' with no charge and no partial items. Pack quantity pricing is exact (mule + 2× buck = 7,775). Selling updates credits and 総売上, with a confirmation for valuable items and bags that have contents (sell price includes the contents).; Equipping bought gear from the 倉庫 item card (装備 / 外す / 倉庫へ / 装備欄へ). A bag swap moves the contents into the new bag and puts the old bag in the stash (desktop). The deploy tab reflects the changes.; deployWarning: '武器を装備していない' and '弾薬を持っていない' (bought shotgun with an empty mag, ammo only in the stash) are shown on the deploy tab and as a confirm dialog on 出撃する. '準備よし' after moving the buckshot to the rig.; The free kit appears only when no weapon is owned and hides after claiming (apart from the sell loop reported above).; 記録 numbers match the 8-raid history: 出撃 8, 生還 4 (50%), KIA 2, MIA 2, streak 3 / best 3, 最高の稼ぎ 60,000, 総売上 3,884, ストレイ 5, Lv4 5,559 XP, 前回のレイド correct.; Hub reload keeps the profile byte-identical (except savedAt) and restores the last hub tab. Mid-raid reload shows the warning toast, restores the pre-raid loadout/pouch/rig/bag, refunds credits (including a paid 旧料金所 payment), and leaves raids, k

-- design_notes: - Economy is loose. 25,000 starting CR buys a full Lv1 kit on day one (M12 + 2 buck packs + soft vest + day pack + chest rig = 21,525). A mid-tier Lv3 kit (Kestrel + 2×5.56 + plate carrier + combat helmet + assault rig + hiker + medkit) costs 60,850. A typical surviving raid with the starter bag (4–8 containers, ~10 free cells) brings home 27k–43k of base value, about 15k–24k CR when sold (20k–37k with a day pack). The first 5 tasks add 39k CR. So the mid-tier kit is affordable after about 2–3 successful raids (about 5 raids at 50% survival), and Lv3 arrives after about 3 extractions.
- Loot per raid matches HANDOFF's known issue: 107 containers worth about 948k CR, plus about 30k on the ground. Container median is 6k, but corpses are worth far more (warden ~31k, rival ~47k, boss ~129k), so combat is the dominant income. Consider fewer high-value small items (a gold bar is 30k), or a lower sell multiplier on valuables.
- XP from loot (1 per 100 CR) plus 400 for extracting levels players quickly: Lv4 after 8 raids in this run. Fine for an alpha, but trader gates at Lv3/Lv5 will be reached in under an hour.
- Reloading while a raid is running is a no-loss escape hatch: the kit comes back and the raid does not count. This is per spec, but a player about to die can reload to avoid any loss. Consider counting a reload as MIA after N seconds in the raid, or at least after taking damage.
- The switch → train chain makes the player flip the switch twice (signal_on must be claimed before last_train activates), even though the signal_on text says to ride the train. Consider letting last_train count a train extraction from the same raid, or merging the two tasks.
- 最高の稼ぎ / 持ち帰った戦利品 show base item value, not what the broker pays (55%). Players may expect the number to match their credits gain; consider labelling it '戦利品の価値'.
- The free kit is offered even to rich players (by spec). With the exploit fixed, it could also be limited to when credits are below the cheapest gun plus ammo.
- The scratch scripts of the repros and their screenshots were not kept.
============================== tester findings: 10

[12] (major) In landscape, enemies the game counts as seen can be off-screen, and nothing on screen points to them (no marker, no ping), but tap-shot still fires at them
  FILE: js/render/render.js (resize zoom: VIEW_SHORT=520 → zoom 0.75 on 844x390; updateCamera), js/ui/hud.js considerNoise (~line 1000: `if (n.src.seenByPlayer && !n.src.dead) return;`), js/raid/player.js tapTarget, js/raid/ai.js sightRange
  EVID: Raid 1 (seed from a fresh profile, light fog): a stray at (3594,2105) was seenByPlayer at 446–467 px straight north of the player at (3526,2562). Its screen position was y=-115 (cam zoom 0.75, vh 390, so the screen shows only ±260 world px vertically). Nothing was drawn on screen and no ping appeared (.shots/qa-touchplay-20-contact.png). Two tap-shots fired at it (player.aim -1.41) and hit a wall. The AI can see the player at the same distances: warden range 1.0×visRange = 560 px, stray 0.85× = 476 px. So in light fog an enemy 260–560 px north or south can see you and shoot you from off-screen. The only thing you see afterwards is the damage wedge.
  FIX: Pick one or combine: (a) in landscape, choose a zoom so the vertical half-view is at least about 0.8×visRange (or base zoom on the long side with a cap), or shrink the vertical sight cone in landscape. (b) Draw a small edge chevron or '!' on the HUD cue canvas for every hostile with seenByPlayer whose screen position is outside the viewport. (c) In considerNoise, still ping sources that are seen but off-screen. (d) When tap-shot fires, lead the camera toward the target, the same way aimActive does.

[13] (major) The free issue kit (支給品) puts the spare 9mm and the bandage in the stash, and deploy does not warn, so the player deploys with 15 rounds and no meds
  FILE: js/game/profile.js claimFreeKit (giveItems(p.stash,'a9_fmj',30) / giveItems(p.stash,'bandage',1)) and deployWarning
  EVID: No warning dialog appeared and the raid started. The HUD weapon panel read '15 / 0' and the heal button had no badge. G.profile.stash = a9_fmj×60, helm_cap, bandage×2, and loadout.pockets was empty. deployWarning returns '' because the loaded magazine counts as 'any ammo'. On the following return to the hub (pistol now 0/15) the 弾薬を持っていない warning did appear, so the check only fires when the magazine is empty.
  FIX: In claimFreeKit, autoPlace the 30 rounds and the bandage into p.loadout.pockets first and fall back to the stash. Also add non-blocking deployWarning cases such as '予備弾がない' (only the loaded magazine) and '医療品を持っていない'.

[14] (major) Onboarding coach hints are shown into the hidden HUD while the inventory overlay is open, then marked as seen, so the player never sees them
  FILE: js/ui/coach.js Coach.update (dequeues with no overlay check; tRaid/since use real dt) together with js/main.js raidFrame (sets #hud visibility:hidden while InvUI is open)
  EVID: HUD.toast('アイテムはドラッグで移動。セーフポーチの中身は死んでも失わない') fired in the same frame as loot_open, while #hud was visibility:hidden for the whole time the overlay was open. The toast expired after about 4 s, before the overlay closed. 5.5 s later the 'tap' hint (右側をタップすると…) also fired into the hidden HUD. After closing, neither toast was visible and profile.flags.tips = {inv:1, tap:1}, so they never come back. The first-raid run showed the same for inv/tap/sound. The hints also keep advancing under the pause modal and the map, because Coach uses real dt.
  FIX: In Coach.update, skip dequeuing while InvUI.isOpen() \|\| HUD.mapOpen() \|\| raid.paused \|\| modalOpen(), and pause tRaid and since at the same time. Mark a hint seen only once it has actually been displayed. Show the 'inv' hint inside the inventory overlay's own message line (.inv-msg) rather than HUD.toast.

[15] (major) Vertical aim look-ahead pushes the player under the top HUD (toasts/compass) when aiming south and next to the weapon panel when aiming north (landscape)
  FILE: js/render/render.js updateCamera (isotropic LOOK_AIM_FULL 112 / LOOK_FIRE 124 world px × zoom 0.75)
  EVID: Measured player screen y: 197 idle, 118 aiming south, 103 firing south (the toast row is at about 90–115, the compass pill at 45–80), and 285 firing north (the weapon panel starts at 330). In .shots/qa-touchplay-32-hurt-cue.png the player cannot be seen at all, because it is under the 出血している toast while two strays shoot from the south. Those strays and the south damage wedge are drawn at y≈300–350, on top of or behind the weapon panel.
  FIX: Make the look-ahead anisotropic in landscape. Cap the vertical lead so that the player's screen y stays within [topHudBottom+24, weaponPanelTop-24] (about ±50 CSS px on a 390 px tall screen), and keep the full lead horizontally. Optionally, when the player's screen y is in the top band, move the toasts to the other side.

[16] (minor) The inventory overlay shows no HP while the raid keeps running; you can die in the loot screen with only a border flash
  FILE: js/ui/invui.js (inv-head shows only kg and CR; flash() is the only damage cue), js/main.js (hides #hud while the overlay is open)
  EVID: Raid 4: while looting 遺体 c71, a stray alerted and shot the player through the overlay: 87 → 65 → 34 → dead within about 1.8 s (hits of 30.4, 21.3, 21.3). The only visual cue was the red inset border flash (inv-flash). There was no HP number and no direction; vibration (40 ms) and audio did fire. (.shots/qa-touchplay-53-shot-while-looting.png shows the death right after.)
  FIX: Show an HP chip and bleed state in .inv-head, or keep #hud's status block visible above the overlay. Consider a stronger '被弾中' banner with the damage direction on the first hit while the overlay is open.

[17] (minor) Tap-shot with no visible enemy does nothing and gives no feedback
  FILE: js/raid/player.js updatePlayer tapshot branch (tapTarget returns null → silent)
  EVID: raid.stats.shots stayed 0→0 and no sound, toast, haptic or ring animation followed. The coach hint explains it only applies to visible enemies, but a new player who taps toward a sound ping in the fog sees nothing happen.
  FIX: Play a soft 'no target' tick or briefly pulse the aim hint ring. Alternatively fire one shot along p.face, which also lets players shoot into the fog.

[18] (minor) Touch drag: drop target is under the lifted ghost (~45 px above the finger), so dropping with the finger on the top-row pockets fails silently
  FILE: js/ui/invui.js moveDrag/hitTest (touch: gy = y - min(H, cell*1.5) - 22, hit-test at the ghost centre)
  EVID: The ghost was drawn at y≈62, above the pocket grid (y 84–132). No highlight showed and the item silently returned to the loot grid, with no message. Releasing with the finger at (347,153) placed the ghost over the cell, showed a green highlight, and the drop worked (.shots/qa-touchplay-12-dragging.png vs 13-dragging2.png).
  FIX: When the ghost centre misses every target, fall back to hit-testing at the finger point. Alternatively shrink the lift when the finger is near the top of the overlay, and show 'ここには置けない' when a drop is released outside any target.

[19] (minor) リロード with a full magazine gives no feedback (other buttons do)
  FILE: js/raid/actor.js startReload (and/or js/raid/player.js action handling)
  EVID: No toast, sound or button deny state. In the same situation 回復 shows '治療の必要はない' and 持替 with no primary shows 'メイン武器がない'.
  FIX: Emit toast '弾倉は満タン' (info), or use the Input button deny flash (denyT) for reload.

[20] (minor) Touch button captions are 10 px at 88% alpha
  FILE: css/input.css (.tc-btn caption)
  EVID: reload/swap/heal/sprint/sneak/inventory/map captions measure 10px/700 with rgba(232,228,216,0.88); interact is 13px. These are small Japanese glyphs on a phone over a busy dark scene.
  FIX: Use at least 11–12 px at full opacity for captions, or rely on the icon and keep the caption only on first raids.

[21] (minor) Result screen polish: protected death reports '失った装備 0 CR' without mentioning that the picked-up loot was lost, and the 依頼達成 card sits below the fold in landscape
  FILE: js/ui/screens.js (result screen), css for .rs-body
  EVID: The protected-death screen said '失った装備 0 CR / 初回レイド保護で装備は戻った' while the radio and 2 phones that were picked up vanished without a word. On extraction, .rs-body scrollHeight was 397 vs clientHeight 325, so the 依頼達成「霧の向こうへ」 card is cut off at the bottom (.shots/qa-touchplay-42-result-extract.png). The count-up animation takes about 3 s.
  FIX: Add a line such as '拾った物（○○ CR）は失った' on protected death. Move task completion into the right column, or make the left grid more compact so it fits within 390 px.

-- verified_ok: Title tap (real CDP touch) → hub → 出撃する → raid works. The intro card (map, time limit, weather, visibility, extracts with bearings and distances) is readable, closes on a tap after 0.35 s, and closes by itself after 4.2 s.; Left stick floats. 0.7 deflection walks at 115 px/s; 0.3 deflection sneaks at 55 px/s; full deflection auto-sprints after 0.25 s. The 走る toggle sprints at 175 px/s and drains stamina; the 忍び足 toggle sneaks at 55 px/s. Both buttons light up (is-act) and are pressable with a second finger while the stick is held.; The interact button appears with context labels (調べる, then 空 / 木箱(空)). The search reveal works: 'open' sound, ? placeholders with '調べている… 0/3', items revealed one by one with search/zip sounds, and 全部取る is disabled until items are revealed.; Inventory on touch: double-tap quick-moves loot to the sling bag; 300 ms long-press drag shows a ghost and a green highlight and drops correctly; a single tap opens a readable item card with 取る; 全部取る reports '1個取った。入りきらない物がある'. × closes the overlay and the HUD comes back. Double-tap also equips and moves items in the hub 倉庫.; Right stick: aim ring and red fire ring past 0.62 work, the laser line shows, semi-auto fire repeats while held, and an empty magazine auto-reloads (dry + reload sounds). Tap-shot snaps to a visible enemy and fires.; 回復 at full HP shows '治療の必要はない'. Quick-heal on bleed+damage shows a progress ring on the button plus '治療中', stops the bleed and restores HP; the badge counts meds. 持替 with no primary shows 'メイン武器がない'. リロード on an empty magazine shows the ring, '装填中' and sounds.; 地図 opens a clear full map (zones, extracts with status, player arrow, legend) and a tap anywhere closes it. 所持品 opens and closes. Pause opens a modal (remaining time, open extract count, 設定/放棄/再開) and the sim stops; 再開 resumes.; Damage cues: hurt sound, 40 ms vibration and shake, plus a damage wedge at the correct bearing (enemies south → 1.55 rad wedge at the bottom; simulated N and E hits also land on the correct edges). The coach 'hurt' and 'bleed' toasts appear on the HUD, the status block shows the bleed icon ×1, and the low-HP vignette shows.; Enemies that are on screen read well: they show a red ! or ? marker above their heads. Remembered containers are drawn with corner brackets through the fog.; Extraction: the compass pill shows the nearest open extract with an arrow and metres, switching to 'ここ' inside the zone. The 7 s countdown ring shows with an extract_tick sound and 12 ms vibration eac

-- design_notes: - First contact is very lethal for a touch player. In 3 of 4 raids I died at the first or second contact, about 2 s after the first hit. A pistol stray did 32+22.4+22.4+32 damage. A shotgun stray did 66.6 damage in one blast at about 5 m (100→33) and killed with the second blast while I retreated. My accuracy with exact stick aim was 7% / 11% / 20% (1/15, 2/19, 3/15). A new phone player will feel they died without understanding why. Consider softer first-raid AI (react/acc), falloff on pellet damage, or stronger touch aim assist.
- Can I tell where enemies are? On-screen enemies are clear (the ! and ? markers are excellent). Sound pings are very faint: a thin ring and tiny dots that are easy to miss. The bigger problem is the landscape vertical view: only ±260 world px are shown while sight reaches 380–560 px, so threats north or south arrive unseen.
- Where to go is clear: the compass pill (nearest open extract, arrow, metres, 'ここ'), the intro list and the full map are good. Cycling the compass by tapping, if that exists, was not discoverable; the 5 dots under it hint at pages but nothing explains them.
- What to press: the context interact button (調べる/空 plus a name bubble) and the heal badge are very good. The 走る and 忍び足 buttons sit at the upper left (y≈118), which means lifting the left thumb off the stick mid-fight. Auto-sprint at full deflection covers most needs. Captions are small (10 px).
- Feedback is rich: sounds for open/search/zip/pickup/reload/extract_tick/survive/kia, hit markers, shake, and vibration on hurt, ticks and long-press. Note that iOS Safari has no navigator.vibrate, so real iPhone players get no haptics at all, even though the device being emulated is an iPhone.
- Looting is dangerous by design (the sim keeps running), but the full-screen overlay hides the HUD and has no HP readout. Add HP and an under-fire warning, or a quick 'close and fight' affordance.
- Touch inventory works well: double-tap quick-move is the best path for new players. The lifted-ghost drag is good, but it needs a finger-point fallback near the top row.
- The hub → raid → result → hub loop is smooth and readable in Japanese. The free kit should land in the pockets so the post-death restart is not a trap.
============================== tester findings: 8

[22] (major) Portrait: the 所持品 (inventory) touch button opens the inventory and the same tap immediately closes it (ghost click on the × button)
  FILE: js/core/input.js onPointerDown()/buttonDown() (the press fires on pointerdown and nothing cancels the synthetic click; the layer listeners at lines ~914-923 have no touchstart/touchend preventDefault) + js/ui/invui.js Session.onClick() (`a === 'close'` runs on a plain click; the .inv-x button is built at line ~901)
  EVID: Event log: ["openRaid","click→inv-x","close"], then isOpen()=false. Per device (inventory button centre vs .inv-x rect): ip13P (356,34) vs [338,2,386,50]; ip13L rotated (311,31); seL rotated (342,33); 568x320 rotated (290,29); tablet rotated (734,34). Each time the tap's click lands on .inv-x and closes the overlay. Landscape is not affected because the click lands on harmless .inv-stat/.num text. The sweep shows the knock-on effect: on ip13P invOpen=false and rapid_inventory=''. Screenshots: .shots/qa-robust-ip13P-buttons.png (button position) and .shots/qa-robust-s568-inv-rotated.png (the × sits in the same spot). Opening loot with 調べる also gets a ghost click, but it lands on .iq/.il-scroll/.ii, which do nothing.
  FIX: Stop the control layer from generating synthetic clicks. It already handles everything through pointer events, so in Input.init add: layer.addEventListener('touchend', e => { if (e.cancelable) e.preventDefault(); }, { passive:false }) (touchstart also works). As a belt-and-braces fix in InvUI, ignore a 'close' click for about 400 ms after openRaid, or require the click to start with a pointerdown on the × (the way HUD's tap() helper does). Then re-check portrait on a real iPhone.

[23] (minor) Rotating with an inventory item card open leaves the card at its landscape position, partly off-screen
  FILE: js/ui/invui.js Session.scheduleLayout()/applyLayout(); placeCard() (line ~1491) only runs from openCard(), so the 'sheet' mode for W<560 and the left/top clamp are never redone on resize
  EVID: ip13L: card [163,8,463,334] before → [163,8,463,405] after rotating on a 342 px wide viewport (121 px off the right edge). 568x320: [125,8,425,312] → [125,8,425,405] on 320 px wide. The stats column and the second action button are cut off, and the card covers the inventory ×. Screenshot: .shots/qa-robust-s568-card-rotated.png. Rotating back restores it.
  FIX: When applyLayout() reports a change (scheduleLayout callback) and this.cardEl exists: set card.classList.toggle('sheet', W < 560), clear inline left/top when switching to sheet, and otherwise call placeCard(card, null, null) or clamp left/top to the new W/H. Simplest alternative: closeCard() on any layout change.

[24] (minor) Keyboard/gamepad: the map can open invisibly behind the inventory (and vs. versa), so Esc has to be pressed twice
  FILE: js/main.js raidFrame(): the `if (playing && !paused)` block toggles 'inventory' and 'map' independently; #hud (which holds .hud-map) is visibility:hidden while the inventory is open
  EVID: After Tab then M: {inv:true, map:true, hudVis:'hidden'} and .hud-map visibility 'hidden', so the map is open but invisible. The first Esc closes only the invisible map ({inv:true,map:false}); the second Esc closes the inventory. In the sweep, the key sequences inventory>map>pause and map>inventory>pause (2-frame gap) both ended in state 'I'. Gamepad buttons 8 (map) and 3 (inventory) take the same path. Screenshot: .shots/qa-robust-desk-inv-then-map.png
  FIX: In raidFrame, ignore pressed('map') while InvUI.isOpen(), or close the inventory first (toggleInventory) and then open the map. Treat pressed('inventory') the same way while HUD.mapOpen() (close the map first).

[25] (minor) The pause modal and `paused` flag are not tied to the raid lifecycle: a stale pause menu survives into the next raid, and abandoning while dying soft-locks (only reachable via dev hooks today)
  FILE: js/main.js onRaidEnd() (closes InvUI and the map but not the pause modal, and doesn't reset `paused`) and abandonRaid() (early `return` when raid.state !== 'play' after the modal's click handler has already removed the modal)
  EVID: (a) On all 6 configurations: result screen with modal=true and text '一時停止霧浜港湾地区 残り 10:00…'. Next raid: 'overlay left open {modal:true}; input off; sim not advancing'. (b) {screen:'raid', state:'dying', modal:false, paused:true, inputOn:false, simAdvancing:false}. On touch there is no way out because the control layer is disabled when state is not 'play'. Esc recovers on desktop. The sim is frozen while paused, so normal play can't reach either case today. Any future non-sim raid end (timer, network, error path) would.
  FIX: In onRaidEnd call closePause() (it clears the modal and resets paused/raid.paused and muffle). In abandonRaid, on the early return (raid.state !== 'play'), call closePause() or re-open the pause menu instead of leaving paused=true with no UI.

[26] (minor) Console spam: 7 'AudioContext was not allowed to start' warnings on every normal load (28 with ?scene=raid)
  FILE: js/main.js show('title') → Audio.startAmbient('hub') before any user gesture; js/core/audio.js Engine.startAmbient()/_hubLayers() start 7 source nodes (2 loops, 2 LFOs, 3 oscillators) on a context that has not been unlocked, and Chrome logs one warning per start()
  EVID: nodev.mjs: warnBeforeGesture: 7 on ip13L and desktop; probe.mjs: 28 identical warnings with scene=raid. These are the only console warnings in all runs. There were no errors and no pageerror.
  FIX: In Audio.startAmbient, if the context is not running and _unlocked is false, store the requested kind and start the bed from unlock(), or from ctx.onstatechange → 'running'. Do the same for any loop started before unlock.

[27] (minor) Tap-through: rapid taps on 再開 fire shots once the pause menu closes
  FILE: js/main.js closePause()/setInput(true) and js/core/input.js tapshot handling (no input grace period after an overlay closes)
  EVID: resumeTapThroughShots = 2 on 568x320. On 667x375, 750x342 and the tablet it was 0. On desktop it was 1, but there a mouse click is fire by design. At 568x320 the 再開 button sits inside the right-hand aim zone, so the 2nd and later taps become tap-to-shoot.
  FIX: When Input.enable(true) follows an overlay closing (closePause, inventory or map close), suppress 'tapshot' and fire-start for about 250 ms, or swallow touches that begin within that window.

[28] (minor) InvUI keeps the last Raid alive after the raid ends (one retained instance, does not grow)
  FILE: js/ui/invui.js InvUI.openRaid() sets raidS.raid; InvUI.close() never clears it
  EVID: queryObjects count = 1 at the hub after every raid (stable over 20 raids). Retainer check: InvUI raidS 'holds raid in .raid'. HUD cur/mapImgRaid, Render curRaid and FX collider are all null. The whole last raid (map, actors, loot grids) stays in memory on the hub and result screens.
  FIX: In InvUI.close(), set s.raid = null when raid.state !== 'play', or add an InvUI.end() that clears raidS.raid/loot and call it from main.js onRaidEnd's timeout next to HUD.end()/Render.end().

[29] (minor) window.__fog dev handle is exposed without ?dev
  FILE: js/main.js boot(): `window.__fog = devHandle();` (line ~433) is unconditional
  EVID: typeof window.__fog === 'object' while G.dev === false. god(), give(), extract() and reset() (no confirmation) are all callable in normal play. SPEC §7 says `?dev=1` → window.__fog. tools/smoke.mjs uses __fog without ?dev, which is probably why it is left exposed.
  FIX: Expose it only when G.dev is true, and add ?dev to tools/smoke.mjs. Or, if the exposure is intentional, update SPEC §7 and keep only read-only state outside dev.

-- verified_ok: Rotation mid-raid on all 6 configurations (750x342 iPhone 13 landscape, 667x375, 390x664 iPhone 13 portrait, 568x320, 1024x768 tablet, 1280x800 desktop): the #game CSS and backing size, the HUD canvas (cvW/cvH and portrait flag) and Input.getLayout() w/h/portrait all follow the swap within 450 ms. No touch button ends up off-screen or overlapping, before rotating, after, or after rotating back.; Rotation with the inventory open: the overlay refits, the × stays inside the viewport and nothing overflows. With the map open: the map canvas refits and a tap closes it. With pause and in-raid settings open: the dialog fits 568x320 and both 閉じる buttons are reachable.; Hiding the tab mid-raid (document.hidden/visibilityState overridden plus a visibilitychange event) opens the pause menu, sets raid.paused, freezes sim time and suspends the AudioContext. On visible the context runs again and the game stays paused until 再開, then resumes cleanly. The ambient bed stays a single 'port' bed, and AudioScheduledSourceNode objects stay 23→23 after 5 rapid hide/show flickers, so audio does not double up. Hiding with the inventory, map or settings open also recovers cleanly.; Pause, inventory and map opened in all 6 orders (same frame and 2-frame gaps) with touch buttons and keyboard, plus 5 rapid presses of each: after closing, the state is always consistent (not paused, input on, HUD visible, sim advancing).; Dying or extracting with the inventory or map open: the result screen appears after about 2.9 s or 1.2 s, the inventory and map are closed, #hud visibility is restored, and the next raid starts clean.; Settings changed mid-raid (quality 低, left-handed, button size 1.25, opacity 0.4) on 750x342, 568x320 and 390x664 apply at once: Render.quality()==='low', --tc-alpha 0.4, move/aim zones mirrored, values saved to the profile. No button is off-screen or overlapping, the move stick still moves the player and the aim stick still fires. Window keydown listeners stay at 6 after 3 settings open/close cycles.; 10 raids in a row in one page (extract and die alternating), plus a 20-raid run on desktop and 6 raids on iPhone 13 landscape: window listeners constant at 47, document at 4 (visibilitychange), CDP jsEventListeners 95–96, event-bus handlers 36 on the hub (39 only during the first 2 tutorial raids, when Coach adds and later removes 3), DOM canvases 4, heap canvases oscillating 40–45, AudioNode objects 57–58, toasts 0, DOM nodes about 790. JS heap after GC plateaus at about 7

-- design_notes: - The one serious problem is the ghost click: every overlay opens on pointerdown, so the click that follows lands on whatever is now under the finger. A rule like "control-layer touches never produce clicks" (preventDefault on touchend) closes the whole class of bugs, not just the inventory ×.
- Layout handles rotation well: canvas, HUD, touch layer and inventory all follow within about half a second, and the portrait HUD layout looks tidy (.shots/qa-robust-ip13L-rotated.png).
- Coming back from the background into a paused menu (instead of straight into the fight) is the right call for an extraction shooter. Audio suspend/resume is clean.
- Esc inside the in-raid settings returns to the pause menu. It works by closing the pause, then a MutationObserver re-opens it, so the muffle briefly drops. Not visible to players, but fragile. An explicit 'back to pause menu' path would be clearer.
- Overlay stacking rules are implicit (Esc closes the map first, then the inventory, then pauses). Making the overlays mutually exclusive in raidFrame would remove the invisible-map case and simplify state.
- Consider a short input grace period (about 250 ms) after any overlay closes. Impatient double taps on 再開 or × should not fire a shot and give away your position.
- Measurement approach for the lead: module-private state (event-bus handlers, main.js paused/inputOn) can be read with CDP Runtime.getProperties on a function's [[Scopes]] (e.g. __fog.emit → handlers). The scripts were not kept."

```
