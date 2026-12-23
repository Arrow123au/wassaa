// The whole game with nothing but a controller in the hands (made up: navigator.getGamepads is replaced before the page starts).
//   play   title → hub → 倉庫 (card, quick move, an item in the hand) → raid (sticks, triggers, every button, a box, wounds, a throw,
//          the map, the pause, the controller unplugged) → result → hub, and the finger takes over
//   shop   several of a thing bought, the settings: another button for an action, the signs, ○ and × changed over
//   reach  on every screen of the hub each thing that can be pressed is reached by the ring from where it starts
// node tests/pad.e2e.mjs [--port=8799] [--size=844x390,…] [--part=play,shop,reach] [--shots]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const opt = (k, d) => process.argv.find((v) => v.startsWith('--' + k + '='))?.slice(k.length + 3) ?? d;
const port = Number(opt('port', 8799)), base = 'http://localhost:' + port + '/index.html?dev=1&seed=74&fog=light';
const sizes = opt('size', '844x390,390x844,568x320,320x568,1280x800').split(',').map((s) => s.split('x').map(Number)), parts = opt('part', 'play,shop,reach').split(',');
const shots = process.argv.includes('--shots'), dir = root + '.shots/pad/';
if (shots) mkdirSync(dir, { recursive: true });

const IX = { cross: 0, circle: 1, square: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, create: 8, options: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15, ps: 16, touch: 17 };
const ID = 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)';
let passed = 0, failed = 0;

const up = async () => { try { return (await fetch(base)).ok; } catch (e) { return false; } };
let server = null;
if (!(await up())) {
  server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 80 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));
}
const browser = await chromium.launch();

/** A page of its own with a controller that shows itself, as in a browser, at its first press. */
async function open(w, h, part) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 1000, isMobile: w < 1000, deviceScaleFactor: 1 });
  const page = await ctx.newPage(), errors = [], tag = part + ' ' + w + 'x' + h;
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript((id) => {
    window.__shakes = 0;
    window.__pad = { id, index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })), vibrationActuator: { playEffect: () => { window.__shakes++; return Promise.resolve('complete'); } } };
    window.__padOn = false;
    // the line at the foot, whenever it changes: what does not fit has to go, not to be cut off
    window.__cut = null;
    const watch = () => {
      const b = document.getElementById('padbar');
      if (!b) { setTimeout(watch, 20); return; }
      window.__cut = [];
      new MutationObserver(() => {
        const q = b.getBoundingClientRect();
        if (b.checkVisibility() && [...b.children].some((e) => { const r = e.getBoundingClientRect(); return r.left < q.left + 2 || r.right > q.right - 2; })) window.__cut.push(b.innerText.replace(/\s+/g, ' ').trim());
      }).observe(b, { childList: true, attributes: true });
    };
    watch();
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => (window.__padOn ? [window.__pad, null, null, null] : [null, null, null, null]) });
    /**
     * Where the d-pad leads from where the ring is. With a goal: the first direction to press on the shortest way there ('' it is there, 'none');
     * without: the set of all things that are reached. `go(el)`: called for each (it scrolls the lists); `lanes`: come to an item along each of its rows and columns.
     */
    window.__ways = (goal, go = null, lanes = true) => {
      const N = window.__fog.PadNav, ids = new Map(), id = (e) => { if (!ids.has(e)) ids.set(e, ids.size); return ids.get(e); };
      const key = (e, l) => id(e) + (l && lanes ? ':' + Math.round(l.x / 12) + ',' + Math.round(l.y / 12) : '');
      if (!N.cur || N.cur === goal) return goal ? (N.cur ? '' : 'none') : new Set();
      const q = [[N.cur, N.lane, '']], been = new Set([key(N.cur, N.lane)]), got = new Set([N.cur]);
      while (q.length) {
        const [e, l, first] = q.shift();
        if (!e.isConnected) continue;
        if (go) go(e);
        for (const d of ['up', 'down', 'left', 'right']) {
          const to = N.way(e, d, l), k = to && key(...to);
          if (!to || been.has(k)) continue;
          if (to[0] === goal) return first || d;
          been.add(k); got.add(to[0]); q.push([...to, first || d]);
        }
      }
      return goal ? 'none' : got;
    };
  }, ID);
  let n = 0;
  const P = {
    page, errors, w, h,
    ev: (f, a) => page.evaluate(f, a),
    check(name, ok, detail) { if (ok) passed++; else failed++; console.log((ok ? 'PASS ' : 'FAIL ') + tag + ': ' + name + (ok || detail === undefined ? '' : '  [' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) + ']')); },
    frames: (k = 2) => page.evaluate((k) => new Promise((r) => { const f = () => (k-- > 0 ? requestAnimationFrame(f) : r()); f(); }), k),
    wait: (ms) => page.waitForTimeout(ms),
    set: (b, v = 1) => page.evaluate(([i, v]) => { const q = window.__pad.buttons[i]; q.value = v; q.pressed = v > 0.05; }, [IX[b], v]),
    stick: (l, r) => page.evaluate(([l, r]) => { if (l) window.__pad.axes.splice(0, 2, ...l); if (r) window.__pad.axes.splice(2, 2, ...r); }, [l, r]),
    async hit(b, after = 0) { await P.set(b, 1); await P.frames(2); await P.set(b, 0); await P.frames(2); if (after) await P.wait(after); },
    /** Until something holds in the page; false when it does not come. */
    until: (f, a, ms = 5000) => page.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false),
    /** What the ring is around. */
    at: () => page.evaluate(() => { const e = window.__fog.PadNav.cur; return e ? { cls: String(e.className?.baseVal ?? e.className), text: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60), data: { ...e.dataset }, item: e._it ? e._it.id : '' } : null; }),
    legend: () => page.evaluate(() => { const b = document.getElementById('padbar'); return b && b.classList.contains('on') && b.checkVisibility() ? b.innerText.replace(/\s+/g, ' ').trim() : ''; }),
    quiet: () => P.until(() => !document.body.classList.contains('scr-fresh')),
    shot: async (k) => { if (shots) await page.screenshot({ path: dir + part + w + '-' + String(n++).padStart(2, '0') + '-' + k + '.png' }); },
    /** Carry the ring to a thing with the d-pad, by the shortest way there is. */
    async to(sel) {
      for (let i = 0; i < 60; i++) {
        const d = await page.evaluate((s) => { const all = window.__fog.PadNav.things(), goal = [...document.querySelectorAll(s)].find((e) => all.includes(e)); return goal ? window.__ways(goal) : 'none'; }, sel);
        if (d === '') return true;
        if (d === 'none') return false;
        await P.hit(d);
      }
      return false;
    },
    async press(sel, after = 120) { const ok = await P.to(sel); if (ok) await P.hit('cross', after); return ok; },
  };
  await page.goto(base);
  await P.until(() => window.__fog && window.__fog.G.screen === 'title', null, 20000);
  await P.quiet();
  return P;
}

