// Drive the ledger and both interaction prompts. Move to the destination and advance
// extraction time with the existing test controls, as in dive.e2e.mjs.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { XP } from '../js/config.js';
import { RELAYS, PARCELS } from '../js/data/relay.js';
import { DIVES } from '../js/data/dives.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find(s => s.startsWith('--port='))?.slice(7) || 8992);
const shots = process.argv.includes('--shots'), dir = root + '.shots/relay/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

function inspectPage() {
  const root = document.querySelector('.rl-ledger');
  const issues = [];
  for (const el of [root, ...root.querySelectorAll('button, .rl-piece, .rl-details, .rl-where, .rl-action, h4, p, .rl-goal, .rl-caption, .rl-page')]) {
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1 || el.scrollWidth > el.clientWidth + 1 || (el.matches('button') && (r.width < 44 || r.height < 44))) {
      issues.push([el.className, el.textContent.slice(0, 30), r.width, r.height, el.clientWidth, el.scrollWidth]);
    }
  }
  const tiles = [...root.querySelectorAll('.rl-piece')].map((el) => {
    const c = el.querySelector('canvas');
    const bits = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    if (!bits.some((x, i) => i % 4 === 3 && x)) issues.push(['blank', el.dataset.parcel]);
    return [el.dataset.parcel, c.toDataURL()];
  });
  return { issues, tiles };
}

