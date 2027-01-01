// node tests/salvage.e2e.mjs [--shots] [--port=8992]
// Spend one catch by choice, keep the others. The second half goes through a collection's missing piece.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../js/data/items.js';
import { SETS } from '../js/data/sets.js';
import { salvageFee } from '../js/game/salvage.js';
import { XP } from '../js/config.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((v) => v.startsWith('--port='))?.split('=')[1] || 8992);
const shots = process.argv.includes('--shots'), dir = root + '.shots/salvage/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
const morning = SETS.find((s) => s.id === 'tide_morning');
let browser;

function bounds(selector) {
  const bad = [];
  const visible = [...document.querySelectorAll(selector)].filter((e) => e.clientWidth && e.clientHeight);
  if (!visible.length) return ['missing controls: ' + selector];
  if (document.scrollingElement.scrollWidth > innerWidth + 1) bad.push('page too wide');
  for (const e of visible) {
    const b = e.getBoundingClientRect();
    if (b.width < 43.5 || b.height < 43.5) bad.push('small button ' + e.textContent);
    if (b.left < -1 || b.right > innerWidth + 1 || e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 2)
      bad.push('clipped ' + e.textContent + ' ' + [e.clientWidth, e.scrollWidth, e.clientHeight, e.scrollHeight, b.x]);
  }
  return bad;
}

async function play(width, height) {
  const tag = width + 'x' + height, touch = width < 1000, errors = [];
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(14000);
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const press = async (s) => {
    const b = page.locator(s);
    if (/^(#modal|\.sv )/.test(s)) {
      await b.waitFor({ state: 'visible' });
      await page.waitForTimeout(420); // the second tap of a double tap is ignored: by a new sheet for 280 ms, and for 400 ms at the place where a sheet has just closed
    }
    return touch ? b.tap() : b.click();
  };
  const tab = (id) => press('.hub-tab[data-tab="' + id + '"]');
  const records = (id) => press('.rc-tabs [data-act="' + id + '"]');
  const check = async (s) => assert.deepEqual(await page.evaluate(bounds, s), []);
  const shot = async (name) => {
    if (!shots) return;
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    await page.screenshot({ animations: 'disabled', path: dir + tag + '-' + name + '.png' });
  };

  const id = 'g_t_tool_awl', r = 'r_t_kit_reedkey', goal = 'kit_t_reedkey';
  const cost = salvageFee(ITEMS[id]), [cup, basket] = morning.items, more = salvageFee(ITEMS[basket]);
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const account = () => page.evaluate(async ({ id, basket, goal }) => {
    const [{ stashCount }, { inDex }] = await Promise.all([import('./js/game/hideout.js'), import('./js/game/dex.js')]);
    const p = window.__fog.G.profile;
    return [p.credits, p.hideout.tray.map((it) => it.id), stashCount(p, id), inDex(p, id), stashCount(p, goal), stashCount(p, basket)];
  }, { id, basket, goal });
  let step = 'boot';
  try {
    await page.goto('http://localhost:' + port + '/index.html?dev&scene=hub');
    await hub();
    const [expensive, cheap, spare] = await page.evaluate(async ({ xp, cup }) => {
      const [{ giveItems }, { newItem }, { dexNote }] = await Promise.all([
        import('./js/game/profile.js'), import('./js/game/itemutil.js'), import('./js/game/dex.js'),
      ]);
      const f = window.__fog, p = f.G.profile;
      p.level = 5; p.xp = xp; p.stats.raids = 19; p.flags.tutorial = false;
      p.hideout.net = 3; p.hideout.bench = 2; p.credits = 15000; p.stash.items.length = 0;
      p.hideout.tray = ['v_battery', 'j_tape', 'v_lighter', 'j_wires'].map((d) => newItem(d));
      for (const d of ['g_t_hard_spring', cup]) if (giveItems(p.stash, d)) throw new Error('did not fit');
      dexNote(p, [p.stash]);
      p.settings.fullscreen = p.settings.tips = false; p.settings.lootList = true;
      f.G.dev = false; f.App.applySettings(); f.App.show('hub', 'deploy');
      await document.fonts.ready;
      return p.hideout.tray.map((it) => it.u);
    }, { xp: XP.levels[4], cup });
    const choice = (u) => '.sv [data-u="' + u + '"]';

    step = 'preview and cancel';
    await tab('hideout');
    await press('.ho-mod[data-id="net"]');
    await press('.sv-open');
    await check('.sv button');
    await press('.sv [data-k="craft"]');
    await shot('offers');
    await press('.sv [data-id="' + id + '"]');
    assert.equal(await page.locator('.sv [data-act="swap"]').count(), 0);
    await press(choice(expensive));
    await check('.sv button');
    assert.match(await page.locator('.sv-foot').textContent(), /高価/);
    await shot('warning');
    await press('.sv [data-close]');
    assert.deepEqual(await account(), [15000, ['v_battery', 'j_tape', 'v_lighter', 'j_wires'], 0, false, 0, 0]);

    step = 'collect a matching catch without a fee';
    await press('.sv-open');
    await press('.sv [data-id="j_wires"]');
    assert.equal(await page.locator('.sv [data-act="swap"]').count(), 0);
    await press('.sv [data-act="recover"]');
    await page.waitForFunction(() => window.__fog.G.profile.stash.items.some((e) => e.it.id === 'j_wires'));
    assert.deepEqual(await account(), [15000, ['v_battery', 'j_tape', 'v_lighter'], 0, false, 0, 0]);

    step = 'one material short';
    await press('.ho-mod[data-id="bench"]');
    await press('.ho-kind [data-v="tool"]');
    await press('.ho-stock [data-v="one"]');
    await press('[data-rc="' + r + '"] .ho-chip.short[data-id="' + id + '"]');
    await press('#modal [data-k="salvage"]');
    await press(choice(cheap));
    await page.waitForSelector('.sv-foot');
    assert.ok((await page.locator('.sv-foot').textContent()).includes(ITEMS[id].name));
    await shot('swap');
    await press('.sv [data-act="swap"]');
    await page.waitForSelector('.ho-rc.found:not(.off)[data-rc="' + r + '"]');
    assert.deepEqual(await account(), [15000 - cost, ['v_battery', 'v_lighter'], 1, true, 0, 0]);
    await page.waitForTimeout(420); // the button to craft lies where the sheet had its own
    await press('.ho-mk[data-id="' + r + '"]');

    step = 'a collection';
    await tab('records'); await records('sets');
    const set = '.cs[data-set="tide_morning"]';
    await press(set + ' .cs-p.miss[data-id="' + basket + '"]');
    await press('#modal [data-k="salvage"]');
    await press(choice(spare));
    await press('.sv [data-act="swap"]');
    await page.waitForSelector(set + '.found .cs-p.have[data-id="' + basket + '"]');
    const end = [15000 - cost - more - 880, ['v_battery'], 0, true, 1, 1];
    assert.deepEqual(await account(), end);
    await page.reload(); await hub();
    assert.deepEqual(await account(), end);
    assert.deepEqual(errors, []);
    console.log('PASS ' + tag + ' • cancel, missing material, exchange, craft, collection and save');
  } catch (e) {
    await shot('error');
    console.error(tag, step, errors);
    throw e;
  } finally { await page.close(); }
}

try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  for (const [w, h] of [[320, 568], [568, 320], [390, 844], [844, 390], [1280, 800]]) await play(w, h);
} finally {
  await browser?.close();
  server.kill();
}
