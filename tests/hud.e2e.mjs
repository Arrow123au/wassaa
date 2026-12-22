// Raid HUD: treatment, throwing, stoppages, warnings and the status block, with real taps on an emulated phone.
// node tests/hud.e2e.mjs [--port=8994]
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
const { chromium, devices } = createRequire(import.meta.url)('playwright');
const root = fileURLToPath(new URL('../', import.meta.url));
const port = Number(process.argv.find((v) => v.startsWith('--port='))?.split('=')[1] || 8994);
const server = spawn(process.execPath, ['tools/serve.mjs', String(port)], { cwd: root, stdio: ['ignore', 'pipe', 'inherit'] });
await once(server.stdout, 'data');
const b = await chromium.launch(); let bad = 0;
const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 667, height: 375 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
page.on('pageerror', (e) => { bad++; console.log('[pageerror]', e.stack); }); page.on('console', (m) => { if (m.type() === 'error') { bad++; console.log('[console]', m.text()); } });
await page.goto('http://localhost:' + port + '/index.html?dev=1&seed=73', { waitUntil: 'load' });
await page.waitForFunction(() => window.__fogBooted && window.__fog?.G.screen === 'title');
await page.evaluate(async () => { const F = window.__fog; F.reset(); const p = F.G.profile; p.flags.tutorial = false; p.settings.tips = false; p.settings.vol = 0; F.App.applySettings(); await F.App.startRaid({ skipChecks: true }); });
await page.waitForTimeout(600); await page.touchscreen.tap(333, 187); await page.waitForTimeout(500);
const ok = (n, v, x) => { if (!v) bad++; console.log(v ? 'PASS' : 'FAIL', n, v || x === undefined ? '' : JSON.stringify(x)); };
const st = await page.evaluate(() => { const r = document.querySelector('.hud-st').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
await page.touchscreen.tap(...st); await page.waitForTimeout(400);
ok('tap on the status opens the bags', await page.evaluate(async () => (await import('/js/ui/invui.js')).InvUI.isOpen()));
await page.evaluate(async () => { const { InvUI } = await import('/js/ui/invui.js'); InvUI.close(); const F = window.__fog, r = F.G.raid, p = r.player; r.closeLoot(); r.quiet = 1e9; for (const a of r.actors) if (a !== p) { a.x = 40; a.y = 40; }
  const { newItem } = await import('/js/game/itemutil.js'), inv = await import('/js/game/inventory.js'), { ITEMS } = await import('/js/data/items.js'); window.__give = (f, o) => { const d = Object.values(ITEMS).find(f), it = newItem(d.id, o); for (const g of p.carriedGrids()) if (inv.autoPlace(g, it)) { r.onInventoryChanged(); return it; } };
  __give((d) => d.type === 'med' && d.use.bl === 2); __give((d) => d.kind === 'frag'); __give((d) => d.kind === 'frag'); p.body.heavy.legL = 1; });
await page.waitForTimeout(500);
const btn = (k) => page.evaluate((k) => { const b = window.__fog.Input.getLayout().buttons[k], e = document.querySelector('.tc-btn-' + k); return { x: b.x, y: b.y, vis: b.visible, cap: e.querySelector('.tc-cap')?.textContent, badge: e.querySelector('.tc-badge')?.textContent, tone: e.dataset.tone || '' }; }, k);
const text = () => page.evaluate(() => [...document.querySelectorAll('#hud .ln-t')].map((e) => e.textContent));
let h = await btn('heal'); ok('treatment names the heavy bleeding', h.cap === '大出血' && h.tone === 'bad', h);
await page.touchscreen.tap(h.x, h.y); await page.waitForTimeout(300); ok('while it lasts it can be called off', (await btn('heal')).cap === '中止', await btn('heal'));
await page.waitForFunction(() => !window.__fog.G.raid.player.heal, null, { timeout: 15000 }); await page.waitForTimeout(400);
ok('it says what it did', (await text()).some((t) => t.includes('大出血を止めた')), await text());
let t = await btn('throw'); ok('throw button', t.vis && t.badge === '2', t);
await page.touchscreen.tap(t.x, t.y); await page.waitForTimeout(1300);
ok('thrown: one left', (await btn('throw')).badge === '1', await btn('throw')); 
await page.evaluate(() => { const p = window.__fog.G.raid.player; p.jams.add(p.activeWeapon()); }); await page.waitForTimeout(200);
let q = await btn('reload'); ok('jam: the button says 直す', q.cap === '直す' && q.tone === 'bad', q);
await page.touchscreen.tap(q.x, q.y); await page.waitForTimeout(3000); ok('cleared', (await btn('reload')).cap === 'リロード' && !(await page.evaluate(() => window.__fog.G.raid.player.jammed())), await btn('reload'));
// warnings: what the canvas shows is counted, not looked at
const dbg = () => page.evaluate(async () => (await import('/js/ui/hud.js')).HUD._dbg());
await page.evaluate(async () => {
  const r = window.__fog.G.raid, p = r.player, { ITEMS } = await import('/js/data/items.js'), d = Object.values(ITEMS).find((q) => q.kind === 'frag'), foe = r.actors.find((a) => a !== p && !a.dead);
  p.god = true; foe.x = p.x - 200; foe.y = p.y;
  r.thrown.push({ id: 9001, d, kind: 'frag', x: p.x - 40, y: p.y, sx: p.x - 40, sy: p.y, tx: p.x - 40, ty: p.y, t: 0.3, fly: 0.2, fuse: 3, by: foe, landed: true, z: 0 });
  r.clouds.push({ id: 9002, kind: 'fire', x: p.x + 20, y: p.y, r: 70, R: 70, t: 2, dur: 5, by: foe, dps: 0.0001, next: 99 });
  (await import('/js/core/events.js')).emit('radio', { a: foe, phase: 'start' });
});
await page.waitForTimeout(250);
let w = await dbg(); ok('a grenade close by, fire underfoot and a radio call are shown', w.danger.nades === 1 && w.danger.cloud === 'fire' && w.danger.radio, w.danger);
await page.waitForTimeout(6500);
w = await dbg(); ok('and gone when they are over', w.danger.nades === 0 && !w.danger.cloud && !w.danger.radio, w.danger);
// allocation and layout per frame
const cost = await page.evaluate(async () => { const { HUD } = await import('/js/ui/hud.js'), r = window.__fog.G.raid; let reads = 0; for (const k of ['offsetHeight', 'offsetWidth', 'clientWidth', 'scrollWidth']) { const P = k.startsWith('off') ? HTMLElement.prototype : Element.prototype, d = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { configurable: true, get() { reads++; return d.get.call(this); } }); }
  const t0 = performance.now(); for (let i = 0; i < 3000; i++) HUD.update(r, 0.016); return { ms: (performance.now() - t0) / 3000, reads }; });
ok('cost of a frame of the HUD', cost.ms < 1 && cost.reads < 20, cost);
await b.close(); server.kill(); process.exit(bad ? 1 : 0);