/** Title → hub. The press that wakes the controller starts nothing. */
async function enter(P) {
  const before = await P.ev(() => ({ word: document.querySelector('.ti-start-tx').textContent, ring: !!document.querySelector('#padring.on, #padbar.on'), cls: document.body.className }));
  P.check('without a controller there is nothing to see of it', !/×/.test(before.word) && !before.ring && !/\bpad/.test(before.cls), before);
  await P.ev(() => { const q = window.__pad.buttons[0]; q.value = 1; q.pressed = true; window.__padOn = true; });
  const woke = await P.until(() => window.__fog.Pad.state.used);
  await P.set('cross', 0); await P.frames(3);
  const s = await P.ev(() => ({ scr: window.__fog.G.screen, sign: document.querySelector('.ti-start-tx [data-pg="ok"] svg') !== null, ring: document.getElementById('padring').classList.contains('on') }));
  P.check('the first press shows the ring and 「×で開始」, and nothing else', woke && s.scr === 'title' && s.sign && s.ring, s);
  await P.hit('cross');
  P.check('× starts', await P.until(() => window.__fog.G.screen === 'hub'));
  await P.quiet();
}

/** A player who has been at it for a while: Lv 14, a full 倉庫, gear, wounds, a radio record, a found investigation. */
async function rich(P) {
  await P.ev(async () => {
    const F = window.__fog, [cfg, items, inv, iu] = await Promise.all(['config', 'data/items', 'game/inventory', 'game/itemutil'].map((f) => import('/js/' + f + '.js')));
    F.reset();
    const p = F.G.profile, L = p.loadout;
    p.xp = cfg.XP.levels[13]; p.level = 14; p.credits = 180000; p.stats.raids = 23; p.stats.survived = 11; p.flags.tutorial = false; p.settings.vol = 0;
    const { NEWS } = await import('/js/ui/news.js'); p.flags.news = NEWS.id;
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, kinds = {}, all = Object.values(items.ITEMS).filter((d) => d && d.id && !d.missing);
    for (const d of all) (kinds[d.type] ||= []).push(d);
    for (const k in kinds) for (let i = 0; i < 5; i++) { const d = kinds[k][Math.floor(rnd() * kinds[k].length)]; if (d.w * d.h <= 12) inv.autoPlace(p.stash, iu.newItem(d.id, d.stack ? { n: Math.min(d.stack, 12) } : {})); }
    const one = (f) => { const l = all.filter(f); return iu.newItem(l[Math.floor(rnd() * l.length)].id); };
    L.primary = one((d) => d.type === 'weapon' && d.slot === 'primary');
    for (const s of ['armor', 'helmet', 'rig', 'backpack']) L[s] = one((d) => d.type === s);
    F.App.save(); F.Screens.show('hub', {}); F.Screens.refresh();
  });
  await P.wait(150); await P.quiet(); await P.hit('l3');
}

