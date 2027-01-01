// End-to-end smoke test (core): boots the game in Chromium on several devices, walks through
// title → hub → 隠れ家 tab (the landscape device also checks the tab bar at 640×360 and 812×375 with a home-bar inset)
// → port extraction → port death → then the refinery (Lv 3), the shipyard (Lv 5) and the cape (Lv 7): unlock → reload → deploy → switch →
// ride home → the jobs of that map. Fails on any page error, console error or visible #err banner. Pre-installed Playwright Chromium; never run `playwright install`.
// Usage: node tools/smoke.mjs [--port=8799] [--devices="iPhone 13 landscape,iPhone 13,desktop"] [--shots] [--real=5000]
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';
import { MAPS } from '../js/data/maps.js';
import { ALL_TASKS } from '../js/data/tasks.js';
import { MODULE_IDS } from '../js/data/hideout.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)];
}));
const port = Number(opt.port || 8799);
const devList = String(opt.devices || 'iPhone 13 landscape,iPhone 13,desktop').split(',').map((s) => s.trim()).filter(Boolean);
const realMs = Number(opt.real || 4000);
const shotsDir = path.join(root, '.shots');
if (opt.shots) fs.mkdirSync(shotsDir, { recursive: true });

// Every destination after the port, read from the data: the ride its switch calls, and its complete job list (extraction jobs + 霧中通信).
const TOURS = Object.entries(MAPS).filter(([, m]) => m.minLevel > 1).sort((a, b) => a[1].minLevel - b[1].minLevel).map(([map, m]) => {
  const jobs = ALL_TASKS.filter((t) => t.goal.map === map && !t.ch), ride = m.extracts.find((e) => e.kind === 'switch');
  return { map, name: m.name, level: m.minLevel, sw: m.switches.length === 1 ? m.switches[0].name : '制御盤', ride: ride.id, delay: ride.delay, exits: m.extracts.length,
    calls: m.extracts.filter((e) => e.kind === 'switch').map((e) => e.name + m.switches.find((s) => s.id === e.switchId).name + 'を起動後' + e.delay + '秒'),
    power: jobs.find((t) => t.goal.type === 'switch').id, home: jobs.find((t) => t.goal.type === 'extract_via' && t.goal.extract === ride.id).id, jobs: jobs.map((t) => t.id) };
});
if (TOURS.map((t) => t.map).join() !== 'refinery,shipyard,cape' || TOURS.some((t) => t.jobs.length < 7)) throw new Error('unexpected maps or jobs: ' + JSON.stringify(TOURS));

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(port)], { cwd: root, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));

let failures = 0;
const fail = (dev, msg) => { failures++; console.log(`FAIL [${dev}] ${msg}`); };
const pass = (dev, msg) => console.log(`ok   [${dev}] ${msg}`);