async function trip(width, height, number, slot) {
  const row = RELAYS[number - 1], item = row.parcels[slot], touch = width < 1000;
  const tag = item.map + '-' + width + 'x' + height;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(22000);
  const hit = s => touch ? page.locator(s).tap() : page.locator(s).click();
  const act = async (name, key) => {
    if (!touch) {
      await page.waitForFunction(() => window.__fog.Input.state.on);      // as the buttons, the keys of the raid count from the first frame after the map has closed: on a slow machine that is a while
      return page.keyboard.press(key);
    }
    await page.waitForSelector('.tc-layer.is-show:not(.is-off) .tc-btn-' + name + ':not(.is-hide)');
    const { x, y } = await page.evaluate(n => window.__fog.Input.getLayout().buttons[n], name);
    await page.touchscreen.tap(x, y);
  };
  const photo = async suffix => {
    if (shots) await page.screenshot({ path: dir + tag + '-' + suffix + '.png', animations: 'disabled' });
  };
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const ledger = async () => {
    await page.waitForSelector('.rl-ledger');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(320);
  };
  const chosen = '[data-parcel="' + item.id + '"]';
  // booked: the parcel lies in the visible part of 出撃, above the map where that comes first and wherever the pane had been scrolled to
  const ready = async () => {
    await page.waitForSelector('.dp .rl-open');
    const [top, bottom, from, to] = await page.evaluate(() => {
      const el = document.querySelector('.dp .rl-open'), r = el.getBoundingClientRect();
      let box = el.parentElement;
      while (!box.clientHeight) box = box.parentElement;
      const b = box.getBoundingClientRect();
      return [r.top, r.bottom, b.top, b.bottom];
    });
    assert.ok(top >= from - 1 && bottom <= to + 1, tag + ' the booked parcel is out of sight: ' + [top, bottom, from, to]);
  };
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub&god&fog=light&seed=1701');
    await hub();
    await page.evaluate(async ({ map, xp, done, file }) => {
      const { G, App } = window.__fog, p = G.profile;
      p.flags.tutorial = false; p.flags.map = map; p.flags.news = (await import('./js/ui/news.js')).NEWS.id;
      p.flags.relay.done = done; p.flags.trackSignal = false;
      p.settings.fullscreen = p.settings.tips = false; p.stats.raids = 9; p.level = 10; p.xp = xp;
      if (!(await import('./js/game/dive.js')).pinDive(p, file)) throw Error('no investigation ' + file);
      App.applySettings(); App.show('hub', 'tasks');
    }, { map: item.map, xp: XP.levels[9], done: row.parcels.filter(x => x !== item).map(x => x.id), file: DIVES.find(x => x.map === item.map && !x.need).id });
    await hit('.tks .rl-open'); await ledger();
    const seen = new Map();
    for (let i = 0; i < RELAYS.length; i++) {
      const { issues, tiles } = await page.evaluate(inspectPage);
      assert.deepEqual(issues, [], tag + ' page ' + i + ' ' + JSON.stringify(issues));
      for (const [id, png] of tiles) seen.set(id, png);
      await hit('.rl-nav [data-act="next"]');
    }
    assert.equal(seen.size, PARCELS.length);
    assert.equal(new Set(seen.values()).size, PARCELS.length);
    for (const pressed of [true, false]) {
      await hit('.rl-night');
      assert.equal(await page.locator('.rl-night').getAttribute('aria-pressed'), String(pressed));
      assert.deepEqual((await page.evaluate(inspectPage)).issues, []);
    }
    if (row.night) await hit('.rl-night');
    await hit('.rl-tabs [data-map="port"]');
    await hit('.rl-tabs [data-map="' + item.map + '"]');
    for (let n = 0; n < RELAYS.length && !(await page.locator(chosen).count()); n++) {
      if (await page.locator('.rl-ledger').getAttribute('data-area') !== item.map) assert.fail('no selected page');
      await hit('.rl-nav [data-act="next"]');
    }
    await photo('ledger');
    await hit(chosen + ' [data-act="book"]');
    await ready();
    await hit('.dp .rl-open'); await ledger();
    assert.deepEqual((await page.evaluate(inspectPage)).issues, []);
    await hit(chosen + ' [data-act="cancel"]');
    assert.equal(await page.evaluate(() => window.__fog.G.profile.flags.relay.id), null);
    await page.evaluate(() => { for (const e of document.querySelectorAll('.dp-scroll, .dp-left')) e.scrollTop = 400; });
    await hit('.hub-tab[data-tab="tasks"]'); await hit('.tks .rl-open'); await ledger();
    for (let n = 0; n < RELAYS.length && !(await page.locator(chosen).count()); n++) await hit('.rl-nav [data-act="next"]');
    await hit(chosen + ' [data-act="book"]');
    await ready();
    await page.reload(); await hub();
    assert.equal(await page.evaluate(() => window.__fog.G.profile.flags.relay.id), item.id);
    await hit('.dp-go');
    await page.waitForFunction(id => window.__fog.G.raid?.relay?.item.id === id, item.id);
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid;
      f.G.dev = false; f.App.applySettings(); f.god(); r.actors = [r.player]; r.nextReinforce = Infinity;
    });
    await page.waitForTimeout(600);
    if (touch) await page.touchscreen.tap(width / 2, height / 2); else await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.querySelector('.hud-intro').hidden);
    for (const step of [0, 1]) {
      const word = !step ? '集荷先' : item.disposal ? '処分箱' : '届け先';
      await page.waitForFunction(w => document.querySelector('.ht-name').textContent === w, word);
      await act('map', 'm');
      await page.waitForSelector('.hm-dive.st-relay[aria-pressed="true"]');
      assert.equal(await page.locator('.hm-dive b').textContent(), word);
      assert.ok((await page.locator('.hm-h.relay').textContent()).includes(item.name));
      assert.equal(await page.locator('.hm-h.dive').count(), 1, 'the investigation beside it');
      if (step) await photo('map');
      if (touch) await hit('.hm-x'); else await page.keyboard.press('m');
      await page.waitForSelector('.hm-dive', { state: 'hidden' });
      if (!step) {
        // the arrow goes on to the investigation, the button on the map comes back to the parcel
        const g = await page.locator('.ht-guide').boundingBox();
        if (touch) await page.touchscreen.tap(g.x + g.width / 2, g.y + g.height / 2); else await page.keyboard.press('n');
        await page.waitForFunction(() => document.querySelector('.ht-name').textContent === '調査箱' && window.__fog.G.raid.dive.tracking);
        await act('map', 'm');
        await hit('.hm-dive.st-relay[aria-pressed="false"]');
        await page.waitForFunction(w => document.querySelector('.ht-name').textContent === w, word);
      }
      await page.evaluate(() => {
        const r = window.__fog.G.raid;
        Object.assign(r.player, r.relay.to);
        r.player.face = r.player.aim = Math.atan2(r.relay.box.y - r.player.y, r.relay.box.x - r.player.x);
        r.updateInteract();
      });
      await page.waitForFunction(w => window.__fog.G.raid.interactTarget?.type === w, step ? 'deliver' : 'collect');
      if (step) {
        const label = await page.evaluate(() => window.__fog.G.raid.interactTarget.label);
        assert.equal(label, item.disposal ? '処分箱に入れる' : '荷を届ける');
        if (touch) await page.waitForFunction(v => document.querySelector('.tc-layer.is-show:not(.is-off) .tc-btn-interact')?.textContent.includes(v), item.disposal ? '入れる' : '届ける');
        await photo('prompt');
      }
      await act('interact', 'f');
      await page.waitForFunction(n => window.__fog.G.raid.relay.step === n, step + 1);
    }
    await page.evaluate(() => {
      const f = window.__fog, r = f.G.raid, ex = r.extracts.find(x => x.kind === 'always');
      r.player.x = ex.x + ex.w / 2; r.player.y = ex.y + ex.h / 2; f.step(480);
    });
    const note = '.rs-tasks[data-v*="' + item.id + '"]';
    await page.waitForSelector(note);
    const body = (await page.locator(note).textContent()).replace(/\s/g, '');
    assert.ok(body.includes(item.name) && body.includes(row.letter), body);
    await hit(note); await ledger();
    assert.equal(await page.locator('.rl-stamp').count(), row.parcels.length);
    assert.equal(await page.locator('.rl-start').count(), 0);
    assert.deepEqual((await page.evaluate(inspectPage)).issues, []);
    await photo('letter');
    await page.reload(); await hub();
    const result = await page.evaluate(() => window.__fog.G.profile.flags.relay);
    assert.equal(result.id, null);
    assert.deepEqual(result.done.slice().sort(), row.parcels.map(x => x.id).sort());
    assert.deepEqual(errors, []);
    console.log('PASS', tag, item.id, seen.size, 'ledger, pictures, release, resume, map, prompts, delivery, letter and save');
  } catch (e) {
    await photo('error'); console.error(tag, errors); throw e;
  } finally { await page.close(); }
}

try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  await trip(320, 568, 1, 0);
  await trip(568, 320, 6, 1);
  await trip(390, 844, 10, 2);
  await trip(1280, 800, 14, 2);
  await trip(844, 390, 15, 1);
  await trip(360, 640, 22, 0);
} finally {
  await browser?.close(); server.kill();
}
