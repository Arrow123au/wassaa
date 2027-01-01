// node tests/remains.e2e.mjs [--port=9026] [--size=390x844] [--shots]
// A corpse, two carried guns and spare rounds. Touch, mouse and narrow screens.
// Controller navigation also runs as part of pad.e2e.mjs (play).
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
const port = Number(arg('port', 9026)), shots = process.argv.includes('--shots');
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
if (shots) mkdirSync(root + '.shots/remains', { recursive: true });

async function visit(browser, size) {
  const [width, height] = size.split('x').map(Number), touch = width < 1100, errors = [];
  const context = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', e => errors.push(String(e)));
  const shot = async tag => {
    if (shots) await page.screenshot({ path: root + '.shots/remains/' + size + '-' + tag + '.png', animations: 'disabled', style: '#fps { display: none !important; }' });
  };
  const press = async a => {
    const el = page.locator('.inv-loot [data-a="' + a + '"]');
    if (touch) await el.tap(); else await el.click();
  };
  try {
    await page.goto('http://127.0.0.1:' + port + '/?dev=1&god&seed=28');
    await page.waitForFunction(() => window.__fogBooted && window.__fog);
    await page.evaluate(async () => {
      const f = window.__fog;
      f.reset();
      const p = f.G.profile;
      p.flags.tutorial = false;
      p.settings.vol = 0;
      f.App.show('hub', 'deploy');
      await document.fonts.ready;
    });
    await page.waitForSelector('.dp-choices');
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    await page.waitForFunction(() => window.__fog.G.raid?.state === 'play');
    await page.evaluate(async () => {
      const { G, god } = window.__fog;
      god(true);
      const { newItem } = await import('/js/game/itemutil.js');
      const { makeGrid, autoPlace } = await import('/js/game/inventory.js');
      const { emptyLoadout, fixBagKind } = await import('/js/game/profile.js');
      const { remains } = await import('/js/raid/remains.js');
      const r = G.raid, p = r.player, inv = p.inv = emptyLoadout();
      r.actors = [p]; r.spawnAI = () => null;
      inv.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 7 } });
      inv.secondary = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 5 } });
      inv.rig = newItem('rig_chest'); inv.backpack = newItem('bp_day');
      fixBagKind('rig', inv.rig); fixBagKind('backpack', inv.backpack);
      const rig = newItem('rig_chest');
      autoPlace(rig.g, newItem('a556_tr', { n: 57 }));
      const g = remains({
        primary: newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 14 } }),
        secondary: newItem('pistol_hound'), rig, backpack: newItem('bp_day'),
        carry: [newItem('a9_fmj', { n: 16 }), newItem('a762_fmj', { n: 11 }), newItem('bandage'), newItem('v_watch')],
      });
      const show = (grid, type = 'corpse') => {
        r.onInventoryChanged();
        r.openLoot({ type, grid, obj: { x: p.x, y: p.y, grid }, name: type === 'corpse' ? '見張りの遺体' : '地面' });
      };
      const list = items => items.map(({ it }) => [it.id, it.n, !!it.issued]);
      window.lootTest = { inv, g, show, makeGrid, autoPlace, newItem, list, r };
      show(g);
    });
    await page.waitForSelector('.il-list .ii.fits');
    await page.evaluate(() => document.fonts.ready);
    const checkRows = async () => page.evaluate(() => {
      const q = s => [...document.querySelectorAll('.inv-loot ' + s)].filter(el => el.getClientRects().length);
      const rect = e => e.getBoundingClientRect();
      const rows = q('.ii').sort((a, b) => rect(a).top - rect(b).top);
      const labels = q('.il-section').map(e => e.firstChild.textContent);
      const pane = rect(document.querySelector('.il-scroll'));
      const fits = q('button').every(b => rect(b).left >= -1 && rect(b).right <= innerWidth + 1 && rect(b).top >= 0 &&
        rect(b).bottom <= innerHeight + 1 && rect(b).height >= 32 && b.scrollWidth <= b.clientWidth + 1);
      return { labels, fits, quantity: q('.il-ammo span')[0].textContent,
        match: rows.filter(e => e.classList.contains('fits')).map(e => e._it.id),
        rows: rows.every((row, i) => rect(row).left >= pane.left - 1 && rect(row).right <= pane.right + 1 &&
          rect(row).height >= 44 && (!i || rect(rows[i - 1]).bottom <= rect(row).top + 1)),
        meta: q('.il-qty').every(el => el.scrollWidth <= el.clientWidth + 1 && rect(el).right <= pane.right + 1) };
    });
    const state = await checkRows();
    assert.deepEqual(state.match, ['a556_tr', 'a556_fmj', 'a9_fmj'], size);
    assert.equal(state.quantity, '76発取る');
    assert.equal(state.labels[0], '装備中の銃に合う弾');
    assert.ok(state.labels.includes('ほかの弾薬') && state.fits && state.rows && state.meta, size + JSON.stringify(state));
    await shot('list');
    await press('lootview');
    await page.waitForSelector('.inv-loot .ig:not(.il-list) .ii');
    assert.equal(await page.locator('.inv-loot .il-meta:visible').count(), 0);
    await shot('grid');
    await press('lootview');
    assert.deepEqual((await checkRows()).match, state.match);
    await press('takeammo');
    await page.waitForSelector('.il-ammo:disabled');
    await shot('taken');
    const taken = await page.evaluate(() => {
      const { inv, g, list } = window.lootTest;
      return { self: list([...inv.rig.g.items, ...inv.pockets.items, ...inv.backpack.g.items]), pouch: inv.pouch.items.length,
        rest: list(g.items).map(x => x[0]), next: [inv.primary.ld.n, inv.secondary.ld.n, g.items[0].it.ld.n] };
    });
    assert.deepEqual(taken.self, [['a556_tr', 57, false], ['a556_fmj', 3, true], ['a9_fmj', 16, false]]);
    assert.equal(taken.pouch, 0);
    assert.deepEqual(taken.next, [7, 5, 14]);
    assert.ok(taken.rest.includes('a762_fmj') && !taken.rest.includes('a556_tr') && taken.rest.includes('v_watch'));
    // The displayed selection also follows an equipment change and a
    // replacement of a stack by a different one with the same item count.
    await page.evaluate(() => {
      const { inv, newItem, r } = window.lootTest;
      inv.primary = newItem('br_vulture');
      r.onInventoryChanged();
    });
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '11発取る');
    await page.evaluate(() => {
      const { g, newItem } = window.lootTest;
      g.items.find(e => e.it.id === 'a762_fmj').it = newItem('a9_fmj', { n: 8 });
    });
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '8発取る');
    await page.evaluate(() => {
      const { inv, show, makeGrid, autoPlace, newItem } = window.lootTest;
      inv.rig = inv.backpack = null;
      inv.pockets = makeGrid(4, 1, 'pockets');
      autoPlace(inv.pockets, newItem('a9_fmj', { n: 58 }));
      for (let i = 0; i < 3; i++) autoPlace(inv.pockets, newItem('bandage'));
      const grid = makeGrid(8, 8);
      autoPlace(grid, newItem('a9_fmj', { n: 5 }));
      autoPlace(grid, newItem('a9_fmj', { n: 4, issued: true }));
      show(grid);
    });
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '9発取る');
    await press('takeammo');
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '7発取る');
    const partial = () => page.evaluate(() => {
      const { inv, r, list } = window.lootTest;
      return [inv.pockets.items[0].it.n, inv.pouch.items.length, list(r.looting.grid.items)];
    });
    const rest = [60, 0, [['a9_fmj', 3, false], ['a9_fmj', 4, true]]];
    assert.deepEqual(await partial(), rest);
    await press('takeammo');
    assert.deepEqual(await partial(), rest);
    if (!touch) {
      // Pull a row onto an empty pocket and back onto a bag in the list.
      await page.evaluate(() => {
        const { inv, show, makeGrid, autoPlace, newItem } = window.lootTest;
        inv.pockets.items.length = 0;
        const grid = makeGrid(8, 8);
        autoPlace(grid, newItem('a9_fmj', { n: 10 }));
        autoPlace(grid, newItem('bp_day'));
        show(grid);
      });
      await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '10発取る');
      const from = page.locator('.il-list .ii.fits:visible'), to = page.locator('.igw-pockets .ig:visible');
      const drag = async (a, b, x) => {
        await a.scrollIntoViewIfNeeded();
        await b.scrollIntoViewIfNeeded();
        const s = await a.boundingBox(), t = await b.boundingBox();
        await page.mouse.move(s.x + 20, s.y + 19);
        await page.mouse.down();
        await page.mouse.move(t.x + x, t.y + 21, { steps: 12 });
        await page.mouse.up();
      };
      await drag(from, to, 22);
      await page.waitForSelector('.igw-pockets .ii:visible');
      await drag(page.locator('.igw-pockets .ii:visible'), page.locator('.il-list .ii:visible'), 110);
      assert.ok(await page.evaluate(() => {
        const { inv, r } = window.lootTest;
        return !inv.pockets.items.length && r.looting.grid.items[0].it.g?.items[0]?.it.n === 10;
      }));
    }
    await page.evaluate(() => {
      const { show, makeGrid, autoPlace, newItem } = window.lootTest, ground = makeGrid(6, 4, 'ground');
      autoPlace(ground, newItem('a9_fmj', { n: 4 }));
      show(ground, 'ground');
    });
    await page.waitForSelector('.inv-loot:not(.fallen) .ii:visible');
    assert.equal(await page.locator('.il-ammo:visible,.il-view:visible,.il-list:visible').count(), 0);
    assert.deepEqual(errors, []);
    console.log('PASS ' + size + ' ' + (touch ? 'touch' : 'mouse, drag and bag') + ', list/grid, compatibility, partial, pouch and ground');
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
