// node tests/coast.e2e.mjs [--shots] — enter the market, filter, order and unseal through real controls.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { XP } from '../js/config.js';
import { COAST } from '../js/data/coast.js';
import { ITEMS } from '../js/data/items.js';
import { contentsOf } from '../js/game/unseal.js';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find(s => s.startsWith('--port='))?.slice(7) || 8988);
const shots = process.argv.includes('--shots'), dir = root + '.shots/coast/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

/** Take the chart and a blade into a real raid. A stationary target uses the
 * same actor as the guest page. No simulated input after placing the actors. */
async function ashore(page, touch, click, shot) {
  const chart = COAST.find(d => d.map === 'port' && d.points);
  const blade = COAST.find(d => d.blade && d.blade.reach >= 1.1);
  const press = async action => {
    if (!touch) {
      await page.waitForFunction(() => window.__fog.Input.state.on);      // as the buttons, the keys of the raid count from the first frame after the map has closed: on a slow machine that is a while
      await page.keyboard.press(action === 'map' ? 'm' : 'f'); return;
    }
    await page.waitForSelector('.tc-layer.is-show:not(.is-off) .tc-btn-' + action + ':not(.is-hide)');
    const { x, y } = await page.evaluate(k => window.__fog.Input.getLayout().buttons[k], action);
    await page.touchscreen.tap(x, y);
  };
  await page.evaluate(async ([paper, tool]) => {
    const { G, App } = window.__fog;
    const { newItem } = await import('./js/game/itemutil.js');
    const { autoPlace } = await import('./js/game/inventory.js');
    const p = G.profile;
    Object.assign(p.flags, { tutorial: false, news: (await import('./js/ui/news.js')).NEWS.id });
    p.settings.tips = p.settings.fullscreen = false;
    const bag = p.loadout.backpack = newItem('bp_day');
    if (!autoPlace(bag.g, newItem(paper)) || !autoPlace(bag.g, newItem(tool, { q: 3 }))) throw Error('gear');
    App.applySettings();
    await App.startRaid({ map: 'port', skipChecks: true });
  }, [chart.id, blade.id]);
  await page.waitForFunction(() => window.__fog.G.raid?.map.id === 'port');
  await page.evaluate(() => {
    const f = window.__fog, r = f.G.raid;
    f.god();
    r.world = 'shown';    // no local AI moving the target while checking the map
    r.actors = [r.player, r.enemies.find(a => a.faction === 'stray')];
    r.nextReinforce = Infinity;
  });
  await page.waitForTimeout(700);
  if (touch) { const { width, height } = page.viewportSize(); await page.touchscreen.tap(width / 2, height / 2); }
  else await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('.hud-intro').hidden);
  await press('map');
  const cells = page.locator('.hm-row.k').filter({ hasText: chart.short });
  await cells.first().waitFor();
  const rows = await cells.evaluateAll(l => l.map(e => [e.querySelector('i').textContent, e.innerText, e.scrollWidth <= e.clientWidth + 1]));
  assert.equal(rows.length, chart.points.length);
  assert.equal(new Set(rows.map(r => r[0])).size, rows.length);
  assert.ok(rows.every(v => v[2]), JSON.stringify(rows));
  if (touch) await cells.nth(1).scrollIntoViewIfNeeded();
  await shot('chart');
  await click('.hm-x'); await cells.first().waitFor({ state: 'hidden' });

  await page.evaluate(async id => {
    const { TILE } = await import('./js/config.js');
    const r = window.__fog.G.raid, [p, enemy] = r.actors, m = r.map;
    r.quiet = 0;
    const it = p.inv.backpack.g.items.find(e => e.it.id === id).it;
    for (let y = 5; y < m.h - 5; y++) for (let x = 5; x < m.w - 5; x++) {
      const near = [-1, 0, 1, 2].every(dx => [-1, 0, 1].every(dy => m.walkable(x + dx, y + dy) && !m.blocksMove(x + dx, y + dy)));
      if (!near) continue;
      const X = (x + .5) * TILE, Y = (y + .5) * TILE;
      Object.assign(p, { x: X, y: Y, face: 0, aim: 0 });
      Object.assign(enemy, { x: X + TILE, y: Y, hp: 150, maxHp: 150, armor: null, helmet: null });
      window.marked = { it, enemy };
      return;
    }
    throw Error('no open lane');
  }, blade.id);
  await page.waitForFunction(() => window.__fog.G.raid.interactTarget?.type === 'strike' && document.querySelector('.hp-t').textContent.includes('近接'));
  await shot('blade');
  await press('interact');
  await page.waitForFunction(() => window.marked.it.q < 3);
  const [uses, hp, cause] = await page.evaluate(() => {
    const { it, enemy } = window.marked;
    return [it.q, enemy.hp, enemy.lastHit?.cls];
  });
  assert.equal(uses, 2); assert.ok(hp > 0 && hp < 150); assert.equal(cause, 'blade');
}


