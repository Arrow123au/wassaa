// The last stop of 「炉のうろこ」 with 16 free backpack cells, but no 3×3.
// ?dev sets up the three previous notes and the player's position. Use real pickup and extraction.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { XP } from '../js/config.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((s) => s.startsWith('--port='))?.slice(7) || 8996);
const shots = process.argv.includes('--shots'), dir = root + '.shots/repack/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function play(width, height) {
  const touch = width < 1000, tag = width + 'x' + height;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(15000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const press = (what) => {
    const l = typeof what === 'string' ? page.locator(what) : what;
    return touch ? l.tap() : l.click();
  };
  const shot = async (name) => {
    if (shots) {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(160);
      await page.screenshot({ path: dir + tag + '-' + name + '.png' });
    }
  };
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  try {
    await page.goto('http://localhost:' + port + '/?scene=hub&dev&seed=716&god&fog=light');
    await hub();
    const original = await page.evaluate(async (xp) => {
      const [{ newItem }, { place }, { fixBagKind }, { pinDive }, { NEWS }] = await Promise.all([
        import('./js/game/itemutil.js'), import('./js/game/inventory.js'), import('./js/game/profile.js'),
        import('./js/game/dive.js'), import('./js/ui/news.js'),
      ]);
      const f = window.__fog, p = f.G.profile;
      p.xp = xp; p.level = 3; p.stats.raids = 25; p.flags.demand = 40; p.flags.news = NEWS.id;
      p.flags.tutorial = p.settings.fullscreen = p.settings.tips = false; p.settings.lootList = true;
      p.flags.map = 'refinery'; p.flags.trackSignal = false;
      if (!pinDive(p, 'x_t_scale')) throw Error('cannot pin');
      p.flags.dive.pages.x_t_scale = 3;
      const inv = p.loadout;
      inv.rig = null; inv.armor = newItem('vest_t_mist');
      inv.backpack = newItem('bp_t_round');
      fixBagKind('backpack', inv.backpack);
      place(inv.backpack.g, newItem('x_t_hush'), 0, 0);
      place(inv.backpack.g, newItem('x_t_fork'), 2, 0);
      f.G.dev = false;
      f.App.applySettings(); f.App.show('hub', 'deploy');
      return inv.backpack.g.items.map((e) => e.it.u);
    }, XP.levels[2]);
    await press('.dp-go');
    await page.waitForFunction(() => window.__fog.G.raid?.dive?.final);
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid;
      f.god(); r.actors = [r.player]; r.nextReinforce = Infinity;
      Object.assign(r.player, r.dive.to);
      r.updateInteract();
    });
    await page.waitForTimeout(500);
    if (touch) await page.touchscreen.tap(width / 2, height / 2);
    else await page.keyboard.press('Enter');    // any key; Space would also start on the box he stands at
    await page.waitForFunction(() => document.querySelector('.hud-intro').hidden);
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid;
      r.updateInteract();
      if (r.interactTarget?.obj !== r.dive.box) throw Error('different box');
      r.interact(); f.step(680);
    });
    await page.waitForFunction(() => window.__fog.InvUI.isOpen());
    await page.evaluate(() => window.__fog.step(850));
    await page.waitForFunction(() => window.__fog.G.raid.dive.box.searched &&
      [...document.querySelectorAll('#inv-overlay .ii')].some((el) => el._it?.id === 'x_t_scale'));
    const cells = page.locator('#inv-overlay .ii');
    const at = await cells.evaluateAll((els) => els.findIndex((el) => el._it?.id === 'x_t_scale'));
    const before = await page.evaluate(() => {
      const r = window.__fog.G.raid;
      return { bag: r.player.inv.backpack.g, pouch: r.player.inv.pouch, loot: r.dive.box.grid.items.length };
    });
    await press(cells.nth(at));   // one press takes: where only packing makes room, it offers that
    const button = '.icard [data-a="c-repack"]';
    await page.waitForSelector(button);
    await shot('offer');
    assert.equal(await page.locator(button).textContent(), '詰めて取るバッグ');
    assert.equal(await page.evaluate((sel) => {
      const b = document.querySelector(sel), r = b.getBoundingClientRect();
      return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth + 1 &&
        r.top >= 0 && r.bottom <= innerHeight + 1 && b.scrollWidth <= b.clientWidth + 1 &&
        b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2));
    }, button), true);
    assert.deepEqual(await page.evaluate(() => window.__fog.G.raid.player.inv.backpack.g), before.bag);
    await press(button);
    await page.waitForFunction(() => window.__fog.G.raid.dive.held && !document.querySelector('.icard:not(.in)'));
    await shot('held');
    const after = await page.evaluate(() => {
      const r = window.__fog.G.raid;
      return { bag: r.player.inv.backpack.g, pouch: r.player.inv.pouch, loot: r.dive.box.grid.items.length, armor: r.player.inv.armor.id };
    });
    assert.deepEqual(after.pouch, before.pouch);
    assert.equal(after.armor, 'vest_t_mist');
    assert.deepEqual(after.bag.items.slice(0, 2).map((e) => e.it.u), original);
    assert.deepEqual(after.bag.items.map((e) => e.it.id), ['x_t_hush', 'x_t_fork', 'x_t_scale']);
    assert.equal(after.loot, before.loot - 1);
    await press('#inv-overlay .inv-x');
    await page.waitForFunction(() => !window.__fog.InvUI.isOpen());
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid, e = r.extracts.find((x) => x.kind === 'always');
      r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; f.step(480);
    });
    await page.waitForFunction(() => window.__fog.G.screen === 'result');
    await page.waitForSelector('.rs-rare');
    await page.reload(); await hub();
    const kept = await page.evaluate(async () => {
      const [{ ownedItems }, { inDex }] = await Promise.all([import('./js/game/profile.js'), import('./js/game/dex.js')]);
      const p = window.__fog.G.profile;
      return [inDex(p, 'x_t_scale'), !!p.flags.dive?.id, ...['x_t_hush', 'x_t_fork', 'x_t_scale'].map((id) => ownedItems(p).filter((it) => it.id === id).length)];
    });
    assert.deepEqual(kept, [true, false, 1, 1, 1]); assert.deepEqual(errors, []);
    console.log('PASS ' + tag + ' • offer, pickup, retained armor, investigation, reload');
  } catch (e) {
    await shot('error');
    console.error(tag, errors);
    throw e;
  } finally { await page.close(); }
}

try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  for (const [w, h] of [[390, 844], [568, 320], [320, 568], [844, 390], [1280, 800]]) await play(w, h);
} finally {
  await browser?.close();
  server.kill();
}
