// 合図 between two people in real pages (js/ui/callui.js): a phone held upright and a computer, each with a save of its own, over a stand-in for the room that takes 90 ms one way. By finger in
// one movement or with two taps, by keyboard and by controller, and the other thumb, the keys and the stick go on walking all the while; what the other one gets to see, hear and feel of it; on
// the ground; switched off in the menu; and that there is nothing of it when playing alone.
// What travels, what fits and what place it means: tests/calls.test.mjs, in node. Whether the words have room in every state of every screen: tests/hudlayout.mjs --mates=1.
// node tests/calls.e2e.mjs [--port=9141] [--shots=dir]    (PASS/FAIL per check; exit 1 on a failure; --shots: also field, ring, marks and chart on seven screens, by day and by night)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
import { inBrowser } from './fakeroom.mjs';
import { intoRaid } from './hudlayout.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => (process.argv.find((a) => a.startsWith('--' + k + '=')) || '--' + k + '=' + d).split('=')[1];
const PORT = Number(arg('port', 9141)), SHOTS = arg('shots', ''), ORIGIN = 'http://localhost:' + PORT, T = 32;
let fails = 0;
const check = (ok, name, info) => { if (!ok) fails++; console.log((ok ? 'PASS ' : 'FAIL ') + name + (info === undefined || (ok && !SHOTS) ? '' : '  ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };

const server = spawn(process.execPath, [path.join(root, 'tools/serve.mjs'), String(PORT)], { cwd: root, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch (e) { /* gone */ } });
for (const ev of ['uncaughtException', 'unhandledRejection']) process.on(ev, (e) => { console.log('FAIL crashed: ' + (e && e.message ? e.message.split('\n')[0] + e.stack.split('\n').filter((l) => l.includes('calls.e2e')).join(' ') : e)); process.exit(1); });
const up = async () => { try { return (await fetch(ORIGIN + '/index.html')).ok; } catch (e) { return false; } };
for (let i = 0; i < 50 && !(await up()); i++) await new Promise((r) => setTimeout(r, 100));

const browser = await chromium.launch(), errors = [], pages = [];
const listen = (p, name) => { p.setDefaultTimeout(15000); p.on('pageerror', (e) => errors.push(name + ': ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errors.push(name + ': ' + m.text()); }); };
/** The channel of the stand-in for the room goes through this process: each of them has a browser context, and with that a save, of his own. */
const JOIN = `(() => { const l = [], B = window.BroadcastChannel; window.__hear = (m) => { for (const f of l) f({ data: m }); };
  window.BroadcastChannel = function (n) { return n === 'fakeroom' ? { postMessage: (m) => window.__post(m), addEventListener: (t, f) => l.push(f) } : new B(n); }; })();`;
/** A phone that is put away: its page has no frames any more, and when it is back s seconds of the day have gone by which none of its other clocks knows of. */
const SLEEP = `(() => {
  const { now } = Date, raf = window.requestAnimationFrame.bind(window), hide = (v) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }; let on = 0, held = null;
  Date.now = () => now() + on; window.requestAnimationFrame = (f) => (held ? (held.push(f), 0) : raf(f));
  window.__away = () => { hide(true); held = []; }; window.__back = (s) => { on += s * 1000; const l = held; held = null; hide(false); l.forEach(raf); };
})();`;
async function open(name, o) {
  const ctx = await browser.newContext(o), p = await ctx.newPage(); listen(p, name);
  await ctx.exposeBinding('__post', (from, m) => { for (const q of pages) if (q !== p) q.evaluate((m) => window.__hear?.(m), m).catch(() => {}); });
  await ctx.addInitScript({ content: SLEEP + JOIN + inBrowser({ latency: 90, jitter: 15 }) });
  await p.goto(ORIGIN + '/index.html?dev=1&scene=hub', { waitUntil: 'load' });
  await p.waitForFunction(() => window.__fogBooted === true && window.__fog.G.screen === 'hub');
  pages.push(p);
  await p.evaluate(async () => {
    const { G, save, Audio, Input } = window.__fog, { on } = await import('/js/core/events.js'); G.profile.flags.tutorial = false; G.profile.stats.raids = 7; G.profile.settings.vol = 0; save(G.profile);
    window.__calls = []; window.__ears = []; window.__shots = 0; window.__lift = 0;
    on('call', (e) => window.__calls.push({ seat: e.a.seat, kind: e.kind, x: e.x, y: e.y, at: Date.now(), late: performance.now() - window.__lift, foes: G.raid.actors.filter((q) => q.kind !== 'player').map((q) => Math.round(Math.hypot(q.x - e.x, q.y - e.y))) })); on('shot', (e) => { if (e.a === G.raid?.player) window.__shots++; });
    const { play } = Audio, { haptic } = Input; Audio.play = (n, o) => { if (n === 'ui_click' || n === 'extract_tick') window.__ears.push(n); return play.call(Audio, n, o); }; Input.haptic = (p) => { if (Array.isArray(p)) window.__ears.push(p.join('-')); return haptic.call(Input, p); };
    addEventListener('pointerup', () => { window.__lift = performance.now(); }, true);
    window.__room = await window.claude.use('room');
  });
  return p;
}
let nr = 0;
const shots = async (name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); const n = String(++nr).padStart(2, '0'); for (const [k, p] of Object.entries({ phone: a, pc: b })) await p.screenshot({ path: path.join(SHOTS, `${n}-${name}-${k}.png`) }); };

const a = await open('phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), b = await open('pc', { viewport: { width: 1280, height: 800 } });
for (const p of pages) await p.waitForFunction(() => window.__room.peers().length === 2);
const seats = await a.evaluate(() => window.__room.peers().map((p) => p.peer)), names = ['ミナト', 'ナギサ'];
/** Both into one raid. A street without anybody else in it: the one stands at its beginning, the other one 13 m farther on, and there is room to walk to and fro. */
async function together(o) {
  await Promise.all(pages.map((p, me) => p.evaluate((g) => window.__fog.App.startParty({ ...g, room: window.__room }, () => {}), { map: 'port', seed: 20261224, seats, me, names, ...o })));
  for (const p of pages) await p.waitForFunction(() => window.__fog.G.screen === 'raid' && window.__fog.G.raid.party.find((q) => q.remote).name && window.__fog.co.others[0].m.state);
  const at = await a.evaluate(() => {
    const { map, player: p } = window.__fog.G.raid, free = (x, y) => { for (let i = -1; i <= 25; i++) for (let j = -1; j <= 1; j++) if (!map.walkable(x + i, y + j)) return false; return true; }, l = [];
    for (let y = 6; y < map.h - 6; y++) for (let x = 6; x < map.w - 28; x++) if (free(x, y)) l.push([x, y, Math.hypot(x - p.x / 32, y - p.y / 32)]);
    return l.sort((q, w) => q[2] - w[2])[0];
  });
  for (const [i, p] of pages.entries()) await p.evaluate(([x, y]) => {
    const r = window.__fog.G.raid; r.actors = r.actors.filter((q) => q.kind === 'player'); r.nextReinforce = r.supplyDropAt = 1e9; Object.assign(r.player, { x: x * 32 + 16, y: y * 32 + 16, vx: 0, vy: 0 });
  }, [at[0] + (i ? 14 : 1), at[1]]);
  for (const p of pages) await p.waitForFunction((d) => { const r = window.__fog.G.raid, o = r.party.find((q) => q.remote); return Math.abs(Math.abs(o.x - r.player.x) - d) < 1; }, 13 * T);
  return at[0] * T;
}
const street = await together({ trial: true, raid: 5 });      // a walk to try things out: there it is the best thing to try. px of the world at which that street begins

const now = (p) => p.evaluate(() => {
  const F = window.__fog, r = F.G.raid, q = r.player, C = F.HUD._dbg().calls, L = F.Input.getLayout(), I = F.Input.state, $ = (s) => [...document.querySelectorAll(s)];
  return { x: q.x, y: q.y, aim: q.aim, down: q.down, open: C.open, choice: C.choice, wait: C.wait, marks: C.marks, words: Object.fromEntries(C.words.map((w) => [w.word, [w.x + w.w / 2, w.y + w.h / 2]])), button: L.buttons.call, B: L.buttons, hints: L.hints, zoom: r.cam.zoom, cam: [r.cam.x, r.cam.y, r.cam.vw, r.cam.vh],
    line: r.line.state, walks: I.moveMag, move: I.move.x, aiming: I.aimActive, swaps: window.__swaps, shots: window.__shots, map: F.HUD.mapOpen(), asked: document.querySelector('#modal.on > .dlg .dlg-title')?.textContent || '', focus: document.activeElement.tagName,
    lines: $('.ca-ln').map((e) => e.innerText.replace(/\s+/g, '')), col: $('.ca-ln .ln-t > span').map((e) => getComputedStyle(e).color), says: $('.mt-tag.says q').map((e) => e.textContent), sos: $('.mt-pin.sos').length, keys: $('.hud-keys .ca-key b').filter((e) => e.checkVisibility()).map((e) => e.textContent).join(),
    calls: window.__calls, ears: window.__ears.splice(0) };
});
const wait = (p, f, arg, ms = 12000) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false), rest = (ms) => a.waitForTimeout(ms);
const opened = (p, v) => wait(p, (v) => window.__fog.HUD._dbg().calls.open === v, v), ready = (p) => wait(p, () => window.__fog.HUD._dbg().calls.wait <= 0), chosen = (p, w) => wait(p, (w) => window.__fog.HUD._dbg().calls.choice === w, w);
const known = new Map(pages.map((p) => [p, [0, 0]]));
/** The next call of that seat, as it comes to the phone and to the computer (or only to the one or the other: who) → [it, it]; or what is wrong with it. */
const said = (seat, who = pages) => Promise.all(who.map(async (p) => {
  const n = known.get(p)[seat]; await wait(p, ([seat, n]) => window.__calls.filter((c) => c.seat === seat).length > n, [seat, n]);
  const l = (await p.evaluate((seat) => window.__calls.filter((c) => c.seat === seat), seat)).slice(n); known.get(p)[seat] += l.length;
  return l.length === 1 ? l[0] : { kind: l.length ? 'too many: ' + l.map((c) => c.kind).join() : 'none' };
}));
const kinds = (p, seat) => p.evaluate((seat) => window.__calls.filter((c) => c.seat === seat).map((c) => c.kind).join(''), seat);
const same = (p, q) => Math.hypot(p.x - q.x, p.y - q.y) <= 1.5;

const cdp = await a.context().newCDPSession(a), down = new Map();
const send = (type, l) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: l.map((p) => ({ x: p.x, y: p.y, id: p.id, radiusX: 2, radiusY: 2, force: 1 })) });
const P = {
  async down(id, [x, y]) { down.set(id, { id, x, y }); await send('touchStart', [...down.values()]); },
  async move(id, [x, y], steps = 4) { const p = down.get(id), x0 = p.x, y0 = p.y; for (let i = 1; i <= steps; i++) { p.x = x0 + (x - x0) * i / steps; p.y = y0 + (y - y0) * i / steps; await send('touchMove', [...down.values()]); } },
  async up(id) { const p = down.get(id); down.delete(id); await send('touchEnd', [p]); },
  async tap(id, at) { await P.down(id, at); await P.up(id); },
};
const spot = (o) => [o.x, o.y];

let A = await now(a), B = await now(b);
check(A.button.visible && A.button.enabled && A.button.x === A.B.map.x && A.button.y > A.B.map.y && A.button.hitR >= 22 && B.keys === '合図' && !A.lines.length && !A.marks.length && !A.open, 'the button stands under 地図, the key at the foot of the screen, and nobody has called', [A.button, B.keys]);

// ------------------------------------------------------------------ the finger: one movement, and the left thumb walks on
const stick = spot(A.hints.move);
await P.down(1, stick); await P.move(1, [stick[0] + 50, stick[1]]); await wait(a, () => window.__fog.Input.state.moveMag > 0.7); const walk = [(await now(a)).x], began = Date.now();
await P.down(2, spot(A.button)); let F = await now(a); walk.push(F.x); await shots('field');
const free = Object.values(F.words).every(([x, y]) => Math.hypot(x - F.hints.move.x, y - F.hints.move.y) > F.hints.move.r) && Object.keys(F.words).length === 8;
await P.move(2, F.words['敵だ']); const picked = await now(a); walk.push(picked.x); await shots('field-chosen'); await P.up(2); const [mine, his] = await said(0), took = mine.at - began; A = await now(a); walk.push(A.x); await rest(120); B = await now(b); walk.push((await now(a)).x); await shots('foe');
check(F.open === 'field' && !F.choice && free && picked.choice === '敵だ' && !picked.calls.length && mine.kind === 1 && mine.late < 120 && !A.open, 'the finger comes down on the button, slides to a word and lets go: in this moment it is said, and the field is gone', [picked.choice, mine, took]);
check(walk.every((x, i) => !i || x > walk[i - 1]) && [F, picked, A].every((s) => s.walks > 0.7 && s.move > 0.7), 'meanwhile the other thumb walks on and is not taken off its stick', walk.map(Math.round));
check(his.kind === 1 && same(mine, his) && his.at - mine.at < 1500 && mine.x > A.x && mine.x - A.x <= 12 * T + 1 && Math.abs(mine.y - A.y) < 60, 'the other one has it a moment later, and the place is the same: 12 m ahead, where the gun points', [his.at - mine.at, mine.x - A.x]);
check(A.lines.join() === '1自分：敵だ' && B.lines.join() === '1ミナト：敵だ' && A.col[0] === B.col[0] && B.col[0] === 'rgb(71, 133, 255)', 'both read who has said what, in the colour of his seat', [A.lines, B.lines, B.col]);
check(A.ears.join() === 'ui_click' && B.ears.join() === 'ui_click,extract_tick,extract_tick,40-70-40', 'he hears that it has gone out; the other one hears the radio and danger, and feels it', [A.ears, B.ears]);
check(A.marks.length === 1 && B.marks.length === 1 && B.marks[0].kind === 1 && B.marks[0].no === 1 && B.marks[0].left > 6.5 && B.marks[0].left < 8 && (B.marks[0].on || B.marks[0].pin) && (A.marks[0].on || A.marks[0].pin), 'a mark stands there for both of them, or points there from the edge', [A.marks, B.marks]);

// ------------------------------------------------------------------ the finger: opened with a tap, said with a second one; closed by a tap beside it, by itself, or by the button
await ready(a); await a.evaluate((x) => { window.__fog.G.raid.player.x = x; }, street + 11 * T); await P.move(1, [stick[0] - 50, stick[1]]); await P.tap(2, spot(A.button)); await opened(a, 'field'); await rest(200); F = await now(a);      // (there is street before him, however long the way there takes)
await P.tap(2, F.words['了解']); const [two] = await said(0); const walked = await wait(a, (x) => window.__fog.G.raid.player.x < x - 2, (await now(a)).x, 3000); A = await now(a);
check(F.open === 'field' && !F.choice && two.kind === 6 && !A.open && walked && A.walks > 0.7 && A.marks.every((m) => m.kind === 1), 'let go on the button it stays open, and a tap on a word says it; one without a place leaves no mark', [F.open, two.kind, walked, A.walks, A.marks.length]);
await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, spot(F.hints.aim)); await opened(a, ''); await rest(350); A = await now(a); const besides = [A.open, A.shots, A.aiming, await kinds(a, 0)];
await P.tap(2, spot(A.button)); await opened(a, 'field'); await P.tap(2, spot(A.B.map)); await opened(a, ''); await rest(250); A = await now(a); besides.push(A.open, A.map);
await P.tap(2, spot(A.button)); await opened(a, 'field'); await P.tap(2, spot(A.button)); await rest(100); A = await now(a); besides.push(A.open, A.walks > 0.7);
check(besides.join() === ',0,false,16,,false,,true', 'a tap beside the words closes them and does nothing else: no shot, no map; so does a second tap on the button', besides);
await P.up(1); await P.tap(2, spot(A.button)); const t4 = Date.now(); await opened(a, 'field'); await opened(a, ''); const four = Date.now() - t4; await ready(a);
check(four > 3500 && four < 7000, 'and if nobody chooses, they go by themselves after four seconds', four);
const ax = spot(A.hints.aim); await P.down(1, stick); await P.move(1, [stick[0] + 50, stick[1]]); await P.down(3, ax); await P.move(3, [ax[0], ax[1] - 30]); await rest(150); await P.down(2, spot(A.button)); F = await now(a); await P.move(2, F.words['助けて']); const three = await now(a);
await a.evaluate(async () => {      // (once the word is out, the page itself tries the next one two frames later: a few taps from here take a busy machine longer than a second and a half)
  const { on } = await import('/js/core/events.js'), { HUD, Input } = window.__fog, C = () => HUD._dbg().calls, b = Input.getLayout().buttons.call, frame = () => new Promise((r) => requestAnimationFrame(r)), layer = document.querySelector('.tc-layer');
  const tap = async (x, y) => { for (const type of ['pointerdown', 'pointerup']) layer.dispatchEvent(new window.PointerEvent(type, { pointerId: 77, pointerType: 'touch', clientX: x, clientY: y, bubbles: true, cancelable: true })); await frame(); };
  const off = on('call', async () => { off(); await frame(); await frame(); await tap(b.x, b.y); const w = C().words.find((q) => q.word === '待て'); await tap(w.x + w.w / 2, w.y + w.h / 2); window.__early = { bright: b.enabled, open: C().open, wait: C().wait, said: window.__calls.filter((c) => c.seat === 0).length }; });
});
await P.up(2); const [, help] = await said(0); await rest(100); A = await now(a); B = await now(b); await P.up(3); await P.up(1);
check(three.choice === '助けて' && [F, three, A].every((s) => s.walks > 0.7 && s.aiming) && help.kind === 4 && Math.abs(A.aim + Math.PI / 2) < 0.3 && B.marks.some((m) => m.kind === 4), 'with both thumbs on their sticks and a third finger: neither of them is taken away', [three.choice, A.walks, A.aiming, help]);
await wait(a, () => window.__early); const early = await a.evaluate(() => window.__early); await shots('too-early'); await ready(a); if (!(await now(a)).open) await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, F.words['待て']); const [, then] = await said(0); A = await now(a); await shots('help');
check(!early.bright && early.wait > 0 && early.open === 'field' && early.said === 3 && then.kind === 2 && !A.open, 'within a second and a half the button is pale and nothing is said; the words stay, and a moment later they do it', [early, then.kind]);
await ready(a); await P.down(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(3, F.words['行こう']); await said(0); await ready(a); await P.move(2, F.words['了解']); await P.up(2); await rest(150); A = await now(a);
check(!A.open && !A.choice && (await kinds(a, 0)) === '16423', 'what a second finger has said closes the words under the first one, and this one says nothing any more', [A.open, A.choice, await kinds(a, 0)]);

// ------------------------------------------------------------------ the keyboard: a tap says what fits, held the words stand round the middle
const mid = [640, 400], mouse = (dx, dy) => b.mouse.move(mid[0] + dx, mid[1] + dy, { steps: 4 }), V = (on) => b.keyboard[on ? 'down' : 'up']('KeyV');
await mouse(-160, 0); await wait(b, () => Math.abs(Math.abs(window.__fog.G.raid.player.aim) - Math.PI) < 0.1); await rest(400); await b.keyboard.press('KeyV'); const [at, own] = await said(1); B = await now(b); const cross = [(at.x - B.cam[0]) * B.zoom + B.cam[2] / 2 - mid[0], (at.y - B.cam[1]) * B.zoom + B.cam[3] / 2 - mid[1]];
check(at.kind === 0 && same(at, own) && Math.hypot(cross[0] + 160, cross[1]) < 14 && !B.open, 'V, tapped, with nothing in sight: ここへ, where the cross of the mouse stands', [at, cross]);
await mouse(-200, 0); await a.evaluate(() => { const r = window.__fog.G.raid, q = r.party.find((o) => o.remote), at = { x: q.x - 190, y: q.y + 40, vx: 0, vy: 0 }, f = r.spawnAI('stray', at.x, at.y, { role: 'patrol' }); Object.assign(f, at); window.__stay = setInterval(() => Object.assign(f, at), 16); });      // (he does not walk away while the machine is busy)
await wait(b, () => window.__fog.G.raid.actors.some((q) => q.kind !== 'player' && q.seenByPlayer)); await ready(b); await b.keyboard.press('KeyV'); const [seen, seenB] = await said(1); await rest(150); A = await now(a); B = await now(b); await shots('named');
check(seen.kind === 1 && seenB.foes.some((d) => d < 2) && same(seen, seenB) && A.lines.filter((l) => l[0] === '2').join() === '2ナギサ：敵だ' && A.marks.some((m) => m.no === 2 && m.kind === 1), 'with an enemy near the line of his gun, whom he sees: 敵だ, and it is the place of that enemy, on the other page as well; of each of them there is one line, what he said last', [seen, seenB]);
for (const p of pages) await p.evaluate(() => { const r = window.__fog.G.raid; clearInterval(window.__stay); r.actors = r.actors.filter((q) => q.kind === 'player'); });
await ready(b); await mouse(-160, 0); await rest(150); await b.keyboard.down('KeyD'); await V(true); await opened(b, 'ring'); B = await now(b); const aim0 = B.aim, x0 = B.x; await mouse(-160 + 30, -60); await chosen(b, '敵だ'); let R = await now(b); await shots('ring'); await b.mouse.down(); await rest(120); await b.mouse.up(); const click = await now(b); await V(false); const [held] = await said(1); await rest(150); B = await now(b); await b.keyboard.up('KeyD');
check(R.choice === '敵だ' && held.kind === 1 && !B.open && R.focus === 'BODY', 'V, held: eight words round the middle, the mouse chooses by its direction, and letting go says it', [R.choice, held]);
check(Math.abs(R.aim - aim0) < 0.02 && click.shots === 0 && B.shots === 0 && R.x > x0 && B.x > R.x && Math.abs(Math.atan2(Math.sin(B.aim - aim0), Math.cos(B.aim - aim0))) > 0.1, 'meanwhile he walks on, the gun stays where it was, a click is no shot, and afterwards it points at the mouse again', [aim0, R.aim, B.aim, B.shots, B.x - x0]);
await ready(b); await V(true); await opened(b, 'ring'); await mouse(0, 0); await mouse(60, 0); await wait(b, () => window.__fog.HUD._dbg().calls.choice); const one = (await now(b)).choice; await mouse(0, 0); await chosen(b, ''); await V(false); await rest(100); B = await now(b); const none = [B.open, await kinds(b, 1)];
await V(true); await opened(b, 'ring'); await mouse(0, 70); await wait(b, () => window.__fog.HUD._dbg().calls.choice); await b.keyboard.press('Escape'); await opened(b, ''); await V(false); await rest(250); B = await now(b); none.push(B.open, B.asked, await kinds(b, 1));
check(one && none.join() === ',011,,,011', 'let go in the middle, or with Esc, nothing is said, and Esc opens no menu', [one, none]);
await b.evaluate(() => { const p = window.__fog.G.raid.player, { startSwap } = p; window.__swaps = 0; p.startSwap = function (...q) { window.__swaps++; return startSwap.apply(this, q); }; });
await V(true); await opened(b, 'ring'); await b.keyboard.press('Digit2'); const [digit] = await said(1); B = await now(b); await ready(b); await V(false); await rest(200); const after = await now(b); await b.keyboard.press('Digit2'); await wait(b, () => window.__swaps > 0); const swapped = (await now(b)).swaps; await b.keyboard.press('Digit1');
check(digit.kind === 4 && !B.open && !after.open && after.swaps === 0 && swapped === 1 && (await kinds(b, 1)) === '0114', 'a digit chooses at once, and does not change the weapon; letting go says nothing more', [digit, after.swaps, swapped, await kinds(b, 1)]);
const box = await b.evaluate(() => {
  const r = window.__fog.G.raid, c = r.containers.filter((c) => (c.loot || c.grid)?.items.length || !(c.loot || c.grid)).find((c) => [[0, 40], [0, -40], [40, 0], [-40, 0]].some(([dx, dy]) => { const x = c.x + dx, y = c.y + dy; return !r.map.blocksMove(Math.floor(x / 32), Math.floor(y / 32)) && r.map.raySight(x, y, c.x, c.y) && Object.assign(c, { __at: [x, y] }); }));
  Object.assign(r.player, { x: c.__at[0], y: c.__at[1], vx: 0, vy: 0 }); return { x: c.x, y: c.y };
});
await wait(b, () => window.__fog.G.raid.interactTarget?.type === 'container'); await ready(b); const near = await b.evaluate(() => { const o = window.__fog.G.raid.interactTarget?.obj; return o && { x: o.x, y: o.y }; }); await b.keyboard.press('KeyV'); const [loot] = await said(1);
check(loot.kind === 5 && near && same(loot, near), 'beside a box: 物資がある, and it is the place of that box', [loot, near, box]);

// ------------------------------------------------------------------ the controller
await b.evaluate(() => {
  const pad = window.__pad = { id: 'DualSense Wireless Controller (Vendor: 054c Product: 0ce6)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [pad] });
  window.__stick = (i, x, y) => { pad.axes[i] = x; pad.axes[i + 1] = y; pad.timestamp++; }; window.__key = (i, on) => { pad.buttons[i] = { pressed: on, value: on ? 1 : 0 }; pad.timestamp++; };
});
const frames = (n = 2) => b.evaluate((n) => new Promise((r) => { const f = () => (n-- > 0 ? requestAnimationFrame(f) : r()); f(); }), n), lean = (i, x, y) => b.evaluate(([i, x, y]) => window.__stick(i, x, y), [i, x, y]), key = async (i, on) => { await b.evaluate(([i, on]) => window.__key(i, on), [i, on]); await frames(); };
const CREATE = 8;
/** As short as it can be, whatever the machine is busy with: the game sees it down in one frame and up in the next. */
const brief = () => b.evaluate((i) => new Promise((r) => { window.__key(i, true); requestAnimationFrame(() => { window.__key(i, false); requestAnimationFrame(r); }); }), CREATE);
await b.evaluate(([x, y]) => Object.assign(window.__fog.G.raid.player, { x, y }), [A.x + 5 * T, A.y]); await lean(0, 0.6, 0); await wait(b, () => window.__fog.Input.state.pad); await lean(0, 0, 0); await lean(2, 0, 0.9); await rest(250); await lean(2, 0, 0); await ready(b);
await brief(); const [quick] = await said(1); B = await now(b);
check(quick.kind === 0 && !B.map && !B.open, 'create, tapped: what fits, and the map stays shut', [quick, B.map]);
await ready(b); await lean(0, 0.7, 0); await key(CREATE, true); await opened(b, 'ring'); R = await now(b); await lean(2, -0.4, 0.9); await chosen(b, 'ありがとう'); const R2 = await now(b); await shots('ring-pad'); await lean(2, 0, 0); await key(CREATE, false); const [thanks] = await said(1); await rest(150); B = await now(b); await lean(0, 0, 0);
check(R2.choice === 'ありがとう' && thanks.kind === 7 && !B.open && !B.map && R2.x > R.x && Math.abs(R2.aim - R.aim) < 0.05 && Math.abs(B.aim - R.aim) < 0.6, 'held, the right stick chooses, the left one walks on; stick and button let go together say it', [R2.choice, thanks, R2.x - R.x, R.aim, R2.aim, B.aim, R.open, R2.open, R2.line, await b.evaluate(() => [window.__fog.Input.state, window.__fog.Pad.state, window.__pad.axes, document.visibilityState])]);
await ready(b); await lean(2, 0, 0.9); await rest(200); await lean(2, 0, 0); await rest(450); const aimed = (await now(b)).aim; await b.evaluate((i) => { window.__key(i, true); requestAnimationFrame(() => requestAnimationFrame(() => window.__stick(2, -0.9, -0.3))); }, CREATE); await opened(b, 'ring'); await chosen(b, '行こう'); const R3 = await now(b), looks = await wait(b, (v) => Math.abs(Math.atan2(Math.sin(window.__fog.G.raid.player.aim - v), Math.cos(window.__fog.G.raid.player.aim - v))) < 0.05, aimed); await lean(2, 0, 0); await key(CREATE, false); const [quicker] = await said(1);
check(R3.choice === '行こう' && quicker.kind === 3 && looks && R3.open === 'ring', 'a stick that is quicker than the ring has chosen all the same, and he looks again where he looked', [R3.choice, quicker.kind, aimed, R3.aim]);
/** He has looked down, and begins to walk to the right in the moment in which the button goes down. The right stick follows so many frames later, 0: in the one in which the ring opens. → how far off his way the gun is from then on. */
const walking = async (after) => {
  await ready(b); await lean(2, 0, 0.9); await rest(200); await lean(2, 0, 0); await rest(450);
  const off = await b.evaluate(([i, after]) => new Promise((r) => {
    const F = window.__fog, ring = () => F.HUD._dbg().calls.open === 'ring', push = () => window.__stick(2, -0.4, 0.9); let n = 0, since = 0, most = 0, down = 0;
    window.__stick(0, 0.7, 0); window.__key(i, true);
    const f = () => {
      if (++n === after) push();
      if (ring() && !since++ && !after) push();
      if (since > 2) most = Math.max(most, Math.abs(F.G.raid.player.aim)); else if (n > 1) down = Math.max(down, Math.abs(F.G.raid.player.aim));
      if (since < 24) requestAnimationFrame(f); else r([most, down, F.HUD._dbg().calls.choice]);
    };
    requestAnimationFrame(f);
  }), [CREATE, after]);
  await lean(2, 0, 0); await key(CREATE, false); const [c] = await said(1); await lean(0, 0, 0); return [...off, c.kind];
};
const ways = [await walking(0), await walking(3)];
check(ways.every(([most, , word, kind]) => most < 0.05 && word === 'ありがとう' && kind === 7) && ways[1][1] > 1, 'whoever walks and does not aim looks where he goes while he chooses, whether the stick comes with the ring or before it', ways);

// ------------------------------------------------------------------ what stands at his name, and for how long
await b.evaluate((T) => { const { player: p, party } = window.__fog.G.raid, m = party.find((q) => q.remote); Object.assign(p, { x: m.x + 6 * T, y: m.y, vx: 0, vy: 0 }); }, T);      // well within his sight, however far he has walked meanwhile
await lean(2, -0.9, 0); await wait(b, () => window.__fog.G.raid.party.find((q) => q.remote).seenByPlayer); await ready(a); await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, F.words['行こう']); await said(0); await wait(b, () => document.querySelector('.mt-tag.says q')); B = await now(b); const t0 = Date.now(); await shots('at-his-name'); await wait(b, () => !document.querySelector('.mt-tag.says q')); const stood = Date.now() - t0; await lean(2, 0, 0);
check(B.says.join() === '行こう' && stood > 1200 && stood < 5000, 'as long as he can be seen the word stands at his name, for two and a half seconds', [B.says, stood]);
await ready(a); await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, F.words['ここへ']); await said(0);
await a.evaluate(async () => { const { Calls } = await import('/js/ui/callui.js'), { chart } = Calls; Calls.chart = function (...q) { window.__chart = q; return chart.apply(this, q); }; window.__fog.HUD.toggleMap(window.__fog.G.raid); });
await ready(b); await brief(); await said(1); await wait(a, () => document.querySelectorAll('.ca-dot').length > 1); const foot = await a.evaluate(() => { const e = document.querySelector('.hm-say'), r = e.getBoundingClientRect(), v = document.querySelector('.hm-body').getBoundingClientRect(); return [e.checkVisibility(), e.textContent, r.left >= v.left && r.right <= v.right && r.bottom <= v.bottom && r.width > 60, Math.round(r.height)]; }); await rest(700); await shots('chart');
const chart = await a.evaluate(() => {
  const H = window.__fog.HUD, [k, ox, oy, bw] = window.__chart, m = H._dbg().calls.marks.filter((q) => q.pin !== undefined && q.kind !== 4), v = document.querySelector('.hm-view').getBoundingClientRect(), near = (n, x, y) => Math.abs(n.at[0] - x) < n.w / 2 + 11 && Math.abs(n.at[1] - y) < n.h / 2 + 11;
  return { marks: m.length, off: [...document.querySelectorAll('.ca-dot')].map((e, i) => { const q = e.firstElementChild.getBoundingClientRect(); return Math.round(Math.hypot(q.x + 12 - v.x - Math.max(13, Math.min(bw - 13, ox + m[i].x * k)), Math.abs(q.y + 12 - v.y - oy - m[i].y * k) - 18)); }), names: H._chart().names.filter((n) => n.at).length, under: H._chart().names.filter((n) => n.at && m.some((q) => near(n, q.x * k, q.y * k - 18))).map((n) => n.text) };
});
await a.evaluate(() => { window.__fog.HUD.toggleMap(window.__fog.G.raid); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });      // (a finger that comes down in the very moment in which the map goes counts for nothing, on any button)
check(chart.marks > 1 && chart.off.length === chart.marks && chart.off.every((d) => d <= 2) && chart.names > 2 && !chart.under.length, 'on the chart every sign stands over its place, the newest on top of the others, and no name lies under one', chart);
check(foot[0] && /^2ナギサ：/.test(foot[1]) && foot[2] && foot[3] < 60, 'the chart hides the lines of the picture: who has called what stands at its foot', foot);
// the bag hides them as well: its own line says it, and goes again; a card that is open there keeps its buttons
await ready(a); await a.evaluate(async () => { const { InvUI } = await import('/js/ui/invui.js'); InvUI.openRaid(window.__fog.G.raid); }); await ready(b); await brief(); await said(1); await rest(300); await shots('bag');
const bagLine = () => a.evaluate(() => { const e = document.querySelector('#inv-overlay .inv-msg'), r = e.getBoundingClientRect(); return [e.classList.contains('on') && +getComputedStyle(e).opacity > 0.5, e.textContent, r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, !!e.querySelector('.mt-n')]; }), inBag = await bagLine();
await wait(a, () => !document.querySelector('#inv-overlay .inv-msg.on')); await a.evaluate(async () => { const { InvUI } = await import('/js/ui/invui.js'); InvUI.close(); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); });      // (as with the map)
check(inBag[0] && /^2ナギサ：/.test(inBag[1]) && inBag[2] && inBag[3], 'with the bag open its own line says who has called what', inBag);

