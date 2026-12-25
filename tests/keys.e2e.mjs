// The whole game with a keyboard and a mouse, at the sizes of a computer.
//   play   title → hub → 倉庫 → raid → result → hub with nothing but the keyboard: the ring, an item in the hand, every key of a raid,
//          a held key when a menu opens or the window loses the focus, a Japanese IME switched on, Ctrl left to the browser
//   bind   the table 「キーの割り当て」: another key for an action, the two change places, what cannot be had, Esc, back to the standard, playing with it
//   signs  the pictures follow the hand: keys, controller, finger; 「キーの表示」 off
//   mouse  facts of an item under the pointer, right click, Shift and Alt, an item turned while it is dragged, let go outside, dropped; in a raid the
//          right button aims; 取引: facts, and a right click that buys nothing
//   desk   what went wrong at a desk: the thumb button of the mouse in a raid, shots over the signs of the raid, the button held while a menu
//          closes, keys pressed in the pause menu, a slider with the focus, a menu key given to the bags, a word still being converted, Esc
//          where the foot offers it, a swipe on a trackpad, the frame of the browser after the mouse has taken over
//   call   合図: alone its key is nothing; with a mate it is, tapped, held, with a digit; its row in the table and another key for it (the rest: calls.e2e.mjs)
// node tests/keys.e2e.mjs [--port=8797] [--size=1280x800,1920x1080] [--part=play,bind,signs,mouse,desk,call] [--shots=<dir>]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const opt = (k, d) => process.argv.find((v) => v.startsWith('--' + k + '='))?.slice(k.length + 3) ?? d;
const port = Number(opt('port', 8797)), base = 'http://localhost:' + port + '/index.html?dev=1&seed=74&fog=light';
const sizes = opt('size', '1280x800,1920x1080').split(',').map((s) => s.split('x').map(Number)), parts = opt('part', 'play,bind,signs,mouse,desk,call').split(','), dir = opt('shots', '');
if (dir) mkdirSync(dir, { recursive: true });
let passed = 0, failed = 0;

const up = async () => { try { return (await fetch(base)).ok; } catch (e) { return false; } };
let server = null;
if (!(await up())) {
  server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: 'ignore' });
  for (let i = 0; i < 80 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));
}
const browser = await chromium.launch();

async function open(w, h, part) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1 }), page = await ctx.newPage(), errors = [], tag = part + ' ' + w + 'x' + h;
  page.setDefaultTimeout(9000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => {
    window.__pad = { id: 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, value: 0 })) };
    window.__padOn = false; window.__menus = [];
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => (window.__padOn ? [window.__pad, null, null, null] : [null, null, null, null]) });
    window.addEventListener('contextmenu', (e) => window.__menus.push(e.defaultPrevented));     // after everybody else
  });
  let n = 0;
  const P = {
    page, errors, w, h, kb: page.keyboard, ms: page.mouse, ev: (f, a) => page.evaluate(f, a), wait: (ms) => page.waitForTimeout(ms),
    check(name, ok, detail) { if (ok) passed++; else failed++; console.log((ok ? 'PASS ' : 'FAIL ') + tag + ': ' + name + (ok || detail === undefined ? '' : '  [' + (typeof detail === 'string' ? detail : JSON.stringify(detail)) + ']')); return ok; },
    frames: (k = 2) => page.evaluate((k) => new Promise((r) => { const f = () => (k-- > 0 ? requestAnimationFrame(f) : r()); f(); }), k),
    until: (f, a, ms = 6000) => page.waitForFunction(f, a, { timeout: ms }).then(() => true, () => false),
    async key(k, after = 0) { await page.keyboard.press(k); await P.frames(2); if (after) await P.wait(after); },
    quiet: () => P.until(() => !document.body.classList.contains('scr-fresh')),
    shot: async (k) => { if (dir) await page.screenshot({ path: dir + '/' + part + w + '-' + String(n++).padStart(2, '0') + '-' + k + '.png' }); },
    at: () => page.evaluate(() => { const e = window.__fog.PadNav.cur; return e ? { text: (e.getAttribute('aria-label') || e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50), data: { ...e.dataset }, item: e._it && e._it.u } : null; }),
    ring: () => page.evaluate(() => ({ on: !!document.querySelector('#padring.on'), bar: !!document.querySelector('#padbar.on'), keys: document.body.classList.contains('keynav') })),
    /** Carry the ring to a thing with the arrow keys, by the shortest way. */
    async to(sel) {
      for (let i = 0; i < 6; i++) {
        const d = await page.evaluate((s) => {
          const N = window.__fog.PadNav, all = N.things(), goal = [...document.querySelectorAll(s)].find((e) => all.includes(e));
          if (!goal || !N.cur) return 'none';
          if (N.cur === goal) return [];
          const q = [[N.cur, N.lane, []]], been = new Set([N.cur]);
          while (q.length) {
            const [e, l, path] = q.shift();
            for (const d of ['Up', 'Down', 'Left', 'Right']) { const to = N.way(e, d.toLowerCase(), l); if (!to || been.has(to[0])) continue; if (to[0] === goal) return [...path, d]; been.add(to[0]); q.push([...to, [...path, d]]); }
          }
          return 'none';
        }, sel);
        if (d === 'none') return false;
        if (!d.length) return true;
        for (const k of d) await P.key('Arrow' + k);
      }
      return false;
    },
    async press(sel, after = 150) { const ok = await P.to(sel); await P.wait(300); if (ok) await P.key('Enter', after); return ok; },
    /** Middle of an element. */
    mid: (sel, i = 0) => page.evaluate(([s, i]) => { const e = [...document.querySelectorAll(s)].filter((x) => x.checkVisibility() && (!x.matches('.ii') || x._it))[i]; if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [sel, i]),
    /** What the raid has come to. */
    q: () => page.evaluate(() => {
      const F = window.__fog, r = F.G.raid, p = r.player, i = F.Input.state;
      return { x: p.x, y: p.y, ammo: p.ammoInMag(), reload: !!p.reload, wi: p.wi, to: p.swap ? p.swap.to : null, heal: p.heal ? p.heal.it.id : '', aim: i.aimActive, fire: i.fire, sneak: i.sneak, sprint: i.sprint, move: Math.hypot(i.move.x, i.move.y), throwOn: i.throwAim.on, thrown: r.thrown.length, throwId: p.throwId,
        bags: F.InvUI.isOpen(), pane: F.Bags.s && F.Bags.s.pane ? F.Bags.s.pane.kind : '', map: F.HUD.mapOpen(), paused: !!r.paused, modal: document.getElementById('modal').classList.contains('on'), on: i.on };
    }),
  };
  await page.goto(base);
  await P.until(() => window.__fogBooted && window.__fog && window.__fog.G.screen === 'title', null, 20000);
  await P.quiet();
  return P;
}
const fresh = (P) => P.ev(() => { const F = window.__fog; F.reset(); Object.assign(F.G.profile.settings, { vol: 0, tips: false }); F.G.profile.flags.tutorial = false; F.App.applySettings(); });

/** In a raid, alone, on open ground, with two guns, rounds, medicine, food and two kinds to throw. */
async function field(P) {
  if (!(await P.ev(() => !!window.__fog.G.raid))) await P.ev(() => window.__fog.App.startRaid({ skipChecks: true }));
  await P.until(() => window.__fog.G.raid && window.__fog.G.raid.state === 'play' && window.__fog.G.screen === 'raid', null, 9000);
  await P.ev(async () => {
    const F = window.__fog, r = F.G.raid, p = r.player, [iu, inv, { ITEMS }] = await Promise.all(['game/itemutil', 'game/inventory', 'data/items'].map((f) => import('/js/' + f + '.js'))), all = Object.values(ITEMS);
    r.actors = [p]; r.spawnAI = () => null; r.quiet = 1e9; p.god = true;
    const gun = all.find((d) => d.type === 'weapon' && d.wclass === 'rifle' && d.auto), am = all.find((d) => d.type === 'ammo' && d.caliber === gun.caliber), w = iu.newItem(gun.id);
    w.ld = { a: am.id, n: gun.mag }; p.inv.primary = w; p.weapons[0] = w;
    p.inv.backpack = iu.newItem(all.filter((d) => d.type === 'backpack').sort((a, b) => b.grid[0] * b.grid[1] - a.grid[0] * a.grid[1])[0].id);
    const give = (id, o) => { for (const g of p.carriedGrids()) if (inv.autoPlace(g, iu.newItem(id, o))) return; };
    give(am.id, { n: Math.min(30, am.stack) });
    for (const f of [(d) => d.type === 'food' && d.use.w > 20 && !(d.use.e > 0), (d) => d.type === 'food' && d.use.e > 20 && !(d.use.w > 0), (d) => d.type === 'throw' && d.kind === 'smoke', (d) => d.type === 'throw' && d.kind === 'flash', (d) => d.type === 'med' && d.use.heal > 20]) give(all.find(f).id);
    r.onInventoryChanged();
    const X = Math.floor(p.x / 32), Y = Math.floor(p.y / 32); let best = null, low = 1e9;
    for (let y = 6; y < r.map.h - 6; y++) for (let x = 6; x < r.map.w - 6; x++) {
      const d = Math.hypot(x - X, y - Y); if (d >= low) continue;
      let free = true; for (let i = -3; free && i <= 3; i++) for (let j = -3; j <= 3; j++) if (!r.map.walkable(x + i, y + j)) { free = false; break; }
      if (free) { low = d; best = [x, y]; }
    }
    if (!best) throw new Error('no open ground');
    p.x = (best[0] + 0.5) * 32; p.y = (best[1] + 0.5) * 32;
  });
  await P.wait(300);
}

