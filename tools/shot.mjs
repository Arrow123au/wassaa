// Screenshot helper (pre-installed Playwright Chromium; never run `playwright install`).
// Usage: node tools/shot.mjs <url> <out.png> [--device="iPhone 13 landscape"|"desktop"|"iPhone 13"|...]
//          [--wait=ms] [--eval="js expression run before the shot"] [--scale=1] [--logs]
// Prints console errors/page errors to stdout; exit code 2 if any page error occurred.
import { createRequire } from 'node:module';
const { chromium, devices } = createRequire(import.meta.url)('playwright'); // global install: ESM import ignores NODE_PATH

const args = process.argv.slice(2);
const pos = args.filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)];
}));
const [url, out = 'shot.png'] = pos;
if (!url) { console.error('usage: node tools/shot.mjs <url> <out.png> [--device=...] [--wait=ms] [--eval=js]'); process.exit(1); }

const devName = opt.device || 'iPhone 13 landscape';
let ctxOpts;
if (devName === 'desktop') ctxOpts = { viewport: { width: 1280, height: 720 }, deviceScaleFactor: Number(opt.scale || 1) };
else {
  const d = devices[devName];
  if (!d) { console.error('unknown device ' + devName); process.exit(1); }
  ctxOpts = { ...d };
  if (opt.scale) ctxOpts.deviceScaleFactor = Number(opt.scale);
}

const browser = await chromium.launch();
const ctx = await browser.newContext(ctxOpts);
const page = await ctx.newPage();
let pageErrors = 0;
page.on('pageerror', (e) => { pageErrors++; console.log('[pageerror] ' + (e.stack || e.message)); });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning' || opt.logs) console.log('[console.' + m.type() + '] ' + m.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(Number(opt.wait || 1500));
if (opt.eval) {
  try { const r = await page.evaluate(opt.eval); if (r !== undefined) console.log('[eval] ' + JSON.stringify(r)); }
  catch (e) { console.log('[eval error] ' + e.message); }
  await page.waitForTimeout(Number(opt.after || 500));
}
await page.screenshot({ path: out });
console.log('saved ' + out + ' (' + devName + ')');
await browser.close();
process.exit(pageErrors ? 2 : 0);