// ------------------------------------------------------------------ whoever is switched off in the menu
await ready(a); await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, F.words['ここへ']); const went = await said(0), stands = (await now(b)).marks.filter((m) => m.no === 1).length; await b.mouse.move(700, 300); await b.mouse.move(720, 310); await wait(b, () => !window.__fog.Input.state.pad); await b.keyboard.press('KeyP'); await wait(b, () => document.querySelector('#modal.on .ca-hush button')); await rest(450); const row = await b.evaluate(() => [...document.querySelectorAll('.ca-hush .st-row')].map((e) => e.innerText.replace(/\s+/g, '')).join()); await b.locator('.ca-hush button').click(); await rest(200); const off = await b.locator('.ca-hush button').getAttribute('aria-checked'), gone = (await now(b)).marks.filter((m) => m.no === 1).length; await shots('menu'); await b.keyboard.press('Escape'); await wait(b, () => !document.querySelector('#modal.on'));
const heardOf = async () => [await kinds(b, 0), (await now(b)).lines.filter((l) => l.startsWith('1')).length, (await now(b)).marks.filter((m) => m.no === 1).length].join();
await wait(b, () => !document.querySelector('.ca-ln') && !window.__fog.HUD._dbg().calls.marks.some((m) => m.no === 1)); const quiet = await heardOf(); await ready(a); await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, F.words['ここへ']); await said(0, [a]); await rest(900); const still = await heardOf(); await ready(b); await b.keyboard.press('KeyV'); const [other] = await said(1);
check(row === '1ミナトの合図' && off === 'false' && went.every((c) => c.kind === 0) && stands === 1 && gone === 0 && quiet === still && other.kind === 0, 'switched off in the menu he is neither heard nor seen any more, his mark goes at once, and he hears the other one as before', [row, off, went, stands, gone, quiet, still, other.kind]);
const press = async (i) => { await key(i, true); await key(i, false); await rest(80); };
await press(9); await wait(b, () => document.querySelector('#modal.on .ca-hush button')); await rest(450); let ups = 0; for (; ups < 6 && !(await b.evaluate(() => window.__fog.PadNav.cur?.matches('.ca-hush button'))); ups++) await press(12);
await press(0); const back = await b.locator('.ca-hush button').getAttribute('aria-checked'); await shots('menu-pad'); await press(1); await wait(b, () => !document.querySelector('#modal.on'));
await ready(a); await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, F.words['了解']); const [, again] = await said(0);
check(back === 'true' && again.kind === 6, 'the controller reaches the switch as well, and from then on he is heard again', [back, ups, again]);

