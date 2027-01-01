// Four successive raids for one file. Tap the actual UI, including closing a searched box
// without taking loot, returning to read the copy, switching guides and taking the final find.
// ?dev sets positions, gear, the initial level and previous discoveries, and advances frames. Combat has its own tests.
// node tests/dive.e2e.mjs [--shots] [--port=8988]
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '../js/data/items.js';
import { DIVES, DIVE_BY_ID } from '../js/data/dives.js';
import { MAPS } from '../js/data/maps.js';
import { XP } from '../js/config.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((v) => v.startsWith('--port='))?.split('=')[1] || 8988);
const shots = process.argv.includes('--shots'), dir = root + '.shots/dive/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

function layout() {
  const bad = [];
  for (const e of document.querySelectorAll('.hub-pane:not([hidden]) :is(.dv, .dv *, .dv-banner, .rc-tabs, .rc-tabs button)')) {
    const r = e.getBoundingClientRect(), name = (e.getAttribute('class') || e.tagName) + ' ' + e.textContent.trim().slice(0, 12);
    if (!r.width || !r.height || !(e instanceof HTMLElement)) continue;
    if (r.right > innerWidth + 1 || r.left < -1) bad.push(name + ' off screen');
    if (e.clientWidth && e.scrollWidth > e.clientWidth + 2) bad.push(name + ' too wide ' + e.scrollWidth + '/' + e.clientWidth);
    if (e.matches('button,summary') && (r.height < 43.5 || r.width < 43.5)) bad.push(name + ' touch ' + r.width + '/' + r.height);
    if (e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 11.5) bad.push(name + ' too small');
  }
  return bad;
}

