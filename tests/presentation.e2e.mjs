// Smoke-test the loading screen, the artwork and the live music bus with a real first gesture.
// node tests/presentation.e2e.mjs [--port=8997]
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import assert from 'node:assert/strict';
import { RECORDINGS } from '../js/data/signals.js';
import { HUB_TUNES } from '../js/core/music.js';
import { sweep, intoRaid, SIZES } from './hudlayout.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((v) => v.startsWith('--port='))?.split('=')[1] || 8997);
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
const base = 'http://localhost:' + port + '/index.html?dev=1&seed=73&god';
let browser;

async function run(width, height, last) {   // last: the tune that is chosen in the end
  const phone = width < 1000;
  const page = await browser.newPage({ ...(phone ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', (r) => {
    if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== new URL(base).origin) errors.push(r.url());
  });
  page.on('response', (r) => { if (!r.ok() && r.status() !== 304) errors.push(r.url() + ' ' + r.status()); });
  page.setDefaultTimeout(8500);
  const press = (selector) => phone ? page.locator(selector).tap() : page.locator(selector).click();
  const tab = (key) => press('.hub-tab[data-tab="' + key + '"]');
  const audio = () => page.evaluate(() => window.__fog.Audio.info());
  const setMusic = async (value) => {
    await page.locator('#st-music').fill(String(value));
    await page.waitForFunction((v) => window.__fog.Audio.info().volumes.music === v, value);
    assert.equal(await page.textContent('[data-out="music"]'), Math.round(100 * value) + '%');
  };
  const boot = async () => {
    await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
    await page.evaluate(async () => {
      await document.fonts.ready;
      await document.querySelector('.ti-art').decode();
    });
    assert.ok(await page.evaluate(() => {
      const r = (sel) => document.querySelector(sel).getBoundingClientRect();
      const logo = r('.ti-logo'), start = r('.ti-start'), foot = r('.ti-foot');
      return logo.left >= 0 && logo.right <= innerWidth && logo.bottom <= start.top && start.bottom <= foot.top + 1 &&
        start.height >= 44 && foot.bottom <= innerHeight && document.querySelector('.ti-art').naturalWidth > 0;
    }), 'title, start and footer fit');
    await press('.ti-start');
    await page.waitForFunction(() => window.__fog.Audio.info().state === 'running' && window.__fog.Audio.info().music);
  };
  try {
    await page.goto(base);
    await boot();
    await tab('settings');
    const before = await audio();
    assert.equal(before.volumes.music, .6);
    await setMusic(0);
    assert.deepEqual((await audio()).volumes, { ...before.volumes, music: 0 });
    await tab('deploy'); // flush pending settings save
    await page.reload();
    await boot();
    assert.equal((await audio()).volumes.music, 0);
    await tab('settings');
    await setMusic(.65);
    // The safehouse tunes: each recording replaces the one before at once, and the last one chosen stays after a reload.
    assert.equal((await audio()).tune, 'lantern');
    assert.deepEqual(await page.locator('[data-st="seg"][data-k="tune"]').evaluateAll((l) => l.map((b) => b.dataset.v)), HUB_TUNES);
    for (const tune of [...HUB_TUNES.slice(1), HUB_TUNES[0], last]) {
      await press('[data-st="seg"][data-k="tune"][data-v="' + tune + '"]');
      await page.waitForFunction((t) => { const i = window.__fog.Audio.info(); return i.tune === t && i.music; }, tune);
    }
    await tab('deploy');
    await page.reload();
    await boot();
    assert.equal((await audio()).tune, last);
    await tab('trade');
    await page.locator('.tr-broker .minato').evaluate((img) => img.decode());
    await page.evaluate((ids) => {
      const p = window.__fog.G.profile;
      p.flags.recordings = ids;
      p.flags.tutorial = false;
      p.settings.tips = false;
    }, RECORDINGS.map((r) => r.id));
    await tab('records');
    assert.equal(await page.locator('.sg-entry.found').count(), RECORDINGS.length);
    await page.locator('.sg-finale .minato').evaluate((img) => img.decode());
    assert.ok((await page.textContent('.sg-finale')).includes('ミナト'));
    await tab('deploy');
    await press('.dp-go');
    await page.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.Audio.info().ambient === 'port');
    assert.equal((await audio()).music, false, 'no score during a raid');
    await page.evaluate(() => window.__fog.G.raid.end('mia'));
    await page.waitForFunction(() => window.__fog.G.screen === 'result');
    assert.equal((await audio()).music, false, 'do not mask the result sound');
    await page.waitForFunction(() => { const i = window.__fog.Audio.info(); return i.tune === 'debrief' && i.music; });
    await press('.rs-home');
    await page.waitForFunction((t) => { const i = window.__fog.Audio.info(); return i.tune === t && i.music; }, last);
    assert.equal((await audio()).volumes.music, .65);
    assert.deepEqual(errors, []);
    console.log('PASS', width + '×' + height, 'title → music / mute / tune / reload → portrait → epilogue → silent raid → result sound, then its music → tune resumes');
  } finally { await page.close(); }
}