// ------------------------------------------------------------------ play
async function play(P) {
  const { check, kb, key, wait, until, ev, at, shot, q } = P;
  check('the title says how to start, with the key in its picture', await ev(() => { const e = document.querySelector('.ti-start-tx'); return /開始/.test(e.textContent) && !!e.querySelector('[data-pg="ok"] svg'); }));
  await fresh(P);
  await key('Enter');
  check('Enter starts', await until(() => window.__fog.G.screen === 'hub'));
  await P.quiet(); await wait(150);
  const none = await P.ring(); await key('ArrowDown', 120); const some = await P.ring(), a0 = await at();
  check('no ring until the first arrow key; it brings the ring and the line at the foot, and moves nothing yet', !none.on && !none.bar && some.on && some.bar && some.keys && !!a0, { none, some, a0 });
  const line = await ev(() => [...document.querySelectorAll('#padbar span')].map((e) => [e.innerText.trim(), e.querySelectorAll('svg.pg-cap1, svg.pg-cap2').length, e.querySelectorAll('svg').length]));
  check('the line shows keys, not buttons', line.length > 1 && line.every(([, k, all]) => k > 0 && k === all), line);
  const tab = () => ev(() => window.__fog.Screens.tab), tabs = [await tab()];
  for (let i = 0; i < 6; i++) { await key('KeyE', 60); tabs.push(await tab()); }
  await key('KeyE', 60); const round = await tab(); await key('KeyQ', 60); const last = await tab(); await key('PageDown', 60);
  check('E, Q and Page Down turn all seven tabs over, round and round', new Set(tabs).size === 7 && round === tabs[0] && last === tabs[6] && (await tab()) === tabs[0], { tabs, round, last });
  await key('Digit4', 100); const four = await tab(); await key('Digit2', 250);
  check('1 to 7 open them', four === tabs[3] && (await tab()) === 'stash', { four });

  // ---- the 倉庫
  const own = () => ev(() => { const p = window.__fog.G.profile, L = p.loadout; return JSON.stringify([p.stash.items.map((i) => [i.it.id, i.x, i.y, i.r]), Object.entries(L).map(([k, v]) => [k, v && v.id, v && v.g && v.g.items.map((i) => [i.it.id, i.x, i.y, i.r]), v && v.items && v.items.map((i) => [i.it.id, i.x, i.y])])]); });
  const drag = () => ev(() => { const d = window.__fog.Bags.drag; return d ? { x: Math.round(d.left), y: Math.round(d.top), rot: d.rot, ok: !!(d.target && d.target.ok) } : null; });
  await P.to('.inv-stash .ii'); let a = await at();
  await key('Enter', 150); const card = await ev(() => { const c = document.querySelector('.icard'); return !!c && c.contains(document.activeElement); }); await shot('card');
  await key('Escape', 150);
  check('倉庫: Enter opens the card with the focus in it, Esc closes it and the ring is back on the item', !!a?.item && card && !(await ev(() => !!document.querySelector('.icard:not(.in)') || !!document.querySelector('.icard')?.contains(document.activeElement))) && (await at())?.item === a.item, { a, card, now: await at() });
  const was = await own();
  await key('Space'); const d0 = await drag(); await key('ArrowDown'); await key('ArrowDown'); await key('ArrowRight'); const d1 = await drag(); await shot('hand'); await key('Escape', 250);
  check('倉庫: Space takes it into the hand, the arrows carry it, Esc puts it back', !!d0 && !!d1 && (d0.x !== d1.x || d0.y !== d1.y) && !(await drag()) && (await own()) === was && (await tab()) === 'stash', { d0, d1 });
  await key('Space'); await key('ArrowDown'); await key('ArrowDown'); await key('ArrowDown'); const d2 = await drag(); await key('Space', 250); const put = await own();
  check('倉庫: Space again puts it down there', !!d2?.ok && !(await drag()) && put !== was && (await at())?.item === a.item, { d2, now: await at() });
  await key('KeyM', 250); const on = await own(); await P.to('.inv-stash .ii'); await key('Shift+Enter', 250);
  check('倉庫: M and Shift + Enter move an item on at once', on !== put && (await own()) !== on);
  await ev(async () => { const F = window.__fog, [iu, inv, { ITEMS }] = await Promise.all(['game/itemutil', 'game/inventory', 'data/items'].map((f) => import('/js/' + f + '.js'))); window.__long = iu.newItem(Object.values(ITEMS).find((d) => d.type === 'weapon' && d.w > d.h * 2).id); inv.autoPlace(F.G.profile.stash, window.__long); F.InvUI.refresh(); });
  await wait(150);
  for (let i = 0; i < 40 && (await ev(() => window.__fog.PadNav.cur?._it !== window.__long)); i++) await key(await ev(() => { const N = window.__fog.PadNav, g = N.things().find((e) => e._it === window.__long); if (!g) return 'ArrowDown'; const a = N.cur.getBoundingClientRect(), b = g.getBoundingClientRect(); return b.top > a.bottom - 4 ? 'ArrowDown' : b.left > a.right - 4 ? 'ArrowRight' : b.right < a.left + 4 ? 'ArrowLeft' : 'ArrowUp'; }));
  await key('Space'); const r0 = await drag(); await key('KeyR'); const r1 = await drag(); await key('KeyE'); const r2 = await drag(); await key('Escape', 250);
  check('倉庫: in the hand R turns it and E takes it to the next free place', !!r0 && !!r1 && r0.rot !== r1.rot && !!r2 && (r2.x !== r1.x || r2.y !== r1.y), { r0, r1, r2 });
  // writing: the letters go into the field, the arrow down leaves it
  {
    if (!(await ev(() => !!document.querySelector('.ist-find input')?.checkVisibility()))) await P.press('[data-a="find"]', 250);
    const field = await P.to('.ist-find input');
    if (field) {
      if (await ev(() => document.activeElement.tagName !== 'INPUT')) await key('Enter', 60); await kb.type('qe1'); await wait(60);
      const v = await ev(() => ({ v: document.activeElement.value, tab: window.__fog.Screens.tab })); await key('ArrowDown', 80);
      check('in a text field the keys write; the arrow down leads out of it', v.v === 'qe1' && v.tab === 'stash' && (await ev(() => document.activeElement.tagName !== 'INPUT')), v);
    } else check('there is a field to write in', false);
  }

  // ---- into the raid
  await fresh(P); await ev(() => window.__fog.Screens.show('hub', {})); await wait(150); await P.quiet(); await key('ArrowDown', 60); await key('Digit1', 250);
  // the large map of 出撃: + and − at any time, the arrows as soon as there is something to move (before that they are the ring's), Esc closes it
  {
    const chart = () => ev(async () => { const { BigMap } = await import('/js/ui/bigmap.js'), n = BigMap.now(); return n && { s: n.s, whole: n.whole, x: n.ox, y: n.oy, ring: window.__fog.PadNav.cur?.dataset.act }; }), hold = async (k) => { await kb.down(k); await wait(300); await kb.up(k); await P.frames(3); };
    const there = await P.press('.dp-mapimg') && await until(() => !!document.querySelector('.bigmap .bm-bar b:not(:empty)')); await wait(340);
    const a = await chart(); await key('ArrowDown', 60); const b = await chart(); await key('+', 60); await key('+', 60); const c = await chart(); await shot('map');
    await hold('ArrowRight'); const d = await chart(); await hold('ArrowUp'); const e = await chart(); await wait(120); const f = await chart(); await key('ArrowLeft'); const l = await chart(); await key('KeyQ', 60); const g = await chart(); await key('KeyE', 60); const n = await chart();
    for (let i = 0; i < 5; i++) await key('-', 60); const h = await chart(); await key('Escape', 300);
    check('出撃: on the large map + and − (E and Q too) change its size, the arrows move the ring over all of it and the map when it is near', there && a.whole && a.ring === 'in' && b.whole && b.ring === 'whole' && c.s > a.s * 2 && c.ring === 'whole' && d.x < c.x && d.y === c.y && d.ring === 'whole' && e.y > d.y && f.x === e.x && f.y === e.y && l.x > f.x && g.s < l.s && n.s > g.s && h.whole, { there, a, b, c, d, e, f, l, g, n, h });
    check('出撃: Esc closes the large map and nothing else', await ev(() => !document.getElementById('modal').classList.contains('on') && window.__fog.G.screen === 'hub' && window.__fog.Screens.tab === 'deploy' && window.__fog.PadNav.cur?.dataset.act === 'bigmap'), await at());
    // the window is turned while it is open: the tab is drawn anew, and afterwards one is at the new picture
    const was = P.page.viewportSize(); await P.press('.dp-mapimg'); await until(() => !!document.querySelector('.bigmap .bm-bar b:not(:empty)')); await wait(340);
    await P.page.setViewportSize({ width: Math.round(was.width * 0.7), height: Math.round(was.height * 0.8) }); await wait(400); await key('Escape', 420);
    const turned = await ev(() => ({ at: document.activeElement.className, back: !!document.activeElement.closest('#scr-hub .dp-mapimg'), shut: !document.getElementById('modal').classList.contains('on') }));
    await P.page.setViewportSize(was); await wait(400);
    check('出撃: Esc leads back to the picture also if the window has changed with the large map open', turned.back && turned.shut, turned);
  }
  check('Enter on 出撃する goes into the raid', (await P.press('.dp-go')) && (await until(() => window.__fog.G.raid && window.__fog.G.screen === 'raid' && window.__fog.G.raid.state === 'play', null, 9000)), await at());
  await field(P); await shot('raid');
  check('raid: no ring; the keys stand at what they do', await ev(() => { const s = (q) => { const e = document.querySelector('#hud ' + q); return !!e && e.checkVisibility() && !!e.querySelector('svg'); }; return !document.querySelector('#padring.on, #padbar.on') && s('.hud-keys') && s('.hw-k1') && s('.hw-k2') && !document.querySelector('.tc-layer.is-show'); }));

  const walk = async (k, more) => { const u = await q(); if (more) await kb.down(more); await kb.down(k); await wait(250); await until(([x, y]) => { const p = window.__fog.G.raid.player; return Math.hypot(p.x - x, p.y - y) > 14; }, [u.x, u.y], 2500); const m = await q(); await kb.up(k); if (more) await kb.up(more); await wait(90); return { dx: Math.round(m.x - u.x), dy: Math.round(m.y - u.y), sprint: m.sprint, sneak: m.sneak }; };
  const W = await walk('KeyW'), S = await walk('KeyS'), A = await walk('KeyA'), D = await walk('KeyD'), U = await walk('ArrowUp'), R = await walk('KeyS', 'ShiftLeft');
  check('raid: W A S D and the arrows walk, with Shift it runs', W.dy < -8 && S.dy > 8 && A.dx < -8 && D.dx > 8 && U.dy < -8 && R.sprint && R.dy > 8 && !S.sprint, { W, S, A, D, U, R });
  await key('KeyC'); const c1 = (await q()).sneak; await key('KeyC'); const c2 = (await q()).sneak; await kb.down('KeyX'); await wait(330); const c3 = (await q()).sneak; await kb.up('KeyX'); await P.frames(2); const c4 = (await q()).sneak;
  await kb.down('ControlLeft'); await wait(60); const c5 = (await q()).sneak; await kb.up('ControlLeft');
  check('raid: C goes low and up again, held (or X) only as long as it is held; Ctrl does nothing', c1 && !c2 && c3 && !c4 && !c5, [c1, c2, c3, c4, c5]);
  const wi = (n) => until((n) => window.__fog.G.raid.player.wi === n && !window.__fog.G.raid.player.swap, n, 4000);
  await key('Digit1'); await wi(0); await key('Digit1'); const w1 = await q(); await key('Digit2'); await until(() => window.__fog.G.raid.player.swap || window.__fog.G.raid.player.wi === 1, null, 3000); const w2 = await q(); await wi(1); await key('Digit2'); const w3 = await q(); await key('Digit1'); await wi(0); await key('KeyQ'); const w4 = await wi(1); await key('Digit1'); await wi(0);
  check('raid: 1 and 2 take that weapon, the one in hand again does nothing; Q changes', w1.wi === 0 && w1.to === null && (w2.to === 1 || w2.wi === 1) && w3.wi === 1 && w3.to === null && w4, { w1: w1.to, w2: w2.to, w3: w3.to, w4 });
  await ev(() => { const p = window.__fog.G.raid.player; p.activeWeapon().ld.n = 2; }); await wait(120); const kr = await ev(() => document.querySelector('#hud .hw-kr').checkVisibility()); await shot('low');
  await key('KeyR'); const rl = (await q()).reload;
  check('raid: with few rounds left R stands at the magazine, and loads it', kr && rl && (await until(() => window.__fog.G.raid.player.ammoInMag() > 2, null, 7000)));
  await ev(() => { const b = window.__fog.G.raid.player.body; b.water = 40; b.energy = 60; }); await key('Digit4', 80); const e1 = (await q()).heal; await key('Digit4', 80); const e0 = (await q()).heal;
  await ev(() => { const b = window.__fog.G.raid.player.body; b.water = 80; b.energy = 50; }); await key('Digit4', 80); const e2 = (await q()).heal; await key('Digit4', 80);
  await ev(() => { const b = window.__fog.G.raid.player.body; b.water = 99; b.energy = 99; }); await key('Digit4', 80); const e3 = (await q()).heal;
  const does = await ev(async (l) => { const { ITEMS } = await import('/js/data/items.js'); return l.map((id) => (id ? [ITEMS[id].use.w || 0, ITEMS[id].use.e || 0] : null)); }, [e1, e2]);
  check('raid: 4 drinks or eats, whichever is lower; once more stops it; with a full stomach nothing', does[0]?.[0] > 0 && !e0 && does[1]?.[1] > 0 && !e3, { e1, e0, e2, e3 });
  await ev(() => { const b = window.__fog.G.raid.player.body; b.light.chest = 60; b.hp.armL = b.max.armL * 0.4; }); await wait(250);
  await key('Digit3', 80); const h1 = (await q()).heal; await key('KeyH', 80); const h2 = (await q()).heal;
  check('raid: 3 treats the worst wound, H does the same and stops it', !!h1 && !h2, { h1, h2 });
  const t0 = (await q()).throwId; await key('Digit5', 60); const t1 = (await q()).throwId; await key('KeyT', 60);
  check('raid: 5 and T take the next kind to throw', t0 !== t1 && (await q()).throwId !== t1, { t0, t1 });
  await P.ms.move(P.w / 2 + 160, P.h / 2 - 60); await kb.down('KeyG'); await wait(150); const g1 = await q(); await kb.press('Escape'); await wait(80); const g2 = await q(); await kb.up('KeyG'); await wait(120); const g3 = await q();
  await kb.down('KeyG'); await wait(130); await P.ms.down({ button: 'right' }); await wait(60); const g4 = await q(); await P.ms.up({ button: 'right' }); await kb.up('KeyG'); await wait(100);
  check('raid: G held aims the throw, Esc and the right button call it off', g1.throwOn && !g2.throwOn && !g2.modal && g3.thrown === 0 && !g4.throwOn && (await q()).thrown === 0, { g1: g1.throwOn, g2: g2.throwOn, g3: g3.thrown, g4: g4.throwOn });
  await kb.down('KeyG'); await wait(130); await kb.up('KeyG');
  check('raid: letting go throws', await until(() => window.__fog.G.raid.thrown.length > 0, null, 3000));
  const n0 = await ev(() => document.querySelector('.ht-name').textContent); await key('KeyN', 120);
  check('raid: N shows the way to another exit', n0 !== (await ev(() => document.querySelector('.ht-name').textContent)));
  for (const [k, what, shut] of [['Tab', 'bags', 'Tab'], ['KeyI', 'bags', 'Escape'], ['KeyB', 'bags', 'Escape'], ['KeyM', 'map', 'KeyM'], ['KeyM', 'map', 'Escape']]) {
    await key(k, 280); const u = await q(); await shot(k); await key(shut, 280); const v = await q();
    check('raid: ' + k + ' opens the ' + (k === 'KeyB' ? 'state of the body' : what) + ', ' + shut + ' closes it', u[what] && (k !== 'KeyB' || u.pane === 'body') && !v[what] && !v.modal && !v.paused, { u: [u[what], u.pane], v: [v[what], v.modal] });
  }

  // ---- a box, with the ring
  const box = await ev(async () => {
    const r = window.__fog.G.raid, p = r.player;
    for (const c of r.containers.filter((x) => !x.lock && x.grid.items.length > 2)) for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      p.x = (c.tx + 0.5 + dx * 1.2) * 32; p.y = (c.ty + 0.5 + dy * 1.2) * 32; await new Promise((s) => setTimeout(s, 130));
      if (r.interactTarget && r.interactTarget.obj === c) { window.__box = c; return c.grid.items.length; }
    }
    return 0;
  });
  await wait(150); const cap = await ev(() => { const e = document.querySelector('#hud .hp-key'); return e.checkVisibility() && !!e.querySelector('[data-pg="do:interact"] svg.pg-cap1'); }); await shot('prompt');
  await key('Space', 250); const o1 = (await q()).bags; await key('Escape', 250); await key('KeyE', 250); const o2 = (await q()).bags; await key('Escape', 250); await key('KeyF', 250);
  check('raid: F, E and Space search a box; its key stands beside the words', box > 2 && cap && o1 && o2 && (await q()).bags, { box, cap, o1, o2 });
  await key('ArrowRight', 60); const got = await until(() => window.__fog.PadNav.cur?._it && window.__box.grid.items.some((i) => i.it === window.__fog.PadNav.cur._it), null, 9000), b0 = await ev(() => window.__box.grid.items.length);
  await key('KeyM', 250); const b1 = await ev(() => window.__box.grid.items.length), s1 = await q(); await shot('box');
  check('raid: the ring waits for what is found, M takes it and does not open the map', got && b1 === b0 - 1 && s1.bags && !s1.map, { got, b0, b1 });
  const has = () => ev(() => { const e = window.__fog.PadNav.cur; return !!e && !!e._it && window.__fog.G.raid.player.carriedGrids().some((g) => g.items.some((i) => i.it === e._it)); }); let mine = false; for (let i = 0; i < 3 && !mine; i++) { await key('KeyQ', 80); mine = await has(); } const now = await at();
  const cnt = () => ev(() => window.__fog.G.raid.player.carriedGrids().reduce((n, g) => n + g.items.length, 0)), k0 = await cnt(); await key('KeyX', 200); const k1 = await cnt(); await key('Delete', 200);
  check('raid: Q goes to what is carried, X and Delete drop it', mine && k1 === k0 - 1 && (await cnt()) === k0 - 2, { mine, now, k0, k1, k2: await cnt() });
  await key('Tab', 300);
  check('raid: Tab closes the bags with the ring in them', !(await q()).bags);

  // ---- held keys, the focus lost, an IME, the browser's own keys
  await field(P);
  await kb.down('KeyW'); await wait(120); const f1 = (await q()).move; await kb.press('Tab'); await wait(250); await kb.press('Tab'); await wait(250); const f2 = (await q()).move; await kb.up('KeyW'); await kb.down('KeyW'); await wait(80); const f3 = (await q()).move;
  await ev(() => window.dispatchEvent(new Event('blur'))); await wait(60); const f4 = (await q()).move; await kb.up('KeyW');
  check('raid: a key held while a menu opens, or the window loses the focus, is let go', f1 > 0.5 && f2 === 0 && f3 > 0.5 && f4 === 0, [f1, f2, f3, f4]);
  if ((await q()).modal) await key('Escape', 300);
  const cdp = await P.page.context().newCDPSession(P.page), ime = (type, code) => cdp.send('Input.dispatchKeyEvent', { type, code, key: 'Process', windowsVirtualKeyCode: 229, nativeVirtualKeyCode: 229 });
  await ime('rawKeyDown', 'KeyD'); await wait(200); const i1 = (await q()).move; await ime('keyUp', 'KeyD'); await wait(60); const i2 = (await q()).move; await ime('rawKeyDown', 'KeyM'); await ime('keyUp', 'KeyM'); await wait(250); const i3 = (await q()).map; await ime('rawKeyDown', 'KeyM'); await ime('keyUp', 'KeyM'); await wait(250);
  check('raid: with a Japanese IME switched on the keys work all the same', i1 > 0.5 && i2 === 0 && i3 && !(await q()).map, [i1, i2, i3]);
  const took = await ev(() => ['ctrlKey', 'metaKey', 'altKey'].map((m) => { const e = new KeyboardEvent('keydown', { code: 'KeyR', key: 'r', [m]: true, bubbles: true, cancelable: true }); document.body.dispatchEvent(e); return e.defaultPrevented; }));
  check('Ctrl, Cmd and Alt with a key are left to the browser', took.every((x) => !x) && !(await q()).reload, took);
  await key('Escape', 350); const p1 = await q(), pa = await ev(() => document.activeElement.textContent); await key('ArrowDown', 80); await key('ArrowUp', 80); await wait(300); await key('Escape', 350); const p2 = await q(); await key('KeyP', 350); const p3 = await q(); await key('Escape', 350);
  check('raid: Esc and P stop it, Esc goes on', p1.modal && p1.paused && !p2.modal && !p2.paused && p3.modal && !(await q()).modal, { p1: p1.modal, pa, p2: p2.modal, p3: p3.modal });

  // ---- out, and home
  await ev(() => window.__fog.extract());
  check('the result comes', await until(() => window.__fog.G.screen === 'result', null, 9000));
  await P.quiet(); await wait(1500); await key('ArrowDown', 80); await shot('result');
  for (let i = 0; i < 12 && !/拠点へ|倉庫へ/.test((await at())?.text || ''); i++) await key('ArrowDown', 40);
  await key('Enter');
  check('Enter leads home', await until(() => window.__fog.G.screen === 'hub'));
  await P.quiet(); await wait(150); await P.ms.move(P.w / 2, P.h / 2); await P.ms.move(P.w / 2 + 90, P.h / 2 + 10, { steps: 6 }); await wait(120); const m = await P.ring();
  check('the mouse puts the ring and the line away', !m.on && !m.bar && !m.keys, m);
}

