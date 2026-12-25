// Four independent saves. Only the platform room is replaced. The calls, consent, live hit, return and reload pass through the game.
// node tests/squad.e2e.mjs [--shots] [--port=8984]
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { expedition } from '../tools/atollplay.mjs';
import { takePass } from '../js/game/atoll.js';
import { inBrowser } from './fakeroom.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find(v => v.startsWith('--port='))?.split('=')[1] || 8984);
const shots = process.argv.includes('--shots'), dir = root + '.shots/squad/';
if (shots) mkdirSync(dir, { recursive: true });
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
const init = inBrowser({ latency: 60, jitter: 15 }) + `(() => {
  const c = new BroadcastChannel('fakeroom');
  c.onmessage = e => window.__wire(e.data);
  window.__hear = s => c.postMessage(s);
})();`;
let browser, stage;
const pages = [], errors = [];
const act = a => '.coop [data-act="' + a + '"]';
const shot = async (p, name) => {
  if (!shots) return;
  await p.evaluate(() => {
    document.querySelector('#fps')?.style.setProperty('display', 'none');
    return document.fonts.ready;
  });
  await p.waitForTimeout(200);
  await p.screenshot({ animations: 'disabled', path: dir + name + '.png' });
};
const confirm = (p, text) => p.getByText(text, { exact: true }).last().click();
const own = p => p.evaluate(async () => {
  const { passCount } = await import('./js/game/atoll.js');
  const save = JSON.parse(localStorage.getItem('fogline.profile.v1'));
  return [passCount(save), save.stats.raids, save.inRaid?.map || ''];
});
const together = f => Promise.all(pages.map(f));
const waitAll = f => together(p => p.waitForFunction(f));

async function open([width, height], i) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: i !== 2 });
  const p = await ctx.newPage();
  p.setDefaultTimeout(25000);
  await ctx.exposeBinding('__wire', (src, m) => {
    for (const q of pages) if (q && q !== p && !q.isClosed()) q.evaluate(s => window.__hear?.(s), m).catch(() => {});
  });
  await ctx.addInitScript({ content: init });
  p.on('pageerror', e => errors.push([i, e.message]));
  p.on('console', m => { if (m.type() === 'error') errors.push([i, m.text()]); });
  await p.goto('http://localhost:' + port + '/?dev&scene=hub');
  await p.waitForFunction(() => window.__fogBooted && window.__fog.G.screen === 'hub');
  const prof = expedition();
  if (i > 1) takePass(prof);
  Object.assign(prof.flags, { shop: 1234 + i, map: 'port', callsign: ['沖', '月', '風', '雲'][i] });
  await p.evaluate(async data => {
    const f = window.__fog, { NEWS } = await import('./js/ui/news.js');
    data.flags.news = NEWS.id; data.settings.fullscreen = data.settings.tips = false; data.settings.vol = 0;
    f.G.profile = data; f.App.save(); f.App.applySettings(); f.App.show('hub', 'deploy');
  }, prof);
  await p.click('.dp-coop');
  await p.waitForSelector(act('make') + ':enabled');
  pages[i] = p;
  return p;
}

