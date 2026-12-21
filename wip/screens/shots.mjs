// Screens agent QA: screenshots of title / hub tabs / result at several viewports.
// usage: node shots.mjs <scenario> [viewportKeys...]
import pw from '/opt/node-tools/node_modules/playwright/index.js';
const { chromium, devices } = pw;

const BASE = 'http://localhost:8794/index.html';
const OUT = '/home/user/fogline/.shots/screens-';
const VP = {
  land: { viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: devices['iPhone 13'].userAgent },
  pwland: { ...devices['iPhone 13 landscape'], deviceScaleFactor: 1 },
  port: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: devices['iPhone 13'].userAgent },
  small: { viewport: { width: 360, height: 640 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, userAgent: devices['Pixel 5'].userAgent },
  desk: { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 },
};
const args = process.argv.slice(2);
const scenario = args[0] || 'title';
const keys = args.slice(1).length ? args.slice(1) : ['land', 'port', 'small', 'desk'];

async function run(key) {
  const browser = await chromium.launch();
  const ctx = await browser.newContext(VP[key]);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', (e) => errs.push('[pageerror] ' + (e.stack || e.message)));
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/AudioContext/.test(m.text())) errs.push('[' + m.type() + '] ' + m.text()); });
  const params = scenario === 'title' ? '?dev=1' : '?dev=1&scene=hub';
  await page.goto(BASE + params, { waitUntil: 'load' });
  await page.waitForTimeout(1200);
  const shot = async (name) => { await page.screenshot({ path: OUT + name + '-' + key + '.png' }); console.log('saved ' + OUT + name + '-' + key + '.png'); };
  const tab = async (id) => { await page.click('.hub-tab[data-tab="' + id + '"]'); await page.waitForTimeout(350); };
  if (scenario === 'title') { await page.waitForTimeout(2400); await shot('title'); }
  else if (scenario === 'tabs') {
    for (const id of ['deploy', 'stash', 'trade', 'tasks', 'records', 'settings']) { await tab(id); await shot('tab-' + id); }
  } else if (scenario.startsWith('tab:')) {
    await tab(scenario.slice(4)); await shot('tab-' + scenario.slice(4));
  } else if (scenario === 'sell') {
    await page.evaluate(() => { const f = window.__fog; f.give('v_goldbar', 1); f.give('j_bolts', 3); f.give('j_wires', 2); f.give('v_drive', 1); f.give('bp_day', 1); });
    await tab('trade'); await page.click('[data-act="mode"][data-v="sell"]'); await page.waitForTimeout(300); await shot('sell');
  } else if (scenario === 'result-ok' || scenario === 'result-kia' || scenario === 'result-tide') {
    await page.evaluate(async (sc) => {
      const f = window.__fog;
      f.give('v_goldbar', 1);
      await f.App.startRaid({ skipChecks: true });
      const r = f.G.raid;
      if (sc === 'result-ok') {
        for (const id of ['v_watch', 'v_drive', 'j_bolts', 'a9_fmj', 'v_cat', 'medkit']) f.give(id, id === 'a9_fmj' ? 20 : 1);
        r.stats.kills.stray = 3; r.stats.kills.warden = 1; r.stats.shots = 64; r.stats.hits = 22; r.stats.dmgDealt = 512; r.stats.dmgTaken = 87; r.t = 402;
        f.extract();
      } else if (sc === 'result-kia') { r.stats.kills.stray = 1; r.stats.shots = 20; r.stats.hits = 5; r.t = 188; f.die(); }
      else { r.t = 600; r.timeLeft = 0; r.tideKilled = true; r.player.god = false; r.kill(r.player, null); }
      for (let i = 0; i < 200; i++) f.step(1);
    }, scenario);
    await page.waitForTimeout(2600);
    await shot(scenario);
  } else if (scenario === 'settings-modal') {
    await page.evaluate(() => { window.__fog.Screens.openSettings(); });
    await page.waitForTimeout(300); await shot('settings-modal');
  }
  if (errs.length) console.log(key + ' errors:\n' + errs.slice(0, 12).join('\n'));
  await browser.close();
}
for (const k of keys) await run(k);
