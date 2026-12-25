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
await page.addInitScript(() => { const make = document.createElement; window.__cvs = []; Document.prototype.createElement = function (t, ...a) { const e = make.call(this, t, ...a); if (e instanceof HTMLCanvasElement) window.__cvs.push(e); return e; }; });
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
const card = () => page.evaluate(() => document.querySelector('.hud-wp').innerText.replace(/\s+/g, ' ').trim()), armed = await card();
await page.evaluate(() => { const p = window.__fog.G.raid.player, l = p.inv; window.__guns = [l.primary, l.secondary]; l.primary = l.secondary = null; p.syncFromInv(); }); await page.waitForTimeout(300); const bare = await card();
await page.evaluate(() => { const p = window.__fog.G.raid.player, l = p.inv; [l.primary, l.secondary] = window.__guns; p.syncFromInv(); }); await page.waitForTimeout(300);
ok('without a weapon the card shows no number of rounds, and with it again the right one', /\d/.test(armed) && /武器なし/.test(bare) && !/\d/.test(bare) && (await card()).match(/\d+/)?.[0] === armed.match(/\d+/)?.[0], [armed, bare, await card()]);
// warnings: what the canvas shows is counted, not looked at
const dbg = () => page.evaluate(async () => (await import('/js/ui/hud.js')).HUD._dbg());
await page.evaluate(async () => {
  const r = window.__fog.G.raid, p = r.player, { ITEMS } = await import('/js/data/items.js'), d = Object.values(ITEMS).find((q) => q.kind === 'frag'), foe = r.actors.find((a) => a !== p && !a.dead);
  p.god = true; foe.x = p.x - 200; foe.y = p.y;
  r.thrown.length = 0;                       // his own from above may lie close by, where a wall stopped it
  r.thrown.push({ id: 9001, d, kind: 'frag', x: p.x - 40, y: p.y, sx: p.x - 40, sy: p.y, tx: p.x - 40, ty: p.y, t: 0.3, fly: 0.2, fuse: 3, by: foe, landed: true, z: 0 });
  r.clouds.push({ id: 9002, kind: 'fire', x: p.x + 20, y: p.y, r: 70, R: 70, t: 2, dur: 5, by: foe, dps: 0.0001, next: 99 });
  (await import('/js/core/events.js')).emit('radio', { a: foe, phase: 'start' });
});
await page.waitForTimeout(250);
let w = await dbg(); ok('a grenade close by, fire underfoot and a radio call are shown', w.danger.nades === 1 && w.danger.cloud === 'fire' && w.danger.radio, w.danger);
await page.waitForTimeout(6500);
w = await dbg(); ok('and gone when they are over', w.danger.nades === 0 && !w.danger.cloud && !w.danger.radio, w.danger);
// upright the thumb buttons stand beside the player: the marks keep off him, off the buttons and off each other, from every side
await page.setViewportSize({ width: 390, height: 844 }); await page.waitForTimeout(900);
const crowd = [];
for (let k = 0; k < 8; k++) crowd.push(...await page.evaluate(async (k) => {
  const F = window.__fog, r = F.G.raid, p = r.player, { ITEMS } = await import('/js/data/items.js'), d = Object.values(ITEMS).find((q) => q.kind === 'frag'), foe = r.actors.find((a) => a !== p && !a.dead);
  const c = Math.cos(k * Math.PI / 4 + 0.2), s = Math.sin(k * Math.PI / 4 + 0.2);
  foe.x = p.x + c * 220; foe.y = p.y + s * 220; r.thrown.length = 0;
  r.thrown.push({ id: 9100 + k, d, kind: 'frag', x: p.x + c * 70, y: p.y + s * 70, sx: p.x, sy: p.y, tx: p.x + c * 70, ty: p.y + s * 70, t: 0.3, fly: 0.2, fuse: 3, by: foe, landed: true, z: 0 });
  (await import('/js/core/events.js')).emit('radio', { a: foe, phase: 'start' });
  await new Promise((q) => setTimeout(q, 120));
  const m = (await import('/js/ui/hud.js')).HUD._dbg().danger.marks, cam = r.cam, me = [(p.x - cam.x) * cam.zoom + cam.vw / 2, (p.y - cam.y) * cam.zoom + cam.vh / 2], bad = [];
  if (m.length !== 2) bad.push([k, 'marks', m.length]);
  m.forEach(([x, y, q], i) => {
    if (Math.hypot(x - me[0], y - me[1]) < q + 16) bad.push([k, i, 'on the player']);
    for (const b of Object.values(F.Input.getLayout().buttons)) if (b.visible && Math.hypot(x - b.x, y - b.y) < q + b.r - 2) bad.push([k, i, 'on a button']);
    for (const [u, v, o] of m.slice(0, i)) if (Math.hypot(x - u, y - v) < q + o - 2) bad.push([k, i, 'on another mark']);
  });
  r.thrown.length = 0; return bad;
}, k));
ok('upright: the marks of a grenade and a call are clear of the player, the buttons and each other', !crowd.length, crowd);
await page.setViewportSize({ width: 667, height: 375 }); await page.waitForTimeout(900);
// the map: where the keys fit, the rumour, the jobs
const known = () => page.evaluate(() => { const e = document.querySelector('.hm-scroll'); return { text: document.querySelector('.hm-more').textContent, rows: document.querySelectorAll('.hm-row').length, more: e.classList.contains('more'), top: e.scrollTop, side: document.querySelector('.hm-side').scrollHeight <= document.querySelector('.hm-side').clientHeight + 1 }; });
const told = await page.evaluate(async () => {
  const F = window.__fog, r = F.G.raid, pr = F.G.profile, { LOCKS, LOCK_BY_ID } = await import('/js/data/locks.js'), { isLocked } = await import('/js/raid/lock.js'), id = r.map.id, { ITEMS } = await import('/js/data/items.js');
  const [a, b2] = r.containers.filter(isLocked).filter((c) => LOCK_BY_ID[c.lock.id].tier === 1).slice(0, 2), rum = r.containers.find((c) => isLocked(c) && LOCK_BY_ID[c.lock.id].tier === 3);
  for (const g of r.player.carriedGrids()) g.items.length = Math.min(g.items.length, 2);
  for (const c of [a, b2]) __give((d) => d.type === 'key' && d.lock === c.lock.id);
  __give((d) => d.type === 'key' && d.lock && !d.lock.startsWith(id) && d.lock !== 'any');
  const it = Object.values(ITEMS).find((d) => d.rarity === 6 && !d.map); pr.rumor = { id: it.id, map: id, lock: rum.lock.id, until: 99 };
  // a job that wants the loot of one raid: the map says how much he carries by now
  const { ALL_TASKS } = await import('/js/data/tasks.js'), job = ALL_TASKS.find((t) => t.goal.type === 'loot_value' && (t.goal.map || 'port') === id) || ALL_TASKS.find((t) => t.goal.type === 'loot_value');
  pr.tasks[job.id] = { state: 'active', progress: 0 }; __give((d) => d.type === 'valuable' && d.value > 900);
  window.__a = a; return { name: it.name, zone: LOCK_BY_ID[rum.lock.id].zone, haul: r.foundLoot().value.toLocaleString('ja-JP') + '/' + job.goal.n.toLocaleString('ja-JP') };
});
const mb = await btn('map'); await page.touchscreen.tap(mb.x, mb.y); await page.waitForTimeout(500);
let kn = await known(), kd = (await dbg()).know;
ok('map: two boxes for the keys in the bag, one key for elsewhere, the rumour with its area, jobs', kn.rows === 2 && kn.text.includes('ほかの地区の鍵　1本') && kn.text.includes(told.name) && kn.text.includes(told.zone) && kd.keys === 2 && kd.rumor === told.zone && kd.jobs > 0, [kn, kd, told]);
ok('map: the job that wants loot says how much is carried', !told.haul.startsWith('0/') && kn.text.includes(told.haul), [told.haul, kn.text.slice(-160)]);
ok('map: the list scrolls and says so', kn.more && kn.side, kn);
const sc = await page.evaluate(() => { const r = document.querySelector('.hm-scroll').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
await page.touchscreen.tap(...sc); await page.waitForTimeout(200); ok('map: a tap on the list leaves it open', (await dbg()).mapOn);
await page.evaluate(() => { __a.lock.open = true; }); await page.waitForTimeout(500); ok('map: an opened box is gone', (await known()).rows === 1);
// nearer and further off: the buttons, a drag, two fingers (tests/mapview.test.mjs has the sums)
const chart = () => page.evaluate(() => { const q = (s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); }, F = window.__fog; return { on: F.HUD.mapOpen(), near: F.HUD.mapNear(), win: q('.hm-view'), cv: q('.hm-cv'), me: q('.hm-me'), in: q('.hm-in'), out: q('.hm-out'), end: document.querySelector('.hm-in').disabled, bar: !document.querySelector('.hm-bar').hidden }; });
const center = (r) => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], filled = (c) => c.cv[0] <= c.win[0] && c.cv[1] <= c.win[1] && c.cv[2] >= c.win[2] - 1 && c.cv[3] >= c.win[3] - 1;
const cdp = await ctx.newCDPSession(page), fingers = async (from, to) => { const send = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) }); await send('touchStart', from); for (let i = 1; i <= 8; i++) { await send('touchMove', from.map(([x, y], k) => [x + (to[k][0] - x) * i / 8, y + (to[k][1] - y) * i / 8])); await page.waitForTimeout(16); } await send('touchEnd', []); await page.waitForTimeout(120); };
const c0 = await chart(); for (let i = 0; i < 6; i++) { await page.touchscreen.tap(...center(c0.in)); await page.waitForTimeout(90); } const c1 = await chart(), [wx, wy] = center(c1.win), [ex, ey] = center(c1.me);
ok('map: + makes it larger, around the player, with a scale of its own', !c0.near && !c0.bar && c1.on && c1.near && c1.end && c1.bar && filled(c1) && ex >= c1.win[0] && ex <= c1.win[2] && ey >= c1.win[1] && ey <= c1.win[3], { c0, c1 });
await fingers([[wx, wy]], [[wx - 90, wy - 60]]); const ca = await chart(); await fingers([[wx, wy]], [[wx + 90, wy + 60]]); await fingers([[wx, wy]], [[wx + 90, wy + 60]]); const c2 = await chart();
ok('map: a drag moves it and leaves it open', ca.on && c2.on && filled(ca) && filled(c2) && c2.me[0] > ca.me[0] && c2.me[1] > ca.me[1], { c1, ca, c2 });
await fingers([[wx - 90, wy], [wx + 90, wy]], [[wx - 12, wy], [wx + 12, wy]]); const c3 = await chart(); ok('map: two fingers together make it smaller, as far as the whole', c3.on && !c3.near && String(c3.cv) === String(c0.cv), { c0, c3 });
await page.touchscreen.tap(...center(c0.in)); await page.waitForTimeout(90); await page.touchscreen.tap(...center(c0.out)); await page.waitForTimeout(90); ok('map: − goes back', !(await chart()).near && (await chart()).on);
const mx = await page.evaluate(() => { const r = document.querySelector('.hm-x').getBoundingClientRect(); return [r.x + 22, r.y + 22]; });
await page.touchscreen.tap(...mx); await page.waitForTimeout(200); ok('map closed', !(await dbg()).mapOn);
// the opening card of every place, each in another weather: where, how long, how far one sees, all the ways out
const { MAPS } = await import('../js/data/maps.js'), { WEATHER } = await import('../js/config.js');
const pairs = Object.values(MAPS).map((m, i) => [m.id, Object.keys(WEATHER)[i % Object.keys(WEATHER).length]]);
for (const [map, fog] of pairs) {
  const card = await page.evaluate(async ([map, fog]) => {
    const F = window.__fog, p = F.G.profile, wait = (ms) => new Promise((q) => setTimeout(q, ms));
    F.extract(); for (let i = 0; i < 80 && F.G.screen !== 'result'; i++) await wait(100);
    p.level = 20; p.xp = 1e6; p.flags.map = map; F.G.params.fog = fog; F.App.show('hub'); await wait(200);
    await F.App.startRaid({ skipChecks: true }); await wait(300);
    const e = document.querySelector('.hud-intro'), r = F.G.raid;
    return { on: !e.hidden, map: r.map.id, fog: r.cond.fog, sight: Math.round((r.view?.R || r.cond.visRange) / 32), text: e.innerText, over: e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 };
  }, [map, fog]);
  ok('opening card: ' + MAPS[map].name + ', ' + WEATHER[fog].label, card.on && !card.over && card.map === map && card.fog === fog && [MAPS[map].name, '天候 ' + WEATHER[fog].label, '視界 ' + card.sight + 'm', ...MAPS[map].extracts.map((x) => x.name)].every((t) => card.text.includes(t)), card);
}
ok('four places and four kinds of weather', pairs.length === 4 && new Set(pairs.map((x) => x[1])).size === 4, pairs);
await page.evaluate(() => { const r = window.__fog.G.raid; r.quiet = 1e9; r.player.god = true; });
// allocation and layout per frame
const cost = await page.evaluate(async () => { const { HUD } = await import('/js/ui/hud.js'), r = window.__fog.G.raid; let reads = 0; for (const k of ['offsetHeight', 'offsetWidth', 'clientWidth', 'scrollWidth']) { const P = k.startsWith('off') ? HTMLElement.prototype : Element.prototype, d = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(P, k, { configurable: true, get() { reads++; return d.get.call(this); } }); }
  const t0 = performance.now(); for (let i = 0; i < 3000; i++) HUD.update(r, 0.016); return { ms: (performance.now() - t0) / 3000, reads }; });
