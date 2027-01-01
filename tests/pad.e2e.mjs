// The whole game with nothing but a controller in the hands (made up: navigator.getGamepads is replaced before the page starts).
//   play   title → hub → 倉庫 (card, quick move, an item in the hand) → raid (sticks, triggers, every button, a box, wounds, a throw,
//          the map, the pause, the controller unplugged) → result → hub, and the finger takes over
//   shop   several of a thing bought, the settings: another button for an action, the signs, ○ and × changed over
//   keep   what the hand relies on: the ring stays where it was, no press goes to what has only just come up, the settings arrive
//   reach  on every screen of the hub each thing that can be pressed is reached by the ring from where it starts
//   call   合図: alone create opens the map; with a mate it calls, held the right stick chooses, and the map is on the d-pad only (the rest: calls.e2e.mjs)
// node tests/pad.e2e.mjs [--port=8799] [--size=844x390,…] [--part=play,shop,keep,reach,call] [--shots]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const opt = (k, d) => process.argv.find((v) => v.startsWith('--' + k + '='))?.slice(k.length + 3) ?? d;
const port = Number(opt('port', 8799)), base = 'http://localhost:' + port + '/index.html?dev=1&seed=74&fog=light';
const sizes = opt('size', '844x390,390x844,568x320,320x568,1280x800,820x1180,1920x1080').split(',').map((s) => s.split('x').map(Number)), parts = opt('part', 'play,shop,keep,reach,call').split(',');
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
        const f = document.getElementById('fps'), c = f && f.checkVisibility() ? f.getBoundingClientRect() : null;     // the counter of frames stands beside it or not at all
        if (b.checkVisibility() && c && [...b.children].some((e) => { const r = e.getBoundingClientRect(); return r.left < c.right && r.right > c.left && r.top < c.bottom && r.bottom > c.top; })) window.__cut.push('fps: ' + b.innerText.replace(/\s+/g, ' ').trim());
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
      const q = [[N.cur, N.lane, '']], been = new Set([key(N.cur, N.lane)]), got = new Set([N.cur]), all = new Set(goal ? [] : N.things());
      // a direction leads to a thing; into a row of tabs or choices to the one that is chosen
      const right = (e, to) => {
        const row = to.closest('[role="tablist"], [role="radiogroup"], [role="group"]');
        const on = row && !row.contains(e) ? [...row.querySelectorAll('[aria-selected="true"], [aria-checked="true"], [aria-pressed="true"]')].filter((x) => all.has(x)) : [];
        return all.has(to) && (on.length !== 1 || on[0] === to || !N.seen(on[0]));
      };
      while (q.length) {
        const [e, l, first] = q.shift();
        if (!e.isConnected) continue;
        if (go) go(e);
        for (const d of ['up', 'down', 'left', 'right']) {
          const to = N.way(e, d, l), k = to && key(...to);
          if (!to || been.has(k)) continue;
          if (to[0] === goal) return first || d;
          if (!goal && !right(e, to[0])) window.__odd.push((e.textContent || e.className).trim().slice(0, 14) + ' ' + d + ' ' + (to[0].getAttribute('aria-label') || to[0].textContent || to[0].tagName).trim().slice(0, 14));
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
  await page.goto(base, { timeout: 30000 });                    // three pages load at once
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
    for (const id of ['fc_dusk3', 'fc_wall1', 'tc_p03', 'tc_p20', 'dp_04', 'dp_07', 'ck_med1']) if (!inv.autoPlace(p.stash, iu.newItem(id)) && !inv.autoPlace(L.backpack.g, iu.newItem(id))) throw Error('no room for ' + id);
    p.slips.read = [1, 2, 3, 9, 10, 11, 12, 13, 14, 15, 20, 21, 22, 23, 24];
    // the main story under way, a request of it that can be collected, and a letter with a price on something
    const { CAMPAIGN_TASKS } = await import('/js/data/campaign.js'), { refreshTasks } = await import('/js/game/profile.js');
    for (const id of ['first_run', ...CAMPAIGN_TASKS.slice(0, 9).map((t) => t.id)]) p.tasks[id] = { state: 'claimed', progress: 9 };
    refreshTasks(p); p.tasks[CAMPAIGN_TASKS[9].id] = { state: 'done', progress: 9 };
    inv.autoPlace(p.stash, iu.newItem('bw_shiro'));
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
  // on a narrow phone the line of an item in the 倉庫 has no room for the tabs
  check('the line at the foot says what the buttons do, and "back" only where there is something to go back to', lines.every((l, i) => (/タブ/.test(l) || (seenTabs[i] === 'stash' && P.w < 400)) && /(決定|調整|詳細)/.test(l) && (seenTabs[i] === 'stash' || /戻る/.test(l) === (seenTabs[i] !== 'deploy'))), lines);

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

  // ---- the same corpse in two views, both available from the d-pad
  await ev(async () => {
    const r = window.__fog.G.raid, p = r.player;
    const { newItem, def } = await import('/js/game/itemutil.js');
    const { makeGrid, autoPlace } = await import('/js/game/inventory.js');
    const { ammoFor } = await import('/js/data/loot.js');
    const g = makeGrid(8, 8), id = ammoFor(def(p.inv.primary || p.inv.secondary).caliber);
    window.__fog.G.profile.settings.lootList = true;
    autoPlace(g, newItem('bandage'));
    autoPlace(g, newItem(id, { n: 2 }));
    r.openLoot({ type: 'corpse', obj: { x: p.x, y: p.y }, grid: g, name: '遺体' });
  });
  const list = await until(() => !!document.querySelector('.il-list .ii.fits'));
  const looked = await P.press('.il-list .ii:not(.fits)', 250) && await ev(() => !!document.activeElement.closest('.icard'));
  await hit('circle', 250);
  check('raid: from the card of an item the ring goes back to this item, not to the top of the list', looked && await ev(() => document.activeElement.matches('.il-list .ii:not(.fits)')), looked);
  const squares = await P.press('.il-view', 200) && await ev(() => !document.querySelector('.il-list'));
  const rows = await P.press('.il-view', 200) && await ev(() => !!document.querySelector('.il-list .ii.fits'));
  const rounds = await P.press('.il-ammo', 250) && await ev(() => {
    const g = window.__fog.G.raid.looting?.grid;
    return document.querySelector('.il-ammo')?.disabled && g?.items.length === 1 && g.items[0].it.id === 'bandage';
  });
  check('raid: d-pad can change the enemy view and take just the compatible rounds', list && squares && rows && rounds, { list, squares, rows, rounds });
  // ---- a fallen enemy as he was: the ring reaches the lids of his bags, × sends the hands there first
  await hit('options', 300);
  await ev(async () => {
    const r = window.__fog.G.raid, p = r.player, { newItem } = await import('/js/game/itemutil.js'), { makeGrid, autoPlace } = await import('/js/game/inventory.js');
    const { fixBagKind } = await import('/js/game/profile.js'), { remains } = await import('/js/raid/remains.js'), { bodyOf } = await import('/js/raid/frisk.js');
    window.__fog.G.profile.settings.lootList = false;
    const rig = newItem('rig_chest'), backpack = newItem('bp_day'), pockets = makeGrid(4, 1, 'pockets');
    fixBagKind('rig', rig); fixBagKind('backpack', backpack);
    for (const id of ['medkit', 'v_ring', 'bandage']) autoPlace(backpack.g, newItem(id));
    for (const id of ['v_watch', 'bandage']) { autoPlace(rig.g, newItem(id)); autoPlace(pockets, newItem(id)); }
    const grid = remains({ primary: null, secondary: null, armor: newItem('vest_plate'), helmet: null, aux: null, rig, backpack, pockets });
    window.__body = bodyOf(grid);
    r.updateLooting = () => {};          // on a slow machine all the bags would be open before the ring is there
    r.openLoot({ type: 'corpse', obj: { x: p.x, y: p.y, loot: grid }, grid, name: '遺体' });
  });
  const lid = await until(() => !!document.querySelector('.fa-lid[data-k="backpack"]'));
  const sent = lid && await P.press('.fa-lid[data-k="backpack"]', 150) && await until(() => window.__body.now === 'backpack' || window.__body.bags.find((b) => b.key === 'backpack').open, null, 3000);
  await ev(() => { delete window.__fog.G.raid.updateLooting; });
  const all = await until(() => window.__body.searched, null, 15000), ring = await ev(() => !!document.activeElement?.closest('.inv-loot') || !!window.__fog.PadNav.cur?.closest('.inv-loot'));
  await shot('body');
  check('raid: the lids of the bags of a fallen enemy are in reach, × opens this one first, the ring stays with him', lid && sent && all && ring, { lid, sent, all, ring });
  await hit('options', 300);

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
  // after a raid with others there are two ways: the ring starts on the one back into the room, ○ is the one to the port
  await ev(() => { const { App } = window.__fog, { show } = App; window.__shown = []; App.show = (name, arg) => { window.__shown.push(name + ' ' + (arg?.room ? 'room' : '')); show(name, arg); }; });
  const ways = [];
  for (const key of ['cross', 'circle']) {
    await ev(() => { const { App, G } = window.__fog; App.show('result', { ...G.lastResult, mates: [{ seat: 1, name: 'シオ', how: 'in', exit: null }] }); }); await P.quiet(); await wait(300);
    ways.push((await at())?.text); if (key === 'cross') await shot('result-mates'); await hit(key); ways.push(await until(() => window.__fog.G.screen === 'hub') && await ev(() => window.__shown.at(-1)));
  }
  check('after a raid with others: the ring starts on 「部屋へ戻る」, ○ leads to the port', /部屋へ戻る/.test(ways[0]) && ways[1] === 'hub room' && ways[3] === 'hub ', ways);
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

// ------------------------------------------------------------------ keep
/** What the hand relies on: the ring stays where it was, and no press goes to something that has only just come up. */
async function keep(P) {
  const { page, check, hit, set, stick, wait, ev, at, until, legend } = P;
  await enter(P);
  const fresh = () => ev(() => { const F = window.__fog; F.reset(); F.G.profile.flags.tutorial = false; F.G.profile.settings.vol = 0; F.Screens.show('hub', {}); }).then(() => wait(120)).then(P.quiet);
  const tab = (t) => ev((t) => document.querySelector('.hub-tab[data-tab="' + t + '"]').click(), t).then(() => wait(160));
  /** The ring onto a thing without the way there: by a selector and a part of its name, or an item by what holds it. */
  const put = async (sel, text = '') => { const ok = await ev(([s, t]) => { const N = window.__fog.PadNav, e = [...document.querySelectorAll(s)].find((x) => N.things().includes(x) && (x.getAttribute('aria-label') || x.textContent).includes(t)); if (e) N.focus(e); return !!e; }, [sel, text]); await P.frames(2); return ok; };
  const item = async (f) => { const ok = await ev((f) => { const N = window.__fog.PadNav, L = window.__fog.G.profile.loadout, e = N.things().find((x) => x._it && new Function('it', 'L', 'el', 'return ' + f)(x._it, L, x)); if (e) N.focus(e); return !!e; }, f); await P.frames(2); return ok; };
  const act = () => ev(() => { const e = window.__fog.PadNav.cur; return e ? e.dataset.a || e.dataset.act || (e._it ? 'item' : e.type || e.className) : ''; });
  const modal = () => ev(() => document.getElementById('modal').classList.contains('on'));
  const dragged = () => ev(() => !!window.__fog.Bags.drag);

  // ---- what has just come up
  // Pressed again and again from within the page, as each frame looks at the pad, and only while the pause lasts: from out here a press would come after it on a busy machine, and be one that is meant.
  // (So busy that no press falls into the pause? Then once more.)
  let more = 0; for (let i = 0; i < 5 && !more; i++) { await ev(() => window.__fog.App.show('title')); await P.quiet(); more = await ev(async () => {
    const { Pad, G } = window.__fog, { poll } = Pad, b = window.__pad.buttons[0], fresh = () => document.body.classList.contains('scr-fresh'); let k = 0, n = 0;
    Pad.poll = (...a) => { const on = (G.screen === 'title' ? !fresh() : fresh()) && k++ % 4 < 2; if (on && !b.pressed && G.screen === 'hub') n++; b.value = +on; b.pressed = on; return poll.apply(Pad, a); };
    try { for (let i = 0; i < 900 && (G.screen === 'title' || fresh()); i++) await new Promise(requestAnimationFrame); } finally { Pad.poll = poll; b.value = 0; b.pressed = false; }
    return n;
  }); }
  await wait(500);
  check('a second × on the title goes to nothing of the hub', more > 0 && await ev(() => window.__fog.G.screen === 'hub' && !window.__fog.G.raid) && !(await modal()), { more });
  if (await modal()) await hit('circle'); await until(() => !document.body.classList.contains('scr-fresh')); await wait(600);
  // By a clock that is held in the hand: on a busy machine the presses would come so late that they are ones he means.
  const said = await ev(async () => {
    const { confirmDialog } = await import('/js/ui/dialog.js'), { Pad, PadNav } = window.__fog, { poll } = Pad, { update } = PadNav, b = window.__pad.buttons[0], out = []; let t = performance.now(), answer = 'open';
    const later = async (ms) => { t += ms; for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); }, press = async (after) => { await later(after - 80); for (const v of [1, 0]) { b.value = v; b.pressed = !!v; await later(40); } out.push(answer); };
    Pad.poll = () => poll.call(Pad, t); PadNav.update = (dt) => update.call(PadNav, dt, t);
    try { confirmDialog('この端末のデータを使いますか？', '使う', '使わない').then((v) => { answer = v; }); for (const after of [120, 200, 420, 460, 640]) await press(after); } finally { Object.assign(Pad, { poll }); Object.assign(PadNav, { update }); }
    return out;
  });
  await wait(1500);                                                                                                   // until its own clock is where that one was
  check('a dialog that comes by itself is answered only after nothing has been pressed for a while', said.join() === 'open,open,open,open,true' && !(await modal()), said);

  // ---- a card, a pane, the search
  await fresh(); await hit('r1', 200); await until(() => window.__fog.PadNav.cur);
  check('倉庫: the ring starts among the items', !!(await at())?.item, await at());
  const gun = await item('it === L.secondary'); await hit('cross', 200);
  const load = await put('[data-a="c-unload"], [data-a="c-load"]'), l0 = await act(); await hit('cross', 450); const l1 = await act(); await hit('cross', 450); const l2 = await act();
  check('倉庫: 弾を抜く and 弾を込める take turns under the ring', gun && load && l0 !== l1 && l0 === l2 && /c-(un)?load/.test(l1), { gun, load, l0, l1, l2 });
  await hit('circle', 150);
  const heap = await item('it.n > 5 && el.closest(".inv-root")'); await hit('cross', 200); await put('[data-a="c-split"]'); await hit('cross', 200); const s0 = await act(), sl = await legend();
  await hit('circle', 150); const s1 = await act(); await hit('cross', 200); await hit('right');
  const count = () => ev(() => [...document.querySelectorAll('.inv-root .ii')].filter((e) => e._it).length), n0 = await count(); await hit('cross', 250); const n1 = await count();
  check('倉庫: × on the slider of 分割 splits, ○ goes one step back', heap && s0 === 'range' && /調整 分ける 戻る/.test(sl) && s1 === 'c-split' && n1 === n0 + 1 && (await act()) === 'item', { heap, s0, sl, s1, n0, n1, now: await act() });
  // where the pane is a small window over the shelf, the ring stays in it: ○ closes it before the next tool is reached
  const tool = async (a) => { const sel = '.hub-pane:not([hidden]) [data-a="' + a + '"]'; if (await put(sel)) return true; if (await ev(() => !!document.querySelector('.op, .fp'))) await hit('circle', 200); return put(sel); };
  const pane = [];
  for (const a of ['order', 'filters']) { await tool(a); await hit('cross', 250); pane.push(await ev(() => { const e = window.__fog.PadNav.cur; return !!e && !/close$/.test(e.dataset.a || '') && !!e.closest('.op, .fp') && (e.matches('.on') || !document.querySelector('.op .on, .fp .on')); })); await hit('circle', 200); }
  check('倉庫: 並べ替え and 絞り込み open with the ring on what is chosen, not on their ×', pane.join() === 'true,true', pane);
  if (!(await tool('find'))) await put('.ist-find input');
  await hit('cross', 200); const f0 = await ev(() => { const N = window.__fog.PadNav; return N.cur && N.cur.type === 'search' && document.activeElement === N.cur; }), fl = await legend();
  await hit('circle', 200); const f1 = await ev(() => ({ tab: window.__fog.Screens.tab, in: document.activeElement.tagName, ring: window.__fog.PadNav.cur?.type }));
  check('倉庫: 探す puts the ring into the field, ○ only ends the writing', f0 && /入力を終える/.test(fl) && f1.tab === 'stash' && f1.in !== 'INPUT' && f1.ring === 'search', { f0, fl, f1 });
  await ev(() => document.querySelector('[data-a="findoff"]').click()); await wait(120);

  // ---- an item in the hand
  await ev(() => { const F = window.__fog; F.give(F.G.profile.loadout.secondary.id, 1); }); await tab('deploy'); await tab('stash');
  const spare = await item('it.id === L.secondary.id && it !== L.secondary'); await hit('triangle'); const hops = [];
  for (let i = 0; i < 7; i++) { await hit('r2'); hops.push(await ev(() => { const { drag: d, s } = window.__fog.Bags, t = d && d.target; return !t ? 'none' : t.slot ? t.slot + (s.slots[t.slot].it ? ' full' : '') : 'cell'; })); }
  check('倉庫: L2 and R2 take it to free places only', spare && hops.some((x) => x !== 'none') && !hops.some((x) => /full/.test(x)), { spare, hops });
  if (P.w < 1000) await page.touchscreen.tap(P.w / 2, 3); else await page.mouse.click(P.w / 2, 3);
  await wait(150); const h1 = await dragged(); await hit('down', 60); const r0 = await at(); await hit('down', 60); await hit('up', 60); const r1 = await at(), again = await item('it === L.secondary'); await hit('triangle'); const h2 = await dragged();
  await ev(() => { window.__padOn = false; }); await wait(150); const h3 = await dragged(); await ev(() => { window.__padOn = true; }); await hit('l3', 150); await hit('l3', 60);
  check('倉庫: a tap or an unplugged controller puts back what it holds, and it can take up the next', !h1 && !!r0 && !!r1 && again && h2 && !h3, { h1, r0, r1, again, h2, h3 });

  // ---- lists
  await rich(P); await tab('stash');
  const edge = (last) => ev((last) => { const N = window.__fog.PadNav, l = N.things().filter((e) => e._it && e.closest('.ist-scroll')).sort((a, b) => a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom); N.focus(last ? l[l.length - 1] : l[0]); }, last).then(() => P.frames(3));
  const inList = () => ev(() => !!window.__fog.PadNav.cur?.closest('.ist-scroll'));
  const hold = async (b, ms) => { await set(b, 1); await wait(ms); await set(b, 0); await P.frames(2); return inList(); };
  await edge(true); const d1 = await hold('down', 1900); await edge(false); const d2 = await hold('up', 1900); await hit('up', 60); const d3 = await inList();
  check('倉庫: held ↓ and ↑ stop at the end of the list, a new press goes on', d1 && d2 && !d3, { d1, d2, d3 });
  await edge(false); const y0 = await ev(() => document.querySelector('.ist-scroll').scrollTop); await stick(null, [0, 1]); await wait(500); await stick(null, [0, 0]); const y1 = await ev(() => document.querySelector('.ist-scroll').scrollTop);
  await hit('down', 60);
  check('倉庫: the right stick scrolls, and the ring goes on with what can be seen', y1 > y0 + 100 && await ev(() => !!window.__fog.PadNav.seen(window.__fog.PadNav.cur)), { y0, y1 });

  await fresh(); await ev(() => { const F = window.__fog; F.G.profile.loadout.secondary.ld.n = 1; F.Screens.refresh(); }); await tab('stash'); await tab('deploy'); const fill = await put('.hub-pane:not([hidden]) button', '補充'), b0 = await ev(() => { const r = window.__fog.PadNav.cur.getBoundingClientRect(); return [r.left, r.top]; }); await hit('cross', 500);
  const b1 = await ev(() => { const e = window.__fog.PadNav.cur, r = e.getBoundingClientRect(); return [r.left, r.top, e.closest('.hub-tabs, .hub-head') ? 'out' : '']; });
  check('出撃: after 補充 the ring stays beside where it was', fill && !b1[2] && Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) < 160, { fill, b0, b1 });
  await put('.hub-tab', '取引'); await hit('cross', 200); await hit('circle', 250);
  check('back on a tab the ring is in it, not among the tabs', await ev(() => { const F = window.__fog, e = F.PadNav.cur; return F.Screens.tab === 'deploy' && !!e && !e.closest('.hub-tabs'); }), await at());

  // ---- the settings, and what they are for
  await tab('settings'); await ev(() => { document.querySelector('.st-bind').open = true; }); await wait(80);
  const asks = '[data-st="bind"][data-k="', kept = () => ev(() => JSON.stringify(window.__fog.G.profile.settings.padMap));
  await put(asks + 'reload"]'); await hit('cross', 420); const q0 = await legend(); await put(asks + 'swap"]'); await ev(() => document.querySelector('[data-st="bind"][data-k="swap"]').click()); await P.frames(2);
  const q1 = await ev(() => ['reload', 'swap'].map((k) => document.querySelector('[data-st="bind"][data-k="' + k + '"]').classList.contains('wait'))); await tab('stash'); await hit('r3', 100); const q2 = await kept();
  check('設定: while a button is asked for, the foot says so; another question or another tab ends it', /割り当てるボタン/.test(q0) && q1.join() === 'false,true' && (q2 === 'null' || q2 === undefined), { q0, q1, q2 });
  const state = (o, l, r) => ev((o) => { const F = window.__fog; Object.assign(F.G.profile.settings, o); F.App.applySettings(); }, o).then(() => stick(l, r)).then(() => P.frames(3)).then(() => ev(() => { const s = window.__fog.Pad.state; return [s.lm, s.lx, s.rx].map((v) => +v.toFixed(2)); }));
  const z1 = await state({ padDead: 0.35 }, [0.3, 0], [0, 0]), z2 = await state({ padDead: 0.1 }, [0.3, 0], [0, 0]), z3 = await state({ padDead: 0.15, padSticks: true }, [0.9, 0], [0, 0]); await state({ padSticks: false }, [0, 0], [0, 0]);
  check('設定: あそび and 左右のスティックを入れ替える arrive', z1[0] === 0 && z2[0] > 0.1 && z3[1] === 0 && z3[2] > 0.8, { z1, z2, z3 });
  const shake = (v) => ev((v) => { const F = window.__fog, n = window.__shakes; F.G.profile.settings.padRumble = v; F.App.applySettings(); F.Pad.rumble('boom'); return window.__shakes - n; }, v), k0 = await shake(false), k1 = await shake(true);
  check('設定: 振動 arrives', k0 === 0 && k1 === 1, { k0, k1 });
  const lit = (on) => ev((on) => { const F = window.__fog; F.G.profile.settings.padAwake = on; F.App.applySettings(); }, on).then(() => P.until(async (on) => !!(await import('/js/core/awake.js')).awakeBy() === on, on, 6000));
  await hit('l3'); const w1 = await lit(true), w2 = await lit(false), w3 = await lit(true);
  check('設定: 画面を暗くしない arrives', w1 && w2 && w3, { w1, w2, w3 });
  await ev(() => { window.__pad.timestamp = 5; }); await stick([0, 0.8]); await P.frames(3); const v0 = await ev(() => window.__fog.Pad.state.lm); await ev(() => window.dispatchEvent(new Event('blur'))); await P.frames(3); const v1 = await ev(() => window.__fog.Pad.state.lm);
  await ev(() => { window.__pad.timestamp = 6; }); await P.frames(3); const v2 = await ev(() => window.__fog.Pad.state.lm); await stick([0, 0]); await ev(() => { window.__pad.timestamp = 7; });
  check('a page that loses the focus lets go of the stick', v0 > 0.5 && v1 === 0 && v2 > 0.5, { v0, v1, v2 });

  // ---- over the raid
  await fresh(); await ev(() => window.__fog.App.startRaid({ skipChecks: true })); await until(() => window.__fog.G.raid && window.__fog.G.raid.state === 'play' && window.__fog.G.screen === 'raid', null, 15000); await wait(500);
  await ev(() => { const r = window.__fog.G.raid; r.actors = [r.player]; r.spawnAI = () => null; r.player.god = true; }); await hit('l3', 60);
  const q = () => ev(() => { const F = window.__fog; return { bags: F.InvUI.isOpen(), map: F.HUD.mapOpen(), modal: document.getElementById('modal').classList.contains('on'), paused: !!F.G.raid.paused, word: document.getElementById('modal').textContent.replace(/\s+/g, ' ').slice(0, 24) }; });
  await set('up', 1); await wait(800); const m1 = (await q()).map; await set('up', 0); await P.frames(2); await hit('up', 250); const m2 = (await q()).map;
  check('raid: the map stays open while the ↑ that has opened it is still held', m1 && !m2, { m1, m2 });
  await stick([-1, 0.3]); await wait(150); await hit('options', 700); const p1 = await at(); await stick([0, 0]); await P.frames(2); await hit('left', 60); const p2 = await at(); await hit('options', 300); const p3 = await q();
  check('raid: who pauses while walking has the ring on 再開, and Options goes on', /再開/.test(p1?.text) && !/再開/.test(p2?.text) && !p3.paused && !p3.modal, { p1, p2, p3 });
  await hit('options', 400); await put('#modal button', '放棄'); await hit('cross', 400); const g1 = await q(); await hit('options', 400); const g2 = await q(); await hit('circle', 300); const g3 = await q();
  check('raid: Options in a question answers it as ○ does, the raid does not hear it', /放棄しますか/.test(g1.word) && g2.paused && /一時停止/.test(g2.word) && !g3.paused && !g3.modal, { g1, g2, g3 });
  const give = (a, b) => ev(([a, b]) => { const F = window.__fog, s = F.G.profile.settings; s.padMap = null; F.App.applySettings(); if (a) { s.padMap = F.Pad.assign(a, b); F.App.applySettings(); } }, [a, b]);
  await give('pause', 'right'); await hit('options', 350); const c1 = await q(); await hit('right', 80); await hit('left', 80); const c2 = await q(); await hit('options', 300); const c3 = await q(); await hit('right', 400); const c4 = await q(); await hit('right', 150); const c5 = await q(); await hit('circle', 300);
  check('raid: a direction that pauses in the raid only carries the ring in the bags and in the pause', c1.bags && c2.bags && !c2.paused && !c3.bags && c4.paused && c5.paused && c5.modal && !(await q()).paused, { c1, c2, c3, c4, c5 });
  const maps = [];
  for (const b of ['square', 'cross', 'circle']) { await give('map', b); await hit(b, 350); const o = (await q()).map, l = await legend(); await ev(() => { window.__fog.PadNav.focus(null); }); await hit(b, 350); const c = (await q()).map; maps.push([b, o, !c || b === 'cross', l]); if (c) await hit('circle', 300); }
  check('raid: the map on □, × or ○: the same button closes it, the foot names it once', maps.every(([, o, c, l]) => o && c && /閉じる$/.test(l)) && !(await q()).map, maps);
  await give();
  {
    await ev(() => window.__fog.HUD.toggleMap(window.__fog.G.raid)); await wait(300);
    const chart = () => ev(() => { const r = document.querySelector('.hm-cv').getBoundingClientRect(); return { on: window.__fog.HUD.mapOpen(), near: window.__fog.HUD.mapNear(), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width) }; });
    const z3 = await chart(), said0 = await legend(); await hit('r2', 200); const z4 = await chart(), said1 = await legend();
    await ev(() => { const r = window.__fog.G.raid; r.player.x = r.map.w * 16; r.player.y = r.map.h * 16; window.__fog.HUD.toggleMap(r); window.__fog.HUD.toggleMap(r); }); await wait(250); const z5 = await chart();
    await stick(null, [0.9, 0.7]); await wait(260); await stick(null, [0, 0]); await P.frames(3); const z6 = await chart(); for (let i = 0; i < 5; i++) await hit('l2', 80); const z7 = await chart(); await hit('circle', 300);
    check('raid: R2 and L2 make the map larger and smaller, the right stick moves it, the foot says so', !z3.near && z4.near && /拡大/.test(said0) && /動かす/.test(said1) && z5.near && (z6.x < z5.x || z6.y < z5.y) && !z7.near && z7.w === z3.w && !(await q()).map, { z3, z4, z5, z6, z7, said0, said1 });
  }
}

