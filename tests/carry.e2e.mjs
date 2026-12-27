// node tests/carry.e2e.mjs [--shots]  Select multiple real copies and move them both ways.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find(a => a.startsWith('--port='))?.slice(7) || 8994);
const shots = process.argv.includes('--shots'), dir = root + '.shots/carry/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function visit(width, height) {
  const touch = width < 1000;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const control = a => page.locator('[data-a="' + a + '"]:visible').first();
  const press = async a => {
    const b = control(a);
    if (touch) await b.tap(); else await b.click();
  };
  const ready = () => page.evaluate(() => new Promise(ok => requestAnimationFrame(() => requestAnimationFrame(ok))));
  const open = async () => {
    await press('order'); await press('p-carry');
    await page.waitForSelector('.ip-carry'); await ready();
  };
  const shot = async name => {
    if (!shots) return;
    await page.evaluate(() => { document.getElementById('fps').hidden = true; });
    await page.screenshot({ path: dir + width + '-' + name + '.png', animations: 'disabled' });
  };
  const state = () => page.evaluate(() => {
    const p = window.__fog.G.profile;
    return [p.stash, p.loadout.pockets, p.loadout.pouch].map(g => g.items.map(e => e.it.id).sort());
  });
  const fit = async () => {
    const issues = await page.evaluate(() => {
      const sheet = document.querySelector('.ip-carry'), bounds = sheet.getBoundingClientRect(), result = [];
      if (bounds.bottom > innerHeight + 1 || bounds.top < -1 || bounds.right > innerWidth + 1 || bounds.left < -1) result.push('pane bounds');
      if (sheet.querySelector('.sp-s').clientHeight < 62) result.push('short list');
      for (const b of sheet.querySelectorAll('button:not([hidden])')) {
        const r = b.getBoundingClientRect();
        if (!b.checkVisibility()) continue;
        if (r.height < 43.5 || r.width < 43.5 || b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1) result.push([b.dataset.a, r.width, r.height, b.scrollWidth, b.clientWidth, b.scrollHeight, b.clientHeight]);
      }
      return result;
    });
    assert.deepEqual(issues, []);
  };
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub');
    await hub();
    await page.evaluate(async () => {
      const { G, App } = window.__fog, p = G.profile, l = p.loadout;
      const { newItem } = await import('./js/game/itemutil.js');
      const { autoPlace } = await import('./js/game/inventory.js');
      const { noteOwned } = await import('./js/game/profile.js');
      p.flags.tutorial = false; p.flags.news = (await import('./js/ui/news.js')).NEWS.id;
      p.settings.fullscreen = p.settings.tips = p.fresh = false; p.stats.raids = 3;
      p.stash.items = []; l.rig = l.backpack = null; l.pockets.items = [];
      autoPlace(l.pouch, newItem('key_vault'));
      for (const id of ['bandage', 'medkit', 'a9_fmj', 'ar_kestrel', 'bandage', 'helm_cap']) autoPlace(p.stash, newItem(id, { n: 40 }));
      noteOwned(p); App.applySettings(); App.show('hub', 'stash');
      document.getElementById('fps').hidden = true;
      await document.fonts.ready;
    });
    const start = await state();
    await open(); await fit();
    // A recycled list can allocate the buttons in DOM order opposite to their screen positions.
    const first = page.locator('.cy-list .sr').filter({ hasText: '1行 1列' }).first();
    if (touch) await first.tap(); else await first.click();
    assert.equal(await page.locator('.cy-list .sr.on').count(), 1);
    if (!touch) {
      const target = page.locator('.cy-list .sr').filter({ hasText: 'FMJ' }).first();
      await target.click({ modifiers: ['Shift'] });
      assert.equal(await page.locator('.cy-list .sr.on').count(), 3);
    }
    await press('p-close');
    assert.deepEqual(await state(), start);
    await open(); await press('p-all'); await ready();
    assert.equal(await control('p-send').textContent(), '4点を手持ちへ');
    assert.ok((await page.locator('.cy-foot').textContent()).includes('2点は元の場所に残る'));
    await fit(); await shot('out');
    await press('p-send');
    assert.deepEqual(await state(), [['ar_kestrel', 'helm_cap'], ['a9_fmj', 'bandage', 'bandage', 'medkit'], ['key_vault']]);
    await page.reload(); await hub();
    await page.locator('.hub-tab[data-tab="stash"]').click();
    await open(); await press('p-back'); await press('p-all'); await ready();
    assert.equal(await control('p-send').textContent(), '4点を倉庫へ');
    await fit(); await shot('back');
    await press('p-send'); assert.deepEqual(await state(), start);
    await page.reload(); await hub(); assert.deepEqual(await state(), start);
    assert.deepEqual(errors, []);
    console.log('PASS', width + '×' + height, 'cancel, whole entries, leftover, reload, return and safe pouch');
  } catch (e) {
    await shot('error').catch(() => {});
    throw new Error(width + '×' + height + ' ' + e.message + ' ' + errors.join(' / '), { cause: e });
  } finally { await page.close(); }
}
try {
  await once(server.stdout, 'data'); browser = await chromium.launch();
  const sizes = [[320, 568], [568, 320], [390, 844], [844, 390], [1440, 900]];
  for (const [w, h] of sizes) await visit(w, h);
  console.log('PASS まとめて移す ' + sizes.length + '画面');
} finally {
  await browser?.close(); server.kill();
}
