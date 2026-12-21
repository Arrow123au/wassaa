# Canvas 2D action game on phones: platform research (as of 2026-12-21)

Baseline: Safari 27.0 shipped 2026-09-17 [WebKit](https://webkit.org/blog/18325/webkit-features-for-safari-27-0/) and Safari 26.0 on 2025-09-15 [WebKit](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/). Neither release's notes add orientation lock, iPhone fullscreen, canvas `filter` or vibration.

## 1. Rendering performance
- **HiDPI:** set the backing store to CSS size × DPR, then call `ctx.scale(dpr,dpr)` [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas). The cost is fill rate. PlayCanvas's guide drops low-tier phones to pixel ratio 1 and suggests a quality switch for users [PlayCanvas](https://developer.playcanvas.com/user-manual/optimization/runtime-devicepixelratio/). My own arithmetic: an iPhone 15 Pro Max is 2796×1290 px [Apple](https://support.apple.com/en-us/111828), so one full-screen canvas takes about 14 MB at DPR 3 and about 6.4 MB at DPR 2 (4 B/px [pqina](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/)). Capping DPR at 2 is a common habit, but I found no benchmark behind it (unconfirmed).
- **Checklist** [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) [web.dev](https://web.dev/articles/canvas-performance): pre-render repeated shapes and sprites to offscreen canvases; cache pre-scaled images; use integer coordinates; keep static, dynamic and UI content on separate layers; use `alpha:false`; batch paths; keep state changes few; avoid `shadowBlur` ("very expensive") and per-frame text.
- **`ctx.filter`:** listed as "disabled by default" in iOS Safari 18.0–27.3, so it cannot be used on iPhone. It works in Chrome Android [caniuse](https://caniuse.com/mdn-api_canvasrenderingcontext2d_filter).
- **Composite modes:** in Safari, `destination-in`, `source-in`, `source-out` and `source-atop` ran about 10× slower than other modes, and Chromium was about 2× faster. These were macOS Safari 13 tests, the bug is still open, and iOS is unconfirmed [WebKit](https://bugs.webkit.org/show_bug.cgi?id=209802).
- **iOS canvas memory:** the total cap was about 384 MB on iOS 15, lower on earlier versions, and varies by device. Past it, `getContext('2d')` returns null. Safari keeps canvases you no longer reference; setting width and height to 1 frees them [pqina](https://www.pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/). The per-canvas area limit is 16,777,216 px [pqina](https://pqina.nl/blog/canvas-area-exceeds-the-maximum-limit/). WebKit raised the iOS limit to 8192² in March 2024; which release shipped it is unconfirmed [WebKit](https://bugs.webkit.org/show_bug.cgi?id=271002).
- OffscreenCanvas 2D works on iOS 16.4+ [caniuse](https://caniuse.com/mdn-api_offscreencanvasrenderingcontext2d). The canvas `contextlost` event is missing in iOS Safari up to 27.3 and present in Chrome Android [caniuse](https://caniuse.com/mdn-api_htmlcanvaselement_contextlost_event).
- **GC:** pre-allocate pools for objects created and destroyed often [web.dev](https://web.dev/articles/speed-static-mem-pools).

## 2. Frame pacing
- rAF runs at the display refresh rate (60/120/144 Hz), so advance the game by timestamp. It pauses in background tabs and hidden iframes [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame).
- ProMotion iPhones: Safari still runs at 60 fps by default on iOS 26. It reaches 120 only if the user turns off the "Prefer Page Rendering Updates near 60fps" flag [heise](https://heise.de/-11174983).
- Low Power Mode caps rAF at 30 fps, which WebKit called "intentional" in 2020 [WebKit](https://bugs.webkit.org/show_bug.cgi?id=215745). A December 2026 bug report on a web game (repro was simulated) says the cap tricked its auto-quality code into dropping to Low [GitHub](https://github.com/OkGoDoIt/Billionaire-Kart/issues/446).
- Cross-origin iframes: Safari holds rAF to about 30 fps until the user interacts [WebKit](https://bugs.webkit.org/show_bug.cgi?id=170534). A tap lifts the cap, but drags and pans do not (bug still open) [WebKit](https://bugs.webkit.org/show_bug.cgi?id=213344).
- Game loop: a fixed-timestep accumulator, frame time clamped to 0.25 s, and interpolated rendering [Gaffer](https://gafferongames.com/post/fix_your_timestep/).

## 3. Input
- Pointer Events work on iOS 13.2+ and Chrome Android [caniuse](https://caniuse.com/pointer). Each finger gets its own `pointerId`. `setPointerCapture` keeps a finger's events coming after it leaves the element. `pointercancel` fires when the browser takes over the touch as a pan or zoom [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Pointer_events).
- `touch-action:none` turns off browser pan and zoom; `manipulation` only turns off double-tap zoom. It must be set before the gesture starts and is not inherited [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action).
- iOS has ignored `user-scalable`, `min-scale` and `max-scale` since iOS 10 [WebKit](https://webkit.org/blog/7367/new-interaction-behaviors-in-ios-10/). Calling `preventDefault` on the WebKit-only `gesturestart` event is a common backup; whether it works is unconfirmed [MDN](https://developer.mozilla.org/en-US/docs/Web/API/GestureEvent).
- `touchstart` and `touchmove` listeners on window, document or body are passive by default (Chrome 56 [Chrome](https://developer.chrome.com/blog/scrolling-intervention); iOS 11.3 [WebKit](https://bugs.webkit.org/show_bug.cgi?id=175346)). `preventDefault` in them is ignored unless you pass `{passive:false}`.
- `-webkit-touch-callout:none` stops the long-press callout [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/-webkit-touch-callout). Write `user-select` together with `-webkit-user-select` [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/user-select). `overscroll-behavior` works on iOS 16+ [caniuse](https://caniuse.com/css-overscroll-behavior).
- No web API can hide or delay the home indicator; WebKit closed the request as INVALID in April 2024 [WebKit](https://bugs.webkit.org/show_bug.cgi?id=272391).

## 4. Orientation, fullscreen, standalone, safe areas
- `screen.orientation.lock()` is unsupported in iOS Safari up to 27.3 and supported in Chrome Android [caniuse](https://caniuse.com/mdn-api_screenorientation_lock). It usually requires fullscreen, and sandboxed frames need `allow-orientation-lock` [MDN](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock).
- Element fullscreen works on iPad only, not iPhone. MDN's compatibility note says so, and an October 2026 report cites it [GitHub](https://github.com/getsentry/show-and-tell-cf/issues/34); caniuse shows "partial" up to 27.3 [caniuse](https://caniuse.com/mdn-api_element_requestfullscreen). It needs a recent user gesture (transient activation) [MDN](https://developer.mozilla.org/en-US/docs/Web/Security/User_activation), and iframes need `allow="fullscreen"` [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe).
- On iOS 26, every site added to the Home Screen opens as a web app; Apple says there are "zero requirements for installability" [WebKit](https://webkit.org/blog/17333/webkit-features-in-safari-26-0/). This is the only way to get a screen without browser UI on iPhone.
- Open bugs as of December 2026: Home Screen apps on iOS 26.3–27.3 lose the status-bar height. In landscape `innerHeight` is 371 of 430 pt, and the result depends on `apple-mobile-web-app-status-bar-style` when the icon was added [WebKit](https://bugs.webkit.org/show_bug.cgi?id=313800) [WebKit](https://bugs.webkit.org/show_bug.cgi?id=336512).
- Use `viewport-fit=cover` with `env(safe-area-inset-*)` [WebKit](https://webkit.org/blog/7929/designing-websites-for-iphone-x/).

## 5. Audio & haptics
- An AudioContext created before any user gesture starts `suspended`; call `resume()` after a gesture [Chrome](https://developer.chrome.com/blog/autoplay). For touch, the gesture counts on `pointerup`/`touchend`, not on `pointerdown`/`touchstart`. Web Audio needs the page to have had a user gesture at some point (sticky activation) [MDN](https://developer.mozilla.org/en-US/docs/Web/Security/User_activation).
- iOS: leaving the page or locking the phone puts the context in `interrupted`; call `resume()` [MDN](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/state). It can stay stuck there (open bug, iOS 17) [WebKit](https://bugs.webkit.org/show_bug.cgi?id=273511).
- The silent switch mutes Web Audio because the default session type is "ambient". `navigator.audioSession.type='playback'` keeps sound playing. A WebKit bug comment says this works from iOS 17 [WebKit](https://bugs.webkit.org/show_bug.cgi?id=237322); caniuse says 16.4+, and Chrome has no support [caniuse](https://caniuse.com/mdn-api_navigator_audiosession). The catch is that `playback` pauses other apps' audio [MDN](https://developer.mozilla.org/en-US/docs/Web/API/AudioSession/type).
- `navigator.vibrate` is missing in iOS Safari up to 27.3 and present in Chrome Android [caniuse](https://caniuse.com/mdn-api_navigator_vibrate). It needs a prior user gesture (sticky activation) [MDN](https://developer.mozilla.org/en-US/docs/Web/Security/User_activation).

## 6. Storage & sandboxed iframes
- Safari's tracking prevention (ITP) deletes script-written storage (localStorage, IndexedDB, service worker caches) after 7 days of Safari use with no interaction on the site. Home Screen apps keep their own day counter, and WebKit does not expect them to lose data [WebKit](https://webkit.org/blog/10218/full-third-party-cookie-blocking-and-more/).
- Safari 17+: one origin can use up to about 60% of disk and all origins together up to 80%. Eviction removes whole origins, least recently used first. `persist()` is granted by heuristics, for example for a Home Screen app [WebKit](https://webkit.org/blog/14403/updates-to-storage-policy/). Cross-origin frames get about 1/10 of the parent's quota. localStorage holds 5 MiB, then throws `QuotaExceededError` [MDN](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria).
- Storage in a third-party iframe is partitioned by the top-level site (Chrome 115+; Safari and Firefox have similar protections) [Chrome](https://developer.chrome.com/docs/privacy-security/storage-partitioning).
- A `sandbox` without `allow-same-origin` gives the frame a special origin, "potentially preventing access to data storage" [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe). Chromium's docs say a cross-origin iframe without `allow="autoplay"` means the AudioContext "will never be allowed to run" [Chromium](https://www.chromium.org/audio-video/autoplay).
- **claude.ai artifact host.** I read the claude-artifacts tools today (`guide` topic "pages" and `describe_capabilities`, runtime contract 0.2.111):
  - The page runs in a sandboxed frame with a content security policy. Media can only come from `data:` or `blob:` URIs.
  - Fetches to other hosts, `alert`/`prompt` and device motion are blocked.
  - Fullscreen, pointer lock and audio work only from click handlers and may be refused.
  - localStorage and IndexedDB "may be missing or throw".
  - Durable per-user data goes through the `db` capability at `data/users/<id>`. It also needs the `user` capability, returns null when signed out, and holds 100 MB.
  - `ui:{claims:"all"}` removes the platform's Share/Comment row, which the guide suggests for games.
  - Publishing a new version reloads every open copy of the page; save game state with `claude.hot.snapshot`.
  - Use `viewport-fit=cover` only together with safe-area padding, because the Claude iOS app draws such pages under its top bar.

## 7. Line of sight, lighting, AI
- 2D visibility [RedBlob](https://www.redblobgames.com/articles/visibility/):
  - Treat walls as line segments and sweep wall endpoints in angle order, keeping a set of "open" walls the sweep line crosses.
  - The nearest open wall is the visible one. Each time it changes, emit a triangle.
  - For several lights, take the union of their results. Clip by a circle or cone for a flashlight field of view.
  - Shadows come out hard. For speed, render the light map at lower resolution or draw subtractive shadow quads instead.
  - The same query can find cover for the AI.
- Sight & Light [ncase](https://ncase.me/sight-and-light/): cast rays only to unique segment endpoints, plus two more at ±0.00001 rad, and sort the hits by angle to get the polygon. Soft shadows come from 11 polygons with offset origins, which costs 11×.
- Grid line of sight [RedBlob](https://www.redblobgames.com/grids/line-drawing/): an interpolated line walk is no slower than Bresenham. "Supercover" lines catch every tile the line touches. Allow a diagonal step only if both orthogonal steps are clear.
- A*: use a binary heap, arrays indexed by tile id, early exit and reused buffers. Exploring fewer nodes is the biggest speedup [RedBlob](https://www.redblobgames.com/pathfinding/a-star/implementation.html).
  - Heuristics: Manhattan for 4-way grids, octile `D*(dx+dy)+(D2-2*D)*min(dx,dy)` for 8-way. Break ties with `h*=1.001` [Amit](http://theory.stanford.edu/~amitp/GameProgramming/Heuristics.html).
  - When many agents head to one goal, compute one flow field instead of running A* for each [RedBlob](https://www.redblobgames.com/pathfinding/tower-defense/).

## Recommendations & pitfalls
- **Tap-to-start screen:** in its `pointerup`/`touchend`/`click` handler, create or resume the AudioContext. On Android, also try `requestFullscreen()` then `screen.orientation.lock('landscape')`, inside try/catch. The same tap lifts Safari's 30 fps cap for cross-origin iframes.
- **iPhone:** show a "rotate your device" overlay in portrait and suggest Add to Home Screen. Size the canvas from `innerWidth`/`innerHeight` or `visualViewport` on every resize and orientation change, then measure again after a short delay. Never trust `screen.*`.
- **Plan for 30 fps:** run the simulation at a fixed 60 Hz with interpolated rendering. Step DPR down 2 → 1.5 → 1 based on measured CPU milliseconds per frame, not on frame interval, because the Low Power Mode and iframe caps look like slow hardware.
- **Layers:** pre-render the map in chunks of at most 1024², and free old chunks by shrinking them to 1×1. Keep separate dynamic and HUD layers, use a sprite atlas and integer coordinates, and allocate nothing per frame (pools, typed arrays).
- **Lighting:**
  - Draw darkness into a buffer at ½–¼ resolution.
  - Cut out the visibility polygon with `destination-out` using a cached radial-gradient sprite.
  - Scale the buffer up with smoothing on, which gives a free blur.
  - Never use `ctx.filter`, `shadowBlur`, `destination-in` or `source-in`.
  - Merge tile edges into segments, cull to the view radius, and recompute only when something moves.
- **AI:** grid A* on typed arrays, spread over several frames or run in a Worker; line-walk line of sight; one shared flow field toward the player or the extraction points.
- **Input:**
  - Listen for pointer events on the canvas only, with pointer capture.
  - CSS: `touch-action:none`, `-webkit-touch-callout:none`, `user-select:none` plus `-webkit-user-select:none`, `overscroll-behavior:none`, and a fixed body.
  - Pass `{passive:false}` wherever you call `preventDefault`, and treat `pointercancel` as a release.
  - Keep the virtual sticks inside the safe-area insets and away from the bottom edge.
- **Lifecycle:** on `visibilitychange`, pause the simulation, the raid timer and the audio. On return, redraw cached layers (iOS fires no `contextlost`) and resume audio then or on the next tap.
- **Audio:** synthesize sound effects in code, so there are no asset files and no content-policy problems. Optionally offer a "sound in silent mode" toggle that sets `audioSession.type='playback'`, with feature detection.
- **Haptics:** call `vibrate` only after feature detection; it only works on Android.
- **Saves:** store versioned JSON behind try/catch with an in-memory fallback. Inside the artifact, keep the stash in `db`. Offer a copy/paste export code, and call `navigator.storage.persist()` where it is available.
- **Test on:** iPhone in a Safari tab, as a Home Screen app, inside the artifact, and with Low Power Mode on; plus a mid-range Android phone.