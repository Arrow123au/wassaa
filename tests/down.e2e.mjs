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
/** A phone that is put away: its page has no frames any more until it is back. */
const SLEEP = `(() => {
  const raf = window.requestAnimationFrame.bind(window), hide = (v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }; let held = null;
  window.requestAnimationFrame = (f) => (held ? (held.push(f), 0) : raf(f)); window.__away = () => { hide(true); held = []; }; window.__back = () => { const l = held; held = null; hide(false); l.forEach(raf); };
})();`;
async function open(name, o) {
  const ctx = await browser.newContext(o), p = await ctx.newPage(); p.setDefaultTimeout(15000);
  p.on('pageerror', (e) => errors.push(name + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); });
  await ctx.exposeBinding('__post', (from, m) => { for (const q of pages) if (q !== p) q.evaluate((m) => window.__hear?.(m), m).catch(() => {}); });
  await ctx.addInitScript({ content: SLEEP + JOIN + inBrowser({ latency: 90, jitter: 15 }) });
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
for (const p of pages) await p.waitForFunction((d) => { const r = window.__fog.G.raid, o = r.party.find((q) => q.remote); return Math.abs(Math.abs(o.x - r.player.x) - d) < 1; }, 8 * T);      // each of them sees where the other one stands now

/** What stands on his screen about it, and how it is with him. */
const now = (p) => p.evaluate(() => {
  const $ = (s) => document.querySelector(s), vis = (e) => { if (!e || e.hidden || !e.getClientRects().length) return false; const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.05; };
  const say = (s) => { const e = $(s); return vis(e) ? e.innerText.replace(/\s+/g, ' ').trim() : null; }, F = window.__fog, r = F.G.raid;
  if (!r) return { state: 'over', card: null, lines: [], told: window.__told, o: {} };
  const q = r.player, o = r.party.find((x) => x.remote), d = F.HUD._dbg(), L = F.Input.getLayout(), B = L.buttons;
  return { state: r.state, down: q.down, dead: q.dead, x: q.x, y: q.y, left: r.lying?.left, lain: r.lying?.lain, share: ['head', 'chest'].map((k) => +(q.body.hp[k] / q.body.max[k]).toFixed(2)), bleed: q.bleed, helps: r.stats.helps, helping: !!r.helping, target: r.interactTarget?.type || null,
    card: say('.hud-down > .hd-in'), gun: say('.hud-wp'), out: vis($('.hd-out')) ? $('.hd-out').classList.contains('on') : null, sign: vis($('.hd-out .pg')), help: !!$('.hud-down.help'), word: say('.hd-word'), asked: vis($('#modal.on > .dlg')) ? $('#modal > .dlg').innerText.replace(/\s+/g, ' ') : null,
    prompt: say('.hud-prompt'), ring: say('.hud-lock .hk-l'), msg: say('.hud-msg'), touch: Object.keys(B).filter((k) => B[k].visible).sort().join(), row: say('.mt-row'), lines: [...document.querySelectorAll('.ln')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()),
    o: { down: o.down, dead: o.dead, rest: o.rest, x: o.x, y: o.y }, mate: d.mates.mates[0], told: window.__told };
});
const wait = (p, f, arg, ms = 12000) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false), rest = (ms) => a.waitForTimeout(ms);
const lies = (p, v = true) => wait(p, (v) => window.__fog.G.raid?.player.down === v, v), sees = (p, v = true) => wait(p, (v) => window.__fog.G.raid?.party.find((q) => q.remote).down === v, v);
const helped = (p, v = true) => wait(p, (v) => !!window.__fog.G.raid?.lying?.by === v, v), reach = (p, v = true) => wait(p, (v) => (window.__fog.G.raid?.interactTarget?.type === 'help') === v, v), line = (p, t) => wait(p, (t) => [...document.querySelectorAll('.ln')].some((e) => e.innerText.endsWith(t)), t);
/** He falls, and that many frames later it stands on his screen. */
const fall = (p) => p.evaluate(async () => { window.__fog.die(); let n = 0; for (let e; !(e = document.querySelector('.hud-down')) || e.hidden; n++) { if (n > 60) return n; await new Promise(requestAnimationFrame); } return n; });
const middle = (p, s) => p.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, s), button = (p, k) => p.evaluate((k) => { const q = window.__fog.Input.getLayout().buttons[k]; return [q.x, q.y]; }, k);
const cdp = await a.context().newCDPSession(a), finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
/** The thumb of the phone lies on the stick and pushes it to the right for that long. */
const thumb = async (ms) => { const [x, y] = await a.evaluate(() => { const m = window.__fog.Input.getLayout().hints.move; return [m.x, m.y]; }); await finger('touchStart', x, y); await finger('touchMove', x + 30, y); await finger('touchMove', x + 60, y); await rest(ms); await finger('touchEnd'); };

