// Two people in a real raid, in real pages: one falls, the other one sees it, runs there and helps him up, by keyboard, by controller and by finger; what stands
// on both screens meanwhile, and what does not (js/raid/down.js, js/ui/downui.js, js/ui/matesui.js). A phone held upright and a computer, each with a save of its
// own, over a stand-in for the room that takes 90 ms one way. Bad lines, three and four people, a change of whoever leads: tests/down.test.mjs, in node. Whether
// all of it fits on every screen: tests/hudlayout.mjs; here only on three.
// node tests/down.e2e.mjs [--port=9111] [--shots=dir]    (PASS/FAIL per check; exit 1 on a failure)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';
import { DOWNS, intoRaid, sweep } from './hudlayout.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9111)), SHOTS = arg('shots', ''), ORIGIN = 'http://localhost:' + PORT, T = 32;
let fails = 0;
const check = (ok, name, info) => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info === undefined || (ok && !SHOTS) ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n').slice(0, 3).join(' ') : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const browser = await chromium.launch(), errors = [], pages = [];
/** The channel of the stand-in for the room goes through this process: each of them has a browser context, and with that a save, of his own. */
const JOIN = `(() => { const l = [], B = window.BroadcastChannel; window.__hear = (m) => { for (const f of l) f({ data: m }); };
  window.BroadcastChannel = function (n) { return n === 'fakeroom' ? { postMessage: (m) => window.__post(m), addEventListener: (t, f) => l.push(f) } : new B(n); }; })();`;
async function open(name, o) {
  const ctx = await browser.newContext(o), p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => errors.push(name + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
  await ctx.exposeBinding('__post', (from, m) => { for (const q of pages) if (q !== p) q.evaluate((m) => window.__hear?.(m), m).catch(() => {}); });
  await ctx.addInitScript({ content: JOIN + inBrowser({ latency: 90, jitter: 15 }) });
  await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__fogBooted === true && window.__fog.G.screen === 'hub');
  pages.push(p);
  await p.evaluate(async () => {
    const { G, save } = window.__fog, { on } = await import('/js/core/events.js'); G.profile.flags.tutorial = false; G.profile.stats.raids = 7; G.profile.settings.vol = 0; save(G.profile);
    window.__told = []; for (const k of ['mate', 'down', 'up', 'help', 'raid_end']) on(k, (e) => window.__told.push(k + (e.phase ? ' ' + e.phase : '')));
    window.__room = await window.claude.use('room');
  });
  return p;
}
let nr = 0;
const shots = async (name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); const n = String(++nr).padStart(2, '0'); for (const [k, p] of Object.entries({ phone: a, pc: b })) await p.screenshot({ path: path.join(SHOTS, `${n}-${name}-${k}.png`) }); };

const a = await open('phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), b = await open('pc', { viewport: { width: 1280, height: 800 } });
for (const p of pages) await p.waitForFunction(() => window.__room.peers().length === 2);
const seats = await a.evaluate(() => window.__room.peers().map((p) => p.peer)), names = ['ミナト', '霧浜港の見張り番'];
const begun = await Promise.all(pages.map((p, me) => p.evaluate((g) => window.__fog.App.startParty({ ...g, room: window.__room }, () => {}), { map: 'port', seed: 20261224, trial: false, seats, me, names, raid: 5 })));
for (const p of pages) await p.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.G.raid.party.find((q) => q.remote).name && window.__fog.co.others[0].m.state);
// a street without anybody else in it: the one stands at its beginning, the other one 8 m farther on
const at = await a.evaluate(() => {
  const { map, player: p } = window.__fog.G.raid, free = (x, y) => { for (let i = -1; i <= 11; i++) for (let j = -1; j <= 1; j++) if (!map.walkable(x + i, y + j)) return false; return true; }, l = [];
  for (let y = 6; y < map.h - 6; y++) for (let x = 6; x < map.w - 16; x++) if (free(x, y)) l.push([x, y, Math.hypot(x - p.x / 32, y - p.y / 32)]);
  return l.sort((q, w) => q[2] - w[2])[0];
});
for (const [i, p] of pages.entries()) await p.evaluate(([x, y]) => {
  const r = window.__fog.G.raid; r.actors = r.actors.filter((q) => q.kind === 'player'); r.nextReinforce = r.supplyDropAt = 1e9; Object.assign(r.player, { x: x * 32 + 16, y: y * 32 + 16, vx: 0, vy: 0 });
}, [at[0] + (i ? 9 : 1), at[1]]);
await a.waitForTimeout(1500);