// ------------------------------------------------------------------ bind
async function bind(P) {
  const { check, kb, key, wait, ev, shot, q } = P;
  await fresh(P); await key('Enter'); await P.until(() => window.__fog.G.screen === 'hub'); await P.quiet(); await key('Digit7', 200); await key('ArrowDown', 80);
  check('the table opens', (await P.press('.st-keys summary', 200)) && (await ev(() => document.querySelector('.st-keys').open)));
  const cap = (a) => ev((a) => document.querySelector('.st-keys [data-k="' + a + '"] .pgs')?.getAttribute('aria-label') || '', a), map = () => ev(() => window.__fog.Keys.map), saved = () => ev(() => window.__fog.G.profile.settings.keyMap);
  const row = (a) => '.st-keys [data-st="keybind"][data-k="' + a + '"]';
  await P.press(row('reload'), 60); const wait1 = await ev((s) => document.querySelector(s).classList.contains('wait'), row('reload')); await shot('ask'); await key('KeyF', 150);
  check('a key for an action: the one that had it gets the old one', wait1 && (await cap('reload')) === 'Fキー' && (await cap('interact')) === 'Rキー' && (await saved())?.reload === 'KeyF', [await cap('reload'), await cap('interact')]);
  await P.press(row('heal'), 60); await key('Escape', 100); const e1 = (await map()).heal; await P.press(row('heal'), 60); await key('F6', 100); const e2 = (await map()).heal; await P.press(row('heal'), 60); await key('ShiftLeft', 100); const e3 = (await map()).heal, tab = await ev(() => window.__fog.Screens.tab);
  check('Esc calls it off; keys of the browser and Shift are refused', [e1, e2, e3].every((x) => x === 'Digit3') && tab === 'settings' && (await cap('heal')) === '3キー', [e1, e2, e3, tab]);
  await P.press(row('heal'), 60); await key('KeyV', 100); await P.press(row('sneak'), 60); await key('Space', 150); await shot('table');
  const n = Object.values(await map());
  check('Space can be given away, too, and presses nothing when it comes up', (await cap('sneak')) === 'スペースキー' && (await cap('heal')) === 'Vキー' && new Set(n).size === n.length && !(await ev(() => !!document.querySelector('.st-keys .wait'))), n);
  await field(P); await ev(() => { const p = window.__fog.G.raid.player; p.activeWeapon().ld.n = 1; p.body.light.chest = 60; p.body.hp.armL = 5; }); await wait(200);
  await key('KeyF', 80); const r1 = (await q()).reload; await P.until(() => !window.__fog.G.raid.player.reload, null, 7000);
  await key('KeyV', 100); const h1 = (await q()).heal; await key('KeyV', 100); await key('Digit3', 80); const h2 = (await q()).heal; await key('Space'); const s1 = (await q()).sneak; await key('Space'); await key('KeyH', 80); const h3 = (await q()).heal; await key('KeyV', 100);
  const cap2 = await ev(() => [...document.querySelectorAll('#hud .hud-acts .ha-heal .pgs')].map((e) => e.getAttribute('aria-label')).join());
  check('the raid is played with them, and its pictures show them', r1 && !!h1 && !h2 && s1 && !!h3 && cap2 === 'Vキー', { r1, h1, h2, s1, h3, cap2 });
  await key('Escape', 350); await ev(() => { window.__fog.Screens.openSettings(); }); await wait(500); await key('ArrowDown', 60);
  await P.press('.st-dlg .st-keys summary', 150); await P.press('.st-dlg [data-st="keyunbind"]', 200);
  check('標準に戻す, from the settings in a raid', (await saved()) === null && (await map()).reload === 'KeyR' && (await cap('reload')) === 'Rキー', await saved());
  await P.press('.st-dlg ' + row('map'), 60); await key('Escape', 150); const still = await ev(() => !!document.querySelector('.st-dlg')); void kb;
  check('Esc while a key is asked for does not close the settings', still);
}

