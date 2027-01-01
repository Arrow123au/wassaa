// Every screen at every window of an iPad and of a computer: title, the seven tabs of the hub, raid, bags, map, pause and result.
// node tests/screens.e2e.mjs --group=ipad|split|pc|wide [--port=8990] [--only=1180x820] [--own=1.3] [--part=hub|raid] [--shots=<dir>]
// (PASS/FAIL per check; exit 1 on failure. Without --group all sizes run, which takes several minutes: a group stays below 100 s.)
// Phones have tests of their own (hub.e2e.mjs, hudlayout.mjs, presentation.e2e.mjs). The checks are functions, to be used by others too.
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';

/** [width, height, touch]: what a page really gets, with the bars of the browser taken off. */
export const GROUPS = {
  ipad: [[744, 1133, 1], [1133, 744, 1], [820, 1180, 1], [1180, 820, 1], [1024, 1366, 1], [1366, 1024, 1], [1180, 690, 1], [1133, 664, 1]],      // the last two: lying, in a browser with its bars
  split: [[507, 1180, 1], [639, 1180, 1], [694, 1024, 1], [981, 1366, 1], [900, 700, 1]],             // two apps side by side, and a small window of its own
  pc: [[1280, 720], [1366, 650], [1440, 790], [1920, 950], [1920, 1080]],
  wide: [[2560, 1300], [3440, 1330], [3840, 2000]],
};
export const TABS = ['deploy', 'stash', 'hideout', 'trade', 'tasks', 'records', 'settings'];