// ------------------------------------------------------------------ the phone is put away for a quarter of a minute
await ready(a); await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await P.tap(2, F.words['ここへ']); await said(0); await ready(b); await V(true); await opened(b, 'ring'); await b.keyboard.press('Digit1'); await V(false); await said(1); await rest(200); const before = await now(a);
await a.evaluate(() => window.__away()); await ready(b); await V(true); await opened(b, 'ring'); await b.keyboard.press('Digit4'); await V(false); await rest(600); const asleep = await kinds(a, 1);
await a.evaluate(() => window.__back(15)); const [late] = await said(1); await rest(200); A = await now(a); B = await now(b); await shots('back');
check([before, B].every((s) => s.marks.some((m) => m.no === 1) && s.marks.some((m) => m.kind === 1)) && !A.marks.some((m) => m.no === 1 || m.kind === 1) && !A.lines.some((l) => l.startsWith('1')), 'what was called before it is as old there as it is for the others: neither mark nor line is left', [before.marks.length, before.lines, A.marks, A.lines, B.marks.length, B.lines]);
check(late.kind === 5 && asleep.length < (await kinds(a, 1)).length && A.marks.some((m) => m.no === 2 && m.kind === 5 && m.left > 6) && A.lines.join() === '2ナギサ：物資がある', 'and what somebody has called just before it was back is new there: heard, and its line and its mark stand', [late, asleep, A.marks, A.lines]);

