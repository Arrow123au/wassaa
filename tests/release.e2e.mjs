// node tests/release.e2e.mjs [--shots] [--port=8991]
// Start with a returning player's credits, materials and past finds. Then use the title,
// the workbench, collection and filters through real taps and clicks. No UI state overrides.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../js/data/items.js';
import { SETS } from '../js/data/sets.js';
import { VERSION, XP } from '../js/config.js';
import { NEWS } from '../js/ui/news.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((v) => v.startsWith('--port='))?.split('=')[1] || 8991);
const shots = process.argv.includes('--shots'), dir = root + '.shots/release/';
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
    if (/^(#modal|\.dx-dlg|\.news-dlg|\.cs-done)/.test(s)) {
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
  const filter = async (sub) => {
    const dialog = await page.locator('.dx-open').isVisible();
    if (dialog) await press('.dx-open');
    const sel = (dialog ? '.dx-dlg ' : '.dx-side ') + '.dx-k[data-k="tide"]';
    if ((sub || dialog) && !await page.locator(sel + '.sub').count()) await press(sel + '[data-v=""]');
    await check(sel);
    await press(sel + '[data-v="' + sub + '"]');
    if (dialog) await page.waitForSelector('.dx-dlg', { state: 'hidden' });
  };
  const tally = (n) => page.waitForFunction((value) => document.querySelector('.dx-say .num')?.textContent === value, n);
  const title = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
  const hub = () => page.waitForFunction(() => window.__fog.G.screen === 'hub');
  let step = 'title';
  try {
    await page.goto('http://localhost:' + port + '/index.html?dev=1&news&seed=92');
    await title();
    const art = await page.evaluate(async ({ items, xp }) => {
      const [{ giveItems }, { dexNote }] = await Promise.all([import('./js/game/profile.js'), import('./js/game/dex.js')]);
      const f = window.__fog, p = f.G.profile;
      p.level = 5; p.xp = xp; p.flags.tutorial = false; p.flags.news = '0.8'; p.stats.raids = 20;
      p.hideout.bench = 2; p.credits = 10000; p.stash.items = [];
      p.settings.tips = p.settings.fullscreen = false;
      f.G.dev = false; f.App.applySettings();
      for (const i of items) if (giveItems(p.stash, i)) throw new Error('did not fit ' + i);
      dexNote(p, [p.stash]);
      await document.fonts.ready;
      const img = document.querySelector('.ti-art');
      await img.decode();
      return img.currentSrc.split('/').pop();
    }, { items: ['g_t_tool_awl', 'g_t_hard_spring', 'g_t_chem_wax', ...morning.items], xp: XP.levels[4] });
    assert.equal(art, width / height <= 0.8 ? 'key-tall.webp' : 'key-wide.webp');
    await check('.ti-start');
    await shot('title');
    await press('.ti-start');
    await hub();
    step = 'update';
    await page.waitForSelector('.news-dlg');
    const bare = (t) => t.replace(/[\s\u200b\u2060|]/g, ''), told = bare(await page.locator('.news-dlg').textContent());      // (its numbers: tests/news.test.mjs)
    const rows = NEWS.rows.map((r) => (r[0] === NEWS.web[0] ? NEWS.web : r));      // this page stands on a plain web site (as it is told inside claude.ai: tests/invite.e2e.mjs)
    for (const t of [NEWS.title, NEWS.lead, ...rows.flat()]) assert.ok(told.includes(bare(t)), 'the card tells: ' + t);
    await shot('news');
    await press('.news-dlg [data-close]');
    step = 'workbench';
    await tab('hideout');
    await press('.ho-mod[data-id="bench"]');
    await check('.ho-filters button, .ho-jump, .ho-mk');
    assert.equal(await page.locator('.ho-work .ho-rc').count(), 41);
    await press('.ho-kind [data-v="tool"]');
    assert.equal(await page.locator('.ho-work .ho-rc').count(), 5);
    await press('.ho-stock [data-v="one"]');
    assert.deepEqual(await page.locator('.ho-work .ho-rc').evaluateAll((l) => l.map((e) => e.dataset.rc)), ['r_lockwire', 'r_t_kit_wax']);
    await press('.ho-stock [data-v="ready"]');
    assert.equal(await page.locator('.ho-work .ho-rc').getAttribute('data-rc'), 'r_t_kit_reedkey');
    await shot('bench');
    await press('.ho-mk[data-id="r_t_kit_reedkey"]');
    await page.waitForSelector('.ho-none');
    assert.deepEqual(await page.evaluate(() => {
      const p = window.__fog.G.profile;
      return [p.credits, ...['kit_t_reedkey', 'g_t_tool_awl', 'g_t_hard_spring'].map((id) => p.stash.items.filter((e) => e.it.id === id).length)];
    }), [9120, 1, 0, 0]);      // 10,000 less the fee (880)
    await press('.ho-none [data-act="clear"]');
    assert.equal(await page.locator('.ho-work .ho-rc').count(), 41);
    if (await page.locator('.ho-jump').isVisible()) await press('.ho-jump');               // in a wide window the next level stands beside the list
    await page.waitForFunction(() => document.querySelector('.ho-next').getBoundingClientRect().top < innerHeight - 60);

    step = 'request, clue, return';
    await tab('records'); await records('sets');
    assert.equal(await page.locator('.cs[data-set]').count(), 58);
    const unknown = '[data-set="tide_two17"] [data-id="x_t_comet"]';
    assert.ok(!(await page.locator(unknown).getAttribute('aria-label')).includes(ITEMS.x_t_comet.name));
    await press(unknown);
    await page.waitForSelector('.dv-detail');
    assert.match(await page.locator('.dv-target').textContent(), /あと4件/);
    await records('sets');
    step = 'hand-in';
    await press('[data-act="give"][data-id="tide_morning"]');
    await press('#modal .btn.primary');
    await page.waitForSelector('.cs-done');
    assert.match(await page.locator('.cs-done').textContent(), /朝市の一番客/);
    await shot('collection');
    await press('.cs-done [data-close]');
    assert.equal(await page.locator('.cs[data-set="tide_morning"].done').count(), 1);
    await page.reload(); await title();
    assert.deepEqual(await page.evaluate(async () => {
      const { inDex } = await import('./js/game/dex.js'), f = window.__fog, p = f.G.profile;
      f.G.dev = false; f.App.applySettings();
      return [p.flags.news, p.sets.tide_morning, p.credits, inDex(p, 'kit_t_reedkey'), inDex(p, 'bp_t_baguette')];
    }), [VERSION.replace('BETA ', ''), true, 9120 + morning.reward.cr, true, true]);
    step = 'saved finds';
    await press('.ti-start'); await hub(); await tab('records'); await records('dex');
    await filter('');
    await tally('11 / 1,500');
    await filter('tool'); await tally('1 / 30');
    await press('.dx-own [data-v="yes"]'); await tally('1 / 1');
    await press('.dx-c[data-id="kit_t_reedkey"]');
    await press('#modal [data-k="craft"][data-id="r_t_kit_reedkey"]');
    await page.waitForSelector('.ho-rc.found[data-rc="r_t_kit_reedkey"]');
    step = 'late game collection';
    // A separate fixture for the late-game wall, including a long scroll and all 48 finds.
    await page.evaluate(async () => {
      const [{ dexAdd }, { TIDE }] = await Promise.all([import('./js/game/dex.js'), import('./js/data/tide.js')]);
      dexAdd(window.__fog.G.profile, TIDE.map((d) => d.id));
    });
    await tab('records'); await records('dex');
    await filter('weapon'); await tally('120 / 120');
    await shot('guns');
    await page.locator('.dx-wall').evaluate((e) => { e.scrollTop = e.scrollHeight; });
    await page.waitForFunction(() => {
      const e = document.querySelector('.dx-wall');
      return e.scrollTop >= e.scrollHeight - e.clientHeight - 1 && e.querySelector('.dx-c:not(.dark)');
    });
    await filter('gear'); await tally('270 / 270');
    await filter('port'); await tally('33 / 33');
    await press('.dx-r[data-v="6"]'); await tally('16 / 16');
    await filter(''); await tally('48 / 48');
    await shot('rare');
    assert.equal(await page.locator('.news-dlg').count(), 0);
    assert.deepEqual(errors, []);
    console.log('PASS ' + tag + ' • title, news, tools, crafting, clues, collections, save and filters');
  } catch (e) {
    await shot('error');
    console.error(tag, step, errors, await page.locator('.dx-say, .ho-none').allTextContents());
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
