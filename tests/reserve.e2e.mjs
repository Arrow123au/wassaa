// node tests/reserve.e2e.mjs [--port=9027] [--size=390x844] [--shots]
// Linked ammunition choices and first aid in port and in a raid.
// Controller navigation also runs as part of pad.e2e.mjs (reach).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find(a => a.startsWith('--' + k + '='))?.split('=')[1] ?? d;
const sizes = arg('size', '320x568,568x320,390x844,844x390,820x1180,1280x800').split(',');
const port = Number(arg('port', 9027)), shots = process.argv.includes('--shots');
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
if (shots) mkdirSync(root + '.shots/reserve', { recursive: true });

async function visit(browser, size) {
  const [width, height] = size.split('x').map(Number), touch = width < 1100, errors = [];
  const context = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', e => errors.push(String(e)));
  const shot = async tag => {
    if (shots) await page.screenshot({ path: root + '.shots/reserve/' + size + '-' + tag + '.png', animations: 'disabled', style: '#fps { display: none !important; }' });
  };
  const press = async sel => {
    const loc = page.locator(sel + ':visible').first();
    await loc.scrollIntoViewIfNeeded();
    if (touch) await loc.tap(); else await loc.click();
  };
  const list = async where => {
    await press('.inv-' + where + ' .is-primary .ii');
    await press('[data-a="c-reserve"]');
    await page.waitForSelector('.rs-info');
    const bounds = await page.evaluate(() => {
      const pane = document.querySelector('.ip-reserve'), rect = pane.getBoundingClientRect();
      const all = [...pane.querySelectorAll('.rs-body, .rs-row, .rs-info, .rs-b, .rs-shop')];
      return [rect.x >= -1 && rect.right <= innerWidth + 1 && rect.top >= -1 && rect.bottom <= innerHeight + 1,
        all.every(e => e.scrollWidth <= e.clientWidth + 1),
        all.filter(e => e.matches('.rs-b')).every(e => e.getBoundingClientRect().height >= 36)];
    });
    assert.deepEqual(bounds, [true, true, true], where + ' ' + size);
  };
  try {
    await page.goto('http://127.0.0.1:' + port + '/?dev=1&god&seed=28');
    await page.waitForFunction(() => window.__fogBooted && window.__fog);
    await page.evaluate(async () => {
      const f = window.__fog;
      f.reset();
      const p = f.G.profile;
      const { newItem } = await import('/js/game/itemutil.js');
      const { autoPlace, countItem } = await import('/js/game/inventory.js');
      const { emptyLoadout } = await import('/js/game/profile.js');
      const inv = p.loadout = emptyLoadout();
      p.flags.tutorial = false;
      p.settings.vol = 0;
      inv.primary = newItem('ar_kestrel', { ld: { n: 0, a: null } });
      p.stash.items = [];
      window.rs = { p, autoPlace, countItem, newItem, inv };
      f.App.show('hub', 'stash');
      await document.fonts.ready;
    });
    await page.waitForSelector('.inv-hub .is-primary .ii');
    const before = await page.evaluate(() => window.rs.p.credits);
    await list('hub');
    assert.equal(await page.locator('.rs-row').count(), 0);
    await page.waitForSelector('.rs-empty');
    await shot('empty');
    await press('[data-a="p-shelf"][data-round="a556_fmj"]');
    await page.waitForSelector('.tr-list .of.found[data-item="a556_fmj"]');
    assert.deepEqual(await page.evaluate(() => [window.rs.p.credits, window.rs.p.stash.items.length]), [before, 0]);
    await shot('trade');
    await page.evaluate(() => {
      const { p, autoPlace, newItem } = window.rs;
      for (const id of ['a556_ap', 'a556_fmj', 'a556_tr', 'a9_fmj']) autoPlace(p.stash, newItem(id, { n: 42 }));
      window.__fog.App.show('hub', 'stash');
    });
    await page.waitForSelector('.inv-hub .is-primary .ii');
    await list('hub');
    assert.equal(await page.locator('.rs-row').count(), 3);
    await shot('hub');
    await press('[data-a="p-pack"][data-round="a556_ap"]');
    const stock = () => page.evaluate(() => {
      const { p, countItem, inv } = window.rs;
      return [countItem([p.stash], 'a556_ap'), countItem([inv.pockets], 'a556_ap'), inv.pouch.items.length];
    });
    assert.deepEqual(await stock(), [12, 30, 0]);
    await list('hub');
    await press('[data-a="p-fill"][data-round="a556_fmj"]');
    assert.deepEqual(await page.evaluate(() => window.rs.inv.primary.ld), { a: 'a556_fmj', n: 30 });
    await page.evaluate(() => {
      const f = window.__fog;
      f.App.show('hub', 'deploy');
      f.App.startRaid({ skipChecks: true });
    });
    await page.waitForFunction(() => window.__fog.G.raid?.state === 'play');
    await page.evaluate(async () => {
      const f = window.__fog, r = f.G.raid, p = r.player, { newItem, autoPlace } = window.rs;
      f.god(true); r.actors = [p]; r.spawnAI = () => null;
      const { InvUI } = await import('/js/ui/invui.js');
      p.inv.pockets.items = [];
      for (const id of ['a556_fmj', 'a556_ap', 'a556_tr']) autoPlace(p.inv.pockets, newItem(id, { n: id === 'a556_fmj' ? 51 : 9 }));
      autoPlace(p.inv.pockets, newItem('bandage'));
      r.onInventoryChanged(); InvUI.openRaid(r);
    });
    await list('raid');
    assert.equal(await page.locator('.rs-row').count(), 3);
    assert.equal(await page.locator('[data-a="p-pack"]:visible').count(), 0);
    assert.equal(await page.locator('[data-a="p-shelf"]').count(), 0);
    await press('[data-a="p-prefer"][data-round="a556_ap"]');
    const choice = () => page.evaluate(() => { const p = window.__fog.G.raid.player; return [p.roundChoice.get(p.inv.primary) || '', p.inv.primary.ld.n]; });
    assert.deepEqual(await choice(), ['a556_ap', 30]);
    await list('raid');
    assert.match(await page.locator('.rs-next').textContent(), /AP/);
    await shot('raid');
    await press('[data-a="p-prefer"][data-round=""]');
    assert.deepEqual(await choice(), ['', 30]);
    await list('raid');
    await press('[data-a="p-prefer"][data-round="a556_tr"]');
    const ok = await page.evaluate(() => {
      const e = [...document.querySelectorAll('.inv-raid .ii')].find(el => el._it?.id === 'bandage');
      if (!e) return false;
      e.dataset.testmed = 'yes';
      return true;
    });
    assert.ok(ok);
    await press('[data-testmed="yes"]');
    await press('[data-a="c-aidfirst"]');
    assert.equal(await page.evaluate(() => window.__fog.G.raid.player.aidChoice?.id), 'bandage');
    await press('[data-testmed="yes"]');
    await page.waitForSelector('[data-a="c-aidfirst"]');
    assert.equal(await page.locator('[data-a="c-aidfirst"]:visible').first().textContent(), '優先を解除');
    await shot('aid');
    await press('[data-a="c-aidfirst"]');
    const loaded = await page.evaluate(() => {
      const r = window.__fog.G.raid, p = r.player;
      p.inv.primary.ld.n = 0;
      const got = p.feed(r, p.inv.primary, Infinity);
      return [got, p.inv.primary.ld.a, !!p.aidChoice];
    });
    assert.deepEqual(loaded, [9, 'a556_tr', false]);
    assert.deepEqual(errors, []);
    console.log('PASS ' + size + ' ' + (touch ? 'touch' : 'mouse') + ', ammo by weapon, trade link, one magazine, manual choice, first aid');
  } catch (e) {
    console.error(size, errors);
    await shot('failure');
    throw e;
  } finally { await context.close(); }
}

let browser;
try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  for (const size of sizes) await visit(browser, size);
} finally {
  await browser?.close();
  server.kill();
}
