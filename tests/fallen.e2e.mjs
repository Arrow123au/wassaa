// node tests/fallen.e2e.mjs [--port=9327] [--size=390x844] [--shots]
// A fallen enemy as he was: the slots of a figure, his bags with their cells. Bags are searched one after the other, a tap on a lid sends the
// hands there first, a tap on a thing takes it, a bag comes with its load, the list is one press away and stays chosen. And a box: cells at first.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const arg = (k, d) => process.argv.find(a => a.startsWith('--' + k + '='))?.split('=')[1] ?? d;
const sizes = arg('size', '320x568,568x320,390x844,844x390,820x390,820x1180,1440x900').split(',');
const port = Number(arg('port', 9327)), shots = process.argv.includes('--shots');
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
if (shots) mkdirSync(root + '.shots/fallen', { recursive: true });

async function visit(browser, size) {
  const [width, height] = size.split('x').map(Number), touch = width < 1100, errors = [];
  const context = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(40000);
  page.on('pageerror', e => errors.push(String(e)));
  const shot = async tag => { if (shots) await page.screenshot({ path: root + '.shots/fallen/' + size + '-' + tag + '.png', animations: 'disabled' }); };
  const tap = async sel => { const q = page.locator(sel).first(); await q.scrollIntoViewIfNeeded(); if (touch) await q.tap(); else await q.click(); };
  const tapIt = async id => {
    const h = await page.evaluateHandle(id => [...document.querySelectorAll('.inv-loot .ii:not([hidden])')].find(e => e._it?.id === id), id);
    await h.evaluate(e => e.scrollIntoView({ block: 'nearest' }));
    const at = await h.evaluate(e => { const r = e.getBoundingClientRect(); return [r.left + r.width * 0.4, r.top + r.height * 0.6]; });
    if (touch) await page.touchscreen.tap(...at); else await page.mouse.click(...at);
  };
  try {
    await page.goto('http://127.0.0.1:' + port + '/?dev=1&god&seed=28');
    await page.waitForFunction(() => window.__fogBooted && window.__fog);
    await page.evaluate(async () => {
      const f = window.__fog;
      f.reset();
      const p = f.G.profile;
      p.flags.tutorial = false; p.settings.vol = 0; p.settings.opening = true;
      f.App.show('hub', 'deploy');
      await document.fonts.ready;
    });
    await page.waitForSelector('.dp-choices');
    await page.evaluate(() => window.__fog.App.startRaid({ skipChecks: true }));
    await page.waitForFunction(() => window.__fog.G.raid?.state === 'play');
    await page.evaluate(async () => {
      const { G, god } = window.__fog;
      god(true);
      const { newItem, itemSize } = await import('/js/game/itemutil.js');
      const { makeGrid, autoPlace } = await import('/js/game/inventory.js');
      const { emptyLoadout, fixBagKind } = await import('/js/game/profile.js');
      const { remains } = await import('/js/raid/remains.js');
      const { bodyOf, spotOf } = await import('/js/raid/frisk.js');
      const r = G.raid, p = r.player, inv = p.inv = emptyLoadout();
      r.actors = [p]; r.spawnAI = () => null;
      inv.primary = newItem('ar_kestrel', { ld: { a: 'a556_fmj', n: 7 } }); inv.helmet = newItem('helm_combat');
      inv.rig = newItem('rig_chest'); fixBagKind('rig', inv.rig);
      const rig = newItem('rig_chest'), backpack = newItem('bp_day'), pockets = makeGrid(4, 1, 'pockets');
      fixBagKind('rig', rig); fixBagKind('backpack', backpack);
      for (const it of [newItem('bandage'), newItem('v_watch')]) autoPlace(pockets, it);
      for (const it of [newItem('a556_tr', { n: 40 }), newItem('medkit')]) autoPlace(rig.g, it);
      for (const it of [newItem('v_ring'), newItem('pistol_hound'), newItem('v_docs')]) autoPlace(backpack.g, it);
      const grid = remains({ primary: newItem('br_vulture'), secondary: newItem('pistol_hound'), helmet: newItem('helm_combat'), armor: newItem('vest_plate'), aux: null, rig, backpack, pockets });
      window.T = { G, r, p, inv, grid, body: bodyOf(grid), spotOf, itemSize, newItem, makeGrid, autoPlace };
      window.T.next = (goods) => {          // another one: nothing on him but his bags
        const rig = newItem('rig_chest'), backpack = newItem('bp_day'), pockets = makeGrid(4, 1, 'pockets');
        fixBagKind('rig', rig); fixBagKind('backpack', backpack);
        autoPlace(pockets, newItem('bandage')); for (const id of goods) autoPlace(backpack.g, newItem(id));
        const g = remains({ primary: null, secondary: null, helmet: newItem('helm_combat'), armor: null, aux: null, rig, backpack, pockets });
        Object.assign(window.T, { grid: g, body: bodyOf(g) });
        r.openLoot({ type: 'corpse', grid: g, obj: { x: p.x, y: p.y, loot: g }, name: 'ウォーデンの遺体' });
      };
      r.updateLooting = () => {};          // the clock of the search is turned by hand here
      r.onInventoryChanged();
      r.openLoot({ type: 'corpse', grid, obj: { x: p.x, y: p.y, loot: grid }, name: 'ウォーデンの遺体' });
    });
    await page.waitForSelector('.fa .fa-lid.cur');
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const look = () => page.evaluate(() => {
      const q = s => [...document.querySelectorAll('.inv-loot ' + s)].filter(e => e.getClientRects().length), rect = e => e.getBoundingClientRect();
      const pane = rect(document.querySelector('.il-scroll')), things = q('.ii'), all = [...things, ...q('.iq'), ...q('.fa-lid')];
      const over = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
      return { worn: q('.fa-w').map(e => e._it.id), rest: q('.ii:not(.fa-w)').map(e => e._it.id), lids: q('.fa-lid').map(e => e.dataset.k), shut: q('.iq').length, cur: q('.iq.cur, .fa-lid.cur').length,
        empty: q('.fa-slot:not(.full) img').length, heads: q('.fa-h, .fa-p').map(e => e.textContent),
        inside: all.every(e => rect(e).left >= pane.left - 1 && rect(e).right <= pane.right + 1), apart: all.every((a, i) => all.every((b, k) => k <= i || !over(rect(a), rect(b)))),
        finger: q('.fa-lid, .fa-w').every(e => rect(e).width >= 39 && rect(e).height >= 24),
        cut: [...q('.fa-n'), ...q('.fa-c'), ...q('.fa-h b'), ...q('.fa-h span'), ...q('.fa-p b'), ...q('.fa-lid span')].filter(e => { const b = rect(e.closest('.ii, .fa-h, .fa-p, .fa-lid')), a = rect(e); return a.right > b.right + 1 || a.bottom > b.bottom + 2 || parseFloat(getComputedStyle(e).fontSize) < 11; }).map(e => e.textContent),
        named: (e => e.scrollWidth <= e.clientWidth + 1)(document.querySelector('.il-name')),
        bar: q('.il-btns button').every(b => rect(b).right <= innerWidth + 1 && b.scrollWidth <= b.clientWidth + 1) };
    });
    const sound = (s, tag) => assert.ok(s.inside && s.apart && s.finger && s.bar && s.named && !s.cut.length, size + ' ' + tag + ' ' + JSON.stringify(s));
    let s = await look();
    sound(s, 'at first');
    assert.deepEqual(new Set(s.worn), new Set(['br_vulture', 'pistol_hound', 'helm_combat', 'vest_plate', 'rig_chest', 'bp_day']));
    assert.deepEqual([s.rest, s.lids, s.shut, s.cur, s.empty], [[], ['pockets', 'rig', 'backpack'], 0, 1, 1]);
    await shot('shut');
    // everything is sent to its cells by the clock of the raid; a tap on a lid changes the order
    const steps = n => page.evaluate(async n => { const { frisk } = await import('/js/raid/frisk.js'); for (let i = 0; i < n; i++) frisk(T.r, T.body, { x: T.p.x, y: T.p.y }, 9); }, n);
    if (touch) await tap('.fa-lid[data-k="backpack"]');
    else {                                 // the lids are painted anew while the button is down
      const at = await page.evaluate(() => { const b = document.querySelector('.fa-lid[data-k="backpack"]').getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; });
      await page.mouse.move(...at); await page.mouse.down();
      await page.evaluate(() => { for (const e of document.querySelectorAll('.fa-lid')) e.replaceWith(e.cloneNode(true)); });
      await page.mouse.up();
    }
    await page.waitForFunction(() => document.querySelector('.fa-lid.cur')?.dataset.k === 'backpack');
    await steps(2);
    await page.waitForFunction(() => document.querySelectorAll('.inv-loot .ii:not(.fa-w)').length === 1);
    s = await look();
    sound(s, 'half');
    assert.deepEqual([s.lids, s.cur], [['pockets', 'rig'], 1]);
    assert.ok(s.shut >= 2);
    await shot('half');
    // only what is known is there to be taken
    const value = () => page.evaluate(() => [document.querySelector('.il-ammo').disabled, T.grid.items.length]);
    assert.equal((await value())[0], true, 'nobody knows of his rounds yet');
    await steps(60);
    await page.waitForFunction(() => T.body.searched && !document.querySelector('.inv-loot .iq:not([hidden]), .fa-lid'));
    s = await look();
    sound(s, 'all');
    assert.ok(!s.lids.length && !s.cur && s.rest.length === await page.evaluate(() => T.body.orig.size));
    assert.ok(await page.evaluate(() => {        // every thing stands in the cell where he had it
      const g = [...document.querySelectorAll('.fa-g')], rect = e => e.getBoundingClientRect(), keys = T.body.bags.filter(b => b.key !== 'loose').map(b => b.key);
      return [...document.querySelectorAll('.fa .ii:not(.fa-w)')].every(e => { const at = T.spotOf(T.body, e._it), b = rect(g[keys.indexOf(at.bag)]), c = (b.width - 2) / T.body.bags.find(q => q.key === at.bag).w, r = rect(e); return Math.abs(r.left - b.left - 2 - at.x * c) < 2 && Math.abs(r.top - b.top - 2 - at.y * c) < 2; });
    }), size + ': cells');
    await shot('open');
    // one tap takes; a gun goes onto the free shoulder; the slot shows its outline again
    await tapIt('pistol_hound');
    await page.waitForFunction(() => T.inv.secondary?.id === 'pistol_hound');
    await tapIt('v_watch');
    await page.waitForFunction(() => [...T.inv.pockets.items, ...T.inv.rig.g.items].some(e => e.it.id === 'v_watch'));
    // his bag comes with its load, for nothing is on the player's back
    const load = await page.evaluate(() => T.grid.items.filter(e => T.body.spots.get(e.it)?.bag === 'backpack').length);
    await tapIt('bp_day');
    await page.waitForFunction(n => T.inv.backpack?.g.items.length === n, load);
    assert.ok(load >= 3 && await page.evaluate(() => !T.grid.items.some(e => T.body.spots.get(e.it)?.bag === 'backpack')));
    sound(await look(), 'without his bag');
    // what the player puts there lies beside the bags, and can be taken back
    await page.evaluate(() => { const it = T.newItem('j_bolts'); T.autoPlace(T.grid, it); });
    await page.waitForFunction(() => [...document.querySelectorAll('.fa .ii:not(.fa-w)')].some(e => e._it?.id === 'j_bolts'));
    s = await look();
    sound(s, 'with mine');
    assert.ok(s.heads.some(t => t.startsWith('そのほか')), s.heads.join());
    await tapIt('j_bolts');
    await page.waitForFunction(() => !T.grid.items.some(e => e.it.id === 'j_bolts') && ![...document.querySelectorAll('.fa-h')].some(e => e.textContent.startsWith('そのほか')));
    // the list is one press away, and is still chosen the next time
    await tap('.inv-loot [data-a="lootview"]');
    await page.waitForSelector('.il-list .ii');
    assert.equal(await page.evaluate(() => T.G.profile.settings.lootList), true);
    await tap('.inv-loot [data-a="lootview"]');
    await page.waitForSelector('.fa .fa-slot');
    await tap('.inv-loot [data-a="takeall"]');
    await page.waitForTimeout(150);
    await shot('left');
    sound(await look(), 'after すべて取る');
    // from one body to the next: nothing of the first stays on the screen
    const shutNow = () => page.evaluate(() => [...document.querySelectorAll('.inv-loot .iq')].filter(e => e.getClientRects().length).length);
    const quiet = async tag => assert.ok(!errors.length && !await page.evaluate(() => document.body.innerText.includes('uncaught')), size + ' ' + tag + ' ' + errors);
    await page.evaluate(() => { T.inv.backpack = null; T.r.onInventoryChanged(); T.next(['v_ring', 'pistol_hound', 'v_docs']); });
    await tap('.fa-lid[data-k="backpack"]');
    await steps(2);
    await page.waitForFunction(() => document.querySelectorAll('.inv-loot .iq:not([hidden])').length === 2);
    await page.evaluate(() => T.next(['v_ring', 'pistol_hound', 'v_docs']));
    await page.waitForFunction(() => document.querySelectorAll('.fa-lid').length === 3);
    assert.equal(await shutNow(), 0, size + ': the cells of the one before');
    // his last bag goes onto the back while the hands are in it: what nobody had seen yet comes along, and the search is over
    await steps(5);
    await page.waitForFunction(() => document.querySelectorAll('.inv-loot .iq:not([hidden])').length === 2 && !document.querySelector('.fa-lid'));
    if (!touch) {      // a mouse holds it in the middle and lets go in the middle
      const mid = (e) => { const b = e.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; };
      const from = await page.evaluate(`(${mid})([...document.querySelectorAll('.fa-w')].find(e => e._it.id === 'bp_day'))`), to = await page.evaluate(`(${mid})([...document.querySelectorAll('.inv-slots > *')].find(e => e._slot === 'backpack'))`);
      await page.mouse.move(...from); await page.mouse.down(); await page.mouse.move(from[0] + 12, from[1] + 9); await page.mouse.move(...to, { steps: 6 }); await page.waitForTimeout(120); await page.mouse.up();
    } else await tapIt('bp_day');
    await page.waitForFunction(() => T.inv.backpack?.g.items.length === 3 && !document.querySelector('.inv-loot .iq:not([hidden])'));
    await quiet('his last bag');
    await steps(1);
    assert.match(await page.evaluate(() => document.querySelector('.il-st').textContent), /^\d+点$/);
    // the list knows when the search is over, though the last bag holds nothing
    await page.evaluate(() => { T.inv.backpack = null; T.r.onInventoryChanged(); });
    await tap('.inv-loot [data-a="lootview"]');
    await page.evaluate(() => T.next([]));
    await steps(9);
    await page.waitForFunction(() => T.body.searched && /^\d+点$/.test(document.querySelector('.il-st').textContent) && !document.querySelector('.il-prog').getClientRects().length);
    await tap('.inv-loot [data-a="lootview"]');
    await quiet('the list');
    // a box: its cells, every thing shut at first
    await page.evaluate(() => {
      const g = T.makeGrid(5, 3); for (const it of [T.newItem('v_ring'), T.newItem('medkit'), T.newItem('j_bolts')]) T.autoPlace(g, it);
      const box = { kind: 'crate', tier: 1, tx: 1, ty: 1, x: T.p.x, y: T.p.y, grid: g, name: '木箱', seen: new Set(), orig: new Set(g.items.map(e => e.it.u)), revealed: 0, total: 3, searched: false, searchT: 0, opened: true };
      T.r.openLoot({ type: 'container', obj: box, grid: g, name: '木箱' }); T.box = box;
    });
    await page.waitForFunction(() => document.querySelectorAll('.inv-loot .ig:not(.il-list):not(.fa) .iq:not([hidden])').length === 3);
    await page.evaluate(() => T.box.seen.add(T.box.grid.items[0].it.u));
    await page.waitForFunction(() => document.querySelectorAll('.inv-loot .iq:not([hidden])').length === 2 && document.querySelectorAll('.inv-loot .ii:not([hidden])').length === 1);
    await page.evaluate(() => { for (const e of T.box.grid.items) T.box.seen.add(e.it.u); T.box.searched = true; });
    await page.waitForFunction(() => !document.querySelector('.inv-loot .iq:not([hidden])') && /\d/.test(document.querySelector('.il-dear').textContent));
    await shot('box');
    const bar = await page.evaluate(() => [...document.querySelectorAll('.il-btns button')].filter(b => b.getClientRects().length).map(b => { const r = b.getBoundingClientRect(), c = [...b.children].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()); return [b.textContent, r.right <= innerWidth + 1 && r.width >= 36 && c.every(q => q.left >= r.left + 1 && q.right <= r.right - 1) && b.scrollWidth <= b.clientWidth + 1]; }));
    assert.ok(bar.length === 5 && bar.every(b => b[1]), size + ' ' + JSON.stringify(bar));
    assert.deepEqual(errors, []);
    console.log('PASS ' + size + ' figure, lids, cells, load of a bag, list, box');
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