// ------------------------------------------------------------------ reach
const T = (i) => ({ all: '[role="tab"]:not(.hub-tab)', i }), who = (i) => ({ all: '[data-act="who"]', i }), mod = (i) => ({ all: '[data-act="mod"]', i });
const mode = (v) => '[data-act="mode"][data-v="' + v + '"]', view = (v) => '[data-act="view"][data-v="' + v + '"]';
/** name, tab, what is pressed there ({ until }: what it waits for; { sheet }: a card that only another device brings up, module and function; { pad }: follow the ring and confirm, also inside an open dialog); `?` before the name: a screen that this size has not. */
const SCENES = [
  // 霧札, 宝の地図, 封じ箱 first: in a room with others nothing of it can be laid
  ['出撃: 霧札', 'deploy', '[data-act="slips"]'], ['出撃: 宝の地図', 'deploy', '[data-act="charts"]'],
  ['倉庫: 霧札の詳細', 'stash', { id: 'fc_wall1' }], ['倉庫: 宝の地図', 'stash', { id: 'tc_p20' }, '[data-a="c-chart"]'],
  ['倉庫: 封じ箱を開けるか', 'stash', { id: 'ck_med1' }, '[data-a="c-casket"]'],
  ['倉庫: 封じ箱の中身', 'stash', { id: 'ck_med1' }, { pad: '.icard [data-a="c-casket"]' }, { pad: '#modal.on [data-act="open"]' }, { until: '#modal.on .ck-open.end' }],
  ['倉庫: 日誌の頁', 'stash', { id: 'dp_07' }, '[data-a="c-page"]'],
  ['出撃', 'deploy'], ['出撃: 状態', 'deploy', '.dp-state'], ['出撃: 別の地図', 'deploy', { all: '[data-act="map"]', i: 2 }], ['出撃: 知らせ', 'deploy', '.dp-news:not(.dp-next) .nw'], ['出撃: 仲間と出撃', 'deploy', '.dp-coop'],
  ['出撃: 地図を広げる', 'deploy', '.dp-mapimg', { until: '.bigmap .bm-bar b:not(:empty)' }],
  ['出撃: ホーム画面に追加する', 'deploy', { sheet: ['homeui', 'showHome'] }],
  ['出撃: 遠凪環礁', 'deploy', '.dp-gate'], ['出撃: 秘宝級装備', 'deploy', '.dp-gate', '.at-reward'],
  ['出撃: 遠凪の地図', 'deploy', '.dp-gate', '.at-brief .dp-mapimg', { until: '.bigmap .bm-bar b:not(:empty)' }],
  ['倉庫: まとめて移す', 'stash', '[data-a="order"]', '[data-a="p-carry"]'],
  ['倉庫: 選んだ品', 'stash', '[data-a="order"]', '[data-a="p-carry"]', '[data-a="p-all"]'],
  ['倉庫', 'stash'], ['倉庫: 銃の詳細', 'stash', { item: 0 }],
  ['倉庫: 対応弾', 'stash', { item: 0 }, '[data-a="c-reserve"]', { until: '.ip-reserve .rs-body' }],
  ['倉庫: 品の詳細', 'stash', { item: 14 }], ['倉庫: 絞り込み', 'stash', '[data-a="filters"]'], ['倉庫: 並べ替え', 'stash', '[data-a="order"]'], ['倉庫: 整頓', 'stash', '[data-a="tidy"]'], ['倉庫: 重さ', 'stash', '[data-a="load"]'], ['倉庫: まとめて売る', 'stash', '[data-a="bulk"]'], ['倉庫: 体', 'stash', '[data-a="body"]'], ['倉庫: 改造', 'stash', '.inv-bench'], ['倉庫: 一覧', 'stash', '[data-a="view"]'], ['倉庫: 検索', 'stash', '[data-a="find"], [data-a="search"]'],
  ['隠れ家', 'hideout'], ['隠れ家: 設備2', 'hideout', mod(1)], ['隠れ家: 設備3', 'hideout', mod(2)], ['隠れ家: 設備4', 'hideout', mod(3)], ['隠れ家: 設備6', 'hideout', mod(5)], ['隠れ家: 品の詳細', 'hideout', mod(0), '[data-act="item"]'],
  ['取引: 買う', 'trade', mode('buy'), who(0)], ['取引: 品', 'trade', mode('buy'), who(2), '[data-act="offer"]'], ['取引: 交換', 'trade', who(2), view('barter')], ['取引: 交換の品', 'trade', who(2), view('barter'), '[data-act="swap"], [data-act="deal"]'], ['取引: 頼みごと', 'trade', view('service')], ['取引: 2人目', 'trade', view('goods'), who(1)], ['取引: 3人目', 'trade', who(2)], ['取引: 5人目', 'trade', who(4)],
  ['取引: 売る', 'trade', mode('sell')], ['取引: 売る品', 'trade', '[data-act="look"]'], ['取引: 選んで売る', 'trade', '[data-act="pickon"]'], ['取引: また買う', 'trade', '[data-act="pickoff"]', mode('buy')],
  ['取引: 沿岸市', 'trade', mode('coast'), { until: '.cm-row' }],
  ['取引: 沿岸市で注文', 'trade', mode('coast'), { until: '.cm-row' }, '[data-act="coastoffer"]'],
  ['依頼・中継便', 'tasks', view('givers'), '.rl-open'],
  ['依頼・夜便', 'tasks', view('givers'), { pad: '.rl-open' }, { pad: '#modal.on .rl-ledger .rl-night[aria-pressed="false"]' }, { until: '#modal.on .rl-ledger .rl-night[aria-pressed="true"]' }],
  ['依頼', 'tasks', view('givers')], ['依頼: 品', 'tasks', view('givers'), '[data-act="item"]'], ['?依頼: 納品', 'tasks', view('givers'), '[data-act="hand"]'],
  ['依頼: 本筋', 'tasks', view('story')], ['依頼: 片付いた章', 'tasks', view('story'), '.st-over summary'], ['依頼: 張り紙', 'tasks', view('board')], ['依頼: 懸賞状', 'tasks', view('board'), '[data-act="letter"]'], ['依頼: 特典', 'tasks', view('perks')],
  ['依頼: 本筋の一歩', 'tasks', view('story'), '[data-act="claim"]'],
  ['記録', 'records', T(0)], ['記録: 戦績', 'records', T(1)], ['記録: 腕前', 'records', T(2)], ['記録: 腕前の詳細', 'records', T(2), '[data-act="skill"]'], ['記録: 図鑑', 'records', T(3)], ['記録: 図鑑の品', 'records', T(3), '[data-act="thing"]'], ['?記録: 図鑑の分類', 'records', T(3), '[data-act="kinds"]'], ['記録: 収集', 'records', T(4)], ['?記録: 収集の品', 'records', T(4), '[data-act="piece"]'], ['記録: 調査', 'records', T(5)],
  // The selected file stays open across tabs. Visit the fourth shore while the list is still on screen.
  ['記録: 鴎崎の調査', 'records', T(5), '[data-act="shore"][data-v="cape"]'],
  ['?記録: 調査の中身', 'records', T(5), '[data-act="file"]'],
  ['記録: 日誌', 'records', T(6)],
  ['設定', 'settings'], ['設定: ボタンの割り当て', 'settings', '.st-bind summary'], ['?設定: キーの割り当て', 'settings', '.st-keys summary'], ['設定: 回線を確かめる', 'settings', '[data-st="line"]'],
  ['タイトル', 'deploy', { show: 'title' }], ['オープニング', 'settings', '[data-st="opening"]', { until: '.cinema .ci-t' }],
  ['結末', 'records', { film: 'assets/title/scene-dawn.webp' }, { until: '.cinema.dawn .ci-t' }],
  ['設定: 引き継ぎコードを作る', 'settings', '[data-st="copy"]'], ['設定: 引き継ぎコードを使う', 'settings', '[data-st="paste"]'],
];
async function reach(P) {
  const { check, hit, wait, ev } = P;
  await enter(P); await rich(P);
  await ev(inBrowser());                                         // a line to other people's pages, for 仲間と出撃 (the room itself: tests/coop.e2e.mjs)
  for (const [title, tab, ...thens] of SCENES) {
    const may = title[0] === '?', name = title.slice(may ? 1 : 0);
    const was = await ev((t) => { const m = document.getElementById('modal'), was = m.classList.contains('on'); m.classList.remove('on'); m.innerHTML = ''; if (window.__fog.G.screen !== 'hub') window.__fog.App.show('hub'); window.__fog.Screens.show('hub', {}); document.querySelector('.hub-tab[data-tab="' + t + '"]').click(); return was; }, tab);
    // a dialog opened by a click of the test counts as one that came by itself: for 700 ms after it padnav.js takes no × for what lay under it
    await wait(was && thens[0] && (thens[0].id || thens[0].item !== undefined) ? 800 : 90); await P.quiet();
    let miss = null;
    for (const then of thens) {
      if (then.until) { if (await P.until((q) => !!document.querySelector(q), then.until)) continue; miss = then; break; }
      if (then.pad) {
        // Open the ledger with the controller too. A DOM click would make it an unsolicited dialog.
        await P.frames(3);
        if (await P.press(then.pad, 330)) continue;
        miss = then; break;
      }
      if (then.show) { await ev((s) => window.__fog.App.show(s), then.show); await wait(330); await P.quiet(); continue; }
      if (then.film) { await ev(async (img) => { (await import('/js/ui/cinema.js')).cinema({ shots: [{ img, text: ['霧が晴れた。', '港は、まだそこにある。'], ms: 60000 }] }); }, then.film); continue; }
      if (then.sheet) { await ev(async ([f, fn]) => { (await import('./js/ui/' + f + '.js'))[fn](); }, then.sheet); await wait(330); continue; }
      const ok = await ev(async (q) => {
        const pane = document.querySelector('.hub-pane:not([hidden])');
        if (q.id) {                                              // a full 倉庫 draws only the rows in sight
          const has = () => [...pane.querySelectorAll('.ii')].some((e) => e._it?.id === q.id && e.checkVisibility()), sc = [...pane.querySelectorAll('*')].filter((e) => e.scrollHeight > e.clientHeight + 40 && e.querySelector('.ii'));
          for (const e of sc) for (let y = 0; !has() && y < e.scrollHeight; y += e.clientHeight / 2) { e.scrollTop = y; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }
        }
        const el = typeof q === 'string' ? [...pane.querySelectorAll(q)].find((e) => e.checkVisibility() && e.getClientRects().length) : q.all ? pane.querySelectorAll(q.all)[q.i] : [...pane.querySelectorAll('.ii')].filter((e) => e._it && (!q.id || e._it.id === q.id))[q.item || 0];
        if (!el || !el.checkVisibility() || !el.getClientRects().length) return '';
        if (q.item !== undefined || q.id) { window.__fog.PadNav.focus(el); return 'press'; }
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
      if (!start) return { n: 0, left: ['no ring'], odd: [], over: [] };
      window.__odd = [];
      const shown = !!N.seen(start) && document.getElementById('padring').classList.contains('on'), all = N.things();
      let got = window.__ways(null, (e) => N.focus(e), false);
      if (all.some((e) => !got.has(e))) { N.focus(start); got = window.__ways(null, (e) => N.focus(e)); }
      // around none of them does it cross what is written beside it (in px of the page, which a large window draws z times as large)
      const over = [], z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1;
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
          for (const c of range.getClientRects()) {
            const q = { left: c.left / z, right: c.right / z, top: c.top / z, bottom: c.bottom / z }, mid = (q.top + q.bottom) / 2, l = Math.max(q.left, at.l), rr = Math.min(q.right, at.r), t = Math.max(mid - em * 0.45, at.t), bt = Math.min(mid + em * 0.45, at.b);
            if (rr - l < 2 || bt - t < 2) continue;
            const top = document.elementFromPoint((l + rr) / 2 * z, (t + bt) / 2 * z);
            if (!top || !(top.contains(n) || n.parentElement.contains(top))) continue;                    // under the buttons at the foot of a card
            const out = Math.min(rr, b.x + b.w + 1) - Math.max(l, b.x - 1) > 1.5 && Math.min(bt, b.y + b.h + 1) - Math.max(t, b.y - 1) > 1.5;
            if (out && !(l >= b.x + 1 && rr <= b.x + b.w - 1 && t >= b.y + 1 && bt <= b.y + b.h - 1)) { over.push(say(e) + ' over "' + n.data.trim().slice(0, 16) + '"'); break; }
          }
        }
      }
      N.focus(start);
      return { n: all.length, left: all.filter((e) => !got.has(e)).map(say), shown, start: say(start), over: [...new Set(over)], odd: [...new Set(window.__odd)] };
    });
    check(name + ': the ring gets to all ' + r.n + ' things', r.shown && !r.left.length, { shown: r.shown, start: r.start, left: r.left.slice(0, 6) });
    check(name + ': and lies over no writing beside them', !r.over.length, r.over.slice(0, 8));
    check(name + ': into a row of choices it comes to the one that is chosen', !r.odd.length, r.odd.slice(0, 6));
    // The preceding visit through a DOM click has PadNav's 700 ms unexpected-dialog and repeat-press guards.
    // Use the normal ○ once and verify the return to tasks before the controller visit. Keep every input deadline.
    const ledger = name === '依頼・中継便';
    if (ledger) {
      await wait(750);
      check(name + ': the ordinary ledger is open before ○', await ev(() => !!document.querySelector('#modal.on .rl-ledger .rl-night[aria-pressed="false"]')));
    }
    await hit('circle', 60);
    if (ledger) {
      check(name + ': ○ closes the ledger and returns to tasks', await ev(() => !document.querySelector('#modal.on') && window.__fog.PadNav.things().some((e) => e.matches('.rl-open'))));
      await wait(700);
    }
  }
  // the large map of 出撃: L2, R2 and the right stick do what they do on the map of a raid, ○ closes it and the ring is on the picture again
  await ev(() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; window.__fog.Screens.show('hub', {}); document.querySelector('.hub-tab[data-tab="deploy"]').click(); }); await P.frames(3); await wait(340); await P.quiet();      // (what has just come up takes no press for 280 ms: padnav.js)
  const chart = () => ev(async () => { const { BigMap } = await import('/js/ui/bigmap.js'), n = BigMap.now(); return n && { s: n.s, whole: n.whole, x: n.ox, y: n.oy }; });
  const there = await P.press('.dp-mapimg') && await P.until(() => !!document.querySelector('.bigmap .bm-bar b:not(:empty)')); await wait(340);
  const m0 = await chart(), start = await P.at(), said = await P.legend(); await P.shot('map');
  await hit('r2', 80); const m1 = await chart(); await hit('cross', 80); await hit('r2', 80); const m2 = await chart(); await wait(160); const near = await P.legend(); await P.shot('map-near');
  await P.stick(null, [0.9, 0.7]); await wait(300); await P.stick(null, [0, 0]); await P.frames(3); const m3 = await chart();
  for (let i = 0; i < 5; i++) await hit('l2', 80); const m4 = await chart();
  await hit('circle', 300); const home = await ev(() => [!document.getElementById('modal').classList.contains('on'), window.__fog.Screens.tab]), on = await P.at();
  check('出撃: on the large map the ring starts at +, R2 and × make it larger, L2 smaller, the right stick moves it', there && m0.whole && start?.text === '拡大' && m1.s > m0.s && m2.s > m1.s && (m3.x < m2.x || m3.y < m2.y) && m3.s === m2.s && m4.whole, { there, m0, start: start?.text, m1, m2, m3, m4 });
  check('出撃: on the large map the foot says what L2, R2 and the right stick do there, the stick only while there is something to move', /縮小・拡大/.test(said) && !/切り替え|スクロール|動かす/.test(said) && /縮小・拡大/.test(near) && /動かす/.test(near) && !/スクロール/.test(near), { said, near });
  check('出撃: ○ closes the large map and the ring is on the picture again', /戻る/.test(said) && home.join() === 'true,deploy' && on?.data.act === 'bigmap', { said, home, on });
}

