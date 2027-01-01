// 霧札, 宝の地図, 封じ箱 and 日誌 as one plays them: lay a card, look at the charts, go out alone with both, dig up the chest and come home; open a casket
// (everything is saved before the first picture) and bind, swap and read sheets. At every size nothing runs out of its box and every button is large enough.
//   node tests/slips.e2e.mjs [--port=9183] [--shots]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = +(process.argv.find((s) => s.startsWith('--port='))?.slice(7) || 9183);
const shots = process.argv.includes('--shots'), dir = root + '.shots/slips/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
let browser;

/** What is wider than its box, or too small for a finger */
function look(sel) {
  const root = document.querySelector(sel), bad = [], say = (e) => e.className + ' ' + (e.textContent || '').slice(0, 24);
  if (!root) return ['no ' + sel];
  const z = +getComputedStyle(document.documentElement).getPropertyValue('--z') || 1;
  for (const e of [root, ...root.querySelectorAll('button, p, b, small, h3, h4, li, dl, article, time, .sl-up, .sl-dn')]) {
    if (!e.checkVisibility()) continue;
    const r = e.getBoundingClientRect();
    if (r.left < -1 || r.right > innerWidth + 1) bad.push('out: ' + say(e));
    if (e.clientWidth && e.scrollWidth > e.clientWidth + 1) bad.push('wide: ' + say(e));
    if (e.matches('button') && (r.width / z < 43.5 || r.height / z < 43.5)) bad.push('small: ' + say(e));
  }
  return bad;
}

