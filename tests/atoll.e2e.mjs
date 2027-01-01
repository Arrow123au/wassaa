// A real draw, pickup and crossing on phone and desktop. Dev tools put the player in place and settle the fights;
// the original inventory, chart, danger cue, extraction countdown, results and reload are exercised in the browser.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { expedition } from '../tools/atollplay.mjs';
import { takePass } from '../js/game/atoll.js';
import { SHORE } from '../js/data/cat/shore.js';
import { dragLands, tools } from './screens.e2e.mjs';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find(v => v.startsWith('--port='))?.split('=')[1] || 8983);
const shots = process.argv.includes('--shots'), dir = root + '.shots/atoll/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

async function cross(width, height) {
  const tag = width + 'x' + height, touch = width < 1000;
  const context = await browser.newContext({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(12000);
  const ev = (f, a) => page.evaluate(f, a);
  const has = (f, a) => page.waitForFunction(f, a);
  const ready = () => has(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const press = target => {
    const el = typeof target === 'string' ? page.locator(target) : target;
    return touch ? el.tap() : el.click();
  };
  const shot = async name => {
    if (!shots) return;
    await ev(() => {
      document.querySelector('#fps')?.style.setProperty('display', 'none');
      return document.fonts.ready;
    });
    await page.waitForTimeout(220);
    await page.screenshot({ animations: 'disabled', path: dir + tag + '-' + name + '.png' });
  };
  const settled = () => page.waitForTimeout(450);              // a card that has just come takes no tap yet (js/ui/kitui.js), and a tap on the same spot within 0.4 s is the second half of a double tap (js/ui/dialog.js)
  const own = id => ev(async id => {
    const { ownedItems } = await import('./js/game/profile.js');
    return ownedItems(window.__fog.G.profile).filter(it => it.id === id).length;
  }, id);
  const collect = async id => {
    const cells = page.locator('#inv-overlay .ii');
    await has(id => [...document.querySelectorAll('#inv-overlay .ii')].some(el => el._it?.id === id), id);
    const at = await cells.evaluateAll((els, id) => els.findIndex(el => el._it?.id === id), id);
    const cell = cells.nth(at);
    if (id === 'relic_chain') {
      assert.ok(await cell.evaluate(e => e.matches('.r7') && getComputedStyle(e, '::after').backgroundImage.includes('conic-gradient')));
    }
    await press(cell.locator('.il-i')); await page.waitForSelector('.icard [data-a="c-quick"]');   // the sign on a tile opens the card, the tile itself takes
    assert.match(await page.locator('.icard').last().textContent(), id === 'key_atoll' ? /遠凪環礁/ : /秘宝級/);
    await shot(id);
    await press('.icard [data-a="c-quick"]');
    await has(id => !window.__fog.G.raid.looting.grid.items.some(e => e.it.id === id), id);
    await press('#inv-overlay .inv-x'); await has(() => !window.__fog.InvUI.isOpen());
    assert.equal(await own(id), 1);
  };
  const back = async () => {
    await ev(() => {
      const f = window.__fog, r = f.G.raid, e = r.extracts.find(x => x.kind === 'always' || x.kind === 'seals');
      r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; f.step(480);
    });
    await has(() => window.__fog.G.screen === 'result');
  };
  let stage = 'sealed';
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub&seed=301&fog=light&god');      // (a raid whose boxes hold a card on the port, and whose first chief has his treasure on the atoll)
    await ready();
    const prof = expedition(); takePass(prof); prof.flags.map = 'port';
    await ev(async p => {
      const f = window.__fog, { NEWS } = await import('./js/ui/news.js');
      p.flags.news = NEWS.id; p.settings.fullscreen = p.settings.tips = false; p.settings.lootList = true;
      f.G.profile = p;
      f.App.save(); f.App.applySettings(); f.App.show('hub', 'deploy');
    }, prof);
    await press('.dp-gate'); await page.waitForSelector('.dp-go.sealed');
    await shot('locked');
    const surveyFits = () => ev(async () => {
      await document.fonts.ready;
      const panel = document.querySelector('.at-survey'), label = panel.querySelector('.at-risk');
      const line = document.createRange();
      line.selectNodeContents(label);
      return line.getClientRects().length === 1 && [...panel.querySelectorAll('dt,dd')].every(el =>
        el.clientWidth > 0 && el.scrollWidth <= el.clientWidth + 1);
    });
    assert.ok(await surveyFits(), tag + ' keeps 最高難度 together beside the chart');
    assert.equal(await ev(() => window.__fog.App.startRaid({ skipChecks: true })), false);
    await press('.dp-go');
    await page.waitForSelector('#modal.on .card-top');
    assert.match(await page.locator('#modal').textContent(), /遠凪のカードキー[^]*持っていない[^]*箱/, 'the card itself says where it is found');
    await shot('where'); await settled(); await page.keyboard.press('Escape'); await has(() => !document.querySelector('#modal.on'));
    assert.deepEqual(await ev(() => [window.__fog.G.profile.stats.raids, !!window.__fog.G.raid]), [100, false]);
    const report = await ev(async () => {
      const f = window.__fog, { signalTitle } = await import('./js/ui/signals.js');
      const p = f.G.profile, lv = p.hideout.comms;
      p.hideout.comms = 3;
      f.App.show('hub', { tab: 'hideout', id: 'comms' });
      const facts = document.querySelector('.ho-card[data-mod="comms"] .dp-facts').textContent;
      f.App.show('hub', 'deploy');
      const forecast = document.querySelector('.at-brief .dp-facts').textContent;
      p.hideout.comms = lv;
      return [facts, forecast, signalTitle(p)];
    });
    for (const word of report) { assert.match(word, /信号なし/); assert.doesNotMatch(word, /付近で電波|MHz/); }
    assert.match(report[0], /投下なし.*中央潜水艇/);
    assert.match(report[1], /投下なし/);
    assert.ok(await surveyFits(), tag + ' leaves room for the radio forecast');
    const terms = await ev(async p => {
      const { serviceHTML } = await import('./js/ui/careui.js'), root = document.createElement('div');
      root.innerHTML = serviceHTML(p, 'minato');
      return [...root.querySelectorAll('.ins-r.r7 .ins-x')].map(el => el.textContent);
    }, expedition('relic'));
    assert.deepEqual(terms, Array(4).fill('秘宝級は対象外'));
    stage = 'real card from a locker';
    await press('.dp-choice[data-map="port"]');
    await ev(() => window.__fog.App.startRaid({ skipChecks: true }));
    await has(() => window.__fog.G.raid?.map.id === 'port');
    await ev(() => {
      const f = window.__fog, r = f.G.raid;
      r.actors = [r.player]; r.nextReinforce = Infinity;
      const c = r.containers.find(c => !c.lock && c.grid.items.some(e => e.it.id === 'key_atoll'));
      if (!c) throw Error('locker draw missing');
      [r.player.x, r.player.y] = r.map.nearestFree(c.x, c.y, 2);
      r.openContainer(c); f.step(800);
    });
    const locker = await ev(() => window.__fog.G.raid.looting.obj.id);
    if (width === 390) {
      stage = 'a key still in the locker when it moves out of reach';
      const touch = await context.newCDPSession(page);
      const point = await ev(() => {
        const cell = [...document.querySelectorAll('#inv-overlay .inv-loot .ii')].find(el => el._it?.id === 'key_atoll');
        cell.scrollIntoView({ block: 'center' });
        const b = cell.getBoundingClientRect();
        return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
      });
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
      await page.waitForSelector('.inv-ghost.on');
      await ev(() => window.__fog.G.raid.closeLoot());
      await has(() => !document.querySelector('.inv-ghost.on, #inv-overlay .looting'));
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await touch.detach();
      assert.equal(await own('key_atoll'), 0);
      assert.equal(await ev(id => {
        const r = window.__fog.G.raid, c = r.containers.find(c => c.id === id);
        r.openContainer(c);
        return c.grid.items.filter(e => e.it.id === 'key_atoll').length;
      }, locker), 1);
    }
    await collect('key_atoll');
    if (width === 390) {
      stage = 'carried key while the locker moves out of reach';
      // The crate above the bags disappears during a drag. Nothing should jump into the place of the pockets.
      await page.setViewportSize({ width: 744, height: 1133 });
      await ev(tools);
      await ev(async locker => {
        const f = window.__fog, r = f.G.raid, { passage } = await import('./js/game/atoll.js');
        const { removeItem, autoPlace } = await import('./js/game/inventory.js');
        const { grid, entry } = passage(f.G.profile), pockets = r.player.inv.pockets;
        if (grid !== pockets && !(removeItem(grid, entry.it) && autoPlace(pockets, entry.it))) throw Error('card to pockets');
        r.onInventoryChanged();
        r.openContainer(r.containers.find(c => c.id === locker));
        const ghost = document.querySelector('.inv-ghost'), onLift = new MutationObserver(() => {
          if (!ghost.classList.contains('on')) return;
          onLift.disconnect();
          r.closeLoot();
        });
        onLift.observe(ghost, { attributes: true, attributeFilter: ['class'] });
      }, locker);
      await has(() => document.querySelector('#inv-overlay .looting .igw-pockets .ii')?._it?.id === 'key_atoll');
      assert.equal(await dragLands(page, true), '');
      assert.equal(await ev(() => window.__fog.G.raid.looting), null);
      assert.equal(await own('key_atoll'), 1);
      await press('#inv-overlay .inv-x'); await has(() => !window.__fog.InvUI.isOpen());
      await page.setViewportSize({ width, height });
    }
    await back();
    await page.reload(); await ready();
    assert.equal(await own('key_atoll'), 1);
    stage = 'preview, cancel and confirm';
    await press('.dp-gate.pass');
    await shot('pass');
    await press('.at-reward >> nth=0');
    await page.waitForSelector('.card-top.r7');
    await shot('prize');
    await settled(); await press('#modal button[data-close] >> nth=0');
    await press('.at-brief .dp-mapimg');
    await page.waitForSelector('.bigmap .bm-bar b:not(:empty)');
    await shot('plan');
    await settled(); await press('button.bm-x');
    const choose = async () => {
      await press('.dp-go');
      await has(() => document.querySelector('#modal.on')?.textContent.includes('1枚使って出撃'));
    };
    await choose(); await press(page.getByText('やめる', { exact: true }).last());
    assert.equal(await own('key_atoll'), 1);
    assert.equal(await ev(() => !!window.__fog.G.raid), false);
    if (width === 390) {
      stage = 'a delayed cancellation never taps through to deploy';
      await choose();
      assert.ok(await ev(() => {
        const cancel = document.querySelector('#modal .dlg-row button'), go = document.querySelector('.dp-go');
        const options = { detail: 1, bubbles: true, cancelable: true, clientX: 124, clientY: 422 };
        const queued = new MouseEvent('click', options);
        // The first tap waited a second to reach the dialog. The next lands where it was just closed.
        Object.defineProperty(queued, 'timeStamp', { value: performance.now() - 1000 });
        cancel.dispatchEvent(queued);
        const again = new MouseEvent('click', options);
        go.dispatchEvent(again);
        return again.defaultPrevented && !document.querySelector('#modal.on');
      }));
      assert.equal(await own('key_atoll'), 1);
      assert.equal(await ev(() => !!window.__fog.G.raid), false);
    }
    stage = 'a crossing that is cut off before it stands costs nothing';
    const stored = () => ev(() => { const r = JSON.parse(localStorage.getItem('fogline.profile.v1')).inRaid; return r && [r.map, r.card?.id, r.spent?.id]; });
    await choose(); await press(page.getByText('1枚使って出撃', { exact: true }));
    await has(() => window.__fog.G.raid?.stations?.length === 4);
    assert.equal(await own('key_atoll'), 0);
    assert.deepEqual(await stored(), ['atoll', 'key_atoll', undefined], 'set aside, for whoever reads this save next');
    await page.reload(); await ready();
    await has(() => /カードキーも戻った/.test(document.querySelector('#toasts')?.textContent || document.body.textContent));
    assert.deepEqual([await own('key_atoll'), await stored()], [1, null]);
    stage = 'turned back before it stands';
    const kit = () => ev(() => { const { loadout: l, stats } = JSON.parse(localStorage.getItem('fogline.profile.v1')); return [l.primary.id, l.armor.id, l.backpack.g.items.length, stats.raids, stats.mia | 0]; }), had = await kit();
    await choose(); await press(page.getByText('1枚使って出撃', { exact: true }));
    await has(() => { const f = window.__fog; if (f.G.raid?.stations?.length !== 4) return false; f.pause(); return true; });
    await settled(); await press(page.getByText('レイドを放棄', { exact: true }));
    await has(() => /引き返しますか？まだ渡りきっていません。装備もカードキーも元のまま戻ります。/.test(document.querySelector('#modal').textContent.replace(/\s/g, ''))); await shot('early');
    await settled(); await press(page.getByText('引き返す', { exact: true }));
    await has(() => window.__fog.G.screen === 'hub' && !window.__fog.G.raid && /引き返した。装備もカードキーも元のまま/.test(document.querySelector('#toasts').textContent));
    assert.deepEqual([await own('key_atoll'), await stored(), await kit()], [1, null, had]);
    stage = 'confirmed crossing';
    await choose(); await press(page.getByText('1枚使って出撃', { exact: true }));
    await has(() => window.__fog.G.raid?.stations?.length === 4);
    await has(() => window.__fog.G.profile.inRaid?.spent);
    assert.deepEqual([await own('key_atoll'), await stored()], [0, ['atoll', undefined, 'key_atoll']]);
    stage = 'sealed extraction and guidance';
    assert.ok(await page.locator('.hud-intro .hi-sec.goal').isVisible(), 'the line can be seen'); assert.match(await page.locator('.hud-intro .hi-sec.goal').innerText(), /^頭目を4人倒し、中央潜水艇へ$/, 'the landing sheet says what it is about, on small screens as well');
    await shot('landing');
    await ev(() => {
      const f = window.__fog, r = f.G.raid;
      r.actors = [r.player, ...r.stations.map(s => s.chief)];
      f.extract();
    });
    await has(() => document.querySelector('.ht-guide.st-post'));
    assert.equal(await ev(() => window.__fog.G.raid.state), 'play');
    const before = await page.locator('.ht-name').textContent();
    await ev(() => window.__fog.HUD.nextGuide());
    await has(name => document.querySelector('.ht-name').textContent !== name, before);
    await ev(() => window.__fog.HUD.toggleMap(window.__fog.G.raid));
    await page.waitForSelector('.hm-row.st-post'); await shot('chart');
    assert.equal(await page.locator('.hm-row.st-post').count(), 4);
    const whole = () => ev(() => [...document.querySelectorAll('.hud-map .ml-n')].filter(e => e.clientWidth).every(e => e.clientWidth + 1 >= e.scrollWidth));
    assert.ok(await whole());
    if (width === 844) {
      await page.setViewportSize({ width: 568, height: 320 }); await page.waitForTimeout(400);
      assert.ok(await whole(), 'and the narrowest list has the whole name of the submarine'); await shot('chart-narrow');
      await page.setViewportSize({ width, height }); await page.waitForTimeout(400);
    }
    assert.doesNotMatch(await page.locator('.hm-scroll').innerText(), /鍵のかかった箱/);
    const read = () => ev(() => window.__fog.HUD._chart());
    const first = await read();
    assert.equal(first.names.filter(n => n.kind === 'post' && n.at).length, 4);
    assert.ok(first.names.some(n => n.kind === 'exit' && n.at));
    if (first.s < 1.25) assert.ok(first.names.length <= 10);
    let large = first;
    for (let step = 0; step < 4 && large.s < Math.max(first.s + .01, 1.25); step++) {
      await press('.hm-in');
      await has(s => window.__fog.HUD._chart()?.s > s, large.s);
      large = await read();
    }
    assert.ok(large.names.filter(n => n.kind === 'area' && n.at).length >= 24);
    await shot('detail');
    await ev(() => window.__fog.HUD.toggleMap(window.__fog.G.raid));
    stage = 'danger';
    await ev(async () => {
      const f = window.__fog, r = f.G.raid, s = r.stations[2], p = r.player;
      const { warning } = await import('./js/raid/atoll.js');
      p.x = s.chief.x; p.y = s.chief.y + 128; p.face = -Math.PI / 2;
      f.step(4); s.pulse = warning(s, p.x, p.y, false);
    });
    await page.waitForSelector('.ht-guide.st-danger');
    assert.match(await page.locator('.ht-lbl').textContent(), /斜めへ/); await shot('wire');
    // the bag and the chart are opened when the mark lies there already: they lie over that line, and say it too
    await ev(() => { const { stations: [,, s] } = window.__fog.G.raid; s.pulse.left = 60; window.__fog.InvUI.openRaid(window.__fog.G.raid); });
    await has(() => /交差放電・斜めへ/.test(document.querySelector('.inv-hit.on')?.textContent)); await shot('wire-bag');
    await ev(() => { window.__fog.InvUI.close(); window.__fog.HUD.toggleMap(window.__fog.G.raid); });
    await has(() => /交差放電・斜めへ/.test([...document.querySelectorAll('.hm-say')].find(e => e.offsetWidth)?.innerText.replace(/\s/g, ''))); await shot('wire-chart');
    assert.ok(await ev(() => { const a = document.querySelector('.hm-say').getBoundingClientRect(); return [...document.querySelectorAll('.hm-zoom button')].every(e => { const b = e.getBoundingClientRect(); return a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom; }); }), 'and no button lies on it');
    await ev(() => { const { raid } = window.__fog.G; window.__fog.HUD.toggleMap(raid); raid.stations[2].pulse = null; });
    stage = 'four fights and a prize';
    await ev(() => {
      const f = window.__fog, r = f.G.raid, a = r.stations[0].chief;
      for (const s of r.stations) r.kill(s.chief, r.player);
      r.player.x = a.x + 15; r.player.y = a.y;
      f.step(20); r.updateInteract();
      if (r.interactTarget?.obj !== a) throw Error('cannot search 錨打');
      r.interact();
    });
    assert.equal(await ev(() => [...document.querySelectorAll('.hud-feed > *, .hud-toasts > *, #toasts > *')].filter(e => /鳴線/.test(e.textContent)).length), 0, 'four at once: one line for all of them');
    await collect('relic_chain');
    await page.waitForSelector('.ht-guide.st-open');
    await back(); await page.waitForSelector('.rs-rare.r7');
    assert.match(await page.locator('.rs-rare.r7').first().textContent(), /秘宝級/);
    await has(() => {
      const val = document.querySelector('.rs-t.big [data-count]');
      return val && Number(val.textContent.replace(/\D/g, '')) === 860000 &&
        [...document.querySelectorAll('.rs-t [data-count]')].every(e => Number(e.textContent.replace(/\D/g, '')) === +e.dataset.count);
    });
    await shot('result');
    await page.reload(); await ready();
    assert.equal(await own('relic_chain'), 1); assert.equal(await own('key_atoll'), 0);
    stage = 'dex and interruption';
    await press('.hub-tab[data-tab="records"]'); await press('.rc-tabs [data-act="dex"]');
    await press('.dx-r.r7');
    // Both collections share one rarity. The crossing must still reveal exactly the chain.
    await has(() => document.querySelectorAll('.dx-c.r7').length === 34);
    const relics = page.locator('.dx-c.r7[data-id^="relic_"]');
    assert.equal(await relics.count(), 4);
    assert.deepEqual(await relics.evaluateAll(es => es.map(e => e.dataset.id).sort()),
      ['relic_chain', 'relic_glass', 'relic_well', 'relic_wire']);
    assert.equal(SHORE.length, 30);
    assert.deepEqual(await page.locator('.dx-c.r7.dark[data-id^="shore_"]').evaluateAll(es => es.map(e => e.dataset.id).sort()),
      SHORE.map(d => d.id).sort());
    assert.equal(await page.locator('.dx-c.r7:not(.dark)').count(), 1);
    assert.equal(await page.locator('.dx-c.r7:not(.dark)').getAttribute('data-id'), 'relic_chain');
    await shot('dex');
    await ev(() => {
      const f = window.__fog;
      f.give('key_atoll'); f.App.show('hub', 'deploy'); f.App.startRaid();
    });
    await press(page.getByText('1枚使って出撃', { exact: true }));
    await has(() => !!window.__fog.G.raid?.stations);
    if (width === 390) {
      stage = 'a second tab cannot repeat the crossing';
      const peer = await context.newPage();
      try {
        await peer.goto(page.url());
        await peer.waitForSelector('#modal .dlg-away', { timeout: 12000 });
        assert.deepEqual(await peer.evaluate(async () => {
          const { G, App } = window.__fog, { passCount } = await import('./js/game/atoll.js');
          return [G.profile.inRaid?.map, passCount(G.profile), await App.startRaid({ skipChecks: true }), !!G.raid];
        }), ['atoll', 0, false, false]);
        assert.equal(await ev(() => window.__fog.G.raid?.map.id), 'atoll');
      } finally { await peer.close(); }
    }
    stage = 'interrupted crossing';
    await has(() => window.__fog.G.profile.inRaid?.spent);
    await page.reload(); await ready();
    await has(() => /使ったカードキーは戻らない/.test(document.body.textContent));
    assert.equal(await own('key_atoll'), 0); assert.equal(await own('relic_chain'), 1);
    assert.deepEqual(errors, []);
    console.log('PASS ' + tag + ' • sealed crossing, locker, pickup, cancel, confirmation, 4 posts, cues, relic, extraction, dex, reload');
  } catch (e) {
    console.error('FAIL', tag, stage, errors);
    await shot('failed').catch(() => {});
    throw e;
  } finally { await context.close(); }
}

try {
  await new Promise((resolve, reject) => { server.stdout.once('data', resolve); server.once('error', reject); });
  browser = await chromium.launch();
  for (const [w, h] of [[844,390], [390,844], [1280,800], [320,568]]) await cross(w, h);
} finally { await browser?.close(); server.kill(); }
