// 設定 → 回線を確かめる on two pages of one browser, with a stand-in for claude.use('room') (tests/fakeroom.mjs): each finds the
// other, the numbers fit the line, a page that leaves is shown as gone, the sheet leaves nothing running, and it fits small screens.
// Usage: node tests/line.e2e.mjs [--port=8997] [--shots=dir]   (PASS/FAIL per check; exit 1 on failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 8997)), SHOTS = arg('shots', ''), ORIGIN = `http://localhost:${PORT}`;
let fails = 0;
const check = (ok, name, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n')[0] : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const browser = await chromium.launch(), errors = [];
/** Two devices: two pages of one context, which share the BroadcastChannel. The line takes 90 ms one way. */
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ctx.addInitScript({ content: inBrowser({ latency: 90 }) });
async function open(w, h) {
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errors.push(e.message));
  await p.setViewportSize({ width: w, height: h });
  await p.goto(ORIGIN + '/index.html?scene=hub', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__fogBooted === true, null, { timeout: 15000 });
  await p.evaluate(() => { document.getElementById('modal').querySelector('[data-close]')?.click(); });
  await p.locator('.hub-tab[data-tab="settings"]').click();
  return p;
}
const start = async (p) => { await p.locator('[data-st="line"]').scrollIntoViewIfNeeded(); await p.locator('[data-st="line"]').click(); await p.waitForSelector('.line-dlg'); };
const text = (p) => p.evaluate(() => document.querySelector('.line-dlg')?.innerText.replace(/\s+/g, ' ') || '');

const a = await open(390, 844);
await start(a);
await a.waitForFunction(() => /相手を待っている/.test(document.querySelector('.line-dlg').textContent));
check(true, 'alone: waits for somebody');
const b = await open(844, 390);
await start(b);
for (const [p, name] of [[a, 'the first'], [b, 'the second']]) {
  await p.waitForFunction(() => document.querySelectorAll('.lnt-row').length === 1 && Number(document.querySelector('.lnt-row b.num').textContent) > 0, null, { timeout: 15000 });
  await p.waitForTimeout(1500);
  const n = await p.evaluate(() => [...document.querySelectorAll('.lnt-row b.num')].map((e) => Number(e.textContent)));
  check(n[0] >= 150 && n[0] < 330 && n[2] > 7, name + ' page hears the other', 'there and back ' + n[0] + ' ms, ' + n[2] + ' a second');
}
check(/確かめている… 残り \d+ 秒/.test(await text(a)), 'says how long it still takes');
for (const [w, h] of [[390, 844], [320, 568], [844, 390], [568, 320], [1280, 800]]) {
  await a.setViewportSize({ width: w, height: h }); await a.waitForTimeout(150);
  const r = await a.evaluate(() => { const d = document.querySelector('.line-dlg').getBoundingClientRect(), x = document.querySelector('.line-dlg [data-close]').getBoundingClientRect(), l = document.querySelector('.lnt');
    return { in: d.left >= 0 && d.top >= 0 && d.right <= innerWidth && d.bottom <= innerHeight, close: x.bottom <= innerHeight && x.height >= 40, wide: l.scrollWidth <= l.clientWidth + 1 }; });
  check(r.in && r.close && r.wide, w + 'x' + h + ': the sheet fits, its button is in reach', JSON.stringify(r));
  if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await a.screenshot({ path: path.join(SHOTS, 'line-' + w + 'x' + h + '.png') }); }
}
await a.setViewportSize({ width: 390, height: 844 });
await a.waitForFunction(() => document.querySelector('.lnt-row.good, .lnt-row.slow, .lnt-row.shaky, .lnt-row.bad'), null, { timeout: 30000 });
check(/良い/.test(await text(a)) && /一緒に遊べる/.test(await text(a)), 'after twenty seconds: the verdict', (await text(a)).slice(60, 200));
if (SHOTS) await a.screenshot({ path: path.join(SHOTS, 'line-verdict.png') });
await b.locator('.line-dlg [data-close]').click();
await a.waitForFunction(() => /いなくなった/.test(document.querySelector('.line-dlg').textContent), null, { timeout: 5000 });
check(true, 'the other page closed the sheet: shown as gone');
check(await b.evaluate(() => document.activeElement?.dataset.st === 'line' && !document.getElementById('modal').classList.contains('on')), 'closed: back on the button');
// opened outside claude.ai there is no such row; with a line that never opens the sheet says so
const c = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
await c.goto(ORIGIN + '/index.html?scene=hub', { waitUntil: 'load' }); await c.waitForFunction(() => window.__fogBooted === true);
await c.locator('.hub-tab[data-tab="settings"]').click();
check(await c.locator('[data-st="line"]').count() === 0, 'outside claude.ai the settings do not offer it');
const dx = await browser.newContext({ viewport: { width: 390, height: 844 } });
await dx.addInitScript(() => { window.claude = { use: async () => null }; });
const d = await dx.newPage();
await d.goto(ORIGIN + '/index.html?scene=hub', { waitUntil: 'load' }); await d.waitForFunction(() => window.__fogBooted === true);
await d.locator('.hub-tab[data-tab="settings"]').click();
await start(d);
await d.waitForFunction(() => /この開き方では使えない/.test(document.querySelector('.line-dlg').textContent), null, { timeout: 5000 });
check(true, 'not invited: says how to open it');
if (SHOTS) await d.screenshot({ path: path.join(SHOTS, 'line-none.png') });
const ex = await browser.newContext({ viewport: { width: 390, height: 844 } });
await ex.addInitScript({ content: inBrowser({ deny: true }) });
const e = await ex.newPage();
await e.goto(ORIGIN + '/index.html?scene=hub', { waitUntil: 'load' }); await e.waitForFunction(() => window.__fogBooted === true);
await e.locator('.hub-tab[data-tab="settings"]').click();
await start(e);
await e.waitForFunction(() => /この開き方では使えない/.test(document.querySelector('.line-dlg').textContent), null, { timeout: 5000 });
check(true, 'the platform has a line, but not for him: the same words');
check(!errors.length, 'no page errors', errors.join(' | '));
await browser.close();
console.log(fails ? fails + ' FAILED' : 'LINE PASSED');
process.exit(fails ? 1 : 0);