/** What stands on his screen about it, and how it is with him. */
const now = (p) => p.evaluate(() => {
  const $ = (s) => document.querySelector(s), vis = (e) => { if (!e || e.hidden || !e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const say = (s) => { const e = $(s); return vis(e) ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, F = window.__fog, r = F.G.raid, q = r.player, o = r.party.find((x) => x.remote), d = F.HUD._dbg(), B = F.Input.getLayout().buttons;
  return { state: r.state, down: q.down, dead: q.dead, x: q.x, y: q.y, left: r.lying?.left, share: ['head', 'chest'].map((k) => +(q.body.hp[k] / q.body.max[k]).toFixed(2)), bleed: q.bleed, helps: r.stats.helps, helping: !!r.helping, target: r.interactTarget?.type || null,
    card: say('.hud-down > .hd-in'), bar: say('.hud-wp'), out: vis($('.hd-out')) ? $('.hd-out').classList.contains('on') : null, sign: vis($('.hd-out .pg')), help: !!$('.hud-down.help'), asked: vis($('#modal.on > .dlg')) ? $('#modal > .dlg').innerText.replace(/\s+/g, ' ') : null,
    prompt: say('.hud-prompt'), ring: say('.hud-lock .hk-l'), msg: say('.hud-msg'), touch: Object.keys(B).filter((k) => B[k].visible).sort().join(), row: say('.mt-row'), lines: [...document.querySelectorAll('.ln')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()),
    o: { down: o.down, dead: o.dead, rest: o.rest, x: o.x, y: o.y }, mate: d.mates.mates[0], told: window.__told };
});
const fell = (p) => p.evaluate(() => window.__fog.die()), wait = (p, f, arg, ms = 9000) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false);
const lies = (p, v = true) => wait(p, (v) => window.__fog.G.raid.player.down === v, v), sees = (p, v = true) => wait(p, (v) => window.__fog.G.raid.party.find((q) => q.remote).down === v, v), helped = (p) => wait(p, () => !!window.__fog.G.raid.lying?.by);
const button = (p, k) => p.evaluate((k) => { const q = window.__fog.Input.getLayout().buttons[k]; return q.visible ? [q.x, q.y] : null; }, k), tap = async (p, k) => { const q = await button(p, k); if (q) await p.touchscreen.tap(...q); return !!q; };

let A = await now(a), B = await now(b);
check(begun.every(Boolean) && !A.card && !B.card && A.o.x - A.x === 8 * T, 'two in a real raid, 8 m from each other, and nothing on the screen about falling', [A.o.x - A.x, A.touch]);

// ------------------------------------------------------------------ he falls: what he sees
let t0 = Date.now(); await fell(a);
check(await wait(a, () => { const e = document.querySelector('.hud-down'); return e && !e.hidden; }) && Date.now() - t0 < 600, 'he falls, and it stands there at once', Date.now() - t0 + ' ms');
await a.locator('.hd-out').tap(); await a.waitForTimeout(400); A = await now(a); await shots('fallen');
check(A.down && !A.dead && A.state === 'play' && /^倒れた 仲間を待つ 残り ?4[45] ?秒 2 霧浜港の見張り番 8m$/.test(A.card), 'that he lies there and is not dead, how long, who is nearest and how far', A.card);
check(A.msg === '倒れた。仲間が助け起こせる' && !A.bar && A.touch === 'map,pause' && !A.asked && A.out === false && !A.sign, 'what belongs to the fight is gone, and a finger that was still at it gives nothing up', [A.msg, A.touch]);
await a.waitForTimeout(1300); await a.locator('.hd-out').tap(); await a.waitForTimeout(450); A = await now(a); await shots('asked');
check(/^あきらめますか？ 持ち込んだ装備と拾った物はすべて失われます（セーフポーチの中身を除く）。 待つ あきらめる$/.test(A.asked), 'the way out asks first', A.asked);
await a.locator('#modal .dlg button', { hasText: '待つ' }).tap(); await a.waitForTimeout(600); await tap(a, 'map'); await a.waitForTimeout(500);
const chart = await a.evaluate(() => [window.__fog.HUD.mapOpen(), document.querySelector('.mt-h').innerText.replace(/\s+/g, ' ').trim()]); await shots('chart');
await a.evaluate(() => { window.__fog.HUD.toggleMap(window.__fog.G.raid); window.__fog.InvUI.openRaid(window.__fog.G.raid); }); await a.waitForTimeout(200);
const bag = await a.evaluate(() => window.__fog.InvUI.isOpen()); A = await now(a);
check(A.down && !A.asked && chart[0] && /^仲間 倒れた 残り\d\d秒$/.test(chart[1]) && !bag && A.lines.includes('倒れている間は、所持品を開けない'), 'he waits on. The chart opens and says how long he has; the bag stays shut', [chart, bag, A.lines]);

// ------------------------------------------------------------------ what the other one sees, and helps him: with the keyboard
B = await now(b);
check(B.o.down && Math.abs(B.o.rest - A.left) < 1.6 && B.row === `1 ミナト 倒れた ${B.mate.rest}秒 8m` && B.mate.tag === 'name' && B.lines.some((l) => l.endsWith('ミナトが倒れた')), 'the other one is told who, how long and how far', [B.row, B.o.rest, A.left, B.lines]);
await b.keyboard.down('KeyA'); await wait(b, () => window.__fog.G.raid.interactTarget?.type === 'help'); await b.keyboard.up('KeyA'); await b.waitForTimeout(300); B = await now(b); await shots('beside');
check(B.prompt === 'F ミナトを助け起こす', 'beside him stands what to press', B.prompt);
await b.keyboard.press('KeyF'); t0 = Date.now(); const seen = await helped(a); await a.waitForTimeout(300); A = await now(a);
await a.evaluate(() => { const { map, player: p } = window.__fog.G.raid; window.__fog.Input.state.move.x = 1; }); await a.waitForTimeout(700); const A2 = await now(a); B = await now(b); await shots('helping');
check(seen && A.help && /^霧浜港の見張り番が ?助けている… そのまま待つ あと ?[45] ?秒$/.test(A.card) && A.out === null, 'he sees who is at work on him, and how long it takes', A.card);
check(A2.left === A.left, 'his time stands still meanwhile', [A.left, A2.left]);
check(B.helping && B.ring.startsWith('助け起こしている…') && !B.prompt, 'and the other one, that he is at it', B.ring);
const rose = await lies(a, false), took = (Date.now() - t0) / 1000; await a.waitForTimeout(200); A = await now(a); await sees(b, false); await b.waitForTimeout(150); B = await now(b); await shots('up');
check(rose && took > 4.8 && took < 6.6 && A.share.join() === '0.35,0.35' && !A.bleed && !A.card && A.bar && A.touch.includes('reload'), 'he is up after five seconds, hurt, and has his hands again', [took, A.share, A.touch]);
check(A.msg === '霧浜港の見張り番に助け起こされた' && B.helps === 1 && !B.o.down && B.told.includes('help up') && !/倒れた/.test(B.row), 'both are told', [A.msg, B.row, B.helps]);

// ------------------------------------------------------------------ the second time: with a controller, and broken off
await b.evaluate(() => {
  const pad = window.__pad = { id: 'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
  window.__stick = (x, y = 0) => { pad.axes[0] = x; pad.axes[1] = y; pad.timestamp++; }; window.__key = (i, on) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; pad.timestamp++; };
});
const stick = async (p, x, ms) => { await p.evaluate((x) => window.__stick(x), x); await p.waitForTimeout(ms); await p.evaluate(() => window.__stick(0)); }, cross = async (p, i = 0) => { await p.evaluate((i) => window.__key(i, true), i); await p.waitForTimeout(90); await p.evaluate((i) => window.__key(i, false), i); await p.waitForTimeout(90); };
await stick(b, 0.9, 120); await wait(b, () => window.__fog.Input.state.pad);
await fell(a); await sees(b); await wait(b, () => window.__fog.G.raid.interactTarget?.type === 'help'); await b.waitForTimeout(200); B = await now(b); const padSign = await b.evaluate(() => !!document.querySelector('.hud-prompt .pg, .hud-prompt .pgs svg')); await shots('pad');
await cross(b); const started = await helped(a); A = await now(a); await stick(b, 1, 900); const off = await wait(a, () => !window.__fog.G.raid.lying?.by); await a.waitForTimeout(500); const A3 = await now(a); B = await now(b);
check(padSign && started && off && !B.helping && B.told.includes('help cancel') && A3.left < A.left && /^倒れた 仲間を待つ/.test(A3.card), 'with the controller: ✕ begins, walking away ends it, and his time goes on', [padSign, started, off, A.left, A3.left]);
await stick(b, -1, 500); await wait(b, () => window.__fog.G.raid.interactTarget?.type === 'help'); await cross(b); await lies(a, false); await a.waitForTimeout(250); A = await now(a);
check(!A.down && !A.dead && A.lines.includes('次に倒れたら、もう助からない'), 'the second time he is told that it was the last one', A.lines);
await sees(b, false);

// ------------------------------------------------------------------ the other way round: with the finger; and giving up
await fell(b); await sees(a); await wait(a, () => window.__fog.G.raid.interactTarget?.type === 'help'); await a.waitForTimeout(300); A = await now(a); B = await now(b); await shots('finger');
const word = await a.evaluate(() => { const e = document.querySelector('.tc-btn-interact'); return [e.innerText.trim(), e.dataset.tone, e.classList.contains('is-hl')].join(); });
check(word === '助ける,care,true' && /^倒れた 仲間を待つ 残り ?4\d ?秒 1 ミナト \dm$/.test(B.card) && B.sign, 'on the phone it is a button that says so; whoever lies there has the sign of his controller at the way out', [word, B.card]);
await tap(a, 'interact'); const worked = await helped(b); await a.waitForTimeout(300); const stop = await a.evaluate(() => document.querySelector('.tc-btn-interact').innerText.trim()); await shots('finger-helping'); await lies(b, false); await sees(a, false); A = await now(a);
check(worked && stop === '中止' && A.helps === 1, 'and a finger is enough', [stop, A.helps]);
await b.waitForTimeout(300); await fell(b); await b.waitForTimeout(1700); await cross(b); await b.waitForTimeout(600); B = await now(b); await shots('giving-up'); const waits = !!B.asked;
await cross(b, 1); await b.waitForTimeout(700); B = await now(b); const stays = B.down && !B.asked; await cross(b); await b.waitForTimeout(600); await cross(b, 15); await cross(b); await wait(b, () => window.__fog.G.raid?.player.dead !== false); B = await now(b);
check(waits && stays && B.dead && !B.down && !B.card, 'with the controller: ✕ asks, ◯ stays, and right and ✕ give up', [waits, stays, B.state]);
await wait(a, () => window.__fog.G.raid.party.find((q) => q.remote).dead); await a.waitForTimeout(400); A = await now(a); await shots('gone');
check(A.o.dead && !A.o.down && A.row === '2 霧浜港の見張り番 力尽きた' && !A.mate.pin && A.target !== 'help', 'then there is nobody to help any more', [A.row, A.mate, A.target]);
await fell(a); await a.waitForTimeout(300); A = await now(a);
check(A.dead && !A.down && !A.card, 'and whoever falls with nobody there is dead, as alone', [A.state]);

// ------------------------------------------------------------------ alone nothing of it exists; and it fits: the whole of it is measured by tests/hudlayout.mjs
const c = await (await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(); c.on('pageerror', (e) => errors.push('alone: ' + e.message));
await intoRaid(c, ORIGIN + '/index.html?dev=1&seed=73');
const alone = await c.evaluate(async () => { const F = window.__fog; F.die(); await new Promise((r) => setTimeout(r, 300)); const q = F.G.raid.player; return [q.dead, q.down, document.querySelectorAll('.hud-down, .hd-word, .hv-down').length, F.HUD._dbg().down]; });
check(JSON.stringify(alone) === '[true,false,0,null]', 'alone: dead is dead, and there is no element of it', alone);
await c.close();
for (const [w, h, touch, pad] of [[320, 568, true], [844, 390, true], [1280, 800, false, true]]) {
  const p = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }); await intoRaid(p, ORIGIN + '/index.html?dev=1&seed=73&god&party=4');
  const r = await sweep(p, { sizes: [[w, h]], touch, pad, scales: [1], states: DOWNS }); check(r.n >= DOWNS.length && !r.bad.length, `${w}×${h}: nothing lies over anything else`, r.bad.length ? r.bad : r.n + ' layouts'); await p.close();
}
check(!errors.length, 'no errors on any page', errors.slice(0, 5));
await browser.close(); server.kill();
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
