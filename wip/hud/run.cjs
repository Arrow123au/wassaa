// HUD test runner: node run.cjs <preset> <url> <scenario.cjs> <outPrefix>
// presets: land (844x390 touch), port (390x844 touch), small (360x640 touch), desk (1280x800), tight (750x342 touch)
const { chromium, devices } = require('playwright');
const path = require('path');
const [, , presetName, url, scenarioPath, outPrefix] = process.argv;
const ua = devices['iPhone 13'].userAgent;
const touch = (w, h) => ({ viewport: { width: w, height: h }, screen: { width: w, height: h }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: ua });
const presets = {
  land: touch(844, 390),
  port: touch(390, 844),
  small: touch(360, 640),
  tight: touch(750, 342),
  desk: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
  deskS: { viewport: { width: 1024, height: 600 }, deviceScaleFactor: 1 },
};
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(presets[presetName]);
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => { errors.push('[pageerror] ' + (e.stack || e.message)); console.log('[pageerror] ' + (e.stack || e.message)); });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log('[console.' + m.type() + '] ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  const shot = async (name, opts) => {
    const p = outPrefix + '-' + name + '.png';
    await page.screenshot({ path: p, ...(opts || {}) });
    console.log('saved ' + p);
  };
  const ev = async (fn, arg) => {
    try { const r = await page.evaluate(fn, arg); if (r !== undefined) console.log('[eval] ' + JSON.stringify(r)); return r; }
    catch (e) { console.log('[eval error] ' + e.message); return undefined; }
  };
  const scenario = require(path.resolve(scenarioPath));
  try { await scenario({ page, shot, ev, wait: (ms) => page.waitForTimeout(ms), preset: presetName, ctx }); }
  catch (e) { console.log('[scenario error] ' + (e.stack || e.message)); }
  await browser.close();
  console.log('errors: ' + errors.length);
  process.exit(errors.length ? 2 : 0);
})();