// ------------------------------------------------------------------ the checks: each runs in the page and gives a list of what is wrong
/** For the checks below, once per page: __S.seen(el) = the part of it that can be seen, in px of the window, or null. */
export function tools() {
  const S = window.__S = {
    z: () => +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1,
    name: (e) => e.tagName.toLowerCase() + '.' + String(e.className?.baseVal ?? e.className).trim().split(/\s+/).slice(0, 2).join('.') + ' 「' + e.textContent.trim().replace(/\s+/g, ' ').slice(0, 14) + '」',
    seen(e) {
      if (!e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) return null;
      const q = e.getBoundingClientRect(), r = { left: q.left, top: q.top, right: q.right, bottom: q.bottom };
      for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a);
        if (s.display === 'contents' || s.overflowX === 'visible' && s.overflowY === 'visible') { if (s.position === 'fixed') break; continue; }
        const c = a.getBoundingClientRect();
        if (s.overflowX !== 'visible') { r.left = Math.max(r.left, c.left); r.right = Math.min(r.right, c.right); }
        if (s.overflowY !== 'visible') { r.top = Math.max(r.top, c.top); r.bottom = Math.min(r.bottom, c.bottom); }
      }
      return r.right - r.left > 1 && r.bottom - r.top > 1 ? Object.assign(r, { whole: q }) : null;
    },
    /** What the player sees: the dialog when one is open, else the layer on top. */
    root: () => document.querySelector('#modal.on') || (document.querySelector('#inv-overlay')?.checkVisibility() ? document.querySelector('#inv-overlay') : null) ||
      (window.__fog.G.screen === 'raid' ? document.querySelector('.hud-map:not([hidden])') || document.querySelector('#hud') : document.querySelector('#scr-' + window.__fog.G.screen)),
    all: (sel) => [...S.root().querySelectorAll(sel)],
    /** Things to press, unless something else covers them on purpose. */
    buttons: () => S.all('button, a[href], input, [role="button"]').filter((b) => !b.disabled && getComputedStyle(b).pointerEvents !== 'none'),
  };
  document.body.classList.remove('scr-fresh');   // the pause for taps after a change of screen
}
/** Nothing sticks out of the window, and the page itself cannot be scrolled. */
export function outside() {
  const S = window.__S, out = [], W = innerWidth, H = innerHeight, d = document.documentElement;
  if (d.scrollWidth > W || document.body.scrollWidth > W) out.push('the page is wider than the window: ' + Math.max(d.scrollWidth, document.body.scrollWidth));
  if (d.scrollHeight > H) out.push('the page is higher than the window: ' + d.scrollHeight);
  const root = S.root(), b = root.getBoundingClientRect();
  if (b.left < -0.5 || b.top < -0.5 || b.right > W + 0.5 || b.bottom > H + 0.5 || b.width < W - 1.5 || b.height < H - 80) out.push('the layer does not fill the window: ' + [b.left, b.top, b.width, b.height].map(Math.round));
  for (const e of S.all('*')) {
    if (e.closest('svg') && e.tagName !== 'svg' || !(e.matches('button, input, canvas, img, svg') || [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()))) continue;
    const r = S.seen(e);
    if (r && (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1)) out.push(S.name(e) + ' leaves the window ' + [r.left, r.top, r.right, r.bottom].map(Math.round));
  }
  for (const e of S.all('*')) {
    const s = getComputedStyle(e);
    if (/auto|scroll/.test(s.overflowY) && !/auto|scroll/.test(s.overflowX) || s.overflowX === 'visible' || s.overflowX === 'hidden' || s.overflowX === 'clip') continue;
    if (e.scrollWidth > e.clientWidth + 1 && e.scrollHeight > e.clientHeight + 1 && S.seen(e)) out.push(S.name(e) + ' scrolls both ways');
  }
  return [...new Set(out)];
}
/** No letter is smaller than `least` px as it is drawn. */
export function small(least) {
  const S = window.__S, out = new Map(), z = S.z(), w = document.createTreeWalker(S.root(), NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const e = w.currentNode.parentElement, px = parseFloat(getComputedStyle(e).fontSize) * z;
    if (px < least - 0.01 && w.currentNode.data.trim() && !e.closest('[aria-hidden="true"], svg') && S.seen(e)) out.set(S.name(e).split(' ')[0], S.name(e) + ' ' + px.toFixed(1) + ' px');
  }
  return [...out.values()];
}
/** A finger hits everything that can be pressed: `least` px both ways (rows of a bag and links in a text are as large as they are). */
export function targets(least) {
  const S = window.__S, out = [];
  for (const b of S.buttons()) {
    const r = S.seen(b); if (!r || b.type === 'range' || b.closest('.inv-grid, .ig')) continue;
    let w = r.whole.width, h = r.whole.height;
    for (const p of ['::before', '::after']) { const s = getComputedStyle(b, p); if (s.content !== 'none' && s.position === 'absolute') { w = Math.max(w, parseFloat(s.width) * S.z() || 0); h = Math.max(h, parseFloat(s.height) * S.z() || 0); } }
    if (Math.min(w, h) < least - 0.5) out.push(S.name(b) + ' ' + Math.round(w) + '×' + Math.round(h));
  }
  return [...new Set(out)];
}
/** Where a button is drawn, there it is: a press in its middle meets it and nothing else. */
export function hits() {
  const S = window.__S, out = []; let n = 0;
  for (const b of S.buttons()) {
    const r = S.seen(b); if (!r || r.right - r.left < 20 || r.bottom - r.top < 20 || (r.bottom - r.top) < 0.6 * r.whole.height) continue;
    const x = (r.left + r.right) / 2, y = (r.top + r.bottom) / 2, at = document.elementFromPoint(x, y); n++;
    if (!at || !(b.contains(at) || at.contains(b) || at.closest('label')?.control === b)) out.push(S.name(b) + ' is covered by ' + (at ? S.name(at) : 'nothing'));
  }
  if (!n && !document.querySelector('#hud.keys')) out.push('there is nothing to press');      // in a raid with keyboard and mouse the signs take no click: each is a shot
  return out;
}
/** A picture has as many px as the screen shows of it (`share` of them): no blurred icons, charts or maps. (The canvas with the fog, the rain and the embers of the title is small on purpose and meant to be soft; its picture is an asset.) */
export function sharp(share) {
  const S = window.__S, out = new Map(), dpr = devicePixelRatio;
  for (const e of S.all('img, canvas')) {
    const r = S.seen(e), have = e.naturalWidth || e.width; if (!r || !have || e.className === 'ti-fx' || r.whole.width > innerWidth || /\/assets\/|^assets\//.test(e.getAttribute('src') || '')) continue;
    const cs = getComputedStyle(e), box = r.whole, turned = cs.objectFit === 'contain' ? Math.min(box.width / have, box.height / (e.naturalHeight || e.height)) : box.width / have;
    if (turned * dpr > 1 / share) out.set(S.name(e).split(' ')[0], S.name(e) + ' ' + have + ' px drawn ' + Math.round(box.width * dpr) + ' px wide');
  }
  return [...out.values()];
}

/** A thing of the pockets is taken by its middle and put on a free cell: the picture in the hand lies there, and then the thing does. → '' or what is wrong */
export async function dragLands(page, touch) {
  const at = await page.evaluate(() => {
    document.querySelector('.igw-pockets').scrollIntoView({ block: 'center' });
    const g = window.__fog.G.raid.player.inv.pockets, q = document.querySelector('.igw-pockets .ig').getBoundingClientRect(), c = q.width / g.w;
    const e = g.items.find((i) => (window.__held = i.it.u)), taken = new Set(g.items.map((i) => i.x + ',' + i.y));
    for (let x = g.w - 1; x >= 0; x--) if (!taken.has(x + ',0')) return { c, x, from: [q.left + (e.x + 0.5) * c, q.top + (e.y + 0.5) * c], to: [q.left + (x + 0.5) * c, q.top + 0.5 * c], z: window.__S.z() };
    return null;
  });
  if (!at) return 'no free cell';
  const cdp = touch ? await page.context().newCDPSession(page) : null, wait = (ms) => page.waitForTimeout(ms);
  const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const ghost = () => page.evaluate(() => { const g = document.querySelector('.inv-ghost.on'); if (!g) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; });
  let [x, y] = at.to;
  if (touch) { await finger('touchStart', ...at.from); await page.waitForSelector('.inv-ghost.on', { timeout: 3000 }).catch(() => {}); } else { await page.mouse.move(...at.from); await page.mouse.down(); await page.mouse.move(at.from[0] + 9 * at.z, at.from[1]); await wait(60); }
  const g0 = await ghost();
  if (!g0) return 'nothing was taken into the hand';
  if (touch) y += Math.min(g0.h, at.c * 1.5) + 22 * at.z - g0.h / 2;                            // the picture floats above the finger
  for (let i = 1; i <= 5; i++) { const px = at.from[0] + (x - at.from[0]) * i / 5, py = at.from[1] + (y - at.from[1]) * i / 5; if (touch) await finger('touchMove', px, py); else await page.mouse.move(px, py); await wait(25); }
  await wait(220);
  if (touch) { await finger('touchMove', x + 0.5, y); await wait(120); }                        // a browser may keep back the last move of a finger
  const g1 = await ghost();
  if (touch) await finger('touchEnd'); else await page.mouse.up();
  await page.waitForFunction(() => !document.querySelector('.inv-ghost.on'), null, { timeout: 4000 }).catch(() => {}); await wait(100);      // a busy computer hears late that he has let go
  const now = await page.evaluate(() => { const e = window.__fog.G.raid.player.inv.pockets.items.find((i) => i.it.u === window.__held); return e ? e.x : -1; });
  if (!g1 || Math.hypot(g1.x - at.to[0], g1.y - at.to[1]) > at.c * 0.4) return 'the picture in the hand is off by ' + (g1 ? Math.round(g1.x - at.to[0]) + ',' + Math.round(g1.y - at.to[1]) : '?') + ' px';
  return now === at.x ? '' : 'it lies in column ' + now + ' instead of ' + at.x;
}

/** The large layouts of the hub (js/ui/room.js) keep what they are for: what matters is in sight without scrolling, and nothing is blurred. */
export async function large(page, name) {
  const F = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms), pane = '.hub-pane:not([hidden]) ';
  const tab = async (t) => { await F((t) => { document.querySelector('.hub-tab[data-tab="' + t + '"]').click(); }, t); await wait(420); await F(() => document.body.classList.remove('scr-fresh')); };
  await F(tools);
  await tab('trade');
  await F(() => { document.querySelectorAll('#toasts > *').forEach((e) => e.remove()); window.__fog.App.toast('倉庫の空きが足りない', 'warn'); }); await wait(380);
  check(name + ': a message stands in the middle of the window', await F(() => { const r = document.querySelector('#toasts > *').getBoundingClientRect(), d = (r.left + r.right - innerWidth) / 2; return Math.abs(d) > 2 ? 'off by ' + Math.round(d) + ' px' : ''; }));
  if (!(await F(() => document.querySelector('.hub-main').matches('.rm-lg')))) return;
  await F(() => { const h = window.__fog.G.profile.hideout; h.bench = 3; h.comms = 3; });
  await tab('deploy');
  check(name + ' deploy: on every map danger, time, weather and the news of the radio are in sight, with every exit, the map buttons and 出撃する', await F(async () => {
    const p = window.__fog.G.profile, was = [p.level, p.flags.map], out = [], { MAPS } = await import('/js/data/maps.js');
    p.level = 20;
    for (const [map, m] of Object.entries(MAPS)) {
      p.flags.map = map; window.__fog.Screens.refresh();
      await new Promise((r) => setTimeout(r, 320));
      const news = document.querySelector('.dp-facts > div:nth-child(5) .ph'), far = m.zones.map((z) => z.name).sort((a, b) => b.length - a.length)[0] + 'の外れ';      // which raid comes next decides what the radio has to say: here the longest it ever has
      if (news) { news.innerHTML = news.innerHTML.replace(/^(受信機は(?:<wbr>)?)[^、]*/, '$1' + far); await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60))); }
      if (!news || !news.textContent.startsWith('受信機は' + far)) out.push(map + ' not the longest news: ' + news?.textContent);
      const all = ['.dp-facts dd', '.dp-ex li', '.dp-choice', '.dp-go'].map((q) => [...document.querySelectorAll(q)]);
      if (all[0].length < 5 || all[1].length !== m.extracts.length || all[2].length !== Object.keys(MAPS).length || all[3].length !== 1) out.push(map + ': ' + all.map((l) => l.length));
      out.push(...all.flat().filter((e) => { const r = window.__S.seen(e); return !r || r.whole.bottom - r.bottom > 1.5 || r.top - r.whole.top > 1.5; }).map((e) => map + ' ' + (e.matches('dd') ? e.previousElementSibling : e).textContent));
    }
    [p.level, p.flags.map] = was; window.__fog.Screens.refresh();
    return out;
  }));
  await tab('hideout');
  await page.locator('[data-act="mod"][data-id="bench"]').first().click(); await wait(320);
  check(name + ' hideout: the list of the workbench is compact', await F(() => {
    const z = window.__S.z(), r = [...document.querySelectorAll('.ho-rc')].filter((e) => e.checkVisibility()).map((e) => Math.round(e.getBoundingClientRect().height / z));
    return r.length < 5 ? 'only ' + r.length + ' rows' : Math.max(...r) > 60 ? 'a row is ' + Math.max(...r) + ' px high' : '';
  }));
  await tab('stash');
  const got = await F((pane) => {   // the largest thing in sight and the smallest one
    const all = [...document.querySelectorAll(pane + '.ist-scroll .ii')].filter((e) => { const r = window.__S.seen(e); return r && r.whole.bottom - r.bottom < 2; }).map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, r.width * r.height]; }).sort((a, b) => a[2] - b[2]);
    return [all[0], all[all.length - 1]];
  }, pane);
  for (const [k, at] of got.entries()) {
    await page.mouse.click(at[0], at[1]); await wait(600);
    check(name + ' stash: the picture of a ' + (k ? 'large' : 'small') + ' thing is sharp', await F(sharp, 0.5));
  }
  await page.keyboard.press('Escape');
  await tab('settings');
  check(name + ' settings: the slider for the size stays where the hand is', await F(async () => {
    const i = document.querySelector('.hub-pane:not([hidden]) input[type="range"][data-k="uiScale"]'); if (!i) return 'there is none';
    i.scrollIntoView({ block: 'center' });
    for (const v of [i.max, i.min]) {
      i.value = v; for (const k of ['input', 'change']) i.dispatchEvent(new Event(k, { bubbles: true }));
      await new Promise((r) => setTimeout(r, 500));
      const e = document.querySelector('.hub-pane:not([hidden]) input[type="range"][data-k="uiScale"]'), r = window.__S.seen(e);
      if (!r || r.whole.bottom - r.bottom > 1 || r.top - r.whole.top > 1) return 'at ' + v + ' it is out of sight';
    }
    window.__fog.G.profile.settings.uiScale = 1; window.__fog.App.applySettings(); return '';
  }));
}

