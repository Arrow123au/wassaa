// Exercise the private, unmodified reward draw, moving only the player and the clock via the dev controls.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { XP } from '../js/config.js';
import { shoreFind } from '../js/raid/shore.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find(s => s.startsWith('--port='))?.slice(7) || 8985);
const shots = process.argv.includes('--shots'), dir = root + '.shots/shore/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function visit(map, seed, width, height, kana) {
  const touch = width < 1000, d = shoreFind(seed).item;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(18000);
  const click = s => touch ? page.locator(s).first().tap() : page.locator(s).first().click();
  const shot = async name => {
    if (!shots) return;
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: dir + map + '-' + name + '.png', animations: 'disabled' });
  };
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub&god&fog=light&seed=' + seed);
    await hub();
    await page.evaluate(async ({ map, xp }) => {
      const { G, App } = window.__fog, p = G.profile;
      p.flags.tutorial = false; p.flags.news = (await import('./js/ui/news.js')).NEWS.id;
      p.settings.fullscreen = p.settings.tips = false; p.settings.lootList = true; p.stats.raids = 9; p.level = 10; p.xp = xp;
      p.loadout.backpack = (await import('./js/game/itemutil.js')).newItem('bp_t_round');
      App.applySettings(); App.show('hub', 'deploy');
    }, { map, xp: XP.levels[9] });
    await click('[data-map="' + map + '"]'); await click('.dp-go');
    await page.waitForFunction(m => window.__fog.G.raid?.map.id === m, map);
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid;
      f.god(); r.actors = [r.player]; r.nextReinforce = Infinity;
    });
    await page.waitForTimeout(650);
    if (touch) await page.touchscreen.tap(width / 2, height / 2);
    else await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.hud-intro').hidden);
    const found = await page.evaluate(id => {
      const r = window.__fog.G.raid, p = r.player;
      const c = r.containers.find(c => c.grid.items.some(e => e.it.id === id));
      if (!c || c.lock || c.searched) return false;
      for (const [x, y] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) {
        if (!r.map.reachable(c.tx + x, c.ty + y)) continue;
        p.x = c.x + x * 32; p.y = c.y + y * 32; p.face = p.aim = Math.atan2(-y, -x);
        r.updateInteract();
        if (r.interactTarget?.obj === c) return true;
      }
      return false;
    }, d.id);
    assert.ok(found, 'a real treasure inside an ordinary box ' + map);
    if (touch) {
      await page.waitForSelector('.tc-layer.is-show:not(.is-off) .tc-btn-interact:not(.is-hide)');
      const { x, y } = await page.evaluate(() => window.__fog.Input.getLayout().buttons.interact);
      await page.touchscreen.tap(x, y);
    } else await page.keyboard.press('f');
    await page.waitForFunction(() => window.__fog.G.raid.looting && window.__fog.InvUI.isOpen());
    await page.evaluate(() => window.__fog.step(480));
    const cell = '#inv-overlay .il-scroll .ii.r7';
    await page.waitForSelector(cell);
    const image = await page.locator(cell).evaluate(e => getComputedStyle(e, '::after').backgroundImage);
    assert.match(image, /gradient/);
    await click(cell + ' .il-i'); await page.waitForSelector('.icard.r7 [data-a="c-quick"]');
    const details = await page.locator('.icard.r7').first().textContent();
    assert.ok(details.includes(d.name) && details.includes('秘宝級')); assert.doesNotMatch(details, /環礁の敵/);
    await shot('loot');
    await click('.icard.r7 [data-a="c-quick"]');
    await page.waitForFunction(id => !window.__fog.G.raid.looting.grid.items.some(e => e.it.id === id), d.id);
    await click('#inv-overlay .inv-x'); await page.waitForFunction(() => !window.__fog.InvUI.isOpen());
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid, e = r.extracts.find(x => x.kind === 'always');
      r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2;
      f.step(480);
    });
    const result = page.locator('.rs-rare.r7');
    await result.waitFor(); const text = await result.textContent();
    assert.ok(text.includes(d.name) && text.includes('秘宝級の品') && !text.includes('装備'), text);
    await page.waitForFunction(price => Number(document.querySelector('.rs-t.big [data-count]')?.textContent.replace(/\D/g, '')) === price, d.value);
    await shot('result');
    await page.reload(); await hub();
    assert.deepEqual(await page.evaluate(async id => {
      const p = window.__fog.G.profile;
      return [(await import('./js/game/profile.js')).ownedItems(p).filter(it => it.id === id).length,
        (await import('./js/game/dex.js')).inDex(p, id)];
    }, d.id), [1, true]);
    await click('.hub-tab[data-tab="records"]'); await click('.rc-tabs [data-act="dex"]');
    await page.locator('.dx-q input').fill(kana); await page.locator('.dx-q input').press('Enter');
    await click('.dx-c.r7:not(.dark)[data-id="' + d.id + '"]');
    const card = page.locator('.dlg.card'); await card.waitFor();
    const label = (await card.textContent()).replace(/\s/g, '');
    assert.ok(label.includes(d.desc) && label.includes('霧浜・潮見・黒崎・鴎崎'), label);
    assert.ok(await card.evaluate(e => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth + 1));
    await shot('card');
    assert.deepEqual(errors, []);
    console.log('PASS', map, width, height, d.name, 'private draw, rainbow rim, touch / mouse, extraction, save, kana, sources');
  } catch (e) {
    await shot('error'); console.error(map, errors); throw e;
  } finally { await page.close(); }
}
try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  await visit('port', 113052, 320, 568, 'うちゅう');
  await visit('refinery', 19343, 667, 375, 'おきかぜ');
  await visit('shipyard', 9350, 390, 844, 'せんすいし');
  await visit('cape', 42660, 1280, 800, 'しんじゅ');
} finally {
  await browser?.close();
  server.kill();
}