// ------------------------------------------------------------------ nothing is left of it when the raid is over
const left = () => [document.querySelectorAll('[class*="ca-"], .tc-btn-call').length, !!window.__fog.Input.getLayout().buttons.call, document.body.classList.contains('calling')].join();
for (const p of pages) { await p.evaluate(() => window.__fog.G.raid.end('mia')); await p.waitForFunction(() => window.__fog.G.screen === 'hub' && !window.__fog.co); }
const over = await Promise.all(pages.map((p) => p.evaluate(left)));
check(over.every((x) => x === '0,false,false'), 'after the raid nothing of it is left', over);

// ------------------------------------------------------------------ on the ground: in a raid in earnest
await together({ trial: false, raid: 6 }); await b.evaluate(() => window.__fog.die()); await wait(b, () => window.__fog.G.raid.player.down); await wait(a, () => window.__fog.G.raid.party.find((q) => q.remote).down); await b.mouse.move(760, 300); await b.mouse.move(740, 320); await wait(b, () => !window.__fog.Input.state.pad); await rest(200); B = await now(b); const says = B.keys; await ready(b); await b.keyboard.press('KeyV'); const [sos] = await said(1); await rest(200); A = await now(a); const t8 = A.marks.find((m) => m.kind === 4 && m.no === 2)?.left; await rest(1500); const A8 = (await now(a)).marks.find((m) => m.kind === 4 && m.no === 2)?.left; await shots('ground');
check(says === '助けて' && sos.kind === 4 && t8 === 8 && A8 === 8, 'whoever lies there says 助けて with a tap on V, which stands at the foot of his screen, and the mark is at him as long as he does', [says, sos.kind, t8, A8]);
const spotB = await b.evaluate(() => { const { x, y } = window.__fog.G.raid.player; return { x, y }; }); await a.evaluate(({ x, y }) => Object.assign(window.__fog.G.raid.player, { x: x - 24, y }), spotB);
await wait(b, () => { const r = window.__fog.G.raid, o = r.party.find((q) => q.remote); return r.lying.lain > 5.1 && Math.abs(o.x - r.player.x) < 40; }); const helped = await b.evaluate(async () => { const { helped } = await import('/js/raid/down.js'), r = window.__fog.G.raid; return helped(r, r.party.find((q) => q.remote)); }); await wait(a, () => !window.__fog.G.raid.party.find((q) => q.remote).down); await rest(200); const rose = (await now(a)).marks.filter((m) => m.no === 2 && m.kind === 4).length;
await a.evaluate(() => window.__fog.die()); await wait(a, () => window.__fog.G.raid.player.down); await rest(500); A = await now(a); const lies = A.button.visible && A.button.enabled; if (lies) { await ready(a); await P.tap(2, spot(A.button)); await opened(a, 'field'); F = await now(a); await shots('field-on-the-ground'); await P.tap(2, F.words['ありがとう']); }
const [, ground] = await said(0);
check(helped && lies && ground.kind === 7 && rose === 0, 'on the phone the button stays in reach beside the card, and the finger says what it wants; he was helped up meanwhile, and his mark went', [helped, lies, ground, rose]);