let A = await now(a), B = await now(b);
check(begun.every(Boolean) && !A.card && !B.card && A.o.x - A.x === 8 * T, 'two in a real raid, 8 m from each other, and nothing on the screen about falling', [A.o.x - A.x, A.touch]);

// ------------------------------------------------------------------ he falls: what he sees, and what the other one is told
const frames = await fall(a); await a.touchscreen.tap(...await middle(a, '.hd-out')); A = await now(a);
await line(b, 'ミナトが倒れた'); await sees(b); B = await now(b); await rest(250); await shots('fallen');
check(frames <= 3 && A.down && !A.dead && A.state === 'play' && /^倒れた ?(仲間を待つ)? ?残り ?4[45] ?秒 ?(仲間を待つ)? 2 霧浜港の見張り番 8m$/.test(A.card), 'he falls, and at once it stands there: that he is not dead, how long, who is nearest and how far', [frames, A.card]);
check(A.msg === '倒れた。仲間が助け起こせる' && !A.gun && A.touch === 'call,map,pause' && A.word === 'ゆっくり 動ける' && A.out === false && !A.sign && (!A.asked || A.lain > 1.4), 'what belongs to the fight is gone, and a finger that was still at it gives nothing up', [A.msg, A.touch, A.word, A.lain]);
check(B.o.down && B.o.rest > 40 && B.row === `1 ミナト 倒れた ${B.mate.rest}秒 8m` && B.mate.tag === 'name', 'the other one is told who, how long and how far', [B.row, B.o.rest, B.lines]);
await wait(a, () => document.querySelector('.hd-out.on')); await a.touchscreen.tap(...await middle(a, '.hd-out')); await wait(a, () => document.querySelector('#modal.on > .dlg')); await rest(250); A = await now(a); await shots('asked');
check(/^あきらめますか？ 持ち込んだ装備と拾った物はすべて失われます（セーフポーチの中身を除く）。 待つ あきらめる$/.test(A.asked), 'the way out asks first', A.asked);
await rest(300); await a.locator('#modal .dlg button', { hasText: '待つ' }).tap(); await wait(a, () => !document.querySelector('#modal.on')); await rest(500);
await a.touchscreen.tap(...await button(a, 'map')); await wait(a, () => window.__fog.HUD.mapOpen()); await rest(200);
const chart = await a.evaluate(() => document.querySelector('.mt-h').innerText.replace(/\s+/g, ' ').trim()); await shots('chart');
await a.evaluate(() => { window.__fog.HUD.toggleMap(window.__fog.G.raid); window.__fog.InvUI.openRaid(window.__fog.G.raid); }); await rest(200);
const bag = await a.evaluate(() => window.__fog.InvUI.isOpen()); A = await now(a);
check(A.down && !A.asked && /^仲間 自分は倒れた 残り\d\d秒$/.test(chart) && !bag && A.lines.includes('倒れている間は、所持品を開けない'), 'he waits on. The chart opens and says how long he has; the bag stays shut', [chart, bag, A.lines]);
let x = A.x; await thumb(1500); await rest(100); A = await now(a);
check(A.x - x > 15 && A.x - x < 60 && !A.word, 'he can crawl, slowly, and is not told so any longer', [A.x - x, A.word]);

