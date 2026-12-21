#!/usr/bin/env node
// Render a raid map preview (tools/mapview.html) to a PNG with the pre-installed Playwright Chromium.
// Never runs `playwright install`. Starts tools/serve.mjs on --port if nothing is listening there yet
// and stops it again afterwards.
//
// Usage: node tools/mapshot.mjs [--port=8771] [--map=port] [--out=.shots/map.png] [--s=8]
//                               [--overlay=0] [--grid=0] [--crop=x,y,w,h (tiles)]
import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = Object.fromEntries(process.argv.slice(2).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.replace(/^--/, ''), true] : [a.slice(2, i), a.slice(i + 1)];
}));
const port = Number(opt.port || 8771);
const mapName = opt.map || 'port';
const scale = Number(opt.s || 8);
const out = path.resolve(ROOT, opt.out || '.shots/map.png');

const ping = () => new Promise((res) => {
  const req = http.get({ host: '127.0.0.1', port, path: '/tools/mapview.html', timeout: 800 }, (r) => { r.resume(); res(r.statusCode === 200); });
  req.on('error', () => res(false));
  req.on('timeout', () => { req.destroy(); res(false); });
});

let server = null;
if (!(await ping())) {
  server = spawn(process.execPath, [path.join(ROOT, 'tools/serve.mjs'), String(port)], { stdio: 'ignore' });
  for (let i = 0; i < 40 && !(await ping()); i++) await new Promise((r) => setTimeout(r, 100));
}

let code = 0;
try {
  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => { code = 2; console.log('[pageerror] ' + e.message); });
  page.on('console', (m) => { if (m.type() === 'error') console.log('[console.error] ' + m.text()); });
  const qs = new URLSearchParams({ map: mapName, s: String(scale), overlay: opt.overlay === '0' ? '0' : '1', grid: opt.grid === '0' ? '0' : '1' });
  await page.goto(`http://127.0.0.1:${port}/tools/mapview.html?${qs}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__mapviewReady, null, { timeout: 15000 });
  if (await page.evaluate(() => window.__mapviewReady === 'error')) { code = 2; console.log('mapview reported a load error'); }
  const size = await page.evaluate(() => { const r = document.getElementById('view').getBoundingClientRect(); return { width: Math.ceil(r.right) + 4, height: Math.ceil(r.bottom) + 4 }; });
  await page.setViewportSize({ width: Math.max(800, size.width), height: Math.max(600, size.height) });
  fs.mkdirSync(path.dirname(out), { recursive: true });
  if (opt.crop) {
    const [cx, cy, cw, ch] = String(opt.crop).split(',').map(Number);
    const box = await page.locator('#c').boundingBox();
    const m = opt.grid === '0' ? 0 : 18;
    await page.screenshot({ path: out, clip: { x: box.x + m + cx * scale, y: box.y + m + cy * scale, width: cw * scale, height: ch * scale } });
  } else {
    await page.locator('#view').screenshot({ path: out });
  }
  console.log('saved ' + path.relative(ROOT, out));
  await browser.close();
} catch (e) {
  code = 1;
  console.error('mapshot failed: ' + (e.stack || e.message));
} finally {
  if (server) server.kill();
}
process.exit(code);