// ------------------------------------------------------------------ the way through the game
let passes = 0, fails = 0;
function check(name, bad) {
  const ok = !bad.length;
  if (ok) passes++; else fails++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (ok ? '' : '  [' + (typeof bad === 'string' ? bad : bad.slice(0, 12).join(' | ') + (bad.length > 12 ? ' … ' + bad.length : '')) + ']'));
}
/** All checks for the screen as it is now. */
export async function look(page, name, touch) {
  await page.evaluate(tools);
  await page.waitForFunction(() => window.__S.buttons().some((b) => window.__S.seen(b)), null, { timeout: 4000 }).catch(() => {});   // it has faded in
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  await page.waitForFunction(() => ![...document.querySelectorAll('canvas.it-img')].some((c) => c.width === 1 && window.__S.seen(c)), null, { timeout: 8000 }).catch(() => {});   // the pictures are drawn one after another (kitui.js); one that never comes is found below
  const run = (f, ...a) => page.evaluate(`(${f})(${a.map((x) => JSON.stringify(x)).join(',')})`);
  check(name + ': nothing leaves the window', await run(outside));
  check(name + ': no letter below 12 px', await run(small, 12));
  if (touch) check(name + ': a finger hits every button (40 px)', await run(targets, 40));
  check(name + ': a press meets the button that is drawn there', await run(hits));
  check(name + ': pictures are sharp', await run(sharp, 0.6));
}

