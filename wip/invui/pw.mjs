// Playwright driver for invui checks. node pw.mjs <scenario> <device> <out.png>
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium, devices } = require('playwright');
const [scenario = 'raid', dev = 'land', out = '/home/user/fogline/.shots/invui-test.png'] = process.argv.slice(2);
const DEV = {
  land: { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 },
  l844: { ...devices['iPhone 13 landscape'], viewport: { width: 844, height: 390 }, deviceScaleFactor: 1 },
  port: { ...devices['iPhone 13'], deviceScaleFactor: 1 },
  small: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: devices['Pixel 5'].userAgent },
  desk: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
};
const base = 'http://localhost:8793/index.html?dev=1';
const browser = await chromium.launch();
const ctx = await browser.newContext(DEV[dev]);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message); console.log('[pageerror]', e.stack || e.message); });
page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/AudioContext/.test(m.text())) console.log('[console.' + m.type() + ']', m.text()); });
const url = scenario.startsWith('hub') ? base + '&scene=hub' : base + '&scene=raid&seed=7&god';
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fog && (window.__fog.G.raid || window.__fog.G.screen === 'hub'), null, { timeout: 15000 });
await page.waitForTimeout(800);
const S = {
  async raid() {
    await page.evaluate(() => {
      const f = window.__fog; const r = f.G.raid;
      f.give('a556_fmj', 50); f.give('v_watch'); f.give('rig_chest');
      f.InvUI.openRaid(r);
    });
  },
  async corpse() {
    await page.evaluate(async () => {
      const f = window.__fog; const r = f.G.raid;
      const inv = await import('./js/game/inventory.js');
      const iu = await import('./js/game/itemutil.js');
      const g = inv.makeGrid(8, 6, 'loot');
      for (const [id, o] of [['ar_kestrel', { ld: { a: 'a556_fmj', n: 12 } }], ['vest_plate', { d: 30 }], ['a556_ap', { n: 30 }], ['v_goldbar', {}], ['bandage', {}], ['medkit', { q: 2 }], ['j_bolts', {}], ['v_cat', {}], ['helm_combat', { d: 22 }], ['bp_day', {}]]) inv.autoPlace(g, iu.newItem(id, o));
      r.looting = { type: 'corpse', obj: { x: r.player.x, y: r.player.y }, grid: g, name: 'ウォーデンの遺体' };
      f.InvUI.openRaid(r);
    });
  },
  async container() {
    await page.evaluate(() => {
      const f = window.__fog; const r = f.G.raid;
      const c = r.containers.filter((x) => x.grid.items.length >= 4).sort((a, b) => Math.hypot(a.x - r.player.x, a.y - r.player.y) - Math.hypot(b.x - r.player.x, b.y - r.player.y))[0];
      r.player.x = c.x; r.player.y = c.y + 28;
      r.interactTarget = { type: 'container', obj: c, label: c.name };
      r.interact();
    });
    await page.waitForTimeout(1800);
  },
  async hub() {
    await page.evaluate(() => {
      const f = window.__fog;
      for (const [id, n] of [['ar_kestrel', 1], ['a556_fmj', 120], ['vest_plate', 1], ['medkit', 2], ['v_goldbar', 1], ['v_cat', 1], ['bp_day', 1], ['rig_assault', 1], ['j_fuel', 1], ['v_whisky', 2], ['key_vault', 1]]) f.give(id, n);
      let el = document.getElementById('invtest');
      if (!el) { el = document.createElement('div'); el.id = 'invtest'; el.style.cssText = 'position:absolute;left:0;right:0;top:64px;bottom:0;overflow:auto;background:#0e1514'; document.getElementById('scr-hub').appendChild(el); }
      f.InvUI.mountHub(el, { onChange: () => {} });
    });
  },
};
await (S[scenario.replace(/^hub.*/, 'hub')] || S.raid)();
await page.waitForTimeout(500);
if (process.env.EVAL) { const r = await page.evaluate(process.env.EVAL); if (r !== undefined) console.log('[eval]', JSON.stringify(r)); await page.waitForTimeout(400); }
await page.screenshot({ path: out });
console.log('saved', out, errs.length ? 'ERRORS ' + errs.length : 'no page errors');
await browser.close();
