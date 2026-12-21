// Lifecycle / robustness checks for the renderer: hub (no raid), raid start, door open, invalidate,
// resize + orientation, quality switches, visibility purge, extract -> end, second raid.
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');
const port = 8791;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 });
const page = await ctx.newPage();
await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith('http://localhost') || u.startsWith('data:') || u.startsWith('blob:')) r.continue(); else r.abort(); });
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message); console.log('[pageerror] ' + (e.stack || e.message)); });
page.on('console', (m) => { const t = m.text(); if ((m.type() === 'error' || m.type() === 'warning') && !t.includes('AudioContext') && !t.includes('ERR_FAILED')) { errs.push(t); console.log('[console.' + m.type() + '] ' + t); } });
const sleep = (ms) => page.waitForTimeout(ms);
const ev = (fn, a) => page.evaluate(fn, a);
const st = () => ev(() => { const F = window.__fog, R = F.Render, c = document.getElementById('game'); return { ...R.stats, cw: c.width, ch: c.height, cam: F.G.raid ? { ...F.G.raid.cam } : null }; });
const log = (k, v) => console.log(k.padEnd(26) + JSON.stringify(v));

await page.goto(`http://localhost:${port}/index.html?dev=1&scene=hub&seed=7&god`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fog && window.__fog.Render, null, { timeout: 15000 });
await sleep(800);
log('hub (no raid)', await st());
// draw with a null raid must not throw
log('draw(null)', await ev(() => { try { window.__fog.Render.draw(null, 0.016); window.__fog.Render.draw(undefined, 0); return 'ok'; } catch (e) { return 'THREW ' + e.message; } }));

await ev(() => window.__fog.App.startRaid({ skipChecks: true }));
await page.waitForFunction(() => window.__fog.G.raid, null, { timeout: 15000 });
await sleep(1500);
log('raid (med, dpr3 device)', await st());
for (const q of ['low', 'high', 'med']) {
  await ev((q) => window.__fog.Render.setQuality(q), q);
  await sleep(500);
  log('quality ' + q, await st());
}

// door: open the vault door directly and emit like raid.js does
const door = await ev(() => {
  const F = window.__fog, r = F.G.raid, m = r.map;
  for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (m.charAt(x, y) === 'D') {
    const before = F.Render.stats.painted;
    const p = r.player; p.x = x * 32 + 16; p.y = (y + 2) * 32 + 16; F.Render.begin(r);
    return { x, y, before };
  }
  return null;
});
await sleep(600);
const p0 = (await st()).repaints;
await ev(({ x, y }) => { const F = window.__fog; F.G.raid.map.setDoorOpen(x, y); F.emit('door', { tx: x, ty: y }); }, door);
await sleep(300);
log("door opened -> repaints+", (await st()).repaints - p0);
const p1 = (await st()).repaints;
await ev(() => window.__fog.Render.invalidateStatic());
await sleep(300);
log("invalidateStatic -> repaints+", (await st()).repaints - p1);

// orientation change
await page.setViewportSize({ width: 390, height: 844 });
await sleep(700);
log('portrait', await st());
await page.setViewportSize({ width: 844, height: 390 });
await sleep(700);
log('landscape again', await st());

// visibility purge (iOS drops canvases): main calls invalidateStatic on visible
await ev(() => { document.dispatchEvent(new Event('visibilitychange')); });
await sleep(300);
log('after visibilitychange', await st());

// pause (simDt = 0) still renders
await ev(() => window.__fog.pause());
await sleep(400);
log('paused', await st());
await ev(() => window.__fog.resume());
await sleep(300);

// extract -> Render.end()
await ev(() => window.__fog.extract());
await sleep(2200);
log('after end()', await st());
// second raid
await ev(() => window.__fog.App.startRaid({ skipChecks: true }));
await page.waitForFunction(() => window.__fog.G.raid && window.__fog.G.raid.state === 'play', null, { timeout: 15000 }).catch(() => {});
await sleep(1500);
log('second raid', await st());
await page.screenshot({ path: '/home/user/fogline/.shots/render-second-raid.png' });
// die -> end
await ev(() => window.__fog.die());
await sleep(1800);
log('after death', await st());
console.log('errors: ' + errs.length);
await browser.close();
