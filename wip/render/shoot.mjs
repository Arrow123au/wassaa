// Render-agent test driver: node shoot.mjs --scene=spawn --dev=land [--params=fog=heavy] [--out=file.png] [--dpr=1]
//   [--port=8791] [--wait=2500] [--perf] [--throttle=4] [--quality=med] [--frames=240]
import { createRequire } from 'node:module';
const require = createRequire('/opt/node-tools/node_modules/');
const { chromium } = require('playwright');

const opt = Object.fromEntries(process.argv.slice(2).map((a) => { const i = a.indexOf('='); return i < 0 ? [a.replace(/^--/, ''), true] : [a.slice(2, i), a.slice(i + 1)]; }));
const port = Number(opt.port || 8791);
const DEV = {
  land: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true },
  port: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  small: { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true },
  desk: { viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false },
};
const dev = DEV[opt.dev || 'land'];
const dpr = Number(opt.dpr || 1);
const scene = opt.scene || 'spawn';
const params = 'dev=1&scene=raid&seed=' + (opt.seed || 7) + '&god' + (opt.params ? '&' + opt.params : '');
const url = `http://localhost:${port}/index.html?${params}`;
const out = opt.out || `/home/user/fogline/.shots/render-${scene}-${opt.dev || 'land'}.png`;

const browser = await chromium.launch({ args: ['--disable-gpu-vsync'] });
const ctx = await browser.newContext({ ...dev, deviceScaleFactor: dpr });
const page = await ctx.newPage();
await page.route('**/*', (r) => { const u = r.request().url(); if (u.startsWith('http://localhost') || u.startsWith('data:') || u.startsWith('blob:')) r.continue(); else r.abort(); });
const errs = [];
page.on('pageerror', (e) => { errs.push(e.message); console.log('[pageerror] ' + (e.stack || e.message)); });
page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !m.text().includes('AudioContext')) console.log('[console.' + m.type() + '] ' + m.text()); });
await page.goto(url, { waitUntil: 'load' });
await page.waitForFunction(() => window.__fog && window.__fog.G && window.__fog.G.raid, null, { timeout: 15000 });
if (opt.quality) await page.evaluate((q) => { const s = window.__fog.G.profile.settings; s.quality = q; window.__fog.Render.setQuality(q); }, opt.quality);

// in-page helpers
await page.evaluate(() => {
  const F = window.__fog;
  window.__rt = {
    raid: () => F.G.raid,
    /** nearest tile (spiral) to (cx,cy) whose char matches re and that is walkable */
    find(re, cx, cy, maxR = 40, needWalk = true) {
      const m = F.G.raid.map; const rx = new RegExp(re);
      for (let r = 0; r <= maxR; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const x = cx + dx, y = cy + dy; const ch = m.charAt(x, y);
        if (ch && rx.test(ch) && (!needWalk || m.walkable(x, y))) return [x, y];
      }
      return null;
    },
    tp(tx, ty, face) {
      const r = F.G.raid, p = r.player; p.x = tx * 32 + 16; p.y = ty * 32 + 16; p.vx = p.vy = 0;
      if (face != null) p.face = p.aim = face;
      F.Render.begin(r); // camera snap
    },
    /** move the nearest living AI to a point at distance d in direction ang from the player */
    bringEnemy(ang, d, faction) {
      const r = F.G.raid, p = r.player;
      let best = null, bd = Infinity;
      for (const a of r.actors) { if (a === p || a.dead || (faction && a.faction !== faction)) continue; const dd = (a.x - p.x) ** 2 + (a.y - p.y) ** 2; if (dd < bd) { bd = dd; best = a; } }
      if (!best) return null;
      const q = r.map.nearestFree(p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d, 3) || [p.x + Math.cos(ang) * d, p.y + Math.sin(ang) * d];
      best.x = q[0]; best.y = q[1]; best.face = best.aim = Math.atan2(p.y - best.y, p.x - best.x);
      return best.id;
    },
    stats: () => ({ ...F.Render.stats, cam: { ...F.G.raid.cam }, t: F.G.raid.t }),
  };
});

const sleep = (ms) => page.waitForTimeout(ms);
const ev = (fn, arg) => page.evaluate(fn, arg);
let cdp = null;
async function touch(type, pts) {
  if (!cdp) cdp = await ctx.newCDPSession(page);
  await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1 })) });
}

const W = dev.viewport.width, H = dev.viewport.height;
await sleep(Number(opt.wait || 1800));