/** The loading screen: a slow connection asks for patience and the game still starts; a missing file says so at once. */
async function loading() {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 } });
  page.setDefaultTimeout(8500);
  const line = () => page.evaluate(() => { const e = document.querySelector('#boot .boot-fail'); return e && !e.hidden ? e.textContent : ''; });
  try {
    await page.clock.install();
    let go; const held = new Promise((r) => { go = r; });
    await page.route('**/js/world/vis.js', async (r) => { await held; await r.continue(); });
    await page.goto(base, { waitUntil: 'commit' });
    await page.waitForSelector('.boot-fail', { state: 'attached' });
    await page.clock.runFor(8000);
    assert.equal(await line(), '', 'no message in the first seconds');
    await page.clock.runFor(6000);
    assert.match(await line(), /時間がかかっています/);
    await page.clock.runFor(32000);
    assert.match(await line(), /失敗しました/, 'half a minute without progress');
    go();
    await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title', null, { polling: 100 });
    assert.equal(await page.locator('#boot').count(), 0, 'the game starts all the same');
    await page.unroute('**/js/world/vis.js');
    await page.route('**/js/world/vis.js', (r) => r.abort());
    await page.goto(base, { waitUntil: 'commit' });
    await page.waitForSelector('.boot-fail', { state: 'attached' });
    await page.waitForTimeout(500);
    await page.clock.runFor(2500);
    assert.match(await line(), /失敗しました/, 'a missing file is reported at once');
    console.log('PASS loading screen: slow, stalled, missing file');
  } finally { await page.close(); }
}

/** The raid HUD at its fullest on every size, for both hands and the smallest and largest controls. All of it: node tests/hudlayout.mjs */
async function raidLayout() {
  for (const touch of [true, false]) {
    const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: touch ? { width: 667, height: 375 } : { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    try {
      await intoRaid(page, base);
      const r = await sweep(page, touch ? { sizes: SIZES.concat([[1280, 800]]), scales: [0.8, 1.3], states: ['work', 'pick', 'lock', 'left'] } : { touch, sizes: [[1280, 800]] });
      assert.deepEqual(r.bad, [], 'the raid HUD: nothing overlaps, nothing is cut off');
      console.log('PASS raid HUD', touch ? 'touch' : 'desktop', r.n + ' layouts without an overlap');
    } finally { await page.close(); }
  }
}

try {
  await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() => { throw new Error('server stopped'); })]);
  browser = await chromium.launch();
  await loading();
  await raidLayout();
  for (const a of [[568, 320, 'capehorn'], [390, 844, 'lowtide'], [1280, 800, 'capehorn']]) await run(...a);
} finally {
  await browser?.close();
  server.kill();
}