// ------------------------------------------------------------------ play
async function play(P) {
  const { page, check, hit, set, stick, wait, until, ev, at, shot } = P;
  await enter(P);
  await ev(() => { const F = window.__fog; F.reset(); F.G.profile.flags.tutorial = false; F.G.profile.settings.vol = 0; F.Screens.show('hub', {}); });
  await wait(100); await P.quiet(); await hit('l3');
  const tab = () => ev(() => window.__fog.Screens.tab), seenTabs = [await tab()], lines = [await P.legend()];
  for (let i = 0; i < 6; i++) { await hit('r1', 60); seenTabs.push(await tab()); lines.push(await P.legend()); }
  await hit('r1', 60); const round = await tab(); await hit('l1', 60); const last = await tab(); await hit('r1', 60);
  check('R1 and L1 turn all seven tabs over, round and round', new Set(seenTabs).size === 7 && round === seenTabs[0] && last === seenTabs[6], { seenTabs, round, last });
  check('the line at the foot says what the buttons do, and "back" only where there is something to go back to', lines.every((l, i) => /タブ/.test(l) && /(決定|調整|詳細)/.test(l) && (seenTabs[i] === 'stash' || /戻る/.test(l) === (seenTabs[i] !== 'deploy'))), lines);

  // ---- the 倉庫: card, quick move, an item in the hand
  await hit('r1', 200);
  const own = () => ev(() => { const p = window.__fog.G.profile, L = p.loadout; return JSON.stringify([p.stash.items.map((i) => [i.it.id, i.x, i.y, i.r]), Object.entries(L).map(([k, v]) => [k, v && v.id, v && v.grids && v.grids.map((g) => g.items.map((i) => i.it.id)), v && v.items && v.items.map((i) => i.it.id)])]); });
  const item = await P.to('.inv-stash .ii, .inv-root .ii');
  let a = await at();
  const word = await P.legend();
  await hit('cross', 150);
  const card = await ev(() => !!window.__fog.Bags.s.cardEl);
  await shot('card');
  await hit('circle', 150);
  check('倉庫: × opens the card of the item in the ring, ○ closes it and the ring is back on it', item && a.item && card && (await at())?.item === a.item && /詳細.*持つ/.test(word), { a, card, now: await at(), word });
  const was = await own();
  await hit('triangle');
  const drag = () => ev(() => { const d = window.__fog.Bags.drag; return d ? { x: Math.round(d.left), y: Math.round(d.top), rot: d.rot, ok: !!(d.target && d.target.ok) } : null; });
  const d0 = await drag();
  await hit('down'); await hit('down'); await hit('right');
  const d1 = await drag();
  await shot('hand');
  await hit('circle', 250);
  check('倉庫: △ takes it into the hand, the d-pad carries it, ○ puts it back where it was', !!d0 && !!d1 && (d1.x !== d0.x || d1.y !== d0.y) && (await drag()) === null && (await own()) === was, { d0, d1, same: (await own()) === was });
  await hit('triangle'); await hit('r2'); const d2 = await drag(); await hit('cross', 250);
  const moved = await own();
  check('倉庫: L2 and R2 take it to the next free place, × puts it down there', !!d2 && d2.ok && (await drag()) === null && moved !== was && (await at())?.item === a.item, { d2, changed: moved !== was, now: await at() });
  await hit('square', 250);
  check('倉庫: □ moves it on at once', (await own()) !== moved);

  // ---- into the raid
  await ev(() => { const F = window.__fog; F.reset(); F.G.profile.flags.tutorial = false; F.G.profile.settings.vol = 0; F.Screens.show('hub', {}); });
  await wait(100); await P.quiet(); await hit('l3'); await hit('l1', 250);
  a = await at();
  check('出撃 is where the ring starts', /primary|dp-go/.test(a?.cls || '') || /出撃する/.test(a?.text || ''), a);
  await hit('cross');
  check('× goes into the raid', await until(() => window.__fog.G.raid && window.__fog.G.screen === 'raid' && window.__fog.G.raid.state === 'play', null, 9000));
  await ev(() => { const r = window.__fog.G.raid; r.actors = [r.player]; r.spawnAI = () => null; r.player.god = true; });     // alone
  await wait(500); await hit('l2', 100); await shot('raid');
  check('raid: no ring, no line at the foot, no touch controls', await ev(() => !document.querySelector('#padring.on, #padbar.on') && !document.querySelector('.tc-layer.is-show')));

  const q = () => ev(() => { const F = window.__fog, r = F.G.raid, p = r.player, i = F.Input.state; return { x: p.x, y: p.y, mode: p.sneaking || p.sneak ? 'sneak' : p.sprinting ? 'sprint' : 'walk', ammo: p.ammoInMag(), reload: !!p.reload, wi: p.wi, heal: !!p.heal, aim: i.aimActive, fire: i.fire, sneak: i.sneak, sprint: i.sprint, throwOn: i.throwAim.on, thrown: r.thrown.length, paused: !!r.paused, bags: F.InvUI.isOpen(), map: F.HUD.mapOpen(), modal: document.getElementById('modal').classList.contains('on') }; });
  // to an open spot first: the ways to walk are measured, not the walls
  const open = await ev(() => {
    const r = window.__fog.G.raid, p = r.player, X = Math.floor(p.x / 32), Y = Math.floor(p.y / 32);
    let best = null, low = 1e9;
    for (let y = 3; y < r.map.h - 3; y++) for (let x = 8; x < r.map.w - 8; x++) {
      const d = Math.hypot(x - X, y - Y);
      if (d >= low) continue;
      let free = true;
      for (let i = -6; free && i <= 6; i++) for (let j = -2; j <= 2; j++) if (!r.map.walkable(x + i, y + j)) { free = false; break; }
      if (free) { low = d; best = [x, y]; }
    }
    if (best) { p.x = (best[0] + 0.5) * 32; p.y = (best[1] + 0.5) * 32; }
    return best;
  });
  await wait(120);
  const pace = async (x, l3) => { await stick([x, 0]); await wait(60); if (l3) await hit('l3'); const u = await q(); await wait(450); const v = await q(); await stick([0, 0]); await wait(120); return { d: Math.abs(v.x - u.x), s: v.sprint }; };
  const slow = await pace(0.4), walk = await pace(-1), fast = await pace(1, true);
  check('raid: the left stick, tilted a little, pushed all the way, and with L3', slow.d > 3 && slow.d < walk.d * 0.75 && walk.d < fast.d * 0.9 && fast.s, { open, slow, walk, fast });
  await hit('circle'); const low = (await q()).sneak; await hit('circle');
  check('raid: ○ goes low and up again', low && !(await q()).sneak);
  let s0 = await q();
  await set('l2', 1); await wait(120); const aim = await q(); await stick(null, [0, -1]); await wait(120);
  await set('r2', 1); await wait(160); await set('r2', 0); await stick(null, [0, 0]); await set('l2', 0); await wait(200);
  let s1 = await q();
  check('raid: L2 aims, R2 fires', aim.aim && !aim.fire && aim.ammo === s0.ammo && s1.ammo < s0.ammo, { s0: s0.ammo, s1: s1.ammo, aim: aim.aim });
  await hit('square'); const rl = (await q()).reload;
  check('raid: □ reloads', rl && (await until((n) => window.__fog.G.raid.player.ammoInMag() > n, s1.ammo, 6000)));
  check('raid: it shakes', (await ev(() => window.__shakes)) > 0);

  for (const [open, shut, key] of [['up', 'up', 'map'], ['create', 'circle', 'map'], ['right', 'circle', 'bags'], ['touch', 'touch', 'bags'], ['down', 'circle', 'bags']]) {
    await hit(open, 250); const u = await q(); if (open === 'up' || open === 'down') await shot(open === 'up' ? 'map' : 'body');
    await hit(shut, 300); const v = await q();
    check('raid: ' + open + ' opens the ' + key + ', ' + shut + ' closes it and does nothing else', u[key] && !v[key] && !v.sneak && !v.paused && !v.modal, { u: u[key], v });
  }
  const g0 = await ev(() => document.querySelector('.ht-name, .ht-pill, .ht-guide')?.closest('#hud')?.querySelector('.ht-name')?.textContent); await hit('left', 120);
  const g1 = await ev(() => document.querySelector('.ht-name')?.textContent);
  check('raid: ← shows the way to another exit', !!g0 && g0 !== g1, { g0, g1 });

  // ---- a box
  const box = await ev(async () => {
    const r = window.__fog.G.raid, p = r.player;
    for (const c of r.containers.filter((x) => !x.lock && x.grid.items.length > 2)) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      p.x = (c.tx + 0.5 + dx * 1.2) * 32; p.y = (c.ty + 0.5 + dy * 1.2) * 32;
      await new Promise((s) => setTimeout(s, 130));
      if (r.interactTarget && r.interactTarget.obj === c) { window.__box = c; return c.grid.items.length; }
    }
    return 0;
  });
  const prompt = await ev(() => !!document.querySelector('.hud-prompt [data-pg="do:interact"] svg, .hud-prompt .hp-key svg'));
  await shot('prompt');
  await hit('cross', 300);
  const dark = await ev(() => { const e = window.__fog.PadNav.cur; return !!e && e.matches('.iq, .ii'); });
  const found = await until(() => { const e = window.__fog.PadNav.cur; return e && e._it && window.__box.grid.items.some((i) => i.it === e._it); }, null, 9000);
  await shot('box');
  const carried = () => ev(() => window.__fog.G.raid.player.carriedGrids().reduce((n, g) => n + g.items.length, 0));
  const n0 = await carried(), b0 = await ev(() => window.__box.grid.items.length);
  await hit('square', 250);
  const b1 = await ev(() => window.__box.grid.items.length);
  check('raid: × opens a box, the ring waits for what is found in it, □ takes it', box > 2 && prompt && dark && found && b1 === b0 - 1, { box, prompt, dark, found, b0, b1, n0, n1: await carried() });
  await hit('l2'); const mine = await at(); await hit('r2'); const theirs = await at();
  check('raid: L2 and R2 go from part to part', !!mine && !!theirs && JSON.stringify(mine) !== JSON.stringify(theirs), { mine, theirs });
  await hit('options', 300);
  s1 = await q();
  check('raid: Options closes the bags, it does not pause behind them', !s1.bags && !s1.modal, s1);

  // ---- wounds, a throw
  await ev(() => { const p = window.__fog.G.raid.player; p.god = false; p.body.light.larm = 60; p.body.hp.larm = 12; p.hp = 200; });
  await wait(400); await hit('l1', 250); const h1 = (await q()).heal; await hit('l1', 250);
  check('raid: L1 treats the worst wound, L1 again stops it', h1 && !(await q()).heal);
  await ev(async () => { const [iu, m] = await Promise.all([import('/js/game/itemutil.js'), import('/js/data/items.js')]), F = window.__fog; F.give(Object.values(m.ITEMS).find((d) => d.type === 'throw' && d.rarity < 3).id, 1); F.give(Object.values(m.ITEMS).filter((d) => d.type === 'throw' && d.rarity < 3)[1].id, 1); return iu; });
  await wait(1100);
  await set('r1', 1); await wait(120); await stick(null, [0.7, -0.4]); await wait(150); const t1 = await q(); await shot('throw');
  await hit('circle', 80); const t2 = await q(); await set('r1', 0); await wait(150); const t3 = await q();
  await set('r1', 1); await wait(150); await set('r1', 0); await stick(null, [0, 0]);
  const thrown = await until(() => window.__fog.G.raid.thrown.length > 0, null, 3000);
  check('raid: R1 held aims the throw, ○ calls it off without going low, letting go throws', t1.throwOn && !t2.throwOn && !t2.sneak && t3.thrown === 0 && thrown, { t1: t1.throwOn, t2: t2.throwOn, sneak: t2.sneak, t3: t3.thrown, thrown });
  await ev(() => { window.__fog.G.raid.player.god = true; });

  // ---- the pause, unplugged and plugged in again
  await hit('options', 350); s0 = await q(); a = await at(); const clock = await ev(() => window.__fog.G.raid.t);
  await shot('pause');
  await hit('cross', 350); s1 = await q();
  check('raid: Options pauses, the ring is on 再開, × goes on (and opens nothing)', s0.modal && s0.paused && /再開/.test(a?.text) && !s1.paused && !s1.modal && !s1.bags, { s0, a, s1, clock });
  await hit('options', 350); await hit('circle', 350); s1 = await q();
  check('raid: ○ goes on, too, and nobody goes low', !s1.paused && !s1.modal && !s1.sneak, s1);
  await ev(() => { window.__padOn = false; });
  const off = await until(() => window.__fog.G.raid.paused && /接続が切れ/.test(document.getElementById('modal').textContent));
  await shot('unplugged');
  const inHand = await ev(() => ({ touch: window.__fog.Input.state.touch, hud: document.getElementById('hud').classList.contains('touch'), coarse: matchMedia('(pointer: coarse)').matches }));
  check('raid: without it a phone shows its own buttons again, a computer none', inHand.touch === inHand.coarse && inHand.hud === inHand.coarse, inHand);
  await ev(() => { window.__padOn = true; });
  const back = await until(() => /接続しました/.test(document.getElementById('modal').textContent));
  await hit('cross', 200); const p1 = await q(); await hit('cross', 350); const p2 = await q();
  check('raid: unplugged it stops and says why; plugged in again the first press only shows the ring, the second goes on', off && back && p1.paused && !p2.paused, { off, back, p1: p1.paused, p2: p2.paused });

  // ---- out, and home
  await ev(() => window.__fog.extract());
  check('the result comes', await until(() => window.__fog.G.screen === 'result', null, 9000));
  await P.quiet(); await wait(300); await hit('l3', 1500); await shot('result');
  for (let i = 0; i < 12 && !(await until(() => /拠点へ|倉庫へ/.test(window.__fog.PadNav.cur?.textContent || ''), null, 60)); i++) await hit('down', 40);
  a = await at(); await hit('cross');
  check('× on 「' + (a?.text || '') + '」 leads home', /拠点へ|倉庫へ/.test(a?.text || '') && (await until(() => window.__fog.G.screen === 'hub')), a);
  await P.quiet(); await wait(200);
  // the finger takes over: no ring, no line, words for a finger
  const c = await ev(() => { const r = document.querySelector('#scr-hub .hub-tab[data-tab="records"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  if (P.w < 1000) await page.touchscreen.tap(...c); else await page.mouse.click(...c);
  await wait(200);
  check('a tap puts the ring and the line away', await ev(() => !document.querySelector('#padring.on, #padbar.on') && !document.body.classList.contains('pad') && !document.body.classList.contains('padmenu') && window.__fog.Screens.tab === 'records'));
  await hit('down'); const r1 = await ev(() => document.getElementById('padring').classList.contains('on'));
  check('a press brings them back', r1);
}

// ------------------------------------------------------------------ shop and settings
async function shop(P) {
  const { check, hit, set, wait, ev, at, shot, to, press } = P;
  await enter(P); await rich(P);
  for (let i = 0; i < 3; i++) await hit('r1', 80);
  const cr = () => ev(() => window.__fog.G.profile.credits);
  const go = (await press('.hub-pane:not([hidden]) [data-act="who"][data-id="nagi"]', 200)) && (await press('.hub-pane:not([hidden]) [data-act="offer"], .hub-pane:not([hidden]) [data-act="buy"]', 350));
  const plus = await to('#modal [data-act="more"], #modal [data-a="more"]');
  const many = () => ev(() => Number((document.querySelector('#modal .qty').textContent.match(/\d+/) || [0])[0]));
  const m0 = plus ? await many() : 0;
  await hit('cross', 60); const m1 = plus ? await many() : 0;
  await set('cross', 1); await wait(900); await set('cross', 0); await wait(80); const m2 = plus ? await many() : 0;
  await shot('many');
  const end = await ev(() => { const e = document.querySelector('#modal [data-act="more"], #modal [data-a="more"]'); return { full: e.disabled, ring: window.__fog.PadNav.cur === e }; });
  check('取引: the ring gets to a trader, a thing and ＋; × takes one more, held it goes on to the last there is, and the ring stays', go && plus && m1 === m0 + 1 && (m2 > m1 + 3 || (m2 > m1 && end.full)) && end.ring, { go, plus, m0, m1, m2, end });
  const c0 = await cr(), buy = await press('#modal .btn.primary', 400), c1 = await cr();
  check('取引: 買う is reached from ＋, and × pays', buy && c1 < c0, { buy, c0, c1 });
  await hit('circle', 250);
  check('取引: ○ closes the card, the ring is back on the shelf', await ev(() => !document.getElementById('modal').classList.contains('on') && !!window.__fog.PadNav.cur && document.querySelector('.hub-pane:not([hidden])').contains(window.__fog.PadNav.cur)));

  await hit('options', 250);
  check('Options opens the settings of the hub', (await ev(() => window.__fog.Screens.tab)) === 'settings');
  const map = () => ev(() => { const m = window.__fog.Pad.map, s = window.__fog.G.profile.settings.padMap; return [m.reload, m.swap, s && s.reload, s && s.swap]; });
  const op = await press('.st-bind summary', 200), ask = await press('[data-st="bind"][data-k="reload"]', 250);
  const word = await ev(() => document.querySelector('[data-st="bind"][data-k="reload"]')?.textContent);
  await shot('bind');
  await hit('triangle', 450);
  const m = await map();
  check('設定: a button is given to 装填 by pressing it, and the two change places', op && ask && /押/.test(word) && m.join() === 'triangle,square,triangle,square', { op, ask, word, m });
  const un = await press('.st-unbind', 250);
  check('設定: 標準に戻す', un && (await map()).join() === 'square,triangle,,', await map());
  const signs = [];
  for (const v of ['xbox', 'nin', 'ps']) { await ev((v) => { const F = window.__fog; F.G.profile.settings.padSigns = v; F.App.applySettings(); }, v); await wait(380); signs.push(await ev(() => ['ok', 'back'].map((s) => document.querySelector('.hub-pane:not([hidden]) [data-pg="' + s + '"]').getAttribute('aria-label')).join('') + ' ' + [...document.querySelectorAll('#padbar text')].map((e) => e.textContent).join(' '))); }
  check('設定: the signs of the three makers, in the texts and at the foot', /^AB .*LB RB/.test(signs[0]) && /^AB .*L R/.test(signs[1]) && /^×丸 .*L1 R1/.test(signs[2]), signs);
  await ev(() => { const F = window.__fog; F.G.profile.settings.padSwap = true; F.App.applySettings(); }); await wait(350);
  const t0 = await ev(() => window.__fog.Screens.tab); await hit('cross', 200); const t1 = await ev(() => window.__fog.Screens.tab);
  check('設定: ○ and × changed over: × goes back', t0 === 'settings' && t1 !== 'settings', { t0, t1 });
  await shot('swapped');
}

// ------------------------------------------------------------------ reach
const T = (i) => ({ all: '[role="tab"]:not(.hub-tab)', i }), who = (i) => ({ all: '[data-act="who"]', i }), mod = (i) => ({ all: '[data-act="mod"]', i });
const mode = (v) => '[data-act="mode"][data-v="' + v + '"]', view = (v) => '[data-act="view"][data-v="' + v + '"]';
/** name, tab, what is pressed there; `?` before the name: a screen that this size has not. */
const SCENES = [
  ['出撃', 'deploy'], ['出撃: 状態', 'deploy', '.dp-state'], ['出撃: 別の地図', 'deploy', { all: '[data-act="map"]', i: 2 }], ['出撃: 知らせ', 'deploy', '.nw'],
  ['倉庫', 'stash'], ['倉庫: 銃の詳細', 'stash', { item: 0 }], ['倉庫: 品の詳細', 'stash', { item: 14 }], ['倉庫: 絞り込み', 'stash', '[data-a="filters"]'], ['倉庫: 並べ替え', 'stash', '[data-a="order"]'], ['倉庫: 重さ', 'stash', '[data-a="load"]'], ['倉庫: まとめて売る', 'stash', '[data-a="bulk"]'], ['倉庫: 体', 'stash', '[data-a="body"]'], ['倉庫: 改造', 'stash', '.inv-bench'], ['倉庫: 一覧', 'stash', '[data-a="view"]'], ['倉庫: 検索', 'stash', '[data-a="find"], [data-a="search"]'],
  ['隠れ家', 'hideout'], ['隠れ家: 設備2', 'hideout', mod(1)], ['隠れ家: 設備3', 'hideout', mod(2)], ['隠れ家: 設備4', 'hideout', mod(3)], ['隠れ家: 設備6', 'hideout', mod(5)], ['隠れ家: 品の詳細', 'hideout', mod(0), '[data-act="item"]'],
  ['取引: 買う', 'trade', mode('buy'), who(0)], ['取引: 品', 'trade', mode('buy'), who(2), '[data-act="offer"]'], ['取引: 交換', 'trade', who(2), view('barter')], ['取引: 交換の品', 'trade', who(2), view('barter'), '[data-act="swap"], [data-act="deal"]'], ['取引: 頼みごと', 'trade', view('service')], ['取引: 2人目', 'trade', view('goods'), who(1)], ['取引: 3人目', 'trade', who(2)], ['取引: 5人目', 'trade', who(4)],
  ['取引: 売る', 'trade', mode('sell')], ['取引: 売る品', 'trade', '[data-act="look"]'], ['取引: 選んで売る', 'trade', '[data-act="pickon"]'], ['取引: また買う', 'trade', '[data-act="pickoff"]', mode('buy')],
  ['依頼', 'tasks'], ['依頼: 品', 'tasks', '[data-act="item"]'], ['?依頼: 納品', 'tasks', '[data-act="hand"]'],
  ['記録', 'records', T(0)], ['記録: 戦績', 'records', T(1)], ['記録: 図鑑', 'records', T(2)], ['記録: 図鑑の品', 'records', T(2), '[data-act="thing"]'], ['?記録: 図鑑の分類', 'records', T(2), '[data-act="kinds"]'], ['記録: 収集', 'records', T(3)], ['?記録: 収集の品', 'records', T(3), '[data-act="piece"]'], ['記録: 調査', 'records', T(4)], ['?記録: 調査の中身', 'records', T(4), '[data-act="file"]'],
  ['設定', 'settings'], ['設定: ボタンの割り当て', 'settings', '.st-bind summary'],
];
async function reach(P) {
  const { check, hit, wait, ev } = P;
  await enter(P); await rich(P);
  for (const [title, tab, ...thens] of SCENES) {
    const may = title[0] === '?', name = title.slice(may ? 1 : 0);
    await ev((t) => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; window.__fog.Screens.show('hub', {}); document.querySelector('.hub-tab[data-tab="' + t + '"]').click(); }, tab);
    await wait(90); await P.quiet();
    let miss = null;
    for (const then of thens) {
      const ok = await ev((q) => {
        const pane = document.querySelector('.hub-pane:not([hidden])');
        const el = typeof q === 'string' ? [...pane.querySelectorAll(q)].find((e) => e.checkVisibility() && e.getClientRects().length) : q.all ? pane.querySelectorAll(q.all)[q.i] : [...pane.querySelectorAll('.ii')].filter((e) => e._it)[q.item];
        if (!el || !el.checkVisibility() || !el.getClientRects().length) return '';
        if (q.item !== undefined) { window.__fog.PadNav.focus(el); return 'press'; }
        el.click();
        return 'done';
      }, then);
      if (!ok) { miss = then; break; }
      await wait(110);
      if (ok === 'press') await hit('cross', 130);
    }
    if (miss) { if (may) console.log('  –   ' + P.w + 'x' + P.h + ' ' + name + ': not on this screen'); else check(name + ': the way there', false, miss); continue; }
    await P.frames(3);
    const r = await ev(() => {
      const N = window.__fog.PadNav, start = N.cur, say = (e) => e.tagName.toLowerCase() + '.' + String(e.className?.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.') + ' "' + (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24) + '"';
      if (!start) return { n: 0, left: ['no ring'] };
      const shown = !!N.seen(start) && document.getElementById('padring').classList.contains('on'), all = N.things();
      let got = window.__ways(null, (e) => N.focus(e), false);
      if (all.some((e) => !got.has(e))) { N.focus(start); got = window.__ways(null, (e) => N.focus(e)); }
      // around none of them does it cross what is written beside it
      const over = [];
      for (const e of all) {
        N.focus(e);
        const b = N.ringOf(e);
        if (!b) continue;
        const walk = document.createTreeWalker(N.root, NodeFilter.SHOW_TEXT);
        for (let n; (n = walk.nextNode());) {
          if (!n.data.trim() || e.contains(n) || !n.parentElement.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true })) continue;
          const at = N.seen(n.parentElement), list = N.scrollerOf(n.parentElement);
          if (!at || (list && !list.contains(e))) continue;                                               // what scrolls by a thing that stands still
          const range = document.createRange(); range.selectNodeContents(n);
          const em = parseFloat(getComputedStyle(n.parentElement).fontSize);
          for (const q of range.getClientRects()) {
            const mid = (q.top + q.bottom) / 2, l = Math.max(q.left, at.l), rr = Math.min(q.right, at.r), t = Math.max(mid - em * 0.45, at.t), bt = Math.min(mid + em * 0.45, at.b);
            if (rr - l < 2 || bt - t < 2) continue;
            const top = document.elementFromPoint((l + rr) / 2, (t + bt) / 2);
            if (!top || !(top.contains(n) || n.parentElement.contains(top))) continue;                    // under the buttons at the foot of a card
            const out = Math.min(rr, b.x + b.w + 1) - Math.max(l, b.x - 1) > 1.5 && Math.min(bt, b.y + b.h + 1) - Math.max(t, b.y - 1) > 1.5;
            if (out && !(l >= b.x + 1 && rr <= b.x + b.w - 1 && t >= b.y + 1 && bt <= b.y + b.h - 1)) { over.push(say(e) + ' over "' + n.data.trim().slice(0, 16) + '"'); break; }
          }
        }
      }
      N.focus(start);
      return { n: all.length, left: all.filter((e) => !got.has(e)).map(say), shown, start: say(start), over: [...new Set(over)] };
    });
    check(name + ': the ring gets to all ' + r.n + ' things', r.shown && !r.left.length, { shown: r.shown, start: r.start, left: r.left.slice(0, 6) });
    check(name + ': and lies over no writing beside them', !r.over.length, r.over.slice(0, 8));
    await hit('circle', 60);
  }
}

const jobs = sizes.flatMap(([w, h]) => parts.map((part) => [w, h, part]));
const one = async () => {
  for (let j; (j = jobs.shift());) {
    const [w, h, part] = j, t0 = Date.now();
    let P = null;
    try {
      P = await open(w, h, part);
      await { play, shop, reach }[part](P);
    } catch (e) { failed++; console.log('FAIL ' + part + ' ' + w + 'x' + h + ': stopped  [' + String(e.message || e).split('\n')[0] + ']'); if (P) await P.page.screenshot({ path: root + '.shots/pad-stopped.png' }).catch(() => {}); }
    if (P) {
      const cut = await P.ev(() => [...new Set(window.__cut)]).catch(() => ['gone']);
      P.check('the line at the foot fits into the screen, whatever it says', cut.length === 0, cut);
      P.check('no errors on the page', P.errors.length === 0, P.errors.slice(0, 3)); await P.page.context().close();
    }
    console.log('---   ' + part + ' ' + w + 'x' + h + ' ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s');
  }
};
try { await Promise.all([one(), one(), one()]); } finally { await browser.close(); if (server) server.kill(); }
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
