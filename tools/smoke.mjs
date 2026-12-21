// End-to-end smoke test (core): boots the game in Chromium on several devices, walks through
// title → hub → 隠れ家 tab (the landscape device also checks the tab bar at 640×360 and 812×375 with a home-bar inset)
// → raid → extract → result → hub → raid → death → result, and fails on any page error, console error or visible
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