// ------------------------------------------------------------------ a picture so low that the words lie over the button itself: 568×320
{
  const ctx = await browser.newContext({ viewport: { width: 568, height: 320 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), s = await ctx.newCDPSession(p); listen(p, 'low');
  await intoRaid(p, ORIGIN + '/index.html?dev=1&seed=73&god&party=2'); await p.evaluate(async () => { const { on } = await import('/js/core/events.js'); window.__kinds = []; on('call', (e) => window.__kinds.push(e.kind)); });
  const tap = async (x, y) => { await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }, state = () => p.evaluate(() => [window.__kinds.join(), window.__fog.HUD._dbg().calls.open].join('/'));
  const both = () => p.evaluate(() => {      // a point of the button that a word covers
    const q = window.__fog.Input.getLayout().buttons.call, C = window.__fog.HUD._dbg().calls;
    for (let r = 0; r < q.r - 2; r += 3) for (let k = 0; k < 12; k++) { const x = q.x + r * Math.cos(k * Math.PI / 6), y = q.y + r * Math.sin(k * Math.PI / 6), w = C.words.find((c) => x > c.x + 2 && x < c.x + c.w - 2 && y > c.y + 2 && y < c.y + c.h - 2); if (w) return { x, y, word: w.word, no: C.words.indexOf(w) }; }
    return null;
  });
  const q = await p.evaluate(() => { const { x, y } = window.__fog.Input.getLayout().buttons.call; return [x, y]; });
  await tap(...q); await opened(p, 'field'); const at = await both(), s0 = await state(); await rest(450); await tap(at?.x ?? 0, at?.y ?? 0); const s1 = await state(); await rest(1700);
  await tap(at?.x ?? 0, at?.y ?? 0); await opened(p, 'field'); const s2 = await state();
  check(!!at && s0 === '/field' && s1 === [1, 4, 0, 5, 7, 6, 3, 2][at.no] + '/' && s2 === s1 + 'field', 'where the picture is so low that a word lies over the button: let go on it, the words stay; a tap on that word says it; and shut, it is the button again', [at, s0, s1, s2]);
  // two taps in a hurry are one: nobody has read a word by then; and once a word has been said, what lay under it is not meant
  const lower = await p.evaluate(() => { const F = window.__fog, B = F.Input.getLayout().buttons; return F.HUD._dbg().calls.words.map((c) => ({ x: c.x + c.w / 2, y: c.y + c.h / 2, word: c.word })).find((w) => ['map', 'inventory'].some((k) => Math.hypot(B[k].x - w.x, B[k].y - w.y) < B[k].r)); });
  await p.evaluate(() => { window.__downs = []; addEventListener('pointerdown', (e) => window.__downs.push(e.timeStamp), true); });
  const twice = async (o, before = async () => {}) => {
    for (let i = 0; i < 8; i++) {
      await tap(30, 200); await wait(p, () => { const C = window.__fog.HUD._dbg().calls; return !C.open && C.wait <= 0; }); await before(); await p.evaluate(() => { window.__downs = []; window.__kinds = []; });
      const down = { type: 'touchStart', touchPoints: [{ x: o.x, y: o.y }] }, up = { type: 'touchEnd', touchPoints: [] }; await Promise.all([down, up, down, { type: 'touchMove', touchPoints: [{ x: o.x - 3, y: o.y + 2 }] }, up].map((e) => s.send('Input.dispatchTouchEvent', e)));      // (in one go: a busy machine takes longer than 0.3 s to answer each)
      await rest(250); const [t0, t1] = await p.evaluate(() => window.__downs); if (t1 - t0 < 300) return [Math.round(t1 - t0), await state(), await p.evaluate(() => window.__fog.HUD.mapOpen() || window.__fog.InvUI.isOpen())];       // (a busy machine takes longer: then once more)
    }
    return null;
  };
  const hasty = at && await twice(at);
  check(hasty && hasty[1] === '/' && !hasty[2], 'two taps on the button in a hurry open the words and shut them, also where a word lies over it: nothing is said', hasty);
  const hurried = lower && await twice(lower, async () => { await tap(...q); await opened(p, 'field'); await rest(450); });
  check(hurried && /^\d\/$/.test(hurried[1]) && !hurried[2], 'and two on a word say it once and do not press the button that lay under it', [lower, hurried]);
  await inTheOpen(p); await p.evaluate(async () => {
    const F = window.__fog, r = F.G.raid, { emit } = await import('/js/core/events.js'), m = r.party.find((o) => o.remote), foe = r.actors.find((o) => o.kind !== 'player' && !o.dead); r.actors = r.actors.filter((o) => o.kind === 'player' || o === foe); r.quiet = 1e9;
    window.__call = () => emit('call', { a: m, kind: 2, x: m.x, y: m.y }); window.__call(); Object.assign(m, { x: r.player.x + 200, y: r.player.y + 100 }); for (let i = 0; i < 100 && F.HUD._dbg().introOn; i++) F.HUD.update(r, 0.1);
    window.__glass = (yes) => {      // the enemy stands under the line, or below me; the line is a new one all the time
      Object.assign(foe, { x: r.player.x, y: r.player.y + (yes ? -75 : 90), vx: 0, vy: 0 }); const l = document.querySelector('.hud-col .ca-ln:not(.out)'), q = l && getComputedStyle(l); if (!l) window.__call();
      return foe.seenByPlayer && !!l && (yes ? Number(q.opacity) < 0.6 && /, 0\)$/.test(q.backgroundColor) : q.opacity === '1' && !/, 0\)$/.test(q.backgroundColor));
    };
  });
  const glass = [await wait(p, (on) => window.__glass(on), true), await wait(p, (on) => window.__glass(on), false), await wait(p, (on) => window.__glass(on), true)];
  check(glass.every(Boolean), 'on so low a picture the lines run down its middle above me: whoever is drawn under one of them shines through it', glass);
  const hid = await p.evaluate(async () => {      // two marks at every place along the upper and the lower edge of the free picture
    const { emit } = await import('/js/core/events.js'), F = window.__fog, r = F.G.raid, m = r.party.find((o) => o.remote), l = []; r.actors = r.actors.filter((o) => o.kind === 'player'); Object.assign(m, { x: r.player.x + 3000, y: r.player.y });
    for (const y of [116, 124, 236, 248]) for (let x = 20; x < 560; x += 18) {
      const c = r.cam; for (const kind of [0, 5]) emit('call', { a: m, kind, x: c.x + (x - c.vw / 2) / c.zoom, y: c.y + (y - c.vh / 2) / c.zoom }); for (let i = 0; i < 2; i++) await new Promise((q) => requestAnimationFrame(q));
      const boxes = ['.hud-st', '.hud-wp'].map((q) => document.querySelector(q).getBoundingClientRect());
      for (const o of F.HUD._dbg().calls.marks) if (o.on && !o.dim) for (const b of boxes) if (Math.min(o.at[0] + 17, b.right) - Math.max(o.at[0] - 17, b.left) > 3 && Math.min(o.at[1] + 17, b.bottom) - Math.max(o.at[1] - 17, b.top) > 3) l.push([x, y, ...o.at]);
    }
    return l;
  });
  check(!hid.length, 'no sign in the world lies under the card of my state or of my gun, where nobody could read it', [hid.length, hid.slice(0, 6)]);
  await ctx.close();
}

