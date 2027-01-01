// node tests/remains.e2e.mjs [--port=9026] [--size=390x844] [--shots]
// A corpse, two carried guns and spare rounds: cards, tiles, what one press, the small i and the bar above do. Touch, mouse and narrow screens.
// Controller navigation also runs as part of pad.e2e.mjs (play).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find(a => a.startsWith('--' + k + '='))?.split('=')[1] ?? d;
const sizes = arg('size', '320x568,568x320,390x844,844x390,820x1180,1280x800').split(',');
const port = Number(arg('port', 9026)), shots = process.argv.includes('--shots');
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
if (shots) mkdirSync(root + '.shots/remains', { recursive: true });

async function visit(browser, size) {
  const [width, height] = size.split('x').map(Number), touch = width < 1100, errors = [];
  const context = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', e => errors.push(String(e)));
  const shot = async tag => {
    if (shots) await page.screenshot({ path: root + '.shots/remains/' + size + '-' + tag + '.png', animations: 'disabled' });
  };
  const press = async a => {
    const el = page.locator('.inv-loot [data-a="' + a + '"]');
    if (touch) await el.tap(); else await el.click();
  };
  try {
    await page.goto('http://127.0.0.1:' + port + '/?dev=1&god&seed=28');
    await page.waitForFunction(() => window.__fogBooted && window.__fog);
    await page.evaluate(async () => {
      const f = window.__fog;
      f.reset();
      const p = f.G.profile;
      p.flags.tutorial = false;
      p.settings.vol = 0;
      f.App.show('hub', 'deploy');
      await document.fonts.ready;
    });
    await page.waitForSelector('.dp-choices');
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    await page.waitForFunction(() => window.__fog.G.raid?.state === 'play');
    await page.evaluate(async () => {
      const { G, god } = window.__fog;
      god(true);
      const { newItem } = await import('/js/game/itemutil.js');
      const { makeGrid, autoPlace } = await import('/js/game/inventory.js');
      const { emptyLoadout, fixBagKind } = await import('/js/game/profile.js');
      const { remains } = await import('/js/raid/remains.js');
      const r = G.raid, p = r.player, inv = p.inv = emptyLoadout();
      r.actors = [p]; r.spawnAI = () => null;
      inv.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 7 } });
      inv.secondary = newItem('pistol_hound', { ld: { a: 'a9_fmj', n: 5 } });
      inv.rig = newItem('rig_chest'); inv.backpack = newItem('bp_day');
      fixBagKind('rig', inv.rig); fixBagKind('backpack', inv.backpack);
      const rig = newItem('rig_chest');
      autoPlace(rig.g, newItem('a556_tr', { n: 57 }));
      const g = remains({
        primary: newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 14 } }),
        secondary: newItem('pistol_hound'), rig, backpack: newItem('bp_day'),
        carry: [newItem('a9_fmj', { n: 16 }), newItem('a762_fmj', { n: 11 }), newItem('bandage'), newItem('v_watch')],
      });
      const { bodyOf } = await import('/js/raid/frisk.js');
      G.profile.settings.lootList = true;          // the list; the figure with the bags: fallen.e2e.mjs
      const show = (grid, type = 'corpse') => {
        if (bodyOf(grid)) bodyOf(grid).searched = true;
        r.onInventoryChanged();
        r.openLoot({ type, grid, obj: { x: p.x, y: p.y, grid }, name: type === 'corpse' ? '見張りの遺体' : '地面' });
      };
      const list = items => items.map(({ it }) => [it.id, it.n, !!it.issued]);
      const { def } = await import('/js/game/itemutil.js');
      window.lootTest = { inv, g, show, makeGrid, autoPlace, newItem, list, r, def, remains };
      show(g);
    });
    await page.waitForSelector('.il-list .ii.fits');
    await page.evaluate(() => document.fonts.ready);
    const checkTiles = async () => page.evaluate(() => {
      const q = s => [...document.querySelectorAll('.inv-loot ' + s)].filter(el => el.getClientRects().length);
      const rect = e => e.getBoundingClientRect(), tiles = q('.ii'), pane = rect(document.querySelector('.il-scroll'));
      const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      const cut = (e, box) => rect(e).right > rect(box).right + 1 || rect(e).bottom > rect(box).bottom + 1;
      const type = e => window.lootTest.def(e._it).type;
      return { labels: q('.il-section').map(e => e.firstChild.textContent), cards: q('.il-c').map(type), rest: q('.il-t').map(type),
        bar: q('button').every(b => rect(b).left >= -1 && rect(b).right <= innerWidth + 1 && rect(b).top >= 0 &&
          rect(b).bottom <= innerHeight + 1 && rect(b).height >= 32 && b.scrollWidth <= b.clientWidth + 1),
        quantity: q('.il-ammo span')[0].textContent,
        match: tiles.filter(e => e.classList.contains('fits')).map(e => e._it.id),
        inside: tiles.every(e => rect(e).left >= pane.left - 1 && rect(e).right <= pane.right + 1 && rect(e).height >= 44 && rect(e).width >= 130),
        apart: tiles.every((a, i) => tiles.every((b, k) => k <= i || !over(rect(a), rect(b)))),
        read: q('.ii .il-n, .ii .il-l > *').filter(e => cut(e, e.closest('.ii')) || parseFloat(getComputedStyle(e).fontSize) < 11).map(e => e.textContent),
        whole: tiles.filter(e => !e.querySelector('.il-v')?.textContent).map(e => e._it.id),
        used: Math.max(...tiles.map(e => rect(e).right)) - Math.min(...tiles.map(e => rect(e).left)) >= (pane.right - pane.left) * 0.94 };
    });
    const state = await checkTiles();
    assert.deepEqual(state.match, ['a556_tr', 'a556_fmj', 'a9_fmj'], size);
    assert.equal(state.quantity, '76発');
    assert.deepEqual(state.labels, ['身につけていた物', '持っていた物']);
    assert.ok(state.cards.length >= 3 && ['weapon', 'weapon', 'rig'].every((t, i) => state.cards[i] === t) && !state.cards.includes('ammo'), size + ' ' + state.cards);
    assert.ok(state.bar && state.inside && state.apart && state.used, size + JSON.stringify(state));
    assert.deepEqual([state.read, state.whole], [[], []], size + ' cut, too small or without its worth');
    await shot('list');
    // What stands under a heading is what the heading says, and so many: for one worn piece to seven, with a second vest that was only in his bag.
    for (let n = 1; n <= 7; n++) {
      const body = await page.evaluate(async n => {
        const { show, newItem, remains } = window.lootTest, parts = [['primary', 'br_vulture'], ['secondary', 'smg_wasp'], ['armor', 'vest_plate'], ['helmet', 'helm_cap'], ['aux', 'aux_earmuff'], ['rig', 'rig_assault'], ['backpack', 'bp_raid']];
        const worn = parts.slice(0, n).map(([k, id]) => [k, newItem(id)]), spare = newItem('vest_soft'), last = window.lootTest.last;
        show(window.lootTest.last = remains({ ...Object.fromEntries(worn), carry: [spare, newItem('v_watch'), newItem('bandage')] }));
        await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const seen = l => [...document.querySelectorAll('.inv-loot ' + l)].filter(e => e.getClientRects().length), top = e => e.getBoundingClientRect().top;
        const heads = seen('.il-section').map(e => [e.firstChild.textContent, parseInt(e.lastChild.textContent, 10), top(e)]), tiles = seen('.ii');
        const list = document.querySelector('.il-list').getBoundingClientRect(), rows = tiles.map(e => e.getBoundingClientRect());
        return { heads: heads.map(([t, k]) => [t, k]), under: heads.map(([, , y], i) => tiles.filter(e => top(e) > y && top(e) < (heads[i + 1]?.[2] ?? Infinity)).map(e => worn.some(([, it]) => it === e._it))),
          tidy: last !== window.lootTest.last && rows.every((a, i) => a.right <= list.right + 1 && rows.every((b, k) => k <= i || a.right < b.left + 1 || b.right < a.left + 1 || a.bottom < b.top + 1 || b.bottom < a.top + 1)),
          guns: tiles.filter(e => e.querySelector('.gr')).map(e => [e._it.id, e.querySelector('.il-gr .gr b').textContent, e.querySelector('.il-gr .il-m')?.className ?? '']) };
      }, n);
      assert.deepEqual(body.heads.map(h => h[0]), ['身につけていた物', '持っていた物'], size);
      assert.deepEqual(body.under.map(l => l.length), body.heads.map(h => h[1]), size + ' ' + n + ' worn: the numbers beside the headings');
      assert.equal(body.heads[0][1], n, size);
      assert.ok(body.under[0].every(Boolean) && !body.under[1].some(Boolean) && body.tidy, size + ' ' + n + ' worn ' + JSON.stringify(body));
      assert.deepEqual(body.guns, [['br_vulture', 'A', 'il-m up'], ['smg_wasp', 'B', 'il-m dn']].slice(0, n), size + ': the letter, and beside it the arrow against the own A');
    }
    await page.evaluate(() => window.lootTest.show(window.lootTest.g));
    await page.waitForSelector('.il-list .ii.fits');
    await press('lootview');
    await page.waitForSelector('.inv-loot .ig:not(.il-list) .ii');
    assert.equal(await page.locator('.inv-loot .il-n:visible').count(), 0);
    await shot('grid');
    await press('lootview');
    assert.deepEqual((await checkTiles()).match, state.match);
    await press('takeammo');
    await page.waitForSelector('.il-ammo:disabled');
    await shot('taken');
    const taken = await page.evaluate(() => {
      const { inv, g, list } = window.lootTest;
      return { self: list([...inv.rig.g.items, ...inv.pockets.items, ...inv.backpack.g.items]), pouch: inv.pouch.items.length,
        rest: list(g.items).map(x => x[0]), next: [inv.primary.ld.n, inv.secondary.ld.n, g.items[0].it.ld.n] };
    });
    assert.deepEqual(taken.self, [['a556_tr', 57, false], ['a556_fmj', 3, true], ['a9_fmj', 16, false]]);
    assert.equal(taken.pouch, 0);
    assert.deepEqual(taken.next, [7, 5, 14]);
    assert.ok(taken.rest.includes('a762_fmj') && !taken.rest.includes('a556_tr') && taken.rest.includes('v_watch'));
    // The displayed selection also follows an equipment change and a
    // replacement of a stack by a different one with the same item count.
    await page.evaluate(() => {
      const { inv, newItem, r } = window.lootTest;
      inv.primary = newItem('br_vulture');
      r.onInventoryChanged();
    });
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '11発');
    await page.evaluate(() => {
      const { g, newItem } = window.lootTest;
      g.items.find(e => e.it.id === 'a762_fmj').it = newItem('a9_fmj', { n: 8 });
    });
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '8発');
    await page.evaluate(() => {
      const { inv, show, makeGrid, autoPlace, newItem } = window.lootTest;
      inv.rig = inv.backpack = null;
      inv.pockets = makeGrid(4, 1, 'pockets');
      autoPlace(inv.pockets, newItem('a9_fmj', { n: 58 }));
      for (let i = 0; i < 3; i++) autoPlace(inv.pockets, newItem('bandage'));
      const grid = makeGrid(8, 8);
      autoPlace(grid, newItem('a9_fmj', { n: 5 }));
      autoPlace(grid, newItem('a9_fmj', { n: 4, issued: true }));
      show(grid);
    });
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '9発');
    await press('takeammo');
    await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '7発');
    const partial = () => page.evaluate(() => {
      const { inv, r, list } = window.lootTest;
      return [inv.pockets.items[0].it.n, inv.pouch.items.length, list(r.looting.grid.items)];
    });
    const rest = [60, 0, [['a9_fmj', 3, false], ['a9_fmj', 4, true]]];
    assert.deepEqual(await partial(), rest);
    await press('takeammo');
    assert.deepEqual(await partial(), rest);
    if (!touch) {
      // Pull a row onto an empty pocket and back onto a bag in the list.
      await page.evaluate(() => {
        const { inv, show, makeGrid, autoPlace, newItem } = window.lootTest;
        inv.pockets.items.length = 0;
        const grid = makeGrid(8, 8);
        autoPlace(grid, newItem('a9_fmj', { n: 10 }));
        autoPlace(grid, newItem('bp_day'));
        show(grid);
      });
      await page.waitForFunction(() => document.querySelector('.il-ammo span')?.textContent === '10発');
      const from = page.locator('.il-list .ii.fits:visible'), to = page.locator('.igw-pockets .ig:visible');
      const drag = async (a, b, x) => {
        await a.scrollIntoViewIfNeeded();
        await b.scrollIntoViewIfNeeded();
        const s = await a.boundingBox(), t = await b.boundingBox();
        await page.mouse.move(s.x + 20, s.y + 19);
        await page.mouse.down();
        await page.mouse.move(t.x + x, t.y + 21, { steps: 12 });
        await page.mouse.up();
      };
      await drag(from, to, 22);
      await page.waitForSelector('.igw-pockets .ii:visible');
      await drag(page.locator('.igw-pockets .ii:visible'), page.locator('.il-list .ii:visible'), 110);
      assert.ok(await page.evaluate(() => {
        const { inv, r } = window.lootTest;
        return !inv.pockets.items.length && r.looting.grid.items[0].it.g?.items[0]?.it.n === 10;
      }));
    }
    // One press takes; the small i, or a long press, shows the card; where nothing is free the tile says so.
    await page.evaluate(() => {
      const { inv, show, makeGrid, autoPlace, newItem } = window.lootTest, ground = makeGrid(6, 4, 'ground');
      inv.pockets.items.length = 0; inv.pouch.items.length = 0;
      for (const it of [newItem('a9_fmj', { n: 4 }), newItem('v_watch'), newItem('bandage')]) autoPlace(ground, it);
      show(ground, 'ground');
    });
    await page.waitForFunction(() => document.querySelectorAll('.inv-loot .il-list .ii:not([hidden])').length === 3);
    const tile = id => page.evaluateHandle(id => [...document.querySelectorAll('.il-list .ii:not([hidden])')].find(e => e._it.id === id), id);
    const tap = async (id, part = '.il-tx') => {
      const at = await (await tile(id)).evaluate((e, part) => { const r = e.querySelector(part).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, part);
      if (touch) await page.touchscreen.tap(...at); else await page.mouse.click(...at);
    };
    const held = () => page.evaluate(() => [window.lootTest.inv.pockets.items.map(e => e.it.id), window.lootTest.r.looting.grid.items.map(e => e.it.id).sort()]);
    await tap('v_watch', '.il-i');
    await page.waitForFunction(() => document.querySelector('.icard')?.textContent.includes('古い腕時計'));
    assert.deepEqual((await held())[1], ['a9_fmj', 'bandage', 'v_watch'], 'the sign only shows it');
    await shot('card');
    if (!await page.evaluate(() => !!document.querySelector('.has-ins'))) { await page.keyboard.press('Escape'); await page.waitForSelector('.icard', { state: 'detached' }); }
    await tap('v_watch');
    await page.waitForFunction(() => window.lootTest.inv.pockets.items.length === 1);
    assert.deepEqual(await held(), [['v_watch'], ['a9_fmj', 'bandage']]);
    // its place stays empty for a moment: nothing else slides under the finger
    assert.equal(await page.locator('.il-gap:visible').count(), 1);
    await page.waitForFunction(() => !document.querySelector('.il-gap:not([hidden])'));
    await page.evaluate(() => {
      const { inv, autoPlace, newItem, r } = window.lootTest;
      for (const g of [inv.pockets, inv.pouch]) while (autoPlace(g, newItem('j_bolts')));
      r.onInventoryChanged();
    });
    await page.waitForSelector('.il-list .ii.full');
    await shot('full');
    assert.deepEqual(errors, []);
    console.log('PASS ' + size + ' ' + (touch ? 'touch' : 'mouse, drag and bag') + ', list/grid, compatibility, partial, pouch and ground');
  } catch (e) {
    console.error(size, errors);
    await shot('failure');
    throw e;
  } finally { await context.close(); }
}

let browser;
try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  for (const size of sizes) await visit(browser, size);
} finally {
  await browser?.close();
  server.kill();
}