ok('cost of a frame of the HUD', cost.ms < 1 && cost.reads < 20, cost);
// in the background iOS may throw canvases away: whatever is drawn after the return has to have been painted again
const lost = await page.evaluate(async () => {
  const { ITEMS } = await import('/js/data/items.js'), r = window.__fog.G.raid, p = r.player, wait = (ms) => new Promise((q) => setTimeout(q, ms));
  ['smoke', 'fire'].forEach((k, i) => r.clouds.push({ id: 900 + i, kind: k, d: Object.values(ITEMS).find((d) => d.type === 'throw' && d.kind === k), x: p.x + 60 - 120 * i, y: p.y, r: 50, R: 50, t: 2, dur: 60, by: null, dps: 0, next: 1e9 }));
  const [a, c] = r.actors.filter((a) => a !== p && !a.dead); a.x = p.x + 20; a.y = p.y - 60; c.x = p.x - 30; c.y = p.y + 30; r.kill(c, p); await wait(700);
  const hide = (h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); };
  hide(true);
  const gone = new Set(window.__cvs), out = {}, P = CanvasRenderingContext2D.prototype;
  for (const c of gone) { const g = c.getContext('2d'); if (g) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.restore(); } }
  for (const k of ['fill', 'stroke', 'fillRect', 'fillText', 'putImageData', 'drawImage']) { const f = P[k]; P[k] = function (...a) {
    if (k === 'drawImage' && gone.has(a[0])) { const at = new Error().stack.split('\n')[2].trim().replace(/http.*\/js\//, ''); out[at] = (out[at] || 0) + 1; } else gone.delete(this.canvas);
    return f.apply(this, a); }; }
  hide(false); await wait(1500); return { n: window.__cvs.length, out };
});
ok('back from the background: nothing is drawn that the phone has thrown away', lost.n > 40 && !Object.keys(lost.out).length, lost);
// several people in one raid: what stops it alone (the menu, a question, a hidden page) no longer does, a mate gets none of the marks of an enemy, and the receiver runs with him
for (const [n, q] of [[2, 'dev=1&party=2'], [1, 'dev=1'], [1, 'party=2']]) {
  await page.goto('http://localhost:' + port + '/index.html?seed=73&' + q, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__fogBooted);
  const got = await page.evaluate(async () => {
    const { G } = await import('/js/core/state.js'), { App } = await import('/js/core/app.js'), { HUD } = await import('/js/ui/hud.js'), { ITEMS } = await import('/js/data/items.js'), { modal } = await import('/js/ui/dialog.js'), wait = (ms) => new Promise((q) => setTimeout(q, ms));
    G.profile.flags.tutorial = false; Object.assign(G.profile.settings, { tips: false, vol: 0 }); App.applySettings(); await App.startRaid({ skipChecks: true }); await wait(400);
    const r = G.raid, me = r.player, mate = r.party[1], goes = async () => { await wait(150); const t = r.t; await wait(300); return r.t > t; }, close = async () => { document.querySelector('.dlg .primary').click(); await wait(300); };
    const hide = (h) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => h }); document.dispatchEvent(new Event('visibilitychange')); };
    r.quiet = 1e9; me.god = true; const out = { people: r.party.length, on: await goes() };
    modal('?'); out.question = await goes(); await close();
    hide(true); out.hidden = await goes(); hide(false); out.menu = await goes(); out.says = document.querySelector('.dlg').textContent.includes('時間も敵も止まります'); await close(); out.after = await goes();
    if (!mate) return out;
    const { x: gx, y: gy } = mate, s = r.signal, says = async (at) => { Object.assign(mate, at); await wait(250); return document.querySelector('.ht-name').textContent; };
    s.tracking = true; s.phase = 'receiving'; out.radio = [await says({ x: s.radio.x, y: s.radio.y }), await says({ x: gx, y: gy })].join(); s.tracking = false; s.phase = 'idle';
    // whoever is looked at stands four tiles before me with nothing behind him, what he threw lies beside me
    let x, y; for (let a = 0; a < 6.3; a += 0.1) { x = me.x + Math.cos(a) * 128; y = me.y + Math.sin(a) * 128; if (!r.map.rayBullet(me.x, me.y, 2 * x - me.x, 2 * y - me.y, me.x, me.y).hit) break; }
    const P = CanvasRenderingContext2D.prototype, arc = P.arc, d = Object.values(ITEMS).find((d) => d.kind === 'frag'); me.face = me.aim = Math.atan2(y - me.y, x - me.x);
    const gun = me.weapons[me.wi]; gun.p = { ...gun.p, tac: 'tac_h_saikoro' }; me.syncFromInv();   // with a laser: its dot lies on an enemy, a mate stops neither it nor my rounds
    const marks = async (by) => {
      let rings = 0, dots = 0; P.arc = function (u, v, k, ...a) { const d = Math.hypot(u - by.x, v - by.y); if (d < 1 && k > by.r + 3) rings++; if (k < 4 && Math.abs(d - by.r) < 2) dots++; return arc.call(this, u, v, k, ...a); };
      by.x = x; by.y = y; by.vx = by.vy = 0; Object.defineProperty(by, 'hurtT', { configurable: true, get: () => 0.01, set() {} });
      r.emitNoise(me.x + 900, me.y, 2000, 'shot', by); r.thrown.push({ id: 1, d, kind: 'frag', x: gx, y: gy, sx: x, sy: y, tx: gx, ty: gy, t: 0.3, fly: 0.2, fuse: 3, by, landed: true, z: 0 }); r.clouds.push({ id: 2, kind: 'fire', x: gx, y: gy, r: 70, R: 70, t: 2, dur: 5, by, dps: 0.0001, next: 99 });
      await wait(200); const h = HUD._dbg(); P.arc = arc; r.thrown.length = r.clouds.length = 0; Object.defineProperty(by, 'hurtT', { configurable: true, writable: true, value: 99 }); await wait(1500);
      return [h.pings, h.danger.nades, h.danger.cloud || '', rings > 0, dots > 0, by.seenByPlayer].join();
    };
    out.mate = await marks(mate); mate.x -= 400; out.foe = await marks(r.actors.find((a) => a.kind === 'ai' && !a.dead)); return out;
  });
  ok('party: ' + q, JSON.stringify(got) === JSON.stringify({ people: n, on: true, question: n > 1, hidden: n > 1, menu: n > 1, says: n < 2, after: true, ...(n > 1 && { radio: '受信中,受信中断', mate: '0,0,,false,false,true', foe: '1,1,fire,true,true,true' }) }), got);
}
await b.close(); server.kill(); process.exit(bad ? 1 : 0);