// ------------------------------------------------------------------ signs
async function signs(P) {
  const { check, key, wait, ev, shot, until } = P;
  await fresh(P); await key('Enter'); await until(() => window.__fog.G.screen === 'hub'); await P.quiet(); await field(P); await P.ms.move(P.w / 2 + 100, P.h / 2);
  const pics = () => ev(() => { const s = (q) => { const e = document.querySelector('#hud ' + q); return !e || !e.checkVisibility() ? '-' : e.querySelector('.pg-cap1') ? 'key' : e.querySelector('svg') ? 'pad' : '?'; }; return [s('.hud-keys'), s('.hw-k1'), s('.ha-throw .pgs')]; });
  await wait(600); const a = await pics(); await shot('keys');
  await ev(() => { window.__pad.buttons[10].pressed = true; window.__pad.buttons[10].value = 1; window.__padOn = true; }); await until(() => window.__fog.Pad.state.used, null, 4000); await ev(() => { window.__pad.buttons[10].pressed = false; window.__pad.buttons[10].value = 0; }); await until(() => document.querySelector('#hud').classList.contains('pad'), null, 3000); await wait(150);
  const b = await pics(); await shot('pad');
  await key('KeyC', 60); await key('KeyC', 200); const c = await pics();
  check('the pictures follow the hand: keys, controller, keys', a.join() === 'key,key,key' && b.join() === '-,-,pad' && c.join() === 'key,key,key', { a, b, c });
  await ev(() => { const F = window.__fog; F.G.profile.settings.keySigns = false; F.App.applySettings(); }); await wait(100); const d = await pics();
  const tile = await ev(() => document.querySelector('#hud .ha-throw').checkVisibility()); await ev(() => { const F = window.__fog; F.G.profile.settings.keySigns = true; F.App.applySettings(); });
  check('「キーの表示」 off takes them away, not what they stand at', d.join() === '-,-,-' && tile, { d, tile });
  const over = await ev(() => { const box = (e) => e.getBoundingClientRect(), all = [...document.querySelectorAll('#hud :is(.hud-keys, .hud-wp, .hud-st, .ha, .ht-guide, .ht-clock)')].filter((e) => e.checkVisibility()), bad = []; for (const x of all) for (const y of all) if (x !== y) { const a = box(x), b = box(y); if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) bad.push(x.className + '/' + y.className); } return bad; });
  check('nothing of it covers anything', !over.length, over);
  const cur = await ev(() => getComputedStyle(document.querySelector('.tc-layer')).cursor); await key('Tab', 250); const cur2 = await ev(() => { const l = document.querySelector('.tc-layer'); return getComputedStyle(l).pointerEvents + ' ' + getComputedStyle(document.querySelector('.inv-root .ii')).cursor; }); await key('Tab', 200);
  check('in a raid the cross hair stands for the pointer, over the bags the pointer is back', cur === 'none' && cur2 === 'none grab', { cur, cur2 });
}