/** A player with gear, wounds, tasks and a stash that is not empty. */
async function player() {
  const F = window.__fog, load = (f) => import('/js/' + f + '.js');
  const [{ XP }, { ITEMS }, { autoPlace }, { newItem }] = await Promise.all(['config', 'data/items', 'game/inventory', 'game/itemutil'].map(load));
  F.reset();
  const p = F.G.profile, all = Object.values(ITEMS).filter((d) => !d.missing);
  Object.assign(p, { xp: XP.levels[9], level: 10, credits: 180000 }); Object.assign(p.stats, { raids: 23, survived: 11 });
  p.flags.tutorial = false; Object.assign(p.settings, { vol: 0, tips: false, showFps: false });
  for (const type of new Set(all.map((d) => d.type))) for (const d of all.filter((q) => q.type === type && q.w * q.h <= 12).slice(0, 5)) autoPlace(p.stash, newItem(d.id));
  for (const [slot, id] of Object.entries({ primary: 'ar_kestrel', armor: 'vest_plate', helmet: 'helm_brigade', rig: 'rig_medic', backpack: 'bp_ambulance' })) p.loadout[slot] = newItem(id);
  F.App.applySettings(); F.App.save();
}

/** One window: open(size) → page; every screen is looked at, and one thing is dragged. */
export async function walk(page, name, touch, { part = '', shot = null, own = 1 } = {}) {
  const F = (f, a) => page.evaluate(f, a), wait = (ms) => page.waitForTimeout(ms), see = async (k) => { await look(page, name + ' ' + k, touch); if (shot) await shot(k); };
  if (part !== 'raid') await see('title');
  await F(player);
  if (own !== 1) await F((v) => { const F = window.__fog; F.G.profile.settings.uiScale = v; F.App.applySettings(); }, own);
  await F(() => window.__fog.App.show('hub')); await wait(400);
  if (part !== 'raid') for (const t of TABS) {
    await F((t) => document.querySelector('.hub-tab[data-tab="' + t + '"]').click(), t); await wait(450); await see(t);
  }
  if (part !== 'raid' && own === 1) { await large(page, name); if (touch) await page.touchscreen.tap(await F(() => innerWidth / 2), 3); }   // it has used the mouse and Esc: back to the fingers
  if (part === 'hub') return;
  await F(() => window.__fog.App.startRaid({ skipChecks: true })); await page.waitForFunction(() => window.__fog.G.raid?.state === 'play', null, { timeout: 15000 });
  await F(() => { const r = window.__fog.G.raid; r.quiet = 1e9; r.player.god = true; for (const a of r.actors) if (a !== r.player) { a.x = 40; a.y = 40; } });
  await wait(900); await see('raid');
  // a crate far from the corner where all the others stand now: they would push the player away from it, and it would close
  await F(async () => { const F = window.__fog, r = F.G.raid, c = r.containers.find((x) => !x.lock && x.grid?.items.length > 2 && x.tx + x.ty > 40), { newItem } = await import('/js/game/itemutil.js'), g = r.player.inv.pockets;
    g.items.length = 0; g.items.push({ it: newItem('bandage'), x: 0, y: 0 }); r.onInventoryChanged();
    const n = r.map.nearestFree((c.tx + 0.5) * 32, (c.ty + 1.5) * 32); r.player.x = n[0]; r.player.y = n[1]; r.openLoot({ type: 'container', obj: c, grid: c.grid, name: c.name }); });
  await wait(700); await see('bags');
  // the search is over before anything is dragged: each find of worth puts a line above the crate, and what lies below moves down
  await F(() => { window.__fog.G.raid.looting.obj.searched = true; window.__fog.G.raid.onInventoryChanged(); }); await wait(600);
  check(name + ' bags: a thing that is dragged lands where it is shown', await dragLands(page, touch));
  await F(() => { const F = window.__fog; F.InvUI.close(); F.G.raid.closeLoot(); F.HUD.toggleMap(F.G.raid); }); await page.waitForSelector('.hud-map:not([hidden])'); await wait(400);
  await F(() => Promise.all(document.querySelector('.hud-map').getAnimations().map((a) => a.finished)).then(() => 0)); await see('map');
  await F(() => { const F = window.__fog; F.HUD.toggleMap(F.G.raid); F.pause(); }); await page.waitForSelector('#modal.on'); await wait(300); await see('pause');
  await F(() => { window.__fog.resume(); window.__fog.extract(); }); await page.waitForFunction(() => window.__fog.G.screen === 'result', null, { timeout: 9000 }); await wait(1500); await see('result');
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop())) {
  const opt = (k) => process.argv.find((v) => v.startsWith('--' + k + '='))?.split('=')[1], { chromium } = createRequire(import.meta.url)('playwright');
  const port = Number(opt('port') || 8990), dir = opt('shots'), only = opt('only'), every = Object.values(GROUPS).flat();
  const sizes = (opt('group') ? GROUPS[opt('group')] : every).filter(([w, h]) => !only || only === w + 'x' + h);
  if (only && !sizes.length) { const [w, h] = only.split('x').map(Number); sizes.push([w, h, !!opt('touch')]); }   // a size that is not in the list runs all the same
  if (dir) mkdirSync(dir, { recursive: true });
  const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: fileURLToPath(new URL('../', import.meta.url)), stdio: ['ignore', 'pipe', 'inherit'] });
  await once(server.stdout, 'data');
  const browser = await chromium.launch();
  try {
    for (const [width, height, touch] of sizes) {
      const name = width + 'x' + height, page = await browser.newPage({ viewport: { width, height }, hasTouch: !!touch, isMobile: !!touch, deviceScaleFactor: touch ? 2 : 1, reducedMotion: 'reduce', locale: 'ja-JP' }), errors = [];
      page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
      await page.goto('http://127.0.0.1:' + port + '/index.html?dev=1&seed=74&fog=light'); await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title'); await page.waitForTimeout(500);
      await walk(page, name, !!touch, { part: opt('part'), own: Number(opt('own') || 1), shot: dir && ((k) => page.screenshot({ path: dir + '/' + name + '-' + k + '.png' })) });
      check(name + ': no errors', errors);
      await page.close();
    }
  } finally { await browser.close(); server.kill(); }
  console.log(`${passes} passed, ${fails} failed`); process.exitCode = fails ? 1 : 0;
}
