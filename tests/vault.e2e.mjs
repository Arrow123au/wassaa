// Touch and mouse in four actual raids. Put the player by the quay; the search, map and interactions use the real controls.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { XP } from '../js/config.js';
import { VAULTS } from '../js/data/vaults.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find(s => s.startsWith('--port='))?.slice(7) || 8986);
const dir = root + '.shots/quay/', shots = process.argv.includes('--shots');
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function route(map, width, height) {
  const touch = width < 1000;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(20000);
  const ev = (f, a) => page.evaluate(f, a);
  const until = (f, a) => page.waitForFunction(f, a);
  const tap = s => touch ? page.locator(s).first().tap() : page.locator(s).first().click();
  const press = async action => {
    if (!touch) {
      await until(() => window.__fog.Input.state.on);      // as the buttons, the keys of the raid count from the first frame after the map has closed: on a slow machine that is a while
      await page.keyboard.press(action === 'map' ? 'm' : 'f'); return;
    }
    await page.waitForSelector('.tc-layer.is-show:not(.is-off) .tc-btn-' + action + ':not(.is-hide)');
    const { x, y } = await ev(a => window.__fog.Input.getLayout().buttons[a], action);
    await page.touchscreen.tap(x, y);
  };
  const shot = async tag => {
    if (!shots) return;
    await ev(() => document.fonts.ready);
    await page.screenshot({ path: dir + map + '-' + tag + '.png', animations: 'disabled' });
  };
  let step = 'hub';
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub&god&fog=light&seed=1079');
    await until(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
    await ev(async xp => {
      const { G, App } = window.__fog, p = G.profile;
      p.flags.tutorial = false; p.flags.news = (await import('./js/ui/news.js')).NEWS.id;
      p.settings.fullscreen = p.settings.tips = false; p.stats.raids = 12; p.level = 10; p.xp = xp;
      p.loadout.backpack = (await import('./js/game/itemutil.js')).newItem('bp_whaleback');
      App.applySettings(); App.show('hub', 'deploy');
    }, XP.levels[9]);
    await tap('[data-map="' + map + '"]'); await tap('.dp-go');
    await until(id => window.__fog.G.raid?.map.id === id, map);
    await ev(async () => {
      const f = window.__fog, r = f.G.raid;
      f.god(); r.actors = [r.player]; r.nextReinforce = Infinity;
      const { autoPlace } = await import('./js/game/inventory.js'), { newItem } = await import('./js/game/itemutil.js');
      window.give = id => { const it = newItem(id); if (!autoPlace(r.player.inv.backpack.g, it)) throw new Error('bag'); r.onInventoryChanged(); return it; };
      window.give('key_vault'); window.give('x_key_master');
      window.stand = (grade, n) => {
        const v = r.map.doors[grade].vault, p = r.player;
        p.x = (v.cx + v.dx * n + .5) * 32; p.y = (v.cy + v.dy * n + .5) * 32;
        p.vx = p.vy = 0; p.aim = p.face = Math.atan2(-v.dy, -v.dx); r.updateInteract(); f.step(18);
      };
    });
    await page.waitForTimeout(700);
    if (touch) await page.touchscreen.tap(width / 2, height / 2);
    else await page.keyboard.press('Enter');
    await until(() => document.querySelector('.hud-intro').hidden);
    for (const v of VAULTS[map]) {
      step = 'locked ' + v.id;
      await ev(grade => window.stand(grade, 3), v.grade);
      await until(id => window.__fog.G.raid.interactTarget?.obj?.vault?.id === id, v.id);
      await press('interact');
      await until(async key => document.body.innerText.includes((await import('./js/data/items.js')).ITEMS[key].name), v.key);
      assert.equal(await ev(g => window.__fog.G.raid.map.doors[g].open, v.grade), false);
      if (v.grade === 1) await shot('locked');
      step = 'chart ' + v.id;
      await ev(key => {      // the bag is emptied for each shelf: a golden one can take 30 cells
        const bag = window.__fog.G.raid.player.inv.backpack.g;
        bag.items = bag.items.filter(e => ['key_vault', 'x_key_master'].includes(e.it.id)); window.current = window.give(key);
      }, v.key);
      await press('map'); await page.waitForSelector('.hm-vault');
      const rows = await page.locator('.hm-vault').evaluateAll(nodes => nodes.map(el => [el.innerText, el.scrollWidth <= el.clientWidth + 1]));
      assert.equal(rows.length, 3);
      assert.ok(rows[v.grade - 1][0].replace(/\s/g, '').includes(v.name) && rows.every(r => r[1]), JSON.stringify(rows));
      assert.equal(await page.locator('.hm-row.k').count(), 2, 'the old common card and the key each fit only their own door');
      if (v.grade === 2) {
        await page.locator('.hm-vault').last().scrollIntoViewIfNeeded();
        await shot('chart');
      }
      await tap('.hm-x'); await page.waitForSelector('.hm-vault:visible', { state: 'hidden' });
      step = 'unlock ' + v.id;
      await press('interact'); await until(g => window.__fog.G.raid.map.doors[g].open, v.grade);
      assert.equal(await ev(() => window.current.q), v.uses - 1);
      await ev(grade => window.stand(grade, 0), v.grade);
      await until(id => window.__fog.G.raid.interactTarget?.obj?.id === id, v.id);
      await press('interact');
      await until(() => window.__fog.G.raid.looting && window.__fog.InvUI.isOpen());
      await ev(() => window.__fog.step(480));
      await until(() => window.__fog.G.raid.looting.obj.searched);
      assert.equal(await ev(() => window.__fog.G.raid.looting.grid.items.length), 3 * v.each);
      if (v.grade === 3) await shot('shelves');
      await tap('#inv-overlay [data-a="takeall"]');
      await until(() => window.__fog.G.raid.looting.grid.items.length === 0);
      await tap('#inv-overlay .inv-x'); await until(() => !window.__fog.InvUI.isOpen());
    }
    assert.deepEqual(errors, []);
    console.log('PASS', map, width, height, 'three locks, wrong cards, graded chart, keys, remaining uses and shelves');
  } catch (e) {
    await shot('error'); console.error(map, step, errors); throw e;
  } finally { await page.close(); }
}
try {
  await once(server.stdout, 'data'); browser = await chromium.launch();
  await route('port', 320, 568); await route('refinery', 667, 375);
  await route('shipyard', 390, 844); await route('cape', 1280, 800);
} finally {
  await browser?.close(); server.kill();
}
