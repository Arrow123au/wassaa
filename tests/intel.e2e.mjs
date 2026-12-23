// The forecast on the phone: 出撃 says where the receiver stands, when the crate falls, which exits are open and what the weather
// will be; the button is tapped, and the raid that starts is that one. On all four maps, for a newcomer, after a raid that was
// broken off in a quiet moment or in danger, with a 通信室 built in between, and after a raid that could not start.
// Usage: node tests/intel.e2e.mjs [--port=8995]   (PASS/FAIL per check; exit 1 on failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = Number((process.argv.find((a) => a.startsWith('--port=')) || '--port=8995').split('=')[1]);
const ORIGIN = `http://localhost:${PORT}`;
let fails = 0;
const check = (ok, name, info = '') => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
process.on('uncaughtException', (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n')[0] : e)); process.exit(1); });
process.on('unhandledRejection', (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n')[0] : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const browser = await chromium.launch();
const page = await (await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
const booted = async () => { await page.waitForFunction(() => window.__fogBooted === true, null, { timeout: 15000 }); await page.waitForTimeout(500); };
await page.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
await booted();

/** What 出撃 says about the next raid, and what the save counts. */
const says = () => page.evaluate(() => {
  const rows = [...document.querySelectorAll('.dp-facts > div')].map((d) => d.textContent.replace(/\u00a0/g, ' '));
  const { profile: p } = window.__fog.G;
  return { map: document.querySelector('.dp-choice[aria-pressed="true"]').dataset.map, weather: rows.find((r) => r.startsWith('天候')) || '', room: rows.filter((r) => !r.startsWith('天候')).join(' '), raids: p.stats.raids, outs: p.flags.outs | 0, kit: JSON.stringify([p.credits, p.loadout]).replace(/"u":"\w*",?/g, '') };
});
/** 出撃する is tapped and every question answered with yes. What kind of raid is it? */
async function go() {
  await page.locator('.dp-go').tap();
  for (let i = 0; i < 40 && !(await page.evaluate(() => window.__fog.G.screen === 'raid')); i++) {
    const yes = page.locator('#modal.on .btn.primary');
    if (await yes.count()) await yes.first().tap().catch(() => {});
    await page.waitForTimeout(150);
  }
  return page.evaluate(() => {
    const { G } = window.__fog, r = G.raid, { radio } = r.signal, left = Math.ceil(r.timeLimit - r.supplyDropAt);
    const off = ({ rect: [x, y, w, h] }) => Math.hypot(Math.max(x - radio.tx, 0, radio.tx - x - w + 1), Math.max(y - radio.ty, 0, radio.ty - y - h + 1));
    return { seed: r.seed, map: r.map.id, weather: r.cond.label, zone: [...r.map.zones].sort((a, b) => off(a) - off(b))[0].name, inside: !!r.map.zoneAt(radio.tx, radio.ty),
      crate: Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0'), exits: r.extracts.filter((e) => e.kind === 'chance').map((e) => [e.name, e.open]) };
  });
}
const seeds = [];
/** Does the raid agree with everything the screen said, as far as the level of the 通信室 lets it speak? */
function compare(name, said, raid, lv) {
  const state = ([n, open]) => new RegExp(n + '[^、。]{0,2}' + (open ? '開放' : '閉鎖')).test(said.room);
  const ok = said.map === raid.map && said.weather.includes(raid.weather) && (lv < 2 || /確定/.test(said.weather)) && !seeds.includes(raid.seed) &&
    (lv < 1 ? !/受信機/.test(said.room) : new RegExp('受信機[は：]?' + raid.zone + (raid.inside ? '(?!の外れ)' : 'の外れ')).test(said.room)) && said.room.includes(raid.crate) === lv >= 2 && (lv < 3 || raid.exits.every(state));
  seeds.push(raid.seed);
  check(ok, name, JSON.stringify([said.weather, said.room, raid]));
}
async function home() {
  await page.evaluate(() => { const f = window.__fog; f.god(true); f.step(60 * 5, 1 / 60); f.extract(); });
  await page.waitForFunction(() => window.__fog.G.screen === 'result', null, { timeout: 10000 });
  await page.evaluate(() => window.__fog.App.show('hub'));
  await page.waitForSelector('.dp-go', { timeout: 5000 });
}
async function reload(danger) {
  if (danger) { await page.evaluate(() => { window.__fog.G.raid.player.hurtT = 0; }); await page.waitForTimeout(700); }
  await page.reload({ waitUntil: 'load' });
  await booted();
}

// a newcomer: his first raids, and one of them broken off
let said = await says();
compare('the first raid', said, await go(), 0);
await reload(false);
let now = await says();
check(now.raids === 0 && now.outs === 1 && now.kit === said.kit, 'broken off in a quiet moment: the raid does not count, the departure does', JSON.stringify({ ...now, kit: undefined }));
compare('the first raid once more', now, await go(), 0);
await home();
compare('the second raid', await says(), await go(), 0);
await home();

// somebody with a 通信室, on every map
await page.evaluate(() => { const { G, App } = window.__fog, p = G.profile; p.xp = 60000; p.level = 9; p.credits = 300000; p.stats.raids = 20; p.hideout.comms = 3; App.save(); });
await reload(false);
for (const [map, end] of [['refinery', 'quiet'], ['shipyard', 'danger'], ['cape', 'home'], ['port', 'home']]) {
  for (let i = 0; i < (end === 'home' ? 1 : 2); i++) {
    if ((await says()).map !== map) await page.locator(`.dp-choice[data-map="${map}"]`).tap();
    await page.waitForTimeout(150);
    compare(map + (i ? ' once more, after the raid was broken off ' + (end === 'danger' ? 'in danger' : 'in a quiet moment') : ''), await says(), await go(), 3);
    if (end === 'home' || i) await home(); else await reload(end === 'danger');
  }
}

// the 通信室 is built after the look at the forecast: the same raid, only more about it
await page.evaluate(() => { const { G, App } = window.__fog; G.profile.hideout.comms = 0; App.save(); window.__fog.Screens.refresh(); });
said = await says();
await page.evaluate(() => { const { G, App } = window.__fog; G.profile.hideout.comms = 2; App.save(); window.__fog.Screens.refresh(); });
now = await says();
check(!/受信機/.test(said.room) && said.weather.includes(now.weather.replace(/^天候|（.*/g, '')) && /確定/.test(now.weather), 'a new 通信室 names one of the two that were forecast', said.weather + ' / ' + now.weather);
compare('with the new 通信室', now, await go(), 2);
await home();

// the raid cannot start: the gear is there, the screen is up to date, the next try is another raid
said = await says();
await page.evaluate(() => { Object.defineProperty(window.__fog.G.params, 'seed', { configurable: true, get() { throw new Error('test: no raid'); } }); });
await page.locator('.dp-go').tap();
for (let i = 0; i < 20 && !(await page.evaluate(() => /レイドの準備に失敗した/.test(document.body.textContent))); i++) {
  const yes = page.locator('#modal.on .btn.primary');
  if (await yes.count()) await yes.first().tap().catch(() => {});
  await page.waitForTimeout(150);
}
await page.evaluate(() => { delete window.__fog.G.params.seed; });
now = await says();
const real = await page.evaluate(async () => { const { G } = window.__fog, f = (await import('./js/game/intel.js')).commsIntel(G.profile); return [G.screen, G.raid === null, G.profile.inRaid === null, f.forecast, document.querySelector('.dp-go').disabled]; });
check(now.raids === said.raids && now.outs === said.outs + 1 && now.kit === said.kit && now.weather === '天候' + real[3] && JSON.stringify(real.slice(0, 3)) === '["hub",true,true]' && !real[4], 'a raid that could not start: nothing is lost, the forecast is the one of the next try', JSON.stringify([said, now, real].map((x) => (x.kit ? { ...x, kit: undefined } : x))));
compare('the next try', now, await go(), 2);

check(!errors.length, 'no page errors', errors.join(' | '));
await browser.close();
server.kill();
console.log(fails ? `\nINTEL FAILED (${fails})` : '\nINTEL PASSED');
process.exit(fails ? 1 : 0);
