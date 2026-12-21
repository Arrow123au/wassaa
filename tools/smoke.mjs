// End-to-end smoke test (core): boots the game in Chromium on several devices, walks through
// title → hub → 隠れ家 tab (the landscape device also checks the tab bar at 640×360 and 812×375 with a home-bar inset)
// → port extraction → port death → unlock refinery → reload → power → tug extraction. Fails on any page error, console error or visible
// #err banner. Pre-installed Playwright Chromium; never run `playwright install`.
// Usage: node tools/smoke.mjs [--port=8799] [--devices="iPhone 13 landscape,iPhone 13,desktop"] [--shots] [--real=5000]
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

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
    const locked = await page.evaluate(() => document.querySelector('[data-map="refinery"]')?.disabled &&
      document.querySelector('[data-map="port"]')?.getAttribute('aria-pressed') === 'true');
    if (!locked) fail(dev, 'a new runner must have the port selected and refinery locked');
    else pass(dev, 'refinery locked for a new runner');

    // 隠れ家 tab: a real tap/click opens it; the 7-tab bar fits without scrolling
    const tabSel = '.hub-tab[data-tab="hideout"]';
    if (dev === 'desktop') await page.click(tabSel); else await page.tap(tabSel);
    if (!(await waitFor(() => document.querySelectorAll('.hub-pane[data-pane="hideout"]:not([hidden]) .ho-card').length === 4, null, 3000))) fail(dev, '隠れ家 tab did not open');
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
    await page.waitForTimeout(300);
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    if (!(await waitFor(() => window.__fog.G.screen === 'raid' && !!window.__fog.G.raid))) fail(dev, 'second raid did not start');
    else {
      await page.waitForTimeout(1500);
      await page.evaluate(() => window.__fog.die());
      if (!(await waitFor(() => window.__fog.G.screen === 'result', null, 8000))) fail(dev, 'death did not reach the result screen');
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

    // Third raid: re-equip the runner after death, earn Lv 3, then use the real map and deploy controls.
    try {
      const press = (selector) => dev === 'desktop' ? page.click(selector, { timeout: 4000 }) : page.tap(selector, { timeout: 4000 });
      await page.evaluate(async () => {
        const { G, App } = window.__fog;
        const { newProfile, addXp, refreshTasks } = await import('/js/game/profile.js');
        G.profile.loadout = newProfile().loadout;
        addXp(G.profile, 2500 - G.profile.xp);
        refreshTasks(G.profile);
        App.save();
        App.show('hub', 'deploy');
      });
      const portImage = await page.getAttribute('.dp-mapimg img', 'src', { timeout: 4000 });
      await press('[data-map="refinery"]');
      const chosen = () => window.__fog.G.profile.flags.map === 'refinery' &&
        document.querySelector('[data-map="refinery"]')?.getAttribute('aria-pressed') === 'true' &&
        document.querySelector('.dp-map-name')?.textContent === '潮見製油所' &&
        document.querySelectorAll('.dp-ex li').length === 4 && document.querySelector('.dp-route')?.textContent.includes('非常電源');
      if (!(await waitFor(chosen)) || (await page.getAttribute('.dp-mapimg img', 'src')) === portImage) throw Error('refinery preview did not update');
      await press('[data-map="port"]');
      if (!(await waitFor(() => window.__fog.G.profile.flags.map === 'port' && document.querySelectorAll('.dp-ex li').length === 5))) throw Error('cannot return to port');
      await press('[data-map="refinery"]');
      await page.goto(`http://localhost:${port}/index.html?dev=1&scene=hub&seed=12`, { waitUntil: 'load' });
      if (!(await waitFor(() => window.__fogBooted && window.__fog?.G.screen === 'hub')) || !(await waitFor(chosen))) throw Error('map selection lost on reload');
      pass(dev, 'Lv 3 map switch, preview and saved selection');
      await page.waitForTimeout(350);
      if (/landscape/.test(dev)) {
        for (const [width, height] of [[640, 360], [844, 390], [vp.width, vp.height]]) {
          await page.setViewportSize({ width, height });
          const fits = await page.evaluate(async () => {
            await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
            const panel = document.querySelector('.dp-right').getBoundingClientRect();
            return [...document.querySelectorAll('.dp-choice, .dp-mapimg, .dp-ex li')].every(el => {
              const r = el.getBoundingClientRect();
              return r.top >= panel.top - 1 && r.bottom <= panel.bottom + 1 &&
                r.left >= panel.left - 1 && r.right <= panel.right + 1 && el.scrollWidth <= el.clientWidth + 1;
            });
          });
          if (!fits) fail(dev, `refinery selector, preview and exits must fit at ${width}×${height}`);
          else pass(dev, `refinery preview fits at ${width}×${height}`);
        }
      }
      await shot('6-refinery-hub');
      await press('[data-act="deploy"]');
      if (!(await waitFor(() => window.__fog.G.raid?.map.id === 'refinery' && window.__fog.G.screen === 'raid'))) throw Error('refinery deploy failed');
      await page.evaluate(() => window.__fog.god());
      await page.waitForTimeout(700);
      await shot('7-refinery-intro');
      if (dev === 'desktop') await page.keyboard.press('Space');
      else await page.touchscreen.tap(vp.width / 2, vp.height / 2);
      await page.waitForTimeout(600);
      await shot('7b-refinery-raid');
      await page.evaluate(() => window.__fog.HUD.toggleMap(window.__fog.G.raid));
      if (!(await waitFor(() => document.querySelector('.hm-title')?.textContent === '潮見製油所' &&
        document.querySelector('.hm-switch')?.textContent === '非常電源' &&
        getComputedStyle(document.querySelector('.hud-map')).opacity === '1'))) throw Error('wrong refinery map or switch label');
      await shot('8-refinery-map');
      const powered = await page.evaluate(() => {
        const F = window.__fog, r = F.G.raid, s = r.switches[0];
        F.HUD.toggleMap(r);
        r.player.x = s.x; r.player.y = s.y;
        r.updateInteract();
        if (r.interactTarget?.type !== 'switch' || !r.interact()) return false;
        const tug = r.extracts.find(e => e.id === 'tug');
        if (!s.on || r.usable(tug)) return false;
        r.player.x = tug.x + tug.w / 2; r.player.y = tug.y + tug.h / 2;
        F.step(46 * 30, 1 / 30);
        return tug.open && r.usable(tug);
      });
      if (!powered) throw Error('the power switch did not dispatch the tug');
      await page.waitForTimeout(900);
      await shot('9-refinery-tug');
      await page.evaluate(() => window.__fog.step(8 * 60));
      if (!(await waitFor(() => {
        const { screen, lastResult, profile } = window.__fog.G;
        return screen === 'result' && lastResult.result.state === 'extracted' && lastResult.result.exId === 'tug' &&
          lastResult.result.map === 'refinery' && !profile.inRaid && profile.tasks.power_on.state === 'done';
      }))) throw Error('tug extraction or switch job missing from result');
      pass(dev, 'refinery deploy → emergency power → tug extraction → result');
      await page.waitForTimeout(600);
      await shot('10-refinery-result');
      await page.evaluate(() => window.__fog.App.show('hub', 'deploy'));
      if (!(await waitFor(chosen))) throw Error('wrong selection after extraction');
      await press('.hub-tab[data-tab="tasks"]');
      if (!(await waitFor(() => {
        const jobs = [...document.querySelectorAll('.tk-goal small')].filter(el => el.textContent === '潮見製油所')
          .map(el => el.closest('[data-task]').dataset.task);
        return jobs.length === 6 && ['power_on', 'tug_home', 'last_ember', 'tide_call', 'tide_relay', 'tide_watch'].every(id => jobs.includes(id));
      }))) throw Error('refinery jobs missing from hub');
      await press('[data-act="claim"][data-id="power_on"]');
      if (!(await waitFor(() => document.querySelector('[data-act="claim"][data-id="tug_home"]')))) throw Error('same-raid tug credit lost');
      await press('[data-act="claim"][data-id="tug_home"]');
      if (!(await waitFor(() => window.__fog.G.profile.tasks.tug_home.state === 'claimed'))) throw Error('tug reward could not be claimed');
      pass(dev, 'all three original and three radio jobs listed for the refinery and two same-raid rewards claimed');
      await press('.hub-tab[data-tab="deploy"]');
      if ((await state()).err) fail(dev, 'error banner visible after refinery');
    } catch (e) { fail(dev, 'refinery: ' + e.message); }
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
