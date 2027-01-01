// node tests/tidy.e2e.mjs [--shots]   Real warehouse, preview, undo and save on touch and desktop.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find(a => a.startsWith('--port='))?.slice(7) || 8895);
const shots = process.argv.includes('--shots'), dir = root + '.shots/tidy/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function visit(width, height) {
  const touch = width < 1300, size = width + 'x' + height;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const ready = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const control = a => page.locator('[data-a="' + a + '"]:visible').first();
  async function press(action, mode = '') {
    const b = mode ? page.locator('.td-mode[data-mode="' + mode + '"]') : control(action);
    if (touch) await b.tap(); else await b.click();
    await ready();
  }
  async function shot(label) {
    if (!shots) return;
    if (label === 'before' || label === 'after') {
      await page.waitForFunction(() => {
        const pane = document.querySelector('.ist-scroll').getBoundingClientRect();
        const shown = [...document.querySelectorAll('.ist-scroll .ii')].filter(el => {
          const r = el.getBoundingClientRect();
          return el._it && r.bottom > pane.top && r.top < pane.bottom && r.height > 0;
        });
        return shown.length && shown.every(e => e._img.complete && e._img.naturalWidth > 0);
      });
    }
    await page.screenshot({ path: dir + size + '-' + label + '.png', animations: 'disabled' });
  }
  const current = () => page.evaluate(() => {
    const p = window.__fog.G.profile;
    return { stash: p.stash, worn: p.loadout, cash: p.credits };
  });
  const fit = async () => {
    const bad = await page.evaluate(() => {
      const result = [], pane = document.querySelector('.ip-tidy'), box = pane.getBoundingClientRect();
      if (box.top < -1 || box.bottom > innerHeight + 1 || box.left < -1 || box.right > innerWidth + 1) result.push('outside');
      for (const b of document.querySelectorAll('.ip-tidy button, .ist-tidy, .td, .td-left, .td-right, .td p, .ist-head, .td-stats > div')) {
        if (!b.checkVisibility()) continue;
        const r = b.getBoundingClientRect();
        if ((b.matches('button') && (r.width < 43.5 || r.height < 43.5 || b.scrollHeight > b.clientHeight + 1)) ||
          b.scrollWidth > b.clientWidth + 1) result.push([b.className, b.dataset.a, r.width, r.height, b.scrollWidth, b.clientWidth]);
      }
      const main = pane.querySelector('.td'), filter = document.querySelector('.ist-head [data-a="filters"]');
      if (![...filter.querySelectorAll('.ic, .fl')].some(e => e.checkVisibility() && e.getBoundingClientRect().width > 10)) result.push('invisible filter');
      if (main.scrollHeight > main.clientHeight + 2) result.push(['preview scroll', main.scrollHeight, main.clientHeight]);
      for (const canvas of pane.querySelectorAll('canvas')) {
        const context = canvas.getContext('2d');
        if (!context.getImageData(0, 0, canvas.width, canvas.height).data.some(v => v > 0)) result.push('blank drawing');
      }
      return result;
    });
    assert.deepEqual(bad, []);
  };
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub');
    await hub();
    await page.evaluate(async () => {
      const { G, App } = window.__fog, p = G.profile;
      const { newItem } = await import('./js/game/itemutil.js');
      const { place, autoPlace } = await import('./js/game/inventory.js');
      const { noteOwned } = await import('./js/game/profile.js');
      p.flags.tutorial = false; p.flags.news = (await import('./js/ui/news.js')).NEWS.id;
      p.settings.fullscreen = p.settings.tips = p.fresh = false; p.stats.raids = 3;
      p.stash.items = [];
      const add = (id, x, y, args) => {
        const it = newItem(id, args); place(p.stash, it, x, y); return it;
      };
      add('pistol_hound', 7, 0, { ld: { a: 'a9_fmj', n: 5 } });
      add('a9_fmj', 1, 0, { n: 8 });
      add('vest_plate', 2, 2, { d: 17 });
      add('a9_fmj', 7, 2, { n: 19 });
      add('a9_fmj', 7, 4, { n: 23 });
      add('a9_fmj', 8, 4, { n: 12, issued: true });
      add('ar_kestrel', 0, 6); add('helm_cap', 6, 7); add('bandage', 0, 10);
      add('j_bolts', 4, 12); add('sg_mule', 4, 15);
      autoPlace(add('bp_day', 8, 11).g, newItem('key_atoll'));
      noteOwned(p); App.applySettings(); App.show('hub', 'stash');
      document.getElementById('fps').hidden = true;
      await document.fonts.ready;
    });
    await ready();
    const before = await current();
    await shot('before');
    await press('tidy');
    assert.equal(await control('p-apply').isEnabled(), true);
    assert.equal(await control('p-undo').count(), 0);
    await fit();
    await press('p-more');
    await shot('preview');
    assert.equal(await page.locator('.td-number').textContent(), '1段');
    await fit();
    assert.deepEqual(await current(), before);
    await press('p-close');
    assert.deepEqual(await current(), before);
    await press('tidy');
    await press('p-more');
    await press('p-apply');
    const after = await current();
    assert.deepEqual(after.worn, before.worn);
    assert.equal(after.cash, before.cash);
    assert.deepEqual(after.stash.items.slice(0, 2), before.stash.items.slice(0, 2));
    assert.deepEqual(after.stash.items.filter(e => e.it.id === 'a9_fmj').map(e => e.it.n), [8, 42, 12]);
    assert.equal(after.stash.items.find(e => e.it.issued).it.n, 12);
    assert.ok(after.stash.items.every(e => e.y < 10));
    assert.deepEqual(after.stash.items.at(-1).it.g, before.stash.items.at(-1).it.g);
    await shot('after');
    await press('tidy');
    await fit();
    await shot('undo');
    await press('p-undo');
    assert.deepEqual(await current(), before);
    await press('view');
    await press('tidy');
    await press('p-mode', 'kind');
    await fit();
    await press('p-mode', 'stack');
    assert.equal(await page.locator('.td-mode[aria-pressed="true"]').textContent(), '束だけ');
    await fit();
    await press('p-apply');
    const stacked = await current();
    assert.equal(stacked.stash.items.length, before.stash.items.length - 1);
    assert.equal(stacked.stash.items.at(-1).y, 11);
    assert.equal(await page.locator('.ist-scroll .ilist:visible').count(), 0);
    await press('tidy');
    // If a second source has changed the stock, the saved layout is no longer safe to restore.
    await page.evaluate(() => { window.__fog.G.profile.stash.items[1].it.n++; });
    await press('p-undo');
    const updated = await current();
    assert.equal(updated.stash.items[1].it.n, 9);
    assert.equal(updated.stash.items.length, stacked.stash.items.length);
    await press('tidy');
    assert.equal(await control('p-undo').count(), 0);
    await press('p-mode', 'space'); await press('p-less');
    await press('p-apply');
    const saved = await current();
    await page.reload(); await hub();
    assert.deepEqual((await current()).stash, saved.stash);
    assert.deepEqual(errors, []);
    console.log('PASS', size, 'preview, fixed rows, movement, undo, list, stacks, stale undo rejected, reload');
  } catch (e) {
    await shot('error').catch(() => {});
    throw new Error(size + ' ' + e.message + ' ' + errors.join(' / '), { cause: e });
  } finally { await page.close(); }
}
try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  for (const [w, h] of [[390, 844], [320, 568], [568, 320], [844, 390], [1024, 768], [1440, 900]]) await visit(w, h);
} finally {
  await browser?.close(); server.kill();
}
