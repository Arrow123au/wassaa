// node tests/soundings.e2e.mjs [--shots] [--port=9028] [--size=390x844,1280x800]
// Chapter selection on a sheet and a wide shelf. A hidden rarity must
// never follow the player into a chapter with no way to deselect it.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find(a => a.startsWith('--' + k + '='))?.split('=')[1] ?? d;
const sizes = arg('size', '390x844,1280x800,320x568,568x320,844x390,820x1180').split(',');
const port = Number(arg('port', 9028)), shots = process.argv.includes('--shots');
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
if (shots) mkdirSync(root + '.shots/soundings', { recursive: true });

async function visit(browser, size) {
  const [width, height] = size.split('x').map(Number), touch = width < 1100, errors = [];
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(30000);
  page.on('pageerror', e => errors.push(String(e)));
  const press = async selector => {
    const loc = page.locator(selector + ':visible').first();
    await loc.scrollIntoViewIfNeeded();
    if (touch) await loc.tap(); else await loc.click();
  };
  const shot = async tag => {
    if (shots) await page.screenshot({ path: root + '.shots/soundings/' + size + '-' + tag + '.png', animations: 'disabled', style: '#fps { display: none !important; }' });
  };
  const pick = async (v, total, known = total) => {
    const folded = await page.isVisible('.dx-open');
    if (folded) await press('.dx-open');
    const selector = (folded ? '.dx-dlg ' : '.dx-side ') + '[data-k="soundings"][data-v="' + v + '"]';
    await press(selector);
    if (folded && !v && await page.isVisible('.dx-dlg [data-k="soundings"].sub')) await press(selector);
    await page.waitForSelector('.dx-dlg', { state: 'hidden' });
    await page.waitForFunction(label => document.querySelector('.dx-say .num')?.textContent === label, known + ' / ' + total);
    assert.equal(await page.locator('.dx-rar [data-v="7"]').count(), 0);
    assert.ok(await page.locator('.dx-wall .dx-c').count() > 0);
    // Cells are virtualised and painted across several frames. Wait for
    // every on-screen picture, including a partly visible last row.
    await page.waitForFunction(() => {
      const wall = document.querySelector('.dx-wall')?.getBoundingClientRect();
      if (!wall) return false;
      const cells = [...document.querySelectorAll('.dx-c')].filter(e => {
        const b = e.getBoundingClientRect();
        return b.bottom > wall.top && b.top < wall.bottom;
      });
      return cells.length && cells.every(e => e.querySelector('canvas[data-ic]')?.width > 1);
    });
    const problems = await page.evaluate(() => [...document.querySelectorAll('.dx-say, .dx-open, .dx-c, [data-k="soundings"]')]
      .filter(e => e.checkVisibility() && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent));
    assert.deepEqual(problems, []);
  };
  try {
    await page.goto('http://127.0.0.1:' + port + '/?dev=1&seed=47&scene=hub');
    await page.waitForFunction(() => window.__fogBooted && window.__fog.G.screen === 'hub');
    const name = await page.evaluate(async () => {
      const f = window.__fog;
      f.reset();
      const p = f.G.profile;
      const { NEWS } = await import('/js/ui/news.js');
      const { default: list } = await import('/js/data/cat/soundings.js');
      const { dexAdd } = await import('/js/game/dex.js');
      p.stats.raids = 5; p.flags.tutorial = false; p.flags.news = NEWS.id; p.settings.tips = false;
      dexAdd(p, list.map(d => d.id));
      f.G.dev = false;
      f.App.show('hub', 'deploy');
      await document.fonts.ready;
      return list[4].name;
    });
    await press('.hub-tab[data-tab="records"]');
    await press('.rc-tabs [data-act="dex"]');
    await press('.dx-rar [data-v="7"]');
    await page.waitForSelector('.dx-rar .on[data-v="7"]');
    await pick('', 40);
    await shot('all');
    await pick('gear', 25);
    await shot('gear');
    await pick('weapon', 15);
    await shot('guns');
    await page.locator('.dx-q input').fill(name);
    const which = '.dx-c:not(.dark)[data-id="dmr_sc_05"]';
    await page.waitForFunction(() => document.querySelector('.dx-say .num')?.textContent === '1 / 1');
    assert.equal(await page.locator(which).getAttribute('aria-label'), name);
    await press(which);
    await page.waitForSelector('.dlg.card');
    const detail = await page.locator('.dlg.card').evaluate(el => {
      const b = el.getBoundingClientRect();
      return { body: el.textContent.replace(/\s/g, ''), fits: b.x >= -1 && b.y >= -1 && b.right <= innerWidth + 1 && b.bottom <= innerHeight + 1 };
    });
    assert.ok(detail.fits && detail.body.includes(name.replace(/\s/g, '')), JSON.stringify(detail));
    await page.waitForFunction(() => [...document.querySelectorAll('.dlg.card canvas[data-ic]')].every(c => c.width > 1));
    await shot('card');
    assert.deepEqual(errors, []);
    console.log('PASS ' + size + ' ' + (touch ? 'touch' : 'mouse') + ', 40 entries, 25 gear, 15 guns, search and card');
  } catch (err) {
    await shot('failure');
    throw err;
  } finally { await page.context().close(); }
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