// ------------------------------------------------------------------ mouse
async function mouse(P) {
  const { check, kb, ms, key, wait, ev, shot, mid, q, until } = P;
  await fresh(P); await key('Enter'); await P.until(() => window.__fog.G.screen === 'hub'); await P.quiet();
  await ev(async () => {
    const F = window.__fog, [iu, inv, { ITEMS }] = await Promise.all(['game/itemutil', 'game/inventory', 'data/items'].map((f) => import('/js/' + f + '.js'))), all = Object.values(ITEMS), p = F.G.profile;
    window.__helm = iu.newItem(all.find((d) => d.type === 'helmet' && d.tier === 3).id); window.__worn = p.loadout.helmet = iu.newItem(all.find((d) => d.type === 'helmet' && d.tier === 2).id);
    window.__long = iu.newItem(all.find((d) => d.type === 'weapon' && d.slot === 'primary' && d.w > d.h * 2).id);
    for (const it of [window.__helm, window.__long]) inv.autoPlace(p.stash, it);
    F.Screens.show('hub', { tab: 'stash' }); F.InvUI.refresh();
    window.__at = (it) => { const e = [...document.querySelectorAll('.ii')].find((x) => x._it === it && x.checkVisibility()); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  });
  if ((await ev(() => window.__fog.Screens.tab)) !== 'stash') await key('Digit2', 200);
  await wait(300);
  const where = (n) => ev((n) => window.__at(window[n]), n), hov = () => ev(() => { const h = document.getElementById('hover'); return h && h.classList.contains('on') ? h.innerText.replace(/\s+/g, ' ') : ''; }), card = () => ev(() => { const c = document.querySelector('.icard:not(.in)'); if (!c) return null; const r = c.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, n: c.getAttribute('aria-label') }; });
  const go = async (p) => { await ms.move(p[0] - 30, p[1] - 60); await ms.move(p[0], p[1], { steps: 3 }); };
  // in a wide window the column at the right of the bags (invins.js) says what elsewhere the panel at the pointer and the card say
  const ins = await ev(() => !!document.querySelector('.inv-hub.has-ins')), col = () => ev(() => { const c = document.querySelector('.inv-ins .icard'); return c && c.checkVisibility() ? { helm: c._it === window.__helm, look: c.classList.contains('look'), t: c.innerText.replace(/\s+/g, ' ') } : null; });
  let p = await where('__helm'); await go([p[0], p[1] - 20]); const t0 = Date.now(); await ms.move(...p); const h0 = Date.now() - t0 < 100 ? await hov() : ''; await wait(220); const h1 = await hov(), k1 = ins && await col(); await shot('hover');
  if (ins) check('after a moment the facts stand in the column beside the bags, with those of what is worn; no panel at the pointer', !h1 && k1 && k1.helm && k1.look && /防護等級/.test(k1.t) && /（今 /.test(k1.t), { h1, k1 });
  else check('after a moment the facts stand beside the pointer, with the difference to what is worn', (!h0 || Date.now() - t0 > 330) && /防護等級/.test(h1) && /[+−]\d/.test(h1) && /比べて/.test(h1), { h0, h1 });
  const inside = ins || await ev(() => { const r = document.getElementById('hover').getBoundingClientRect(); return r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; });
  await ms.wheel(0, 40); await wait(60); const h2 = await hov(); await go(await where('__helm')); await wait(220); const h3 = await hov(); await ms.down(); const h4 = await hov(); await ms.up(); await wait(450);
  if (!ins) check('they go with a scroll and with a press', inside && !h2 && !!h3 && !h4, { inside, h2, h4 });
  const c0 = await card(), k2 = ins && await col(); await wait(50); await go([10, P.h - 10]); await wait(220); const k3 = ins && await col(); await key('Escape', 100);
  if (ins) check('one click chooses it: the buttons work, and it stays when the mouse has gone', k2 && k2.helm && !k2.look && k3 && k3.helm && !k3.look, { k2, k3 });
  else check('one click opens the card, as it always did', !!c0, c0);
  p = await where(ins ? '__long' : '__helm'); await go(p); await ms.click(p[0], p[1], { button: 'right' }); const c1 = await card(), k4 = ins && await col(), menus = await ev(() => window.__menus.slice()); await shot('right');
  if (ins) check('a right click chooses it, too, and never brings the menu of the browser', k4 && !k4.helm && !k4.look && menus.length > 0 && menus.every(Boolean) && !(await hov()), { k4, menus });
  else check('a right click opens the card at the pointer at once, and never the menu of the browser', !!c1 && Math.abs(c1.l - p[0]) < 40 + (c1.r - c1.l) && c1.t < p[1] + 60 && c1.b <= P.h && menus.length > 0 && menus.every(Boolean) && !(await hov()), { c1, p, menus });
  await key('Escape', 100); const lay = () => ev(() => { const p = window.__fog.G.profile, has = (g, it) => g.items.some((e) => e.it === it); return { worn: p.loadout.helmet === window.__helm ? 'new' : p.loadout.helmet ? 'old' : '', stash: has(p.stash, window.__helm), gun: p.loadout.primary === window.__long, gunStash: has(p.stash, window.__long) }; });
  p = await where('__helm'); await kb.down('Alt'); await ms.click(...p); await wait(200); const a1 = await lay(); p = await where('__helm'); await ms.click(...p); await wait(200); await kb.up('Alt'); const a2 = await lay();
  check('Alt + click puts it on, and takes it off', a1.worn === 'new' && !a1.stash && a2.worn !== 'new' && a2.stash && !(await card()), { a1, a2 });
  p = await where('__long'); await kb.down('Shift'); await ms.click(...p); await wait(200); await kb.up('Shift'); const s1 = await lay(); p = await where('__long'); await ms.dblclick(...p); await wait(400); const s2 = await lay();
  check('Shift + click moves it on at once, a double click as before', s1.gun && s2.gunStash && !(await card()), { s1, s2 });

  // ---- dragging
  const rot = () => ev(() => { const g = document.querySelector('.inv-ghost.on'); return g ? g.offsetWidth > g.offsetHeight : null; });
  p = await where('__long'); await go(p); await ms.down(); await ms.move(p[0] + 60, p[1] + 90, { steps: 4 }); const d0 = await rot(); await key('KeyR'); const d1 = await rot(); await ms.wheel(0, 100); await wait(60); const d2 = await rot(); await ms.down({ button: 'right' }); await wait(40); const d3 = await rot(); await ms.up({ button: 'right' }); await wait(200); await shot('drag');
  check('while it is dragged R, the wheel and the right button turn it', d0 === true && d1 === false && d2 === true && d3 === false && !(await card()), [d0, d1, d2, d3]);
  const cur = await ev(() => getComputedStyle(document.querySelector('.inv-root.dragging .ii')).cursor), l0 = await lay();
  await ms.move(P.w - 6, P.h - 6); await ms.move(P.w + 40, P.h + 30); await ms.up(); await wait(250);
  check('the hand is closed over it; let go outside the window it goes back', /grabbing|not-allowed/.test(cur) && (await rot()) === null && JSON.stringify(await lay()) === JSON.stringify(l0), { cur, l: await lay() });
  p = await where('__long'); await go(p); await ms.down(); await ms.move(p[0] + 40, p[1] + 40, { steps: 3 }); await ms.down({ button: 'right' }); await ms.up(); await wait(120); await until(() => !document.querySelector('.inv-ghost.on'), null, 2000); const e0 = await rot(); await ms.up({ button: 'right' }); await wait(150);
  check('the left button let go while the right one is down puts it down, and no card comes', e0 === null && !(await card()), { e0, c: await card() });

  // ---- 取引
  await key('Digit4', 300); await ev(() => { window.__menus.length = 0; }); p = await mid('.hub-pane:not([hidden]) .of[data-item] .of-tx');
  if (!p) { p = await mid('.hub-pane:not([hidden]) [data-act="who"]'); if (p) { await ms.click(...p); await wait(400); } p = await mid('.hub-pane:not([hidden]) .of[data-item] .of-tx'); }
  const cr = await ev(() => window.__fog.G.profile.credits);
  if (check('取引: there are goods', !!p)) {
    await go(p); await wait(250); const s = await hov(); await shot('shop'); await ms.click(p[0], p[1], { button: 'right' }); await wait(450); const sheet = await ev(() => document.getElementById('modal').classList.contains('on')); await shot('offer');
    const buy = await mid('.hub-pane:not([hidden]) .of .of-buy'); await key('Escape', 200); if (buy) { await ms.click(buy[0], buy[1], { button: 'right' }); await wait(450); }
    check('取引: the facts come there, too; a right click opens the offer and buys nothing', !!s && sheet && (await ev(() => window.__fog.G.profile.credits)) === cr && (await ev(() => window.__menus.length > 0 && window.__menus.every(Boolean))), { s, sheet, menus: await ev(() => window.__menus) });
    await key('Escape', 200);
  }

  // ---- a raid
  await field(P); const n = () => ev(() => window.__fog.G.raid.player.carriedGrids().reduce((k, g) => k + g.items.length, 0));
  await ms.move(P.w / 2 + 200, P.h / 2 - 80); await wait(100); const m0 = await q(); await ms.down({ button: 'right' }); await wait(700); const m1 = await q(), cam = await ev(() => window.__fog.G.raid.cam.x - window.__fog.G.raid.player.x); await shot('aim'); await ms.down(); await wait(120); await ms.up(); const m2 = await q(); await ms.up({ button: 'right' }); await wait(60); const m3 = await q();
  check('raid: the right button aims without firing, the left one fires meanwhile', !m0.aim && m1.aim && m1.ammo === m0.ammo && m2.ammo < m1.ammo && m2.aim && !m3.aim, { m0: m0.aim, m1: m1.aim, ammo: [m0.ammo, m1.ammo, m2.ammo], m3: m3.aim, cam });
  await wait(300); const w0 = (await q()).wi; await ms.wheel(0, 100); await wait(80); const w1 = await q();
  check('raid: the wheel changes the weapon', w1.to !== null && w1.to !== w0, w1);
  await key('Tab', 350); p = await mid('.inv-raid .ig .ii'); await go(p); await wait(200); const r1 = await hov(), n0 = await n(); await shot('bags'); await key('KeyX', 200); const n1 = await n();
  check('raid: the facts come over the bags; X drops what lies under the pointer', (!!r1 || (await ev(() => !!document.querySelector('.inv-raid.has-ins')))) && n1 === n0 - 1 && (await q()).bags, { r1, n0, n1 });
  p = await mid('.inv-raid .ig .ii'); await ms.click(p[0], p[1], { button: 'right' }); await wait(60); const rc = await card() || await col(); if (!rc || !rc.t.length) await key('Escape', 150); const r2 = await q();
  check('raid: a right click opens the card there (or chooses it for the column), Esc closes only that', !!rc && !rc.look && r2.bags, { rc, bags: r2.bags });
}

