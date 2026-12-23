// End-to-end test for js/core/input.js (input agent) on tools/inputtest.html.
// Real multi-touch via CDP Input.dispatchTouchEvent on an emulated 844x390 phone, portrait 390x844 layout,
// desktop keyboard + mouse, a made-up controller, and layout sweeps (sizes x scales x handedness).
// Pre-installed Playwright Chromium; never runs `playwright install`.
// Usage: node tests/input.e2e.mjs [--port=8778] [--shots] [--keep]   (prints PASS/FAIL per check; exit 1 on failure)
//   --shots  also writes .shots/input-landscape.png, input-portrait.png, input-active.png (+ extras)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch (e) { pw = await import('playwright'); }
const { chromium } = pw;

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => {
  const i = a.indexOf('=');
  return i < 0 ? [a.slice(2), true] : [a.slice(2, i), a.slice(i + 1)];
}));
const PORT = Number(opt.port || 8778);
const BASE = `http://localhost:${PORT}/tools/inputtest.html`;
const SHOTS = path.join(ROOT, '.shots');
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';

// ------------------------------------------------------------------ result bookkeeping
let fails = 0, passes = 0;
function check(name, ok, detail) {
  if (ok) passes++; else fails++;
  console.log((ok ? 'PASS ' : 'FAIL ') + name + (detail !== undefined && detail !== '' ? '  [' + detail + ']' : ''));
  return !!ok;
}
const near = (a, b, eps = 0.06) => Math.abs(a - b) <= eps;
const r2 = (v) => Math.round(v * 100) / 100;

// ------------------------------------------------------------------ server
async function up(url) { try { const r = await fetch(url); return r.ok; } catch (e) { return false; } }
let server = null;
if (!(await up(BASE))) {
  server = spawn(process.execPath, [path.join(ROOT, 'tools/serve.mjs'), String(PORT)], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 50 && !(await up(BASE)); i++) await new Promise((r) => setTimeout(r, 100));
}
const browser = await chromium.launch();
const pageErrors = [];