// ------------------------------------------------------------------ call
async function call(P) {
  const { check, hit, set, stick, wait, until, ev, shot } = P;
  await enter(P);
  await ev(async () => { const F = window.__fog; F.reset(); F.G.profile.flags.tutorial = false; Object.assign(F.G.profile.settings, { vol: 0, tips: false }); window.__calls = []; (await import('/js/core/events.js')).on('call', (e) => window.__calls.push(e.kind)); });
  /** Into a raid of so many, without anybody else on the map, and out of it again. */
  const raid = async (party) => {
    await ev((n) => { const F = window.__fog; F.G.params.party = n; F.Screens.show('hub', {}); F.App.startRaid({ skipChecks: true }); }, party);
    await until(() => window.__fog.G.raid?.state === 'play' && window.__fog.G.screen === 'raid', null, 9000);
    await ev(() => { const r = window.__fog.G.raid; r.actors = r.actors.filter((a) => a.kind === 'player'); r.spawnAI = () => null; r.quiet = 1e9; r.player.god = true; }); await wait(400);
  }, home = async () => { await ev(() => window.__fog.extract()); await until(() => window.__fog.G.screen === 'result', null, 9000); await P.quiet(); };
  const q = () => ev(() => { const F = window.__fog, C = F.HUD._dbg().calls; return { map: F.HUD.mapOpen(), open: C ? C.open : null, choice: C ? C.choice : '', words: document.querySelectorAll('.ca-box').length, said: window.__calls.splice(0).join(), aim: F.G.raid.player.aim }; }), again = () => until(() => window.__fog.HUD._dbg().calls.wait <= 0);
  /** As short as it can be, whatever the machine is busy with: the game sees it down in one frame and up in the next. */
  const tap = async (b, after) => { await ev((i) => new Promise((r) => { const q = window.__pad.buttons[i]; q.pressed = true; q.value = 1; requestAnimationFrame(() => { q.pressed = false; q.value = 0; requestAnimationFrame(r); }); }), IX[b]); await wait(after); };
  await raid(1); await hit('create', 300); const a0 = await q(); await hit('circle', 350); const a1 = await q();
  check('alone create opens the map, and of the calls there is nothing', a0.map && a0.open === null && !a0.words && !a1.map && !a1.said, { a0, a1 });
  await home(); await raid(2);
  await tap('create', 200); const b0 = await q(); await hit('up', 300); const b1 = await q(); await hit('circle', 350); const b2 = await q(); await again();
  check('with a mate create says what fits and opens no map; that is on the d-pad as before', b0.said === '0' && !b0.map && b1.map && !b1.said && !b2.map, { b0, b1, b2 });
  await set('create', 1); await until(() => window.__fog.HUD._dbg().calls.open === 'ring'); const c0 = await q(); await stick(null, [-0.4, -0.85]); await wait(120); const c1 = await q(); await shot('call'); await stick(null, [0, 0]); await set('create', 0); await P.frames(3); const c2 = await q(); await again();
  check('held it brings the words round the middle, the right stick chooses and does not turn him, letting go says it', c0.open === 'ring' && !c0.choice && c1.choice === '待て' && Math.abs(c1.aim - c0.aim) < 0.05 && c2.said === '2' && !c2.open && !c2.map, { c0, c1, c2 });
  await stick(null, [0.95, 0]); await wait(250); await set('create', 1); await until(() => window.__fog.HUD._dbg().calls.open === 'ring'); await wait(120); const g0 = await q(); await set('create', 0); await P.frames(3); const g1 = await q(); await stick(null, [0, 0]); await wait(80);
  check('a stick that was aiming when the button went down chooses nothing by itself, and he goes on aiming there', g0.open === 'ring' && !g0.choice && Math.abs(g0.aim) < 0.1 && !g1.said && !g1.open && Math.abs(g1.aim) < 0.1, { g0, g1 });
  await set('create', 1); await until(() => window.__fog.HUD._dbg().calls.open === 'ring'); await hit('circle', 80); const d0 = await q(), low = await ev(() => window.__fog.Input.state.sneak); await set('create', 0); await P.frames(3); const d1 = await q();
  check('○ calls it off, says nothing and does nothing else', !d0.open && !low && !d1.said && !d1.open && !d1.map, { d0, low, d1 });
  // in the settings it stands with its picture; whoever has put something else on that button has no call on the controller, and it says nothing of one
  const table = () => ev(() => { const F = window.__fog; F.Screens.show('hub', { tab: 'settings' }); return [...document.querySelectorAll('.st-how [data-hand="pad"][data-pg="do:call"]')].map((e) => e.getAttribute('aria-label')).join(); });
  const give = (map) => ev((map) => { const F = window.__fog; F.G.profile.settings.padMap = map && { ...F.Pad.map, ...map }; F.App.applySettings(); }, map);
  await home(); const t0 = await table(); await give({ reload: 'create' }); const t1 = await table(); await raid(2); await ev(() => { window.__fog.G.raid.player.activeWeapon().ld.n = 1; }); await hit('create', 200); const e0 = await q(), loads = await ev(() => !!window.__fog.G.raid.player.reload); await give(null);
  check('the settings show its button; given to something else it does that, and no call is left on the controller', !!t0 && !t1 && loads && !e0.said && !e0.open && !e0.map, { t0, t1, loads, e0 });
}

const jobs = sizes.flatMap(([w, h]) => parts.map((part) => [w, h, part]));
const one = async () => {
  for (let j; (j = jobs.shift());) {
    const [w, h, part] = j, t0 = Date.now();
    let P = null;
    try {
      P = await open(w, h, part);
      await { play, shop, keep, reach, call }[part](P);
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