async function visit(width, height, full) {
  const touch = width < 1000;
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(18000);
  const click = s => touch ? page.locator(s).first().tap() : page.locator(s).first().click();
  const shot = async name => {
    if (!shots) return;
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: dir + width + '-' + name + '.png', animations: 'disabled' });
  };
  const settled = () => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const count = () => page.locator('.cm-filters > span').evaluate(e => +e.textContent.replace(/[^0-9]/g, ''));
  const search = async text => {
    await page.locator('.cm-search input').fill(text); await page.keyboard.press('Enter');
    await settled();
  };
  const verifyRows = async () => {
    const bad = await page.evaluate(() => {
      const root = document.querySelector('.tr.coast'), errors = [];
      // A clipped child does not make the button overflow. Read the two lines and price too.
      for (const el of root.querySelectorAll('.cm-name, .cm-fact, .cm-price')) {
        const button = el.closest('.cm-row'), b = button.getBoundingClientRect(), c = el.getBoundingClientRect();
        if (!c.width || el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 || c.top < b.top || c.bottom > b.bottom)
          errors.push([button.dataset.k, el.className, c.width, el.scrollWidth, c.top, c.bottom]);
      }
      return errors.slice(0, 8);
    });
    assert.deepEqual(bad, []);
  };
  const verify = async () => {
    await verifyRows();
    const bad = await page.evaluate(() => {
      const errors = [];
      const root = document.querySelector('.tr.coast');
      for (const el of root.querySelectorAll('.tr-broker, .tr-main, .tr-mode, .cm-search, .cm-filters, .cm-list, select, input, button')) {
        const b = el.getBoundingClientRect();
        if (getComputedStyle(el).display === 'contents') continue;      // on a phone lying down the main column hands its parts to the page's grid
        if (!b.width || el.scrollWidth > el.clientWidth + 2 || b.left < -1 || b.right > innerWidth + 1) errors.push([el.className, b.width, el.scrollWidth, b.left, b.right]);
        if (el.matches('button, input, select') && (b.height < 44 || b.width < 44)) errors.push(['touch', el.className, b.width, b.height]);
      }
      const view = root.querySelector('.cm-list').getBoundingClientRect();
      // lying down the goods have the whole height beside the search: three rows even on the lowest phone
      if (view.height < (innerHeight < 441 && innerWidth > innerHeight ? 240 : 76) || view.bottom > innerHeight + 1) errors.push(['shelf', view.top, view.height, innerHeight]);
      return errors.slice(0, 8);
    });
    assert.deepEqual(bad, []);
  };
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub');
    await hub();
    await page.evaluate(async xp => {
      const { G, App } = window.__fog, p = G.profile;
      p.flags.tutorial = false; p.flags.news = (await import('./js/ui/news.js')).NEWS.id;
      p.settings.fullscreen = p.settings.tips = false; p.stats.raids = 9; p.level = 17; p.xp = xp;
      p.stash.items = []; p.credits = 750000;
      p.loadout.primary = (await import('./js/game/itemutil.js')).newItem('ar_kestrel');
      App.applySettings(); App.show('hub', 'trade');
    }, XP.levels[16]);
    await page.waitForFunction(() => !document.body.classList.contains('scr-fresh'));
    await click('.tr-mode [data-v="coast"]');
    await page.waitForSelector('.cm-row');
    await page.evaluate(() => document.fonts.ready); await settled();
    await shot('market'); await verify();
    // the text beside the shelf breaks between words
    const lines = await page.evaluate(() => {
      const p = document.querySelector('.cm-side p'), w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), r = document.createRange(), out = new Map();
      if (!p.checkVisibility()) return null;
      while (w.nextNode()) for (let i = 0; i < w.currentNode.length; i++) {
        r.setStart(w.currentNode, i); r.setEnd(w.currentNode, i + 1);
        const y = Math.round(r.getBoundingClientRect().top);
        out.set(y, (out.get(y) || '') + r);
      }
      return [...out.values()];
    });
    assert.ok(!lines || ['倉庫に', '中身を', '開けよう。'].every(word => lines.some(l => l.includes(word))), JSON.stringify(lines));
    // where that text has no room, a hint says it once
    const hint = page.locator('.cm-list .hint');
    assert.equal(await hint.isVisible(), !lines);
    if (!lines) { await click('.cm-list .hint'); await hint.waitFor({ state: 'detached' }); await settled(); await verify(); }
    assert.equal(await count(), 3558);
    const n = await page.locator('.cm-row').count();
    assert.ok(n > 1 && n < 120);
    const group = page.locator('.cm-search select');
    for (const [k, expected] of Object.entries({ rounds: 690, kits: 1197, tac: 1062, throw: 42, blade: 90, tool: 114, band: 117, box: 162, chart: 27, scope: 57 })) {
      await group.selectOption(k); await settled();
      assert.equal(await count(), expected, k);
      await verify();
    }
    await group.selectOption('winter'); await settled();
    assert.equal(await count(), 279);
    await shot('winter'); await verify();
    for (const [text, kind] of [['かえりしお', 'return'], ['蔵探し', 'sealed']]) {
      await search(text);
      assert.equal(await count(), 3, text);
      const readings = await page.locator('.cm-row').evaluateAll(rows => rows.map(r => r.dataset.k));
      assert.deepEqual(readings, COAST.filter(d => d.survey === kind).map(d => d.id));
      await verifyRows();
      await shot('winter-' + kind);
    }
    await search('');
    assert.equal(await count(), 279);
    await group.selectOption('all'); await settled();
    await click('[data-cm="fit"]'); await settled();
    const num = await count();
    assert.ok(num > 1 && num < 3279, 'matching the guns');
    await click('[data-cm="fit"]'); await click('[data-cm="ready"]'); await settled();
    assert.equal(await count(), 3558);
    await click('[data-cm="ready"]');
    await search('わんしょう'); assert.equal(await count(), 117);
    await search('ココニハナイモノ');
    assert.equal(await count(), 0); assert.ok(await page.locator('.cm-list .empty').isVisible());
    await search('');
    await page.locator('.cm-list').evaluate(e => { e.scrollTop = e.scrollHeight; });
    await settled(); await verify();
    assert.ok(await page.locator('.cm-row').count() < 120);
    // The editable search box scrolls when full. Search by both the complete name
    // and a suffix that fits on a phone. The shelf must show the whole name either way.
    const parcels = COAST.filter(d => d.parcel).sort((a, b) => b.name.length - a.name.length);
    for (const d of [parcels[0], parcels.find(d => d.name.startsWith('出航箱'))]) {
      const offer = page.locator('.cm-row[data-k="' + d.id + '"]');
      for (const q of [d.name, d.name.slice(-8)]) {
        await search(q); await offer.waitFor({ state: 'visible' });
        assert.equal(await count(), 1);
        assert.equal(await offer.locator('.cm-name').textContent(), d.name);
        assert.match(await offer.locator('.cm-fact').innerText(), /未開封/);
        await verifyRows();
      }
      await verify();
    }
    // five of that box: the sum is read in full beside 買う
    await click('.cm-row'); await page.waitForSelector('.card-do [data-act="more"]'); await page.waitForTimeout(380);
    for (let i = 0; i < 4; i++) await click('.card-do [data-act="more"]');
    const [sum, buy] = await page.evaluate(() => {
      const r = document.createRange();
      r.selectNodeContents(document.querySelector('.card-sum'));
      return [r, document.querySelector('.card-do .btn.primary')].map(x => { const b = x.getBoundingClientRect(); return [b.left, b.right]; });
    });
    assert.ok(sum[1] <= buy[0] && buy[1] <= width, 'the sum lies under 買う: ' + [sum, buy]);
    await click('#modal [data-close]'); await page.waitForSelector('#modal [role="dialog"]', { state: 'detached' });
    const kit = COAST.find(d => d.parcel && ITEMS[d.parcel[0].id].type === 'weapon' && d.name.length <= 12);
    await search(kit.name); await page.waitForSelector('.cm-row[data-k="' + kit.id + '"]');
    assert.equal(await count(), 1);
    await click('.cm-row'); await page.waitForSelector('.card-foot [data-act="do"][data-v="buy"]');
    const card = await page.locator('#modal').textContent();
    assert.ok(card.includes(kit.name));
    for (const name of contentsOf(kit)) assert.ok(card.includes(name), name);
    await shot('kit');
    await page.waitForTimeout(380);
    if (full) {
      if (touch) await click('.card-foot [data-act="do"][data-v="buy"]');
      else { await page.focus('.card-foot [data-act="do"][data-v="buy"]'); await page.keyboard.press('Enter'); }
      await page.waitForFunction(id => window.__fog.G.profile.stash.items.some(e => e.it.id === id), kit.id);
      assert.ok(await page.evaluate(() => window.__fog.G.profile.credits < 750000));
      await click('.hub-tab[data-tab="stash"]');
      await page.waitForSelector('.ist-scroll .ii');
      const unseal = '.icard [data-a="c-unseal"]';
      await click('.ist-scroll .ii'); await page.waitForSelector(unseal);
      await shot('warehouse'); await click(unseal);
      await page.waitForSelector('.dlg-row [data-r="0"]'); await page.waitForTimeout(400);
      await click('.dlg-row [data-r="0"]');
      assert.equal(await page.evaluate(() => window.__fog.G.profile.stash.items[0].it.id), kit.id);
      await page.waitForTimeout(450); await click(unseal);
      await page.waitForSelector('.dlg-row [data-r="1"]'); await page.waitForTimeout(400);
      await shot('confirm'); await click('.dlg-row [data-r="1"]');
      await page.waitForFunction(id => !window.__fog.G.profile.stash.items.some(e => e.it.id === id), kit.id);
      const got = () => page.evaluate(() => window.__fog.G.profile.stash.items.map(e => e.it.id + ':' + (e.it.n || 1)).sort());
      const expected = kit.parcel.map(a => a.id + ':' + a.n).sort();
      assert.deepEqual(await got(), expected);
      await page.waitForTimeout(1200);
      await page.reload(); await hub();
      assert.deepEqual(await got(), expected);
      await ashore(page, touch, click, shot);
    }
    assert.deepEqual(errors, []);
    console.log('PASS ' + width + '×' + height + ' 10 uses, readings, ' + num + ' matches, kit details' + (full ? ', order, cancel, unseal, reload, carry a chart and strike' : ''));
  } catch (err) {
    await shot('error'); console.error(width + '×' + height, errors, err);
    throw err;
  } finally { await page.close(); }
}
try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  for (const [w, h, order] of [[320, 568, true], [568, 320, false], [844, 390, false], [390, 844, true], [1180, 820, false], [1440, 900, true]]) {
    await visit(w, h, order);
  }
  console.log('PASS 沿岸市 6画面');
} finally {
  await browser?.close();
  server.kill();
}