try {
  await new Promise((resolve, reject) => { server.stdout.once('data', resolve); server.once('error', reject); });
  browser = await chromium.launch();
  stage = 'room';
  const [a, b, c, d] = await Promise.all([[844,390], [390,844], [1280,800], [320,568]].map(open));
  await a.waitForTimeout(450);
  await a.tap(act('make')); await a.waitForSelector('.co-places');
  for (const p of [b, c, d]) {
    await p.click('.co-entry');
    await p.waitForSelector('.co-places');
  }
  await waitAll(() => document.querySelectorAll('.co-places li:not(.none)').length === 4);
  await b.tap(act('ready'));
  await a.waitForSelector('.co-places .ready');
  await a.tap('.co-crossing');
  await waitAll(() => document.querySelector('.co-to')?.innerText.includes('実戦') && !document.querySelector('.co-places .ready'));
  await shot(b, 'guest'); await shot(a, 'maker');
  assert.ok(!(await a.isEnabled(act('go'))));
  console.log('PASS 4人の部屋で行き先を変更。試し歩きでの「準備よし」は無効');
  stage = 'consent';
  await b.tap(act('ready')); await b.waitForSelector('.dlg-msg'); await shot(b, 'consent');
  await confirm(b, 'やめる');
  await b.waitForSelector(act('ready')); await b.waitForTimeout(400);
  assert.equal(await b.locator('.co-places .ready').count(), 0);
  await Promise.all([b,c,d].map(async p => {
    await p.click(act('ready')); await p.waitForSelector('.dlg-msg');
    await confirm(p, '実戦の準備よし');
  }));
  await a.waitForSelector(act('go') + ':enabled');
  await a.tap(act('go')); await a.waitForSelector('.dlg-msg');
  await shot(a, 'ticket'); await confirm(a, 'やめる');
  await a.waitForSelector(act('go') + ':enabled');
  assert.deepEqual(await together(own), [[1,100,''], [1,100,''], [0,100,''], [0,100,'']]);
  await a.waitForTimeout(450); await a.tap(act('go')); await confirm(a, '1枚使って出撃');
  stage = 'live raid';
  await waitAll(() => window.__fog.G.raid?.stations?.length === 4 && window.__fog.co?.others.every(o => o.m.state));
  const worlds = await together(p => p.evaluate(() => {
    const { G, co } = window.__fog, r = G.raid;
    return [r.seed, r.seat, r.trial, r.player.god, r.party.length, r.profile === G.profile, r.stations[0].chief.maxHp, co.link.seat.host];
  }));
  assert.equal(new Set(worlds.map(w => w[0])).size, 1);
  assert.deepEqual(worlds.map(w => w[1]).sort(), [0,1,2,3]);
  assert.equal(worlds[0][1], 0);
  for (const w of worlds) assert.ok(!w[2] && !w[3] && w[4] === 4 && w[5] && w[6] > 5000 && w[7] === 0, JSON.stringify(worlds));
  assert.deepEqual(await together(own), [[0,101,'atoll'], [1,101,'atoll'], [0,101,'atoll'], [0,101,'atoll']]);
  console.log('PASS 取消時は全員消費なし。実戦開始時にまとめ役の1枚だけ消費。出撃中のセーブ4件');
  await waitAll(() => window.__fog.G.raid.t > .65);
  await together(async (p, i) => {
    const { width, height } = p.viewportSize();
    if (i === 2) await p.keyboard.press('Shift');
    else await p.touchscreen.tap(width / 2, height / 2);
  });
  await waitAll(() => !window.__fog.HUD._dbg().introOn);
  await shot(a, 'squad'); await shot(d, 'compact');
  stage = 'hit from guest';
  // Stage a line of four below the eastern antenna. Leave the men in place during the check.
  await together((p, i) => p.evaluate(i => {
    const r = window.__fog.G.raid, s = r.stations[2], q = r.player;
    q.god = true;
    [q.x, q.y] = r.map.nearestFree(s.chief.x + (i - 1.5) * 39, s.chief.y + 140, 3);
    q.face = q.aim = -Math.PI / 2;
    window.__was = s.chief.maxHp;
  }, i));
  await waitAll(() => window.__fog.G.raid.party.every(p => p.x > 8192));
  await c.evaluate(() => {
    const r = window.__fog.G.raid, q = r.player;
    let n = 0;
    const fire = setInterval(() => {
      const a = r.stations[2].chief;
      if (a.dead || r.stats.hits > 2 || ++n > 90) { clearInterval(fire); return; }
      q.face = q.aim = Math.atan2(a.y - q.y, a.x - q.x); q.tryFire(r);
    }, 100);
  });
  await c.waitForFunction(() => window.__fog.G.raid.stats.dmgDealt > 0);
  await waitAll(() => window.__fog.G.raid.stations[2].chief.hp < window.__was);
  await shot(c, 'fight'); await shot(a, 'fight-wide'); await shot(b, 'fight-phone');
  console.log('PASS 東の施設で仲間が実弾を発射。4画面とも鳴線のHPが減り、撃った席に命中が届く');
  stage = 'home';
  await a.evaluate(() => {
    const r = window.__fog.G.raid;
    for (const s of r.stations) r.kill(s.chief, r.player);
  });
  await waitAll(() => window.__fog.G.raid.extracts[0].open);
  await d.evaluate(() => window.__fog.G.raid.end('mia'));
  await d.waitForFunction(() => window.__fog.G.screen === 'result');
  await Promise.all([a, b, c].map(p => p.evaluate(() => {
    const f = window.__fog, r = f.G.raid, e = r.extracts[0];
    r.player.x = e.x + e.w / 2; r.player.y = e.y + e.h / 2; f.step(490);
  })));
  await waitAll(() => window.__fog.G.screen === 'result');
  assert.deepEqual(await together(p => p.evaluate(() => window.__fog.G.lastResult.result.state)), ['extracted','extracted','extracted','mia']);
  await together(p => p.reload());
  await waitAll(() => window.__fogBooted && window.__fog.G.screen === 'hub');
  assert.deepEqual(await together(own), [[0,101,''], [1,101,''], [0,101,''], [0,101,'']]);
  assert.deepEqual(await together(p => p.evaluate(() => !!window.__fog.G.profile.loadout.primary)), [true,true,true,false]);
  assert.deepEqual(errors, []);
  console.log('PASS 4人撃破で開通。3人は帰還、離脱した1人だけ装備喪失。再読込後も4件の結果とカード枚数を維持');
} catch (e) {
  console.error('FAIL', stage, errors.slice(0, 4));
  for (const [i,p] of pages.entries()) if (p) {
    console.error(i, await p.evaluate(() => [window.__fog?.G.screen, document.querySelector('#modal')?.innerText?.slice(0, 230)]).catch(() => ''));
    await shot(p, 'failed-' + i).catch(() => {});
  }
  throw e;
} finally { await browser?.close(); server.kill(); }