const browser = await chromium.launch();
try {
  for (const dev of devList) {
    const ctxOpts = dev === 'desktop' ? { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 } : { ...devices[dev], deviceScaleFactor: 1 };
    if (!ctxOpts.viewport) { fail(dev, 'unknown device'); continue; }
    const ctx = await browser.newContext(ctxOpts);
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push('pageerror: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
    page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text().slice(0, 300)); });
    const tag = dev.replace(/\s+/g, '-').toLowerCase();
    const shot = async (name) => { if (opt.shots) await page.screenshot({ path: path.join(shotsDir, `smoke-${tag}-${name}.png`) }); };
    const state = () => page.evaluate(() => ({ screen: window.__fog && window.__fog.G.screen, raid: !!(window.__fog && window.__fog.G.raid), err: (() => { const e = document.getElementById('err'); return e && !e.hidden ? e.textContent : ''; })() }));
    const waitFor = async (fn, arg, ms = 8000) => { try { await page.waitForFunction(fn, arg, { timeout: ms }); return true; } catch (e) { return false; } };

    await page.goto(`http://localhost:${port}/index.html?dev=1`, { waitUntil: 'load' });
    if (!(await waitFor(() => window.__fogBooted === true))) { fail(dev, 'game did not boot: ' + errors.join(' / ')); await ctx.close(); continue; }
    pass(dev, 'booted');
    await page.waitForTimeout(800);
    await shot('1-title');
    let s = await state();
    if (s.screen !== 'title') fail(dev, 'expected title screen, got ' + s.screen);

    // title → hub with a real tap/click on the screen centre
    const vp = ctxOpts.viewport;
    if (dev === 'desktop') await page.mouse.click(vp.width / 2, vp.height / 2); else await page.touchscreen.tap(vp.width / 2, vp.height / 2);
    if (!(await waitFor(() => window.__fog.G.screen === 'hub', null, 4000))) {
      fail(dev, 'tap on title did not open the hub (screen=' + (await state()).screen + ')');
      await page.evaluate(() => window.__fog.App.show('hub'));
    } else pass(dev, 'title → hub by tap');
    await page.waitForTimeout(500);
    await shot('2-hub');
    const locked = await page.evaluate((maps) => maps.every((m) => document.querySelector('[data-map="' + m + '"]')?.disabled) &&
      document.querySelector('[data-map="port"]')?.getAttribute('aria-pressed') === 'true', TOURS.map((t) => t.map));
    if (!locked) fail(dev, 'a new profile must have the port selected and the other three places locked');
    else pass(dev, TOURS.map((t) => t.map).join(', ') + ' locked for a new profile');

    // 隠れ家 tab (six modules since 0.9 in a list, the chosen one beside it): a real tap/click opens it; the 7-tab bar fits without scrolling
    const tabSel = '.hub-tab[data-tab="hideout"]';
    if (dev === 'desktop') await page.click(tabSel); else await page.tap(tabSel);
    if (!(await waitFor((ids) => [...document.querySelectorAll('.hub-pane[data-pane="hideout"]:not([hidden]) .ho-mod')].map((e) => e.dataset.id).join() === ids && document.querySelectorAll('.ho-card').length === 1, MODULE_IDS.join(), 3000))) fail(dev, '隠れ家 tab did not open');
    else {
      const bar = await page.evaluate(() => {
        const nav = document.querySelector('.hub-tabs'), r = nav.getBoundingClientRect();
        const tabs = [...nav.querySelectorAll('.hub-tab')].map((b) => b.getBoundingClientRect());
        return { n: tabs.length, over: nav.scrollHeight > nav.clientHeight + 1 || nav.scrollWidth > nav.clientWidth + 1,
          inside: tabs.every((t) => t.top >= r.top - 1 && t.bottom <= r.bottom + 1 && t.left >= r.left - 1 && t.right <= r.right + 1) };
      });
      if (bar.n !== 7 || bar.over || !bar.inside) fail(dev, 'tab bar does not fit: ' + JSON.stringify(bar)); else pass(dev, '隠れ家 tab open, 7 tabs fit');
    }
    await page.waitForTimeout(300);
    await shot('2b-hideout');
    // short landscape phones (SPEC §12): 640×360 (360-dp Android, fullscreen) and 812×375 with a 21 px home-bar inset
    // (iPhone mini / X from the home screen). All 7 tabs fit, ≥ 36 px each, none under the inset.
    if (/landscape/.test(dev)) {
      for (const [w, h, inset] of [[640, 360, 0], [812, 375, 21]]) {
        await page.setViewportSize({ width: w, height: h });
        const fit = await page.evaluate(async (sb) => {
          document.documentElement.style.setProperty('--safe-b', sb + 'px');
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          const nav = document.querySelector('.hub-tabs');
          const tabs = [...nav.querySelectorAll('.hub-tab')].map((b) => b.getBoundingClientRect());
          return { n: tabs.length, over: nav.scrollHeight > nav.clientHeight + 1, minH: Math.round(Math.min(...tabs.map((t) => t.height)) * 10) / 10,
            bottom: Math.round(Math.max(...tabs.map((t) => t.bottom))), limit: innerHeight - sb };
        }, inset);
        const at = `${w}×${h}` + (inset ? ` + ${inset} px inset` : '');
        if (fit.n !== 7 || fit.over || fit.minH < 36 || fit.bottom > fit.limit + 1) fail(dev, 'tab bar does not fit at ' + at + ': ' + JSON.stringify(fit));
        else pass(dev, `7 tabs fit at ${at} (${fit.minH} px each)`);
        await shot(`2c-tabs-${w}x${h}`);
        await page.evaluate(() => document.documentElement.style.removeProperty('--safe-b'));
      }
      await page.setViewportSize(vp);
      await page.waitForTimeout(300);
    }

    // raid 1: real-time play for a few seconds, then extract
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    if (!(await waitFor(() => window.__fog.G.screen === 'raid' && !!window.__fog.G.raid))) { fail(dev, 'raid did not start'); await ctx.close(); continue; }
    pass(dev, 'raid started');
    if (!(await page.evaluate(() => window.__fog.G.raid.map.id === 'port'))) fail(dev, 'first raid must be at the port');
    await page.evaluate(() => { window.__fog.god(true); });
    await page.waitForTimeout(realMs);
    const cam = await page.evaluate(() => { const c = window.__fog.G.raid.cam; return { x: c.x, y: c.y, zoom: c.zoom, vw: c.vw, vh: c.vh }; });
    if (!(cam.vw > 100 && cam.zoom > 0)) fail(dev, 'raid.cam not set by the renderer: ' + JSON.stringify(cam)); else pass(dev, 'renderer sets raid.cam ' + JSON.stringify(cam));
    const lit = await page.evaluate(() => {
      const c = document.getElementById('game');
      const t = document.createElement('canvas'); t.width = 32; t.height = 18;
      const g = t.getContext('2d'); g.drawImage(c, 0, 0, 32, 18);
      const d = g.getImageData(0, 0, 32, 18).data; let sum = 0; for (let i = 0; i < d.length; i += 4) sum += d[i] + d[i + 1] + d[i + 2];
      return sum / (d.length / 4) / 3;
    });
    if (!(lit > 3)) fail(dev, 'game canvas looks blank (mean ' + lit.toFixed(1) + ')'); else pass(dev, 'canvas drawn (mean luminance ' + lit.toFixed(1) + ')');
    await shot('3-raid');
    const sim = await page.evaluate(() => window.__fog.step(600));
    pass(dev, 'simulated 10 s headless (raid.t=' + Number(sim).toFixed(1) + ')');
    await page.evaluate(() => window.__fog.extract());
    if (!(await waitFor(() => window.__fog.G.screen === 'result', null, 6000))) fail(dev, 'extract did not reach the result screen');
    else pass(dev, 'extract → result');
    await page.waitForTimeout(600);
    await shot('4-result-extracted');

    // back to hub, raid 2: die
    await page.evaluate(() => window.__fog.App.show('hub'));
    // 取引 after the first raid: every trader with goods and a service, a purchase, a sale, all with real taps
    try {
      const press = (selector) => dev === 'desktop' ? page.click(selector, { timeout: 4000 }) : page.tap(selector, { timeout: 4000 });
      await page.waitForTimeout(400);
      await press('.hub-tab[data-tab="trade"]');
      const seen = [];
      for (const id of ['yoichi', 'nagi', 'kanna', 'toji', 'yura', 'minato']) {
        await press('.tr-f[data-id="' + id + '"]');
        if (!(await waitFor((id) => document.querySelector('.tr-f.on')?.dataset.id === id && document.querySelectorAll('.tr-list .of').length > 0, id))) throw Error(id + ' has no goods');
        if (id !== 'minato') {
          await press('.sub [data-v="barter"]');
          if (!(await waitFor(() => document.querySelectorAll('.tr-list .bt').length > 0))) throw Error(id + ' swaps nothing');
          seen.push(await page.evaluate(() => document.querySelectorAll('.tr-list .bt').length));
        }
        await press('.sub [data-v="service"]');
        if (!(await waitFor(() => !!document.querySelector('.tr-list .serv')?.textContent.trim()))) throw Error(id + ' does nothing besides selling');
        await press('.sub [data-v="goods"]');
      }
      if (seen.some((n) => n > 60)) throw Error('the list of swaps is not windowed: ' + seen);
      const cr = await page.evaluate(() => (window.__fog.G.profile.credits += 5000));
      await press('[data-act="buy"][data-k]:not([aria-disabled])');
      await page.waitForTimeout(400);
      if (await page.$('#modal.on .btn.primary')) await press('#modal .btn.primary');   // a dear one shows its card first
      if (!(await waitFor((cr) => window.__fog.G.profile.credits < cr, cr))) throw Error('nothing was bought');
      await shot('4b-trade');
      await press('[data-act="mode"][data-v="sell"]');
      const had = await page.evaluate(() => { const p = window.__fog.G.profile; return [p.credits, p.stash.items.length]; });
      await press('.wl-c:last-child .of-sell');
      await page.waitForTimeout(400);
      if (await page.$('#modal.on .btn.primary')) await press('#modal .btn.primary');
      if (!(await waitFor((had) => window.__fog.G.profile.credits > had[0] && window.__fog.G.profile.stash.items.length < had[1], had))) throw Error('nothing was sold');
      await shot('4c-sell');
      pass(dev, '取引: six traders, swaps, services, a purchase and a sale');
    } catch (e) { fail(dev, '取引: ' + e.message.split('\n')[0]); }
    // 記録: its four views, one search, a piece for a collection
    try {
      const press = (selector) => dev === 'desktop' ? page.click(selector, { timeout: 4000 }) : page.tap(selector, { timeout: 4000 });
      await page.waitForTimeout(400);
      await press('.hub-tab[data-tab="records"]');
      if (!(await waitFor(() => document.querySelectorAll('.sg-entry').length > 0))) throw Error('no journal');
      await press('.rc-tabs [data-act="stats"]');
      if (!(await waitFor(() => document.querySelectorAll('.rc-t').length === 10))) throw Error('numbers missing');
      await press('.rc-tabs [data-act="dex"]');
      if (!(await waitFor(() => { const n = document.querySelectorAll('.dx-c').length; return n > 4 && n < 140; }))) throw Error('the wall of 図鑑 is empty or not windowed');
      await page.fill('.dx-q input', 'はうんど');
      if (!(await waitFor(() => /ハウンド/.test(document.querySelector('.dx-c:not(.dark)')?.textContent)))) throw Error('the search finds nothing');
      await press('.dx-c:not(.dark) >> nth=0');
      if (!(await waitFor(() => !!document.querySelector('#modal.on .dlg.card')))) throw Error('no card');
      await page.waitForTimeout(350);
      await press('#modal [data-close] >> nth=0');
      await shot('4d-dex');
      await page.evaluate(async () => { const { newItem } = await import('./js/game/itemutil.js'), { autoPlace } = await import('./js/game/inventory.js'); const p = window.__fog.G.profile; if (!autoPlace(p.stash, newItem('g_dc_unsent'))) { p.stash.items.pop(); autoPlace(p.stash, newItem('g_dc_unsent')); } });
      await press('.rc-tabs [data-act="sets"]');
      if (!(await waitFor(() => document.querySelectorAll('[data-set]').length === 58))) throw Error('collections missing');
      await press('[data-act="give"][data-id="letters"]');
      await page.waitForTimeout(350);
      await press('#modal .btn.primary');
      if (!(await waitFor(() => window.__fog.G.profile.sets.letters?.length === 1))) throw Error('the piece was not handed in');
      await shot('4e-sets');
      pass(dev, '記録: journal, numbers, 図鑑 with a search, a piece for a collection');
    } catch (e) { fail(dev, '記録: ' + e.message.split('\n')[0]); }
    await page.waitForTimeout(300);
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    if (!(await waitFor(() => window.__fog.G.screen === 'raid' && !!window.__fog.G.raid))) fail(dev, 'second raid did not start');
    else {
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.__fog.die());
      if (!(await waitFor(() => window.__fog.G.screen === 'result', null, 20000))) fail(dev, 'death did not reach the result screen');
      else pass(dev, 'death → result');
      await page.waitForTimeout(600);
      await shot('5-result-dead');
      const prof = await page.evaluate(() => { const p = window.__fog.G.profile; return { raids: p.stats.raids, survived: p.stats.survived, kia: p.stats.kia, inRaid: !!p.inRaid, secondary: !!p.loadout.secondary }; });
      if (prof.inRaid) fail(dev, 'profile still marked inRaid after the result');
      if (prof.raids !== 2 || prof.survived !== 1 || prof.kia !== 1) fail(dev, 'unexpected stats ' + JSON.stringify(prof)); else pass(dev, 'profile stats ' + JSON.stringify(prof));
    }
    await page.evaluate(() => window.__fog.App.show('hub'));
    await page.waitForTimeout(400);
    s = await state();
    if (s.err) fail(dev, 'error banner visible: ' + s.err);

    // Later raids: re-equip the runner, earn the level, then use the real map and deploy controls.
    for (const tour of TOURS) try {
      const press = (selector) => dev === 'desktop' ? page.click(selector, { timeout: 4000 }) : page.tap(selector, { timeout: 4000 });
      await page.evaluate(async (level) => {
        const { G, App } = window.__fog;
        const { newProfile, addXp, refreshTasks } = await import('/js/game/profile.js');
        const { XP } = await import('/js/config.js');
        G.profile.loadout = newProfile().loadout;
        addXp(G.profile, XP.levels[level - 1] - G.profile.xp);
        refreshTasks(G.profile);
        App.save();
        App.show('hub', 'deploy');
      }, tour.level);
      await press('[data-map="port"]');
      const isPort = (n) => window.__fog.G.profile.flags.map === 'port' && document.querySelectorAll('.dp-ex li').length === n, ways = MAPS.port.extracts.length;
      if (!(await waitFor(isPort, ways))) throw Error('cannot select the port');
      const portImage = await page.getAttribute('.dp-mapimg img', 'src', { timeout: 4000 });
      await press('[data-map="' + tour.map + '"]');
      const chosen = (t) => window.__fog.G.profile.flags.map === t.map &&
        document.querySelector('[data-map="' + t.map + '"]')?.getAttribute('aria-pressed') === 'true' &&
        document.querySelector('.dp-map-name')?.textContent === t.name &&
        document.querySelectorAll('.dp-ex li').length === t.exits && t.calls.length > 0 && t.calls.every((c) => [...document.querySelectorAll('.dp-ex li')].some((li) => li.textContent.startsWith(c, 1)));
      if (!(await waitFor(chosen, tour)) || (await page.getAttribute('.dp-mapimg img', 'src')) === portImage) throw Error('preview did not update');
      await press('[data-map="port"]');
      if (!(await waitFor(isPort, ways))) throw Error('cannot return to port');
      await press('[data-map="' + tour.map + '"]');
      await page.goto(`http://localhost:${port}/index.html?dev=1&scene=hub&seed=12`, { waitUntil: 'load' });
      if (!(await waitFor(() => window.__fogBooted && window.__fog?.G.screen === 'hub')) || !(await waitFor(chosen, tour))) throw Error('map selection lost on reload');
      pass(dev, `${tour.map}: Lv ${tour.level} map switch, preview and saved selection`);
      await page.waitForTimeout(350);
      if (/landscape/.test(dev)) for (const map of tour === TOURS[0] ? ['port', tour.map] : [tour.map]) {
        if (map === 'port') { await press('[data-map="port"]'); if (!(await waitFor(isPort, ways))) throw Error('cannot look at the port'); }
        else if (tour === TOURS[0]) { await press('[data-map="' + map + '"]'); if (!(await waitFor(chosen, tour))) throw Error('cannot go back to ' + map); }
        for (const [width, height] of [[640, 360], [844, 390], [vp.width, vp.height]]) {
          await page.setViewportSize({ width, height });
          // the selector and every exit at once; the picture gives way where there is no room for it, but it is whole as soon as one scrolls there
          const fits = await page.evaluate(async () => {
            const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            await frames();
            const box = document.querySelector('.dp-right'), panel = box.getBoundingClientRect(), image = document.querySelector('.dp-mapimg');
            const inside = el => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.top >= panel.top - 1 && r.bottom <= panel.bottom + 1 &&
                r.left >= panel.left - 1 && r.right <= panel.right + 1 && el.scrollWidth <= el.clientWidth + 1;
            };
            const at = box.scrollTop, all = [...document.querySelectorAll('.dp-choice, .dp-ex li')].every(inside);
            image.scrollIntoView({ block: 'nearest' }); await frames();
            const seen = inside(image) && image.getBoundingClientRect().height >= 44;
            box.scrollTop = at;
            return all && seen;
          });
          if (!fits) fail(dev, `${map}: selector and exits must fit at ${width}×${height}, and the preview below or beside them`);
          else pass(dev, `${map}: selector, exits and preview fit at ${width}×${height}`);
        }
      }
      const n = (6 + 5 * TOURS.indexOf(tour)) + '-' + tour.map;
      await shot(n + '-hub');
      await press('[data-act="deploy"]');
      if (!(await waitFor((m) => window.__fog.G.raid?.map.id === m && window.__fog.G.screen === 'raid', tour.map))) throw Error('deploy failed');
      await page.evaluate(() => window.__fog.god());
      await page.waitForTimeout(700);
      await shot(n + '-intro');
      if (dev === 'desktop') await page.keyboard.press('Space');
      else await page.touchscreen.tap(vp.width / 2, vp.height / 2);
      await page.waitForTimeout(600);
      await shot(n + '-raid');
      await page.evaluate(() => window.__fog.HUD.toggleMap(window.__fog.G.raid));
      if (!(await waitFor((t) => document.querySelector('.hm-title')?.textContent === t.name &&
        document.querySelector('.hm-switch')?.textContent === t.sw &&
        getComputedStyle(document.querySelector('.hud-map')).opacity === '1', tour))) throw Error('wrong map or switch label');
      await shot(n + '-map');
      const called = await page.evaluate(({ ride, delay }) => {
        const F = window.__fog, r = F.G.raid, s = r.switches[0];
        F.HUD.toggleMap(r);
        r.player.x = s.x; r.player.y = s.y;
        r.updateInteract();
        if (r.interactTarget?.type !== 'switch' || !r.interact()) return false;
        const ex = r.extracts.find(e => e.id === ride);
        if (!s.on || r.usable(ex)) return false;
        r.player.x = ex.x + ex.w / 2; r.player.y = ex.y + ex.h / 2;
        F.step((delay + 1) * 30, 1 / 30);
        return ex.open && r.usable(ex);
      }, tour);
      if (!called) throw Error('the switch did not call ' + tour.ride);
      await page.waitForTimeout(900);
      await shot(n + '-ride');
      await page.evaluate(() => window.__fog.step(8 * 60));
      if (!(await waitFor((t) => {
        const { screen, lastResult, profile } = window.__fog.G;
        return screen === 'result' && lastResult.result.state === 'extracted' && lastResult.result.exId === t.ride &&
          lastResult.result.map === t.map && !profile.inRaid && profile.tasks[t.power].state === 'done';
      }, tour))) throw Error('extraction by ' + tour.ride + ' or the switch job is missing from the result');
      pass(dev, `${tour.map}: deploy → ${tour.sw} → ${tour.ride} → result`);
      await page.waitForTimeout(600);
      await shot(n + '-result');
      await page.evaluate(() => window.__fog.App.show('hub', 'deploy'));
      if (!(await waitFor(chosen, tour))) throw Error('wrong selection after extraction');
      await press('.hub-tab[data-tab="tasks"]');
      await press('[data-act="view"][data-v="givers"]');      // the jobs of the six traders; the story has a tab of its own
      if (!(await waitFor((t) => {
        const jobs = [...document.querySelectorAll('.tk-goal small')].filter(el => el.textContent === t.name)
          .map(el => el.closest('[data-task]').dataset.task);
        return jobs.length === t.jobs.length && t.jobs.every(id => jobs.includes(id));
      }, tour))) throw Error('jobs missing from hub');
      await press(`[data-act="claim"][data-id="${tour.power}"]`);
      if (!(await waitFor((id) => document.querySelector('[data-act="claim"][data-id="' + id + '"]'), tour.home))) throw Error('same-raid extraction credit lost');
      await press(`[data-act="claim"][data-id="${tour.home}"]`);
      if (!(await waitFor((id) => window.__fog.G.profile.tasks[id].state === 'claimed', tour.home))) throw Error('extraction reward could not be claimed');
      pass(dev, `${tour.map}: all ${tour.jobs.length} jobs listed and two same-raid rewards claimed`);
      await press('.hub-tab[data-tab="deploy"]');
      if ((await state()).err) fail(dev, 'error banner visible after ' + tour.map);
    } catch (e) { fail(dev, tour.map + ': ' + e.message); }
    if (errors.length) for (const e of errors.slice(0, 12)) fail(dev, e);
    else pass(dev, 'no page/console errors');
    await ctx.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log(failures ? `\n${failures} FAILURE(S)` : '\nSMOKE PASSED');
process.exit(failures ? 1 : 0);