// ------------------------------------------------------------------ a raid begins with all of them side by side, and all of them call
for (const [width, height] of [[390, 844], [844, 390]]) {
  const ctx = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true }), p = await ctx.newPage(); listen(p, 'together'); await intoRaid(p, ORIGIN + '/index.html?dev=1&seed=73&god&party=4'); await inTheOpen(p);
  const heap = await p.evaluate(async () => {
    const { emit } = await import('/js/core/events.js'), F = window.__fog, r = F.G.raid, me = r.player, others = r.party.filter((a) => a.remote), rest = (ms) => new Promise((q) => setTimeout(q, ms)), out = [], from = [[0, 0], [0, -1], [1, 0], [0, 1]], row = [[0, 0], [0, -1], [1, 0], [-1, 0]];
    r.actors = r.actors.filter((o) => o.kind === 'player'); r.quiet = 1e9; for (let i = 0; i < 100 && F.HUD._dbg().introOn; i++) F.HUD.update(r, 0.1);
    for (const as of [from, row]) for (let i = 0; i < 4; i++) {      // what each of the four sees
      as.filter((o, k) => k !== i).forEach(([x, y], k) => Object.assign(others[k], { x: me.x + (x - as[i][0]) * 32, y: me.y + (y - as[i][1]) * 32 })); await rest(900);
      others.forEach((a, k) => emit('call', { a, kind: [3, 6, 7][k], x: a.x, y: a.y })); await rest(400);
      const parts = [...document.querySelectorAll('.mt-tag')].filter((t) => +getComputedStyle(t).opacity > 0.1).flatMap((t) => [...t.querySelectorAll('.mt-n, span, q')].map((e) => ({ t, e, q: e.tagName === 'Q', b: e.getBoundingClientRect() }))).filter((o) => o.b.width), words = parts.filter((o) => o.q);
      const under = (w, o) => Math.min(w.b.right, o.b.right) - Math.max(w.b.left, o.b.left) > 3 && Math.min(w.b.bottom, o.b.bottom) - Math.max(w.b.top, o.b.top) > 3;
      out.push([words.length, ...words.flatMap((w) => parts.filter((o) => o.t !== w.t && under(w, o)).map((o) => w.e.textContent + ' / ' + o.e.textContent))]); await rest(2500);
    }
    return out;
  });
  check(heap.every((l) => l.length === 1) && heap.every((l) => l[0] > 0), `${width}x${height}: they stand side by side and all of them call: no word at a name lies on another, nor on a name or a number`, heap);
  if (width > height) {      // the same phone with a camera in its glass: at one side it takes 48 of the 59 px that the browser asks to leave free at both
    await p.evaluate(() => { for (const [k, v] of [['l', 59], ['r', 59], ['b', 21]]) document.documentElement.style.setProperty('--safe-' + k, v + 'px'); document.head.appendChild(document.createElement('style')).textContent = '.tc-probe { padding: 0 59px 21px !important; }'; dispatchEvent(new Event('resize')); }); await rest(400);
    const lost = await p.evaluate(async () => {
      const { emit } = await import('/js/core/events.js'), F = window.__fog, r = F.G.raid, a = r.party.find((o) => o.remote), out = []; let n = 0; for (const o of r.party) if (o.remote) Object.assign(o, { x: r.player.x + 3000, y: r.player.y });
      for (const x of [62, 70, 78, 86, innerWidth - 62, innerWidth - 70, innerWidth - 78, innerWidth - 86]) for (let y = 104; y < 300; y += 13) {
        const c = r.cam; emit('call', { a, kind: 0, x: c.x + (x - c.vw / 2) / c.zoom, y: c.y + (y - c.vh / 2) / c.zoom }); for (let i = 0; i < 2; i++) await new Promise((q) => requestAnimationFrame(q));
        const o = F.HUD._dbg().calls.marks.find((m) => m.on); if (o) n++;
        if (o && Math.abs(o.at[1] - innerHeight / 2) < 63 + 14 && Math.min(o.at[0], innerWidth - o.at[0]) < 48 + 14) out.push([x, y, ...o.at]);
      }
      return { n, out };
    });
    check(lost.n > 60 && !lost.out.length, 'and none of their signs in the world lies under the camera of the phone, at whichever side it is', [lost.n, lost.out.length, lost.out.slice(0, 6)]);
  }
  await ctx.close();
}

