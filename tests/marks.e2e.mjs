// node tests/marks.e2e.mjs [--shots] — keep a personal mark across the stash, a reload and the field guide.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find(s => s.startsWith('--port='))?.slice(7) || 8992);
const shots = process.argv.includes('--shots'), dir = root + '.shots/marks/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function visit(width, height) {
  const touch = width < 1000;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const click = async s => {
    const b = page.locator(s).first();
    await b.waitFor({ state: 'visible' });
    if (/^#modal|^\.icard/.test(s)) await page.waitForTimeout(420);  // sheets and the card guard against a second tap
    if (touch) await b.tap(); else await b.click();
  };
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const tab = name => click('.hub-tab[data-tab="' + name + '"]');
  const shot = async name => {
    if (!shots) return;
    await page.evaluate(() => {
      document.getElementById('fps').hidden = true;  // keep the QA readout out of the pictures
      return document.fonts.ready;
    });
    if (name !== 'error') await page.locator('#toasts .toast').first().waitFor({ state: 'hidden' });
    await page.screenshot({ path: dir + width + '-' + name + '.png', animations: 'disabled' });
  };
  const fits = async s => {
    const rect = await page.locator(s).first().evaluate(b => {
      const r = b.getBoundingClientRect();
      return [r.width, r.height, b.clientWidth, b.scrollWidth, b.clientHeight, b.scrollHeight, document.body.scrollWidth, innerWidth];
    });
    assert.ok(rect[0] >= 43.5 && rect[1] >= 43.5 && rect[2] + 1 >= rect[3] && rect[4] + 1 >= rect[5] && rect[6] <= rect[7] + 1, s + ' ' + rect);
  };
  const pin = '#modal [data-act="pin-kind"]';
  const close = async () => {
    await click('#modal .st-x');
    await page.locator('#modal .card').waitFor({ state: 'hidden' });
    await page.waitForTimeout(450);
  };
  const marks = async () => {
    const menu = page.locator('.dx-open:visible');
    if (await menu.count()) { await click('.dx-open'); await click('#modal .dx-k[data-k="marked"]'); }
    else await click('.dx-side .dx-k[data-k="marked"]');
    await page.waitForTimeout(480);
  };
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub');
    await hub();
    await page.evaluate(async () => {
      const { G, App } = window.__fog, p = G.profile;
      const { newItem } = await import('./js/game/itemutil.js');
      const { autoPlace } = await import('./js/game/inventory.js');
      const { noteOwned } = await import('./js/game/profile.js');
      p.flags.tutorial = false; p.flags.news = (await import('./js/ui/news.js')).NEWS.id;
      p.settings.fullscreen = p.settings.tips = p.fresh = false;
      p.stats.raids = 4; p.stash.items = [];
      autoPlace(p.stash, newItem('ar_kestrel'));
      noteOwned(p); App.applySettings(); App.show('hub', 'stash');
    });
    await page.waitForFunction(() => !document.body.classList.contains('scr-fresh'));
    await click('.ist-scroll .ii');
    const button = '.icard [data-a="c-pin"]';
    await page.waitForSelector(button);
    await page.waitForTimeout(420); await fits(button); await shot('stash');
    await click(button);
    await page.waitForFunction(() => !!window.__fog.G.profile.flags.marks);
    await page.waitForSelector('.ist-scroll .ii');
    await page.reload(); await hub();
    assert.ok(await page.evaluate(() => !!window.__fog.G.profile.flags.marks));
    await tab('records'); await click('.rc-tabs [data-act="dex"]');
    await page.waitForSelector('.dx-c.dark');
    const silhouette = page.locator('.dx-c.dark').first(), id = await silhouette.getAttribute('data-id');
    const former = await page.evaluate(() => window.__fog.G.profile.dex);
    await click('.dx-c.dark'); await page.waitForSelector(pin); await fits(pin);
    assert.equal(await page.locator('#modal .card-id h3').textContent(), '未入手の品');
    await click(pin);
    assert.equal(await page.locator(pin).getAttribute('aria-pressed'), 'true');
    await close(); await marks();
    await page.waitForFunction(() => document.querySelectorAll('.dx-c .dx-pin').length === 2);
    assert.equal(await page.locator('.dx-c').count(), 2);
    assert.equal(await page.locator('.dx-c.dark').getAttribute('data-id'), id);
    assert.equal(await page.evaluate(() => window.__fog.G.profile.dex), former);
    await shot('list');
    await click('.dx-c[data-id="ar_kestrel"]');
    await page.waitForSelector(pin);
    assert.equal(await page.locator(pin).getAttribute('aria-pressed'), 'true');
    await page.locator(pin).scrollIntoViewIfNeeded(); await fits(pin); await shot('card');
    await click(pin); await close();
    await page.waitForFunction(() => document.querySelectorAll('.dx-c').length === 1);
    await click('.dx-c.dark'); await click(pin); await close();
    await page.waitForFunction(() => !window.__fog.G.profile.flags.marks && !!document.querySelector('.dx-none'));
    assert.match(await page.locator('.dx-none').textContent(), /印を付ける/);
    // Two copies of the same cheap item. The common-junk shortcut must leave both
    // behind. Both available ways to sell one deliberately must tell the player.
    await page.evaluate(async () => {
      const { G, App } = window.__fog, p = G.profile;
      const { newItem } = await import('./js/game/itemutil.js');
      const { autoPlace } = await import('./js/game/inventory.js');
      const { setMarked } = await import('./js/game/dex.js');
      p.stash.items = []; p.board.slots = p.board.slots.map((s, i) => ({ ...s, id: 'nt.' + ['anyone', 'steps', 'hush'][i] + '.port.3.a' }));   // no notice wants the bolts
      for (const id of ['j_tape', 'j_tape', ...Array(9).fill('j_bolts')]) autoPlace(p.stash, newItem(id));
      setMarked(p, 'j_tape', true);
      App.show('hub', { tab: 'trade', mode: 'sell' });
    });
    const tape = '.of.sell[data-item="j_tape"]';
    await page.waitForTimeout(480);
    await click('[data-act="selljunk"]');
    await page.waitForFunction(() => window.__fog.G.profile.stash.items.length < 11);
    await page.waitForTimeout(480);
    const stock = () => page.evaluate(() => window.__fog.G.profile.stash.items.map(e => e.it.id));
    const kept = await stock();
    assert.equal(kept.filter(id => id === 'j_tape').length, 2);
    await page.waitForSelector(tape);
    assert.match(await page.locator(tape).first().textContent(), /印/);
    const cancel = async () => {
      await page.waitForSelector('#modal.on');
      assert.match(await page.locator('#modal').textContent(), /印を付けた品/);
      await click('#modal .btn:has-text("やめる")');
      await page.waitForSelector('#modal.on', { state: 'hidden' });
      await page.waitForTimeout(450);
      assert.deepEqual(await stock(), kept);
    };
    await click(tape + ' .of-sell');
    await cancel();
    await click('[data-act="pickon"]');
    await page.waitForTimeout(380);
    await click(tape + ' .of-open');
    await click('[data-act="sellpick"]');
    await page.waitForSelector('#modal.on');
    await page.waitForTimeout(450);
    await shot('sell');
    await cancel();
    assert.deepEqual(errors, []);
    console.log('PASS', width + '×' + height, 'mark, reload, unknown silhouette, personal list, clear, unchanged discovery, bulk and individual sales');
  } catch (e) {
    await shot('error').catch(() => {});
    throw new Error(width + '×' + height + ' ' + e.message + ' ' + errors.join(' / '), { cause: e });
  } finally { await page.close(); }
}
try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  const sizes = [[320, 568], [568, 320], [390, 844], [844, 390], [1440, 900]];
  for (const [w, h] of sizes) await visit(w, h);
  console.log('PASS 品物の印 ' + sizes.length + '画面');
} finally {
  await browser?.close();
  server.kill();
}