async function trip(width, height, raid) {
  const touch = width < 1000, tag = width + 'x' + height, errors = [];
  const page = await browser.newPage({ ...(touch ? devices['iPhone 13'] : {}), viewport: { width, height }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(30000);
  const hit = async (s) => { const l = page.locator(s).first(); await l.scrollIntoViewIfNeeded(); await (touch ? l.tap() : l.click()); };
  const clean = async (sel, say) => { await page.waitForTimeout(330); const bad = await page.evaluate(look, sel); assert.deepEqual(bad, [], tag + ' ' + say); };      // after the sheet has settled
  const photo = async (n) => { if (shots) await page.screenshot({ path: dir + tag + '-' + n + '.png', animations: 'disabled' }); };
  const hub = () => page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'hub');
  const P = (f, a) => page.evaluate(f, a);
  const thing = async (id) => { await page.waitForFunction((id) => { const e = [...document.querySelectorAll('.hub-pane:not([hidden]) .ii')].find((e) => e._it?.id === id && e.checkVisibility()); if (!e) return false; e.id = 'the-thing'; return true; }, id); await hit('#the-thing'); await page.waitForSelector('.icard'); };
  try {
    await page.goto('http://localhost:' + port + '/?dev&scene=hub&god&fog=light&seed=1701'); await hub();
    await P(async () => {
      const F = window.__fog, p = F.G.profile, [inv, iu, news] = await Promise.all(['game/inventory', 'game/itemutil', 'ui/news'].map((f) => import('/js/' + f + '.js')));
      p.level = 10; p.stats.raids = 9; p.flags.tutorial = false; p.flags.map = 'port'; p.flags.news = news.NEWS.id; p.flags.trackSignal = false; p.settings.vol = 0; p.settings.tips = p.settings.fullscreen = false;
      for (const id of ['fc_wall2', 'fc_slack3', 'fc_slack3', 'tc_p03', 'tc_p20', 'tc_c12', 'dp_04', 'dp_04', 'dp_01', 'dp_02', 'ck_sea6']) if (!inv.autoPlace(p.stash, iu.newItem(id))) throw Error('no room for ' + id);
      p.slips.read = [1, 2, 3, ...Array.from({ length: 11 }, (_, i) => 10 + i)]; F.App.applySettings(); F.App.save(); F.App.show('hub', { tab: 'deploy' });
    });
    // ---- a card is laid, stays laid, and is not used up by that
    await page.waitForSelector('.dp-slip'); await clean('.dp-slip', 'the panel');
    await hit('.dp-slip [data-act="slips"]'); await page.waitForSelector('.sl-sheet'); await clean('.sl-sheet', 'the cards'); await photo('cards');
    assert.equal(await page.locator('.sl-opt').count(), 3, 'none, and two kinds');
    await hit('.sl-opt:nth-child(2)'); await page.waitForSelector('.sl-opt:nth-child(2)[aria-pressed="true"]'); await hit('.sl-opt.none'); await page.waitForSelector('.sl-opt.none[aria-pressed="true"]');
    assert.equal(await P(() => window.__fog.G.profile.slips.laid), '');
    await hit('.sl-opt:has-text("三の札")'); await hit('.sl-sheet [data-close]');
    await page.waitForSelector('.sl-row.on .sl-up'); assert.match(await page.locator('.dp-go').textContent(), /三の札/); await clean('.dp-slip', 'the panel with a card');
    await hit('.dp-slip [data-act="charts"]'); await page.waitForSelector('.sl-chart'); await clean('.sl-sheet', 'the charts'); await photo('charts');
    assert.equal(await page.locator('.sl-chart').count(), 2, 'only those of this district');
    assert.ok(await P(() => [...document.querySelectorAll('.sl-scrap img')].every((i) => i.complete && i.naturalWidth > 100)));
    await hit('.sl-sheet [data-close]');
    // ---- a casket: what it holds lies in the save before it is shown, and a page that is loaded again cannot roll again
    await hit('.hub-tab[data-tab="stash"]'); await thing('ck_sea6'); await hit('[data-a="c-casket"]'); await page.waitForSelector('.ck-ask'); await clean('.ck-sheet', 'the odds'); await photo('odds');
    assert.ok(await P(() => { const a = document.querySelector('.ck-ask'), n = a.querySelector('.sl-say:last-child').getBoundingClientRect(); return a.querySelector('.ck-odds').getBoundingClientRect().bottom <= n.top + 0.5 && n.bottom <= a.getBoundingClientRect().bottom + 1; }), tag + ' the line under the odds stands free');
    assert.equal(await page.locator('.ck-odds dt').count(), 4);
    const will = await P(async () => { const c = await import('/js/game/casket.js'); return c.contentOf(window.__fog.G.profile.stash.items.find((e) => e.it.id === 'ck_sea6').it).list; });
    await hit('[data-act="open"]'); await page.waitForSelector('.ck-open');
    const now = await P(() => JSON.stringify(window.__fog.G.profile.stash.items.map((e) => e.it.id)));
    assert.ok(!now.includes('ck_sea6') && will.every((r) => now.includes(r.id)), 'in the stash while the lid is still down');
    await page.waitForSelector('.ck-open.end'); await clean('.ck-sheet', 'what was in it'); await photo('open');
    assert.equal(await page.locator('.ck-list li.in').count(), will.length);
    await hit('.ck-sheet [data-close]');
    // ---- the diary
    await hit('.hub-tab[data-tab="records"]'); await hit('.rc-tabs [data-act="pages"]'); await page.waitForSelector('.dia-p'); await clean('.dia', 'the diary');
    assert.deepEqual(await P(() => [document.querySelectorAll('.dia-p').length, document.querySelectorAll('.dia-gap').length]), [14, 2]);
    await hit('[data-act="bind"]'); await page.waitForSelector('.dia-p[data-n="4"]');
    await hit('[data-act="swap"]'); await page.waitForSelector('.dia-p[data-n="5"]'); await clean('.dia', 'bound and swapped');
    assert.equal(await P(() => window.__fog.G.profile.slips.read.length), 16);
    await hit('[data-act="gift"]'); await page.waitForFunction(() => window.__fog.G.profile.slips.gifts === 1); await photo('diary');
    await page.reload(); await hub();
    const kept = await P(() => { const p = window.__fog.G.profile; return [p.slips.read.length, p.slips.opened, !!p.slips.laid, p.stash.items.some((e) => e.it.id === 'fc_wall3')]; });
    assert.deepEqual(kept, [16, 1, true, true]);
    if (raid) {
      // ---- out into the fog with both
      const n = await P(() => window.__fog.G.profile.stash.items.filter((e) => e.it.id === 'fc_slack3').length);
      await hit('.hub-tab[data-tab="deploy"]'); await hit('.dp-go'); await page.waitForFunction(() => window.__fog.G.raid?.card?.id === 'slack');
      await page.waitForSelector('.hud-intro .hi-card .sl-dn'); await photo('intro');
      assert.equal(await P(() => window.__fog.G.profile.stash.items.filter((e) => e.it.id === 'fc_slack3').length), n - 1, 'one of the two is used up');
      await P(() => { const f = window.__fog, r = f.G.raid; f.G.dev = false; f.App.applySettings(); f.god(); r.actors = [r.player]; r.nextReinforce = Infinity; });
      await page.waitForTimeout(600);
      if (touch) await page.touchscreen.tap(width / 2, height / 2); else await page.keyboard.press('Enter');
      await page.waitForFunction(() => document.querySelector('.hud-intro').hidden);
      await P(() => window.__fog.HUD.toggleMap(window.__fog.G.raid)); await page.waitForSelector('.hm-row.ink'); assert.equal(await page.locator('.hm-row.ink').count(), 2); await photo('map');
      assert.deepEqual(await P(() => [...document.querySelectorAll('.hm-side *')].filter((e) => e.checkVisibility() && e.getBoundingClientRect().width > innerWidth).length), 0);
      await P(() => window.__fog.HUD.toggleMap(window.__fog.G.raid)); await page.waitForSelector('.hm-row.ink', { state: 'hidden' });
      await P(() => { const r = window.__fog.G.raid, d = r.digs[0]; r.player.x = d.x + 10; r.player.y = d.y + 14; r.updateInteract(); });
      await page.waitForFunction(() => window.__fog.G.raid.interactTarget?.type === 'dig');
      if (touch) { await page.waitForFunction(() => document.querySelector('.tc-layer.is-show:not(.is-off) .tc-btn-interact')?.textContent.includes('掘る')); const at = await P(() => window.__fog.Input.getLayout().buttons.interact); await page.touchscreen.tap(at.x, at.y); } else await page.keyboard.press('f');
      await page.waitForFunction(() => window.__fog.G.raid.digging); await photo('dig');
      await page.waitForFunction(() => window.__fog.G.raid.digs[0].box?.grid.items.length > 0, null, { timeout: 60000 });
      assert.equal(await P(() => window.__fog.G.profile.stash.items.filter((e) => e.it.id.startsWith('tc_p')).length), 1, 'the chart is used up');
      await P(() => { const f = window.__fog, r = f.G.raid, ex = r.extracts.find((x) => x.kind === 'always'); r.player.x = ex.x + ex.w / 2; r.player.y = ex.y + ex.h / 2; f.step(900); });
      await page.waitForFunction(() => window.__fog.G.screen === 'result'); await page.waitForSelector('.rs-tasks:has-text("宝箱")'); assert.equal(await page.locator('.rs-tasks:has-text("霧札")').count(), 1); await photo('result');
    }
    assert.deepEqual(errors, []);
    console.log('PASS', tag, 'card, charts, casket, diary' + (raid ? ', raid with both, chest, result' : ''));
  } catch (e) { await photo('error'); console.error(tag, errors); throw e; } finally { await page.close(); }
}

try {
  await once(server.stdout, 'data');
  browser = await chromium.launch();
  await trip(844, 390, true);
  await trip(320, 568, false);
  await trip(568, 320, false);
  await trip(390, 844, true);
  await trip(1440, 900, true);
} finally { await browser?.close(); server.kill(); }