// ------------------------------------------------------------------ desk
async function desk(P) {
  const { check, kb, ms, key, wait, ev, shot, mid, q, until, page } = P;
  await fresh(P); await key('Enter'); await until(() => window.__fog.G.screen === 'hub'); await P.quiet();
  const tab = () => ev(() => window.__fog.Screens.tab), cdp = await page.context().newCDPSession(page);

  // ---- the hub: Esc where the foot offers it, the digits by their place
  await key('Digit5', 200); const t5 = await tab(); await key('ArrowDown', 80); const foot = await ev(() => document.querySelector('#padbar').innerText.includes('戻る')); await key('Escape', 200); const t1 = await tab();
  check('Esc leads from any tab back to the first, as the line at the foot says', t5 === 'tasks' && foot && t1 === 'deploy', { t5, foot, t1 });
  await ev(() => { for (const type of ['keydown', 'keyup']) document.body.dispatchEvent(new KeyboardEvent(type, { code: 'Digit4', key: "'", bubbles: true, cancelable: true })); }); await wait(200);
  check('the row of digits opens the tabs on a French keyboard, too', (await tab()) === 'trade', await tab());
  await ms.move(P.w / 2, P.h / 2); await ms.move(P.w / 2 + 60, P.h / 2 + 10, { steps: 5 }); await key('Digit2', 300);
  if (!(await ev(() => !!document.querySelector('.ist-find input')?.checkVisibility()))) { const b = await mid('[data-a="find"]'); if (b) await ms.click(...b); await wait(250); }
  await ev(() => document.querySelector('.ist-find input').focus()); await kb.type('ab'); await wait(80);
  const conv = (k) => ev((k) => { const f = document.querySelector('.ist-find input'); f.dispatchEvent(new KeyboardEvent('keydown', { code: k, key: k, isComposing: true, bubbles: true, cancelable: true })); return { there: document.activeElement === f, v: f.value, tab: window.__fog.Screens.tab }; }, k);
  const c1 = await conv('Enter'), c2 = await conv('Escape');
  check('Enter and Esc for a word still being converted belong to the IME', c1.there && c1.v === 'ab' && c2.there && c2.v === 'ab' && c2.tab === 'stash', { c1, c2 });
  await kb.press('Escape'); await wait(80); await kb.press('Escape'); await wait(80); if ((await tab()) === 'stash') await key('Escape', 200);

  // ---- the frame of the browser
  await key('Digit4', 250); await key('ArrowDown', 60); await key('ArrowRight', 60); await key('ArrowDown', 60); await ms.move(P.w / 2, P.h / 2 + 40); await ms.move(P.w / 2 + 90, P.h / 2 + 60, { steps: 6 }); await wait(150);
  const line = () => ev(() => { const e = document.activeElement; return e && e !== document.body ? getComputedStyle(e).outlineStyle : 'none'; }), l1 = await line(); await shot('nofocus'); await kb.press('Tab'); await wait(80); const l2 = await line();
  check('the mouse has taken over: no frame stays where the ring was; Tab brings the one of the browser', l1 === 'none' && l2 !== 'none', { l1, l2 });

  // ---- a raid
  await field(P); const cx = P.w / 2 + 200, cy = P.h / 2 - 80, rounds = async () => (await q()).ammo;
  const back = async () => { await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: cx, y: cy, button: 'back', buttons: 8, clickCount: 1 }); await wait(50); await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: cx, y: cy, button: 'back', buttons: 0, clickCount: 1 }); await wait(500); };
  await ms.move(cx, cy); await kb.press('KeyC'); await kb.press('KeyC'); await wait(100); const mark = await ev(() => (window.__same = Math.random())), has = await ev(() => history.state);
  await back(); let u = await q().catch(() => null); const same = await ev(() => window.__same || 0).catch(() => 0);
  if (!same || same !== mark || !u.modal) await ev(() => history.back()).catch(() => {});                  // a browser that leaves the button to the page: the step back itself
  await wait(400); u = await q().catch(() => null); await shot('back');
  check('raid: the thumb button of the mouse stops the raid, and does not leave the page', has === 'fog' && !!u && u.modal && u.paused && (await ev(() => window.__same || 0)) === mark, { has, u: u && [u.modal, u.paused] });
  await key('KeyM', 80); await key('Tab', 80); await key('KeyN', 80); await key('Escape', 400); const u2 = await q(); await wait(200);
  check('raid: what is pressed in the pause menu does not open the map or the bags afterwards', !u2.modal && !u2.map && !u2.bags && !(await q()).map, { modal: u2.modal, map: u2.map, bags: u2.bags });
  await ev(() => history.back()).catch(() => {}); await wait(400); const u3 = await q().catch(() => null); if (u3 && u3.modal) await key('Escape', 400);
  check('raid: and so the second time', !!u3 && u3.modal && (await ev(() => window.__same || 0)) === mark);

  const over = await ev(() => ['.hud-st', '.ht-guide', '.hud-wp'].map((s) => { const e = document.querySelector('#hud ' + s), r = e.getBoundingClientRect(); return [s, r.left + r.width / 2, r.top + r.height / 2]; })), dead = [];
  for (const [s, x, y] of over) { await ev(() => { const p = window.__fog.G.raid.player, w = p.activeWeapon(); w.ld.n = 20; }); await ms.move(x, y); await wait(120); const a = await rounds(); await ms.down(); await wait(160); await ms.up(); await wait(60); const v = await q(); if (!(v.ammo < a) || v.bags || v.modal || v.to !== null) dead.push([s, a, v.ammo, v.bags, v.to]); await wait(120); }
  check('raid: a click over the signs of the raid is a shot, not a tap on them', !dead.length, dead);
  await ms.move(cx, cy); await ev(() => { window.__fog.G.raid.player.activeWeapon().ld.n = 25; }); await key('Tab', 350); await kb.press('Tab'); await until(() => !window.__fog.InvUI.isOpen(), null, 2000); await ms.down(); await wait(900); const g = await q(); await ms.up(); await wait(120);
  check('raid: the button pressed while the bags close fires as soon as it may', !g.bags && g.ammo < 25, g.ammo);
  await ev(() => { window.__fog.G.raid.player.activeWeapon().ld.n = 25; }); await ms.down({ button: 'middle' }); await wait(80); await ms.down(); await wait(250); const g2 = await q(); await ms.up(); await wait(60); const g3 = await rounds(); await wait(250); const g4 = await rounds(); await ms.up({ button: 'middle' });
  check('raid: the left button fires while the wheel is held down, and stops', g2.ammo < 25 && g4 === g3, [g2.ammo, g3, g4]);
  const swaps = () => ev(() => { const p = window.__fog.G.raid.player; if (!window.__sw) { window.__sw = { n: 0, last: p.wi }; const f = () => { const w = p.swap ? p.swap.to : p.wi; if (w !== window.__sw.last) { window.__sw.last = w; window.__sw.n++; } requestAnimationFrame(f); }; f(); } const n = window.__sw.n; window.__sw.n = 0; return n; });
  // 45 steps, one a frame. The clock is held by hand for each of them: on a busy machine a pause between two would cut the swipe in two, and rightly count as two
  await swaps(); await ev(async () => { const l = document.querySelector('.tc-layer'), t0 = performance.now(); for (let i = 0; i < 45; i++) { performance.now = () => t0 + i * 16; try { l.dispatchEvent(new WheelEvent('wheel', { deltaY: Math.max(2, 60 - i * 1.4), deltaMode: 0, bubbles: true, cancelable: true })); } finally { delete performance.now; } await new Promise((r) => setTimeout(r, 16)); } }); await wait(900); const w1 = await swaps();
  for (let i = 0; i < 2; i++) { await ms.wheel(0, 100); await wait(1300); } const w2 = await swaps();
  check('raid: one swipe on a trackpad changes the weapon once, two notches of a wheel twice', w1 === 1 && w2 === 2, { w1, w2 });
  // the quiet step stays while a box is searched
  await ev(() => { window.__fog.G.raid.player.sneaking = false; }); await key('KeyC', 120); const n0 = (await q()).sneak; await key('Tab', 350); const n1 = await ev(() => window.__fog.G.raid.player.sneaking); await key('Tab', 300); const n2 = (await q()).sneak; await key('KeyC', 80);
  check('raid: the quiet step stays while the bags are open, and after', n0 && n1 && n2 && !(await q()).sneak, [n0, n1, n2]);
  // a stack about to be split: Esc is one step
  await key('Tab', 350); const st = await ev(() => { const e = [...document.querySelectorAll('.inv-raid .ii')].find((x) => x._it && x._it.n > 1 && x.checkVisibility()); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
  if (check('raid: there is a stack in the bags', !!st)) {
    await ms.click(st[0], st[1], { button: 'right' }); await wait(300); const b = await mid('[data-a="c-split"]'); if (b) await ms.click(...b); await wait(200); const s = () => ev(() => !!document.querySelector('.icard-split:not([hidden])')), s1 = await s(); await shot('split'); await key('Escape', 200); const s2 = await s(), b2 = (await q()).bags;
    check('raid: Esc closes the row that splits a stack, and only that', !!b && s1 && !s2 && b2, { b: !!b, s1, s2, b2 });
    for (let i = 0; i < 2 && (await q()).bags; i++) await key('Escape', 250);
  } else await key('Tab', 300);

  // ---- the settings in a raid
  await key('Escape', 350); await ev(() => { window.__fog.Screens.openSettings(); }); await wait(500); const sl = await mid('.st-dlg input[type="range"]'); await ms.click(...sl); await wait(80);
  const f1 = await ev(() => document.activeElement.type), seen = []; for (let i = 0; i < 4; i++) { await kb.press('Tab'); await wait(40); seen.push(await ev(() => { const e = document.activeElement; return !!e.closest('.st-dlg') && e !== document.body; })); } const u4 = await q();
  await ms.click(...(await mid('.st-dlg input[type="range"]'))); await wait(80); const open = await ev(() => !!document.querySelector('.st-dlg')); await kb.press('Escape'); await wait(400);
  check('raid: with a slider in hand Tab goes round in the settings and Esc closes them', f1 === 'range' && seen.every(Boolean) && !u4.bags && open && !(await ev(() => !!document.querySelector('.st-dlg'))), { f1, seen, bags: u4.bags });
  await ev(() => { const m = document.getElementById('modal'); m.classList.remove('on'); m.innerHTML = ''; }); if ((await q()).paused) { await key('Escape', 350); if ((await q()).modal) await key('Escape', 350); }

  // ---- a key that moves things in the menus, given to what the raid opens
  await ev(() => { const F = window.__fog; F.G.profile.settings.keyMap = { ...F.Keys.map, inventory: 'KeyX', map: 'KeyR', reload: 'KeyL' }; F.App.applySettings(); }); await wait(80);
  const cnt = () => ev(() => window.__fog.G.raid.player.carriedGrids().reduce((n, g) => n + g.items.length, 0)), k0 = await cnt();
  await key('KeyX', 350); const o1 = (await q()).bags; await key('ArrowDown', 80); await key('ArrowRight', 80); await key('KeyX', 350); const o2 = (await q()).bags; await key('KeyR', 350); const o3 = (await q()).map; await key('ArrowDown', 80); await key('KeyR', 350); const o4 = (await q()).map;
  check('raid: the key that opened the bags or the map closes them, though it does something else in menus', o1 && !o2 && o3 && !o4 && (await cnt()) === k0, { o1, o2, o3, o4, k: [k0, await cnt()] });
  await ev(() => { const F = window.__fog; F.G.profile.settings.keyMap = null; F.App.applySettings(); });

  // ---- the result: not with the key that was meant for the raid, then Esc goes home
  await ev(() => window.__fog.extract()); await until(() => window.__fog.G.screen === 'result', null, 9000); await kb.press('Escape'); await wait(60); const r1 = await ev(() => window.__fog.G.screen); await P.quiet(); await wait(700); await key('Escape', 300);
  check('the result: Esc goes home, but not when it came up just now', r1 === 'result' && (await until(() => window.__fog.G.screen === 'hub', null, 3000)), r1);

  // ---- a key asked for, and asked for again
  await P.quiet(); await key('Digit7', 250); await ev(() => { document.querySelector('.st-keys').open = true; }); await wait(150);
  const row = '.st-keys [data-st="keybind"][data-k="reload"]'; let p = await mid(row); await ms.click(...p); await wait(120); const a1 = await ev((s) => document.querySelector(s).classList.contains('wait'), row); p = await mid(row); await ms.click(...p); await wait(120); const a2 = await ev((s) => document.querySelector(s).classList.contains('wait'), row); await key('KeyV', 150);
  check('a second click on the button that asks for a key calls it off', a1 && !a2 && (await ev(() => window.__fog.Keys.map.reload)) === 'KeyR', { a1, a2, k: await ev(() => window.__fog.Keys.map.reload) });
}

// ------------------------------------------------------------------ call
async function call(P) {
  const { check, kb, key, wait, ev, shot, q, until } = P;
  const hear = () => ev(async () => { window.__calls = []; (await import('/js/core/events.js')).on('call', (e) => window.__calls.push(e.kind)); }), said = () => ev(() => window.__calls.splice(0).join());
  const seen = () => ev(() => [document.querySelectorAll('.ca-box, .ca-key').length, !!document.querySelector('.ca-box.on.ring'), document.querySelector('.hud-keys .ca-key .pgs')?.getAttribute('aria-label') || ''].join());
  const ring = (on) => until((on) => !!document.querySelector('.ca-box.on.ring') === on, on), again = () => until(() => window.__fog.Input.getLayout().buttons.call.enabled);
  await fresh(P); await hear(); await field(P); await key('KeyV', 60); await kb.down('KeyV'); await wait(400); const a0 = await seen(), a1 = await q(); await kb.press('Digit2'); await until(() => window.__fog.G.raid.player.wi === 1); await kb.up('KeyV');
  check('alone V is nothing: no words, no picture of it at the foot, nothing said, and a digit beside it changes the weapon', a0 === '0,false,' && !(await said()) && !a1.modal && !a1.paused && (await q()).wi === 1, [a0, a1.modal, (await q()).wi]);
  await P.page.goto(base + '&party=2&scene=raid'); await until(() => window.__fogBooted && window.__fog.G.screen === 'raid' && window.__fog.G.raid.state === 'play', null, 20000); await hear();
  await ev(() => { const F = window.__fog, r = F.G.raid; r.actors = r.actors.filter((a) => a.kind === 'player'); r.spawnAI = () => null; r.quiet = 1e9; r.player.god = true; Object.assign(F.G.profile.settings, { vol: 0, tips: false }); F.App.applySettings(); });
  await ev(() => { const p = window.__fog.G.raid.player; window.__swaps = []; const { startSwap } = p; p.startSwap = function (...a) { window.__swaps.push(a[0]); return startSwap.apply(this, a); }; });
  await key('KeyV', 80); const t0 = await said(), t1 = await seen(); await again();
  check('with a mate a short press on V says what fits, and its picture stands at the foot', t0 === '0' && t1 === '2,false,Vキー', [t0, t1]);
  await kb.down('KeyV'); await ring(true); await shot('call'); await kb.press('Digit6'); await wait(60); const h0 = await said(), h1 = await seen(), h2 = await ev(() => window.__swaps.join()); await kb.up('KeyV'); await wait(60); const h3 = await said(); await again();
  check('held it brings the eight words; a digit says one of them and is no weapon', h0 === '6' && h1.startsWith('2,false') && !h2 && !h3, [h0, h1, h2, h3]);
  await kb.down('KeyV'); await ring(true); await kb.press('Escape'); await ring(false); await kb.up('KeyV'); await wait(60); const e0 = await said(), e1 = await q(); await key('Escape', 350); const e2 = (await q()).modal; await key('Escape', 350);
  check('Esc calls it off and opens no menu; the next one does', !e0 && !e1.modal && !e1.paused && e2, [e0, e1.modal, e2]);
  // its row in the table, and another key
  const row = '.st-dlg .st-keys [data-st="keybind"][data-k="call"]', cap = () => ev((s) => { const b = document.querySelector(s); return b.closest('.st-row').querySelector('.st-lab').textContent + ' ' + b.querySelector('.pgs').getAttribute('aria-label'); }, row);
  await key('Escape', 350); await ev(() => { window.__fog.Screens.openSettings(); }); await wait(500); await key('ArrowDown', 60); await P.press('.st-dlg .st-keys summary', 150); const c0 = await cap(); await P.press(row, 60); await key('KeyL', 150); const c1 = await cap(); await shot('call-table');
  for (let i = 0; i < 3 && (await q()).modal; i++) await key('Escape', 400);
  await again(); await key('KeyV', 80); const c2 = await said(); await key('KeyL', 80); const c3 = await said(), c4 = await seen();
  check('in the table it is 合図, and another key can have it: from then on that one calls and stands at the foot, V no more', c0 === '合図 Vキー' && c1 === '合図 Lキー' && !c2 && c3 === '0' && c4 === '2,false,Lキー', [c0, c1, c2, c3, c4]);
}

const RUN = { play, bind, signs, mouse, desk, call };
try {
  for (const [w, h] of sizes) for (const part of parts) {
    let P = null;
    try { P = await open(w, h, part); await RUN[part](P); P.check('no errors', !P.errors.length, P.errors.slice(0, 3)); }
    catch (e) { failed++; console.log('FAIL ' + part + ' ' + w + 'x' + h + ': ' + e.stack.split('\n').slice(0, 4).join(' | ')); }
    if (P) await P.page.context().close();
  }
} finally { await browser.close(); if (server) server.kill(); }
console.log('\n' + passed + ' passed, ' + failed + ' failed');
process.exitCode = failed ? 1 : 0;
