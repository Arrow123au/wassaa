// A rumour → open the lock with one of the new tools → take a 幻 → extract, reload and look it up by reading.
// Positions, elapsed time, gear and the rumour are set via ?dev. Player actions use the touch/keyboard controls.
// node tests/tide.e2e.mjs [--shots] [--port=8997]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../js/data/items.js';
import { DIVE_BY_ID } from '../js/data/dives.js';
import { LOCK_BY_ID } from '../js/data/locks.js';
import { MAPS } from '../js/data/maps.js';
import { XP } from '../js/config.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((v) => v.startsWith('--port='))?.split('=')[1] || 8997);
const shots = process.argv.includes('--shots'), dir = root + '.shots/tide/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function exercise(width, height, id, lock, kana) {
  const d = ITEMS[id], map = LOCK_BY_ID[lock].map, tag = map + '-' + width + 'x' + height, level = Math.max(5, MAPS[map].minLevel || 1);
  const touch = width < 1000;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const press = (target) => {
    const el = typeof target === 'string' ? page.locator(target) : target;
    return touch ? el.tap() : el.click();
  };
  const shot = async (key) => {
    if (!shots) return;
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ animations: 'disabled', path: dir + tag + '-' + key + '.png' });
  };
  const has = (f, arg) => page.waitForFunction(f, arg);
  const ready = () => has(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const dex = async () => {
    await press('.hub-tab[data-tab="records"]');
    await press('.rc-tabs [data-act="dex"]');
    await page.waitForSelector('.dx-wall');
  };
  const lookup = async () => {
    const search = page.locator('.dx-q input');
    await search.fill(kana);
    await search.press('Enter');
  };
  page.setDefaultTimeout(10500);
  let step = 'start';
  try {
    await page.goto('http://localhost:' + port + '/index.html?dev=1&scene=hub&seed=74&god&fog=light');
    await ready();
    await page.evaluate(async ({ id, lock, map, level, xp }) => {
      const [{ newItem }, { autoPlace }, { NEWS }] = await Promise.all([
        import('./js/game/itemutil.js'), import('./js/game/inventory.js'), import('./js/ui/news.js'),
      ]);
      const f = window.__fog, p = f.G.profile;
      p.level = level; p.xp = xp; p.stats.raids = 25; p.flags.demand = 40;
      p.flags.tutorial = false; p.flags.news = NEWS.id;
      p.settings.fullscreen = false; p.settings.tips = false; p.settings.lootList = true;
      p.loadout.backpack = newItem('bp_t_round');
      if (!autoPlace(p.loadout.backpack.g, newItem('kit_t_reedkey'))) throw new Error('tool did not fit');
      p.rumor = { id, map, lock, until: 99 };
      f.G.dev = false; f.App.applySettings(); f.App.show('hub', 'deploy');
    }, { id, map, lock, level, xp: XP.levels[level - 1] });

    step = 'unknown name';
    await dex();
    await lookup();
    await page.waitForSelector('.dx-none');
    assert.equal(await page.locator('.dx-c[data-id="' + id + '"]').count(), 0);
    await press('.hub-tab[data-tab="deploy"]');
    await press('[data-map="' + map + '"]');
    await press('.dp-go');
    step = 'deploy';
    await has((m) => window.__fog.G.raid?.map.id === m, map);
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid;
      f.god(); r.actors = [r.player]; r.nextReinforce = Infinity;
    });
    await page.waitForTimeout(500);
    if (touch) await page.touchscreen.tap(width / 2, height / 2);
    else await page.keyboard.press('Enter');
    await has(() => document.querySelector('.hud-intro').hidden);
    step = 'reach';
    assert.equal(await page.evaluate((lock) => {
      const r = window.__fog.G.raid, p = r.player, c = r.containers.find((x) => x.lock?.id === lock);
      for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
        if (!r.map.walkable(c.tx + x, c.ty + y)) continue;
        p.x = c.x + x * 32; p.y = c.y + y * 32; p.face = p.aim = Math.atan2(-y, -x);
        r.updateInteract();
        if (r.interactTarget?.obj === c) return true;
      }
      return false;
    }, lock), true, lock);
    if (touch) {
      await page.waitForSelector('.tc-layer.is-show:not(.is-off) .tc-btn-interact:not(.is-hide)');
      const { x, y } = await page.evaluate(() => window.__fog.Input.getLayout().buttons.interact);
      await page.touchscreen.tap(x, y);
    } else await page.keyboard.press('f');
    step = 'lock';
    await has(() => window.__fog.G.raid.unlocking?.it?.id === 'kit_t_reedkey');
    await page.evaluate(() => window.__fog.step(355));
    await has(() => window.__fog.G.raid.looting && window.__fog.InvUI.isOpen());
    await page.evaluate(() => window.__fog.step(450));
    await has(() => window.__fog.G.raid.looting.obj.searched);
    step = 'take';
    const cells = page.locator('#inv-overlay .ii');
    await has((id) => [...document.querySelectorAll('#inv-overlay .ii')].some((el) => el._it?.id === id), id);
    const index = await cells.evaluateAll((els, id) => els.findIndex((el) => el._it?.id === id), id);
    await press(cells.nth(index).locator('.il-i'));
    await page.waitForSelector('.icard [data-a="c-quick"]');
    assert.deepEqual(await page.locator('.icard-st dd').evaluateAll((list) =>
      list.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent)), []);
    await shot('loot');
    await press('.icard [data-a="c-quick"]');
    await has((id) => !window.__fog.G.raid.looting.grid.items.some((e) => e.it.id === id), id);
    await press('#inv-overlay .inv-x');
    await has(() => !window.__fog.InvUI.isOpen());
    step = 'extract';
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid, e = r.extracts.find((x) => x.kind === 'always');
      r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2;
      f.step(480);
    });
    await has(() => window.__fog.G.screen === 'result');
    await page.waitForSelector('.rs-rare');
    const told = await page.locator('.rs-rare').allTextContents();
    if (DIVE_BY_ID[id]) assert.ok(told.some((s) => s.includes('調査完了')), 'a rumour also unlocks the story');
    else assert.ok(told.some((s) => s.includes(d.name)), 'the find is named: ' + told);
    await has((price) => {
      const e = document.querySelector('.rs-t.big [data-count]');
      return e && Number(e.textContent.replace(/\D/g, '')) === price;
    }, d.value);
    await shot('return');
    step = 'save';
    await page.reload();
    await ready();
    const saved = await page.evaluate(async (id) => {
      const [{ ownedItems }, { inDex }] = await Promise.all([import('./js/game/profile.js'), import('./js/game/dex.js')]);
      const p = window.__fog.G.profile, items = ownedItems(p);
      return [inDex(p, id), p.rumor?.id === id, items.filter((it) => it.id === id).length, items.find((it) => it.id === 'kit_t_reedkey')?.q];
    }, id);
    assert.deepEqual(saved, [true, false, 1, ITEMS.kit_t_reedkey.uses - 1]);
    step = 'discovered';
    await dex();
    await lookup();
    const known = page.locator('.dx-c:not(.dark)[data-id="' + id + '"]');
    await known.waitFor();
    assert.equal(await known.getAttribute('aria-label'), d.name);
    await press(known);
    await page.waitForSelector('.dlg.card');
    const card = await page.locator('.dlg.card').evaluate((el) => {
      const r = el.getBoundingClientRect();
      return { text: el.textContent.replace(/\s/g, ''), fit: r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && el.scrollWidth <= el.clientWidth + 1 };
    });
    assert.ok(card.fit && card.text.includes(d.desc) && (!d.map || card.text.includes(MAPS[map].name)), JSON.stringify(card));
    await shot('card');
    assert.deepEqual(errors, []);
    console.log('PASS ' + tag + ' • ' + d.name + ' • clue, tool, loot, extraction, reload, kana and card');
  } catch (e) {
    await shot('error');
    console.error(tag, step, errors);
    throw e;
  } finally { await page.close(); }
}

try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  for (const args of [
    [320, 568, 'x_t_comet', 'port_05', 'ほしよみ'],
    [568, 320, 'x_t_droplet', 'refinery_04', 'いってき'],
    [390, 844, 'x_t_heart', 'shipyard_08', 'よびしんぞう'],
    [1280, 800, 'x_t_keel', 'shipyard_07', 'りゅうこつ'],
    [667, 375, 'x_shipbottle', 'cape_28', 'びんのなか'],   // one of the original finds that a rumour can place anywhere
    [320, 568, 'x_t_fairway', 'cape_07', 'かもめざきのすいろとう'],
    [844, 390, 'x_t_puffin', 'cape_19', 'つのめどり'],
  ]) await exercise(...args);
} finally {
  await browser?.close();
  server.kill();
}