// ------------------------------------------------------------------ the other one runs there and helps him: with the keyboard
await b.keyboard.down('KeyA'); await reach(b); await b.keyboard.up('KeyA'); await rest(350); B = await now(b); await shots('beside');
check(B.prompt === 'F ミナトを助け起こす', 'beside him stands what to press', B.prompt);
let t0 = Date.now(); await b.keyboard.press('KeyF'); const seen = await helped(a); await rest(150); A = await now(a); await thumb(700); const A2 = await now(a); B = await now(b); await shots('helping');
check(seen && A.help && /^霧浜港の見張り番 ?が ?助けている… そのまま待つ あと ?[45] ?秒$/.test(A.card) && A.out === null, 'he sees who is at work on him, and how long it takes', A.card);
check(A2.left === A.left && A2.x === A.x, 'meanwhile his time stands still, and the thumb on the stick does not take him away', [A.left, A2.left, A2.x - A.x]);
check(B.helping && B.ring.startsWith('助け起こしている…') && !B.prompt, 'and the other one sees that he is at it', B.ring);
const rose = await lies(a, false), took = (Date.now() - t0) / 1000; await wait(a, () => +getComputedStyle(document.querySelector('.hud-msg')).opacity > 0.5); A = await now(a); await sees(b, false); await rest(150); B = await now(b); await shots('up');
check(rose && took > 4.8 && A.share.join() === '1,0.35' && !A.bleed && !A.card && A.gun && A.touch.includes('reload'), 'he is up after five seconds, hurt, and has his hands again', [took, A.share, A.touch]);
check(A.msg === '霧浜港の見張り番に助け起こされた' && B.helps === 1 && !B.o.down && B.told.includes('help up') && !/倒れた/.test(B.row), 'both are told', [A.msg, B.row, B.helps]);