const scenes = {
  async spawn() { /* as loaded */ },
  async indoor() {
    await ev(() => { const t = __rt.find('_', 52, 47, 20); __rt.tp(t[0], t[1], 0.3); return t; });
    await sleep(900);
  },
  async vault() {
    await ev(() => { const m = __rt.raid().map; let d = null; for (let y = 0; y < m.h && !d; y++) for (let x = 0; x < m.w; x++) if (m.charAt(x, y) === 'D') { d = [x, y]; break; }
      const t = __rt.find('[_=+.]', d[0], d[1] + 2, 6); __rt.tp(t[0], t[1], Math.atan2(d[1] - t[1], d[0] - t[0])); return [d, t]; });
    await sleep(900);
  },
  async water() {
    await ev(() => { const t = __rt.find('[.,:"]', 60, 80, 20); __rt.tp(t[0], t[1], Math.PI / 2); return t; });
    await sleep(900);
  },
  async combat() {
    await ev(() => { const r = __rt.raid(); const t = __rt.find('[.,:"]', 70, 72, 12); __rt.tp(t[0], t[1], 0); __rt.bringEnemy(-0.2, 230); __rt.bringEnemy(0.35, 300); });
    await sleep(400);
    // player fires, enemies fire back
    await ev(() => { const r = __rt.raid(); const p = r.player; p.aim = p.face = -0.2; let n = 0; const iv = setInterval(() => { p.fireCd = 0; p.tryFire(r); for (const a of r.actors) if (a !== p && !a.dead && a.seenByPlayer) { a.fireCd = 0; a.tryFire(r); } if (++n > 14) clearInterval(iv); }, 70); });
    await sleep(Number(opt.shotAt || 520));
  },
  async laser() {
    // touch aim stick on the right side, partial deflection (aim, no fire) then full (fire)
    const x0 = W - 150, y0 = H - 110;
    await touch('touchStart', [[x0, y0]]);
    await sleep(80);
    await touch('touchMove', [[x0 + 8, y0 - 18]]);
    await sleep(500);
    if (opt.fire) { await touch('touchMove', [[x0 + 30, y0 - 40]]); await sleep(300); }
  },
  async mouse() {
    await page.mouse.move(W * 0.72, H * 0.38);
    await sleep(200);
    await page.mouse.move(W * 0.74, H * 0.36);
    await sleep(600);
    if (opt.fire) { await page.mouse.down(); await sleep(250); }
  },
  async tide() { await sleep(4000); },
  async marks() {
    await ev(() => { const r = __rt.raid(); const t = __rt.find('[.,:"]', 70, 72, 12); __rt.tp(t[0], t[1], 0); __rt.bringEnemy(-0.25, 200); __rt.bringEnemy(0.3, 260);
      let k = 0; for (const a of r.actors) { if (a.kind === 'player' || a.dead || !a.brain) continue; if (((a.x - r.player.x) ** 2 + (a.y - r.player.y) ** 2) < 400 * 400) { a.brain.state = k++ % 2 ? 'combat' : 'suspicious'; a.alert = 0.55; a.hurtT = 0.02; } } });
    await sleep(350);
  },
};
if (opt.eval) await page.evaluate(opt.eval);
if (scenes[scene]) await scenes[scene]();
if (opt.eval2) { const r = await page.evaluate(opt.eval2); if (r !== undefined) console.log('[eval2] ' + JSON.stringify(r)); }

if (opt.perf) {
  const cdp2 = await ctx.newCDPSession(page);
  if (opt.throttle) await cdp2.send('Emulation.setCPUThrottlingRate', { rate: Number(opt.throttle) });
  const frames = Number(opt.frames || 240);
  const res = await page.evaluate(async ([frames, noadapt, fire]) => {
    const R = window.__fog.Render;
    if (noadapt) R.debug.adapt = false;
    let iv = 0;
    if (fire) {
      const r = window.__fog.G.raid, p = r.player;
      iv = setInterval(() => { p.fireCd = 0; p.tryFire(r); for (const a of r.actors) if (a !== p && !a.dead && a.seenByPlayer) { a.fireCd = 0; a.tryFire(r); } }, 110);
    }
    const orig = R.draw;
    const ms = [];
    R.draw = function (raid, dt) { const t0 = performance.now(); orig.call(this, raid, dt); ms.push(performance.now() - t0); };
    const t0 = performance.now();
    await new Promise((res) => { const chk = () => (ms.length >= frames ? res() : requestAnimationFrame(chk)); chk(); });
    const wall = performance.now() - t0;
    R.draw = orig;
    if (iv) clearInterval(iv);
    R.debug.adapt = true;
    ms.sort((a, b) => a - b);
    const avg = ms.reduce((s, v) => s + v, 0) / ms.length;
    return { frames: ms.length, avg: +avg.toFixed(2), p50: +ms[ms.length >> 1].toFixed(2), p90: +ms[Math.floor(ms.length * 0.9)].toFixed(2), max: +ms[ms.length - 1].toFixed(2), fps: +(ms.length / wall * 1000).toFixed(1), stats: { ...R.stats } };
  }, [frames, !!opt.noadapt, !!opt.perffire]);
  console.log('[perf] ' + JSON.stringify(res));
  if (opt.throttle) await cdp2.send('Emulation.setCPUThrottlingRate', { rate: 1 });
}

console.log('[stats] ' + JSON.stringify(await ev(() => __rt.stats())));
if (!opt.noshot) { await page.screenshot({ path: out }); console.log('saved ' + out); }
await browser.close();
process.exit(errs.length ? 2 : 0);