async function open(ctxOpts, query = '') {
  const ctx = await browser.newContext({ deviceScaleFactor: 1, ...ctxOpts });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => pageErrors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') pageErrors.push('console: ' + m.text()); });
  await page.goto(BASE + query, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__tt && window.__tt.ready);
  await frames(page, 3);
  return { ctx, page };
}
function frames(page, n = 2) {
  return page.evaluate((k) => new Promise((res) => { let i = 0; const f = () => (++i >= k ? res() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
}
const st = (page) => page.evaluate(() => JSON.parse(JSON.stringify(__tt.Input.state)));
const tt = (page, expr) => page.evaluate(expr);

/** CDP multi-touch: touchStart adds points, touchMove moves, touchEnd([p]) lifts p, touchEnd([]) lifts all. */
function touchpad(cdp) {
  const pts = new Map();
  const list = () => [...pts.values()].map((p) => ({ x: p.x, y: p.y, id: p.id, radiusX: 2, radiusY: 2, force: 1 }));
  const send = (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
  return {
    async down(id, x, y) { pts.set(id, { id, x, y }); await send('touchStart', list()); },
    async move(id, x, y) { const p = pts.get(id); p.x = x; p.y = y; await send('touchMove', list()); },
    async glide(id, x, y, steps = 5) {
      const p = pts.get(id), x0 = p.x, y0 = p.y;
      for (let i = 1; i <= steps; i++) { p.x = x0 + (x - x0) * i / steps; p.y = y0 + (y - y0) * i / steps; await send('touchMove', list()); }
    },
    async up(id) { const p = pts.get(id); pts.delete(id); await send('touchEnd', [{ x: p.x, y: p.y, id: p.id }]); },
    async upAll() { pts.clear(); await send('touchEnd', []); },
    async cancel() { pts.clear(); await send('touchCancel', []); },
  };
}

/** Layout sanity: visible buttons on-screen, pairwise apart, hints on-screen, clear of the HUD regions (landscape). */
async function layoutProblems(page, hudRegions) {
  return page.evaluate((hudRegions) => {
    const L = __tt.Input.getLayout();
    const W = L.w, H = L.h, out = [];
    const B = Object.entries(L.buttons).filter(([, b]) => b.visible);
    for (const [k, b] of B) {
      if (b.x - b.r < -0.5 || b.y - b.r < -0.5 || b.x + b.r > W + 0.5 || b.y + b.r > H + 0.5) out.push(k + ' off-screen');
      if (b.hitR * 2 < 44) out.push(k + ' hit < 44');
    }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const [ka, a] = B[i], [kb, b] = B[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < a.r + b.r + 4) out.push(ka + '/' + kb + ' overlap (gap ' + (d - a.r - b.r).toFixed(1) + ')');
    }
    for (const k of ['move', 'aim']) {
      const h = L.hints[k];
      if (h.x - h.r < 0 || h.y - h.r < 0 || h.x + h.r > W || h.y + h.r > H) out.push(k + ' hint off-screen');
    }
    if (hudRegions) {
      const pz = L.buttons.pause;
      let regs;
      if (!L.portrait) {
        regs = [['top-centre', W / 2 - 150, 0, 300, 70], ['top-left', pz.x + pz.r + 8, 0, 230, 80], ['bottom-centre', W / 2 - 140, H - 64, 280, 64]];
      } else {
        // portrait adaptation (see tools/inputtest.js reserved()): status block between the corner buttons,
        // timer/compass strip under them (checked at default-ish scales), weapon strip at the bottom
        const inv = L.buttons.inventory, mp = L.buttons.map;
        const x0 = pz.x + pz.r + 8, xr = Math.min(inv.x - inv.r, mp.x - mp.r) - 8;
        const top2 = Math.max(80, inv.y + inv.r, mp.y + mp.r) + 8, tw = Math.min(300, W - 20);
        if (xr - x0 < 200) out.push('portrait status band only ' + (xr - x0).toFixed(0) + 'px');
        regs = [['status', x0, 0, Math.min(230, xr - x0), 80], ['bottom-centre', W / 2 - 140, H - 64, 280, 64]];
        if (L.scale <= 1.05) regs.push(['timer strip', W / 2 - tw / 2, top2, tw, 70]);
      }
      for (const [k, b] of B) {
        for (const [rn, rx, ry, rw, rh] of regs) {
          const cx = Math.max(rx, Math.min(b.x, rx + rw)), cy = Math.max(ry, Math.min(b.y, ry + rh));
          if (Math.hypot(b.x - cx, b.y - cy) < b.r + 2) out.push(k + ' in HUD ' + rn);
        }
      }
      // the idle hints are faint visuals; they still keep out of the HUD strips
      for (const k of ['move', 'aim']) {
        const h = L.hints[k];
        for (const [rn, rx, ry, rw, rh] of regs) {
          const cx = Math.max(rx, Math.min(h.x, rx + rw)), cy = Math.max(ry, Math.min(h.y, ry + rh));
          if (Math.hypot(h.x - cx, h.y - cy) < h.r) out.push(k + ' hint in HUD ' + rn);
        }
      }
    }
    return out;
  }, hudRegions);
}

/** DOM rects of the visible buttons (client px) agree with getLayout(). */
async function domMatchesLayout(page) {
  return page.evaluate(() => {
    const L = __tt.Input.getLayout(), rects = __tt.buttonRects(), bad = [];
    for (const [k, r] of Object.entries(rects)) {
      const b = L.buttons[k];
      if (Math.abs(r.x + r.w / 2 - b.x) > 1.5 || Math.abs(r.y + r.h / 2 - b.y) > 1.5 || Math.abs(r.w - b.size) > 1.5) bad.push(k);
    }
    return bad;
  });
}

/** Captions: >= 11 px, opaque colour, and never reaching into a neighbouring button's circle. */
async function captionProblems(page) {
  return page.evaluate(() => {
    const L = __tt.Input.getLayout(), out = [];
    const root = document.querySelector('.tc-layer').getBoundingClientRect();
    for (const el of document.querySelectorAll('.tc-btn .tc-cap')) {
      const a = el.closest('.tc-btn').dataset.action, b = L.buttons[a];
      if (!b || !b.visible) continue;
      const cs = getComputedStyle(el);
      const fs = parseFloat(cs.fontSize);
      const m = /rgba?\(([^)]+)\)/.exec(cs.color);
      const alpha = m && m[1].split(',').length === 4 ? parseFloat(m[1].split(',')[3]) : 1;
      if (fs < 11) out.push(a + ' caption ' + fs + 'px');
      if (alpha < 1) out.push(a + ' caption alpha ' + alpha);
      const r = el.getBoundingClientRect();
      const l = r.left - root.left, t = r.top - root.top, rr = l + r.width, bb = t + r.height;
      for (const [k, o] of Object.entries(L.buttons)) {
        if (k === a || !o.visible) continue;
        const cx = Math.max(l, Math.min(o.x, rr)), cy = Math.max(t, Math.min(o.y, bb));
        if (Math.hypot(o.x - cx, o.y - cy) < o.r) out.push(a + ' caption reaches ' + k);
      }
    }
    return out;
  });
}

const btnCentre = (page, a) => page.evaluate((a) => { const b = __tt.Input.getLayout().buttons[a]; return { x: b.x, y: b.y, r: b.r }; }, a);

try {
  // =================================================================== landscape phone 844x390
  {
    const { ctx, page } = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, userAgent: IPHONE_UA });
    const cdp = await ctx.newCDPSession(page);
    const tp = touchpad(cdp);
    console.log('--- landscape phone 844x390 (touch)');

    const init = await tt(page, () => ({
      layers: document.querySelectorAll('.tc-layer').length,
      cls: document.querySelector('.tc-layer').className,
      coarse: matchMedia('(pointer: coarse)').matches, touch: __tt.Input.state.touch,
      sameState: __tt.Input.state === __tt.Input.state,
      interactHidden: document.querySelector('.tc-btn-interact').classList.contains('is-hide'),
    }));
    check('init is idempotent (one .tc-layer after two init calls)', init.layers === 1, init.layers);
    check('coarse pointer starts in touch mode (state.touch + is-touch + is-show)', init.touch && /is-touch/.test(init.cls) && /is-show/.test(init.cls), init.cls + ' coarse=' + init.coarse);
    check('interact hidden until setButton visible:true', init.interactHidden);

    await page.evaluate(() => __tt.Input.setButton('interact', { visible: true, label: '調べる' }));
    await frames(page);
    const lp = await layoutProblems(page, true);
    check('landscape layout: on-screen, no overlaps, HUD regions clear', lp.length === 0, lp.join('; '));
    const dm = await domMatchesLayout(page);
    check('DOM button rects match getLayout()', dm.length === 0, dm.join(','));
    const cp = await captionProblems(page);
    check('captions: >= 11 px, opaque, clear of neighbouring buttons', cp.length === 0, cp.join('; '));

    // ---- move stick deflection
    await tt(page, () => __tt.reset());
    await tp.down(1, 150, 280);
    await frames(page);
    let s = await st(page);
    check('move: touch-down does not snap (move = 0)', s.moveMag === 0, s.moveMag);
    await tp.glide(1, 190, 280);
    await frames(page);
    s = await st(page);
    check('move: 40px right -> x≈0.77, y≈0', near(s.move.x, 40 / 52) && near(s.move.y, 0) && near(s.moveMag, 40 / 52), r2(s.move.x) + ',' + r2(s.move.y));
    const knob = await tt(page, () => document.querySelector('.tc-stick-move .tc-knob').style.transform);
    check('move: knob follows via translate3d', /translate3d\(40px, 0px/.test(knob) || /translate3d\(40px,0px/.test(knob), knob);
    await tp.glide(1, 154, 280);
    await frames(page);
    s = await st(page);
    check('move: inside the 10% dead zone (4px of 52) -> 0', s.moveMag === 0, r2(s.moveMag));
    await tp.glide(1, 160, 280);
    await frames(page);
    s = await st(page);
    check('move: small deflection 10px -> |m|≈0.19 (< 0.45 sneak band)', near(s.moveMag, 10 / 52, 0.03) && s.moveMag < 0.45, r2(s.moveMag));
    const sneakCls = await tt(page, () => document.querySelector('.tc-stick-move').classList.contains('m-sneak'));
    check('move: knob shows sneak gait below 0.45', sneakCls);
    await tp.glide(1, 150, 200, 8);
    await frames(page);
    s = await st(page);
    check('move: 80px up -> clamped magnitude 1, y = -1', near(s.move.y, -1, 0.02) && near(s.moveMag, 1, 0.01), r2(s.move.y));
    await tp.up(1);
    await frames(page);
    s = await st(page);
    check('move: release -> zero', s.moveMag === 0 && s.move.x === 0 && s.move.y === 0);
    const hidden = await tt(page, () => !document.querySelector('.tc-stick-move').classList.contains('is-on'));
    check('move: stick hidden after release', hidden);

    // ---- drag-follow: finger far beyond radius + 20 drags the base
    await tp.down(1, 150, 250);
    await tp.glide(1, 320, 250, 10);
    await frames(page);
    let base = await tt(page, () => document.querySelector('.tc-stick-move').style.transform);
    await tp.glide(1, 150, 250, 10);
    await frames(page);
    s = await st(page);
    check('move: drag-follow (base moved right; coming back reverses at once)', /translate3d\((2[0-9]{2})px/.test(base) && s.move.x < -0.9, base + ' x=' + r2(s.move.x));
    await tp.up(1);

    // ---- auto-sprint
    await tp.down(1, 150, 280);
    await tp.glide(1, 200, 280);
    await page.waitForTimeout(120);
    s = await st(page);
    const early = s.sprint;
    await page.waitForTimeout(300);
    await frames(page);
    s = await st(page);
    const chev = await tt(page, () => document.querySelector('.tc-stick-move').classList.contains('m-sprint'));
    check('auto-sprint: >0.85 held 250ms -> sprint (not before)', !early && s.sprint && chev, 'early=' + early + ' later=' + s.sprint + ' chevron=' + chev);
    await page.evaluate(() => __tt.Input.cancelSprint());
    await frames(page, 3);
    s = await st(page);
    check('cancelSprint(): sprint off while still pushed', !s.sprint);
    await page.waitForTimeout(350);
    s = await st(page);
    check('cancelSprint(): stays off until re-pushed', !s.sprint);
    await tp.glide(1, 175, 280);
    await frames(page, 2);
    await tp.glide(1, 200, 280);
    await page.waitForTimeout(400);
    s = await st(page);
    check('cancelSprint(): re-push re-arms auto-sprint', s.sprint);
    await tp.up(1);
    await frames(page);
    s = await st(page);
    check('auto-sprint: release ends sprint', !s.sprint);

    // ---- sprint lock (drag straight up past the base into the chevron)
    await tp.down(1, 150, 300);
    await tp.glide(1, 150, 212, 10);
    await frames(page);
    const locked = await tt(page, () => document.querySelector('.tc-stick-move').classList.contains('is-lock'));
    await tp.glide(1, 150, 270, 6);
    await page.waitForTimeout(80);
    s = await st(page);
    check('sprint lock: chevron target locks; sprint stays on at reduced deflection', locked && s.sprint && s.moveMag < 0.85, 'locked=' + locked + ' m=' + r2(s.moveMag));
    await tp.up(1);
    await frames(page);
    s = await st(page);
    check('sprint lock: released with the stick', !s.sprint);

    // ---- aim stick + fire ring + fireEdge + linger
    await tt(page, () => __tt.reset());
    await tp.down(2, 700, 320);
    await tp.glide(2, 700, 300);
    await frames(page);
    s = await st(page);
    check('aim: 20px up -> aimActive, aim≈(0,-1), no fire inside ring', s.aimActive && near(s.aim.y, -20 / 52) && !s.fire, 'mag=' + r2(s.aimMag));
    await tp.glide(2, 700, 275);
    await frames(page, 3);
    s = await st(page);
    const red = await tt(page, () => document.querySelector('.tc-stick-aim').classList.contains('is-fire'));
    check('aim: beyond the 0.62 fire ring -> fire + red ring', s.fire && s.aimMag > 0.62 && red, 'mag=' + r2(s.aimMag) + ' red=' + red);
    await tp.glide(2, 735, 285, 4);   // rotate while firing (still beyond the ring)
    await frames(page, 3);
    await tp.glide(2, 700, 305, 4);   // back inside the ring
    await frames(page);
    s = await st(page);
    check('aim: back inside the ring -> fire off, still aiming', !s.fire && s.aimActive);
    let e = await tt(page, () => __tt.edgeCount);
    check('fireEdge: exactly one edge for one continuous trigger pull', e === 1, e);
    await tp.glide(2, 700, 270, 3);
    await frames(page, 3);
    e = await tt(page, () => __tt.edgeCount);
    check('fireEdge: a second pull -> second edge', e === 2, e);
    await tp.up(2);
    await frames(page, 1);
    s = await st(page);
    check('aim linger: after release aimActive stays (fire off) with the last vector', s.aimActive && !s.fire && s.aim.y < -0.5, JSON.stringify(s.aim));
    await page.waitForTimeout(320);
    s = await st(page);
    check('aim linger: ends after ~200ms', !s.aimActive);

    // ---- two simultaneous touches
    await tt(page, () => __tt.reset());
    await tp.down(1, 150, 280);
    await tp.down(2, 700, 320);
    await tp.glide(1, 190, 280);
    await tp.glide(2, 700, 270);
    await frames(page, 3);
    s = await st(page);
    check('two fingers: move and aim+fire at the same time', s.move.x > 0.7 && s.fire && s.aimActive && s.aim.y < -0.9, 'move.x=' + r2(s.move.x) + ' fire=' + s.fire);
    // third finger on a button while both sticks are held
    const rl = await btnCentre(page, 'reload');
    await tp.down(3, rl.x, rl.y);
    await frames(page, 2);
    await tp.up(3);
    await frames(page, 2);
    s = await st(page);
    const logged = await tt(page, () => __tt.counts.reload || 0);
    check('three fingers: button press while both sticks stay active', logged === 1 && s.move.x > 0.7 && s.fire, 'reload×' + logged);
    await tp.up(2);
    await frames(page);
    s = await st(page);
    check('two fingers: lifting the aim finger keeps the move finger', s.move.x > 0.7 && !s.fire);
    await tp.upAll();
    await frames(page);

    // ---- tap-shot
    await page.waitForTimeout(260);
    await tt(page, () => __tt.reset());
    await tp.down(2, 720, 330);
    await tp.up(2);
    await frames(page, 3);
    let tap = await tt(page, () => ({ n: __tt.counts.tapshot || 0, fire: __tt.fireFrames, aim: __tt.aimFrames }));
    check('tap-shot: quick tap in the aim zone -> pressed("tapshot") once, no fire', tap.n === 1 && tap.fire === 0, JSON.stringify(tap));
    await tt(page, () => __tt.reset());
    await tp.down(2, 720, 330);
    await tp.move(2, 726, 333);
    await tp.up(2);
    await frames(page, 3);
    tap = await tt(page, () => ({ n: __tt.counts.tapshot || 0, fire: __tt.fireFrames }));
    check('tap-shot: small wobble (<12px) still a tap', tap.n === 1 && tap.fire === 0, JSON.stringify(tap));
    await tt(page, () => __tt.reset());
    await tp.down(2, 720, 330);
    await page.waitForTimeout(300);
    await tp.up(2);
    await frames(page, 3);
    tap = await tt(page, () => __tt.counts.tapshot || 0);
    check('tap-shot: a long press is not a tap', tap === 0, tap);
    await tt(page, () => __tt.reset());
    await tp.down(2, 720, 330);
    await tp.glide(2, 720, 305, 2);
    await tp.up(2);
    await frames(page, 3);
    tap = await tt(page, () => __tt.counts.tapshot || 0);
    check('tap-shot: a quick 25px flick is not a tap', tap === 0, tap);
    await page.waitForTimeout(260);

    // ---- button press consumed once
    await tt(page, () => { __tt.reset(); __tt.autoConsume = false; });
    await tp.down(4, rl.x + 10, rl.y + 8);   // inside the enlarged hit area
    await frames(page, 2);
    await tp.up(4);
    await frames(page, 2);
    const once = await tt(page, () => [__tt.Input.pressed('reload'), __tt.Input.pressed('reload'), __tt.Input.pressed('swap')]);
    check('button: pressed("reload") true once, then false (consumed)', once[0] === true && once[1] === false && once[2] === false, JSON.stringify(once));
    await tt(page, () => { __tt.autoConsume = true; __tt.reset(); });
    const sw = await btnCentre(page, 'swap');
    await tp.down(4, sw.x, sw.y);
    await frames(page, 4);
    const downCls = await tt(page, () => document.querySelector('.tc-btn-swap').classList.contains('is-down'));
    await tp.up(4);
    await frames(page, 4);
    const swn = await tt(page, () => __tt.counts.swap || 0);
    check('button: held press shows is-down and logs exactly one swap', downCls && swn === 1, 'down=' + downCls + ' swap×' + swn);

    // ---- interact contextual + disabled button
    const it = await btnCentre(page, 'interact');
    await page.evaluate(() => __tt.Input.setButton('interact', { visible: false }));
    await tt(page, () => __tt.reset());
    await tp.down(5, it.x, it.y); await tp.up(5);
    await frames(page, 3);
    let ic = await tt(page, () => ({ i: __tt.counts.interact || 0, t: __tt.counts.tapshot || 0 }));
    check('interact hidden: a tap there falls through to the aim zone (tap-shot)', ic.i === 0 && ic.t === 1, JSON.stringify(ic));
    await page.evaluate(() => __tt.Input.setButton('interact', { visible: true, label: '脱出', highlight: true }));
    await frames(page, 2);
    await tt(page, () => __tt.reset());
    await page.waitForTimeout(250);
    await tp.down(5, it.x, it.y); await tp.up(5);
    await frames(page, 3);
    ic = await tt(page, () => ({ i: __tt.counts.interact || 0, t: __tt.counts.tapshot || 0, label: document.querySelector('.tc-btn-interact .tc-cap').textContent, hl: document.querySelector('.tc-btn-interact').classList.contains('is-hl') }));
    check('interact visible: press logged, label + highlight applied', ic.i === 1 && ic.t === 0 && ic.label === '脱出' && ic.hl, JSON.stringify(ic));
    const hl = await btnCentre(page, 'heal');
    await page.evaluate(() => __tt.Input.setButton('heal', { enabled: false }));
    await tt(page, () => __tt.reset());
    await tp.down(6, hl.x, hl.y);
    await frames(page, 2);
    const deny = await tt(page, () => document.querySelector('.tc-btn-heal').classList.contains('is-deny'));
    await tp.up(6);
    await frames(page, 2);
    const hc = await tt(page, () => ({ heal: __tt.counts.heal || 0, tap: __tt.counts.tapshot || 0 }));
    check('disabled button: swallows the touch (no heal, no tap-shot) and shows deny', hc.heal === 0 && hc.tap === 0 && deny, JSON.stringify(hc) + ' deny=' + deny);
    await page.evaluate(() => __tt.Input.setButton('heal', { enabled: true }));

    // ---- throw: hidden until there is something to throw; tap, drag, call-off, another kind
    const cnt = () => tt(page, () => ({ throw: __tt.counts.throw || 0, next: __tt.counts.throwNext || 0, tap: __tt.counts.tapshot || 0 }));
    const face = () => tt(page, () => { const c = document.querySelector('.tc-btn-throw').classList; return { aim: c.contains('is-aim'), off: c.contains('is-void'), down: c.contains('is-down') }; });
    const hid0 = await tt(page, () => ['throw', 'throwNext'].every((a) => document.querySelector('.tc-btn-' + a).classList.contains('is-hide') && !__tt.Input.getLayout().buttons[a].visible));
    await page.evaluate(() => { __tt.Input.setButton('throw', { visible: true, label: '破片', badge: 3 }); __tt.Input.setButton('throwNext', { visible: true }); });
    await frames(page, 2);
    const thp = await layoutProblems(page, true);
    const thc = await captionProblems(page);
    check('throw: hidden until setButton visible:true; then clear of every other button and of the HUD', hid0 && thp.length === 0 && thc.length === 0, thp.concat(thc).join('; '));
    const th = await btnCentre(page, 'throw'), nx = await btnCentre(page, 'throwNext');
    const FULL = await tt(page, () => 84 * __tt.Input.getLayout().scale);
    await tt(page, () => __tt.reset());
    await tp.down(8, th.x + 6, th.y - 5);
    await frames(page, 3);
    s = await st(page);
    const held = { on: s.throwAim.on, x: s.throwAim.x, y: s.throwAim.y, n: (await cnt()).throw };
    await tp.up(8);
    await frames(page, 3);
    s = await st(page);
    let c8 = await cnt();
    check('throw: held = throwAim on without a direction, nothing thrown yet; a tap throws once on release', held.on && held.x === 0 && held.y === 0 && held.n === 0 && !s.throwAim.on && c8.throw === 1 && c8.tap === 0, JSON.stringify({ held, c8 }));
    await tt(page, () => __tt.reset());
    await tp.down(8, th.x, th.y);
    await tp.glide(8, th.x - FULL, th.y, 6);
    await frames(page, 2);
    s = await st(page);
    const far = { x: s.throwAim.x, y: s.throwAim.y, on: s.throwAim.on, n: (await cnt()).throw, f: await face() };
    await tp.glide(8, th.x, th.y - FULL * 0.68, 6);
    await frames(page, 2);
    s = await st(page);
    const mid = { x: s.throwAim.x, y: s.throwAim.y };
    await tp.up(8);
    await frames(page, 3);
    s = await st(page);
    c8 = await cnt();
    check('throw: a drag aims (84 px = the whole range, less = nearer), the button shows the way out meanwhile', far.on && near(far.x, -1, 0.02) && near(far.y, 0, 0.02) && far.n === 0 && far.f.aim && !far.f.off && mid.y < -0.4 && mid.y > -0.75 && near(mid.x, 0, 0.02), JSON.stringify({ far, mid }));
    check('throw: letting go throws once and keeps the direction for the simulation', !s.throwAim.on && c8.throw === 1 && near(s.throwAim.y, mid.y, 0.01), JSON.stringify({ c8, a: s.throwAim }));
    await tt(page, () => __tt.reset());
    await tp.down(8, th.x, th.y);
    await tp.glide(8, th.x - 70, th.y + 20, 5);
    await tp.glide(8, th.x - 8, th.y + 4, 5);
    await frames(page, 2);
    s = await st(page);
    const back1 = { on: s.throwAim.on, x: s.throwAim.x, f: await face() };
    await tp.up(8);
    await frames(page, 3);
    c8 = await cnt();
    check('throw: dragged back onto the button = called off (shown there), letting go does nothing', !back1.on && back1.x === 0 && back1.f.off && !back1.f.aim && c8.throw === 0 && c8.tap === 0, JSON.stringify({ back1, c8 }));
    const clean = await face();
    await tp.down(8, th.x, th.y);
    await tp.glide(8, th.x - 70, th.y, 4); await tp.glide(8, th.x, th.y, 4); await tp.glide(8, th.x + 60, th.y - 30, 4);
    await frames(page, 2);
    s = await st(page);
    const again = s.throwAim.on && s.throwAim.x > 0.3 && s.throwAim.y < -0.1;
    await tp.up(8);
    await frames(page, 3);
    check('throw: called off and dragged out again = aimed again', !clean.aim && !clean.off && !clean.down && again && (await cnt()).throw === 1);
    await tt(page, () => __tt.reset());
    await tp.down(8, th.x, th.y); await tp.glide(8, th.x - 60, th.y, 4);
    await frames(page);
    await tp.down(9, nx.x, nx.y); await tp.up(9);
    await frames(page, 2);
    s = await st(page);
    const nextHeld = { on: s.throwAim.on, c: await cnt() };
    await tp.cancel();
    await frames(page, 3);
    s = await st(page);
    c8 = await cnt();
    check('throw: the chip changes the kind (also while aiming); a cancelled pointer throws nothing', nextHeld.on && nextHeld.c.next === 1 && nextHeld.c.throw === 0 && c8.throw === 0 && !s.throwAim.on && s.throwAim.x === 0, JSON.stringify({ nextHeld, c8 }));
    await tt(page, () => __tt.reset());
    await tp.down(8, th.x, th.y); await tp.glide(8, th.x - 60, th.y, 4);
    await frames(page);
    await page.evaluate(() => __tt.Input.enable(false));
    await frames(page, 2);
    s = await st(page);
    const offOn = s.throwAim.on;
    await tp.upAll();
    await page.evaluate(() => __tt.Input.enable(true));
    await tp.down(8, th.x, th.y); await tp.up(8);      // in the grace after an overlay: must not cost a grenade
    await frames(page, 3);
    const grace = await tt(page, () => __tt.counts.throw || 0);
    await page.waitForTimeout(360);
    await tp.down(8, th.x, th.y); await tp.up(8);
    await frames(page, 3);
    check('throw: an overlay calls it off, a tap right after it closes throws nothing, the next one does', !offOn && grace === 0 && (await cnt()).throw === 1, JSON.stringify({ offOn, grace }));
    await tt(page, () => __tt.reset());
    await tp.down(8, th.x, th.y); await tp.glide(8, th.x - 60, th.y, 4);
    await frames(page);
    await page.evaluate(() => __tt.Input.setButton('throw', { visible: false }));
    await frames(page);
    s = await st(page);
    await tp.upAll();
    await frames(page, 2);
    check('throw: the button goes while it is held (nothing left): no aim, no press', !s.throwAim.on && (await cnt()).throw === 0);
    await page.evaluate(() => __tt.Input.setButton('throw', { visible: true, img: 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==', tone: 'warn' }));
    const pic = await tt(page, () => { const e = document.querySelector('.tc-btn-throw'); return { cls: e.classList.contains('is-pic'), bg: getComputedStyle(e.querySelector('.tc-pic')).backgroundImage.slice(0, 9), tone: e.dataset.tone, ico: getComputedStyle(e.querySelector('.tc-face > .tc-ico')).display }; });
    await page.evaluate(() => __tt.Input.setButton('throw', { img: null, tone: '' }));
    const noPic = await tt(page, () => { const e = document.querySelector('.tc-btn-throw'); return !e.classList.contains('is-pic') && e.dataset.tone === ''; });
    check('setButton: img takes the place of the icon, tone colours the button, both can be taken back', pic.cls && pic.bg === 'url("data' && pic.tone === 'warn' && pic.ico === 'none' && noPic, JSON.stringify(pic));

    // ---- setButton touches the DOM only on change; progress ring; badge
    const muts = await page.evaluate(async () => {
      const I = __tt.Input;
      I.setButton('reload', { progress: 0.5, badge: 3, label: null, visible: true, enabled: true, active: false, highlight: false });
      await new Promise((r) => requestAnimationFrame(r));
      let n = 0;
      const mo = new MutationObserver((l) => { n += l.length; });
      mo.observe(document.querySelector('.tc-layer'), { subtree: true, attributes: true, childList: true, characterData: true });
      for (let i = 0; i < 120; i++) I.setButton('reload', { progress: 0.5, badge: 3, label: null, visible: true, enabled: true, active: false, highlight: false });
      await new Promise((r) => setTimeout(r, 30));
      mo.disconnect();
      const el = document.querySelector('.tc-btn-reload');
      const ring = el.querySelector('.tc-ring circle').style.strokeDashoffset;
      const res = { n, prog: el.classList.contains('is-prog'), ring: parseFloat(ring), badge: el.querySelector('.tc-badge').textContent };
      I.setButton('reload', { progress: 0, badge: null });
      return res;
    });
    check('setButton: repeated identical calls cause zero DOM mutations', muts.n === 0, muts.n);
    check('setButton: progress 0.5 draws a half ring; badge text', muts.prog && Math.abs(muts.ring - Math.PI * 46) < 1 && muts.badge === '3', JSON.stringify(muts));

    // ---- toggles: sneak / sprint buttons
    await tt(page, () => __tt.reset());
    const sn = await btnCentre(page, 'sneak');
    await tp.down(7, sn.x, sn.y); await tp.up(7);
    await frames(page, 2);
    s = await st(page);
    const snAct = await tt(page, () => document.querySelector('.tc-btn-sneak').classList.contains('is-act'));
    check('sneak toggle button: state.sneak on + lit', s.sneak && snAct);
    await tp.down(1, 150, 280); await tp.glide(1, 200, 280);
    await page.waitForTimeout(400);
    s = await st(page);
    check('sneak toggle: full deflection does not auto-sprint', s.sneak && !s.sprint && s.moveMag > 0.9);
    await tp.up(1);
    const sp = await btnCentre(page, 'sprint');
    await tp.down(7, sp.x, sp.y); await tp.up(7);
    await frames(page, 2);
    s = await st(page);
    check('sprint toggle button: sprint on, sneak off', s.sprint && !s.sneak);
    await tp.down(1, 150, 280); await tp.glide(1, 170, 280);
    await frames(page, 3);
    s = await st(page);
    const sprintMoving = s.sprint;
    await tp.up(1);
    await frames(page, 3);
    s = await st(page);
    check('sprint toggle: stays on while moving, ends when the stick is released', sprintMoving && !s.sprint);

    // ---- pointercancel + blur release
    await tp.down(1, 150, 280); await tp.glide(1, 190, 280);
    await tp.down(2, 700, 320); await tp.glide(2, 700, 270);
    await frames(page, 2);
    await tp.cancel();
    await page.waitForTimeout(260);
    s = await st(page);
    const onCls = await tt(page, () => document.querySelectorAll('.tc-stick.is-on').length);
    check('pointercancel: releases move + aim + fire, sticks hidden', s.moveMag === 0 && !s.fire && !s.aimActive && onCls === 0, 'on=' + onCls);
    await tp.down(1, 150, 280); await tp.glide(1, 190, 280);
    await frames(page);
    await page.evaluate(() => window.dispatchEvent(new Event('blur')));
    await frames(page);
    s = await st(page);
    check('window blur: releases the stick', s.moveMag === 0);
    await tp.upAll();
    await frames(page);

    // ---- device switching: parked/synthetic mouse moves keep touch mode, real travel switches, touch returns
    // (jitter around the parked cursor, which is at 0,0: Chromium may already have sent a synthetic move there)
    await page.mouse.move(1, 1);
    await page.mouse.move(2, 1);
    await frames(page, 2);
    s = await st(page);
    const stillTouch = s.touch;
    await page.mouse.move(460, 240, { steps: 4 });
    await frames(page, 2);
    s = await st(page);
    const mcls = await tt(page, () => document.querySelector('.tc-layer').className);
    const toMouse = !s.touch && s.mouse.active && !/is-show/.test(mcls);
    await tp.down(1, 150, 280); await tp.glide(1, 180, 280);
    await frames(page, 2);
    s = await st(page);
    const backCls = await tt(page, () => document.querySelector('.tc-layer').className);
    check('device switch: <4px mouse jitter keeps touch; real travel hides controls; next touch restores', stillTouch && toMouse && s.touch && !s.mouse.active && /is-show/.test(backCls) && s.move.x > 0.5, JSON.stringify({ stillTouch, toMouse, back: backCls }));
    await tp.upAll();
    await frames(page);
    // an iPad with a mouse: the raid is started by a finger on a button of another screen. The controls are there at once
    await page.mouse.move(470, 250, { steps: 4 }); await page.mouse.move(400, 200, { steps: 4 }); await frames(page, 2);
    const viaMouse = !(await st(page)).touch;
    await page.evaluate(() => { const b = document.createElement('button'); b.id = 'elsewhere'; b.style.cssText = 'position:fixed;left:300px;top:150px;width:90px;height:60px;z-index:99999'; document.body.append(b); });
    await tp.down(3, 340, 180); await tp.up(3); await frames(page, 2);
    s = await st(page);
    check('a finger on another screen brings the controls back, too, before the raid begins', viaMouse && s.touch && !s.fire && s.moveMag === 0, JSON.stringify({ viaMouse, touch: s.touch }));
    await page.evaluate(() => document.getElementById('elsewhere').remove());

    // ---- enable(false)
    await page.evaluate(() => __tt.Input.enable(false));
    await frames(page);
    await tp.down(1, 150, 280); await tp.glide(1, 190, 280);
    await frames(page);
    s = await st(page);
    const offCls = await tt(page, () => document.querySelector('.tc-layer').className);
    check('enable(false): controls hidden, touches ignored, state zeroed', /is-off/.test(offCls) && !/is-show/.test(offCls) && s.moveMag === 0 && !s.sneak, offCls);
    await tp.upAll();
    await page.evaluate(() => __tt.Input.enable(true));
    await frames(page);
    // the quiet step is a state, not a held button: it lasts while a box is searched, and ends with the raid
    const low = await btnCentre(page, 'sneak'), crouch = [];
    await tp.down(5, low.x, low.y); await tp.up(5); await frames(page); crouch.push((await st(page)).sneak);
    await page.evaluate(() => __tt.Input.enable(false)); await frames(page, 3); crouch.push((await st(page)).sneak);
    await page.evaluate(() => __tt.Input.enable(true)); await frames(page, 2); crouch.push((await st(page)).sneak);
    await page.evaluate(() => __tt.Input.fresh()); await frames(page, 2); crouch.push((await st(page)).sneak);
    check('the quiet step stays while a menu is open; a new raid begins without it', crouch.join() === 'true,true,true,false', crouch.join());
    await frames(page);
    await tp.down(1, 150, 280); await tp.glide(1, 190, 280);
    await frames(page);
    s = await st(page);
    check('enable(true): touch works again', s.move.x > 0.7);
    await tp.upAll();
    await frames(page);

    // ---- re-enable grace (QA [27]): impatient taps right after an overlay closes never shoot; moving works at once
    await page.evaluate(() => { __tt.Input.enable(false); __tt.Input.enable(true); __tt.reset(); window.__en = performance.now(); });
    await tp.down(2, 720, 330); await tp.up(2);
    await tp.down(1, 150, 280); await tp.glide(1, 190, 280, 3);
    await frames(page, 2);
    s = await st(page);
    let g = await tt(page, () => ({ n: __tt.counts.tapshot || 0, ms: Math.round(performance.now() - window.__en) }));
    await tp.upAll();
    check('enable grace: tap right after enable(true) is no tap-shot; move stick works at once', (g.n === 0 || g.ms > 300) && s.move.x > 0.7, JSON.stringify(g) + ' move.x=' + r2(s.move.x));
    await page.evaluate(() => { __tt.Input.enable(false); __tt.Input.enable(true); __tt.reset(); window.__en = performance.now(); });
    await tp.down(2, 720, 320); await tp.glide(2, 720, 270, 3);
    await frames(page, 2);
    g = await tt(page, () => ({ f: __tt.fireFrames, ms: Math.round(performance.now() - window.__en) }));
    await page.waitForTimeout(Math.max(0, 360 - g.ms));
    await frames(page, 3);
    s = await st(page);
    check('enable grace: aim held past the ring fires only once the grace is over', (g.f === 0 || g.ms > 300) && s.fire, JSON.stringify(g) + ' fire after=' + s.fire);
    await tp.upAll();
    await frames(page, 2);
    await tt(page, () => __tt.reset());
    await tp.down(2, 720, 330); await tp.up(2);
    await frames(page, 3);
    g = await tt(page, () => __tt.counts.tapshot || 0);
    check('enable grace: after it, a tap is a tap-shot again', g === 1, g);

    // ---- ghost clicks (QA [22]): touches on the control layer never turn into click events
    await tt(page, () => { window.__clicks = []; document.addEventListener('click', (e) => window.__clicks.push(e.target.className || e.target.tagName), true); });
    const gb = await btnCentre(page, 'reload');
    await tp.down(5, gb.x, gb.y); await tp.up(5);
    await tp.down(2, 720, 330); await tp.up(2);
    await tp.down(1, 150, 280); await tp.up(1);
    await page.waitForTimeout(120);
    const ghosts = await tt(page, () => window.__clicks);
    check('touch taps on buttons / sticks produce no click events (ghost clicks)', ghosts.length === 0, JSON.stringify(ghosts));
    await tt(page, () => __tt.reset());

    // ---- left-handed mirror
    await page.evaluate(() => __tt.Input.setLayout({ leftHanded: true }));
    await frames(page, 2);
    const lh = await tt(page, () => { const L = __tt.Input.getLayout(); return { mz: L.moveZone, az: L.aimZone, reload: L.buttons.reload.x, sneak: L.buttons.sneak.x, pause: L.buttons.pause.x, map: L.buttons.map.x, cls: document.querySelector('.tc-layer').className }; });
    check('leftHanded: zones mirrored (move right, aim left)', lh.mz.x > 400 && lh.az.x === 0 && /is-left/.test(lh.cls), JSON.stringify({ mz: lh.mz.x, az: lh.az.x }));
    check('leftHanded: thumb buttons mirrored, system buttons stay', lh.reload < 100 && lh.sneak > 744 && lh.pause < 60 && lh.map > 780, JSON.stringify(lh));
    await tp.down(1, 150, 300); await tp.glide(1, 150, 255);
    await frames(page, 2);
    s = await st(page);
    check('leftHanded: left-side touch drives the aim stick (fires past the ring)', s.aimActive && s.fire && s.moveMag === 0, 'aim=' + r2(s.aimMag));
    await tp.down(2, 700, 300); await tp.glide(2, 740, 300);
    await frames(page, 2);
    s = await st(page);
    check('leftHanded: right-side touch drives the move stick', s.move.x > 0.7);
    await tp.upAll();
    await frames(page);
    const lhp = await layoutProblems(page, true);
    check('leftHanded layout: on-screen, no overlaps, HUD regions clear', lhp.length === 0, lhp.join('; '));
    const lth = await btnCentre(page, 'throw');
    await tt(page, () => __tt.reset());
    await tp.down(8, lth.x, lth.y); await tp.glide(8, lth.x + 84, lth.y, 5);
    await frames(page, 2);
    s = await st(page);
    const lthOn = s.throwAim.on && near(s.throwAim.x, 1, 0.02);
    await tp.up(8);
    await frames(page, 3);
    check('leftHanded: the throw button is on the left, a drag to the right throws to the right', lth.x < 300 && lthOn && (await tt(page, () => __tt.counts.throw || 0)) === 1, 'x=' + r2(lth.x));
    await page.evaluate(() => __tt.Input.setLayout({ leftHanded: false }));
    await frames(page);

    // ---- the controller (standard layout, made up: navigator.getGamepads); names of the buttons as in js/core/pad.js
    {
      const PAD = { cross: 0, circle: 1, square: 2, triangle: 3, l1: 4, r1: 5, l2: 6, r2: 7, create: 8, options: 9, l3: 10, r3: 11, up: 12, down: 13, left: 14, right: 15, ps: 16, touch: 17 };
      await page.evaluate(() => {
        const pad = { id: 'mock', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 18 }, () => ({ pressed: false, touched: false, value: 0 })) };
        window.__pad = pad;
        navigator.getGamepads = () => [pad];
        window.dispatchEvent(new Event('gamepadconnected'));
        __tt.reset();
      });
      const pad = (b, v) => page.evaluate(([i, v]) => { __pad.buttons[i].value = v; __pad.buttons[i].pressed = v > 0.05; }, [PAD[b], v]);
      const hit = async (b, n = 3) => { await pad(b, 1); await frames(page, n); await pad(b, 0); await frames(page, 2); };
      const rest = async () => { await page.evaluate(() => { __pad.axes = [0, 0, 0, 0]; for (const b of __pad.buttons) { b.pressed = false; b.value = 0; } }); await frames(page, 2); };
      const counts = () => tt(page, () => ({ ...__tt.counts }));
      await frames(page, 2);
      await page.evaluate(() => { __pad.axes[0] = 0.08; __pad.axes[1] = 0.1; });
      await frames(page, 2);
      s = await st(page);
      const deadOk = s.moveMag === 0;
      await page.evaluate(() => { __pad.axes[0] = 1; __pad.axes[1] = 0; __pad.axes[2] = 0; __pad.axes[3] = -1; __pad.buttons[7].value = 1; __pad.buttons[7].pressed = true; });
      await frames(page, 3);
      s = await st(page);
      check('controller: dead zone, left stick move, right stick aim, R2 fire', deadOk && near(s.move.x, 1, 0.02) && s.aimActive && s.aim.y < -0.9 && s.fire && !s.touch && s.pad, JSON.stringify({ m: s.move, a: s.aim, f: s.fire }));
      await hit('cross', 6);
      await hit('square');
      const pc = await tt(page, () => ({ i: __tt.counts.interact || 0, r: __tt.counts.reload || 0, cls: document.querySelector('.tc-layer').className }));
      check('controller: × (held 6 frames) -> interact once, □ -> reload; touch controls hide', pc.i === 1 && pc.r === 1 && !/is-show/.test(pc.cls), JSON.stringify(pc));
      await rest();

      // R2 a tenth of the way (the browser calls it pressed) is no shot; L2 holds the line without one
      await pad('r2', 0.12); await frames(page, 2);
      const light = (await st(page)).fire;
      await pad('r2', 0); await pad('l2', 1); await frames(page, 3);
      s = await st(page);
      check('controller: a light touch of R2 does not fire, L2 aims without firing', !light && s.aimActive && !s.fire && near(Math.hypot(s.aim.x, s.aim.y), 1, 0.02), JSON.stringify({ light, a: s.aim, f: s.fire }));
      await rest();

      // the throw: held, aimed with the right stick, thrown by letting go
      await tt(page, () => __tt.reset());
      await pad('r1', 1);
      await page.evaluate(() => { __pad.axes[2] = 0.7; });
      await frames(page, 3);
      s = await st(page);
      const lt = { on: s.throwAim.on, x: s.throwAim.x, n: (await counts()).throw || 0 };
      await pad('r1', 0);
      await frames(page, 3);
      const lt1 = (await counts()).throw || 0;
      await pad('r1', 1); await frames(page, 3); await pad('circle', 1); await frames(page, 3);
      s = await st(page);
      const ltOff = !s.throwAim.on && !s.sneak;
      await pad('circle', 0); await pad('r1', 0); await frames(page, 3); await hit('r3');
      const lt2 = await tt(page, () => ({ t: __tt.counts.throw || 0, n: __tt.counts.throwNext || 0 }));
      check('controller: R1 held aims the throw with the right stick, let go throws; ○ calls it off (no sneak); R3 = next kind', lt.on && lt.x > 0.5 && lt.n === 0 && lt1 === 1 && ltOff && lt2.t === 1 && lt2.n === 1, JSON.stringify({ lt, lt1, ltOff, lt2 }));
      await rest();

      // thumb and finger never let go in the same moment: the stick springs back over some frames, the throw goes where it was aimed; drawn in slowly it goes shorter
      const path = (list) => page.evaluate((list) => new Promise((res) => { let i = 0; const f = () => { if (i >= list.length) return res(); __pad.axes[2] = list[i++]; requestAnimationFrame(f); }; f(); }), list);
      await tt(page, () => __tt.reset());
      const far = [];
      for (const left of [[0.7], [0.7, 0.45, 0.2], [0.7, 0.45, 0.2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0.98, 0.94, 0.9, 0.86, 0.82, 0.78, 0.74, 0.7, 0.66, 0.62, 0.58, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55, 0.55]]) {
        await pad('r1', 1); await path(Array(12).fill(0.95)); await path(left);
        await pad('r1', 0); await frames(page, 3);
        s = await st(page); far.push(r2(s.throwAim.x));
        await page.evaluate(() => { __pad.axes[2] = 0; }); await frames(page, 8);
      }
      const n4 = (await counts()).throw || 0;
      await pad('r1', 1); await frames(page, 6); await pad('r1', 0); await frames(page, 3);
      const straight = (await st(page)).throwAim;
      check('controller: a stick that springs back before R1 is let go leaves the throw where it was aimed; drawn in slowly it is shorter; never pushed: straight ahead', far.slice(0, 3).every((x) => x > 0.97) && near(far[3], 0.5, 0.03) && n4 === 4 && straight.x === 0 && straight.y === 0, JSON.stringify({ far, n4, straight }));
      await rest();

      // the throw on the button that goes back: the other one calls it off
      await tt(page, async () => { (await import('/js/core/pad.js')).Pad.setOptions({ map: { throw: 'circle', sneak: 'r1' } }); __tt.reset(); });
      await pad('circle', 1); await frames(page, 4);
      const on1 = (await st(page)).throwAim.on;
      await pad('circle', 0); await frames(page, 3);
      const c1 = await counts();
      await pad('circle', 1); await frames(page, 3); await hit('cross');
      const on2 = (await st(page)).throwAim.on;
      await pad('circle', 0); await frames(page, 3);
      const c2 = await counts();
      await tt(page, async () => { (await import('/js/core/pad.js')).Pad.setOptions({ map: null }); });
      check('controller: the throw put on ○ works, and × calls it off', on1 && c1.throw === 1 && !on2 && c2.throw === 1 && !c2.interact, JSON.stringify({ on1, c1, on2, c2 }));
      await rest();

      // every other button does its one thing, once
      const each = {};
      for (const [b, act] of Object.entries({ triangle: 'swap', l1: 'heal', up: 'map', right: 'inventory', down: 'body', left: 'guide', options: 'pause', create: 'map', touch: 'inventory' })) {
        await tt(page, () => __tt.reset());
        await hit(b);
        const c = await counts();
        if (c[act] !== 1 || Object.values(c).reduce((x, y) => x + y, 0) !== 1) each[b] = c;
      }
      await tt(page, () => __tt.reset());
      await hit('ps');
      const ps = Object.values(await counts()).reduce((x, y) => x + y, 0);
      check('controller: △ L1 ↑ → ↓ ← Options, Create and the touch pad: one action each; the PS button none', Object.keys(each).length === 0 && ps === 0, JSON.stringify({ each, ps }));
      await hit('circle');
      const sn1 = (await st(page)).sneak;
      await hit('circle');
      const sn2 = (await st(page)).sneak;
      await page.evaluate(() => { __pad.axes[0] = 1; }); await frames(page, 2); await hit('l3');
      const run = (await st(page)).sprint;
      // turning round the stick passes through the middle
      const turn = [];
      for (const x of [0.5, 0, 0, -0.5, -1, 0, 1]) { await page.evaluate((x) => { __pad.axes[0] = x; }, x); await frames(page, 2); turn.push((await st(page)).sprint); }
      await rest(); await page.waitForTimeout(260); await frames(page, 2);
      const run2 = (await st(page)).sprint;
      check('controller: ○ goes low and up again, L3 sprints, also while turning round, until the stick rests', sn1 && !sn2 && run && turn.every(Boolean) && !run2, JSON.stringify({ sn1, sn2, run, turn, run2 }));

      // the right stick let go keeps the line for a moment, R2 or L2 without it take it from where the player looks
      await page.evaluate(() => { __pad.axes[3] = -1; }); await frames(page, 3);
      await page.evaluate(() => { __pad.axes[3] = 0; }); await frames(page, 3);
      s = await st(page);
      const keeps = s.aimActive && s.aim.y < -0.95 && !s.fire;
      await page.waitForTimeout(260); await frames(page, 2);
      const ends = !(await st(page)).aimActive;
      await tt(page, () => { __tt.Input.setFace(2.5); }); await frames(page, 2); await pad('r2', 1); await frames(page, 3);
      s = await st(page);
      const looks = s.fire && near(s.aim.x, Math.cos(2.5), 0.02) && near(s.aim.y, Math.sin(2.5), 0.02);
      await tt(page, () => { __tt.Input.setFace(0.4); }); await frames(page, 3);
      s = await st(page);
      const line = near(s.aim.x, Math.cos(2.5), 0.02);
      check('controller: the aim stays for a moment when the stick is let go; R2 alone fires where the player looks and holds that line', keeps && ends && looks && line, JSON.stringify({ keeps, ends, looks, line }));
      await rest(); await page.waitForTimeout(220);

      // under a menu only Options gets through; a trigger that is still down when the menu closes does not fire
      await tt(page, () => { __tt.reset(); __tt.Input.enable(false); });
      for (const b of ['cross', 'square', 'l1', 'right', 'up']) await hit(b);
      const quiet = await counts();
      await hit('options');
      const pz = await counts();
      await pad('r2', 1); await frames(page, 3);
      await tt(page, () => __tt.Input.enable(true)); await frames(page, 4);
      const still = (await st(page)).fire;
      await pad('r2', 0); await frames(page, 2); await pad('r2', 1); await frames(page, 2);
      const again = (await st(page)).fire;
      await rest();
      await tt(page, () => __tt.Input.enable(false)); await pad('l2', 1); await pad('r1', 1); await frames(page, 3);
      await tt(page, () => { __tt.reset(); __tt.Input.enable(true); }); await frames(page, 3);
      s = await st(page);
      const l2 = { aims: s.aimActive, toss: s.throwAim.on };
      await pad('r2', 1); await frames(page, 2); l2.fires = (await st(page)).fire;
      await rest(); l2.threw = (await counts()).throw || 0;
      check('controller: nothing but Options under a menu; R2 held over its end fires only after it has been let go', Object.values(quiet).every((v) => !v) && pz.pause === 1 && !still && again, JSON.stringify({ quiet, pz, still, again }));
      check('controller: L2 held over the end of a menu aims at once and R2 fires beside it; R1 held over it throws nothing', l2.aims && !l2.toss && l2.fires && !l2.threw, JSON.stringify(l2));

      // ○ and × changed over, an assignment of one's own, the sticks changed over
      await tt(page, async () => { (await import('/js/core/pad.js')).Pad.setOptions({ swap: true, map: { reload: 'l3', sprint: 'square' }, swapSticks: true }); __tt.reset(); });
      await hit('circle'); await hit('r3');                                            // the press goes with the stick
      await page.evaluate(() => { __pad.axes[2] = 1; }); await frames(page, 2);
      s = await st(page);
      const sw = { c: await counts(), m: r2(s.move.x), a: s.aimActive };
      await tt(page, async () => { (await import('/js/core/pad.js')).Pad.setOptions({ swap: false, map: null, swapSticks: false }); });
      await rest();
      check('controller: ○ and × changed over, another button for the reload, the sticks changed over', sw.c.interact === 1 && sw.c.reload === 1 && !sw.c.sprint && near(sw.m, 1, 0.02) && !sw.a, JSON.stringify(sw));

      // gone, and back: nothing stays pushed, and the press that wakes it up does nothing else
      await page.evaluate(() => { __pad.axes[0] = 1; }); await pad('r2', 1); await frames(page, 3);
      await page.evaluate(() => { __pad.connected = false; }); await frames(page, 2);
      s = await st(page);
      const lostOk = !s.fire && s.moveMag === 0 && !s.pad;
      await page.evaluate(() => { __pad.axes[0] = 0; __pad.buttons[7].value = 0; __pad.buttons[7].pressed = false; });
      await tt(page, () => __tt.reset());
      await pad('square', 1); await page.evaluate(() => { __pad.connected = true; window.dispatchEvent(new Event('gamepadconnected')); }); await frames(page, 4); await pad('square', 0); await frames(page, 2);
      const wake = await counts();
      await hit('square');
      const woke = await counts();
      check('controller: unplugged nothing stays pushed; the press that brings it back does nothing, the next one does', lostOk && !wake.reload && woke.reload === 1, JSON.stringify({ lostOk, wake, woke }));

      await page.evaluate(() => { __pad.axes = [0, 0, 0, 0]; });
      await tp.down(1, 150, 280); await tp.glide(1, 180, 280);
      await frames(page, 2);
      s = await st(page);
      const back = await tt(page, () => document.querySelector('.tc-layer').className);
      check('touch after the controller: controls come back, touch works', s.touch && !s.pad && /is-show/.test(back) && s.move.x > 0.5, back);
      await tp.upAll();
      await frames(page);
    }

    // ---- screenshots (landscape)
    if (opt.shots) {
      fs.mkdirSync(SHOTS, { recursive: true });
      const sp1 = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, userAgent: IPHONE_UA }, '?interact=1&throw=1&demo=1&panel=0');
      await sp1.page.waitForTimeout(700);
      await sp1.page.screenshot({ path: path.join(SHOTS, 'input-landscape.png') });
      const cdp2 = await sp1.ctx.newCDPSession(sp1.page);
      const t2 = touchpad(cdp2);
      await t2.down(1, 160, 285); await t2.glide(1, 196, 262, 6);
      await t2.down(2, 690, 310); await t2.glide(2, 730, 278, 6);
      await sp1.page.waitForTimeout(160);
      await sp1.page.screenshot({ path: path.join(SHOTS, 'input-active.png') });
      await t2.upAll();
      await sp1.page.waitForTimeout(250);
      await t2.down(1, 150, 300); await t2.glide(1, 150, 212, 10); await t2.glide(1, 172, 258, 5);
      await sp1.page.waitForTimeout(400);
      await sp1.page.screenshot({ path: path.join(SHOTS, 'input-sprintlock.png') });
      await t2.upAll();
      const tb = await btnCentre(sp1.page, 'throw');
      await t2.down(3, tb.x, tb.y); await t2.glide(3, tb.x - 62, tb.y - 24, 6);
      await sp1.page.waitForTimeout(160);
      await sp1.page.screenshot({ path: path.join(SHOTS, 'input-throw.png') });
      await t2.glide(3, tb.x + 5, tb.y + 3, 6);
      await sp1.page.waitForTimeout(160);
      await sp1.page.screenshot({ path: path.join(SHOTS, 'input-throw-off.png') });
      await t2.upAll();
      await sp1.ctx.close();
      const sp2 = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, '?interact=1&throw=1&demo=1&panel=0&left=1');
      await sp2.page.waitForTimeout(700);
      await sp2.page.screenshot({ path: path.join(SHOTS, 'input-lefthanded.png') });
      await sp2.ctx.close();
      const sp3 = await open({ viewport: { width: 750, height: 342 }, hasTouch: true, isMobile: true }, '?interact=1&demo=1&panel=0');
      await sp3.page.waitForTimeout(700);
      await sp3.page.screenshot({ path: path.join(SHOTS, 'input-750x342.png') });
      await sp3.ctx.close();
    }
    await ctx.close();
  }

  // =================================================================== layout sweep (sizes x scales x hands)
  {
    console.log('--- layout sweep');
    const { ctx, page } = await open({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }, '?interact=1&throw=1&panel=0');
    const sizes = [[844, 390], [750, 342], [667, 375], [640, 360], [568, 320], [932, 430], [1024, 768], [1280, 720],
      [390, 844], [360, 640], [375, 667], [414, 896], [390, 664], [768, 1024]];
    const bad = [];
    let n = 0;
    for (const [w, h] of sizes) {
      await page.setViewportSize({ width: w, height: h });
      for (const scale of [0.8, 1, 1.3]) {
        for (const left of [false, true]) {
          await page.evaluate(([scale, left]) => __tt.Input.setLayout({ scale, leftHanded: left }), [scale, left]);
          await frames(page, 2);
          const L = await tt(page, () => ({ w: __tt.Input.getLayout().w, h: __tt.Input.getLayout().h }));
          const p = await layoutProblems(page, true);
          n++;
          if (L.w !== w || L.h !== h) bad.push(`${w}x${h}: layout not refreshed (${L.w}x${L.h})`);
          if (p.length) bad.push(`${w}x${h} s${scale}${left ? ' L' : ''}: ${p.join(', ')}`);
          const cp = await captionProblems(page);
          if (cp.length) bad.push(`${w}x${h} s${scale}${left ? ' L' : ''} captions: ${cp.join(', ')}`);
        }
      }
    }
    check(`layout sweep: ${n} configs on-screen, no overlaps, HUD regions clear, captions readable`, bad.length === 0, bad.slice(0, 12).join(' | '));
    await ctx.close();
  }

  // =================================================================== portrait phone 390x844
  {
    console.log('--- portrait phone 390x844 (touch)');
    const { ctx, page } = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: IPHONE_UA }, '?interact=1&throw=1');
    const cdp = await ctx.newCDPSession(page);
    const tp = touchpad(cdp);
    const pl = await layoutProblems(page, true);
    check('portrait layout: all buttons on-screen, none overlapping, HUD bands clear', pl.length === 0, pl.join('; '));
    const dm = await domMatchesLayout(page);
    check('portrait: DOM rects match getLayout()', dm.length === 0, dm.join(','));
    const P = await tt(page, () => { const L = __tt.Input.getLayout(); return { L, rects: __tt.buttonRects() }; });
    const L = P.L;
    check('portrait: sticks live in the lower 45% (split at the centre)', L.portrait && near(L.moveZone.y, 844 * 0.55, 1) && L.moveZone.w === 195 && L.aimZone.x === 195);
    const grid = ['reload', 'swap', 'heal', 'interact'].every((k) => L.buttons[k].x > 195 && L.buttons[k].y < L.hints.aim.y - L.hints.aim.r);
    const sprintAbove = ['sprint', 'sneak'].every((k) => L.buttons[k].x < 195 && L.buttons[k].y < L.hints.move.y - L.hints.move.r);
    const tops = L.buttons.pause.y < 60 && L.buttons.inventory.y < 60 && L.buttons.map.y < 130;
    check('portrait: 2-column grid above the right stick, sprint/sneak above the left, system buttons on top', grid && sprintAbove && tops);
    const rectsOk = Object.values(P.rects).every((r) => r.x >= 0 && r.y >= 0 && r.x + r.w <= 390 && r.y + r.h <= 844);
    check('portrait: DOM rects inside the viewport', rectsOk);
    await tt(page, () => __tt.reset());
    await tp.down(1, 100, 760); await tp.glide(1, 100, 720);
    await tp.down(2, 300, 780); await tp.glide(2, 340, 780);
    await frames(page, 3);
    let s = await st(page);
    check('portrait: left-half touch moves, right-half touch aims + fires', s.move.y < -0.7 && s.aimActive && s.fire && s.aim.x > 0.7, JSON.stringify({ m: s.move, a: s.aim }));
    await tp.upAll();
    await frames(page);
    await tp.down(3, 200, 250); await tp.glide(3, 240, 250);
    await frames(page, 2);
    s = await st(page);
    check('portrait: touches in the upper screen are ignored', s.moveMag === 0 && !s.aimActive);
    await tp.upAll();
    const rl = L.buttons.reload;
    await tt(page, () => __tt.reset());
    await page.waitForTimeout(250);
    await tp.down(4, rl.x, rl.y); await tp.up(4);
    await frames(page, 3);
    const c = await tt(page, () => __tt.counts.reload || 0);
    check('portrait: grid button press', c === 1, c);
    const pt = L.buttons.throw;
    await tp.down(5, pt.x, pt.y); await tp.glide(5, 386, pt.y, 6);
    await frames(page, 2);
    s = await st(page);
    const outw = s.throwAim.x;
    await tp.glide(5, pt.x - 84, pt.y, 6);
    await frames(page, 2);
    s = await st(page);
    const inw = s.throwAim.x;
    await tp.up(5);
    await frames(page, 3);
    check('portrait: the whole range fits between the throw button and the screen edge', near(outw, 1, 0.02) && near(inw, -1, 0.02) && (await tt(page, () => __tt.counts.throw || 0)) === 1, r2(outw) + ' / ' + r2(inw));
    if (opt.shots) {
      const sp = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, userAgent: IPHONE_UA }, '?interact=1&throw=1&demo=1&panel=0');
      await sp.page.waitForTimeout(700);
      await sp.page.screenshot({ path: path.join(SHOTS, 'input-portrait.png') });
      const cd = await sp.ctx.newCDPSession(sp.page);
      const t3 = touchpad(cd);
      await t3.down(1, 110, 730); await t3.glide(1, 140, 700, 6);
      await t3.down(2, 290, 740); await t3.glide(2, 300, 700, 6);
      await sp.page.waitForTimeout(160);
      await sp.page.screenshot({ path: path.join(SHOTS, 'input-portrait-active.png') });
      await t3.upAll();
      await sp.ctx.close();
      const sq = await open({ viewport: { width: 360, height: 640 }, hasTouch: true, isMobile: true }, '?interact=1&throw=1&demo=1&panel=0');
      await sq.page.waitForTimeout(700);
      await sq.page.screenshot({ path: path.join(SHOTS, 'input-360x640.png') });
      await sq.ctx.close();
    }
    await ctx.close();
  }

  // =================================================================== desktop keyboard + mouse
  {
    console.log('--- desktop 1280x720 (keyboard + mouse)');
    const { ctx, page } = await open({ viewport: { width: 1280, height: 720 } });
    let s = await st(page);
    const cls = await tt(page, () => document.querySelector('.tc-layer').className);
    check('desktop: starts in desktop mode, touch controls hidden', !s.touch && !/is-show/.test(cls), cls);

    await page.mouse.move(900, 200);
    await frames(page, 2);
    s = await st(page);
    check('mouse: position in root CSS px + active', s.mouse.active && near(s.mouse.x, 900, 0.5) && near(s.mouse.y, 200, 0.5), JSON.stringify(s.mouse));
    await tt(page, () => __tt.reset());
    await page.mouse.down();
    await frames(page, 3);
    s = await st(page);
    const fireDown = s.fire;
    await page.mouse.move(950, 260);
    await frames(page, 2);
    await page.mouse.up();
    await frames(page, 2);
    s = await st(page);
    const edges = await tt(page, () => __tt.edgeCount);
    check('mouse: LMB fire while held, one fireEdge, released on up', fireDown && !s.fire && edges === 1, 'edges=' + edges);
    // a click shorter than a frame still fires once (latched)
    await tt(page, () => __tt.reset());
    await page.mouse.down(); await page.mouse.up();
    await frames(page, 3);
    const quick = await tt(page, () => ({ f: __tt.fireFrames, e: __tt.edgeCount }));
    check('mouse: very short click still produces one fire frame + edge', quick.f >= 1 && quick.e === 1, JSON.stringify(quick));
    // clicking a HUD button (above the layer) must not fire
    const hb = await page.evaluate(() => { const r = document.querySelector('#hud button').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await tt(page, () => __tt.reset());
    await page.mouse.move(hb.x, hb.y);
    await page.mouse.down();
    await frames(page, 2);
    s = await st(page);
    await page.mouse.up();
    // undo the toggled panel button (left-handed) to keep the layout default
    await page.evaluate(() => __tt.Input.setLayout({ leftHanded: false }));
    check('mouse: press on a HUD button does not fire', !s.fire && (await tt(page, () => __tt.fireFrames)) === 0);
    await page.mouse.move(640, 360);
    await tt(page, () => __tt.reset());
    await page.mouse.wheel(0, 120);
    await frames(page, 3);
    const wh = await tt(page, () => __tt.counts.swap || 0);
    check('mouse wheel: swap once per notch', wh === 1, wh);

    // the throw: G held, let go; Esc or the right mouse button calls it off; T or the wheel = next kind
    await tt(page, () => __tt.reset());
    await page.keyboard.down('KeyG');
    await frames(page, 3);
    s = await st(page);
    const gOn = s.throwAim.on && s.mouse.active;
    await page.waitForTimeout(240);
    await page.mouse.wheel(0, 120);
    await frames(page, 2);
    await page.keyboard.up('KeyG');
    await frames(page, 3);
    const g1 = await tt(page, () => ({ ...__tt.counts }));
    await page.keyboard.down('KeyG'); await frames(page, 2);
    await page.keyboard.press('Escape'); await frames(page, 2);
    s = await st(page);
    const gEsc = s.throwAim.on;
    await page.keyboard.up('KeyG'); await frames(page, 2);
    await page.keyboard.down('KeyG'); await frames(page, 2);
    await page.mouse.click(640, 360, { button: 'right' }); await frames(page, 2);
    s = await st(page);
    const gRight = s.throwAim.on;
    await page.keyboard.up('KeyG'); await page.keyboard.press('KeyT');
    await frames(page, 3);
    const g2 = await tt(page, () => ({ ...__tt.counts, fire: __tt.fireFrames }));
    check('keyboard: G held aims, let go throws; the wheel meanwhile and T take the next kind', gOn && g1.throw === 1 && g1.throwNext === 1 && !g1.swap && g2.throwNext === 2, JSON.stringify({ gOn, g1, g2 }));
    check('keyboard: Esc and the right mouse button call the throw off (no pause menu, no shot)', !gEsc && !gRight && g2.throw === 1 && !g2.pause && g2.fire === 0, JSON.stringify(g2));

    // keyboard
    await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    await tt(page, () => __tt.reset());
    await page.keyboard.down('KeyW');
    await frames(page, 2);
    s = await st(page);
    const up1 = near(s.move.y, -1, 0.001) && s.move.x === 0;
    await page.keyboard.down('KeyD');
    await frames(page, 2);
    s = await st(page);
    check('keyboard: W -> (0,-1); W+D -> normalised diagonal', up1 && near(s.move.x, Math.SQRT1_2, 0.001) && near(s.move.y, -Math.SQRT1_2, 0.001) && near(s.moveMag, 1, 0.001), JSON.stringify(s.move));
    await page.keyboard.down('ShiftLeft');
    await frames(page, 2);
    s = await st(page);
    const sh = s.sprint;
    await page.keyboard.up('ShiftLeft');
    await page.keyboard.up('KeyW'); await page.keyboard.up('KeyD');
    await page.keyboard.down('ArrowLeft');
    await frames(page, 2);
    s = await st(page);
    check('keyboard: Shift sprint while held; arrows move', sh && near(s.move.x, -1, 0.001));
    await page.keyboard.up('ArrowLeft');
    await frames(page);
    await tt(page, () => __tt.reset());
    await page.keyboard.down('KeyR');
    await page.keyboard.down('KeyR');   // auto-repeat (repeat: true)
    await page.keyboard.down('KeyR');
    await page.keyboard.up('KeyR');
    await page.keyboard.press('Tab');
    await page.keyboard.press('KeyQ');
    await page.keyboard.press('KeyH');
    await page.keyboard.press('KeyF');
    await page.keyboard.press('KeyM');
    await page.keyboard.press('Escape');
    await frames(page, 3);
    const kc = await tt(page, () => ({ c: __tt.counts, focus: document.activeElement === document.body }));
    check('keyboard: R once despite auto-repeat; Tab/Q/H/F/M/Esc map to actions', kc.c.reload === 1 && kc.c.inventory === 1 && kc.c.swap === 1 && kc.c.heal === 1 && kc.c.interact === 1 && kc.c.map === 1 && kc.c.pause === 1, JSON.stringify(kc.c));
    check('keyboard: Tab default prevented (focus did not move)', kc.focus);
    await page.keyboard.press('KeyC');
    await frames(page, 2);
    s = await st(page);
    const cOn = s.sneak;
    await page.keyboard.press('KeyC');
    await frames(page, 2);
    const cOff = !(await st(page)).sneak;
    await page.keyboard.down('KeyC');
    await page.waitForTimeout(320);
    const cHeld = (await st(page)).sneak;
    await page.keyboard.up('KeyC');
    await frames(page, 2);
    const cEnd = !(await st(page)).sneak;
    await page.keyboard.down('ControlLeft');                     // Ctrl does nothing any more: with W it would close the tab
    await frames(page, 2);
    s = await st(page);
    await page.keyboard.up('ControlLeft');
    check('keyboard: C toggles sneak, held it sneaks as long as it is held; Ctrl does nothing', cOn && cOff && cHeld && cEnd && !s.sneak, JSON.stringify({ cOn, cOff, cHeld, cEnd, ctrl: s.sneak }));
    // the right mouse button aims without firing, also while the left one is pressed and let go
    await tt(page, () => __tt.reset());
    await page.mouse.move(900, 300);
    await page.mouse.down({ button: 'right' });
    await frames(page, 2);
    const ra = await st(page);
    await page.mouse.down();
    await frames(page, 2);
    const rb0 = await st(page);
    await page.mouse.up();
    await frames(page, 2);
    const rc = await st(page);
    await page.mouse.up({ button: 'right' });
    await frames(page, 2);
    const rd = await st(page);
    check('mouse: the right button held aims without firing, the left one fires meanwhile', ra.aimActive && !ra.fire && rb0.aimActive && rb0.fire && rc.aimActive && !rc.fire && !rd.aimActive && !rd.fire, JSON.stringify([ra, rb0, rc, rd].map((q) => [q.aimActive, q.fire])));
    // typing in an input is ignored
    await page.evaluate(() => { const i = document.createElement('input'); i.id = 'tmpin'; document.body.appendChild(i); i.focus(); });
    await tt(page, () => __tt.reset());
    await page.keyboard.press('KeyR');
    await page.keyboard.down('KeyW');
    await frames(page, 2);
    s = await st(page);
    await page.keyboard.up('KeyW');
    const typed = await tt(page, () => ({ r: __tt.counts.reload || 0, v: document.getElementById('tmpin').value }));
    check('keyboard: ignored while typing in an <input>', typed.r === 0 && s.moveMag === 0 && typed.v === 'rw', JSON.stringify(typed));
    await page.evaluate(() => document.getElementById('tmpin').remove());
    // disabled: only inventory / map / pause register
    await page.evaluate(() => __tt.Input.enable(false));
    await tt(page, () => __tt.reset());
    await page.keyboard.press('KeyR');
    await page.keyboard.press('KeyM');
    await page.keyboard.press('Tab');
    await page.keyboard.down('KeyW');
    await frames(page, 2);
    s = await st(page);
    await page.keyboard.up('KeyW');
    const dc = await tt(page, () => __tt.counts);
    check('enable(false): M/Tab still register, R and W do not', dc.map === 1 && dc.inventory === 1 && !dc.reload && s.moveMag === 0, JSON.stringify(dc));
    await page.evaluate(() => __tt.Input.enable(true));
    // root hidden (the game shows another screen): keys are left to the page, menus keep Tab / Space
    await page.evaluate(() => {
      document.getElementById('root').style.display = 'none';
      for (const id of ['tb1', 'tb2']) { const b = document.createElement('button'); b.id = id; b.textContent = id; document.body.appendChild(b); }
      document.getElementById('tb1').focus();
    });
    await tt(page, () => __tt.reset());
    await page.keyboard.press('Tab');
    await page.keyboard.press('KeyR');
    await page.keyboard.press('KeyM');
    await frames(page, 2);
    const hid = await tt(page, () => ({ focus: document.activeElement && document.activeElement.id, n: Object.keys(__tt.counts).length }));
    await page.evaluate(() => { document.getElementById('root').style.display = ''; for (const id of ['tb1', 'tb2']) document.getElementById(id).remove(); });
    await frames(page, 3);
    check('root hidden (other screen): keys ignored, Tab moves focus normally', hid.focus === 'tb2' && hid.n === 0, JSON.stringify(hid));
    // showOnDesktop
    await page.evaluate(() => __tt.Input.setLayout({ showOnDesktop: true }));
    await frames(page, 2);
    const sd = await tt(page, () => document.querySelector('.tc-layer').className);
    const rb = await btnCentre(page, 'reload');
    await tt(page, () => __tt.reset());
    await page.mouse.move(rb.x, rb.y);
    await page.mouse.down(); await page.mouse.up();
    await frames(page, 3);
    const sdc = await tt(page, () => ({ r: __tt.counts.reload || 0, f: __tt.fireFrames }));
    check('showOnDesktop: controls visible; mouse click on a button presses it (no fire)', /is-show/.test(sd) && sdc.r === 1 && sdc.f === 0, JSON.stringify(sdc));
    await ctx.close();
  }
} catch (e) {
  check('test harness', false, e.stack || e.message);
} finally {
  check('no page errors', pageErrors.length === 0, pageErrors.slice(0, 3).join(' | '));
  await browser.close();
  if (server && !opt.keep) server.kill();
}

console.log(`\n${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