// ------------------------------------------------------------------ the second time: with a controller, and broken off
await b.evaluate(() => {
  const pad = window.__pad = { id: 'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
  window.__stick = (x) => { pad.axes[0] = x; pad.timestamp++; }; window.__key = (i, on) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; pad.timestamp++; };
});
/** A press lasts until the page has looked at the controller, however slow it is just now. */
const stick = (x) => b.evaluate((x) => window.__stick(x), x), key = async (i) => { for (const on of [true, false]) { await b.evaluate(([i, on]) => { window.__key(i, on); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, [i, on]); await rest(70); } };
await stick(0.5); await wait(b, () => window.__fog.Input.state.pad); await stick(0);
await fall(a); await sees(b); if (!(await reach(b, true))) await stick(-1); await reach(b); await stick(0); await rest(300); B = await now(b); const sign = await b.evaluate(() => !!document.querySelector('.hud-prompt .pg, .hud-prompt .pgs svg')); await shots('pad');
await key(0); const started = await helped(a); A = await now(a); await stick(1); const off = await helped(a, false); await rest(500); await stick(0); const A3 = await now(a); B = await now(b);
check(sign && started && off && !B.helping && B.told.includes('help cancel') && A3.left < A.left && /仲間を待つ/.test(A3.card), 'with the controller: ✕ begins, walking away ends it, and his time goes on', [sign, started, off, A.left, A3.left, A3.card]);
// his phone rings: it goes away while he is being helped. Nobody can do anything for him then, and that is said where the button was; his time stands still
await stick(-1); await reach(b); await stick(0); await rest(200); await key(0); const again = await helped(a); await a.evaluate(() => window.__away()); const parted = await wait(b, () => !window.__fog.G.raid.helping && /離席中/.test(document.querySelector('.mt-row').innerText)); await rest(400);
const C = await now(b), note = await b.evaluate(() => [document.querySelector('.hud-prompt').classList.contains('note'), getComputedStyle(document.querySelector('.hp-key')).display]); await shots('put-away'); await key(0); await rest(1400); const C2 = await now(b);
check(again && parted && C.prompt === 'ミナトは離席中' && note.join() === 'true,none' && !C.target && /^1 ミナト 離席中 \d+秒 \dm$/.test(C.row) && C2.row === C.row && !C2.helping && C2.told.length === C.told.length, 'his phone is put away while he is being helped: the help ends, and beside him stands why it cannot go on; a press does nothing, and his time stands still', [again, parted, C.prompt, note, C.row, C2.row]);
await a.evaluate(() => window.__back()); const back = await reach(b) && await wait(b, () => /倒れた/.test(document.querySelector('.mt-row').innerText)); await rest(200); B = await now(b); A = await now(a); await shots('taken-up-again');
check(back && B.prompt === 'ミナトを助け起こす' && !(await b.evaluate(() => document.querySelector('.hud-prompt').classList.contains('note'))) && A.down && A.left > A3.left - 6, 'he is back: he can be helped again', [back, B.prompt, A3.left, A.left]);
await key(0); const twice = await lies(a, false); await line(a, '次に倒れたら、もう助からない'); A = await now(a);
check(twice && !A.dead && A.lines.includes('次に倒れたら、もう助からない'), 'the second time he is told that it was the last one', [twice, A.lines]);
await sees(b, false);

// ------------------------------------------------------------------ the other way round: with the finger; and giving up
await fall(b); await sees(a); await reach(a); await rest(300); A = await now(a); B = await now(b); await shots('finger');
const word = await a.evaluate(() => { const e = document.querySelector('.tc-btn-interact'); return [e.innerText.trim(), e.dataset.tone, e.classList.contains('is-hl')].join(); });
check(word === '助ける,care,true' && /^倒れた 仲間を待つ 残り ?4\d ?秒 1 ミナト \dm$/.test(B.card) && B.sign, 'on the phone it is a button that says so; whoever lies there has the sign of his controller at the way out', [word, B.card]);
await a.touchscreen.tap(...await button(a, 'interact')); const worked = await helped(b); await rest(300); const stop = await a.evaluate(() => document.querySelector('.tc-btn-interact').innerText.trim()); await shots('finger-helping'); await lies(b, false); await sees(a, false); A = await now(a);
check(worked && stop === '中止' && A.helps === 1, 'and a finger is enough', [stop, A.helps]);
await rest(200); await fall(b); await wait(b, () => document.querySelector('.hd-out.on')); await key(0); await wait(b, () => document.querySelector('#modal.on > .dlg')); await rest(600); B = await now(b); await shots('giving-up'); const waits = !!B.asked;
await key(1); await rest(800); B = await now(b); const stays = B.down && !B.asked; await key(0); await wait(b, () => document.querySelector('#modal.on > .dlg')); await rest(600); await key(15); await key(0);
const gone = await wait(b, () => window.__fog.G.raid?.player.dead && !window.__fog.G.raid.player.down && document.querySelector('.hud-down')?.hidden !== false);
check(waits && stays && gone, 'with the controller: ✕ asks, ◯ stays, and right and ✕ give up', [waits, stays, gone]);
await wait(a, () => window.__fog.G.raid.party.find((q) => q.remote).dead); await rest(300); A = await now(a);
check(A.o.dead && !A.o.down && A.row === '2 霧浜港の見張り番 力尽きた' && !A.mate.pin && A.target !== 'help', 'then there is nobody to help any more', [A.row, A.mate, A.target]);
const none = await a.evaluate(() => { const F = window.__fog; F.die(); const q = F.G.raid.player; return [q.dead, q.down]; }); await rest(200); A = await now(a);
check(none.join() === 'true,false' && !A.card, 'and whoever falls with nobody there is dead, as alone', none);

// ------------------------------------------------------------------ the menu is there on the ground, too, and in it the way out of the raid
const m = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); m.on('pageerror', (e) => errors.push('menu: ' + e.message));
await intoRaid(m, ORIGIN + '/index.html?dev=1&seed=73&party=2');
const left = () => m.evaluate(() => window.__fog.G.raid.lying.left), menu = (t) => m.locator('#modal .dlg button', t ? { hasText: t } : {}).last();
await m.evaluate(() => window.__fog.die()); await lies(m); await m.keyboard.press('Escape'); await menu('レイドを抜ける').waitFor(); const l0 = await left(); await rest(500); const l1 = await left();
await menu('レイドを抜ける').click(); await rest(500); await menu().click(); const home = await wait(m, () => window.__fog.G.screen === 'result' && /行方不明/.test(document.body.innerText));
check(l1 < l0 && home, 'the menu opens as well: his time goes on behind it, and he can leave the raid', [l0, l1, home]);
await m.close();