// ------------------------------------------------------------------ the phone is turned while the words are open
{
  const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await ctx.newPage(), s = await ctx.newCDPSession(p), turned = []; listen(p, 'turned');
  await intoRaid(p, ORIGIN + '/index.html?dev=1&seed=73&god&party=2');
  // where I stand in the picture weighs in, and the camera is under way for a while after the start and after each turn: it has come to rest before the two are compared
  const still = () => p.evaluate(async () => { const at = () => { const { cam: c, player: q } = window.__fog.G.raid; return [q.x - c.x, q.y - c.y]; }; let a = at(); for (let n = 0, t = 0; n < 4 && t < 60; t++) { await new Promise((r) => setTimeout(r, 100)); const b = at(); n = Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.3 ? n + 1 : 0; a = b; } });
  const finger = async (type) => s.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [await p.evaluate(() => { const { x, y } = window.__fog.Input.getLayout().buttons.call; return { x, y }; })] });
  const lie = () => p.evaluate(() => {
    const { w, h, hints } = window.__fog.Input.getLayout(), { open, words } = window.__fog.HUD._dbg().calls, far = (c, o) => Math.hypot(Math.max(c.x - o.x, 0, o.x - c.x - c.w), Math.max(c.y - o.y, 0, o.y - c.y - c.h));
    return { open, at: words.flatMap((c) => [c.x, c.y]), inside: words.every((c) => c.x >= 0 && c.y >= 0 && c.x + c.w <= w && c.y + c.h <= h), free: [hints.move, hints.aim].every((o) => words.every((c) => far(c, o) >= o.r)) };
  });
  const show = async (as) => { await wait(p, () => !window.__fog.HUD._dbg().calls.open); if (as === 'field') await finger('touchStart'); else await p.keyboard.down('KeyV'); await opened(p, as); };
  for (const as of ['field', 'ring']) for (const [width, height] of [[390, 844], [844, 390]]) {
    await still(); await show(as); await p.setViewportSize({ width, height }); await p.waitForFunction((w) => window.__fog.G.raid.cam.vw === w, width); await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))); const is = await lie();
    if (as === 'field') { await finger('touchEnd'); await finger('touchStart'); await finger('touchEnd'); } else { await p.keyboard.press('Escape'); await p.keyboard.up('KeyV'); }
    await show(as); const anew = await lie(); if (as === 'field') { await finger('touchEnd'); await finger('touchStart'); await finger('touchEnd'); } else { await p.keyboard.press('Escape'); await p.keyboard.up('KeyV'); }
    turned.push([as, width, is.open === as && is.inside && is.free, Math.max(...is.at.map((v, i) => Math.abs(v - anew.at[i])))]);
  }
  check(turned.length === 4 && turned.every(([, , ok, off]) => ok && off <= 8), 'the phone is turned while the words are open: they lie in the new picture where they would if they were opened there, none outside it or over a stick', turned);
  await finger('touchStart'); await finger('touchEnd'); await rest(100); await show('field');      // (the first touch after the keys brings the buttons back)
  const state = () => p.evaluate(() => { const { open, choice, marks } = window.__fog.HUD._dbg().calls; return [open, choice, marks.length].join(); }), foe = await p.evaluate(() => { const c = window.__fog.HUD._dbg().calls.words[0]; return { x: c.x + c.w / 2, y: c.y + c.h / 2 }; });
  await s.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [foe] }); await rest(100); const on = await state(); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForFunction(() => window.__fog.G.raid.cam.vw === 390); await rest(100); const held = await state();
  await finger('touchEnd'); await rest(100); const gone = await state(); await finger('touchStart'); const anew = await opened(p, 'field'); await finger('touchEnd');
  check(on === 'field,敵だ,0' && held === ',,0' && gone === ',,0' && anew, 'turned with a finger on a word: they close and nothing is said, for another word may lie under it now; and the button opens them as ever', [on, held, gone, anew]);
  await ctx.close();
}