async function play(width, height, id) {
  const d = ITEMS[id], f = DIVE_BY_ID[id], map = f.map, tag = map + '-' + width + 'x' + height;
  const touch = width < 1000;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(13500);
  const press = (target) => {
    const b = typeof target === 'string' ? page.locator(target) : target;
    return touch ? b.tap() : b.click();
  };
  const action = async (name, key) => {
    if (!touch) {
      await has(() => window.__fog.Input.state.on);     // as the buttons, the keys of the raid count from the first frame after the map has closed: on a slow machine that is a while
      return page.keyboard.press(key);
    }
    await page.waitForSelector('.tc-layer.is-show:not(.is-off) .tc-btn-' + name + ':not(.is-hide)');
    const { x, y } = await page.evaluate((n) => window.__fog.Input.getLayout().buttons[n], name);
    await page.touchscreen.tap(x, y);
  };
  const shot = async (key) => {
    if (!shots) return;
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(240);
    await page.screenshot({ animations: 'disabled', path: dir + tag + '-' + key + '.png' });
  };
  const check = async () => {
    await page.evaluate(() => document.fonts.ready);
    assert.deepEqual(await page.evaluate(layout), []);
  };
  const has = (fn, arg) => page.waitForFunction(fn, arg);
  const hub = () => has(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const level = MAPS[map].minLevel || 1;
  let step = 'boot';
  try {
    await page.goto('http://localhost:' + port + '/index.html?dev=1&scene=hub&seed=39&god&fog=light');
    await hub();
    await page.evaluate(async ({ level, xp }) => {
      const [{ newItem }, { autoPlace }, { NEWS }] = await Promise.all([
        import('./js/game/itemutil.js'), import('./js/game/inventory.js'), import('./js/ui/news.js'),
      ]);
      const f = window.__fog, p = f.G.profile;
      p.level = level; p.xp = xp; p.stats.raids = 25; p.flags.demand = 40; p.flags.tutorial = false;
      p.settings.fullscreen = false; p.settings.tips = false; p.settings.lootList = true;
      p.flags.news = NEWS.id; p.flags.trackSignal = true;
      p.loadout.backpack = newItem('bp_t_round');
      if (!autoPlace(p.loadout.backpack.g, newItem('kit_t_reedkey'))) throw new Error('tool did not fit');
      f.G.dev = false; f.App.applySettings(); f.App.show('hub', 'deploy');
    }, { level, xp: XP.levels[level - 1] });
    step = 'browse';
    await press('.dv-banner');
    assert.deepEqual(await page.locator('.dv-shores button').evaluateAll((l) => l.map((b) => b.dataset.v)), ['port', 'refinery', 'shipyard', 'cape']);
    assert.equal((await page.locator('.dv-cover .dv-count').textContent()).replace(/\s/g, ''), '0/' + DIVES.length);
    await press('.dv-shores [data-v="' + map + '"]');
    await check();
    assert.equal(await page.locator('.dv-case').count(), 16);
    await shot('shore');
    if (level === 1) {
      await press('.dv-shores [data-v="shipyard"]');
      await press('.dv-case:first-child');
      assert.equal(await page.locator('.dv-detail [data-act="begin"]').count(), 0);
      await press('.dv-head [data-act="files"]');
      await press('.dv-shores [data-v="cape"]');
      await check();
      assert.ok((await page.locator('.dv-lv').textContent()).includes('Lv ' + MAPS.cape.minLevel));
      await press('.dv-case:first-child');
      assert.equal(await page.locator('.dv-detail [data-act="begin"]').count(), 0);
      await press('.dv-head [data-act="files"]');
      await press('.dv-shores [data-v="port"]');
    }
    if (f.need) {
      await press('.dv-case[data-id="' + id + '"]');
      await check();
      assert.ok((await page.locator('.dv-target').innerText()).includes('あと4件'));
      assert.equal(await page.locator('.dv-detail [data-act="begin"]').count(), 0);
      await shot('lead');
      await press('.dv-target [data-act="files"]');
      // Load a returning collector's four earlier discoveries, but none of the three clues.
      await page.evaluate(async (map) => {
        const [{ DIVES }, { dexAdd }] = await Promise.all([import('./js/data/dives.js'), import('./js/game/dex.js')]);
        dexAdd(window.__fog.G.profile, DIVES.filter((f) => f.map === map && !f.need).slice(0, 4).map((f) => f.id));
      }, map);
    }
    await press('.dv-sort [data-v="kit"]');
    assert.equal(await page.locator('.dv-case').count(), 6);
    if (d.type === 'valuable') {
      await press('.dv-sort [data-v="value"]');
      assert.equal(await page.locator('.dv-case').count(), 10);
    }
    await press('.dv-case[data-id="' + id + '"]');
    await page.waitForSelector('.dv-detail');
    await check();
    const mystery = await page.locator('.dv-detail').innerText();
    assert.ok(!mystery.includes(d.name) && !mystery.includes(d.desc) && !mystery.includes(f.notes[0]));
    await shot('file');
    for (let n = 0; n < 4; n++) {
      const final = n === 3;
      step = 'prepare ' + n;
      await press('.dv-actions [data-act="begin"]');
      await page.waitForSelector('.dv-banner.on');
      assert.equal(await page.evaluate(() => window.__fog.G.profile.flags.map), map);
      if (n === 0) {
        await page.locator('.dv-banner.on').waitFor({ state: 'visible' });
        assert.ok(await page.locator('.dv-banner.on').evaluate((el) => {
          const r = el.getBoundingClientRect(), item = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return el.contains(item);
        }), 'selected investigation is visible after returning from records');
        await shot('deploy');
        await press('.dv-banner');
        await press('.dv-actions [data-act="pause"]');
        assert.equal(await page.evaluate(() => window.__fog.G.profile.flags.dive?.id), undefined);
        await press('.dv-actions [data-act="begin"]');
      }
      await press('.dp-go');
      step = 'start ' + n;
      await has((m) => window.__fog.G.raid?.map.id === m && window.__fog.G.raid?.dive?.tracking, map);
      assert.equal(await page.evaluate(() => {
        const f = window.__fog, r = f.G.raid;
        f.G.dev = false; f.App.applySettings(); f.god();
        r.actors = [r.player]; r.nextReinforce = Infinity;
        return r.dive.site.id;
      }), f.locks[n]);
      await page.waitForTimeout(500);
      if (touch) await page.touchscreen.tap(width / 2, height / 2);
      else await page.keyboard.press('Enter');
      await has(() => document.querySelector('.hud-intro').hidden);
      await has((label) => document.querySelector('.ht-name').textContent === label, final ? '幻の品' : '調査箱');
      if (!n) {
        step = 'map guide';
        await action('map', 'm');
        await page.waitForSelector('.hm-dive[aria-pressed="true"]');
        assert.equal(await page.evaluate(() => {
          const a = document.querySelector('.hm-side'), b = document.querySelector('.hm-dive');
          return a.scrollHeight <= a.clientHeight + 1 && b.clientWidth >= b.scrollWidth - 1;
        }), true);
        await shot('chart');
        await press('.hm-signal');
        await has(() => !window.__fog.HUD.mapOpen() && window.__fog.G.raid.signal.tracking && !window.__fog.G.raid.dive.tracking);
        await action('map', 'm');
        await press('.hm-dive');
        await has(() => !window.__fog.HUD.mapOpen() && !window.__fog.G.raid.signal.tracking && window.__fog.G.raid.dive.tracking);
      }
      step = 'search ' + n;
      await page.evaluate(() => {
        const r = window.__fog.G.raid, d = r.dive, p = r.player;
        Object.assign(p, d.to);
        p.face = p.aim = Math.atan2(d.box.y - p.y, d.box.x - p.x);
        r.updateInteract();
      });
      await has(() => window.__fog.G.raid.interactTarget?.obj === window.__fog.G.raid.dive.box);
      if (!n) await shot('lock');
      await action('interact', 'f');
      await has(() => window.__fog.G.raid.unlocking?.it?.id === 'kit_t_reedkey');
      await page.evaluate(() => window.__fog.step(355));
      await has(() => window.__fog.G.raid.looting && window.__fog.InvUI.isOpen());
      await page.evaluate(() => window.__fog.step(760));
      await has(() => window.__fog.G.raid.dive.box.searched);
      assert.equal(await page.evaluate(() => window.__fog.G.raid.dive.copied), !final);
      if (final) {
        step = 'recover';
        const cells = page.locator('#inv-overlay .ii');
        await has((id) => [...document.querySelectorAll('#inv-overlay .ii')].some((el) => el._it?.id === id), id);
        const at = await cells.evaluateAll((els, id) => els.findIndex((el) => el._it?.id === id), id);
        await press(cells.nth(at).locator('.il-i'));
        await page.waitForSelector('.icard [data-a="c-quick"]');
        await shot('recovery');
        await press('.icard [data-a="c-quick"]');
        await has(() => window.__fog.G.raid.dive.held);
      }
      await press('#inv-overlay .inv-x');
      await has(() => !window.__fog.InvUI.isOpen());
      assert.equal(await page.evaluate(() => window.__fog.G.raid.dive.tracking), false);
      assert.equal(await page.evaluate(() => window.__fog.G.raid.stats.shots), 0);
      step = 'extract ' + n;
      await page.evaluate(() => {
        const f = window.__fog, r = f.G.raid, e = r.extracts.find((x) => x.kind === 'always');
        r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; f.step(480);
      });
      await has(() => window.__fog.G.screen === 'result');
      await page.waitForSelector('.rs-rare');
      const note = page.locator('.rs-rare').first();
      assert.ok((await note.innerText()).includes(final ? '調査完了' : '調査記録'));
      if (n === 0 || final) await shot('return-' + n);
      await press(note);
      await page.waitForSelector('.dv-detail');
      assert.equal(await page.locator('.dv-notes li.done').count(), Math.min(n + 1, 3));
      await check();
      if (final) {
        const text = await page.locator('.dv-plate').textContent();
        assert.ok(text.includes(d.name) && text.includes(d.value.toLocaleString('en-US')));
        await shot('complete');
        await press('.dv-after summary');
        await page.locator('.dv-after p').last().scrollIntoViewIfNeeded();
        await check();
        await shot('afterword');
        assert.equal(await page.locator('.dv-detail [data-act="begin"]').count(), 0);
      } else if (n === 1) {
        await shot('progress');
        step = 'reload';
        await page.reload(); await hub();
        await page.evaluate(() => { window.__fog.G.dev = false; window.__fog.App.applySettings(); });
        await press('.hub-tab[data-tab="deploy"]');
        await press('.dv-banner.on');
        assert.equal(await page.locator('.dv-notes li.done').count(), 2);
      }
    }
    step = 'saved';
    await page.reload(); await hub();
    const saved = await page.evaluate(async (id) => {
      const [{ ownedItems }, { inDex }] = await Promise.all([import('./js/game/profile.js'), import('./js/game/dex.js')]);
      const p = window.__fog.G.profile;
      return [inDex(p, id), !!p.flags.dive?.id, ownedItems(p).filter((it) => it.id === id).length, p.stats.unlocked];
    }, id);
    assert.deepEqual(saved, [true, false, 1, 4]);
    assert.deepEqual(errors, []);
    console.log('PASS ' + tag + ' • ' + d.name + ' • pause, route, 3 returns, reload, physical loot, completion');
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
    [320, 568, 'x_t_comet'], [360, 640, 'x_t_rollcall'], [568, 320, 'x_t_ember'], [844, 390, 'x_t_keel'],
    [390, 844, 'x_t_droplet'], [1280, 800, 'x_t_heart'],
    [320, 568, 'x_t_fairway'], [568, 320, 'x_t_puffin'], [390, 844, 'x_t_bobbin'], [1920, 1080, 'x_t_breather'],
  ]) await play(...args);
} finally {
  await browser?.close();
  server.kill();
}