// ------------------------------------------------------------------ nobody is left who could come: it is over at once, or although there was time, and it says why, there and on the page of the result
for (const [w, h, time] of [[390, 844, false], [844, 390, true], [320, 568, true]]) {
  const q = await (await browser.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage(); q.on('pageerror', (e) => errors.push('nobody: ' + e.message));
  await intoRaid(q, ORIGIN + '/index.html?dev=1&seed=73&party=2');
  await q.evaluate((time) => { const F = window.__fog, r = F.G.raid, a = r.party.find((x) => x.remote); if (!time) { a.down = true; a.rest = 40; } F.die(); }, time);
  if (time) { await lies(q); await rest(400); await q.evaluate(() => { const a = window.__fog.G.raid.party.find((x) => x.remote); a.down = true; a.rest = 40; }); }
  const said = await wait(q, () => { const e = document.querySelector('.hud-end .he-n'); return e && e.innerText.split('\n').length === 2 && e.innerText.endsWith('助けに来られる仲間がいなかった'); });
  await rest(500); const end = await q.evaluate(() => { const e = document.querySelector('.hud-end .he-n'), b = e?.getBoundingClientRect(); return b && [e.innerText, b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight, !document.querySelector('.hud-msg.on')]; });
  if (SHOTS) await q.screenshot({ path: path.join(SHOTS, `nobody-${w}x${h}-end.png`) });
  const page = await wait(q, () => window.__fog.G.screen === 'result' && document.querySelector('.rs-cause')); await rest(600); const cause = await q.evaluate(() => document.querySelector('.rs-cause')?.innerText); if (SHOTS) await q.screenshot({ path: path.join(SHOTS, `nobody-${w}x${h}-result.png`) });
  check(said && end?.[1] && end[2] && page && /.\n助けに来られる仲間がいなかった$/.test(cause || ''), w + '×' + h + (time ? ': the last one who could have come falls as well' : ': the other one lies there already') + ', and he is told; that a mate can help him does not stand there any more', [end, cause]);
  await q.close();
}

// ------------------------------------------------------------------ alone nothing of it exists; and it fits: the whole of it is measured by tests/hudlayout.mjs
const c = await (await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })).newPage(); c.on('pageerror', (e) => errors.push('alone: ' + e.message));
await intoRaid(c, ORIGIN + '/index.html?dev=1&seed=73');
const alone = await c.evaluate(async () => { const F = window.__fog; F.die(); await new Promise((r) => setTimeout(r, 300)); const q = F.G.raid.player; return [q.dead, q.down, document.querySelectorAll('.hud-down, .hd-word, .hv-down').length, F.HUD._dbg().down]; });
check(JSON.stringify(alone) === '[true,false,0,null]', 'alone: dead is dead, and there is no element of it', alone);
await c.close();
for (const [touch, ...sizes] of [[true, [320, 568], [844, 390]], [false, [1280, 800]]]) {
  const p = await browser.newPage({ viewport: { width: sizes[0][0], height: sizes[0][1] }, hasTouch: touch, isMobile: touch }); await intoRaid(p, ORIGIN + '/index.html?dev=1&seed=73&god&party=4');
  const r = await sweep(p, { sizes, touch, pad: !touch, scales: [1], states: DOWNS }); check(r.n >= DOWNS.length * sizes.length && !r.bad.length, sizes.map((q) => q.join('×')).join(', ') + ': nothing lies over anything else', r.bad.length ? r.bad : r.n + ' layouts'); await p.close();
}
check(!errors.length, 'no errors on any page', errors.slice(0, 5));
await browser.close(); server.kill();
console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