// ------------------------------------------------------------------ who plays alone has nothing of it
const solo = await browser.newPage({ viewport: { width: 1280, height: 800 } }); listen(solo, 'alone');
await intoRaid(solo, ORIGIN + '/index.html?dev=1&seed=73&god');
await solo.evaluate(async () => {
  const { Calls } = await import('/js/ui/callui.js'), { on } = await import('/js/core/events.js'); window.__n = 0; on('call', () => window.__n++);
  for (const k of Object.keys(Calls)) if (typeof Object.getOwnPropertyDescriptor(Calls, k).value === 'function') { const f = Calls[k]; Calls[k] = function (...q) { window.__n++; return f.apply(this, q); }; }
});
await solo.keyboard.down('KeyV'); await rest(500); await solo.keyboard.up('KeyV'); await solo.keyboard.press('KeyM'); await rest(500); const alone = await solo.evaluate(left) + ',' + await solo.evaluate(() => [window.__n, document.querySelector('.hud-keys').innerText.includes('合図'), window.__fog.HUD._dbg().calls].join()); await solo.close();
check(alone === '0,false,false,0,false,', 'alone there is no element of it, no button and no key, and nobody asks for it', alone);

if (SHOTS) for (const fog of ['', '&fog=night']) for (const [width, height] of [[390, 844], [844, 390], [320, 568], [568, 320], [820, 1180], [1180, 820], [1440, 900]]) await pictures(width, height, fog);
check(errors.length === 0, 'no error on the console', errors.slice(0, 4).join(' | '));
await browser.close();
console.log(fails ? fails + ' failed' : 'all passed');
process.exit(fails ? 1 : 0);

/** Puts him into the middle of a place where nothing stands near him. */
function inTheOpen(p) {
  return p.evaluate(() => {
    const { map: m, player } = window.__fog.G.raid, l = [], open = (x, y) => { for (let j = -4; j <= 4; j++) for (let i = -5; i <= 5; i++) if (m.blocksMove(x + i, y + j)) return false; return true; };
    for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) if (open(x, y)) l.push([x, y, Math.hypot(x - m.w / 2, y - m.h / 2)]);
    const [x, y] = l.sort((s, t) => s[2] - t[2])[0]; Object.assign(player, { x: x * 32 + 16, y: y * 32 + 16, vx: 0, vy: 0 });
  });
}

/** For the eye: the field and the ring over a fight, the marks in the world and at the edge, and on the chart; four people, one of them on the ground. */
async function pictures(width, height, fog) {
  const touch = width < 1300, ctx = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, deviceScaleFactor: touch ? 2 : 1 }), p = await ctx.newPage(); listen(p, width + 'x' + height + fog);
  const take = async (what) => { await p.waitForTimeout(350); await p.screenshot({ path: path.join(SHOTS, `${what}-${width}x${height}${fog ? '-night' : ''}.png`) }); };
  await intoRaid(p, ORIGIN + '/index.html?dev=1&seed=73&god&party=4' + fog); await inTheOpen(p);
  await p.evaluate(() => {
    const F = window.__fog, r = F.G.raid, q = r.player; r.quiet = 1e9;
    r.party.filter((o) => o !== q).forEach((o, i) => Object.assign(o, { name: ['ナギサ', 'しろくまの友だち', 'ハル'][i], x: q.x + [90, -110, 900][i], y: q.y + [-70, 50, 400][i] })); Object.assign(r.party[3], { down: true, rest: 26 });
    r.actors.filter((o) => o.kind !== 'player' && !o.dead).forEach((o, i) => Object.assign(o, i < 3 ? { x: q.x + [130, -90, 60][i], y: q.y + [-40, -80, 110][i], aiSkill: 0 } : { x: 48, y: 48 })); F.Render.begin(r);
    for (let i = 0; i < 100 && F.HUD._dbg().introOn; i++) F.HUD.update(r, 0.1);
  });
  await p.waitForTimeout(500);
  if (touch) {
    const s = await ctx.newCDPSession(p), c = await p.evaluate(async () => { const { x, y } = window.__fog.Input.getLayout().buttons.call, { onScreen } = await import('/js/core/scale.js'); return { x: onScreen(x), y: onScreen(y) }; });      // (on a tablet the page is larger)
    await s.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [c] }); await s.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); if (!(await opened(p, 'field'))) check(false, 'pictures ' + width + 'x' + height + ': the field opens'); await take('field'); await p.waitForFunction(() => !window.__fog.HUD._dbg().calls.open);
  }
  await p.keyboard.down('KeyV'); await p.waitForFunction(() => window.__fog.HUD._dbg().calls.open === 'ring'); await take('ring'); await p.keyboard.press('Escape'); await p.keyboard.up('KeyV');
  await p.evaluate(async () => {
    const { emit } = await import('/js/core/events.js'), r = window.__fog.G.raid, q = r.player, [, m2, m3, m4] = r.party;
    for (const [a, kind, dx, dy] of [[q, 0, 40, 120], [m2, 1, 130, -40], [m2, 5, 700, 60], [m3, 0, -130, -60], [m3, 5, -60, 900], [m4, 4]]) emit('call', { a, kind, x: dx === undefined ? a.x : q.x + dx, y: dy === undefined ? a.y : q.y + dy });
  });
  await take('marks'); await p.evaluate(() => window.__fog.HUD.toggleMap(window.__fog.G.raid)); await take('chart'); await ctx.close();
}
